import type { Metadata } from 'next'
import Link from 'next/link'
import Header from '../components/Header'
import Footer from '../components/Footer'
import { ThemeProvider } from '../context/ThemeContext'
import { OZVUCHENNYA_50 } from './ozvuchennia-50-tvoriv'
import HolosyWorkCard, { HolosyStyles, type HolosyCardData } from './HolosyWorkCard'
import { getSupabaseAdmin } from '@/lib/supabase-server'
import { toExcerpt } from '@/lib/plain-text'

export const revalidate = 900

const NAVY_DEEP = '#0a1628'
const GOLD = '#ef9f27'
const FONT = "'Montserrat', Arial, sans-serif"

export const metadata: Metadata = {
  title: 'Голоси Балабонів — ким озвучуємо твори авторів',
  description:
    'Шість голосів, якими на Балабонах звучать твори авторів, яких найбільше читають і дочитують. Послухайте фрагмент історії у виконанні кожного голосу.',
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
const AUDIO_VERSION = '20261206c'

const PHOTO_BASE ='https://lvivdim.com/wp-content/uploads/igs-media/ucare-studio-'

const VOICES: VoiceCard[] = [
  { name: 'Ксеня', file: 'holos-1-ksenia-fragment.mp3', photo: 1 },
  { name: 'Олесь', file: 'holos-2-oles-fragment.mp3', photo: 2 },
  { name: 'Тетяна', file: 'holos-3-tetiana-fragment.mp3', photo: 3 },
  { name: 'Таміла', file: 'holos-4-tamila-fragment.mp3', photo: 4 },
  { name: 'Наталія', file: 'holos-5-nataliia-fragment.mp3', photo: 5 },
  { name: 'Оксана', file: 'holos-6-oksana-fragment.mp3', photo: 6 },
]

async function getCards(): Promise<Map<string, Partial<HolosyCardData>>> {
  const slugs = OZVUCHENNYA_50.flatMap((a) => a.works.map((w) => w.slug))
  const out = new Map<string, Partial<HolosyCardData>>()
  try {
    const { data } = await getSupabaseAdmin()
      .from('content')
      .select('slug, cover_url, cover_position, preview_text, duration_minutes')
      .eq('type', 'story')
      .in('slug', slugs)
    for (const r of (data ?? []) as { slug: string; cover_url: string | null; cover_position: string | null; preview_text: string | null; duration_minutes: number | null }[]) {
      out.set(r.slug, {
        coverUrl: r.cover_url,
        coverPosition: r.cover_position ?? undefined,
        teaser: toExcerpt(r.preview_text, 200),
        minutes: r.duration_minutes ?? undefined,
      })
    }
  } catch {
    // без бази картки покажуться з брендовою обкладинкою
  }
  return out
}

export default async function HolosyPage() {
  const extra = await getCards()
  return (
    <ThemeProvider>
      <Header />
      <main style={{ background: NAVY_DEEP, padding: '48px 20px 72px', fontFamily: FONT }}>
        <div style={{ maxWidth: 860, margin: '0 auto' }}>
          <h1 style={{ fontSize: 32, fontWeight: 800, color: '#f5f0e8', lineHeight: 1.22, margin: '0 0 14px' }}>
            Голоси Балабонів
          </h1>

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
              Для слухачів з інвалідністю й ветеранів, які втратили зір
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

          <div
            style={{
              background: '#0f1e3a',
              border: '1px solid rgba(239,159,39,0.22)',
              borderRadius: 14,
              padding: '22px 20px',
              marginBottom: 28,
            }}
          >
            <h2 style={{ fontSize: 19, fontWeight: 700, color: '#f5f0e8', margin: '0 0 10px' }}>
              Пробний запис
            </h2>
            <p style={{ fontSize: 15, lineHeight: 1.65, color: '#b9c6db', margin: '0 0 16px' }}>
              Серія «Панас і 5G на вишні» — щоб почути темп і манеру читання.
              Це чернетка, а не фінальний голос платформи.
            </p>
            <Link
              href="/demo"
              style={{
                display: 'inline-block',
                background: GOLD,
                color: NAVY_DEEP,
                borderRadius: 10,
                padding: '13px 24px',
                fontSize: 15,
                fontWeight: 700,
                textDecoration: 'none',
              }}
            >
              Послухати демо →
            </Link>
          </div>

          <p style={{ fontSize: 15, lineHeight: 1.65, color: '#8fa3c4', margin: 0 }}>
            Хочете аудіоверсію своєї книги чи серіалу?{' '}
            <Link href="/become-author" style={{ color: GOLD, fontWeight: 600 }}>
              Залиште заявку
            </Link>{' '}
            — порахуємо вартість під ваш текст.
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
                Проєкт «Українські аудіоісторії для ветеранів, які втратили зір»
                реалізується за підтримки програми uCare Empowerment. Щиро дякуємо за підтримку українських письменників
                і за довіру до проєкту: завдяки цій підтримці українська проза зазвучить для ветеранів.
              </span>
            </div>
          </div>

          <div style={{ marginTop: 28 }}>
            <h2 style={{ fontSize: 19, fontWeight: 700, color: '#f5f0e8', margin: '0 0 8px' }}>Історії, які ми озвучуємо</h2>
            <p style={{ fontSize: 14.5, lineHeight: 1.65, color: '#c9d4e8', margin: '0 0 14px' }}>
              Ми записуємо як багатоголосе аудіо сучасну українську прозу авторів, яких найбільше читають і дочитують у нас.
              Усього 50 аудіоепізодів: сорок озвучуємо за підтримки uCare, ще десять записуємо за власний кошт. Загальна
              тривалість понад 14 годин.
            </p>
            <div style={{ background: '#0f1e3a', border: '1px solid rgba(239,159,39,0.22)', borderRadius: 14, padding: '14px 18px' }}>
              <div style={{ fontWeight: 700, color: GOLD, fontSize: 15 }}>
                {OZVUCHENNYA_50.reduce((n, a) => n + a.works.length, 0)} творів, {OZVUCHENNYA_50.length} авторів 
              </div>
              <HolosyStyles />
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(275px, 100%), 1fr))', gap: 20, alignItems: 'stretch', marginTop: 16 }}>
                {OZVUCHENNYA_50.flatMap((a) =>
                  a.works.map((w) => ({ a, w })),
                ).map(({ a, w }, i) => (
                  <HolosyWorkCard
                    key={w.slug}
                    version={AUDIO_VERSION}
                    priority={i < 2}
                    w={{ slug: w.slug, title: w.title, author: a.author, audio: w.audio, video: w.video, coverUrl: null, teaser: '', ...extra.get(w.slug) }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </ThemeProvider>
  )
}
