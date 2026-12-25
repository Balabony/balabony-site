// 21.12.2026: блок «Переможці конкурсу» вгорі сторінки /konkurs-skoromovok.
import { C, SERIF, Card, Label } from '../pravopys/ui'
import { WINNERS, HONORS, LIBRARY_PRIZE } from '@/lib/kids-contest'

export default function Results() {
  return (
    <Card id="peremozhtsi">
      <Label>Результати · 2026</Label>
      <h2 style={{ fontFamily: SERIF, fontSize: 30, color: C.NAVY, margin: '0 0 10px', lineHeight: 1.25 }}>Переможці конкурсу «Скоромовка Балабонів» 2026</h2>
      <p style={{ margin: '0 0 18px' }}>Дякуємо всім дітям, батькам і вчителям, які придумували скоромовки разом із нами! Журі з трьох редакторів Балабонів обрало найкращі роботи.</p>
      {WINNERS.map((w) => (
        <div key={w.group} style={{ background: '#fff', border: `1px solid ${C.BORDER}`, borderLeft: `6px solid ${C.GOLD}`, borderRadius: 14, padding: '14px 18px', margin: '0 0 14px' }}>
          <div style={{ fontSize: 14, fontWeight: 800, letterSpacing: '.05em', textTransform: 'uppercase', color: C.MUTED }}>{w.group}</div>
          <div style={{ fontSize: 21, fontWeight: 800, color: C.NAVY, margin: '2px 0 8px' }}>{w.name}, {w.age} років, {w.city}</div>
          {w.title && <div style={{ fontWeight: 700, color: C.NAVY }}>{w.title}</div>}
          <p style={{ margin: 0, whiteSpace: 'pre-line', fontFamily: SERIF, fontSize: 21 }}>{w.text}</p>
        </div>
      ))}
      <h3 style={{ fontSize: 21, color: C.NAVY, margin: '18px 0 6px' }}>Відзнаки журі</h3>
      <ul style={{ margin: 0, paddingLeft: 22 }}>
        {HONORS.map((h) => <li key={h.name + h.city} style={{ margin: '4px 0' }}><b style={{ color: C.NAVY }}>{h.name}, {h.age} років, {h.city}</b> — «{h.start}»</li>)}
      </ul>
      <p style={{ margin: '16px 0 0' }}><b style={{ color: C.NAVY }}>Набір книжок для шкільної бібліотеки</b> отримує {LIBRARY_PRIZE}.</p>
      <h3 style={{ fontSize: 21, color: C.NAVY, margin: '20px 0 6px' }}>Як журі обирало переможців</h3>
      <p style={{ margin: 0 }}>Журі оцінювало скоромовки за критеріями з положення конкурсу: оригінальність, звукова гра (чи справді скоромовка «заплітає язика»), грамотність, дотепність і зміст. За умовами конкурсу скоромовка має бути власною й ще ніде не опублікованою. Тому народні скоромовки та переклади журі не оцінювало. Ми також перевірили роботи на ознаки тексту, створеного штучним інтелектом. Частину скоромовок, найпевніше, написано з його допомогою, тож ці роботи журі теж не оцінювало. Усі учасники отримають цифрові сертифікати — дякуємо кожному за участь!</p>
      <p style={{ margin: '12px 0 0' }}>Переможці отримають книжку українського письменника і цифровий диплом, а їхні скоромовки ми озвучимо й опублікуємо в розділі <a href="/skoromovky" style={{ color: C.NAVY, fontWeight: 700 }}>«Скоромовки»</a>. Кожен переможець також отримає календар на 2027 рік. Усі учасники отримають цифровий сертифікат, а вчителі — сертифікат за підготовку учасників. Книжки надішлемо Укрпоштою.</p>
      <img src="/konkurs/Kalendar-2027-sichen-pryz.jpg" alt="Календар на 2027 рік, який отримає кожен переможець" width={1600} height={1131} loading="lazy" style={{ display: 'block', width: '100%', maxWidth: 520, height: 'auto', marginTop: 14, borderRadius: 12, border: `1px solid ${C.BORDER}` }} />
      <h3 style={{ fontSize: 21, color: C.NAVY, margin: '20px 0 6px' }}>Дякуємо за підтримку!</h3>
      <p style={{ margin: 0 }}><a href="https://icebergfund.com.ua" target="_blank" rel="noopener" style={{ color: C.NAVY, fontWeight: 700 }}>Благодійний фонд «Айсберг»</a> і видавництво «Каменяр» надали книжки для переможців конкурсу «Скоромовка Балабонів» та комплекти книжок для їхніх шкіл. Найбільший комплект отримає гімназія №8 з Жовтих Вод. Дякуємо, що допомагаєте дітям читати українською!</p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 14 }}>
        <img src="/konkurs/Knyhy-Aisberg-Kameniar-komplekt-1.jpg" alt="Комплект книжок від фонду «Айсберг» і видавництва «Каменяр»" width={1600} height={1286} loading="lazy" style={{ flex: '1 1 260px', minWidth: 0, width: '100%', height: 'auto', borderRadius: 12 }} />
        <img src="/konkurs/Knyhy-Aisberg-Kameniar-komplekt-2.jpg" alt="Книжки для переможців конкурсу скоромовок" width={1600} height={1104} loading="lazy" style={{ flex: '1 1 260px', minWidth: 0, width: '100%', height: 'auto', borderRadius: 12 }} />
      </div>
    </Card>
  )
}
