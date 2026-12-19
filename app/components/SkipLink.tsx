'use client'

import { useState } from 'react'

/**
 * «Перейти до основного змісту» (WCAG 2.4.1, рівень A). Перший елемент сторінки для клавіатури:
 * видно лише коли отримує фокус. Ціль — перший <main> на сторінці.
 */
export default function SkipLink() {
  const [shown, setShown] = useState(false)
  return (
    <a
      href="#holovnyi-zmist"
      onFocus={() => setShown(true)}
      onBlur={() => setShown(false)}
      onClick={(e) => {
        // На сторінках читання немає <main>: тоді ведемо до тексту або заголовка.
        const m = (document.querySelector('main') ||
          document.querySelector('article') ||
          document.querySelector('h1')) as HTMLElement | null
        if (!m) return
        e.preventDefault()
        m.id = 'holovnyi-zmist'
        m.setAttribute('tabindex', '-1')
        m.focus()
        m.scrollIntoView()
      }}
      style={{
        position: 'fixed',
        top: shown ? 8 : -80,
        left: 8,
        zIndex: 100000,
        background: '#ef9f27',
        color: '#081420',
        fontFamily: "'Montserrat', Arial, sans-serif",
        fontWeight: 800,
        fontSize: 15,
        padding: '12px 18px',
        borderRadius: 10,
        textDecoration: 'none',
        boxShadow: '0 4px 14px rgba(0,0,0,.5)',
      }}
    >
      Перейти до основного змісту
    </a>
  )
}
