import { NextRequest, NextResponse } from 'next/server'
import { dbQuery } from '@/lib/db'
import { CONTESTS, isOpen } from '@/lib/contests'
import { ACCESS_LABEL, upcoming } from '@/lib/afisha'
import { workPath } from '@/lib/rss'

/**
 * Автопублікація нових творів у Telegram-канал @balabony.
 *
 * Що робить: тричі на день (приблизно о 10:10, 14:10 і 18:10 за Києвом) публікує одну нову історію:
 * спершу щойно опубліковані твори (status = 'published', вийшли не більше 24 годин тому),
 * яких ще не було в каналі, а якщо таких немає, твір з архіву. Пост: картка, посилання.
 * У п'ятницю після 16:30 за Києвом додає пост «Нове за тиждень».
 *
 * Анонсів історій рівно 3 на добу (архівні: опубліковані твори з описом і обкладинкою, кожен лише раз).
 * Також нагадування про відкриті конкурси
 * (раз на 3 дні для кожного) і анонси подій «Афіші без бар'єрів» за 3 дні до дати.
 *
 * Обмеження, щоб не засмітити канал: одна історія за запуск, 3 історії за добу.
 * Твори з позначкою is_adult у канал не йдуть. Тексту твору в пості немає: лише опис і посилання.
 *
 * Потрібні змінні Vercel (окремий бот від @BotFather, адмін каналу):
 *   TELEGRAM_CHANNEL_BOT_TOKEN — токен бота (не плутати з TELEGRAM_BOT_TOKEN, це сповіщення адміну);
 *   TELEGRAM_CHANNEL_ID — необов'язково, типово @balabony.
 * Без токена роут нічого не робить.
 *
 * Облік: таблиця tg_channel_posted (slug), створюється тут сама, з увімкненим RLS.
 */

export const dynamic = 'force-dynamic'
export const maxDuration = 60

const SITE = 'https://balabony.com'
// 11.12.2026: історії виходять рівно тричі на день, по одній, з проміжком близько чотирьох годин
// (за Києвом приблизно о 10:10, 14:10 і 18:10). Нові твори йдуть першими, далі історії з архіву.
const PER_DAY = 3
const MIN_STORIES = 3
const GAP_MINUTES = 230
const FIRST_HOUR = 10
const MAX_AGE_HOURS = 24

function authorized(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET
  if (secret && req.headers.get('authorization') === `Bearer ${secret}`) return true
  if (!secret && (req.headers.get('user-agent') ?? '').startsWith('vercel-cron/')) return true
  const pass = process.env.ADMIN_PASSWORD
  if (pass && req.cookies.get('admin_session')?.value === pass) return true
  return false
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const cut = (s: string, n: number) => {
  const t = s.replace(/\s+/g, ' ').trim()
  if (t.length <= n) return t
  const head = t.slice(0, n)
  return head.slice(0, Math.max(head.lastIndexOf(' '), n * 0.6)).replace(/[,;:.\s]+$/, '') + '…'
}
const utm = (path: string, campaign: string) => `${SITE}${path}?utm_source=telegram&utm_medium=channel&utm_campaign=${campaign}`

type Row = {
  slug: string
  title: string
  description: string | null
  cover_url: string | null
  author_name: string | null
  type: string
  series_name: string | null
}

const pathOf = (type: string, slug: string) => workPath(type === 'episode' ? 'balabony' : type, slug)
const urlOf = (r: Row) => utm(pathOf(r.type, r.slug), 'novyi-tvir')

// 11.12.2026: колонки content.series_name у живій базі немає (вона лишилась лише в міграції),
// через це роут падав на кожному запуску й канал мовчав. Назву серіалу беремо з типу твору.
async function call(token: string, method: string, body: unknown) {
  return fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })
}

