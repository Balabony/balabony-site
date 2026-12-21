import type { Metadata } from 'next'
import Link from 'next/link'
import Header from '../components/Header'
import Footer from '../components/Footer'
import { ThemeProvider } from '../context/ThemeContext'
import { OZVUCHENNYA_50 } from './ozvuchennia-50-tvoriv'
import HolosyWorkCard, { HolosyStyles, type HolosyCardData } from './HolosyWorkCard'
import { getSupabaseAdmin } from '@/lib/supabase-server'
import { toExcerpt } from '@/lib/plain-text'
import HolosyA11yBar from './HolosyA11yBar'
import { vikDlyaSlug } from './vik-obmezhennia'

export const revalidate = 900

const NAVY_DEEP = '#0a1628'
const GOLD = '#ef9f27'
const FONT = "'Montserrat', Arial, sans-serif"

export const metadata: Metadata = {
  title: 'Українські аудіоісторії — слухати онлайн безкоштовно | Балабони',
  description:
    '65 творів українських авторів, озвучених кількома голосами. Слухайте оповідання й казки онлайн безкоштовно.',
  alternates: { canonical: '/holosy' },
}

type VoiceCard = {
  /** Підпис над програвачем (лише ім'я). */
  name: string
  file: string
  /** Фото зі студії запису (файл на lvivdim.com). */
  photo: number
}

// 06.12.2026: шість реальних голосів замість чотирьох умовних карток. Тут фрагменти
// початку історії по 30–40 с, вирізані з повних записів (по ~3 хв) між паузами.
// Аудіо в /public кешується браузером на рік (immutable). Після заміни файлів підніміть версію,
// інакше слухачі й далі бачитимуть старі записи.
const AUDIO_VERSION = '20261207k'

const PHOTO_BASE ='https://lvivdim.com/wp-content/uploads/igs-media/ucare-studio-'

const VOICES: VoiceCard[] = [
  { name: 'Ксеня', file: 'holos-1-ksenia-fragment.mp3', photo: 1 },
  { name: 'Олесь', file: 'holos-2-oles-fragment.mp3', photo: 2 },
  { name: 'Тетяна', file: 'holos-3-tetiana-fragment.mp3', photo: 3 },
  { name: 'Таміла', file: 'holos-4-tamila-fragment.mp3', photo: 4 },
  { name: 'Наталія', file: 'holos-5-nataliia-fragment.mp3', photo: 5 },
  { name: 'Оксана', file: 'holos-6-oksana-fragment.mp3', photo: 6 },
]

const AMBER_KIDS = '#7fd1ae'

// Рубрики на сторінці: у базі жанри записані по-різному («гумор», «мемуар», «Казки для дітей 8-12 років»…),
// тому зводимо їх до кількох зрозумілих читачеві рубрик. Порядок: війна — першою, дитячі — в самому кінці.
type Rubric = { key: string; title: string; kids: boolean; test: RegExp }

const RUBRICS: Rubric[] = [
  { key: 'war', title: 'Військова проза', kids: false, test: /війн|військ/ },
  { key: 'life', title: 'Життєві історії', kids: false, test: /життєв|мемуар|спогад|ностальг|етюд/ },
  { key: 'family', title: 'Сімейні історії', kids: false, test: /сім/ },
  { key: 'love', title: 'Про кохання', kids: false, test: /кохан|любов|романт/ },
  { key: 'drama', title: 'Драма', kids: false, test: /драм|сумн/ },
  { key: 'humor', title: 'Смішні історії', kids: false, test: /гумор|смішн|сатир|комед/ },
  { key: 'mystic', title: 'Містика та фантастика', kids: false, test: /містик|жах|горор|трилер|надприрод|фантаст/ },
  { key: 'detective', title: 'Детективи', kids: false, test: /детектив/ },
  { key: 'interview', title: 'Інтерв’ю', kids: false, test: /інтерв/ },
  { key: 'kids', title: 'Казки для дітей', kids: true, test: /казк|дитяч|діт/ },
]
const DEFAULT_RUBRIC = RUBRICS[1]

function rubricOf(genre: string): Rubric {
  const g = genre.toLowerCase()
  // «Казки для дітей…» треба перевірити раніше за «сім» і «любов» тощо, тому дитячу рубрику ловимо першою.
  const kids = RUBRICS[RUBRICS.length - 1]
  if (kids.test.test(g)) return kids
  return RUBRICS.find((r) => r.test.test(g)) ?? DEFAULT_RUBRIC
}

