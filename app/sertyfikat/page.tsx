// 21.12.2026: перевірка номера цифрового сертифіката Балабонів (конкурс «Скоромовка Балабонів» 2026).
import type { Metadata } from 'next'
import { C, SERIF, SANS, Card, Label, H1, Lead, Crumbs } from '../pravopys/ui'
import { findSertyfikat, normNum } from '@/lib/sertyfikaty'

export const metadata: Metadata = {
  title: 'Перевірка сертифіката — Балабони',
  description: 'Перевірте номер цифрового сертифіката учасника або вчителя конкурсу «Скоромовка Балабонів» 2026.',
  alternates: { canonical: 'https://balabony.com/sertyfikat' },
  robots: { index: true, follow: true },
}

export default async function Page({ searchParams }: { searchParams: Promise<{ n?: string }> }) {
  const { n = '' } = await searchParams
  const asked = n.trim()
  const s = asked ? findSertyfikat(asked) : null
  return (
    <main style={{ background: C.NAVY, minHeight: '100vh', padding: '40px 16px 96px', fontFamily: SANS, color: C.TEXT, fontSize: 20, lineHeight: 1.65 }}>
      <div style={{ maxWidth: 760, margin: '0 auto' }}>
        <a href="/" style={{ fontFamily: SERIF, fontSize: 22, fontWeight: 700, color: C.GOLD, textDecoration: 'none' }}>Балабони</a>
        <Crumbs items={[{ name: 'Балабони', href: '/' }, { name: 'Перевірка сертифіката', href: '/sertyfikat' }]} />
        <div style={{ height: 18 }} />
        <Card>
          <Label>Цифрові сертифікати</Label>
          <H1>Перевірка сертифіката</H1>
          <Lead>Введіть номер з сертифіката, наприклад <b style={{ color: C.NAVY }}>СБ26-0001</b>, і переконайтеся, що його видали Балабони.</Lead>
          <form action="/sertyfikat" method="get" style={{ display: 'flex', gap: 10, flexWrap: 'wrap', margin: '6px 0 0' }}>
            <label htmlFor="n" style={{ position: 'absolute', left: -9999 }}>Номер сертифіката</label>
            <input id="n" name="n" defaultValue={asked} placeholder="СБ26-0001" autoComplete="off"
              style={{ flex: '1 1 220px', fontSize: 20, padding: '12px 14px', border: `2px solid ${C.BORDER}`, borderRadius: 12, fontFamily: SANS }} />
            <button type="submit" style={{ background: C.GOLD, color: C.NAVY, fontWeight: 800, fontSize: 18, border: 0, borderRadius: 999, padding: '12px 24px', cursor: 'pointer' }}>Перевірити</button>
          </form>
          {asked && s && (
            <div role="status" style={{ background: '#fff', border: `1px solid ${C.BORDER}`, borderLeft: `6px solid ${C.GOLD}`, borderRadius: 14, padding: '14px 18px', margin: '18px 0 0' }}>
              <div style={{ fontSize: 21, fontWeight: 800, color: C.NAVY }}>Сертифікат № {s.num} дійсний</div>
              <p style={{ margin: '6px 0 0' }}>
                {s.kind === 'uchasnyk' ? 'Учасник' : 'Вчитель, який підготував учасників'} конкурсу «Скоромовка Балабонів» 2026: <b style={{ color: C.NAVY }}>{s.name}</b>, {s.info}. Виданий {s.date}.
              </p>
            </div>
          )}
          {asked && !s && (
            <div role="status" style={{ background: '#fff', border: `1px solid ${C.BORDER}`, borderLeft: `6px solid ${C.MUTED}`, borderRadius: 14, padding: '14px 18px', margin: '18px 0 0' }}>
              <div style={{ fontSize: 21, fontWeight: 800, color: C.NAVY }}>Сертифікат № {normNum(asked)} не знайдено</div>
              <p style={{ margin: '6px 0 0' }}>Перевірте, чи правильно введено номер. Якщо помилки немає, напишіть нам: <a href="mailto:nazar@balabony.com" style={{ color: C.NAVY, fontWeight: 700 }}>nazar@balabony.com</a>.</p>
            </div>
          )}
        </Card>
        <Card>
          <h2 style={{ fontFamily: SERIF, fontSize: 26, color: C.NAVY, margin: '0 0 10px' }}>Читайте також</h2>
          <ul style={{ margin: 0, paddingLeft: 22 }}>
            <li><a href="/konkurs-skoromovok" style={{ color: C.NAVY, fontWeight: 700 }}>Переможці конкурсу «Скоромовка Балабонів» 2026</a></li>
            <li><a href="/skoromovky" style={{ color: C.NAVY, fontWeight: 700 }}>Скоромовки українською для дітей</a></li>
            <li><a href="/konkursy" style={{ color: C.NAVY, fontWeight: 700 }}>Усі конкурси Балабонів</a></li>
          </ul>
        </Card>
      </div>
    </main>
  )
}
