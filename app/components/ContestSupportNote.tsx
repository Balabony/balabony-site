'use client'

import { useEffect, useState } from 'react'

/**
 * 01.12.2026 (Богдан): у кабінеті автора — заклик читати серії колег у «П'яти вечорах».
 * Дочитування рахуються до 8 грудня 2026 включно (lib/contests.ts, stages.reviewUntil),
 * після цього блок сам зникає. Нічого не обіцяє щодо призів.
 */
const UNTIL = new Date('2026-12-08T23:59:59+02:00')

export default function ContestSupportNote() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    setShow(new Date() <= UNTIL)
  }, [])
  if (!show) return null
  return (
    <div
      style={{
        margin: '16px 0',
        padding: '14px 16px',
        background: '#0f1e3a',
        border: '1px solid rgba(143,163,196,0.22)',
        borderLeft: '4px solid #ef9f27',
        borderRadius: 10,
        color: '#e8eef7',
        lineHeight: 1.5,
        fontSize: 15,
      }}
    >
      <div style={{ color: '#FAC775', fontWeight: 600, marginBottom: 4 }}>
        Підтримайте своїх колег
      </div>
      <p style={{ margin: 0 }}>
        У конкурсі «П&apos;ять вечорів» дочитування рахуються до 8 грудня. Прочитайте серії колег: ваше
        дочитування зараховується, якщо ви ввійшли в акаунт, прочитали 70% серії й ще хоч один твір
        іншого автора. Підсумки 11 грудня.{' '}
        <a href="/konkursy/pyat-vechoriv" style={{ color: '#FAC775', textDecoration: 'underline' }}>
          Усі серії конкурсу
        </a>
      </p>
    </div>
  )
}
