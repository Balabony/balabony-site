import { ImageResponse } from 'next/og'
import { NextRequest } from 'next/server'
import { dbQuery } from '@/lib/db'
import { getSiteStats } from '@/lib/home-data'

/**
 * Картка-картинка для анонсу історії в Telegram-каналі: /api/tg-card?slug=…
 *
 * Telegram не дозволяє міняти колір повідомлення, тому «фірмовий» вигляд (золото на темному,
 * бежева сторінка, книжковий шрифт) живе в самій картинці, а клікабельне (читати, сайт, конкурси,
 * соцмережі) — у кнопках під постом (див. /api/cron/telegram-channel).
 *
 * Три кольори: темно-коричневий, золотий, бежевий. Цифри платформи беремо живими з getSiteStats,
 * не вписуємо вручну. Показуємо лише опубліковані твори без позначки is_adult.
 */

export const dynamic = 'force-dynamic'
export const maxDuration = 30

const DARK = '#17130e'
const GOLD = '#EF9F27'
const BEIGE = '#f6ecd9'

const FONT_URL = 'https://cdn.jsdelivr.net/fontsource/fonts/lora@latest/cyrillic-400-normal.woff'
const FONT_BOLD_URL = 'https://cdn.jsdelivr.net/fontsource/fonts/lora@latest/cyrillic-600-normal.woff'

function plural(n: number, one: string, few: string, many: string): string {
  const m100 = n % 100
  const m10 = n % 10
  if (m100 >= 11 && m100 <= 14) return many
  if (m10 === 1) return one
  if (m10 >= 2 && m10 <= 4) return few
  return many
}

/** Перші 2–3 речення тексту, без розмітки; обрізаємо по слову, закінчуємо «…». */
const reEsc = (x: string) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