// Опис в базі часто починається з назви історії (іноді великими літерами) — для слуху це зайвий дубль.
function stripTitle(teaser: string, title: string): string {
  const letters = (t: string) => t.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')
  const want = letters(title)
  if (!want) return teaser
  let got = ''
  for (let i = 0; i < teaser.length && i < title.length + 30; i++) {
    if (/[\p{L}\p{N}]/u.test(teaser[i])) got += teaser[i].toLowerCase()
    if (got.length === want.length) {
      return got === want ? teaser.slice(i + 1).replace(/^[\s.…!?:;,—–-]+/, '') : teaser
    }
  }
  return teaser
}

// Відмінок після числівника: 1 твір, 2–4 твори, 5+ творів (11–14 — завжди «творів»).
function ukPlural(n: number, one: string, few: string, many: string): string {
  const m10 = n % 10, m100 = n % 100
  if (m10 === 1 && m100 !== 11) return one
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few
  return many
}

const PINNED_FIRST = ['iakby-ne-viina-iakby-ne-vona', 'reanimatsiia-valsu', 'tortik-z-vishenkoyu-i-fioletovi-koti']

type Group = { key: string; title: string; kids: boolean; items: HolosyCardData[] }

const ADULT_TALE_SLUGS = new Set(['tortik-z-vishenkoyu-i-fioletovi-koti'])

function buildGroups(items: (HolosyCardData & { genreKey: string })[]): Group[] {
  const map = new Map<string, Group>()
  for (const it of items) {
    let r = it.genreKey === 'Військова проза' ? RUBRICS[0] : rubricOf(it.genreKey)
    // 18.12.2026: казка для дорослих (18+) не може стояти в рубриці «Казки для дітей»
    if (r.kids && (it.isAdult || ADULT_TALE_SLUGS.has(it.slug))) r = RUBRICS.find((x) => x.key === 'drama') ?? RUBRICS[1]
    let g = map.get(r.key)
    if (!g) {
      g = { key: r.key, title: r.title, kids: r.kids, items: [] }
      map.set(r.key, g)
    }
    // Усі твори з рубрик «Для дорослих» отримують 18+, якщо для них не задано інший вік у vik-obmezhennia.ts
    g.items.push(r.kids ? it : { ...it, isAdult: true })
  }
  const order = (k: string) => RUBRICS.findIndex((r) => r.key === k)
  const ageOf = (slug: string) => parseInt(vikDlyaSlug(slug) ?? '', 10) || 0
  for (const g of map.values()) if (g.kids) g.items.sort((x, y) => ageOf(x.slug) - ageOf(y.slug))
  // 13.12.2026: твори Тетяни Біденко йдуть на сторінці першими (у своїй рубриці; рубрика «Військова проза» — перша на сторінці)
  const pinned = (slug: string) => (PINNED_FIRST.indexOf(slug) + 1) || 99
  for (const g of map.values()) g.items.sort((x, y) => pinned(x.slug) - pinned(y.slug))
  return [...map.values()].sort((x, y) => order(x.key) - order(y.key))
}

// Історії, де війна — основна тема чи тло сюжету, але в базі жанр поставлено інший (07.12.2026, ручна перевірка текстів).
const WAR_SLUGS = new Set([
  'iakby-ne-viina-iakby-ne-vona',
  'reanimatsiia-valsu',
  'sho-take-shastya',
  'sonechko368',
  'spovid-vchitelki',
  'dityachi-spovidi',
])

async function getCards(): Promise<Map<string, Partial<HolosyCardData> & { genreKey?: string; dbAudio?: string }>> {
  const slugs = OZVUCHENNYA_50.flatMap((a) => a.works.map((w) => w.slug))
  const out = new Map<string, Partial<HolosyCardData> & { genreKey?: string; dbAudio?: string }>()
  try {
    const { data } = await getSupabaseAdmin()
      .from('content')
      .select('slug, cover_url, cover_position, preview_text, duration_minutes, genre, is_adult, audio_url, audio_status')
      .eq('type', 'story')
      .in('slug', slugs)
    for (const r of (data ?? []) as { slug: string; cover_url: string | null; cover_position: string | null; preview_text: string | null; duration_minutes: number | null; genre: string | null; is_adult: boolean | null; audio_url: string | null; audio_status: string | null }[]) {
      out.set(r.slug, {
        coverUrl: r.cover_url,
        coverPosition: r.cover_position ?? undefined,
        teaser: toExcerpt(r.preview_text, 200),
        minutes: r.duration_minutes ?? undefined,
        isAdult: !!r.is_adult,
        // Озвучення з бази (audio_status = ready): картка бере його, якщо у списку файл не вказано.
        dbAudio: r.audio_status === 'ready' && r.audio_url ? r.audio_url : undefined,
        genreKey: (r.genre ?? '').trim() || 'Життєві історії',
        genre: (r.genre ?? '').trim() || undefined,
      })
    }
  } catch {
    // без бази картки покажуться з брендовою обкладинкою
  }
  return out
}

