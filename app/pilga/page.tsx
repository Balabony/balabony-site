import { redirect } from 'next/navigation'

/** 23.12.2026: пільговий тариф 1 ₴ знято. Адреса веде на тарифи. */
export default function PilgaPage() {
  redirect('/peredplata')
}
