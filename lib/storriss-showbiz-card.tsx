import { ImageResponse } from 'next/og'

/**
 * Картинка до новини шоу-бізнесу на Storriss (20.12.2026).
 *
 * Фото з чужих сайтів не беремо: на них авторські права (рішення Богдана 20.12.2026).
 * Тому кожна новина має власну картку: темно-синє тло Storriss, золота мітка рубрики,
 * заголовок новини і назва джерела. 1200×675 (16:9), як звичайне фото новини.
 */

export const SHOWBIZ_CARD_W = 1200
export const SHOWBIZ_CARD_H = 675
const NAVY = '#14253B'
const GOLD = '#EF9F27'
const IVORY = '#F7F1E6'

const FONT_URL = 'https://cdn.jsdelivr.net/fontsource/fonts/lora@latest/cyrillic-400-normal.woff'
const FONT_BOLD_URL = 'https://cdn.jsdelivr.net/fontsource/fonts/lora@latest/cyrillic-600-normal.woff'
const FONT_LATIN_URL = 'https://cdn.jsdelivr.net/fontsource/fonts/lora@latest/latin-400-normal.woff'
const FONT_LATIN_BOLD_URL = 'https://cdn.jsdelivr.net/fontsource/fonts/lora@latest/latin-600-normal.woff'

function titleSize(title: string): number {
  const n = title.length
  if (n <= 50) return 64
  if (n <= 75) return 56
  if (n <= 100) return 48
  return 42
}

export async function showbizCardPng(title: string, source: string): Promise<ArrayBuffer> {
  const [f400, f600, l400, l600] = await Promise.all([
    fetch(FONT_URL).then((r) => r.arrayBuffer()),
    fetch(FONT_BOLD_URL).then((r) => r.arrayBuffer()),
    fetch(FONT_LATIN_URL).then((r) => r.arrayBuffer()),
    fetch(FONT_LATIN_BOLD_URL).then((r) => r.arrayBuffer()),
  ])
  const size = titleSize(title)
  const img = new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: NAVY, padding: '64px 72px', fontFamily: 'Lora' }}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          {/* Знак рубрики: зірка з чотирма променями, намальована вручну, не шаблонна піктограма. */}
          <svg width="44" height="44" viewBox="0 0 44 44">
            <path d="M22 2 C24 15 29 20 42 22 C29 24 24 29 22 42 C20 29 15 24 2 22 C15 20 20 15 22 2 Z" fill={GOLD} />
            <circle cx="36" cy="8" r="3" fill={GOLD} opacity="0.7" />
          </svg>
          <div style={{ marginLeft: 18, fontSize: 28, fontWeight: 600, letterSpacing: 6, color: GOLD }}>ФАКТИ І ЛЮДИ</div>
        </div>
        <div style={{ width: 120, height: 4, background: GOLD, marginTop: 28, marginBottom: 36 }} />
        <div style={{ display: 'flex', flex: 1, alignItems: 'center' }}>
          <div style={{ fontSize: size, lineHeight: 1.22, fontWeight: 600, color: IVORY }}>{title}</div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', fontSize: 24, color: '#B9C3D3' }}>
          <div style={{ display: 'flex' }}>За матеріалами: {source}</div>
          <div style={{ display: 'flex', fontWeight: 600, color: GOLD, letterSpacing: 3 }}>STORRISS</div>
        </div>
      </div>
    ),
    {
      width: SHOWBIZ_CARD_W,
      height: SHOWBIZ_CARD_H,
      fonts: [
        { name: 'Lora', data: f400, weight: 400, style: 'normal' },
        { name: 'Lora', data: f600, weight: 600, style: 'normal' },
        { name: 'Lora', data: l400, weight: 400, style: 'normal' },
        { name: 'Lora', data: l600, weight: 600, style: 'normal' },
      ],
    },
  )
  return img.arrayBuffer()
}