// Ручне кадрування карток: тримає обличчя в кадрі, не залежить від поля cover_position у базі.
const COVER_FRAME: Record<string, string> = {
  'dityachi-spovidi': '50% 38%',
  'koly-u-sertsi-bil': '50% 28%',
  'zaichyk-iakyi-zbyrav-tyshu': '50% 56%',
}

export default async function HolosyPage() {
  const extra = await getCards()
  const all = OZVUCHENNYA_50.flatMap((a) =>
    a.works.map((w) => {
      const e = extra.get(w.slug)
      return {
        slug: w.slug,
        title: w.title,
        author: a.author,
        audio: w.audio ?? e?.dbAudio,
        audioMinutes: w.audioMinutes,
        video: w.video,
        coverUrl: e?.coverUrl ?? null,
        coverPosition: COVER_FRAME[w.slug] ?? e?.coverPosition,
        teaser: stripTitle(e?.teaser ?? '', w.title),
        minutes: e?.minutes,
        isAdult: e?.isAdult,
        genreKey: WAR_SLUGS.has(w.slug) ? 'Військова проза' : e?.genreKey ?? 'Життєві історії',
        genre: e?.genre,
      }
    }),
  )
  const voiced = all.filter((w) => w.audio)
  const groups = buildGroups(voiced)
  return (
    <ThemeProvider>
      <Header />
      <main style={{ background: NAVY_DEEP, padding: '48px 20px 72px', fontFamily: FONT }}>
        <div style={{ maxWidth: 860, margin: '0 auto' }}>
          <section>
            <h1 style={{ fontSize: 30, fontWeight: 800, color: '#f5f0e8', lineHeight: 1.22, margin: '0 0 12px' }}>Українські аудіоісторії для ветеранів, людей із порушеннями зору та їхніх дітей</h1>
            <p style={{ fontSize: 14.5, lineHeight: 1.65, color: '#c9d4e8', margin: '0 0 14px' }}>
              Слухайте безкоштовно онлайн сучасну українську прозу, записану як багатоголосе аудіо.
              У межах проєкту «Українські аудіоісторії» озвучено {voiced.length} {ukPlural(voiced.length, 'твір', 'твори', 'творів')} авторів, яких найбільше читають і дочитують у нас.
            </p>
            <div style={{ fontWeight: 700, color: GOLD, fontSize: 15, marginBottom: 6 }}>
              {(() => { const w = voiced.length; const a = new Set(voiced.map((v) => v.author)).size; return `${w} ${ukPlural(w, 'твір', 'твори', 'творів')}, ${a} ${ukPlural(a, 'автор', 'автори', 'авторів')}` })()}
            </div>
            <HolosyStyles />
            <HolosyA11yBar />
            <nav aria-label="Рубрики озвучених історій" style={{ display: 'flex', flexWrap: 'wrap', gap: 8, margin: '14px 0 4px' }}>
              {groups.map((g) => (
                <a key={g.key} href={`#rubryka-${g.key}`} style={{ fontSize: 13, fontWeight: 600, color: '#dbe4f0', border: '1px solid rgba(239,159,39,.5)', borderRadius: 20, padding: '5px 12px', textDecoration: 'none' }}>
                  {g.title} · {g.items.length}
                </a>
              ))}
            </nav>
            {groups.map((g) => (
              <div key={g.key} id={`rubryka-${g.key}`} style={{ marginTop: 26, scrollMarginTop: 80 }}>
                <h2 style={{ fontSize: 20, fontWeight: 700, color: '#f5f0e8', margin: '0 0 4px' }}>
                  {g.title} <span style={{ color: '#8fa3c4', fontWeight: 600, fontSize: 14 }}>· {g.items.length}</span>
                </h2>
                <div style={{ fontSize: 13, color: g.kids ? AMBER_KIDS : '#8fa3c4', fontWeight: 600, marginBottom: 12 }}>
                  {g.kids ? 'Для дітей' : 'Для дорослих'}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(275px, 100%), 1fr))', gap: 20, alignItems: 'stretch' }}>
                  {g.items.map((c, i) => (
                    <HolosyWorkCard key={c.slug} w={c} version={AUDIO_VERSION} priority={g.key === groups[0].key && i < 2} />
                  ))}
                </div>
              </div>
            ))}
          </section>

          <div style={{ marginTop: 56 }} />
          <h2 style={{ fontSize: 26, fontWeight: 800, color: '#f5f0e8', lineHeight: 1.22, margin: '0 0 14px' }}>
            Голоси Балабонів
          </h2>

          <p style={{ fontSize: 16, lineHeight: 1.65, color: '#dbe4f0', margin: '0 0 26px' }}>
            Шість голосів, якими звучать історії наших авторів. Під кожним — фрагмент на 30–40 секунд, щоб ви могли
            відрізнити голоси на слух.{' '}
            <Link href="/cherga" style={{ color: GOLD, fontWeight: 600 }}>
              Черга на озвучення
            </Link>{' '}
            — читачі голосують, що озвучити далі.
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: 16,
              marginBottom: 32,
            }}
          >
            {VOICES.map((v, i) => (
              <div
                key={v.name}
                style={{
                  background: 'linear-gradient(180deg, #11234a 0%, #0f1e3a 100%)',
                  border: '1px solid rgba(239,159,39,0.28)',
                  borderRadius: 16,
                  padding: '22px 20px 20px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`${PHOTO_BASE}${v.photo}.jpg`}
                    alt=""
                    width={68}
                    height={68}
                    loading="lazy"
                    style={{
                      width: 68,
                      height: 68,
                      borderRadius: '50%',
                      objectFit: 'cover',
                      objectPosition: 'center 22%',
                      border: '2px solid rgba(239,159,39,0.55)',
                      flexShrink: 0,
                      background: '#0f1e3a',
                    }}
                  />
                  <div>
                    <div style={{ fontSize: 19, fontWeight: 800, color: '#f5f0e8', lineHeight: 1.2 }}>{v.name}</div>
                  </div>
                </div>
                <audio
                  controls
                  preload="none"
                  src={`/audio/holosy/${v.file}?v=${AUDIO_VERSION}`}
                  aria-label={`Голос: ${v.name}`}
                  style={{ width: '100%', height: 40 }}
                />
              </div>
            ))}
          </div>

          <div
            style={{
              background: 'linear-gradient(180deg, #11234a 0%, #0f1e3a 100%)',
              border: '1px solid rgba(239,159,39,0.4)',
              borderRadius: 14,
              padding: '22px 20px',
              marginBottom: 28,
            }}
          >
            <h2 style={{ fontSize: 19, fontWeight: 700, color: '#f5f0e8', margin: '0 0 10px' }}>
              Для слухачів з інвалідністю, ветеранів, які втратили зір, та їхніх дітей
            </h2>
            <p style={{ fontSize: 14.5, lineHeight: 1.65, color: '#c9d4e8', margin: '0 0 10px' }}>
              Кожен епізод перед публікацією перевірятимуть самі слухачі: на слух і в мобільному застосунку, разом
              з екранним читанням. Їхні зауваження до звучання й зручності ми враховуємо до виходу запису.
            </p>
            <p style={{ fontSize: 14.5, lineHeight: 1.65, color: '#c9d4e8', margin: '0 0 14px' }}>
              Доступ безкоштовний для всіх.
            </p>
            <Link href="/vstanovyty" style={{ color: GOLD, fontWeight: 700, textDecoration: 'underline', fontSize: 14.5 }}>
              Як встановити застосунок на телефон
            </Link>
          </div>

          <p style={{ fontSize: 16, lineHeight: 1.65, color: '#dbe4f0', margin: '32px 0 0' }}>
            <Link href="/holosy/posibnyk" style={{ color: GOLD, fontWeight: 700, textDecoration: 'underline' }}>
              Як ми озвучували ці твори: методичний посібник для видавців і бібліотек
            </Link>
          </p>

          <div
            style={{
              marginTop: 40,
              paddingTop: 22,
              borderTop: '1px solid rgba(200,212,232,0.18)',
              fontSize: 14,
              lineHeight: 1.6,
              color: '#8fa3c4',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/ucare-logo.png"
                alt="uCare"
                width={120}
                height={48}
                style={{ display: 'block', flexShrink: 0 }}
              />
              <span style={{ flex: '1 1 280px' }}>
                Цей проєкт реалізовано за підтримки uCare в межах програм uCare Empowerment та Victory Hubs 2026 Rise.</span>
            </div>
          </div>

        </div>
      </main>
      <Footer />
    </ThemeProvider>
  )
}
