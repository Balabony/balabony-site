import Anthropic from '@anthropic-ai/sdk'
import { dbQuery } from '@/lib/db'
import { slugify } from '@/lib/slugify'

/**
 * Новини шоу-бізнесу в рубрики «Факти» (42) і «Люди» (29) на Storriss.
 *
 * 20.12.2026 (Богдан): «рубрику факти і люди треба щоденно наповнювати новинами
 * шоу-бізнесу… лише зірки кіно, шоу, співаки… по п'ять новин щодня»;
 * «бери лише іноземні джерела! Перекладай і став».
 *
 * Як працює: cron /api/cron/storriss-showbiz запускається п'ять разів на день
 * (див. vercel.json) і щоразу ставить ОДНУ новину, тож за день їх п'ять.
 *  1. Читаємо RSS іноземних видань (FEEDS). Видання, що не відповідає, пропускаємо.
 *  2. Claude обирає одну новину саме про зірку (кіно, ТБ, музика, шоу), без політики,
 *     війни й російських артистів, і не про тих, про кого вже писали за три дні.
 *  3. Читаємо саму статтю, Claude пише новину українською своїми словами,
 *     лише з фактів джерела, з посиланням на джерело.
 *  4. Картинка — одна заглушка VIP (ар-деко, золото на темно-синьому), обрана Богданом 20.12.2026:
 *     public/storriss/vip-zahlushka-novyny-zirok.jpg. Фото з джерел не беремо: авторські права.
 *     Напис по центру, тож він цілий і в квадратній мініатюрі списку рубрики.
 *  5. Ставимо пост в адмінці Voyager тим самим користувачем, що й щотижневе
 *     перенесення історій (STORRISS_ADMIN_EMAIL / STORRISS_ADMIN_PASSWORD).
 *     Ролі «Балабони» для цього потрібне право Add Posts.
 * Кожне джерело записуємо в storriss_showbiz, щоб не повторюватися.
 */

const BASE = 'https://storriss.com/st0r1s5ecret'
const UA = 'Mozilla/5.0 (compatible; Storriss-news/1.0; +https://storriss.com)'
const MODEL = 'claude-sonnet-4-6'
export const DAILY_LIMIT = 5
const PLACEHOLDER_URL = 'https://balabony.com/storriss/vip-zahlushka-novyny-zirok.jpg'
// 20.12.2026 (Богдан): «люди і долі — це різні рубрики… новини не повинні дублюватись, готуй окремі новини».
// Кожна новина йде лише в ОДНУ рубрику, і для кожної рубрики окремий відбір. У «Долі» новини зірок не йдуть.
export type Rubric = 'fakty' | 'lyudi'
export const RUBRICS: Record<Rubric, { id: string; name: string; take: string; skip: string }> = {
  fakty: {
    id: '42',
    name: 'Факти',
    take: 'новини про роботу зірок: нові фільми й серіали, ролі, зйомки, прем’єри, трейлери, музичні релізи, концерти й тури, нагороди, телешоу',
    skip: 'особисте життя, сім’ю, стосунки, спогади (це для рубрики «Люди»)',
  },
  lyudi: {
    id: '29',
    name: 'Люди',
    take: 'людські історії зірок: особисте життя, сім’я, діти, стосунки, весілля, зізнання, спогади й думки в інтерв’ю',
    skip: 'анонси фільмів, релізів, прем’єр і нагород без особистої історії (це для рубрики «Факти»)',
  },
}
/** Cron о 05, 11, 17 UTC ставить «Факти», о 08 і 14 UTC — «Люди»: 3 + 2 = 5 новин на день. */
export function rubricForNow(d = new Date()): Rubric {
  return [8, 14].includes(d.getUTCHours()) ? 'lyudi' : 'fakty'
}

export const FEEDS: { name: string; url: string }[] = [
  { name: 'Just Jared', url: 'https://www.justjared.com/feed/' },
  { name: 'E! News', url: 'https://www.eonline.com/syndication/feeds/rssfeeds/topstories.xml' },
  { name: 'BBC News', url: 'https://feeds.bbci.co.uk/news/entertainment_and_arts/rss.xml' },
  { name: 'The Guardian', url: 'https://www.theguardian.com/film/rss' },
  { name: 'The Guardian', url: 'https://www.theguardian.com/music/rss' },
  { name: 'Billboard', url: 'https://www.billboard.com/feed/' },
]

