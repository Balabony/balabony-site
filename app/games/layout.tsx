// FILE: app/games/layout.tsx
// 10.09.2026: заголовок і опис розділу відставали від самої сторінки —
// вона давно називається «Ігри для мозку» і починається з вправ на памʼять
// та увагу, а метадані перелічували першими шахи й шашки. Опис приведено
// до фактичного набору: спершу вправи, потім класичні настільні ігри.
// Метадані винесено в layout, бо сама сторінка — клієнтський компонент
// ('use client'), а в такому не можна експортувати metadata. Без цього
// файлу сторінка успадковувала заголовок і опис головної, і в Google
// вони дублювалися на десятках адрес.
// 20.12.2026: назву й опис переписано під пошукові запити (погодив Назар).
// 20.12.2026: «ігри для мозку» шукають ~20 разів на місяць, «ігри» — 246 000
// (Планувальник ключових слів). Назву перебудовано навколо «ігри онлайн безкоштовно» (погодив Назар).
import type { Metadata } from 'next'
import GamesMoreLinks from '../components/GamesMoreLinks'

export const metadata: Metadata = {
  title: 'Ігри онлайн безкоштовно українською: шахи, судоку, нарди, «Слово» · Balabony',
  description:
    '15 безкоштовних ігор і вправ українською: «Слово», шахи, судоку, нарди, доміно, вправи на памʼять і увагу. Без реєстрації, просто в браузері.',
  alternates: { canonical: 'https://balabony.com/games' },
  openGraph: {
    title: 'Ігри онлайн безкоштовно українською: шахи, судоку, нарди, «Слово» · Balabony',
    description: '15 безкоштовних ігор і вправ українською: «Слово», шахи, судоку, нарди, доміно, вправи на памʼять і увагу. Без реєстрації, просто в браузері.',
    url: 'https://balabony.com/games',
    siteName: 'Balabony',
    locale: 'uk_UA',
    type: 'website',
    images: [{ url: 'https://balabony.com/og-image-v6.jpg', width: 1200, height: 630 }],
  },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* 01.11.2026: розмітка schema.org для Google і ШІ-пошуку */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Головна', item: 'https://balabony.com/' }, { '@type': 'ListItem', position: 2, name: 'Ігри', item: 'https://balabony.com/games' }] }]) }} />
      {children}
      {/* 20.12.2026: перелінковка внизу всіх сторінок ігор (погодив Назар) */}
      <GamesMoreLinks />
    </>
  )
}