function hookFrom(raw: string | null | undefined, title: string, author: string | null, max = 140): string {
  if (!raw) return ''
  let t = raw
    .replace(/<[^>]*>/g, ' ')
    .replace(/[#*_>`]+/g, ' ')
    .replace(/[\u00AD\u200B-\u200D\uFEFF]/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  // Текст часто починається з назви й підпису автора: у зачині вони зайві.
  for (const head of [title, author ?? '']) {
    const h = head.trim()
    if (h) t = t.replace(new RegExp('^' + reEsc(h) + '[\\s.:,—–-]*', 'i'), '')
  }
  if (!t) return ''
  const parts = t.split(/(?<=[.!?…»”"])\s+(?=[А-ЯІЇЄҐA-Z«„“"—–])/)
  let out = ''
  for (const p of parts.slice(0, 3)) {
    if ((out + ' ' + p).trim().length > max && out.length >= 80) break
    out = (out + ' ' + p).trim()
  }
  if (out.length > max) {
    const head = out.slice(0, max)
    out = head.slice(0, Math.max(head.lastIndexOf(' '), max * 0.6)).replace(/[,;:.\s—–-]+$/, '')
  }
  return out.replace(/[.…]+$/, '') + '…'
}

async function coverDataUri(url: string | null): Promise<string | null> {
  if (!url || !/^https:\/\//.test(url)) return null
  try {
    const r = await fetch(url)
    if (!r.ok) return null
    const buf = Buffer.from(await r.arrayBuffer())
    const isPng = buf[0] === 0x89 && buf[1] === 0x50
    const isJpg = buf[0] === 0xff && buf[1] === 0xd8
    if (!isPng && !isJpg) return null
    return `data:image/${isPng ? 'png' : 'jpeg'};base64,${buf.toString('base64')}`
  } catch {
    return null
  }
}

export async function GET(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get('slug') ?? ''
  if (!slug) return new Response('no slug', { status: 400 })

  const q = await dbQuery(
    `select title, author_name, cover_url, published_version, text, corrected_text, humanized_text
       from content
      where slug = $1 and status = 'published' and coalesce(is_adult, false) = false`,
    [slug],
  )
  const w = q.rows[0] as
    | { title: string; author_name: string | null; cover_url: string | null; published_version: string | null; text: string | null; corrected_text: string | null; humanized_text: string | null }
    | undefined
  if (!w) return new Response('not found', { status: 404 })

  const v = w.published_version ?? 'original'
  const body =
    (v === 'humanized' || v === 'corrected_humanized') && w.humanized_text
      ? w.humanized_text
      : v === 'corrected' && w.corrected_text
        ? w.corrected_text
        : w.text
  const words = (body ?? '').trim().split(/\s+/).filter(Boolean).length
  const minutes = Math.max(1, Math.round(words / 180))
  // Назва може бути довгою (кілька назв через «;»): підбираємо розмір, щоб вона займала не більше двох рядків,
  // а зачин скорочуємо під місце, що лишилось, — інакше текст накладається на автора й низ картки.
  const TEXT_W = 880
  // Імітуємо перенесення слів: ширина слова залежить від літер (великі значно ширші за малі),
  // слова переносяться жадібно, як у справжньому рендері. Беремо найбільший кегль, що дає не більше двох рядків.
  const charEm = (ch: string) =>
    /[A-ZА-ЯІЇЄҐ]/.test(ch) ? 0.78 : /[a-zа-яіїєґ]/.test(ch) ? 0.54 : /\d/.test(ch) ? 0.6 : /\s/.test(ch) ? 0.28 : 0.32
  const wordEm = (wd: string) => [...wd].reduce((sum, ch) => sum + charEm(ch), 0)
  const titleLinesAt = (size: number) => {
    let lines = 1
    let used = 0
    for (const wd of w.title.split(/\s+/).filter(Boolean)) {
      const wpx = wordEm(wd) * size
      const gap = used === 0 ? 0 : 0.28 * size
      if (used > 0 && used + gap + wpx > TEXT_W) {
        lines++
        used = wpx
      } else {
        used += gap + wpx
      }
    }
    return lines
  }
  const BODY_BUDGET = 280
  const hookLinesFor = (sz: number) => Math.floor((BODY_BUDGET - Math.min(4, titleLinesAt(sz)) * sz * 1.08) / 62)
  const SIZES = [80, 66, 56, 48, 42]
  // Спершу шукаємо кегль, при якому і назва ≤ 2 рядків, і лишається місце на зачин (≥ 2 рядки); інакше — лише ≤ 2 рядків.
  const titleSize =
    SIZES.find((sz) => titleLinesAt(sz) <= 2 && hookLinesFor(sz) >= 2) ?? SIZES.find((sz) => titleLinesAt(sz) <= 2) ?? 38
  const hookLines = hookLinesFor(titleSize)
  const hook = hookLines >= 2 ? hookFrom(body, w.title, w.author_name, Math.min(140, hookLines * 30)) : ''

  const [cover, stats, f400, f600] = await Promise.all([
    coverDataUri(w.cover_url),
    getSiteStats().catch(() => null),
    fetch(FONT_URL).then((r) => r.arrayBuffer()),
    fetch(FONT_BOLD_URL).then((r) => r.arrayBuffer()),
  ])

  const facts =
    stats && stats.works > 0
      ? `${stats.works} ${plural(stats.works, 'історія', 'історії', 'історій')} · ${stats.authors} ${plural(stats.authors, 'автор', 'автори', 'авторів')}`
      : 'Читайте безкоштовно'

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: DARK, padding: 28, fontFamily: 'Lora' }}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', border: `2px solid ${GOLD}`, borderRadius: 14, padding: '28px 34px 0', background: DARK }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 16 }}>
            <div style={{ display: 'flex', color: GOLD, fontSize: 60, letterSpacing: 6, fontWeight: 600 }}>balabony.com</div>
            <div style={{ display: 'flex', color: BEIGE, fontSize: 28, letterSpacing: 2, marginTop: 6 }}>ІСТОРІЇ УКРАЇНЦІВ, ЯКІ ВАРТО ПРОЧИТАТИ</div>
          </div>
          <div style={{ display: 'flex', width: '100%', height: 270, background: GOLD, borderRadius: 8, overflow: 'hidden' }}>
            {cover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={cover} width={940} height={270} style={{ objectFit: 'cover', width: '100%', height: '100%' }} alt="" />
            ) : null}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', background: BEIGE, margin: '22px -34px 0', padding: '24px 48px 20px', color: DARK, borderRadius: '0 0 12px 12px', flex: 1, overflow: 'hidden' }}>
            <div style={{ display: 'flex', fontSize: 28, letterSpacing: 3 }}>{`ІСТОРІЯ · ${minutes} ХВ ЧИТАННЯ`}</div>
            <div style={{ display: 'flex', fontSize: titleSize, fontWeight: 600, lineHeight: 1.08, marginTop: 8, flexShrink: 0 }}>{w.title}</div>
            {w.author_name ? <div style={{ display: 'flex', fontSize: 40, marginTop: 16, flexShrink: 0 }}>{w.author_name}</div> : null}
            <div style={{ display: 'flex', height: 26, flexShrink: 0 }} />
            {hook ? (
              <div style={{ display: 'flex', fontSize: 46, lineHeight: 1.35 }}>{hook}</div>
            ) : null}
            <div style={{ display: 'flex', marginTop: 'auto', paddingTop: 22, fontSize: 30, letterSpacing: 1, justifyContent: 'space-between' }}>
              <span>{facts}</span>
            </div>
          </div>
        </div>
      </div>
    ),
    {
      width: 1080,
      height: 1080,
      fonts: [
        { name: 'Lora', data: f400, weight: 400, style: 'normal' },
        { name: 'Lora', data: f600, weight: 600, style: 'normal' },
      ],
      headers: { 'Cache-Control': 'public, max-age=3600' },
    },
  )
}