async function post(token: string, chat: string, r: Row): Promise<boolean> {
  // Вигляд поста: картка-картинка в стилі сайту (/api/tg-card) і короткий підпис.
  // Клікабельне живе в кнопках: Telegram не клікає текст усередині картинки.
  // Назва й автор уже на картці, тому в підписі їх немає: лише клікабельні посилання.
  // Кнопок немає: на шпалерах чату вони напівпрозорі й не читаються.
  const FB = 'https://www.facebook.com/profile.php?id=61593491802778'
  const VIBER = 'https://invite.viber.com/?g2=AQBMgFGe%2Fjk0PlcLhJHUZH2E2oZwkFAw%2FlwxOFzMzeyndRSZrPl0L6YpePg1hlZR'
  // Підпис: три окремі блоки через порожній рядок, кожен зі своїм кольоровим маркером.
  // Колір тексту посилань у Telegram задає застосунок (завжди синій), тому кольори дають маркери:
  // помаранчевий (читати, колір сайту), синій (конкурси), зелений (соцмережі).
  const text = [
    `🟠 <a href="${urlOf(r)}"><b>Читати історію повністю →</b></a>`,
    '',
    `🔵 <a href="${utm('/konkursy', 'novyi-tvir')}">Конкурси</a> · <a href="${utm('/become-author', 'novyi-tvir')}">Стати автором</a>`,
    '',
    `🟢 <a href="${FB}">Facebook</a> · <a href="${VIBER}">Viber</a>`,
    '',
    `🟣 <a href="https://t.me/balabony">Підписатися на канал</a>`,
  ].join('\n')
  const markup = undefined
  const card = `${SITE}/api/tg-card?slug=${encodeURIComponent(r.slug)}&v=12&t=${Date.now()}`
  const p = await call(token, 'sendPhoto', { chat_id: chat, photo: card, caption: text.slice(0, 1000), parse_mode: 'HTML', reply_markup: markup })
  if (p.ok) return true
  const coverAbs = r.cover_url?.startsWith('/') && !r.cover_url.startsWith('//') ? `${SITE}${r.cover_url}` : r.cover_url
  if (coverAbs && /^https:\/\//.test(coverAbs)) {
    const p2 = await call(token, 'sendPhoto', { chat_id: chat, photo: coverAbs, caption: text.slice(0, 1000), parse_mode: 'HTML', reply_markup: markup })
    if (p2.ok) return true
  }
  const m = await call(token, 'sendMessage', { chat_id: chat, text: text.slice(0, 4000), parse_mode: 'HTML', reply_markup: markup, link_preview_options: { is_disabled: true } })
  return m.ok
}

