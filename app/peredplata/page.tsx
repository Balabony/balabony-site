import type { Metadata } from 'next'
import Breadcrumbs from '@/app/components/Breadcrumbs'

/**
 * «Підтримайте Балабонів». 23.12.2026: замість тарифів — добровільна пожертва
 * на статутну діяльність ГО. Доступ до текстів від неї не залежить.
 * Адреса /peredplata лишена, щоб не ламати посилання.
 */
const TITLE = 'Підтримайте Балабонів'
const DESC = 'Історії на Балабонах безкоштовні. Добровільна пожертва допоможе озвучити твори українських письменників і зробити Балабони аудіоплатформою.'

export const metadata: Metadata = {
  title: `${TITLE} — Балабони`,
  description: DESC,
  alternates: { canonical: 'https://balabony.com/peredplata' },
  openGraph: {
    images: ['https://balabony.com/og-image-v6.jpg'],
    title: `${TITLE} — Балабони`,
    description: DESC,
    url: 'https://balabony.com/peredplata',
    type: 'website',
  },
}

const h2 = { margin: '30px 0 10px', fontSize: '1.3rem', color: '#ef9f27', fontWeight: 800 } as const
const p = { margin: '0 0 12px', lineHeight: 1.65 } as const
const link = { color: '#ef9f27', textDecoration: 'underline', textUnderlineOffset: 3 } as const

export default function SupportUsPage() {
  return (
    <main style={{ background: '#0a1628', minHeight: '100vh', color: '#FFF8EE', fontFamily: "'Montserrat', Arial, sans-serif" }}>
      <Breadcrumbs items={[{ label: TITLE }]} />
      <div style={{ maxWidth: 720, margin: '0 auto', padding: '8px 20px 48px', fontSize: 17 }}>
        <h1 style={{ margin: '0 0 16px', fontSize: 'clamp(1.6rem, 4vw, 2.2rem)', lineHeight: 1.2, fontWeight: 800 }}>{TITLE}</h1>
        <p style={p}>Зараз усі історії на Балабонах безкоштовні. Ми робимо їх доступними для людей з порушеннями зору, переселенців, ветеранів і дітей.</p>
        <p style={p}>Цей етап триватиме, доки ми не озвучимо твори наших письменників і повноцінно не запустимо Балабони як аудіоплатформу українських письменників. Наразі коштів на озвучення немає. Ваш внесок допоможе наблизити цей запуск. Він добровільний і не є платою за доступ.</p>

        <h2 style={h2}>Для людей</h2>
        <p style={p}>Щомісяця або раз на рік</p>
        <ul style={{ lineHeight: 1.8, paddingLeft: 22, margin: '0 0 12px' }}>
          <li><strong>Друг:</strong> 100 ₴/міс або 1 000 ₴/рік</li>
          <li><strong>Опікун:</strong> 250 ₴/міс або 2 500 ₴/рік</li>
          <li><strong>Меценат:</strong> 1 000 ₴/міс або 10 000 ₴/рік</li>
        </ul>
        <p style={p}>Або разовий внесок на будь-яку суму.</p>

        <h2 style={h2}>Для підприємств</h2>
        <ul style={{ lineHeight: 1.8, paddingLeft: 22, margin: '0 0 12px' }}>
          <li><strong>Партнер доступності:</strong> 15 000 ₴/рік</li>
          <li><strong>Головний партнер:</strong> від 25 000 ₴/рік</li>
        </ul>
        <p style={p}>Дякуємо назвою на сторінці партнерів.</p>

        <h2 style={h2}>Для фондів і грантодавців</h2>
        <p style={p}>Ми шукаємо партнерів, які допоможуть зробити Балабони аудіоплатформою українських письменників, доступною для кожного. Коштів на озвучення поки немає, тому ваша підтримка визначає, коли твори наших авторів можна буде слухати.</p>
        <p style={p}>Ви можете підтримати окремий напрям:</p>
        <ul style={{ lineHeight: 1.8, paddingLeft: 22, margin: '0 0 12px' }}>
          <li><strong>озвучення творів</strong> українських письменників;</li>
          <li><strong>доступність</strong> сайту для людей з порушеннями зору та іншими потребами;</li>
          <li><strong>дитячі та юнацькі конкурси</strong> для творчої молоді;</li>
          <li><strong>зустрічі з читачами</strong> для переселенців, ветеранів і людей з інвалідністю.</li>
        </ul>
        <p style={p}>Обсяг підтримки, терміни та форму звітності погоджуємо окремо з кожним партнером. Звітуємо про використання коштів і дякуємо партнерам на сайті.</p>
        <p style={p}>Напишіть нам: <a href="mailto:nazar@balabony.com" style={link}>nazar@balabony.com</a></p>

        <h2 style={h2}>Як зробити внесок</h2>
        <p style={p}>Отримувач: Львівська обласна громадська організація «Інститут громадянського суспільства», ЄДРПОУ 33951844.</p>
        <p style={p}>Призначення платежу: «Цільова добровільна пожертва на здійснення статутної діяльності громадської організації».</p>
        <p style={{ margin: '18px 0 0' }}>
          <a href="/support" style={{ display: 'inline-block', background: '#ef9f27', color: '#0E1A2B', fontWeight: 800, padding: '13px 26px', borderRadius: 30, textDecoration: 'none' }}>Реквізити для внеску&nbsp;→</a>
        </p>
      </div>
    </main>
  )
}
