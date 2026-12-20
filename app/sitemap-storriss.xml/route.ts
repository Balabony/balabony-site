/**
 * /sitemap-storriss.xml — додаткова карта сайту для storriss.com (19.12.2026).
 *
 * Чому вона тут, а не на storriss.com: основна карта Storriss
 * (storriss.com/sitemap.xml) містить лише статті й кілька сторінок.
 * Сонник (понад тисячу слів), дні й місяці календаря та рубрики туди не
 * потрапляють, а змінити код Storriss зараз немає кому. Google дозволяє
 * тримати карту одного сайту на іншому, якщо обидва підтверджені в одному
 * акаунті Search Console (так і є: https://balabony.com/ і
 * https://storriss.com/). Цю карту подають у Search Console ресурсу
 * balabony.com.
 *
 * Адреси не вписані руками: раз на добу маршрут читає сторінки-покажчики
 * Storriss (літери сонника, місяці календаря, головну) і збирає посилання.
 * Нові слова сонника потраплять у карту самі.
 *
 * lastmod не ставимо: справжньої дати зміни ці сторінки не показують,
 * а вигадана дата лише вчить Google не вірити карті.
 */

// Динамічно: невдалу (урізану) карту не кешуємо, вдалу кешує CDN на добу.
export const dynamic = 'force-dynamic'
export const maxDuration = 60

const SITE = 'https://storriss.com'

// Місяці календаря так, як їх пише Storriss в адресах.
const MONTHS = [
  'sichen', 'lutuy', 'berezen', 'kviten', 'traven', 'cherven',
  'lupen', 'serpen', 'veresen', 'jovten', 'lustopad', 'gruden',
]
// 2027 додано 19.12.2026: сторінки місяців 2027 року вже є на Storriss.
const CAL_YEARS = [2026, 2027]

// Головні рубрики з меню Storriss. Решта (понад двісті) — випадкові
// й порожні, їх у карту свідомо не беремо.
const CATEGORIES = [
  'fakti', 'lyudi', 'doli', 'istoriyi',
  'zhittyevi-istoriyi-gazeta-zhittya', 'gazeta-zhittya-istoriyi',
  'gazeta-zhittyevi-istoriyi', 'gazeta-najkrashi-zhinochi-istoriyi',
  'seriali', 'duzhe-smachno', 'pershi-stravi', 'drugi-stravi',
  'recepti-salativ', 'kulinarni-recepti', 'smakoliki',
]

const STATIC_PATHS = [
  '/dreams',
  '/game',
  '/calendar',
  '/calendar/download',
  '/horoscope',
  '/horoscope/today',
  '/horoscope/tomorrow',
  '/horoscope/week',
  '/pages/znaki-zodiaku',
  '/pages/yake-sogodni-svyato',
  '/pages/cerkovni-svyata',
  '/pages/kalendar-2026',
  '/pages/slova',
]

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

async function getHtml(path: string): Promise<string> {
  try {
    const res = await fetch(SITE + path, {
      headers: { 'User-Agent': 'BalabonySitemapBot/1.0 (+https://balabony.com)' },
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(15000),
    })
    if (!res.ok) return ''
    return await res.text()
  } catch {
    return ''
  }
}

/** Внутрішні шляхи зі сторінки, без параметрів і якорів. */
function paths(html: string): string[] {
  const out: string[] = []
  const re = /href="(?:https?:\/\/(?:www\.)?storriss\.com)?(\/[^"#?]*)/g
  let m: RegExpExecArray | null
  while ((m = re.exec(html))) out.push(m[1])
  return out
}

export async function GET() {
  const urls = new Set<string>()
  STATIC_PATHS.forEach((p) => urls.add(p))
  CATEGORIES.forEach((c) => urls.add(`/categories/${c}`))

  // Сонник: покажчик → літери → слова.
  const dreamsIndex = await getHtml('/dreams')
  const letters = [...new Set(paths(dreamsIndex).filter((p) => /^\/dreams\/[a-z]+$/.test(p)))]
  const letterPages = await Promise.all(letters.map((l) => getHtml(l)))
  letters.forEach((l, i) => {
    if (!letterPages[i]) return
    urls.add(l)
    paths(letterPages[i])
      .filter((p) => /^\/dream\/[a-z0-9-]+$/.test(p))
      .forEach((p) => urls.add(p))
  })

  // Календар: місяці → дні.
  const monthPaths = CAL_YEARS.flatMap((y) => MONTHS.map((m) => `/calendar/${m}/${y}`))
  const monthPages = await Promise.all(monthPaths.map((p) => getHtml(p)))
  monthPaths.forEach((p, i) => {
    if (!monthPages[i]) return
    urls.add(p)
    paths(monthPages[i])
      .filter((x) => /^\/calendar\/\d+$/.test(x))
      .forEach((x) => urls.add(x))
  })

  const rows = [...urls]
    .sort()
    .map((p) => `  <url>\n    <loc>${esc(SITE + p)}</loc>\n  </url>`)
    .join('\n')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows}\n</urlset>\n`

  // Якщо Storriss не відповів і сонник порожній — не віддаємо урізану
  // карту в кеш на добу.
  const healthy = letterPages.some(Boolean) && monthPages.some(Boolean)
  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': healthy
        ? 'public, s-maxage=86400, stale-while-revalidate=86400'
        : 'no-store',
    },
  })
}
