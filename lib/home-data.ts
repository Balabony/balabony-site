import { getSupabaseAdmin } from '@/lib/supabase-server'
import { toExcerpt } from '@/lib/plain-text'
import { pickPublishedText } from '@/lib/published-text'
import { readingMinutes } from '@/lib/readingTime'
import { GENRES } from '@/lib/genres'
import { authorSlug } from '@/lib/author-slug'
import { realPen } from '@/lib/pen-name'
import { fetchAll } from '@/lib/fetch-all'

/**
 * Дані головної, зібрані на сервері.
 *
 * Головна була клієнтською: серії й історії підвантажувалися fetch'ем уже в
 * браузері, тому в HTML, який отримує Google, стояла порожня оболонка — ні
 * назв, ні авторів, ні тизерів. Тут ті самі запити виконуються на сервері,
 * а сторінка віддає готовий текст.
 *
 * Логіка ротації спільна з /api/stories — вона імпортує rotateDaily звідси,
 * щоб набір на сервері й через роут не розходився.
 */

export type HomeStory = {
  id: string
  title: string
  author: string
  coverUrl: string
  coverPosition?: string
  tags: string[]
  hasAudio: boolean
  teaser: string
  url: string
  genre?: string
  duration_minutes?: number
  category?: string
  isAdult?: boolean
}

export type HomeSeries = {
  id: string
  number: number
  season: number
  title: string
  coverUrl: string
  hasAudio: boolean
  url: string
  description?: string
  teaser?: string
  durationMinutes?: number
}

type Row = { id: string; author_name: string | null; approved_at: string | null }

/**
 * Крок ротації вітрини — 1 година (рішення Богдана 16.09.2026; було 12 годин
 * з 08.09.2026, потім 3 години того ж дня).
 *
 * РАЗОМ ІЗ КРОКОМ ЗМЕНШЕНО КЕШ: `revalidate` у app/page.tsx і `s-maxage` у
 * /api/stories теж 3600. Ці три числа мусять мінятися ЗАВЖДИ РАЗОМ — кеш не
 * може бути довшим за крок, інакше читач отримає з кешу стару вітрину і
 * ротації ніби й немає.
 *
 * Нижче години не йти. Причина не технічна: читач, який повернувся на сайт
 * через годину, вже не знаходить історію, яку щойно бачив, — і це дратує
 * сильніше, ніж допомагає частіший показ. Ціна теж є: головна перебудовується
 * 24 рази на добу замість восьми, і кожна перебудова це запити в Supabase.
 */
// 25.12.2026 (рішення Богдана): крок 20 хвилин; кеш теж 1200 с.
export const ROTATION_STEP_MS = 20 * 60 * 1000

/**
 * Скільки перших карток закріплено за найновішими творами.
 * 0 = крутяться всі, без винятків (рішення Богдана 08.09.2026).
 */
export const PINNED_FRESH = 0

/**
 * Ротація вітрини без випадковості.
 *
 * ПЕРЕРОБЛЕНО 16.09.2026. Було: з усього масиву лишався ПО ОДНОМУ твору на
 * автора — найсвіжіший, — і далі крутився тільки цей зріз. Порахували на
 * живих числах (978 історій, 107 авторів): на головну могли потрапити 107
 * творів, решта 871 не з'являлася ніколи, хоч як часто крути. Стеля запиту
 * у 500 рядків відрізала ще й усе старіше.
 *
 * Стало: крутяться ВСІ твори всіх авторів (рішення Богдана).
 *
 * ЯК. Вікно рухається по АВТОРАХ, а не по творах: на кожен відрізок часу
 * беремо кілька авторів поспіль по колу, і від кожного — один твір. Номер
 * цього твору залежить від того, котрий це вже оберт по всьому колу авторів.
 * Тобто автор з'являється на вітрині з тією самою частотою, що й будь-який
 * інший, але щоразу з наступним своїм текстом.
 *
 * ЧОМУ НЕ ПРОСТО ВІКНО ПО ВСІХ ТВОРАХ. Тоді автор із шістдесятьма творами
 * зайняв би вітрину на кілька діб поспіль. Правило «один автор на екран»
 * лишається, і саме воно задає швидкість: при 107 авторах і шести картках
 * повне коло авторів — 18 відрізків, тобто 18 годин.
 *
 * ЩО ЦЕ ДАЄ, перевірено симуляцією на розподілі, близькому до нашого:
 * за десять діб показується близько 92% усього каталогу; хвіст
 * найплодовитішого автора (62 твори) розтягується довше — він фізично може
 * показати лише один свій текст за кожні 18 годин, тобто на всі шістдесят
 * два йому потрібно півтора місяця. Це чесна ціна за те, що вітрина не
 * перетворюється на сторінку одного автора.
 *
 * Випадковості немає ніде: усе рахується від номера годинного відрізка,
 * тож сервер і /api/stories завжди дають однаковий набір.
 */
