'use client'

import { useEffect, useState } from 'react'
import { PYAT_VECHORIV_WORKS } from '@/lib/pyat-vechoriv-works'

/**
 * 01.12.2026 (Богдан): на сторінці «П'яти вечорів» — список робіт для читачів.
 * Дочитування рахуються до 08.12.2026 включно, потім блок сам зникає.
 */
const UNTIL = new Date('2026-12-08T23:59:59+02:00')

export default function PyatVechorivReaders() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    setShow(new Date() <= UNTIL)
  }, [])
  if (!show) return null
  return (
    <div
      style={{
        marginTop: 22, padding: '16px 18px', borderRadius: 10,
        background: '#0a1628', borderLeft: '3px solid #ef9f27', color: '#e8eef7', lineHeight: 1.55,
      }}
    >
      <div style={{ fontSize: 17, fontWeight: 700, color: '#FAC775' }}>Дочитати можна до 8 грудня</div>
      <p style={{ margin: '6px 0 0', fontSize: 15 }}>
        Дочитування від зареєстрованих читачів дають половину оцінки. Увійдіть в акаунт, прочитайте 70% серії
        та хоч один твір іншого автора. Підсумки 11 грудня.
      </p>
      <ul style={{ margin: '10px 0 0', paddingLeft: 20, fontSize: 15 }}>
        {PYAT_VECHORIV_WORKS.map(([title, author, slug]) => (
          <li key={slug}>
            <a href={`/stories/${slug}`} style={{ color: '#e8eef7', textDecoration: 'underline' }}>{title}</a>
            <span style={{ color: '#b9c6db' }}> · {author}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