export async function GET(req: NextRequest) {
  if (!authorized(req)) return NextResponse.json({ error: 'forbidden' }, { status: 403 })
  const token = process.env.TELEGRAM_CHANNEL_BOT_TOKEN
  const chat = process.env.TELEGRAM_CHANNEL_ID || '@balabony'
  if (!token) return NextResponse.json({ ok: true, sent: 0, reason: 'not-configured' })

  // Ручний анонс одного твору (лише для адміна): /api/cron/telegram-channel?only=<slug>
  const only = req.nextUrl.searchParams.get('only')
  if (only && req.cookies.get('admin_session')?.value === process.env.ADMIN_PASSWORD) {
    try {
      const one = await dbQuery(
        `select slug, title, description, cover_url, author_name, type::text as type,
                case when type::text in ('episode', 'balabony') then 'Балабони' when type::text = 'tysha' then 'Тиша' end as series_name
           from content where slug = $1 and status = 'published' and coalesce(is_adult, false) = false`,
        [only],
      )
      const r = one.rows[0] as Row | undefined
      if (!r) return NextResponse.json({ ok: false, error: 'not-found' }, { status: 404 })
      const hook = req.nextUrl.searchParams.get('hook')
      if (hook) r.description = hook
      const done = await post(token, chat, r)
      if (done) await dbQuery(`insert into tg_channel_posted (slug) values ($1) on conflict do nothing`, [r.slug])
      return NextResponse.json({ ok: done, slug: r.slug, cover: !!r.cover_url })
    } catch (e) {
      console.error('[cron/telegram-channel] only', e)
      return NextResponse.json({ ok: false, error: 'error' }, { status: 500 })
    }
  }

  try {
    await dbQuery(`create table if not exists tg_channel_posted (slug text primary key, posted_at timestamptz not null default now())`)
    await dbQuery(`alter table tg_channel_posted enable row level security`)

    const k = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Kyiv', hourCycle: 'h23', weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(new Date())
    const g = (t: string) => k.find((x) => x.type === t)?.value ?? ''
    const hour = Number(g('hour'))
    const today = `${g('year')}-${g('month')}-${g('day')}`

    const claim = async (key: string) => !!(await dbQuery(`insert into tg_channel_posted (slug) values ($1) on conflict do nothing returning slug`, [key])).rowCount
    const unclaim = (key: string) => dbQuery(`delete from tg_channel_posted where slug = $1`, [key])

    const STORY_FILTER = `slug !~ '^(week|afisha|contest):'`
    const DAY_START = `(date_trunc('day', now() at time zone 'Europe/Kyiv') at time zone 'Europe/Kyiv')`
    const storiesToday = async () => (await dbQuery(`select count(*)::int as n from tg_channel_posted where posted_at >= ${DAY_START} and ${STORY_FILTER}`)).rows[0].n as number

    let sent = 0
    const failed: string[] = []

    // 1) Нові твори (щойно опубліковані).
    const recentStory = async () => !!(await dbQuery(`select 1 from tg_channel_posted where posted_at > now() - make_interval(mins => $1) and ${STORY_FILTER} limit 1`, [GAP_MINUTES])).rowCount
    const left = hour >= FIRST_HOUR && hour < 19 && PER_DAY - (await storiesToday()) > 0 && !(await recentStory()) ? 1 : 0
    if (left > 0) {
      const due = await dbQuery(
        `select slug, title, description, cover_url, author_name, type::text as type,
               case when type::text in ('episode', 'balabony') then 'Балабони' when type::text = 'tysha' then 'Тиша' end as series_name
           from content c
          where status = 'published'
            and published_at is not null
            and published_at <= now()
            and published_at > now() - make_interval(hours => $1)
            and coalesce(is_adult, false) = false
            and not exists (select 1 from tg_channel_posted p where p.slug = c.slug)
          order by published_at
          limit $2`,
        [MAX_AGE_HOURS, left],
      )
      for (const r of due.rows as Row[]) {
        if (!(await claim(r.slug))) continue
        if (await post(token, chat, r)) {
          sent++
          await new Promise((res) => setTimeout(res, 1200))
        } else {
          failed.push(r.slug)
          await unclaim(r.slug)
        }
      }
    }

    // 2) Афіша: подія за 3 дні до дати і ближче, не більше однієї за запуск, з 10:00.
    if (failed.length === 0 && hour >= 10) {
      const limit = new Date(Date.now() + 3 * 86400000).toLocaleDateString('sv-SE', { timeZone: 'Europe/Kyiv' })
      for (const e of upcoming(today).filter((x) => x.date <= limit)) {
        const key = `afisha:${e.date}:${e.title}`
        if (!(await claim(key))) continue
        const [, mm, dd] = e.date.split('-')
        const text = [
          `<b>${esc(e.title)}</b>`,
          `${esc(e.kind)} · ${esc(e.venue)}, ${esc(e.city)}`,
          `${dd}.${mm}${e.time ? ' о ' + e.time : ''}`,
          e.access.length ? `Доступність: ${e.access.map((a) => ACCESS_LABEL[a]).join(', ')}` : '',
        ].filter((x, i) => x !== '' || i > 0).join('\n')
        const r = await call(token, 'sendMessage', {
          chat_id: chat, text: text.slice(0, 4000), parse_mode: 'HTML', link_preview_options: { is_disabled: true },
          reply_markup: { inline_keyboard: [[{ text: 'Афіша без бар’єрів', url: utm('/afisha', 'afisha') }]] },
        })
        if (r.ok) sent++
        else { failed.push(key); await unclaim(key) }
        break
      }
    }

    // 2б) Нагадування за день до закінчення прийому заявок (раз на конкурс), 11:00–19:00 за Києвом.
    if (failed.length === 0 && hour >= 11 && hour < 19) {
      const tomorrow = new Date(Date.now() + 86400000).toLocaleDateString('sv-SE', { timeZone: 'Europe/Kyiv' })
      for (const c of CONTESTS) {
        if (!isOpen(c) || c.closesAt !== tomorrow) continue
        const key = `contest:${c.id}:end:${c.closesAt}`
        if (!(await claim(key))) continue
        const url = utm(`/konkursy/${c.id}`, 'konkurs-final')
        const text = [
          `<b>Завтра останній день прийому заявок: ${esc(c.name.replace(/[«»]/g, ''))}</b>`,
          '',
          esc(c.tagline),
        ].join('\n')
        const r = await call(token, 'sendMessage', {
          chat_id: chat, text: text.slice(0, 4000), parse_mode: 'HTML', link_preview_options: { is_disabled: true },
          reply_markup: { inline_keyboard: [[{ text: 'Подати заявку', url }]] },
        })
        if (r.ok) sent++
        else { failed.push(key); await unclaim(key) }
        break
      }
    }

    // 3) Відкриті конкурси: нагадування раз на 3 дні для кожного, 11:00–14:00 за Києвом.
    if (failed.length === 0 && hour >= 11 && hour < 14) {
      for (const c of CONTESTS) {
        const soon = c.opensAt > today && c.opensAt <= new Date(Date.now() + 5 * 86400000).toLocaleDateString('sv-SE', { timeZone: 'Europe/Kyiv' })
        if (!isOpen(c) && !soon) continue
        const recent = await dbQuery(`select 1 from tg_channel_posted where slug like $1 and posted_at > now() - interval '3 days' limit 1`, [`contest:${c.id}:%`])
        if (recent.rowCount) continue
        const key = `contest:${c.id}:${today}`
        if (!(await claim(key))) continue
        const [, cm, cd] = c.closesAt.split('-')
        const url = utm(`/konkursy/${c.id}`, 'konkurs')
        const text = [
          `<b>Конкурс: ${esc(c.name.replace(/[«»]/g, ''))}</b>`,
          '',
          esc(c.tagline),
          '',
          soon ? `Прийом заявок відкривається ${c.opensAt.split('-').reverse().slice(0, 2).join('.')}.` : `Заявки до ${cd}.${cm}.`,
        ].join('\n')
        const r = await call(token, 'sendMessage', {
          chat_id: chat, text: text.slice(0, 4000), parse_mode: 'HTML', link_preview_options: { is_disabled: true },
          reply_markup: { inline_keyboard: [[{ text: 'Умови конкурсу', url }]] },
        })
        if (r.ok) sent++
        else { failed.push(key); await unclaim(key) }
        break
      }
    }

    // 4) Якщо нових творів немає, у вільний слот ставимо твір з архіву (тричі на день, проміжок GAP_MINUTES).
    if (failed.length === 0 && hour >= FIRST_HOUR && hour < 19 && (await storiesToday()) < MIN_STORIES) {
      if (!(await recentStory())) {
        const pick = await dbQuery(
          `select slug, title, description, cover_url, author_name, type::text as type,
               case when type::text in ('episode', 'balabony') then 'Балабони' when type::text = 'tysha' then 'Тиша' end as series_name
             from content c
            where status = 'published'
              and coalesce(is_adult, false) = false
              and description is not null and length(description) > 40
              and (cover_url like 'https://%' or (cover_url like '/%' and cover_url not like '//%'))
              and not exists (select 1 from tg_channel_posted p where p.slug = c.slug)
            order by random()
            limit 1`,
        )
        const r = pick.rows[0] as Row | undefined
        if (r && (await claim(r.slug))) {
          if (await post(token, chat, r)) sent++
          else { failed.push(r.slug); await unclaim(r.slug) }
        }
      }
    }

    // П'ятниця з 16:30 за Києвом: «Нове за тиждень» (раз на тиждень).
    let week = false
    if (failed.length === 0 && g('weekday') === 'Fri' && Number(g('hour')) * 60 + Number(g('minute')) >= 16 * 60 + 30) {
      const key = `week:${today}`
      if (await claim(key)) {
        const top = await dbQuery(
          `select slug, title, type::text as type
             from content
            where status = 'published' and published_at > now() - interval '7 days' and published_at <= now()
              and coalesce(is_adult, false) = false
            order by published_at desc
            limit 5`,
        )
        const rows = top.rows as { slug: string; title: string; type: string }[]
        if (rows.length >= 3) {
          const list = rows.map((r, i) => `${i + 1}. <a href="${utm(pathOf(r.type, r.slug), 'tyzhden')}">${esc(r.title)}</a>`).join('\n\n')
          const res = await call(token, 'sendMessage', {
            chat_id: chat,
            text: `<b>Нове за тиждень на Балабонах</b>\n\n${list}`,
            parse_mode: 'HTML',
            link_preview_options: { is_disabled: true },
            reply_markup: { inline_keyboard: [[{ text: 'Читати й слухати на Балабонах', url: utm('/', 'tyzhden') }]] },
          })
          week = res.ok
        }
        if (!week) await unclaim(key)
      }
    }

    return NextResponse.json({ ok: failed.length === 0, sent, failed, week })
  } catch (e) {
    console.error('[cron/telegram-channel]', (e as Error)?.message)
    return NextResponse.json({ ok: false, error: 'error' }, { status: 500 })
  }
}