type Item = { source: string; title: string; link: string; date: number; summary: string }

const ENT: Record<string, string> = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', hellip: '…', ndash: '–', mdash: '—' }
function decode(s: string): string {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&([a-z]+);/gi, (m, n) => ENT[n.toLowerCase()] ?? m)
}
const plain = (s: string) => decode(decode(s).replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim()
const tag = (xml: string, name: string) => xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`, 'i'))?.[1] ?? ''

/** Без міток відстеження (?cmpid=…, utm_…): посилання на джерело має бути чистим. */
export function cleanLink(u: string): string {
  try {
    const url = new URL(u)
    for (const k of [...url.searchParams.keys()]) if (/^(utm_|cmpid$|ref$|src$|CMP$|at_)/i.test(k)) url.searchParams.delete(k)
    url.hash = ''
    return url.toString()
  } catch {
    return u
  }
}

export function parseFeed(xml: string, source: string): Item[] {
  const blocks = xml.split(/<item[\s>]|<entry[\s>]/i).slice(1)
  const out: Item[] = []
  for (const b of blocks) {
    const title = plain(tag(b, 'title'))
    let link = plain(tag(b, 'link'))
    if (!link) link = b.match(/<link[^>]*href="([^"]+)"/i)?.[1] ?? ''
    const date = Date.parse(plain(tag(b, 'pubDate') || tag(b, 'published') || tag(b, 'updated') || tag(b, 'dc:date')))
    const summary = plain(tag(b, 'description') || tag(b, 'summary')).slice(0, 400)
    if (title && /^https:\/\//.test(link)) out.push({ source, title, link: cleanLink(link.trim()), date: Number.isFinite(date) ? date : 0, summary })
  }
  return out
}

async function fetchText(url: string, ms = 12_000): Promise<string> {
  const ctl = new AbortController()
  const t = setTimeout(() => ctl.abort(), ms)
  try {
    const r = await fetch(url, { headers: { 'user-agent': UA, accept: 'text/html,application/rss+xml,application/xml;q=0.9,*/*;q=0.8' }, signal: ctl.signal, redirect: 'follow' })
    if (!r.ok) throw new Error(`HTTP ${r.status}`)
    return await r.text()
  } finally {
    clearTimeout(t)
  }
}

/** Текст статті: абзаци <p>, без скриптів і меню. */
export function articleText(html: string): string {
  const body = html.replace(/<(script|style|noscript|svg|nav|footer|header|aside)[\s\S]*?<\/\1>/gi, ' ')
  const paras = [...body.matchAll(/<p[\s>][\s\S]*?<\/p>/gi)].map((m) => plain(m[0])).filter((p) => p.length > 40)
  return paras.join('\n').slice(0, 9000)
}

async function ensureTable() {
  await dbQuery(`create table if not exists storriss_showbiz (
    link text primary key,
    source text not null,
    source_title text,
    title text,
    slug text,
    result text not null,
    kyiv_day date not null,
    created_at timestamptz not null default now()
  )`)
  await dbQuery(`alter table storriss_showbiz add column if not exists rubric text`)
}

function kyivNow() {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Kyiv', year: 'numeric', month: '2-digit', day: '2-digit', hour: 'numeric', minute: '2-digit', hour12: true }).formatToParts(new Date())
  const p = (t: string) => parts.find((x) => x.type === t)?.value ?? ''
  return {
    day: `${p('year')}-${p('month')}-${p('day')}`,
    // Формат поля «Дата розміщення» у Voyager: 07/27/2025 6:34 PM (київський час).
    voyager: `${p('month')}/${p('day')}/${p('year')} ${p('hour')}:${p('minute')} ${p('dayPeriod').toUpperCase()}`,
  }
}

function claude() {
  const key = process.env.ANTHROPIC_API_KEY
  if (!key) throw new Error('немає ANTHROPIC_API_KEY')
  return new Anthropic({ apiKey: key })
}

async function ask(prompt: string, maxTokens: number): Promise<string> {
  const msg = await claude().messages.create({ model: MODEL, max_tokens: maxTokens, messages: [{ role: 'user', content: prompt }] })
  return msg.content.map((c) => (c.type === 'text' ? c.text : '')).join('').trim()
}

function json<T>(raw: string): T | null {
  try {
    const s = raw.replace(/```json|```/g, '').trim()
    const a = s.indexOf('{')
    const b = s.lastIndexOf('}')
    return JSON.parse(a >= 0 && b > a ? s.slice(a, b + 1) : s) as T
  } catch {
    return null
  }
}

const RULES_TOPIC = [
  'Беремо ЛИШЕ новини про конкретних зірок: актори й акторки кіно та серіалів, співаки й музиканти, ведучі й учасники телешоу, режисери, моделі, зірки реаліті.',
  'НЕ беремо: політику, війну, вибори, кримінал без участі зірки, бізнес-новини компаній, рецензії без новини про людину, гороскопи, рекламу, списки «де дивитися», анонси «що сьогодні в ефірі».',
  'НЕ беремо новин про російських артистів чи російське кіно й шоу.',
  'Не беремо смерть чи хворобу дитини, відверто сексуальні теми, чутки без джерела.',
].join('\n')

async function pick(items: Item[], recent: string[], rubric: Rubric): Promise<Item | null> {
  const list = items.map((it, i) => `${i}. [${it.source}] ${it.title} — ${it.summary.slice(0, 200)}`).join('\n')
  const raw = await ask(
    [
      'Ти редактор розділу новин шоу-бізнесу українського сайту для широкої аудиторії (переважно жінки 35+).',
      `З переліку свіжих новин іноземних видань обери ОДНУ найцікавішу для такого читача для рубрики «${RUBRICS[rubric].name}».`,
      `Ця рубрика бере ${RUBRICS[rubric].take}. Не бере ${RUBRICS[rubric].skip}.`,
      RULES_TOPIC,
      'Не обирай новину про людину чи подію, про яку вже писали останніми днями (перелік нижче).',
      'Перевага: відомі в Україні імена, світлі або людські історії (весілля, діти, нові ролі, нагороди, прем’єри, зізнання в інтерв’ю).',
      '',
      'Уже писали:',
      recent.length ? recent.map((t) => `- ${t}`).join('\n') : '- нічого',
      '',
      'Новини:',
      list,
      '',
      'Поверни JSON {"index": номер} або {"index": -1}, якщо жодна не підходить. Нічого, крім JSON.',
    ].join('\n'),
    100,
  )
  const r = json<{ index: number }>(raw)
  return r && Number.isInteger(r.index) && r.index >= 0 && r.index < items.length ? items[r.index] : null
}

export type Block = { type: 'p' | 'h' | 'quote'; text: string }
export type ShowbizNews = { skip?: string; title: string; h1: string; excerpt: string; lead: string; blocks: Block[]; meta_description: string; img_desc: string }

async function write(item: Item, article: string, rubric: Rubric): Promise<ShowbizNews | null> {
  const raw = await ask(
    [
      `Напиши новину українською мовою для рубрики «${RUBRICS[rubric].name}» сайту Storriss за матеріалом іноземного видання. Рубрика про ${RUBRICS[rubric].take}.`,
      '',
      'Правила:',
      RULES_TOPIC,
      'Якщо матеріал не про зірку або порушує ці правила, поверни {"skip": "коротка причина"}.',
      '— пиши своїми словами, це переказ, а не дослівний переклад; не копіюй структуру речень оригіналу;',
      '— лише факти з матеріалу; нічого не додавай від себе чи з власних знань: ні віку, ні дат, ні ролей і фільмів («зірка фільму …»), ні подробиць, яких немає в тексті;',
      '— кожне ім’я пиши однаково в усьому тексті й у заголовку;',
      '— якщо в тексті є пряма мова, можна передати одну коротку цитату в перекладі, в лапках «»;',
      '— імена передавай так, як їх пишуть українські медіа (Тімоті Шаламе, Дженніфер Лопес, Тейлор Свіфт);',
      '— назви фільмів і шоу: офіційна українська назва, якщо вона відома, інакше оригінальна назва в лапках «»;',
      '— літературна українська: без русизмів, кальок і канцеляриту; перевір відмінки й узгодження;',
      '— без оцінок і клікбейту («шок», «ви не повірите»), без емодзі;',
      '— обсяг тексту 150–250 слів;',
      '— lead: вступ, 1–2 речення з головним фактом (буде виділений окремим блоком);',
      '— в абзацах {"type":"p"} виділи **подвійними зірочками** 2–4 ключові факти або імена (не цілі речення, не більше одного виділення на абзац);',
      '— blocks: далі по порядку: абзаци {"type":"p"} по 2–3 речення; якщо в матеріалі є пряма мова, одна цитата окремим блоком {"type":"quote"} у лапках «» з указанням, хто сказав, після тире; якщо абзаців 4 і більше, один короткий підзаголовок {"type":"h"} (до 60 знаків, без крапки) перед другою частиною;',
      '— title: заголовок новини до 100 знаків, звичайне речення, з ім’ям зірки;',
      '— h1: інше формулювання того самого заголовка, до 100 знаків;',
      '— excerpt: 1–2 речення, до 220 знаків, суть новини;',
      '— meta_description: до 160 знаків;',
      '— img_desc: до 80 знаків, про що новина (для підпису картинки).',
      '',
      'Поверни лише JSON: {"title": "...", "h1": "...", "excerpt": "...", "lead": "...", "blocks": [{"type": "p", "text": "..."}], "meta_description": "...", "img_desc": "..."}',
      '',
      `Видання: ${item.source}`,
      `Заголовок оригіналу: ${item.title}`,
      `Короткий опис: ${item.summary}`,
      '',
      'Текст статті:',
      article || '(текст статті недоступний — пиши лише з заголовка й опису, коротко, 80–120 слів)',
    ].join('\n'),
    2000,
  )
  const r = json<ShowbizNews>(raw)
  if (!r) return null
  if (r.skip) return r
  if (!r.title || !r.lead || !Array.isArray(r.blocks) || !r.blocks.length) return null
  const clip = (s: string, n: number) => (s ?? '').replace(/\s+/g, ' ').trim().slice(0, n)
  return {
    title: clip(r.title, 110),
    h1: clip(r.h1 || r.title, 110),
    excerpt: clip(r.excerpt, 260),
    lead: clip(r.lead, 500),
    blocks: r.blocks
      .filter((b) => b && (b.type === 'p' || b.type === 'h' || b.type === 'quote') && typeof b.text === 'string')
      .map((b) => ({ type: b.type, text: clip(b.text, b.type === 'h' ? 80 : 1500) }))
      .filter((b) => b.text),
    meta_description: clip(r.meta_description || r.excerpt, 170),
    img_desc: clip(r.img_desc || r.title, 100),
  }
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

// Оформлення новини (20.12.2026, Богдан: «оформи красиво, структуруй, виділяй»).
// Стилі вбудовані в теги: у шаблоні Storriss абзаци йдуть без відступів, а <style> ламає сторінку.
const ST = {
  p: 'margin:0 0 16px;line-height:1.7',
  // Вступ окремим блоком: шаблон сайту сам ставить над текстом підпис «Життєві історії», тож відсуваємо від нього.
  lead: 'margin:14px 0 20px;padding:16px 20px;background:#F3F5F8;border-left:4px solid #14253B;line-height:1.6;font-size:1.1em;font-weight:700',
  h: 'margin:30px 0 12px;font-size:1.35em;font-weight:700;line-height:1.3',
  quote: 'margin:24px 0;padding:16px 22px;border-left:4px solid #EF9F27;background:#FBF4E6;font-style:italic;font-size:1.05em;line-height:1.6',
  src: 'margin:26px 0 12px;padding-top:14px;border-top:1px solid #e2e2e2;font-size:0.95em;color:#555',
  also: 'margin:0 0 16px;padding:14px 18px;background:#14253B;color:#F7F1E6;border-radius:8px;line-height:1.6',
  alsoLink: 'color:#EF9F27;font-weight:700;text-decoration:underline',
}

export function sourceHome(link: string): string {
  try {
    return new URL(link).origin + '/'
  } catch {
    return link
  }
}

const MONTHS = ['sichen', 'lutuy', 'berezen', 'kviten', 'traven', 'cherven', 'lupen', 'serpen', 'veresen', 'jovten', 'lustopad', 'gruden']

/** Сторінка «Яке сьогодні свято?» на Storriss для місяця, коли вийшла новина. */
export function holidaysUrl(day: string): string {
  const [y, m] = day.split('-').map(Number)
  return `https://storriss.com/calendar/${MONTHS[m - 1]}/${y}`
}

