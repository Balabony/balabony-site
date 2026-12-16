'use client'

import { useEffect, useState, useRef } from 'react'
import Link from 'next/link'
import CoverImage from '../components/CoverImage'
import BrandCover from '../components/BrandCover'
import { coverStyle } from '@/lib/cover-frame'
import { vikDlyaSlug, VIK_KOLIR } from './vik-obmezhennia'
import { readListenMemory, writeListenMemory } from '@/lib/listening-memory'
import { shortGenre } from '@/lib/genre-short'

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


// Фірмові навушники Балабонів: дуга оголів'я й два заокруглені кружки-амбушюри, золотом на темно-синьому.
function Headphones({ size = 16, color = GOLD }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false" style={{ flexShrink: 0 }}>
      <path d="M4.5 15v-3a7.5 7.5 0 0 1 15 0v3" stroke={color} strokeWidth="2" strokeLinecap="round" />
      <rect x="3" y="13.5" width="4.6" height="7" rx="2.3" fill={color} />
      <rect x="16.4" y="13.5" width="4.6" height="7" rx="2.3" fill={color} />
      <path d="M12 11.2v2.6" stroke={color} strokeWidth="1.6" strokeLinecap="round" opacity=".55" />
    </svg>
  )
}

const CSS = `
.hw-card video::cue{line-height:1.25;color:#fff;background:rgba(0,0,0,.82);font-family:'Montserrat',Arial,sans-serif}
.hw-card video:fullscreen::cue{font-size:105%}
.hw-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}
.hw-card{display:flex;flex-direction:column;background:linear-gradient(180deg,#112243 0%,#0d1b34 100%);border:1px solid rgba(239,159,39,.5);border-radius:14px;overflow:hidden;box-shadow:0 10px 26px rgba(0,0,0,.35);height:100%;transition:transform .25s ease,box-shadow .25s ease,border-color .25s ease}
.hw-card:hover{transform:translateY(-3px);border-color:rgba(239,159,39,.95);box-shadow:0 14px 32px rgba(0,0,0,.45),0 0 0 1px rgba(239,159,39,.25)}
.hw-img{transition:transform .35s ease;width:100%;height:100%;object-fit:cover;display:block}
.hw-card:hover .hw-img{transform:scale(1.05)}
.hw-teaser{font-size:12.5px;color:var(--on-dark-muted,#b9c6db);font-family:${FONT};line-height:1.55;margin:0;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}
@media (prefers-reduced-motion: reduce){.hw-card,.hw-img{transition:none}.hw-card:hover{transform:none}.hw-card:hover .hw-img{transform:none}}
`

const BTN: React.CSSProperties = {
  cursor: 'pointer',
  background: 'transparent',
  border: `1px solid ${GOLD}`,
  borderRadius: 20,
  padding: '8px 16px',
  minHeight: 40,
  minWidth: 44,
  fontSize: 13,
  fontWeight: 700,
  color: GOLD,
  fontFamily: FONT,
  lineHeight: 1.3,
  textDecoration: 'none',
  whiteSpace: 'nowrap',
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
}
const BTN_ON: React.CSSProperties = { ...BTN, background: GOLD, color: '#081420' }
const BTN_READ: React.CSSProperties = { ...BTN, background: GOLD, color: '#081420', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }

function hasRealCover(src: string | null | undefined) {
  return !!src && !src.includes('og-image')
}

function fmt(t: number) {
  if (!Number.isFinite(t) || t < 0) return '0:00'
  const m = Math.floor(t / 60), sec = Math.floor(t % 60)
  return `${m}:${String(sec).padStart(2, '0')}`
}

