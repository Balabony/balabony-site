/**
 * Запрошення до Telegram-каналу @balabony (03.12.2026): щодня анонси історій,
 * нагадування про конкурси й події «Афіші без бар'єрів». Постить бот, див.
 * app/api/cron/telegram-channel/route.ts.
 */
export default function TelegramCta({ where, text }: { where: string; text?: string }) {
  const href = `https://t.me/balabony?utm_source=balabony&utm_medium=site&utm_campaign=${encodeURIComponent(where)}`
  return (
    <aside aria-label="Telegram-канал Балабонів" style={{ maxWidth: 820, margin: '2rem auto', padding: '0 20px' }}>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        style={{
          display: 'flex', alignItems: 'center', gap: '1rem', textDecoration: 'none', flexWrap: 'wrap',
          background: '#14253B', border: '1px solid rgba(239,159,39,.4)', borderRadius: 14, padding: '.9rem 1.1rem',
          color: '#FFF8EE', fontFamily: "'Montserrat', Arial, sans-serif",
        }}
      >
        <svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="#EF9F27" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: 'none' }}>
          <path d="M21.5 4 2.5 11.5l6 2 2 6.5 4-4 5 4z" />
          <path d="m8.5 13.5 8-6" />
        </svg>
        <span style={{ lineHeight: 1.5, flex: '1 1 260px' }}>
          <strong style={{ color: '#FAC775', display: 'block', fontSize: '1.05rem' }}>Наш Telegram-канал @balabony</strong>
          <span style={{ color: '#B8C6D8', fontSize: '.95rem' }}>
            {text ?? 'Щодня нові історії, нагадування про конкурси й події «Афіші без бар’єрів». Підписуйтесь, щоб нічого не пропустити.'}
          </span>
          <span style={{ color: '#EF9F27', fontWeight: 700, display: 'block', marginTop: '.2rem' }}>Підписатися в Telegram →</span>
        </span>
      </a>
    </aside>
  )
}
