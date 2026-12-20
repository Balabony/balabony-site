// FILE: app/games/sudoku/layout.tsx
// Метадані винесено в layout, бо сама сторінка — клієнтський компонент
// ('use client'), а в такому не можна експортувати metadata.
// 20.12.2026: назву й опис переписано під пошукові запити (погодив Назар). Без цього
// файлу сторінка успадковувала заголовок і опис головної, і в Google
// вони дублювалися на десятках адрес.
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Судоку онлайн безкоштовно: легке, середнє, складне · Balabony',
  description:
    'У кожної головоломки один розвʼязок, таймера немає. Тренує логіку й зосередженість.',
  alternates: { canonical: 'https://balabony.com/games/sudoku' },
  openGraph: {
    title: 'Судоку онлайн безкоштовно: легке, середнє, складне · Balabony',
    description: 'У кожної головоломки один розвʼязок, таймера немає. Тренує логіку й зосередженість.',
    url: 'https://balabony.com/games/sudoku',
    siteName: 'Balabony',
    locale: 'uk_UA',
    type: 'website',
    images: [{ url: 'https://balabony.com/og-image-v6.jpg', width: 1200, height: 630 }],
  },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