/** **так** у тексті моделі → <strong> (після екранування). */
const rich = (t: string) => esc(t).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*\*/g, '')

// 20.12.2026 (Богдан): велике фото на всю ширину завелике. Його розмір задає шаблон Storriss,
// тож у самій новині ховаємо його й ставимо малу картинку VIP з обтіканням (на телефоні — на всю ширину).
// Головне фото поста лишається: з нього сайт робить мініатюру в списку рубрики.
const PAGE_STYLE =
  // .author-source — верхній рядок «Джерело: …» шаблону; Богдан: лишити тільки нижнє «Сайт видання» (20.12.2026).
  '<style>.post-page__image,.post-img-description,.author-source{display:none!important}' +
  '.vip-float{float:left;width:300px;height:auto;margin:4px 26px 14px 0;border-radius:10px;box-shadow:0 6px 18px rgba(20,37,59,.25)}' +
  '.post-page__content blockquote{overflow:hidden}' +
  '@media (max-width:640px){.vip-float{float:none;width:100%;margin:0 0 16px}}</style>'
const SMALL_IMG = `<img class="vip-float" src="${PLACEHOLDER_URL}" alt="Новини зірок на Storriss" width="300" height="169">`

export function contentHtml(n: ShowbizNews, item: Item, day: string): string {
  const parts = [PAGE_STYLE, `<p style="${ST.lead}">${esc(n.lead.replace(/\*\*/g, ''))}</p>`, SMALL_IMG]
  for (const b of n.blocks) {
    if (b.type === 'h') parts.push(`<h2 style="${ST.h}">${esc(b.text.replace(/\*\*/g, ''))}</h2>`)
    else if (b.type === 'quote') parts.push(`<blockquote style="${ST.quote}">${esc(b.text.replace(/\*\*/g, ''))}</blockquote>`)
    else parts.push(`<p style="${ST.p}">${rich(b.text)}</p>`)
  }
  // Погоджено 20.12.2026: джерело один раз, гарним посиланням; далі рядок про свята й гороскоп.
  // 20.12.2026 (Богдан): лише посилання на головну сайту джерела, не на саму статтю.
  // Назву джерела шаблон показує вгорі («Джерело: …», поле source, лише текст), тут — посилання на сайт.
  parts.push(`<p style="${ST.src}">Сайт видання: <a href="${esc(sourceHome(item.link))}" target="_blank" rel="nofollow noopener">${esc(item.source)}</a></p>`)
  parts.push(
    `<p style="${ST.also}">Також на Storriss: <a href="${holidaysUrl(day)}" style="${ST.alsoLink}">яке сьогодні свято</a> і <a href="https://storriss.com/horoscope/tomorrow" style="${ST.alsoLink}">гороскоп на завтра</a>.</p>`,
  )
  return parts.join('\n')
}

