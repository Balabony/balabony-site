'use client'

import { useCallback, useEffect, useState } from 'react'

/**
 * Коментарі під твором (рішення Богдана 30.11.2026).
 *
 * Видно всім. Пишуть лише зареєстровані. Імені читача немає ніде: біля тексту
 * лише дата. Відповідь автора підписано «Автор». ШІ перевіряє коментар до
 * показу, тому після надсилання він може з'явитися не одразу.
 *
 * Текст виводиться як звичайний текст React (без HTML), тож вставити розмітку
 * чи скрипт у коментар неможливо.
 */

const GOLD = '#ef9f27'
const MUTED = '#b9c6db'
const CREAM = '#f5f0e8'
const NAVY = '#0f1e3a'
const FONT = "'Montserrat', Arial, sans-serif"
const MAX = 1500

interface Item {
  id: number
  parent_id: number | null
  is_author_reply: boolean
  body: string
  created_at: string
}

interface Data {
  ok?: boolean
  comments?: Item[]
  canWrite?: boolean
  isAuthor?: boolean
}

function when(iso: string) {
  return new Date(iso).toLocaleDateString('uk-UA', { day: 'numeric', month: 'long', year: 'numeric' })
}

export default function CommentsSection({ contentId, returnTo }: { contentId: string; returnTo: string }) {
  const [data, setData] = useState<Data | null>(null)
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState<string | null>(null)
  const [replyTo, setReplyTo] = useState<number | null>(null)
  const [replyText, setReplyText] = useState('')
  const [reported, setReported] = useState<number[]>([])

  const load = useCallback(() => {
    fetch(`/api/comments?contentId=${encodeURIComponent(contentId)}`)
      .then(r => (r.ok ? r.json() : null))
      .then((d: Data | null) => setData(d))
      .catch(() => setData(null))
  }, [contentId])

  useEffect(() => {
    load()
  }, [load])

  // Якщо запит не пройшов, блок не показуємо: краще нічого, ніж порожня форма.
  if (!data?.ok) return null

  const all = data.comments ?? []
  const top = all.filter(c => !c.parent_id)
  const repliesOf = (id: number) => all.filter(c => c.parent_id === id)
  const loginHref = `/login?next=${encodeURIComponent(returnTo)}`

  async function send() {
    if (busy || text.trim().length < 2) return
    setBusy(true)
    setNote(null)
    try {
      const r = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contentId, text }),
      })
      const d = (await r.json()) as { ok?: boolean; status?: string; error?: string }
      if (d.ok) {
        setText('')
        setNote(
          d.status === 'visible'
            ? 'Дякуємо! Коментар опубліковано.'
            : 'Дякуємо! Коментар отримала редакція, він з’явиться після перевірки.',
        )
        load()
      } else {
        setNote(d.error ?? 'Не вдалося надіслати. Спробуйте ще раз.')
      }
    } catch {
      setNote('Не вдалося надіслати. Спробуйте ще раз.')
    } finally {
      setBusy(false)
    }
  }

  async function sendReply(commentId: number) {
    if (busy || replyText.trim().length < 2) return
    setBusy(true)
    setNote(null)
    try {
      const r = await fetch('/api/comments/reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ commentId, text: replyText }),
      })
      const d = (await r.json()) as { ok?: boolean; status?: string; error?: string }
      if (d.ok) {
        setReplyText('')
        setReplyTo(null)
        setNote(d.status === 'visible' ? 'Відповідь опубліковано.' : 'Відповідь з’явиться після перевірки редакцією.')
        load()
      } else {
        setNote(d.error ?? 'Не вдалося надіслати відповідь.')
      }
    } catch {
      setNote('Не вдалося надіслати відповідь.')
    } finally {
      setBusy(false)
    }
  }

  async function report(commentId: number) {
    if (!data?.canWrite) {
      window.location.href = loginHref
      return
    }
    try {
      const r = await fetch('/api/comments/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ commentId }),
      })
      if (r.ok) setReported(prev => [...prev, commentId])
      else setNote('Не вдалося надіслати скаргу.')
    } catch {
      setNote('Не вдалося надіслати скаргу.')
    }
  }

  const box: React.CSSProperties = {
    width: '100%',
    minHeight: 96,
    padding: '12px 14px',
    borderRadius: 10,
    border: '1px solid rgba(185,198,219,0.35)',
    background: 'rgba(255,255,255,0.04)',
    color: CREAM,
    fontFamily: FONT,
    fontSize: 16,
    lineHeight: 1.5,
    resize: 'vertical',
  }
  const smallBtn: React.CSSProperties = {
    background: 'none',
    border: 'none',
    padding: '6px 0',
    color: MUTED,
    fontFamily: FONT,
    fontSize: 14,
    textDecoration: 'underline',
    cursor: 'pointer',
  }

  return (
    <section id="komentari" aria-labelledby="komentari-h" style={{ margin: '40px auto 0', maxWidth: 720, padding: '0 16px', fontFamily: FONT, color: CREAM }}>
      <h2 id="komentari-h" style={{ fontSize: 22, margin: '0 0 16px', color: GOLD }}>
        Коментарі{top.length > 0 ? ` (${top.length})` : ''}
      </h2>

      {data.canWrite ? (
        <div style={{ marginBottom: 24 }}>
          <label htmlFor="komentar-tekst" style={{ display: 'block', fontSize: 15, marginBottom: 8, color: MUTED }}>
            Ваш коментар. Ім’я не показується.
          </label>
          <textarea
            id="komentar-tekst"
            value={text}
            maxLength={MAX}
            onChange={e => setText(e.target.value)}
            style={box}
          />
          <p style={{ fontSize: 13, color: MUTED, margin: '6px 0 10px', lineHeight: 1.5 }}>
            Ми не публікуємо образи, мат, рекламу, посилання й особисті дані. Коментарі перевіряє програма, сумнівні — редакція.
          </p>
          <button
            type="button"
            onClick={send}
            disabled={busy || text.trim().length < 2}
            style={{
              background: GOLD,
              color: NAVY,
              border: 'none',
              borderRadius: 10,
              padding: '12px 22px',
              fontFamily: FONT,
              fontSize: 16,
              fontWeight: 700,
              cursor: busy ? 'wait' : 'pointer',
              opacity: busy || text.trim().length < 2 ? 0.6 : 1,
            }}
          >
            {busy ? 'Надсилаємо…' : 'Надіслати коментар'}
          </button>
        </div>
      ) : (
        <p style={{ margin: '0 0 24px', fontSize: 16, lineHeight: 1.5, color: MUTED }}>
          Щоб написати коментар, <a href={loginHref} style={{ color: GOLD }}>увійдіть в акаунт</a>.
        </p>
      )}

      {note && (
        <p role="status" style={{ margin: '0 0 20px', fontSize: 15, color: GOLD }}>
          {note}
        </p>
      )}

      {top.length === 0 ? (
        <p style={{ color: MUTED, fontSize: 16 }}>Поки що коментарів немає.</p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 18 }}>
          {top.map(c => (
            <li key={c.id} style={{ borderTop: '1px solid rgba(185,198,219,0.2)', paddingTop: 14 }}>
              <div style={{ fontSize: 13, color: MUTED, marginBottom: 6 }}>{when(c.created_at)}</div>
              <p style={{ margin: 0, fontSize: 17, lineHeight: 1.6, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{c.body}</p>

              {repliesOf(c.id).map(r => (
                <div key={r.id} style={{ margin: '12px 0 0 16px', paddingLeft: 14, borderLeft: `3px solid ${GOLD}` }}>
                  <div style={{ fontSize: 13, color: GOLD, marginBottom: 4 }}>Автор · {when(r.created_at)}</div>
                  <p style={{ margin: 0, fontSize: 16, lineHeight: 1.6, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{r.body}</p>
                </div>
              ))}

              <div style={{ display: 'flex', gap: 18, marginTop: 6, flexWrap: 'wrap' }}>
                {data.isAuthor && repliesOf(c.id).length === 0 && (
                  <button type="button" style={smallBtn} onClick={() => { setReplyTo(replyTo === c.id ? null : c.id); setReplyText('') }}>
                    Відповісти
                  </button>
                )}
                {reported.includes(c.id) ? (
                  <span style={{ fontSize: 14, color: MUTED, padding: '6px 0' }}>Скаргу надіслано</span>
                ) : (
                  <button type="button" style={smallBtn} onClick={() => report(c.id)}>
                    Поскаржитись
                  </button>
                )}
              </div>

              {replyTo === c.id && (
                <div style={{ marginTop: 8 }}>
                  <label htmlFor={`vidpovid-${c.id}`} style={{ display: 'block', fontSize: 14, color: MUTED, marginBottom: 6 }}>
                    Ваша відповідь читачеві
                  </label>
                  <textarea id={`vidpovid-${c.id}`} value={replyText} maxLength={MAX} onChange={e => setReplyText(e.target.value)} style={{ ...box, minHeight: 72 }} />
                  <button
                    type="button"
                    onClick={() => sendReply(c.id)}
                    disabled={busy || replyText.trim().length < 2}
                    style={{ marginTop: 8, background: GOLD, color: NAVY, border: 'none', borderRadius: 10, padding: '10px 18px', fontFamily: FONT, fontSize: 15, fontWeight: 700, cursor: 'pointer', opacity: busy || replyText.trim().length < 2 ? 0.6 : 1 }}
                  >
                    Надіслати відповідь
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
