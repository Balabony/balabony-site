import type { ReactElement } from 'react'

/**
 * Розкладка картки-анонсу для Telegram-каналу (1080×1350, співвідношення 4:5).
 * Окремий файл без залежностей від Next і бази, щоб картку можна було відрендерити й оглянути локально.
 * Обкладинку показуємо цілком (боки — та сама картинка, розмита), щоб не обрізати голови.
 */

export const CARD_W = 1080
export const CARD_H = 1350
export const COVER_H = 600
export const COVER_W = 1028
const HOOK_FS = 54
const HOOK_LH = 70

export const DARK = '#17130e'
export const GOLD = '#EF9F27'
export const BEIGE = '#f6ecd9'
// 20.12.2026: рамка картки біла — чорна виглядала траурно (прохання Назара).
export const FRAME = '#ffffff'

const reEsc = (x: string) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Слова, з яких починається речення: за ними можна впізнати «заголовок розділу», склеєний із текстом. */
const STARTERS = new Set(['У', 'В', 'З', 'І', 'Й', 'О', 'Я', 'Ми', 'Він', 'Вона', 'Вони', 'Це', 'Коли', 'Тоді', 'Того', 'Цього', 'Одного', 'Вранці', 'Увечері', 'Наступного', 'Минулого', 'На', 'До', 'Від', 'Після', 'Було', 'Ніколи'])

