const GOLD = '#EF9F27'
const CREAM = '#FFF8EE'
const FONT = "'Montserrat', Arial, sans-serif"

/**
 * Блок «Нове на Балабонах — щодня».
 *
 * 19.12.2026, рішення Назара: розсилки не буде («хочуть — самі щоденно
 * заходять»). Раніше тут була форма пошти з обіцянкою листів; тепер лише
 * текст і кнопка на список свіжих творів. Назву файлу лишено, щоб не міняти
 * імпорти на сторінках історій, серій і «Тиші».
 *
 * compact — колишній вбудований варіант у блоці «Ви дочитали»: там тепер
 * нічого не показуємо, бо поруч уже стоїть заклик увійти.
 */
export default function StoryEmailCapture({
  compact = false,
}: {
  slug?: string
  compact?: boolean
}) {
  if (compact) return null

  return (
    <section
      className="reader-card"
      id="nove-na-balabonakh"
      aria-labelledby="nove-na-balabonakh-title"
      style={{
        marginTop: 36,
        padding: '24px 22px',
        background: 'rgba(239,159,39,0.06)',
        border: `1px solid ${GOLD}33`,
        borderRadius: 16,
        fontFamily: FONT,
      }}
    >
      <h2
        id="nove-na-balabonakh-title"
        style={{ fontSize: 18, fontWeight: 800, color: CREAM, margin: '0 0 8px' }}
      >
        Нове на Балабонах — щодня
      </h2>
      <p style={{ fontSize: 14, color: '#f5f0e8', lineHeight: 1.6, margin: '0 0 16px' }}>
        Щодня додаємо нові оповідання, казки й аудіоісторії. Заходьте, коли
        захочеться почитати чи послухати.
      </p>
      <a
        href="/stories"
        style={{
          display: 'inline-block',
          background: GOLD, color: '#0a1628',
          fontWeight: 800, fontSize: 14, fontFamily: FONT,
          padding: '10px 20px', borderRadius: 10, textDecoration: 'none',
        }}
      >
        Що нового
      </a>
    </section>
  )
}