// ---------- Voyager ----------

export type Jar = Map<string, string>
export function remember(jar: Jar, res: Response) {
  const list = typeof res.headers.getSetCookie === 'function' ? res.headers.getSetCookie() : []
  for (const c of list) {
    const pair = c.split(';')[0]
    const i = pair.indexOf('=')
    if (i > 0) jar.set(pair.slice(0, i).trim(), pair.slice(i + 1).trim())
  }
}
export const cookieHeader = (jar: Jar) => [...jar.entries()].map(([k, v]) => `${k}=${v}`).join('; ')

export async function vGet(jar: Jar, url: string) {
  const res = await fetch(url, { headers: { cookie: cookieHeader(jar), 'user-agent': 'Balabony storriss-showbiz' }, redirect: 'manual' })
  remember(jar, res)
  return { status: res.status, html: await res.text(), location: res.headers.get('location') }
}

export async function login(): Promise<Jar> {
  const email = process.env.STORRISS_ADMIN_EMAIL
  const password = process.env.STORRISS_ADMIN_PASSWORD
  if (!email || !password) throw new Error('немає STORRISS_ADMIN_EMAIL або STORRISS_ADMIN_PASSWORD у Vercel')
  const jar: Jar = new Map()
  const page = await vGet(jar, `${BASE}/login`)
  const token = page.html.match(/name="_token"\s+value="([^"]+)"/)?.[1]
  if (!token) throw new Error('на сторінці входу Storriss немає _token')
  const res = await fetch(`${BASE}/login`, {
    method: 'POST',
    headers: { cookie: cookieHeader(jar), 'content-type': 'application/x-www-form-urlencoded', 'user-agent': 'Balabony storriss-showbiz' },
    body: new URLSearchParams({ _token: token, email, password, remember: 'on' }),
    redirect: 'manual',
  })
  remember(jar, res)
  if (res.status !== 302 || /\/login/.test(res.headers.get('location') ?? '')) throw new Error('Storriss не прийняв логін або пароль')
  return jar
}

