import { type Jar, cookieHeader, login, remember, vGet } from '@/lib/storriss-showbiz'

/**
 * Щоденне відкриття запланованих історій «Долі» на Storriss (20.12.2026).
 *
 * Богдан: «треба щоб все автоматом само завантажилось згідно черги». Історії «Доль» на місяць
 * заводяться заздалегідь прихованими («Не відображається на сайті»), кожна з датою свого дня.
 * Cron /api/cron/storriss-doli-open щоранку о 06:00 за Києвом робить видимою ту, чия дата — сьогодні
 * (і ті, що за останні два дні з якоїсь причини лишилися прихованими). Старіших прихованих не чіпаємо:
 * їх могли сховати навмисно.
 *
 * Працює тим самим користувачем Voyager, що й перенесення історій і новини зірок
 * (STORRISS_ADMIN_EMAIL / STORRISS_ADMIN_PASSWORD). Ролі «Балабони» для цього потрібне право Edit Posts.
 */

const BASE = 'https://storriss.com/st0r1s5ecret'
const RUBRIC = 'ДОЛІ'
const MAX_PAGES = 15
const CATCH_UP_DAYS = 2

export type ListRow = { id: number; title: string; hidden: boolean; date: string; categories: string }

const ENT: Record<string, string> = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", laquo: '«', raquo: '»', mdash: '—', ndash: '–', hellip: '…', rsquo: '’' }
export function decode(s: string): string {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&([a-z]+);/gi, (m, n) => ENT[n.toLowerCase()] ?? m)
}
const cell = (s: string) => decode(s.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim()

/** Рядки зі списку постів адмінки: id, назва, чи прихований, дата розміщення, рубрики. */
export function parseAdminList(html: string): ListRow[] {
  // Стовпці шукаємо за заголовками: у ролі без права видаляти немає першого стовпця з галочками,
  // тож номери стовпців у користувача «Балабони» інші, ніж в адміністратора.
  const head = html.slice(html.indexOf('<thead'), html.indexOf('</thead>'))
  const names = [...head.matchAll(/<th[^>]*>([\s\S]*?)<\/th>/gi)].map((m) => cell(m[1]))
  const col = (re: RegExp, fallback: number) => {
    const i = names.findIndex((n) => re.test(n))
    return i >= 0 ? i : fallback
  }
  const cId = col(/^Id$/i, 1)
  const cTitle = col(/^Назва$/i, 3)
  const cVisible = col(/^Опублікован/i, 4)
  const cCats = col(/^Категорії$/i, 9)
  const out: ListRow[] = []
  const body = html.slice(html.indexOf('<tbody'))
  for (const tr of body.split(/<tr[\s>]/i).slice(1)) {
    const tds = [...tr.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((m) => cell(m[1]))
    const id = Number(tds[cId])
    const date = tr.match(/(\d{4}-\d{2}-\d{2}) \d{2}:\d{2}:\d{2}/)?.[1]
    if (!id || !date) continue
    out.push({ id, title: tds[cTitle] ?? '', hidden: /Не відображається/.test(tds[cVisible] ?? ''), date, categories: tds[cCats] ?? '' })
  }
  return out
}

/**
 * Поля форми редагування, як їх надіслав би браузер: input (крім файлів і незазначених чекбоксів),
 * textarea, select (лише вибрані option). Порядок збережено.
 */
export function serializeForm(html: string): { action: string; fields: [string, string][] } {
  const start = html.search(/<form[^>]+action="[^"]*\/posts\/\d+"/i)
  if (start < 0) throw new Error('немає форми редагування поста')
  const end = html.indexOf('</form>', start)
  const form = html.slice(start, end)
  const action = decode(form.match(/action="([^"]+)"/i)![1])
  const fields: [string, string][] = []
  const attr = (tag: string, name: string) => tag.match(new RegExp(`\\s${name}="([^"]*)"`, 'i'))?.[1]
  const re = /<(input|textarea|select)\b([^>]*)>([\s\S]*?)?(?=<(?:input|textarea|select)\b|$)/gi
  for (const m of form.matchAll(re)) {
    const kind = m[1].toLowerCase()
    const tag = `<${m[1]}${m[2]}>`
    const name = attr(tag, 'name')
    if (!name || /\sdisabled[\s>=]/i.test(tag)) continue
    if (kind === 'input') {
      const type = (attr(tag, 'type') ?? 'text').toLowerCase()
      if (['file', 'submit', 'button', 'image', 'reset'].includes(type)) continue
      if ((type === 'checkbox' || type === 'radio') && !/\schecked[\s>=/]/i.test(tag + ' ')) continue
      fields.push([name, decode(attr(tag, 'value') ?? (type === 'checkbox' ? 'on' : ''))])
    } else if (kind === 'textarea') {
      const rest = m[3] ?? ''
      // Як браузер: перший перенос рядка одразу після <textarea> не входить у значення; CRLF → LF.
      fields.push([name, decode(rest.slice(0, rest.search(/<\/textarea>/i)).replace(/^\r?\n/, '')).replace(/\r\n/g, '\n')])
    } else {
      const rest = m[3] ?? ''
      const inner = rest.slice(0, rest.search(/<\/select>/i))
      for (const o of inner.matchAll(/<option\b([^>]*)>([\s\S]*?)<\/option>/gi)) {
        if (/\sselected[\s>=]/i.test(o[1] + ' ')) fields.push([name, decode(attr(`<o${o[1]}>`, 'value') ?? cell(o[2]))])
      }
    }
  }
  return { action, fields }
}

function kyivDay(offsetDays = 0): string {
  const d = new Date(Date.now() - offsetDays * 86400_000)
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Kyiv', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d)
}

/** Список постів від найпізнішої дати розміщення: заплановані «Долі» завжди на перших сторінках, хоч скільки новин виходить щодня. */
function listUrl(page: number): string {
  return `${BASE}/posts?order_by=published_at&sort_order=desc&page=${page}`
}

async function makeVisible(jar: Jar, id: number): Promise<void> {
  const page = await vGet(jar, `${BASE}/posts/${id}/edit`)
  if (page.status !== 200) throw new Error(`форма поста ${id}: ${page.status} (чи є в ролі право Edit Posts?)`)
  const { action, fields } = serializeForm(page.html)
  if (!fields.some(([k]) => k === '_token')) throw new Error(`у формі поста ${id} немає _token`)
  if (!fields.some(([k]) => k === 'title')) throw new Error(`у формі поста ${id} немає назви — не зберігаю`)
  const fd = new FormData()
  for (const [k, v] of fields) if (k !== 'visible') fd.append(k, v)
  fd.append('visible', 'on')
  const res = await fetch(action, { method: 'POST', headers: { cookie: cookieHeader(jar), 'user-agent': 'Balabony storriss-doli-open' }, body: fd, redirect: 'manual' })
  remember(jar, res)
  const where = res.headers.get('location') ?? ''
  if (res.status !== 302 || /\/edit|\/login/.test(where)) throw new Error(`Storriss не зберіг пост ${id} (${res.status} → ${where || 'без переадресації'})`)
}

export type OpenReport = { today: string; candidates: { id: number; title: string; date: string }[]; opened: number[]; failed: string[]; dry: boolean }

export async function openScheduledDoli(opts: { dry?: boolean } = {}): Promise<OpenReport> {
  const today = kyivDay()
  const from = kyivDay(CATCH_UP_DAYS)
  const jar = await login()
  const rows: ListRow[] = []
  for (let p = 1; p <= MAX_PAGES; p++) {
    const page = await vGet(jar, listUrl(p))
    if (page.status !== 200) throw new Error(`список постів: ${page.status}`)
    const part = parseAdminList(page.html)
    if (!part.length) break
    rows.push(...part)
    if (part.every((r) => r.date < from)) break
  }
  const candidates = rows
    .filter((r) => r.hidden && r.categories.toUpperCase().includes(RUBRIC) && r.date >= from && r.date <= today)
    .sort((a, b) => a.date.localeCompare(b.date))
  const report: OpenReport = { today, candidates: candidates.map(({ id, title, date }) => ({ id, title, date })), opened: [], failed: [], dry: Boolean(opts.dry) }
  if (opts.dry) return report
  for (const c of candidates) {
    try {
      await makeVisible(jar, c.id)
      report.opened.push(c.id)
    } catch (e) {
      report.failed.push((e as Error).message)
    }
  }
  return report
}

/** Для перевірки: які заплановані приховані «Долі» стоять у черзі на найближчі дні (нічого не змінює). */
export async function upcomingDoli(days = 40): Promise<{ scanned: number; rows: ListRow[] }> {
  const jar = await login()
  const to = new Date(Date.now() + days * 86400_000).toISOString().slice(0, 10)
  const rows: ListRow[] = []
  for (let p = 1; p <= MAX_PAGES; p++) {
    const page = await vGet(jar, listUrl(p))
    const part = parseAdminList(page.html)
    if (!part.length) break
    rows.push(...part)
    if (part.every((r) => r.date < kyivDay())) break
  }
  return { scanned: rows.length, rows: rows.filter((r) => r.hidden && r.categories.toUpperCase().includes(RUBRIC) && r.date <= to).sort((a, b) => a.date.localeCompare(b.date)) }
}

/** Перевірка доступу без змін: бот відкриває форму першої історії з черги й читає її, нічого не зберігаючи. */
export async function checkEditAccess(): Promise<{ id: number | null; status: number | null; formOk: boolean; fields: number }> {
  const { rows } = await upcomingDoli(40)
  if (!rows.length) return { id: null, status: null, formOk: false, fields: 0 }
  const jar = await login()
  const page = await vGet(jar, `${BASE}/posts/${rows[0].id}/edit`)
  if (page.status !== 200) return { id: rows[0].id, status: page.status, formOk: false, fields: 0 }
  const { fields } = serializeForm(page.html)
  const formOk = fields.some(([k]) => k === '_token') && fields.some(([k]) => k === 'title')
  return { id: rows[0].id, status: page.status, formOk, fields: fields.length }
}
