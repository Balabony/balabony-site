'use client'
import { usePathname } from 'next/navigation'

/** Тонка стрічка підписки на Telegram-канал @balabony: вгорі й внизу сторінок (03.12.2026). */
export default function TelegramStrip({ where }: { where: 'verkh' | 'nyz' }) {
  const path = usePathname() || ''
  if (/^\/(admin|api|auth|login|offline|payment)(\/|$)/.test(path)) return null
  const href = `https://t.me/balabony?utm_source=balabony&utm_medium=site&utm_campaign=${where}`
  return (
    <aside
      aria-label="Telegram-канал Балабонів"
      style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '.5rem', flexWrap: 'wrap',
        background: '#14253B', color: '#FFF8EE', padding: '.15rem .75rem', fontSize: '.78rem',
        fontFamily: "'Montserrat', Arial, sans-serif", borderBottom: '1px solid rgba(239,159,39,.3)',
      }}
    >
      <span>Нові історії щодня в Telegram</span>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        style={{ color: '#14253B', background: '#EF9F27', borderRadius: 999, padding: '4px .6rem', minHeight: 24, display: 'inline-flex', alignItems: 'center', fontSize: '.75rem', fontWeight: 700, textDecoration: 'none' }}
      >
        Підписатися
      </a>
    </aside>
  )
}
