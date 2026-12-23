import type { Metadata } from 'next'
import Breadcrumbs from '@/app/components/Breadcrumbs'

/**
 * «Підтримайте Балабонів» — добровільна пожертва на статутну діяльність ГО.
 * Окремо від тарифів (/peredplata). Картки в тому ж дизайні, що й тарифи.
 */
const TITLE = 'Підтримайте Балабонів'
const DESC = 'Історії на Балабонах безкоштовні. Добровільна пожертва допоможе озвучити твори українських письменників і зробити Балабони аудіоплатформою.'

export const metadata: Metadata = {
  title: `${TITLE} — Балабони`,
  description: DESC,
  alternates: { canonical: 'https://balabony.com/pidtrymaty' },
  openGraph: {
    images: ['https://balabony.com/og-image-v6.jpg'],
    title: `${TITLE} — Балабони`,
    description: DESC,
    url: 'https://balabony.com/pidtrymaty',
    type: 'website',
  },
}

const GOLD = '#ef9f27'
const cardTitle = { display: 'block', fontSize: 18, fontWeight: 700, color: '#fff' } as const
const card = { border: `1.5px solid ${GOLD}`, background: 'rgba(255,255,255,0.04)', borderRadius: 14, padding: '18px 18px 20px', display: 'flex', flexDirection: 'column', gap: 8 } as const
const price = { fontSize: 26, fontWeight: 800, color: GOLD, whiteSpace: 'nowrap' } as const
const small = { fontSize: 14, color: 'rgba(255,255,255,0.82)', lineHeight: 1.55 } as const
const button = { display: 'block', marginTop: 'auto', textAlign: 'center', background: GOLD, color: '#0E1A2B', fontWeight: 800, padding: '12px 18px', borderRadius: 10, textDecoration: 'none' } as const
const label = { fontSize: 13, fontWeight: 700, color: 'rgba(255,255,255,0.65)', textTransform: 'uppercase', letterSpacing: '0.05em', margin: '28px 0 10px' } as const
const grid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14 } as const

const PEOPLE = [
  { name: 'Друг', month: '100 ₴', year: '1 000 ₴' },
  { name: 'Опікун', month: '250 ₴', year: '2 500 ₴' },
  { name: 'Меценат', month: '1 000 ₴', year: '10 000 ₴' },
]
const BUSINESS = [
  { name: 'Партнер доступності', sum: '15 000 ₴' },
  { name: 'Головний партнер', sum: 'від 25 000 ₴' },
]

function Give({ text = 'Підтримати' }: { text?: string }) {
  return <a href="/support" style={button}>{text}</a>
}

export default function DonatePage() {
  return (
    <main style={{ background: '#0a1628', minHeight: '100vh', color: '#FFF8EE', fontFamily: "'Montserrat', Arial, sans-serif" }}>
      <Breadcrumbs items={[{ label: TITLE }]} />
      <div style={{ maxWidth: 720, margin: '0 auto', padding: '8px 20px 48px' }}>
        <h1 style={{ margin: '0 0 16px', fontSize: 'clamp(1.6rem, 4vw, 2.2rem)', lineHeight: 1.2, fontWeight: 800, textAlign: 'center' }}>{TITLE}</h1>

        <div style={{ background: '#fff', border: `2px solid ${GOLD}`, borderRadius: 14, padding: '18px 20px', color: '#0f1e3a', lineHeight: 1.6 }}>
          <p style={{ margin: '0 0 10px' }}>Зараз усі історії на Балабонах безкоштовні. Ми робимо їх доступними для людей з порушеннями зору, переселенців, ветеранів і дітей.</p>
          <p style={{ margin: 0 }}>Цей етап триватиме, доки ми не озвучимо твори наших письменників і повноцінно не запустимо Балабони як аудіоплатформу українських письменників. Наразі коштів на озвучення немає. Ваш внесок допоможе наблизити цей запуск. Він добровільний і не є платою за доступ.</p>
        </div>

        <h2 style={label}>Для людей — щомісяця або раз на рік</h2>
        <div style={grid}>
          {PEOPLE.map(t => (
            <div key={t.name} style={card}>
              <span style={cardTitle}>{t.name}</span>
              <span><span style={price}>{t.month}</span><span style={small}> /міс</span></span>
              <span style={small}>або {t.year} на рік</span>
              <Give />
            </div>
          ))}
        </div>

        <div style={{ ...card, marginTop: 14 }}>
          <span style={cardTitle}>Разовий внесок</span>
          <span style={small}>Будь-яка сума</span>
          <Give />
        </div>

        <h2 style={label}>Для підприємств</h2>
        <div style={grid}>
          {BUSINESS.map(t => (
            <div key={t.name} style={card}>
              <span style={cardTitle}>{t.name}</span>
              <span><span style={price}>{t.sum}</span><span style={small}> /рік</span></span>
              <span style={small}>Дякуємо назвою на сторінці партнерів.</span>
              <Give />
            </div>
          ))}
        </div>

        <h2 style={label}>Для фондів і грантодавців</h2>
        <div style={card}>
          <span style={small}>Ми шукаємо партнерів, які допоможуть зробити Балабони аудіоплатформою українських письменників, доступною для кожного. Коштів на озвучення поки немає, тому ваша підтримка визначає, коли твори наших авторів можна буде слухати.</span>
          <span style={small}>Ви можете підтримати окремий напрям:</span>
          <ul style={{ ...small, margin: 0, paddingLeft: 20 }}>
            <li><strong>озвучення творів</strong> українських письменників;</li>
            <li><strong>доступність</strong> сайту для людей з порушеннями зору та іншими потребами;</li>
            <li><strong>дитячі та юнацькі конкурси</strong> для творчої молоді;</li>
            <li><strong>зустрічі з читачами</strong> для переселенців, ветеранів і людей з інвалідністю.</li>
          </ul>
          <span style={small}>Обсяг підтримки, терміни та форму звітності погоджуємо окремо з кожним партнером. Звітуємо про використання коштів і дякуємо партнерам на сайті.</span>
          <a href="mailto:nazar@balabony.com" style={button}>Написати: nazar@balabony.com</a>
        </div>

        <p style={{ ...small, margin: '26px 0 0', textAlign: 'center' }}>
          Отримувач: Львівська обласна громадська організація «Інститут громадянського суспільства», ЄДРПОУ 33951844.<br />
          Призначення платежу: «Цільова добровільна пожертва на здійснення статутної діяльності громадської організації».
        </p>
      </div>
    </main>
  )
}