/**
 * Вага автора на вітрині — скільки разів за коло він з'являється.
 * 01.11.2026 (рішення Богдана): просуваємо авторів, які багато пишуть
 * для Балабонів. Раніше всі мали вагу 1: автор із 78 творами виходив на
 * головну так само рідко, як автор з одним (≈1 година на 14), і на показ
 * усіх його текстів треба було півтора місяця. Тепер:
 *   1–4 твори → 1, 5–19 → 2, 20–49 → 3, 50+ → 4.
 * Правило «один автор на екран» лишається.
 */
export function authorWeight(works: number): number {
  if (works >= 50) return 4
  if (works >= 20) return 3
  if (works >= 5) return 2
  return 1
}

export function rotateDaily<T extends Row>(rows: T[], limit: number): T[] {
  if (rows.length === 0 || limit <= 0) return []

  // Автор → його твори. Ключ нормалізований: у базі трапляється різний
  // регістр і зайві пробіли. Твір без автора дістає ключ зі свого id, тож
  // такі твори поводяться як окремі «автори» і не злипаються в один.
  const byAuthor = new Map<string, T[]>()
  for (const r of rows) {
    const key = (r.author_name ?? '').trim().toLowerCase() || `id:${r.id}`
    const list = byAuthor.get(key)
    if (list) list.push(r)
    else byAuthor.set(key, [r])
  }

  // Свіжіше вперед, id як запасний ключ. approved_at буває null, тому
  // порівнюємо рядками — Date на null дав би NaN і порядок поплив би.
  const cmp = (a: T, b: T) => {
    const av = a.approved_at ?? ''
    const bv = b.approved_at ?? ''
    if (av !== bv) return av < bv ? 1 : -1
    return a.id < b.id ? -1 : 1
  }
  for (const list of byAuthor.values()) list.sort(cmp)

  // Порядок авторів — за їхнім найсвіжішим твором. Стабільний: той самий
  // вхід завжди дає той самий вихід, інакше набір стрибав би між запитами.
  const authors = [...byAuthor.values()].sort((a, b) => cmp(a[0], b[0]))
  const n = authors.length

  // Коло з урахуванням ваги: автор з вагою w стоїть у колі w разів,
  // рівномірно розкиданий (позиції (k + зсув) / w), щоб його появи не
  // злипалися поруч.
  type Seat = { a: number; k: number; pos: number }
  const seats: Seat[] = []
  authors.forEach((list, a) => {
    const w = authorWeight(list.length)
    for (let k = 0; k < w; k++) seats.push({ a, k, pos: (k + a / n) / w })
  })
  seats.sort((x, y) => (x.pos !== y.pos ? x.pos - y.pos : x.a - y.a))
  const L = seats.length

  const slot = Math.floor(Date.now() / ROTATION_STEP_MS)
  const start = ((slot * limit) % L + L) % L
  // Скільки повних кіл уже пройдено.
  const round = Math.floor((slot * limit) / L)

  const out: T[] = []
  const used = new Set<number>()
  for (let i = 0; i < L && out.length < limit; i++) {
    const s = seats[(start + i) % L]
    if (used.has(s.a)) continue // один автор на екран
    used.add(s.a)
    const list = authors[s.a]
    const w = authorWeight(list.length)
    // Кожна поява автора — наступний його твір. + s.a: щоб усі автори не
    // перемикали свій твір одночасно.
    out.push(list[(round * w + s.k + s.a) % list.length])
  }
  return out
}

