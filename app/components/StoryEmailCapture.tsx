'use client'

import { useState } from 'react'
import { trackConversion } from '@/lib/conversion'

const GOLD = '#EF9F27'
const CREAM = '#FFF8EE'
const FONT = "'Montserrat', Arial, sans-serif"

/**
 * Блок збору пошти в кінці історії.
 *
 * Головний канал приходу — газета: читач сканує QR і потрапляє одразу
 * в текст, головної сторінки не бачить. Без цього блока він іде назавжди.
 * Тому форма стоїть під самим текстом, а не в підвалі сайту.
 *
 * Відрізняється від EmailCapture на головній: компактна, у ширину статті,
 * без великої обіцянки — одна конкретна причина лишити пошту (розклад серій).
 * У `source` пишемо slug історії, щоб бачити, які саме тексти дають підписки.
 */
export default function StoryEmailCapture({
  slug,
  compact = false,
}: {
  slug: string
  /**
   * Вбудований варіант — усередині блока «Ви дочитали» (StoryReadTracker).
   * Без заголовка й великої рамки: там це вже не окрема пропозиція, а
   * запасний вихід для того, хто не хоче заводити акаунт. Самостійний блок
   * при цьому ховається, щоб два прохання про пошту не стояли поспіль.
   */
  compact?: boolean
}) {
  const [email, setEmail] = useState('')
  const [website, setWebsite] = useState('') // honeypot
  const [status, setStatus] = useState<'idle' | 'loading' | 'ok' | 'error'>('idle')
  const [message, setMessage] = useState('')

  const submit = async () => {
    if (status === 'loading') return
    const value = email.trim()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setStatus('error')
      setMessage('Перевірте формат пошти')
      return
    }
    setStatus('loading')
    setMessage('')
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: value,
          consent: true,
          website,
          source: `story:${slug}`,
        }),
      })
      const data = (await res.json()) as { ok?: boolean; error?: string }
      if (res.ok && data.ok) {
        setStatus('ok')
        setMessage('Готово. Найближчого вівторка надішлемо нову серію.')
        trackConversion('pidpyska', `story:${slug}`)
        setEmail('')
      } else {
        setStatus('error')
        setMessage(data.error ?? 'Не вдалося підписатися')
      }
    } catch {
      setStatus('error')
      setMessage("Помилка з'єднання. Спробуйте ще раз.")
    }
  }

  return (
    <section
      className={compact ? undefined : 'reader-card'}
      id={compact ? undefined : 'story-email-capture'}
      aria-labelledby={compact ? undefined : 'story-email-title'}
      aria-label={compact ? 'Підписка на нові твори' : undefined}
      style={compact ? {
        marginTop: 14,
        paddingTop: 13,
        borderTop: '1px solid rgba(239,159,39,0.22)',
        fontFamily: FONT,
      } : {
        marginTop: 36,
        padding: '24px 22px',
        background: 'rgba(239,159,39,0.06)',
        border: `1px solid ${GOLD}33`,
        borderRadius: 16,
        fontFamily: FONT,
      }}
    >
      {compact ? (
        <p style={{ fontSize: 12.5, color: '#c8d4e8', lineHeight: 1.6, margin: '0 0 9px' }}>
          Не хочете акаунт? Лишіть пошту — надішлемо, щойно вийде нове.
        </p>
      ) : (
        <>
          <h2
            id="story-email-title"
            style={{ fontSize: 18, fontWeight: 800, color: CREAM, margin: '0 0 8px' }}
          >
            Нове на Балабонах — щодня
          </h2>
          {/* Блок стоїть і на сторінці серії, і на сторінці окремої історії, тож
              текст не звужуємо до серій: на /stories/ обіцянка «наступна серія»
              була неправдива. */}
          <p style={{ fontSize: 14, color: '#f5f0e8', lineHeight: 1.6, margin: '0 0 18px' }}>
            Лишіть пошту, і ми надішлемо, щойно вийде нове. Це безкоштовно,
            відписатися можна одним кліком у будь-якому листі.
          </p>
        </>
      )}

      {status === 'ok' ? (
        <div
          role="status"
          style={{
            background: 'rgba(74,222,128,0.12)',
            border: '1px solid rgba(74,222,128,0.4)',
            borderRadius: 12,
            padding: '14px 16px',
            color: '#9ae6b4',
            fontSize: 14,
            fontWeight: 600,
          }}
        >
          {message}
        </div>
      ) : (
        <>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <input
              type="email"
              aria-label="Ваша електронна пошта"
              value={email}
              onChange={e => {
                setEmail(e.target.value)
                if (status === 'error') setStatus('idle')
              }}
              onKeyDown={e => {
                if (e.key === 'Enter') submit()
              }}
              placeholder="ваш@email.com"
              style={{
                flex: '1 1 180px',
                minWidth: 0,
                fontSize: compact ? 14 : 16,
                fontFamily: FONT,
                color: CREAM,
                background: 'rgba(255,255,255,0.06)',
                border: `1px solid ${GOLD}55`,
                borderRadius: compact ? 10 : 12,
                padding: compact ? '10px 13px' : '13px 16px',
                outline: 'none',
              }}
            />
            <button
              type="button"
              onClick={submit}
              disabled={status === 'loading'}
              style={{
                flex: '0 0 auto',
                fontSize: compact ? 13.5 : 15,
                fontWeight: 800,
                fontFamily: FONT,
                color: '#1a1205',
                background: status === 'loading' ? '#caa24a' : GOLD,
                border: 'none',
                borderRadius: compact ? 10 : 12,
                padding: compact ? '10px 18px' : '13px 26px',
                cursor: status === 'loading' ? 'default' : 'pointer',
              }}
            >
              {status === 'loading' ? 'Хвилинку…' : 'Надсилайте'}
            </button>
          </div>

          {/* honeypot — приховане поле для ботів */}
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={e => setWebsite(e.target.value)}
            style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }}
            aria-hidden="true"
          />

          <p style={{ fontSize: 11, color: '#c9d6e5', lineHeight: 1.5, margin: compact ? '8px 0 0' : '10px 0 0' }}>
            Натискаючи «Надсилайте», ви погоджуєтеся отримувати листи про нові твори.
          </p>

          {status === 'error' && (
            <div role="alert" style={{ fontSize: 13, color: '#fca5a5', marginTop: 10 }}>
              {message}
            </div>
          )}
        </>
      )}
    </section>
  )
}
