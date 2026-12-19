import { dbQuery } from '@/lib/db'
import { importStorrissItem } from '@/lib/storriss-import'
import { newspaperFromRubric } from '@/lib/storriss-newspaper'

/**
 * Щотижневе перенесення нових історій з газет зі Storriss у Балабони.
 *
 * 19.12.2026 (Богдан): редактор щотижня кладе на Storriss щонайменше десять
 * історій із газет «Життя», «Життя. Історії», «Життєві історії» і «Найкращі
 * жіночі історії». Їх треба переносити на Балабони без ручної роботи.
 *
 * Чому через адмінку, а не через сайт: на storriss.com немає RSS, а відкрита
 * сторінка історії обрізана передплатою (до 4500 знаків). Повний текст є лише
 * в адмінці Voyager. Тому заходимо туди окремим користувачем, якому досить
 * перегляду постів: STORRISS_ADMIN_EMAIL і STORRISS_ADMIN_PASSWORD у Vercel.
 * Паролі в коді й у базі не зберігаються.
 *
 * Правила, погоджені з Богданом 19.12.2026:
 *  - беремо лише газетні рубрики (назва рубрики містить «ГАЗЕТА» або «СЕРІАЛИ»);
 *  - історію без автора пропускаємо (у тексті автора теж немає);
 *  - історію, що вийшла кількома частинами («(Продовження)…»), робимо одним
 *    твором: друга частина дописується в кінець першої;
 *  - усе лягає чернеткою, далі — звичайна перевірка редактора й ШІ-правки
 *    (cron ai-correct, grammar-auto).
 *
 * Кожен розглянутий пост записуємо в storriss_sync, щоб наступного тижня не
 * читати його знову. Повторний запуск нічого не дублює: імпорт перевіряє мітку
 * storriss:<id> і пару «автор + назва» (lib/storriss-import.ts).
 */

const BASE = 'https://storriss.com/st0r1s5ecret'
const SITE = 'https://storriss.com'
// Перша дата: усе раніше вже перенесене липневим імпортом (звірено 19.12.2026).
const FIRST_DAY = '2026-07-31'
const MAX_PAGES = 80

type Jar = Map<string, string>

function remember(jar: Jar, res: Response) {
  const list = typeof res.headers.getSetCookie === 'function' ? res.headers.getSetCookie() : []
  for (const c of list) {
    const pair = c.split(';')[0]
    const i = pair.indexOf('=')
    if (i > 0) jar.set(pair.slice(0, i).trim(), pair.slice(i + 1).trim())
  }
}

function cookieHeader(jar: Jar): string {
  return [...jar.entries()].map(([k, v]) => `${k}=${v}`).join('; ')
}

async function get(jar: Jar, url: string): Promise<{ status: number; html: string; location: string | null }> {
  const res = await fetch(url, { headers: { cookie: cookieHeader(jar), 'user-agent': 'Balabony storriss-sync' }, redirect: 'manual' })
  remember(jar, res)
  return { status: res.status, html: await res.text(), location: res.headers.get('location') }
}

async function login(): Promise<Jar> {
  const email = process.env.STORRISS_ADMIN_EMAIL
  const password = process.env.STORRISS_ADMIN_PASSWORD
  if (!email || !password) throw new Error('немає STORRISS_ADMIN_EMAIL або STORRISS_ADMIN_PASSWORD у Vercel')
  const jar: Jar = new Map()
  const page = await get(jar, `${BASE}/login`)
  const token = page.html.match(/name="_token"\s+value="([^"]+)"/)?.[1]
  if (!token) throw new Error('на сторінці входу Storriss немає _token')
  const body = new URLSearchParams({ _token: token, email, password, remember: 'on' })
  const res = await fetch(`${BASE}/login`, {
    method: 'POST',
    headers: { cookie: cookieHeader(jar), 'content-type': 'application/x-www-form-urlencoded', 'user-agent': 'Balabony storriss-sync' },
    body,
    redirect: 'manual',
  })
  remember(jar, res)
  const where = res.headers.get('location') ?? ''
  if (res.status !== 302 || /\/login/.test(where)) throw new Error('Storriss не прийняв логін або пароль')
  return jar
}

const ENTITIES: Record<string, string> = {
  nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", laquo: '«', raquo: '»',
  ndash: '–', mdash: '—', hellip: '…', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', bdquo: '„',
  shy: '', prime: '′', middot: '·', deg: '°', times: '×',
}

function decode(s: string): string {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m)
}

