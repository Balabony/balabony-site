'use client'
// 20.12.2026: перелінковка внизу сторінок ігор (просив Назар, перелік погодив «Став»).
// На сторінці гри — 3 інші ігри з того самого розділу + головні розділи Балабонів.
// На загальній сторінці /games — лише розділи Балабонів (самі ігри там уже є).
// Назви посилань — як ці сторінки названо для Google («шахи онлайн», «загадки з
// відповідями» 40 500 запитів/міс, «скоромовки» 9 900 запитів/міс тощо).
import { usePathname } from 'next/navigation'

const NAVY = '#0E1A2B'
const CARD = '#193049'
const GOLD_LIGHT = '#FAC775'
const TEXT_SOFT = '#CFE3FA'

type L = { href: string; label: string }

const GAME_GROUPS: L[][] = [
  [
    { href: '/games/pairs', label: 'Знайди пару' },
    { href: '/games/memory-order', label: 'Запамʼятай порядок' },
    { href: '/games/digits', label: 'Цифри навпаки' },
  ],
  [
    { href: '/games/flash', label: 'Що промайнуло?' },
    { href: '/games/attention', label: 'Подвійна увага' },
    { href: '/games/colors', label: 'Який колір?' },
    { href: '/games/rhythm', label: 'Ритм і вибір' },
  ],
  [
    { href: '/games/chess', label: 'Шахи онлайн' },
    { href: '/games/checkers', label: 'Шашки онлайн' },
    { href: '/games/narde', label: 'Нарди онлайн' },
    { href: '/games/sudoku', label: 'Судоку онлайн' },
    { href: '/games/domino', label: 'Доміно онлайн' },
    { href: '/games/maze', label: 'Лабіринт онлайн' },
  ],
  [
    { href: '/games/slovo', label: 'Гра «Слово»' },
    { href: '/games/fluency', label: 'Назви якнайбільше' },
  ],
]

// Чим доповнити розділ, де менше трьох інших ігор
const FILL: L[] = [
  { href: '/games/slovo', label: 'Гра «Слово»' },
  { href: '/games/chess', label: 'Шахи онлайн' },
  { href: '/games/sudoku', label: 'Судоку онлайн' },
  { href: '/games/pairs', label: 'Знайди пару' },
]

const SITE: L[] = [
  { href: '/holosy', label: 'Аудіоісторії слухати онлайн' },
  { href: '/fairytales', label: 'Казки на ніч для дітей' },
  { href: '/zahadky', label: 'Загадки з відповідями' },
  { href: '/skoromovky', label: 'Скоромовки' },
  { href: '/kalendar-2027', label: 'Календар 2027 роздрукувати' },
  { href: '/kvesty', label: 'Квести для дітей онлайн' },
]

export function moreGames(path: string): L[] {
  const group = GAME_GROUPS.find(g => g.some(x => x.href === path))
  if (!group) return []
  const out = group.filter(x => x.href !== path).slice(0, 3)
  for (const f of FILL) {
    if (out.length >= 3) break
    if (f.href !== path && !out.some(x => x.href === f.href)) out.push(f)
  }
  return out
}

function LinkList({ id, title, links }: { id: string; title: string; links: L[] }) {
  return (
    <section aria-labelledby={id} style={{ marginTop: 22 }}>
      <h2 id={id} style={{ fontSize: 13, fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase', color: GOLD_LIGHT, margin: '0 0 10px 2px' }}>{title}</h2>
      <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        {links.map(l => (
          <li key={l.href}>
            <a href={l.href} className="bb-more-link" style={{ display: 'inline-block', minHeight: 24, padding: '9px 14px', borderRadius: 12, background: CARD, border: '1.5px solid rgba(250,199,117,0.3)', color: TEXT_SOFT, textDecoration: 'none', fontSize: 15, lineHeight: 1.3 }}>{l.label}</a>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function GamesMoreLinks() {
  const path = (usePathname() || '').replace(/\/$/, '')
  const games = path === '/games' ? [] : moreGames(path)
  return (
    <nav aria-label="Ще на Балабонах" style={{ background: NAVY, padding: '4px 5% 40px', fontFamily: "'Montserrat', sans-serif" }}>
      <style>{`.bb-more-link:hover{border-color:#FAC775;color:#fff}.bb-more-link:focus-visible{outline:3px solid #FAC775;outline-offset:2px}`}</style>
      <div style={{ maxWidth: 640, margin: '0 auto' }}>
        {games.length > 0 && <LinkList id="more-games" title="Ще ігри" links={games} />}
        <LinkList id="more-site" title="Ще на Балабонах" links={SITE} />
      </div>
    </nav>
  )
}