export function buildTeaser(text: string, title?: string | null): string {
  const stripped = toExcerpt(text, 100000, title)
  if (stripped.length <= 200) return stripped
  const cut = stripped.slice(0, 200)
  const lastSpace = cut.lastIndexOf(' ')
  return (lastSpace > 120 ? cut.slice(0, lastSpace) : cut) + '…'
}

/** Якщо тривалість не задана в базі — рахуємо орієнтовний час читання (~150 слів/хв). */
function estimateMinutes(text?: string | null): number | undefined {
  if (!text) return undefined
  const words = text.trim().split(/\s+/).filter(Boolean).length
  return words ? Math.max(1, Math.round(words / 150)) : undefined
}

/* eslint-disable @typescript-eslint/no-explicit-any */
/** Рядок content → картка історії. Спільний формат для вітрини й казок. */
export function mapStory(s: any): HomeStory {
  return {
    id:               s.id,
    title:            s.title,
    author:           s.author_name,
    coverUrl:         s.cover_url ?? '/og-image.jpg',
    coverPosition:    s.cover_position ?? 'center',
    tags:             [s.genre].filter(Boolean),
    hasAudio:         false,
    teaser:           buildTeaser(pickPublishedText(s), s.title),
    url:              `/stories/${s.slug ?? s.id}`,
    genre:            s.genre ?? undefined,
    // Час читання: у частини творів duration_minutes у базі порожній, і
    // картка лишалася без тегу. Рахуємо з тексту так само, як для серій.
    duration_minutes: s.duration_minutes ?? estimateMinutes(pickPublishedText(s)),
    category:         s.category ?? undefined,
    isAdult:          s.is_adult ?? false,
  }
}

/**
 * Свіжі історії для головної: без казок, з ротацією, по одному твору на автора.
 *
 * Запит РОЗБИТО НА ДВА, і це принципово. Раніше тягнули 500 рядків одразу
 * з трьома повними текстовими колонками (text, corrected_text, humanized_text),
 * щоб показати шість карток і взяти з кожної по 200 символів на тизер. Сервер
 * качав із Supabase усі тексти бібліотеки на кожен рендер головної — звідси
 * FCP і Speed Index, які вперлися в 5,9 с (вимір 08.09.2026).
 *
 * Тепер: спершу легкий запит (лише id, author_name, approved_at) — рівно ті
 * поля, які потрібні rotateDaily; потім повні дані тільки для обраних шести.
 */
export async function getFreshStories(limit = 6): Promise<HomeStory[]> {
  try {
    const supabase = getSupabaseAdmin()

    // Крок 1 — легкий запит для ротації.
    // 01.11.2026: fetchAll — .limit(3000) насправді давав 1000 рядків (стеля Supabase).
    const { data: light, error: lightErr } = await fetchAll((a, b) => supabase
      .from('content')
      .select('id, author_name, approved_at')
      .eq('type', 'story')
      .in('status', ['approved', 'published'])
      // Дитяче з «Свіжих історій» прибираємо: воно має власний розділ нижче,
      // інакше той самий твір стоїть на головній двічі. З 09.09.2026 таких
      // жанрів два — «Казка» і «Дитяче оповідання».
      //
      // NULL != 'Казка' у SQL дає NULL, тому .neq() мовчки викидає історії
      // з порожнім жанром. Явно лишаємо і їх.
      // Лапки навколо значень обовʼязкові: «Дитяче оповідання» містить пробіл,
      // а PostgREST без лапок обірве значення на ньому.
      .or('genre.is.null,genre.not.in.("Казка","Дитяче оповідання")')
      .order('approved_at', { ascending: false, nullsFirst: false })
      // Було 500. Стеля відрізала все, що старіше, і ті твори не доходили до
      // ротації взагалі. Запит легкий — три поля, — тож беремо весь каталог.
      .order('id', { ascending: true })
      .range(a, b), 10000)

    if (lightErr) throw lightErr

    const picked = rotateDaily(light ?? [], limit)
    if (picked.length === 0) return []

    // Крок 2 — повні дані лише для обраних.
    const ids = picked.map(r => r.id)
    const { data: full, error: fullErr } = await supabase
      .from('content')
      .select('id, slug, title, author_name, genre, text, cover_url, cover_position, published_version, corrected_text, humanized_text, approved_at, duration_minutes, category, is_adult')
      .in('id', ids)

    if (fullErr) throw fullErr

    // .in() не гарантує порядок — відновлюємо той, який дала ротація.
    const byId = new Map((full ?? []).map(r => [r.id, r]))
    return ids
      .map(id => byId.get(id))
      .filter((r): r is NonNullable<typeof r> => Boolean(r))
      .map(mapStory)
  } catch {
    // Порожній масив ховає секцію — сторінка малюється без неї.
    return []
  }
}

