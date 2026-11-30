'use client'

import { useCallback, useEffect, useState } from 'react'

const FONT = "'Montserrat', Arial, sans-serif"
const GOLD = '#d0a355'
const NAVY_DEEP = '#0a1628'

interface Held {
  id: number
  body: string
  reasons: string[] | null
  created_at: string
  is_author_reply: boolean
  title: string | null
  slug: string | null
  reports: number
}

export default function AdminKomentariPage() {
  const [items, setItems] = useState<Held[]>([])
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      const r = await fetch('/api/admin/comments')
      const d = (await r.json()) as { ok?: boolean; comments?: Held[]; error?: string }
      if (d.ok) setItems(d.comments ?? [])
      else setErr(d.error ?? 'Помилка')
    } catch {
      setErr('Помилка зв’язку')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  async function decide(id: number, action: 'show' | 'remove') {
    await fetch('/api/admin/comments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, action }),
    })
    setItems(prev => prev.filter(i => i.id !== id))
  }

  return (
    <main style={{ minHeight: '100vh', background: NAVY_DEEP, color: '#f5f0e8', fontFamily: FONT, padding: '32px 16px' }}>
      <div style={{ maxWidth: 820, margin: '0 auto' }}>
        <h1 style={{ color: GOLD, fontSize: 26, marginTop: 0 }}>Коментарі на перевірці</h1>
        <p style={{ color: '#b9c6db', lineHeight: 1.5 }}>
          Сюди потрапляють коментарі, які програма не пропустила, і ті, на які поскаржилися троє читачів. Автора коментаря тут не видно.
        </p>
        {loading && <p>Завантажуємо…</p>}
        {err && <p style={{ color: '#ff9b9b' }}>{err}</p>}
        {!loading && !err && items.length === 0 && <p>Усе перевірено, на розгляді нічого немає.</p>}
        <ul style={{ listStyle: 'none', padding: 0, display: 'grid', gap: 16 }}>
          {items.map(i => (
            <li key={i.id} style={{ background: '#0f1e3a', borderRadius: 12, padding: 16 }}>
              <div style={{ fontSize: 13, color: '#b9c6db', marginBottom: 6 }}>
                {i.title ?? 'Твір'} · {new Date(i.created_at).toLocaleString('uk-UA')}
                {i.is_author_reply ? ' · відповідь автора' : ''}
                {i.reports > 0 ? ` · скарг: ${i.reports}` : ''}
              </div>
              <p style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', margin: '0 0 8px', fontSize: 16, lineHeight: 1.5 }}>{i.body}</p>
              {i.reasons && i.reasons.length > 0 && (
                <p style={{ margin: '0 0 10px', fontSize: 14, color: GOLD }}>Причина: {i.reasons.join('; ')}</p>
              )}
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="button" onClick={() => decide(i.id, 'show')} style={{ background: GOLD, color: NAVY_DEEP, border: 'none', borderRadius: 8, padding: '10px 16px', fontWeight: 700, cursor: 'pointer' }}>
                  Показати
                </button>
                <button type="button" onClick={() => decide(i.id, 'remove')} style={{ background: 'none', color: '#ff9b9b', border: '1px solid #ff9b9b', borderRadius: 8, padding: '10px 16px', cursor: 'pointer' }}>
                  Прибрати
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </main>
  )
}
