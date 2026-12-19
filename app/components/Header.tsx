'use client'

import { useState, useEffect } from 'react'
import { useTheme } from '../context/ThemeContext'
import AuthMenu from './AuthMenu'

const FONT_SIZES = [
  { label: 'A',   value: '16px', title: 'Стандартний' },
  { label: 'A+',  value: '20px', title: 'Великий'     },
  { label: 'A++', value: '26px', title: 'Дуже великий' },
]

export default function Header() {
  const [fontIdx, setFontIdx] = useState(0)
  const [eyeCare, setEyeCare] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const { isNight, toggle: toggleNight } = useTheme()

  // Спочатку читаємо збережені налаштування (один раз при маунті),
  // і лише після цього дозволяємо запис — інакше ефекти-писарі затирали
  // localStorage дефолтами (fontIdx=0) ще до читання.
  useEffect(() => {
    const savedFont = localStorage.getItem('balabony-font-size')
    const savedEye  = localStorage.getItem('balabony-eyecare')
    if (savedFont !== null) {
      const i = parseInt(savedFont, 10)
      if (Number.isFinite(i) && i >= 0 && i < FONT_SIZES.length) setFontIdx(i)
    }
    if (savedEye === 'true') setEyeCare(true)
    setLoaded(true)
  }, [])

  useEffect(() => {
    document.documentElement.style.setProperty('--base-font-size', FONT_SIZES[fontIdx].value)
    if (loaded) localStorage.setItem('balabony-font-size', String(fontIdx))
  }, [fontIdx, loaded])

  useEffect(() => {
    if (eyeCare) {
      document.documentElement.style.setProperty('--text', '#f5deb3')
      document.documentElement.style.setProperty('--muted', '#c4a882')
      document.documentElement.style.setProperty('--white', '#1a1200')
    } else {
      document.documentElement.style.removeProperty('--text')
      document.documentElement.style.removeProperty('--muted')
      document.documentElement.style.removeProperty('--white')
    }
    if (loaded) localStorage.setItem('balabony-eyecare', String(eyeCare))
  }, [eyeCare, loaded])

  return (
    <>
    <style dangerouslySetInnerHTML={{ __html: `
      .header-nav-link:hover { color: var(--accent-gold) !important; }
      /* На вузькому екрані лишається сама іконка — інакше шапка ламається. */
      @media (max-width: 560px) {
        .hdr-search-label { display: none; }
      }
    ` }} />
    <header style={{
      background: 'var(--white)', borderBottom: '1px solid var(--border)',
      padding: '0 3%', height: 56, display: 'flex', justifyContent: 'space-between',
      alignItems: 'center', position: 'sticky', top: 0, zIndex: 100,
    }}>

      {/* Left group: logo + primary nav */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 22, flexShrink: 0, minWidth: 0 }}>

        {/* Logo */}
        <a href="/" style={{
          fontFamily: "'Comfortaa', cursive", fontSize: 22, fontWeight: 700,
          color: 'var(--accent-gold)', textDecoration: 'none', flexShrink: 0,
        }}>
          Balabony<sup style={{ fontSize: 9, color: 'var(--accent-gold)' }}>™</sup>
        </a>

        {/* Primary nav — desktop only */}
        <nav
          className="baly-eye-hide-mobile"
          aria-label="Основна навігація"
          style={{ display: 'flex', alignItems: 'center', gap: 20 }}
        >
          {[
            { label: 'Історії', href: '/stories' },
            { label: 'Серії', href: '/episodes' },
            { label: 'Що читають', href: '/top' },
            // 16.11.2026 (Богдан): «Афіша без барʼєрів» у верхньому меню
            { label: 'Афіша', href: '/afisha', cls: 'header-nav-afisha' },
            { label: 'Правопис', href: '/pravopys', cls: 'header-nav-pravopys' },
          ].map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={`header-nav-link${'cls' in item && item.cls ? ' ' + item.cls : ''}`}
              style={{
                fontSize: 13,
                fontWeight: 600,
                color: 'var(--muted)',
                textDecoration: 'none',
                fontFamily: "'Montserrat', sans-serif",
                whiteSpace: 'nowrap',
                lineHeight: 1,
                transition: 'color 0.15s',
              }}
            >
              {item.label}
            </a>
          ))}
        </nav>
      </div>

      {/* Right controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0, flexWrap: 'nowrap' }}>

        {/* Пошук — видимий і на телефоні: без нього каталог гортають руками.
            10.09.2026: сама лупа нічого не пояснювала — четвертий поспіль
            випадок «зроблено, але не знаходять» (після конкурсної форми,
            кнопки «Перелік творів» і відгуків). Авторка Анна Пінчук просила
            пошук за прізвищем, хоч він працює з 07.09. Тепер поряд із
            іконкою стоїть слово «Пошук»: на вузькому екрані ховається,
            щоб не ламати шапку, на решті — видно завжди. */}
        <a
          href="/search"
          title="Пошук творів і авторів"
          aria-label="Пошук творів і авторів"
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            gap: 6,
            height: 32, padding: '0 10px', borderRadius: 8,
            border: '1px solid var(--border)',
            color: 'var(--muted)',
            background: 'transparent',
            textDecoration: 'none',
            flexShrink: 0,
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
               stroke="currentColor" strokeWidth="2" strokeLinecap="round"
               style={{ flexShrink: 0 }}>
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" />
          </svg>
          <span className="hdr-search-label" style={{ fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap' }}>
            Пошук
          </span>
        </a>

        {/* Free CTA — desktop only */}
        <a href="/free"
          className="header-free-cta baly-eye-hide-mobile"
          style={{
            fontSize: 13,
            fontWeight: 700,
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
            padding: '6px 14px',
            borderRadius: 100,
            background: 'linear-gradient(135deg, var(--accent-gold), #ffb820)',
            color: '#1a1f2e',
            textDecoration: 'none',
            fontFamily: "'Montserrat', sans-serif",
            whiteSpace: 'nowrap',
            lineHeight: 1,
          }}
        >
          Безкоштовно
        </a>

        {/* Language switcher — links to /support with corresponding lang.
            На телефоні сховано: UA веде на головну (дублює логотип), а EN/DE
            є у футері — іноземний донор приходить за прямим посиланням,
            а не гортає шапку. Місце потрібніше пошуку й кабінету. */}
        <div className="baly-eye-hide-mobile" style={{ display: 'flex', gap: 2 }}>
          <a
            href="/"
            title="Українська · головна"
            style={{
              fontSize: 13, fontWeight: 700, padding: '5px 8px',
              border: '1px solid var(--border)', borderRadius: 6,
              background: 'var(--dark)', color: '#fff',
              textDecoration: 'none', fontFamily: "'Montserrat', sans-serif",
              lineHeight: 1, display: 'inline-block',
            }}
          >UA</a>
          <a
            href="/support?lang=en"
            title="English — Donate page"
            style={{
              fontSize: 13, fontWeight: 700, padding: '5px 8px',
              border: '1px solid var(--border)', borderRadius: 6,
              background: 'transparent', color: 'var(--muted)',
              textDecoration: 'none', fontFamily: "'Montserrat', sans-serif",
              lineHeight: 1, display: 'inline-block',
            }}
          >EN</a>
          <a
            href="/support?lang=de"
            title="Deutsch — Spendenseite"
            style={{
              fontSize: 13, fontWeight: 700, padding: '5px 8px',
              border: '1px solid var(--border)', borderRadius: 6,
              background: 'transparent', color: 'var(--muted)',
              textDecoration: 'none', fontFamily: "'Montserrat', sans-serif",
              lineHeight: 1, display: 'inline-block',
            }}
          >DE</a>
        </div>

        {/* Auth menu */}


        <AuthMenu />



        {/* Eye Care */}
        <button
          className="baly-eye baly-eye-hide-mobile"
          onClick={() => setEyeCare(e => !e)}
          aria-pressed={eyeCare}
          title="Режим захисту зору"
          style={{
            fontSize: 13, fontWeight: 600,
            background: eyeCare ? '#c8860a' : 'rgba(200,134,10,0.12)',
            border: `1px solid ${eyeCare ? '#c8860a' : 'rgba(200,134,10,0.3)'}`,
            color: eyeCare ? '#fff' : '#c8860a',
            padding: '5px 10px', borderRadius: 8, cursor: 'pointer',
            fontFamily: "'Montserrat', sans-serif",
            display: 'flex', alignItems: 'center', gap: 4, whiteSpace: 'nowrap',
          }}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
            <circle cx="12" cy="12" r="3"/>
          </svg>
          Захист
        </button>

        {/* Day/Night toggle */}
        <button
          onClick={toggleNight}
          aria-label="Нічний режим"
          aria-pressed={isNight}
          title={isNight ? 'Денний режим' : 'Нічний режим'}
          style={{
            width: 54, height: 28, borderRadius: 14, position: 'relative',
            background: isNight ? '#1a2e4a' : '#f0e6cc',
            border: `1.5px solid ${isNight ? 'rgba(239,159,39,0.3)' : 'rgba(239,159,39,0.55)'}`,
            cursor: 'pointer', flexShrink: 0, transition: 'background 0.3s',
            padding: 0,
          }}
        >
          <span style={{
            position: 'absolute', top: 3, left: isNight ? 3 : 25,
            width: 20, height: 20, borderRadius: '50%',
            background: 'var(--accent-gold)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 13, lineHeight: 1,
            transition: 'left 0.28s cubic-bezier(.4,0,.2,1)',
            boxShadow: '0 1px 4px rgba(0,0,0,0.35)',
          }}>
            {isNight ? '🌙' : '☀️'}
          </span>
        </button>

      </div>
    </header>
    </>
  )
}