/** Перші серії «Балабонів» для стрічки на головній. */
export async function getHomeSeries(limit = 3): Promise<HomeSeries[]> {
  try {
    const supabase = getSupabaseAdmin()

    const { data, error } = await supabase
      .from('content')
      .select('slug, episode_number, season_number, title, cover_url, audio_status, description, short_script, duration_minutes, text, hook')
      .eq('type', 'balabony')
      .eq('status', 'published')
      .order('season_number', { ascending: true })
      .order('episode_number', { ascending: true })
      .limit(limit)

    if (error) throw error

    return (data ?? []).map(r => ({
      id:       r.slug,
      number:   r.episode_number,
      season:   r.season_number,
      title:    r.title,
      coverUrl: r.cover_url ?? '/og-image.jpg',
      hasAudio: r.audio_status === 'ready',
      url:      `/episodes/${r.slug}`,
      description: r.description ?? undefined,
      // Для Балабонів description — переказ зі спойлерами, у тизер його не пускаємо.
      teaser:   r.hook ?? r.short_script ?? undefined,
      durationMinutes: r.duration_minutes ?? estimateMinutes(r.text),
    }))
  } catch {
    return []
  }
}

/**
 * Дитячий розділ головної. Той самий формат картки, що й у свіжих історій.
 *
 * Беремо ДВА жанри — «Казка» і «Дитяче оповідання». До 09.09.2026 фільтр був
 * лише по «Казці», а дитяча реалістична проза потрапляла туди ж через
 * синоніми «дитячі»/«для дітей». Тепер жанри розділені, і якби фільтр лишився
 * один, половина дитячих творів зникла б з головної зовсім.
 */
export async function getFairytales(limit = 3): Promise<HomeStory[]> {
  try {
    const supabase = getSupabaseAdmin()

    // Ротація на тому самому кроці, що й «Свіжі історії» — з 16.09.2026 це
    // щогодини. До 10.09.2026 рубрика показувала
    // просто три найновіші казки й не змінювалася тижнями. Порядок дій той
    // самий — спершу легкий запит із полями, потрібними rotateDaily, потім
    // повні дані лише для обраних трьох.
    const { data: light, error: lightErr } = await supabase
      .from('content')
      .select('id, author_name, approved_at')
      .eq('type', 'story')
      .in('status', ['approved', 'published'])
      .in('genre', ['Казка', 'Дитяче оповідання'])
      .order('approved_at', { ascending: false, nullsFirst: false })
      .limit(500)

    if (lightErr) throw lightErr

    const picked = rotateDaily(light ?? [], limit)
    if (picked.length === 0) return []

    const ids = picked.map(r => r.id)
    const { data: full, error: fullErr } = await supabase
      .from('content')
      .select('id, slug, title, author_name, genre, text, cover_url, cover_position, published_version, corrected_text, humanized_text, approved_at, duration_minutes, category, is_adult')
      .in('id', ids)

    if (fullErr) throw fullErr

    // .in() не гарантує порядок — відновлюємо той, який дала ротація.
    const byId = new Map((full ?? []).map(r => [r.id, r]))
    return ids
      .map(id => byId.get(id))
      .filter((r): r is NonNullable<typeof r> => Boolean(r))
      .map(mapStory)
  } catch {
    return []
  }
}