async function placeholder(): Promise<ArrayBuffer> {
  const r = await fetch(PLACEHOLDER_URL)
  if (!r.ok) throw new Error(`немає заглушки VIP: ${r.status}`)
  return r.arrayBuffer()
}

async function createPost(jar: Jar, n: ShowbizNews, item: Item, slug: string, img: ArrayBuffer, rubric: Rubric): Promise<void> {
  const page = await vGet(jar, `${BASE}/posts/create`)
  if (page.status !== 200) throw new Error(`форма нового поста: ${page.status} (чи є в ролі право Add Posts?)`)
  const token = page.html.match(/name="_token"\s+value="([^"]+)"/)?.[1]
  if (!token) throw new Error('у формі нового поста немає _token')
  const otherPosts = page.html.match(/name="other_posts"[^>]*value="([^"]*)"/)?.[1] ?? ''
  const when = kyivNow().voyager

  const fd = new FormData()
  fd.append('_token', token)
  fd.append('image', new Blob([img], { type: 'image/jpeg' }), `${slug}.jpg`)
  fd.append('img_desc', n.img_desc)
  fd.append('title', n.title)
  fd.append('h1', n.h1)
  fd.append('visible', 'on')
  fd.append('published_at', when)
  fd.append('show_date', 'on')
  // 20.12.2026 (Богдан: «відділи заголовок і зачин»): у списку рубрики заголовок — рядковий <a>, тож його
  // відступ знизу не діє. Зачин сайт виводить як HTML, тому відбивку даємо порожнім блоком на початку.
  fd.append('excerpt', `<span style="display:block;padding-top:10px"></span>${esc(n.excerpt)}`)
  fd.append('slug', slug)
  fd.append('content', contentHtml(n, item, kyivNow().day))
  fd.append('video_link', '')
  // Шаблон показує це поле вгорі як «Джерело: …» (лише текст, HTML екранується; порожнє дає голе «Джерело:»).
  fd.append('source', item.source)
  // Порожньо: шаблон показує це поле внизу сирою адресою. Посилання стоїть у тексті.
  fd.append('source_link', '')
  fd.append('other_posts', otherPosts)
  fd.append('post_belongstomany_category_relationship[]', RUBRICS[rubric].id)
  fd.append('plushka', 'Новини зірок')
  fd.append('meta_title', n.title)
  fd.append('meta_description', n.meta_description)

  const res = await fetch(`${BASE}/posts`, {
    method: 'POST',
    headers: { cookie: cookieHeader(jar), 'user-agent': 'Balabony storriss-showbiz' },
    body: fd,
    redirect: 'manual',
  })
  remember(jar, res)
  const where = res.headers.get('location') ?? ''
  // Voyager після збереження веде на список постів; при помилці — назад на форму.
  if (res.status !== 302 || /\/create/.test(where) || /\/login/.test(where)) {
    throw new Error(`Storriss не зберіг пост (${res.status} → ${where || 'без переадресації'})`)
  }
}

