'use client'

import { useState } from 'react'
import Link from 'next/link'
import CoverImage from '../components/CoverImage'
import BrandCover from '../components/BrandCover'
import { coverStyle } from '@/lib/cover-frame'
import { vikDlyaSlug, VIK_KOLIR } from './vik-obmezhennia'

const GOLD = '#ef9f27'
const AMBER = '#FFB347'
const FONT = "'Montserrat', Arial, sans-serif"

export type HolosyCardData = {
  slug: string
  title: string
  author: string
  coverUrl: string | null
  coverPosition?: string
  teaser: string
  genre?: string
  minutes?: number
  isAdult?: boolean
  audio?: string
  audioMinutes?: number
  video?: string
}

const CSS = `
.hw-card{display:flex;flex-direction:column;background:#0f1e3a;border:1.5px solid ${AMBER};border-radius:16px;overflow:hidden;box-shadow:0 0 14px rgba(255,179,71,.18);height:100%;transition:transform .25s ease,box-shadow .25s ease}
.hw-card:hover{transform:translateY(-4px);box-shadow:0 0 28px rgba(255,179,71,.45)}
.hw-img{transition:transform .35s ease;width:100%;height:100%;object-fit:cover;display:block}
.hw-card:hover .hw-img{transform:scale(1.05)}
.hw-teaser{font-size:12px;color:var(--on-dark-muted,#b9c6db);font-family:${FONT};line-height:1.55;margin:0;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}
@media (prefers-reduced-motion: reduce){.hw-card,.hw-img{transition:none}.hw-card:hover{transform:none}.hw-card:hover .hw-img{transform:none}}
`

const BTN: React.CSSProperties = {
  cursor: 'pointer',
  background: 'transparent',
  border: `1px solid ${GOLD}`,
  borderRadius: 20,
  padding: '5px 12px',
  fontSize: 11,
  fontWeight: 700,
  color: GOLD,
  fontFamily: FONT,
  lineHeight: 1.3,
  textDecoration: 'none',
  whiteSpace: 'nowrap',
}
const BTN_ON: React.CSSProperties = { ...BTN, background: GOLD, color: '#081420' }
const BTN_READ: React.CSSProperties = { ...BTN, background: GOLD, color: '#081420', display: 'inline-block' }

function hasRealCover(src: string | null | undefined) {
  return !!src && !src.includes('og-image')
}

export function HolosyStyles() {
  return <style dangerouslySetInnerHTML={{ __html: CSS }} />
}

export default function HolosyWorkCard({ w, version, priority }: { w: HolosyCardData; version: string; priority?: boolean }) {
  const [open, setOpen] = useState<'audio' | 'video' | null>(null)
  const toggle = (k: 'audio' | 'video') => setOpen((c) => (c === k ? null : k))
  const href = `/stories/${w.slug}`
  const real = hasRealCover(w.coverUrl)
  const vik = vikDlyaSlug(w.slug, w.isAdult)

  return (
    <div className="hw-card">
      <div style={{ padding: 8, flexShrink: 0 }}>
        <Link href={href} aria-label={w.title} style={{ display: 'block' }}>
          <div style={{ position: 'relative', width: '100%', height: 200, overflow: 'hidden', background: '#000', borderRadius: 8 }}>
            {real ? (
              <CoverImage
                mode="fill"
                src={w.coverUrl as string}
                alt={w.title}
                sizes="(max-width: 700px) 100vw, 320px"
                className="hw-img"
                style={coverStyle(w.coverPosition, '50% 10%')}
                priority={priority}
              />
            ) : (
              <div style={{ position: 'absolute', inset: 0 }}>
                <BrandCover title={w.title} shape="wide" />
              </div>
            )}
          </div>
        </Link>
      </div>

      <div style={{ padding: 13, flex: 1, display: 'flex', flexDirection: 'column', gap: 7 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: GOLD, fontFamily: FONT, letterSpacing: 0.3 }}>{w.author}</div>
        {w.genre ? <div style={{ fontSize: 10.5, fontWeight: 600, color: '#b9c6db', fontFamily: FONT, letterSpacing: 0.4, textTransform: 'none' }}>{w.genre}</div> : null}
        {real && (
          <Link href={href} style={{ fontSize: 14, fontWeight: 700, color: '#FFFFFF', fontFamily: FONT, lineHeight: 1.4, textDecoration: 'none' }}>
            {w.title}
          </Link>
        )}
        {w.teaser && <p className="hw-teaser">{w.teaser}</p>}

        {open === 'audio' && w.audio && (
          <audio controls autoPlay src={`${w.audio}?v=${version}`} aria-label={`Слухати: ${w.title}`} style={{ display: 'block', width: '100%', height: 40 }} />
        )}
        {open === 'video' && w.video && (
          <video controls autoPlay src={`${w.video}?v=${version}`} aria-label={`Відео: ${w.title}`} style={{ display: 'block', width: '100%', borderRadius: 8, background: '#000' }} />
        )}

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6, marginTop: 'auto' }}>
          {vik ? (
            <span
              title={`Вікове обмеження ${vik}`}
              aria-label={`Вікове обмеження ${vik}`}
              style={{ fontSize: 10, fontWeight: 800, color: '#fff', fontFamily: FONT, background: VIK_KOLIR[vik], padding: '3px 8px', borderRadius: 20 }}
            >
              {vik}
            </span>
          ) : null}
          {w.minutes && !w.audio ? (
            <span style={{ fontSize: 10, fontWeight: 600, color: GOLD, fontFamily: FONT, border: `1px solid ${GOLD}`, padding: '2px 8px', borderRadius: 20 }}>
              {w.minutes} хв
            </span>
          ) : null}
          {w.audio && (
            <button type="button" style={open === 'audio' ? BTN_ON : BTN} aria-expanded={open === 'audio'} onClick={() => toggle('audio')}>
              Слухати{w.audioMinutes ? ` · ${w.audioMinutes} хв` : ''}
            </button>
          )}
          {w.video && (
            <button type="button" style={open === 'video' ? BTN_ON : BTN} aria-expanded={open === 'video'} onClick={() => toggle('video')}>
              Дивитися відео
            </button>
          )}
          <Link href={href} style={{ ...BTN_READ, marginLeft: 'auto' }}>
            Читати текст
          </Link>
        </div>
      </div>
    </div>
  )
}