// Відео із субтитрами під картинкою (а не поверх): вбудовані субтитри браузера вимикаємо (mode hidden),
// а активний рядок показуємо у власному блоці з великим шрифтом. У повноекранному режимі вмикаємо вбудовані.
function CaptionedVideo({ src, vtt, title }: { src: string; vtt: string; title: string }) {
  const vref = useRef<HTMLVideoElement>(null)
  const [cap, setCap] = useState('')
  useEffect(() => {
    const v = vref.current
    if (!v) return
    let tr: TextTrack | null = null
    const onCue = () => {
      if (!tr) return
      const cues = tr.activeCues
      setCap(cues && cues.length ? Array.from(cues).map((c) => (c as VTTCue).text.replace(/\s*\n\s*/g, ' ')).join(' ') : '')
    }
    const setup = () => {
      tr = v.textTracks[0] || null
      if (!tr) return
      tr.mode = document.fullscreenElement === v ? 'showing' : 'hidden'
      tr.addEventListener('cuechange', onCue)
    }
    const onFs = () => {
      if (!tr) return
      const fs = document.fullscreenElement === v
      tr.mode = fs ? 'showing' : 'hidden'
      if (fs) setCap('')
    }
    if (v.textTracks.length) setup()
    else v.textTracks.addEventListener('addtrack', setup, { once: true })
    document.addEventListener('fullscreenchange', onFs)
    return () => {
      document.removeEventListener('fullscreenchange', onFs)
      tr?.removeEventListener('cuechange', onCue)
    }
  }, [])
  return (
    <>
      <video ref={vref} controls autoPlay src={src} aria-label={`Відео: ${title}`} style={{ display: 'block', width: '100%', borderRadius: 8, background: '#000' }}>
        {/* Субтитри українською (WCAG 1.2.2) */}
        <track kind="captions" srcLang="uk" label="Українська" src={vtt} default />
      </video>
      <div aria-hidden="true" style={{ marginTop: 6, minHeight: '4.2em', padding: '8px 12px', borderRadius: 8, background: 'rgba(0,0,0,.82)', color: '#fff', fontSize: 18, lineHeight: 1.4, fontFamily: FONT, textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {cap}
      </div>
    </>
  )
}

// Великий плеєр: кнопки не менші за 56 px, щоб легко влучати пальцем; керується й з клавіатури та скрінрідером.
function BigPlayer({ src, title, slug }: { src: string; title: string; slug: string }) {
  const ref = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [cur, setCur] = useState(0)
  const [dur, setDur] = useState(0)
  // Місце зупинки: продовжуємо з того, де слухач зупинився минулого разу.
  const [resumed, setResumed] = useState<number | null>(null)
  const restoredRef = useRef(false)
  const lastSavedRef = useRef(0)
  // Остання відома позиція: при переході на іншу сторінку елемент audio уже знято,
  // тож беремо значення, яке запам'ятали з timeupdate.
  const curRef = useRef(0)
  const durRef = useRef(0)
  const savePos = () => {
    const a = ref.current
    // Поки місце не відновлено, нічого не пишемо: інакше «0:00» затре збережене.
    if (!restoredRef.current) return
    const t = a ? a.currentTime : curRef.current
    const d = a ? (a.duration || 0) : durRef.current
    writeListenMemory(slug, t, d)
    lastSavedRef.current = t
  }
  const restore = (a: HTMLAudioElement) => {
    if (restoredRef.current) return
    restoredRef.current = true
    const m = readListenMemory(slug)
    if (m && a.duration && m.pos < a.duration - 15) {
      a.currentTime = m.pos
      setCur(m.pos)
      setResumed(m.pos)
    }
  }
  const fromStart = () => {
    const a = ref.current
    if (a) a.currentTime = 0
    setResumed(null)
  }
  useEffect(() => {
    const onLeave = () => savePos()
    window.addEventListener('pagehide', onLeave)
    return () => {
      window.removeEventListener('pagehide', onLeave)
      savePos()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug])
  const round: React.CSSProperties = { width: 56, height: 56, borderRadius: '50%', border: `2px solid ${GOLD}`, background: 'transparent', color: '#f5f0e8', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 13, flexShrink: 0 }
  const SPEEDS = [1, 1.25, 1.5, 1.75, 2, 0.75]
  const [speed, setSpeed] = useState(1)
  useEffect(() => {
    try { const v = Number(localStorage.getItem('bly_speed')); if (SPEEDS.includes(v)) setSpeed(v) } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => { const a = ref.current; if (a) a.playbackRate = speed })
  const cycleSpeed = () => {
    const n = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length]
    setSpeed(n)
    try { localStorage.setItem('bly_speed', String(n)) } catch {}
    const a = ref.current; if (a) a.playbackRate = n
  }
  const skip = (d: number) => { const a = ref.current; if (a) a.currentTime = Math.max(0, Math.min((a.duration || 0), a.currentTime + d)) }
  const toggle = () => { const a = ref.current; if (!a) return; if (a.paused) a.play().catch(() => {}); else a.pause() }
  return (
    <div role="group" aria-label={`Плеєр: ${title}`} style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: '6px 0 2px' }}>
      <audio
        ref={ref}
        autoPlay
        src={src}
        onPlay={() => setPlaying(true)}
        onPause={() => { setPlaying(false); savePos() }}
        onTimeUpdate={(e) => {
          const t = e.currentTarget.currentTime
          curRef.current = t
          durRef.current = e.currentTarget.duration || 0
          setCur(t)
          if (Math.abs(t - lastSavedRef.current) >= 5) savePos()
        }}
        onEnded={() => { writeListenMemory(slug, 0, 0); setResumed(null) }}
        onLoadedMetadata={(e) => { e.currentTarget.playbackRate = speed; setDur(e.currentTarget.duration); restore(e.currentTarget) }}
        onDurationChange={(e) => setDur(e.currentTarget.duration)}
      />
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18 }}>
        <button type="button" style={round} aria-label="Назад на 15 секунд" onClick={() => skip(-15)}>−15</button>
        <button type="button" aria-label={playing ? 'Пауза' : 'Грати'} onClick={toggle} style={{ ...round, width: 72, height: 72, background: GOLD, color: '#081420' }}>
          {playing ? (
            <svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="4" width="5" height="16" rx="1.5" fill="currentColor" /><rect x="14" y="4" width="5" height="16" rx="1.5" fill="currentColor" /></svg>
          ) : (
            <svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5z" fill="currentColor" /></svg>
          )}
        </button>
        <button type="button" style={round} aria-label="Вперед на 30 секунд" onClick={() => skip(30)}>+30</button>
      </div>
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <button type="button" onClick={cycleSpeed} aria-label={`Швидкість ${speed}×. Натисніть, щоб змінити`} style={{ background: 'transparent', border: `1px solid ${GOLD}`, borderRadius: 16, color: '#f5f0e8', cursor: 'pointer', fontFamily: FONT, fontSize: 13, fontWeight: 700, minHeight: 36, padding: '4px 16px' }}>
          Швидкість {speed}×
        </button>
      </div>
      {resumed !== null ? (
        <div role="status" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, flexWrap: 'wrap', color: '#dbe4f0', fontFamily: FONT, fontSize: 13 }}>
          <span>Продовжуємо з {fmt(resumed)}</span>
          <button type="button" onClick={fromStart} style={{ background: 'transparent', border: `1px solid ${GOLD}`, borderRadius: 16, color: '#f5f0e8', cursor: 'pointer', fontFamily: FONT, fontSize: 13, fontWeight: 600, minHeight: 36, padding: '4px 14px' }}>
            Слухати спочатку
          </button>
        </div>
      ) : null}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#dbe4f0', fontFamily: FONT, fontSize: 13, fontWeight: 600 }}>
        <span aria-hidden="true" style={{ minWidth: 38 }}>{fmt(cur)}</span>
        <input
          type="range"
          aria-label="Перемотування"
          aria-valuetext={`${fmt(cur)} з ${fmt(dur)}`}
          min={0}
          max={dur || 0}
          step={1}
          value={Math.min(cur, dur || 0)}
          onChange={(e) => { const a = ref.current; if (a) a.currentTime = Number(e.target.value) }}
          style={{ flex: 1, height: 44, accentColor: GOLD, cursor: 'pointer' }}
        />
        <span aria-hidden="true" style={{ minWidth: 38, textAlign: 'right' }}>{fmt(dur)}</span>
      </div>
    </div>
  )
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
  // Тривалість озвучення: якщо її не вказано у списку, беремо з метаданих самого файлу.
  const [metaMin, setMetaMin] = useState<number | null>(null)
  useEffect(() => {
    if (!w.audio || w.audioMinutes) return
    const a = new Audio()
    a.preload = 'metadata'
    const done = () => { if (Number.isFinite(a.duration) && a.duration > 0) setMetaMin(Math.max(1, Math.round(a.duration / 60))) }
    a.addEventListener('loadedmetadata', done)
    a.src = `${w.audio}?v=${version}`
    return () => { a.removeEventListener('loadedmetadata', done); a.src = '' }
  }, [w.audio, w.audioMinutes, version])
  const listenMin = w.audioMinutes ?? metaMin
  const titleId = `hw-t-${w.slug}`

  return (
    <article className="hw-card" aria-labelledby={titleId}>
      <div style={{ padding: 8, flexShrink: 0 }}>
        <Link href={href} aria-hidden="true" tabIndex={-1} style={{ display: 'block' }}>
          <div style={{ position: 'relative', width: '100%', height: 200, overflow: 'hidden', background: '#000', borderRadius: 8 }}>
            {vik ? (
              <span
                title={`Вікове обмеження ${vik}`}
                style={{ position: 'absolute', top: 8, right: 8, zIndex: 2, fontSize: 12, fontWeight: 800, color: '#fff', fontFamily: FONT, background: VIK_KOLIR[vik], padding: '4px 10px', borderRadius: 20, letterSpacing: 0.3, boxShadow: '0 2px 8px rgba(0,0,0,.45)' }}
              >
                {vik}
              </span>
            ) : null}
            {w.audio ? (
              <span aria-hidden="true" style={{ position: 'absolute', top: 8, left: 8, zIndex: 2, width: 30, height: 30, borderRadius: '50%', background: 'rgba(10,22,40,.82)', border: `1.5px solid ${GOLD}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Headphones size={17} />
              </span>
            ) : null}
            {real ? (
              <CoverImage
                mode="fill"
                src={w.coverUrl as string}
                alt=""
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
        <div style={{ fontSize: 11, fontWeight: 700, color: GOLD, fontFamily: FONT, letterSpacing: 0.6, textTransform: 'uppercase' }}>{w.author}</div>
        {shortGenre(w.genre) && open !== 'audio' ? <div style={{ fontSize: 11, fontWeight: 500, fontStyle: 'italic', color: '#9fb0cc', fontFamily: "'Lora', Georgia, serif", letterSpacing: 0.2 }}>{shortGenre(w.genre)}</div> : null}
        <h3 id={titleId} className={real ? undefined : 'hw-sr'} style={{ margin: '2px 0 0', fontSize: 18, fontWeight: 600, lineHeight: 1.3 }}>
          <Link href={href} style={{ color: '#FFFFFF', fontFamily: "'Lora', Georgia, serif", textDecoration: 'none', display: 'inline-block', minHeight: 28 }}>
            {w.title}
          </Link>
        </h3>
        {vik ? <span className="hw-sr">Вікове обмеження {vik}</span> : null}
        {w.teaser && open !== 'audio' ? <p className="hw-teaser">{w.teaser}</p> : null}

        {open === 'audio' && w.audio && (
          <BigPlayer src={`${w.audio}?v=${version}`} title={w.title} slug={w.slug} />
        )}
        {open === 'video' && w.video && (
          <>
            <CaptionedVideo src={`${w.video}?v=${version}`} vtt={`${w.video.replace(/\.mp4$/, '.uk.vtt')}?v=${version}`} title={w.title} />
            {/* Текстова версія як альтернатива відео (WCAG 1.2.3) */}
            <Link href={href} style={{ display: 'inline-block', marginTop: 6, minHeight: 28, color: GOLD, fontSize: 13, fontWeight: 600, fontFamily: FONT }}>
              Текстова версія казки
            </Link>
          </>
        )}

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6, marginTop: 'auto' }}>
          {w.minutes && !w.audio ? (
            <span style={{ fontSize: 10, fontWeight: 600, color: GOLD, fontFamily: FONT, border: `1px solid ${GOLD}`, padding: '2px 8px', borderRadius: 20 }}>
              {w.minutes} хв
            </span>
          ) : null}
          {w.audio && (
            <button type="button" style={open === 'audio' ? BTN_ON : BTN} aria-expanded={open === 'audio'} aria-label={`Слухати: ${w.title}${listenMin ? `, ${listenMin} хвилин` : ''}`} onClick={() => toggle('audio')}>
              <Headphones size={15} color={open === 'audio' ? '#0f1e3a' : GOLD} />
              Слухати{listenMin ? ` · ${listenMin} хв` : ''}
            </button>
          )}
          {w.video && (
            <button type="button" style={open === 'video' ? BTN_ON : BTN} aria-expanded={open === 'video'} aria-label={`Дивитися відео: ${w.title}`} onClick={() => toggle('video')}>
              Дивитися відео
            </button>
          )}
          <Link href={href} aria-label={`Читати: ${w.title}`} style={{ ...BTN_READ, marginLeft: 'auto' }}>
            Читати
          </Link>
        </div>
      </div>
    </article>
  )
}
