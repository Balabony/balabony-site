import type { Metadata } from 'next'
import Link from 'next/link'
import Header from '../components/Header'
import Footer from '../components/Footer'
import { ThemeProvider } from '../context/ThemeContext'

const NAVY_DEEP = '#0a1628'
const GOLD = '#ef9f27'
const FONT = "'Montserrat', Arial, sans-serif"

export const metadata: Metadata = {
  title: 'Голоси Балабонів — ким озвучуємо твори авторів',
  description:
    'Шість голосів, якими на Балабонах звучать твори авторів, яких найбільше читають і дочитують. Послухайте коротку фразу кожного голосу.',
  alternates: { canonical: '/holosy' },
}

type VoiceCard = {
  /** Підпис над програвачем (лише ім'я). */
  name: string
  file: string
}

// 06.12.2026: шість реальних голосів замість чотирьох умовних карток. Тут лише короткі
// вступні фрази (25–33 с): їх досить, щоб відрізнити голоси. Довгі тексти (по ~3 хв) на
// сторінку не виносимо.
const VOICES: VoiceCard[] = [
  { name: 'Ксеня', file: 'holos-1-oksana-vstup.mp3' },
  { name: 'Олесь', file: 'holos-2-oles-vstup.mp3' },
  { name: 'Тетяна', file: 'holos-3-tetiana-vstup.mp3' },
  { name: 'Таміла', file: 'holos-4-tamila-vstup.mp3' },
  { name: 'Наталія', file: 'holos-5-nataliia-vstup.mp3' },
  { name: 'Оксана', file: 'holos-6-oksana-vstup.mp3' },
]

export default function HolosyPage() {
  return (
    <ThemeProvider>
      <Header />
      <main style={{ background: NAVY_DEEP, padding: '48px 20px 72px', fontFamily: FONT }}>
        <div style={{ maxWidth: 860, margin: '0 auto' }}>
          <div
            style={{
              fontSize: 12,
              fontWeight: 800,
              letterSpacing: 2,
              color: GOLD,
              textTransform: 'uppercase',
              marginBottom: 12,
            }}
          >
            Балабони · Озвучення
          </div>

          <h1 style={{ fontSize: 32, fontWeight: 800, color: '#f5f0e8', lineHeight: 1.22, margin: '0 0 14px' }}>
            Голоси Балабонів
          </h1>

          <p style={{ fontSize: 16, lineHeight: 1.65, color: '#dbe4f0', margin: '0 0 26px' }}>
            Цими голосами звучать твори авторів, яких найбільше читають і дочитують на Балабонах.
            Нижче в кожного голосу — коротка фраза, щоб ви могли відрізнити їх на слух.{' '}
            <Link href="/cherga" style={{ color: GOLD, fontWeight: 600 }}>
              Черга на озвучення
            </Link>{' '}
            — читачі голосують, що озвучити далі.
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: 16,
              marginBottom: 32,
            }}
          >
            {VOICES.map((v) => (
              <div
                key={v.name}
                style={{
                  background: '#0f1e3a',
                  border: '1px solid rgba(239,159,39,0.22)',
                  borderRadius: 14,
                  padding: '20px 20px 22px',
                }}
              >
                <div style={{ fontSize: 16.5, fontWeight: 700, color: '#f5f0e8', lineHeight: 1.3, marginBottom: 12 }}>
                  {v.name}
                </div>
                <audio
                  controls
                  preload="none"
                  src={`/audio/holosy/${v.file}`}
                  aria-label={`Голос: ${v.name}`}
                  style={{ width: '100%' }}
                />
              </div>
            ))}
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
              Що вже можна послухати
            </h2>
            <p style={{ fontSize: 15, lineHeight: 1.65, color: '#b9c6db', margin: '0 0 16px' }}>
              Одне пробне озвучення серії «Панас і 5G на вишні» — щоб почути темп і манеру читання.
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
            — порахуємо вартість під ваш текст, коли запис стартує.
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
                Проєкт «Голоси, які вони можуть почути: українські аудіокниги для ветеранів, які втратили зір»
                реалізується за підтримки uCare (програма uCare Empowerment).
              </span>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </ThemeProvider>
  )
}
