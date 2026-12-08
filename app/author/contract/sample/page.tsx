import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { createSupabaseServerClient } from '@/lib/supabase-ssr'
import { CONTRACT_BLOCKS } from '@/lib/contract/template'
import { buildVars, DASH } from '@/lib/contract/vars'
import PrintButton from '@/app/components/PrintButton'
import ContractText from '@/app/components/ContractText'

export const metadata: Metadata = {
  title: 'Зразок авторського договору · Балабони',
  robots: { index: false, follow: false },
}

// ЗРАЗОК ДОГОВОРУ ДЛЯ КОЖНОГО АВТОРА ПІСЛЯ РЕЄСТРАЦІЇ, 08.12.2026.
//
// Було: договір існував лише після того, як автор вніс ПІБ, РНОКПП, дату
// народження й телефон і натиснув «Сформувати договір». Авторка написала:
// «ознайомитися з текстом договору до надання цих даних неможливо» — і
// відмовилась. Рішення засновника: відкрити договір усім одразу після
// реєстрації кабінету, без жодних даних.
//
// Текст — чинна редакція шаблону (CONTRACT_BLOCKS), на місці даних автора —
// прочерки, як і в режимі зразка на /author/contract/[id]. Нічого не
// зберігається й не створюється, тому підписати звідси неможливо.
export default async function ContractSamplePage() {
  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login?next=/author/contract/sample')

  const V = buildVars(
    { number: null, created_at: null, signed_at: null },
    {},
    user.email ?? null,
    0,
  )
  const blocks = CONTRACT_BLOCKS.map(b => ({
    k: b.k,
    t: b.t.replace(/\{\{(\w+)\}\}/g, (_, key: string) => V[key] ?? DASH),
  }))

  return (
    <main style={{ background: '#ffffff', color: '#16202e', minHeight: '60vh', padding: '28px 18px 64px' }}>
      <div style={{ maxWidth: 780, margin: '0 auto', fontFamily: "'Times New Roman', Georgia, serif" }}>

        <div className="no-print" style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 22 }}>
          <a href="/author/dashboard" style={{ fontSize: 14, color: '#2c3a52', textDecoration: 'none', border: '1px solid #ccd3de', borderRadius: 8, padding: '9px 16px', fontFamily: 'Arial, sans-serif' }}>
            ← Кабінет
          </a>
          <PrintButton />
        </div>

        <div className="no-print" style={{
          border: '1px solid #e8d9b5', background: '#fdf6e8', borderRadius: 10,
          padding: '14px 16px', marginBottom: 22, fontFamily: 'Arial, sans-serif',
        }}>
          <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 6 }}>
            Це зразок договору
          </div>
          <p style={{ fontSize: 14.5, lineHeight: 1.6, margin: '0 0 8px' }}>
            Умови тут остаточні — саме їх Ви й підписуватимете. На місці Ваших даних поки
            стоять прочерки. Щойно Ви заповните реквізити в кабінеті, вони підставляться в
            текст, і договір можна буде підписати.
          </p>
          <p style={{ fontSize: 14.5, lineHeight: 1.6, margin: '0 0 12px' }}>
            Читайте спокійно й без поспіху — заповнювати щось заздалегідь не треба.
          </p>
          <a
            href="/author/dashboard"
            style={{ fontSize: 14.5, fontWeight: 700, color: '#ffffff', background: '#14253B', textDecoration: 'none', borderRadius: 8, padding: '10px 18px', display: 'inline-block' }}
          >
            Заповнити реквізити
          </a>
        </div>

        <ContractText blocks={blocks} />

        <style>{`
          @media print {
            .no-print { display: none !important }
            .bb-root, nav, header, footer,
            [role="dialog"], [data-nosnippet] { display: none !important }
            body { background: #fff }
            @page { margin: 14mm 12mm }
          }
        `}</style>
      </div>
    </main>
  )
}
