// FILE: app/games/slovo/layout.tsx
// 20.12.2026: гра «Слово» (українська гра в слова на зразок Wordle),
// перенесена зі storriss.com/game, правами на яку володіє Балабони.
// Метадані тут, бо сама сторінка — клієнтський компонент.
import type { Metadata } from 'next'

const TITLE = 'Гра «Слово» — вгадай слово українською, як Wordle · Balabony'
const DESC =
  'Гра в слова українською, як Wordle: вгадайте приховане слово з 5, 6 чи 7 літер. Прості слова, одна підказка, без реєстрації. Зручна й з екранним читачем.'

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: 'https://balabony.com/games/slovo' },
  openGraph: {
    title: TITLE,
    description: DESC,
    url: 'https://balabony.com/games/slovo',
    siteName: 'Balabony',
    locale: 'uk_UA',
    type: 'website',
    images: [{ url: 'https://balabony.com/og-image-v6.jpg', width: 1200, height: 630 }],
  },
}

const LD = [
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Головна', item: 'https://balabony.com/' },
      { '@type': 'ListItem', position: 2, name: 'Ігри для мозку', item: 'https://balabony.com/games' },
      { '@type': 'ListItem', position: 3, name: 'Гра «Слово»', item: 'https://balabony.com/games/slovo' },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': ['VideoGame', 'WebApplication'],
    name: 'Гра «Слово»',
    alternateName: ['Вгадай слово', 'Wordle українською'],
    url: 'https://balabony.com/games/slovo',
    inLanguage: 'uk',
    genre: 'Гра в слова',
    applicationCategory: 'GameApplication',
    operatingSystem: 'Будь-який браузер',
    isAccessibleForFree: true,
    accessibilityFeature: ['fullKeyboardControl', 'screenReaderSupport', 'colorIndependence'],
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'UAH' },
    publisher: { '@type': 'Organization', name: 'Balabony', url: 'https://balabony.com/' },
  },
]

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(LD) }} />
      {children}
    </>
  )
}
