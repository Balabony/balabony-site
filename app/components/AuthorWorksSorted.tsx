'use client'

import { useState } from 'react'
import FreshStoriesGrid, { type Story } from './FreshStoriesGrid'

type Sort = 'new' | 'old' | 'abc'

const OPTIONS: { key: Sort; label: string }[] = [
  { key: 'new', label: 'Спочатку нові' },
  { key: 'old', label: 'Спочатку старі' },
  { key: 'abc', label: 'За абеткою' },
]

// numeric: щоб «Частина 2» стояла перед «Частина 10»
const byTitle = (a: Story, b: Story) => a.title.localeCompare(b.title, 'uk', { numeric: true })

/** «Назва. Частина 3. …» → повість «Назва», номер 3. */
function partOf(title: string): { series: string; part: number } | null {
  const m = title.match(/^(.+?)[\s.,:–—-]*Частина\s*(\d+)/i)
  return m ? { series: m[1].trim().toLowerCase(), part: Number(m[2]) } : null
}

/**
 * Порядок за часом. Частини однієї повісті тримаються разом і йдуть за номерами,
 * бо автори часто додають їх на сайт не по черзі.
 */
function byTime(stories: Story[], added: Record<string, string>, oldFirst: boolean): Story[] {
  const groups = new Map<string, Story[]>()
  for (const s of stories) {
    const key = partOf(s.title)?.series ?? s.id
    groups.set(key, [...(groups.get(key) ?? []), s])
  }
  const dir = oldFirst ? 1 : -1
  // Дата повісті — коли додано її найпершу частину (для «старих») чи найновішу (для «нових»).
  const dateOf = (g: Story[]) => {
    const d = g.map((s) => added[s.id] ?? '').sort()
    return oldFirst ? d[0] : d[d.length - 1]
  }
  return [...groups.values()]
    .sort((a, b) => dir * (dateOf(a).localeCompare(dateOf(b)) || byTitle(a[0], b[0])))
    .flatMap((g) => g.sort((a, b) => dir * ((partOf(a.title)?.part ?? 0) - (partOf(b.title)?.part ?? 0))))
}

/** Окремі історії автора з перемикачем порядку. */
export default function AuthorWorksSorted({ stories, added }: { stories: Story[]; added: Record<string, string> }) {
  const [sort, setSort] = useState<Sort>('new')

  const list = sort === 'abc' ? [...stories].sort(byTitle) : byTime(stories, added, sort === 'old')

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
