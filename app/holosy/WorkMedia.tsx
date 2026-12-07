'use client'

import { useState } from 'react'
import Link from 'next/link'

const GOLD = '#ef9f27'

const BTN: React.CSSProperties = {
  cursor: 'pointer',
  background: 'transparent',
  border: '1px solid rgba(239,159,39,0.6)',
  borderRadius: 999,
  padding: '3px 12px',
  fontSize: 13,
  fontWeight: 700,
  color: GOLD,
  fontFamily: 'inherit',
  lineHeight: 1.4,
}

const BTN_ACTIVE: React.CSSProperties = { ...BTN, background: GOLD, color: '#0a1628' }

const BTN_LINK: React.CSSProperties = {
  ...BTN,
  display: 'inline-block',
  textDecoration: 'none',
  color: '#f5f0e8',
  borderColor: 'rgba(245,240,232,0.4)',
}

/** Кнопки «Слухати», «Дивитися відео», «Читати текст» під назвою твору; запис відкривається під кнопками. */
export default function WorkMedia({
  title,
  slug,
  audio,
  video,
  version,
}: {
  title: string
  slug: string
  audio?: string
  video?: string
  version: string
}) {
  const [open, setOpen] = useState<'audio' | 'video' | null>(null)
  const toggle = (what: 'audio' | 'video') => setOpen((cur) => (cur === what ? null : what))

  return (
    <div style={{ marginTop: 6 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 10px', alignItems: 'center' }}>
        <Link href={`/stories/${slug}`} style={{ color: GOLD, textDecoration: 'underline' }}>
          {title}
        </Link>
        {audio && (
          <button type="button" style={open === 'audio' ? BTN_ACTIVE : BTN} aria-expanded={open === 'audio'} onClick={() => toggle('audio')}>
            Слухати
          </button>
        )}
        {video && (
          <button type="button" style={open === 'video' ? BTN_ACTIVE : BTN} aria-expanded={open === 'video'} onClick={() => toggle('video')}>
            Дивитися відео
          </button>
        )}
        <Link href={`/stories/${slug}`} style={BTN_LINK}>
          Читати текст
        </Link>
      </div>
      {open === 'audio' && audio && (
        <audio
          controls
          autoPlay
          src={`${audio}?v=${version}`}
          aria-label={`Слухати: ${title}`}
          style={{ display: 'block', width: 'min(420px, 100%)', height: 40, marginTop: 10 }}
        />
      )}
      {open === 'video' && video && (
        <video
          controls
          autoPlay
          src={`${video}?v=${version}`}
          aria-label={`Відео: ${title}`}
          style={{ display: 'block', width: 'min(560px, 100%)', marginTop: 10, borderRadius: 10, background: '#000' }}
        />
      )}
    </div>
  )
}
