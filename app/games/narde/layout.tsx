// FILE: app/games/narde/layout.tsx
// Метадані винесено в layout, бо сама сторінка — клієнтський компонент
// ('use client'), а в такому не можна експортувати metadata.
// 20.12.2026: назву й опис переписано під пошукові запити (погодив Назар). Без цього
// файлу сторінка успадковувала заголовок і опис головної, і в Google
// вони дублювалися на десятках адрес.
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Довгі нарди онлайн проти компʼютера — безкоштовно · Balabony',
  description:
    'Три рівні, українською, без реєстрації. Проведіть 15 шашок додому й винесіть їх першими.',
  alternates: { canonical: 'https://balabony.com/games/narde' },
  openGraph: {
    title: 'Довгі нарди онлайн проти компʼютера — безкоштовно · Balabony',
    description: 'Три рівні, українською, без реєстрації. Проведіть 15 шашок додому й винесіть їх першими.',
    url: 'https://balabony.com/games/narde',
    siteName: 'Balabony',
    locale: 'uk_UA',
    type: 'website',
    images: [{ url: 'https://balabony.com/og-image-v6.jpg', width: 1200, height: 630 }],
  },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