export type TyshaItem = {
  id: string
  number: number | null
  season?: number | null
  title: string
  cover_url: string | null
  cover_position?: string | null
  has_audio: boolean
  url: string
  description: string | null
  duration_minutes?: number
  next_teaser?: string | null
}

/**
 * Перше «чисте» речення: прибираємо рядки-репліки «Імʼя: …» і беремо
 * оповідний початок. Той самий код використовує /api/tysha.
 */
export function makeExcerpt(text?: string | null, max = 160): string | null {
  if (!text) return null
  const clean = text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .filter((l) => !/^[\p{Lu}][\p{L}'\u02bc\- ]{1,23}:\s/u.test(l))
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim()
  const base = clean || text.replace(/\s+/g, ' ').trim()
  if (base.length <= max) return base
  const cut = base.slice(0, max)
  const lastSpace = cut.lastIndexOf(' ')
  return (lastSpace > 40 ? cut.slice(0, lastSpace) : cut).trim() + '\u2026'
}

/**
 * Серії «Тиші»: published або scheduled, чий час уже настав — так планувальник
 * публікує серію в заданий момент навіть на дешевому тарифі.
 */
export async function getTyshaItems(limit?: number): Promise<TyshaItem[]> {
  try {
    const nowIso = new Date().toISOString()
    const supabase = getSupabaseAdmin()

    let query = supabase
      .from('content')
      .select('slug, episode_number, season_number, title, cover_url, cover_position, audio_status, description, short_description, text, corrected_text, humanized_text, published_version, hook, next_teaser')
      .eq('type', 'tysha')
      .or(`status.eq.published,and(status.eq.scheduled,publish_at.lte.${nowIso})`)
      .order('season_number', { ascending: true })
      .order('episode_number', { ascending: true })

    if (limit) query = query.limit(limit)

    const { data, error } = await query
    if (error) throw error

    return (data ?? []).map((r) => ({
      id: r.slug,
      number: r.episode_number,
      season: r.season_number,
      title: r.title,
      cover_url: r.cover_url,
      cover_position: r.cover_position ?? null,
      has_audio: r.audio_status === 'ready',
      url: `/tysha/${r.slug}`,
      description: r.hook ?? r.short_description ?? r.description ?? makeExcerpt(r.text) ?? null,
      duration_minutes: readingMinutes(r) || undefined,
      next_teaser: r.next_teaser ?? null,
    }))
  } catch {
    return []
  }
}

export type GenreCount = { genre: string; count: number }

/**
 * Кількість опублікованих історій у кожному жанрі.
 *
 * Жанр без жодного твору у відповідь не потрапляє: читач, який натиснув
 * «Детектив» і побачив порожньо, більше не натисне нічого.
 *
 * Рахуємо запитами count по кожному жанру, а не вибіркою всіх творів:
 * рядків уже понад тисячу, і тягнути їх заради дев'яти чисел марно.
 */
export async function getGenreCounts(): Promise<GenreCount[]> {
  try {
    const db = getSupabaseAdmin()

    const counts = await Promise.all(
      GENRES.map(async (genre) => {
        const { count } = await db
          .from('content')
          .select('id', { count: 'exact', head: true })
          .eq('type', 'story')
          .in('status', ['approved', 'published'])
          .eq('genre', genre)
        return { genre, count: count ?? 0 }
      }),
    )

    return counts.filter((g) => g.count > 0)
  } catch {
    return []
  }
}

export type SiteStats = { works: number; authors: number; fresh: number }

/**
 * Числа для рядка фактів під гаслом.
 *
 * Авторів рахуємо за підписом (author_name), а не за профілями: більшість
 * творів прийшла з газет від людей без кабінету, і рахунок профілів
 * применшив би вчетверо. Лише type='story' — епізоди серіалів читач
 * історіями не називає.
 */
export async function getSiteStats(): Promise<SiteStats> {
  const PAGE = 1000
  try {
    const supabase = getSupabaseAdmin()

    let works = 0
    const names = new Set<string>()
    let fresh = 0
    const since = new Date(Date.now() - 30 * 86400000).toISOString()

    // Сторінками: Supabase мовчки віддає максимум 1000 рядків, і без цього
    // всі числа завмерли б на тисячі.
    for (let from = 0; from < 100_000; from += PAGE) {
      const { data, error } = await supabase
        .from('content')
        .select('author_name, created_at')
        .eq('type', 'story')
        .in('status', ['approved', 'published'])
        .range(from, from + PAGE - 1)

      if (error || !data) break

      for (const r of data as { author_name: string | null; created_at: string | null }[]) {
        works++
        const n = (r.author_name ?? '').trim()
        if (n) names.add(n.toLowerCase())
        if (r.created_at && r.created_at >= since) fresh++
      }

      if (data.length < PAGE) break
    }

    return { works, authors: names.size, fresh }
  } catch {
    return { works: 0, authors: 0, fresh: 0 }
  }
}

export type StripAuthor = { slug: string; name: string; avatar: string | null; initials: string }

function initialsOf(name: string): string {
  const parts = name.split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase()
  return (parts[0].slice(0, 1) + parts[1].slice(0, 1)).toUpperCase()
}

/**
 * Автори для рядка «Наші автори».
 *
 * Показуємо активних, не схованих перемикачем, із щонайменше одним
 * опублікованим твором і з фотографією. Вимога фото свідома: рядок
 * золотих кружечків з ініціалами виглядає порожньо, а так автор бачить,
 * що фото виводить його на головну, і надсилає.
 *
 * Порядок — щоденна ротація зсувом вікна: детерміновано, тому всі
 * відвідувачі за добу бачать однакове.
 */
export async function getStripAuthors(limit = 8): Promise<StripAuthor[]> {
  const PAGE = 1000
  try {
    const supabase = getSupabaseAdmin()

    const { data: profileData, error } = await supabase
      .from('author_profiles')
      .select('user_id, display_name, pen_name, avatar_url, hide_from_directory')
      .eq('is_active', true)

    if (error || !profileData) return []
    const profiles = profileData as {
      user_id: string
      display_name: string | null
      pen_name: string | null
      avatar_url: string | null
      hide_from_directory: boolean | null
    }[]

    // Автори, у яких є хоч один опублікований твір. Сторінками:
    // Supabase мовчки віддає максимум 1000 рядків.
    const withWorks = new Set<string>()
    for (let from = 0; from < 10000; from += PAGE) {
      const { data, error: wErr } = await supabase
        .from('content')
        .select('author_id')
        .eq('type', 'story')
        .in('status', ['approved', 'published'])
        .not('author_id', 'is', null)
        .range(from, from + PAGE - 1)
      if (wErr || !data || data.length === 0) break
      for (const r of data as { author_id: string | null }[]) {
        if (r.author_id) withWorks.add(r.author_id)
      }
      if (data.length < PAGE) break
    }

    const all: StripAuthor[] = []
    for (const p of profiles) {
      if (p.hide_from_directory) continue
      if (!withWorks.has(p.user_id)) continue
      if (!p.avatar_url?.trim()) continue
      const name = realPen(p.pen_name) || p.display_name?.trim() || ''
      if (!name) continue
      all.push({ slug: authorSlug(name), name, avatar: p.avatar_url, initials: initialsOf(name) })
    }

    if (all.length === 0) return []

    // Стабільний порядок, щоб зсув був передбачуваний.
    all.sort((a, b) => (a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0))

    const day = Math.floor(Date.now() / 86400000)
    const start = ((day * limit) % all.length + all.length) % all.length
    const out: StripAuthor[] = []
    for (let i = 0; i < Math.min(limit, all.length); i++) {
      out.push(all[(start + i) % all.length])
    }
    return out
  } catch {
    return []
  }
}