/** HTML історії → абзаци через порожній рядок, як у решті творів Балабонів. */
export function htmlToText(html: string): string {
  const flat = html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|h[1-6]|li|blockquote)>/gi, '\n')
    .replace(/<[^>]+>/g, '')
  return cleanText(decode(flat))
    .split('\n')
    .map(l => l.replace(/[ \t]+/g, ' ').trim())
    .filter(Boolean)
    .join('\n\n')
}

/** Латинські I/i всередині українських слів (СВIТI, МАЙСТЕР ЧОЛОВIЧИХ), м'які переноси, NBSP. */
export function cleanText(s: string): string {
  return s
    .replace(/\u00ad/g, '')
    .replace(/\u00a0/g, ' ')
    .replace(/[A-Za-zА-ЩЬЮЯЄІЇҐа-щьюяєіїґ’'-]+/g, w =>
      /[А-ЩЬЮЯЄІЇҐа-щьюяєіїґ]/.test(w) ? w.replace(/I/g, 'І').replace(/i/g, 'і') : w)
    // Рядок-посилання на рубрику «Долі», який з 19.12.2026 стоїть у кінці
    // газетних історій на Storriss. На Балабони він не потрібен.
    .replace(/\n?[ \t]*Ще більше справжніх історій\s*[—–-]\s*у рубриці «Долі»\.?[ \t]*(?=\n|$)/g, '')
    .trimEnd()
}

function titleCaseName(s: string): string {
  return s.toLowerCase().replace(/(^|[\s\-’'])([а-щьюяєіїґa-z])/g, (_, p, c) => p + c.toUpperCase())
}

/**
 * Газетні назви набрані капслоком. Робимо звичайне речення, але власні назви
 * лишаємо з великої: слово, яке в самому тексті стоїть із великої літери
 * посеред речення, вважаємо іменем («Ліліана і Юліан», а не «Ліліана і юліан»).
 */
export function niceTitle(raw: string, text: string): string {
  let t = cleanText(raw).trim()
  const tokens = t.split(/\s+/)
  if (tokens.length > 2 && tokens.every(x => x.length === 1)) t = tokens.join('') // «Б Р Е Х Н Я»
  if (t !== t.toUpperCase()) return t
  const lower = t.toLowerCase()
  // Ім'я — лише якщо в тексті воно щонайменше двічі з великої посеред речення
  // і жодного разу з малої: «ялинка» один раз у лапках ім'ям не стає.
  const big = new Map<string, number>()
  for (const m of text.matchAll(/[^.!?…\n«"–—]\s+([А-ЩЬЮЯЄІЇҐ][а-щьюяєіїґ’']{2,})/g)) {
    const w = m[1].toLowerCase()
    big.set(w, (big.get(w) ?? 0) + 1)
  }
  const names = new Set<string>()
  for (const [w, n] of big) {
    if (n >= 2 && !new RegExp(`(^|[^а-щьюяєіїґ’'])${w}([^а-щьюяєіїґ’']|$)`).test(text)) names.add(w)
  }
  const words = lower.split(/(\s+)/).map(w => {
    const core = w.replace(/[^а-щьюяєіїґ’']/g, '')
    return core && names.has(core) ? w.replace(core, core[0].toUpperCase() + core.slice(1)) : w
  })
  const out = words.join('')
  const i = out.search(/[а-щьюяєіїґa-z]/i)
  return i < 0 ? out : out.slice(0, i) + out[i].toUpperCase() + out.slice(i + 1)
}

/** Ім'я так, як воно вже стоїть у Балабонах («Василів Наталія», «Ірина Агафонова-Ясінська»). */
async function balabonyAuthor(raw: string): Promise<string> {
  const nice = titleCaseName(raw.trim())
  const parts = nice.split(/\s+/).filter(Boolean)
  const surname = parts[parts.length - 1] ?? nice
  if (surname.length < 3) return nice
  const r = await dbQuery(
    `select author_name, count(*)::int as n from content
      where author_name ilike $1 group by author_name order by n desc limit 5`,
    [`%${surname}%`],
  )
  const rows = r.rows as { author_name: string; n: number }[]
  const first = parts[0]?.slice(0, 3).toLowerCase() ?? ''
  const hit = rows.find(x => x.author_name.toLowerCase().includes(first)) ?? (rows.length === 1 ? rows[0] : undefined)
  return hit?.author_name ?? nice
}

type ListRow = { id: number; date: string; newspaper: boolean }

export function parseList(html: string): ListRow[] {
  const rows: ListRow[] = []
  for (const tr of html.split(/<tr[\s>]/i).slice(1)) {
    const id = Number(tr.match(/\/posts\/(\d+)(?:["/])/)?.[1])
    const date = tr.match(/(\d{4}-\d{2}-\d{2}) \d{2}:\d{2}:\d{2}/)?.[1]
    if (!id || !date) continue
    rows.push({ id, date, newspaper: /ГАЗЕТА|СЕРІАЛИ/.test(tr) })
  }
  return rows
}

type Post = { id: number; title: string; author: string; text: string; image: string | null; date: string; slug: string; source: string; categories: string }

export function panels(html: string): Map<string, string> {
  const map = new Map<string, string>()
  const parts = html.split(/<h3 class="panel-title">/)
  for (const part of parts.slice(1)) {
    const name = part.slice(0, part.indexOf('</h3>')).trim()
    const bodyStart = part.indexOf('<div class="panel-body"')
    if (bodyStart < 0) continue
    let body = part.slice(part.indexOf('>', bodyStart) + 1)
    const next = body.indexOf('<div class="panel-heading"')
    if (next >= 0) body = body.slice(0, next)
    map.set(name, body)
  }
  return map
}

async function readPost(jar: Jar, id: number): Promise<Post> {
  const page = await get(jar, `${BASE}/posts/${id}`)
  if (page.status !== 200) throw new Error(`пост ${id}: ${page.status}`)
  const p = panels(page.html)
  const plain = (k: string) => decode((p.get(k) ?? '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim()
  const list = (k: string) => [...(p.get(k) ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map(m => decode(m[1].replace(/<[^>]+>/g, '')).trim()).filter(Boolean)
  const img = page.html.match(/storage\/posts\/[^"'?\s)]+\.(?:jpe?g|png|webp)/i)?.[0]
  return {
    id,
    title: plain('Назва'),
    author: list('authors').join(', '),
    text: htmlToText(p.get('Контент') ?? ''),
    image: img ? `${SITE}/${img}` : null,
    date: plain('Дата розміщення').slice(0, 10),
    slug: plain('Slug'),
    source: plain('Джерело походження'),
    categories: list('Категорії').join(', '),
  }
}

function normTitle(s: string): string {
  return cleanText(s).toLowerCase().replace(/[^а-щьюяєіїґa-z0-9]+/g, '')
}

const CONT = /^\(?\s*продовження\.?\s*\)?\.?\s*/i

/**
 * Твір, який на Балабонах уже розбили на серії («Найкраща у світі ялинка.
 * Серія 3»), перевірка «автор + назва» в lib/storriss-import.ts не впізнає:
 * назви різні. Тому шукаємо ще й назву, що починається так само, у того ж автора.
 */
async function alreadyAsSeries(title: string, author: string): Promise<boolean> {
  const r = await dbQuery(
    `select 1 from content
      where lower(trim(author_name)) = lower(trim($2))
        and regexp_replace(lower(title), '[^а-щьюяєіїґa-z0-9]+', '', 'g')
            like regexp_replace(lower($1), '[^а-щьюяєіїґa-z0-9]+', '', 'g') || '%'
      limit 1`,
    [title, author],
  )
  return Boolean(r.rowCount)
}

async function ensureTable() {
  await dbQuery(`create table if not exists storriss_sync (
    source_id int primary key,
    published_on date,
    title text,
    result text not null,
    content_id text,
    checked_at timestamptz not null default now()
  )`)
}

async function note(id: number, date: string, title: string, result: string, contentId: string | null = null) {
  await dbQuery(
    `insert into storriss_sync (source_id, published_on, title, result, content_id)
     values ($1, nullif($2, '')::date, $3, $4, $5)
     on conflict (source_id) do update set result = excluded.result, content_id = excluded.content_id, checked_at = now()`,
    [id, date, title, result, contentId],
  )
}

export type SyncReport = {
  scanned: number
  added: string[]
  merged: string[]
  noAuthor: string[]
  duplicates: number
  needsEditor: string[]
  failed: string[]
  more: boolean
}

export async function syncStorriss(budgetMs = 240_000): Promise<SyncReport> {
  const started = Date.now()
  await ensureTable()
  const report: SyncReport = { scanned: 0, added: [], merged: [], noAuthor: [], duplicates: 0, needsEditor: [], failed: [], more: false }

  const last = await dbQuery(`select max(published_on)::text as d from storriss_sync`)
  const lastDay = (last.rows[0] as { d: string | null }).d
  const back = lastDay ? new Date(new Date(lastDay).getTime() - 21 * 86400_000).toISOString().slice(0, 10) : FIRST_DAY
  const since = back > FIRST_DAY ? back : FIRST_DAY

  const jar = await login()

  const rows: ListRow[] = []
  for (let page = 1; page <= MAX_PAGES; page++) {
    const res = await get(jar, `${BASE}/posts?page=${page}`)
    if (res.status !== 200) throw new Error(`список постів: ${res.status}`)
    const part = parseList(res.html)
    if (!part.length) break
    rows.push(...part)
    if (part.every(r => r.date < since)) break
  }

  const seenRes = await dbQuery(`select source_id from storriss_sync`)
  const seen = new Set((seenRes.rows as { source_id: number }[]).map(r => r.source_id))
  const todo = rows.filter(r => r.newspaper && r.date >= since && !seen.has(r.id)).sort((a, b) => a.id - b.id)

  const cache = new Map<number, Post>()
  const read = async (id: number) => {
    if (!cache.has(id)) cache.set(id, await readPost(jar, id))
    return cache.get(id)!
  }

  for (const row of todo) {
    if (Date.now() - started > budgetMs) { report.more = true; break }
    report.scanned++
    try {
      const post = await read(row.id)
      const isCont = CONT.test(post.text)

      if (isCont) {
        // Шукаємо першу частину: той самий заголовок, раніший пост.
        const key = normTitle(post.title)
        const earlierRows = rows.filter(r => r.id < row.id && r.newspaper).sort((a, b) => b.id - a.id).slice(0, 120)
        let first: Post | null = null
        for (const r of earlierRows) {
          const cand = await read(r.id)
          if (normTitle(cand.title) === key && !CONT.test(cand.text)) { first = cand; break }
        }
        const tail = post.text.replace(CONT, '')
        if (first) {
          const existing = await dbQuery(
            `select id::text as id, status::text as status from content where split_part(writer_note, ' · ', 1) = $1 limit 1`,
            [`storriss:${first.id}`],
          )
          const ex = existing.rows[0] as { id: string; status: string } | undefined
          if (ex && ex.status !== 'published') {
            await dbQuery(`update content set text = text || E'\\n\\n' || $2 where id::text = $1`, [ex.id, tail])
            await note(row.id, post.date, post.title, 'merged', ex.id)
            report.merged.push(post.title)
            continue
          }
          if (ex) {
            await note(row.id, post.date, post.title, 'needs-editor', ex.id)
            report.needsEditor.push(`${post.title}: перша частина вже опублікована, друга чекає редактора`)
            continue
          }
          // Першої частини на Балабонах ще немає — переносимо обидві разом,
          // з міткою першої. Автор — з тієї частини, де він указаний.
          const author = first.author || post.author
          if (!author) {
            await note(row.id, post.date, post.title, 'no-author')
            report.noAuthor.push(post.title)
            continue
          }
          const text = `${first.text}\n\n${tail}`
          const who = await balabonyAuthor(author)
          if (await alreadyAsSeries(niceTitle(first.title, text), who)) {
            await note(first.id, first.date, first.title, 'duplicate')
            await note(row.id, post.date, post.title, 'duplicate')
            report.duplicates++
            continue
          }
          const res = await importStorrissItem({
            source_id: first.id,
            source_url: `${SITE}/posts/${first.slug}`,
            title: niceTitle(first.title, text),
            author: who,
            text,
            image_url: first.image ?? post.image,
            published_at: first.date,
            tags: first.source,
            newspaper: newspaperFromRubric(first.categories) ?? newspaperFromRubric(post.categories),
          })
          await note(first.id, first.date, first.title, res.kind)
          await note(row.id, post.date, post.title, res.kind === 'added' ? 'merged' : res.kind)
          if (res.kind === 'added') report.added.push(niceTitle(first.title, text))
          else if (res.kind === 'duplicate') report.duplicates++
          else report.failed.push(res.reason)
          continue
        }
        // Першої частини не знайшли — переносимо як є, хай редактор подивиться.
        report.needsEditor.push(`${post.title}: продовження без першої частини`)
      }

      if (!post.author) {
        await note(row.id, post.date, post.title, 'no-author')
        report.noAuthor.push(post.title)
        continue
      }
      const who = await balabonyAuthor(post.author)
      if (await alreadyAsSeries(niceTitle(post.title, post.text), who)) {
        await note(row.id, post.date, post.title, 'duplicate')
        report.duplicates++
        continue
      }
      const res = await importStorrissItem({
        source_id: post.id,
        source_url: `${SITE}/posts/${post.slug}`,
        title: niceTitle(post.title, post.text),
        author: who,
        text: post.text.replace(CONT, ''),
        image_url: post.image,
        published_at: post.date,
        tags: post.source,
        newspaper: newspaperFromRubric(post.categories),
      })
      await note(row.id, post.date, post.title, res.kind)
      if (res.kind === 'added') report.added.push(niceTitle(post.title, post.text))
      else if (res.kind === 'duplicate') report.duplicates++
      else report.failed.push(res.reason)
    } catch (e) {
      report.failed.push(`пост ${row.id}: ${(e as Error).message.slice(0, 120)}`)
    }
  }
  return report
}