// ---------- запуск ----------

export type ShowbizReport = {
  day: string
  rubric: string
  postedToday: number
  feeds: { name: string; url: string; items: number; error?: string }[]
  posted: { title: string; slug: string; source: string }[]
  skipped: { source: string; title: string; reason: string }[]
  preview?: { title: string; html: string }[]
  stoppedBecause?: string
}

export async function runShowbiz(opts: { count?: number; dry?: boolean; budgetMs?: number; rubric?: Rubric } = {}): Promise<ShowbizReport> {
  const rubric = opts.rubric ?? rubricForNow()
  const started = Date.now()
  const budget = opts.budgetMs ?? 240_000
  await ensureTable()
  const { day } = kyivNow()
  const todayRes = await dbQuery(`select count(*)::int as n from storriss_showbiz where kyiv_day = $1 and result = 'posted'`, [day])
  const postedToday = (todayRes.rows[0] as { n: number }).n
  const report: ShowbizReport = { day, rubric: RUBRICS[rubric].name, postedToday, feeds: [], posted: [], skipped: [] }
  let want = Math.max(0, Math.min(opts.count ?? 1, DAILY_LIMIT - postedToday))
  if (opts.dry) want = Math.max(1, Math.min(opts.count ?? 1, 3))
  if (!want) {
    report.stoppedBecause = `сьогодні вже ${postedToday} з ${DAILY_LIMIT}`
    return report
  }

  // 1. Стрічки
  const all: Item[] = []
  await Promise.all(
    FEEDS.map(async (f) => {
      try {
        const items = parseFeed(await fetchText(f.url), f.name)
        report.feeds.push({ name: f.name, url: f.url, items: items.length })
        all.push(...items)
      } catch (e) {
        report.feeds.push({ name: f.name, url: f.url, items: 0, error: (e as Error).message })
      }
    }),
  )
  const seenRes = await dbQuery(`select link from storriss_showbiz`)
  const seen = new Set((seenRes.rows as { link: string }[]).map((r) => r.link))
  const fresh = Date.now() - 48 * 3600_000
  let pool = all.filter((it) => !seen.has(it.link) && (it.date === 0 || it.date >= fresh))
  // Свіжіші вгорі; щоб жодне видання не забило список, беремо до 15 з кожного.
  pool.sort((a, b) => b.date - a.date)
  const perSource = new Map<string, number>()
  pool = pool.filter((it) => {
    const n = perSource.get(it.source) ?? 0
    perSource.set(it.source, n + 1)
    return n < 15
  })

  const recentRes = await dbQuery(
    `select coalesce(title, source_title) as t from storriss_showbiz where result = 'posted' and created_at > now() - interval '3 days' order by created_at desc limit 30`,
  )
  const recent = (recentRes.rows as { t: string }[]).map((r) => r.t)

  let jar: Jar | null = null
  let attempts = 0
  while (report.posted.length + (report.preview?.length ?? 0) < want && pool.length && attempts < 6) {
    if (Date.now() - started > budget) { report.stoppedBecause = 'вичерпано час'; break }
    attempts++
    const item = await pick(pool, recent, rubric)
    if (!item) { report.stoppedBecause = 'серед свіжих новин немає підхожих'; break }
    pool = pool.filter((x) => x.link !== item.link)

    let article = ''
    try { article = articleText(await fetchText(item.link)) } catch { /* пишемо з опису */ }
    const n = await write(item, article, rubric)
    if (!n || n.skip) {
      const reason = n?.skip ?? 'не вдалося написати'
      report.skipped.push({ source: item.source, title: item.title, reason })
      if (!opts.dry) {
        await dbQuery(`insert into storriss_showbiz (link, source, source_title, result, kyiv_day) values ($1,$2,$3,'skipped',$4) on conflict (link) do nothing`, [item.link, item.source, item.title, day])
      }
      continue
    }
    recent.push(n.title)

    if (opts.dry) {
      report.preview = report.preview ?? []
      report.preview.push({ title: n.title, html: contentHtml(n, item, day) })
      continue
    }

    const slug = `${slugify(n.title).slice(0, 70)}-${day.replace(/-/g, '')}`
    const img = await placeholder()
    jar = jar ?? (await login())
    try {
      await createPost(jar, n, item, slug, img, rubric)
    } catch (e) {
      await dbQuery(`insert into storriss_showbiz (link, source, source_title, title, slug, result, kyiv_day) values ($1,$2,$3,$4,$5,'failed',$6) on conflict (link) do nothing`, [item.link, item.source, item.title, n.title, slug, day])
      throw e
    }
    await dbQuery(
      `insert into storriss_showbiz (link, source, source_title, title, slug, result, kyiv_day, rubric) values ($1,$2,$3,$4,$5,'posted',$6,$7)
       on conflict (link) do update set result = 'posted', title = excluded.title, slug = excluded.slug, rubric = excluded.rubric`,
      [item.link, item.source, item.title, n.title, slug, day, rubric],
    )
    report.posted.push({ title: n.title, slug, source: item.source })
  }
  return report
}