/** Перші 2–3 речення тексту, без розмітки і службових заголовків; обрізаємо по слову, закінчуємо «…». */
export function hookFrom(raw: string | null | undefined, title: string, author: string | null, max = 200): string {
  if (!raw) return ''
  let t = raw
    .replace(/<[^>]*>/g, ' ')
    .replace(/[#*_>`]+/g, ' ')
    .replace(/[­​-‍﻿]/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  // Текст часто починається з назви й підпису автора: у зачині вони зайві.
  for (const head of [title, author ?? '']) {
    const h = head.trim()
    if (h) t = t.replace(new RegExp('^' + reEsc(h) + '[\\s.:,—–-]*', 'i'), '')
  }
  // Збірка з кількох творів: у назві «1. Той, хто вміє літати 2. Сліди на снігу», а текст починається з назви першого з них.
  for (const frag of title.split(/\d+\s*[.)]\s*/).map((x) => x.trim()).filter((x) => x.length > 3)) {
    if (t.toLowerCase().startsWith(frag.toLowerCase())) {
      t = t.slice(frag.length).replace(/^[\s.:,—–-]+/, '')
      break
    }
  }
  // «Серія 3. Казан У понеділок…»: прибираємо номер серії/частини і однослівний заголовок розділу,
  // який склеєний з першим реченням (за заголовком іде слово з великої літери, з якого починають речення).
  t = t.replace(/^(?:Серія|Частина|Розділ|Епізод|Глава)\s+\d+[\s.:—–-]*/i, '')
  {
    const words = t.split(' ')
    if (words.length > 2 && /^[А-ЯІЇЄҐ][а-яіїєґ'’ʼ-]+$/.test(words[0]) && STARTERS.has(words[1])) t = words.slice(1).join(' ')
  }
  if (!t) return ''
  const parts = t.split(/(?<=[.!?…»”"])\s+(?=[А-ЯІЇЄҐA-Z«„“"—–])/)
  let out = ''
  for (const p of parts.slice(0, 3)) {
    if ((out + ' ' + p).trim().length > max && out.length >= max * 0.75) break
    out = (out + ' ' + p).trim()
  }
  if (out.length > max) {
    const head = out.slice(0, max)
    out = head.slice(0, Math.max(head.lastIndexOf(' '), max * 0.6)).replace(/[,;:.\s—–-]+$/, '')
  }
  return out.replace(/[.…]+$/, '') + '…'
}

/** Збірка в одному записі («1. Перша 2. Друга 3. Третя»): на картці показуємо лише назву першого твору. */
export function cardTitle(title: string): string {
  const m = title.match(/^\s*1\s*[.)]\s*(.+?)\s+2\s*[.)]\s*\S/)
  return m && m[1].trim().length > 2 ? m[1].trim() : title
}

const TEXT_W = 880
// Імітуємо перенесення слів: ширина слова залежить від літер (великі значно ширші за малі),
// слова переносяться жадібно, як у справжньому рендері.
const charEm = (ch: string) =>
  /[A-ZА-ЯІЇЄҐ]/.test(ch) ? 0.78 : /[a-zа-яіїєґ]/.test(ch) ? 0.54 : /\d/.test(ch) ? 0.6 : /\s/.test(ch) ? 0.28 : 0.32
const wordEm = (wd: string) => [...wd].reduce((sum, ch) => sum + charEm(ch), 0)
const titleLinesAt = (title: string, size: number) => {
  let lines = 1
  let used = 0
  for (const wd of title.split(/\s+/).filter(Boolean)) {
    const wpx = wordEm(wd) * size
    const gap = used === 0 ? 0 : 0.28 * size
    if (used > 0 && used + gap + wpx > TEXT_W) {
      lines++
      used = wpx
    } else {
      used += gap + wpx
    }
  }
  return lines
}

/** Підбирає кегль назви (не більше двох рядків) і зачин під місце, що лишилось на бежевій панелі. */
export function fit(title: string, body: string | null, author: string | null) {
  const BODY_BUDGET = 310
  const hookLinesFor = (sz: number) => Math.floor((BODY_BUDGET - Math.min(4, titleLinesAt(title, sz)) * sz * 1.08) / HOOK_LH)
  const SIZES = [84, 72, 62, 54, 48]
  const titleSize =
    SIZES.find((sz) => titleLinesAt(title, sz) <= 2 && hookLinesFor(sz) >= 2) ?? SIZES.find((sz) => titleLinesAt(title, sz) <= 2) ?? 38
  const hookLines = hookLinesFor(titleSize)
  const hook = hookLines >= 2 ? hookFrom(body, title, author, Math.min(190, hookLines * 28)) : ''
  return { titleSize, hook }
}

export type CardProps = {
  title: string
  author: string | null
  cover: string | null
  minutes: number
  facts: string
  titleSize: number
  hook: string
}

export function CardView(p: CardProps): ReactElement {
  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', background: FRAME, padding: 24, fontFamily: 'Lora', boxSizing: 'border-box' }}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', border: `2px solid ${GOLD}`, borderRadius: 14, padding: '20px 34px 0', background: FRAME, boxSizing: 'border-box' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 14 }}>
          <div style={{ display: 'flex', color: GOLD, fontSize: 60, letterSpacing: 6, fontWeight: 600 }}>balabony.com</div>
        </div>
        <div style={{ display: 'flex', width: COVER_W, margin: '0 -34px', flexShrink: 0 }}>
          <div style={{ display: 'flex', width: COVER_W, height: COVER_H, background: GOLD, overflow: 'hidden' }}>
            {p.cover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.cover} width={COVER_W} height={COVER_H} style={{ width: COVER_W, height: COVER_H }} alt="" />
            ) : (
              <div style={{ display: 'flex', width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center', color: DARK, fontSize: 360, fontWeight: 600 }}>B</div>
            )}
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', background: BEIGE, margin: '0 -34px 0', padding: '24px 48px 18px', color: DARK, borderRadius: '0 0 12px 12px', flex: 1, overflow: 'hidden' }}>
          <div style={{ display: 'flex', fontSize: 34, letterSpacing: 3 }}>{`ІСТОРІЯ · ${p.minutes} ХВ ЧИТАННЯ`}</div>
          <div style={{ display: 'flex', fontSize: p.titleSize, fontWeight: 600, lineHeight: 1.08, marginTop: 8, flexShrink: 0 }}>{p.title}</div>
          {p.author ? <div style={{ display: 'flex', fontSize: 50, marginTop: 12, flexShrink: 0 }}>{p.author}</div> : null}
          <div style={{ display: 'flex', height: 16, flexShrink: 0 }} />
          {p.hook ? <div style={{ display: 'flex', fontSize: HOOK_FS, lineHeight: `${HOOK_LH}px` }}>{p.hook}</div> : null}
          <div style={{ display: 'flex', marginTop: 'auto', paddingTop: 16, fontSize: 36, letterSpacing: 1, justifyContent: 'space-between' }}>
            <span>{p.facts}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
