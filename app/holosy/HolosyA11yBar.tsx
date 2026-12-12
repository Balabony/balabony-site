'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

// Швидкі налаштування доступності на сторінці «Голоси»: розмір тексту й тема.
// Зберігаємо в тому самому місці, що й сторінка /accessibility (balabony_a11y), тож вибір діє на всьому сайті.
type Theme = 'default' | 'high-contrast' | 'dyslexic'
const KEY = 'balabony_a11y'
const GOLD = '#ef9f27'

function read(): { fontScale: number; theme: string } & Record<string, unknown> {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) || '{}')
    const v = Number(p?.fontScale)
    return { ...p, fontScale: isFinite(v) ? Math.min(2, Math.max(1, v)) : 1, theme: typeof p?.theme === 'string' ? p.theme : 'default' }
  } catch {
    return { fontScale: 1, theme: 'default' }
  }
}

const THEMES: { id: Theme; label: string }[] = [
  { id: 'default', label: 'Звичайна' },
  { id: 'high-contrast', label: 'Висока контрастність' },
  { id: 'dyslexic', label: 'Для дислексії' },
]

const btn = (on = false): React.CSSProperties => ({
  minWidth: 44,
  minHeight: 44,
  padding: '0 14px',
  borderRadius: 10,
  border: `1.5px solid ${GOLD}`,
  background: on ? GOLD : 'transparent',
  color: on ? '#081420' : '#f5f0e8',
  fontSize: 15,
  fontWeight: 700,
  fontFamily: 'inherit',
  cursor: 'pointer',
})

export default function HolosyA11yBar() {
  const [scale, setScale] = useState(1)
  const [theme, setTheme] = useState<string>('default')

  useEffect(() => {
    const p = read()
    setScale(p.fontScale)
    setTheme(p.theme)
  }, [])

  const apply = (next: { fontScale?: number; theme?: string }) => {
    const p = { ...read(), ...next }
    try { localStorage.setItem(KEY, JSON.stringify(p)) } catch {}
    document.documentElement.style.setProperty('--site-zoom', String(p.fontScale))
    document.documentElement.style.setProperty('--a11y-fs', String(p.fontScale))
    document.documentElement.setAttribute('data-a11y-theme', p.theme)
    setScale(p.fontScale)
    setTheme(p.theme)
  }

  const pct = Math.round(scale * 100)
  return (
    <section aria-labelledby="hw-a11y-t" style={{ margin: '18px 0 6px', padding: '14px 16px', border: '1px solid rgba(239,159,39,.45)', borderRadius: 14, background: 'rgba(15,30,58,.6)' }}>
      <h2 id="hw-a11y-t" style={{ fontSize: 16, fontWeight: 700, color: '#f5f0e8', margin: '0 0 10px' }}>Зручне читання</h2>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
        <div role="group" aria-label="Розмір тексту" style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <button type="button" style={btn()} aria-label="Зменшити текст" disabled={scale <= 1} onClick={() => apply({ fontScale: Math.max(1, scale - 0.25) })}>А−</button>
          <span aria-live="polite" style={{ minWidth: 56, textAlign: 'center', color: '#dbe4f0', fontWeight: 600, fontSize: 14 }}>{pct}%</span>
          <button type="button" style={btn()} aria-label="Збільшити текст" disabled={scale >= 2} onClick={() => apply({ fontScale: Math.min(2, scale + 0.25) })}>А+</button>
        </div>
        <div role="group" aria-label="Оформлення сторінки" style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {THEMES.map((t) => (
            <button key={t.id} type="button" style={btn(theme === t.id)} aria-pressed={theme === t.id} onClick={() => apply({ theme: t.id })}>
              {t.label}
            </button>
          ))}
        </div>
        <Link href="/accessibility" style={{ color: GOLD, fontWeight: 600, fontSize: 14, marginLeft: 'auto', display: 'inline-block', padding: '5px 0', minHeight: 28 }}>Усі налаштування доступності</Link>
      </div>
    </section>
  )
}
