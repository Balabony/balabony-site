'use client'

import { useState } from 'react'
import FreshStoriesGrid, { type Story } from './FreshStoriesGrid'

type Sort = 'new' | 'old' | 'abc'

const OPTIONS: { key: Sort; label: string }[] = [
  { key: 'new', label: 'Спочатку нові' },
  { key: 'old', label: 'Спочатку старі' },
  { key: 'abc', label: 'За абеткою' },
]

/** Окремі історії автора з перемикачем порядку. Список приходить від нових до старих. */
export default function AuthorWorksSorted({ stories }: { stories: Story[] }) {
  const [sort, setSort] = useState<Sort>('new')

  const list =
    sort === 'old' ? [...stories].reverse()
    : sort === 'abc' ? [...stories].sort((a, b) => a.title.localeCompare(b.title, 'uk'))
    : stories

  return (
    <>
      {stories.length > 1 && (
        <div role="group" aria-label="Порядок творів" style={{ display: 'flex', flexWrap: 'wrap', gap: 8, margin: '8px 0 16px' }}>
          {OPTIONS.map((o) => (
            <button
              key={o.key}
              type="button"
              aria-pressed={sort === o.key}
              onClick={() => setSort(o.key)}
              style={{
                fontFamily: "'Montserrat', sans-serif",
                fontSize: 14,
                padding: '8px 14px',
                borderRadius: 999,
                cursor: 'pointer',
                border: '1px solid rgba(239,159,39,0.5)',
                background: sort === o.key ? 'var(--accent-gold)' : 'transparent',
                color: sort === o.key ? '#0f1e3a' : 'var(--accent-gold)',
              }}
            >
              {o.label}
            </button>
          ))}
        </div>
      )}
      <FreshStoriesGrid stories={list} showHeading={false} />
    </>
  )
}
