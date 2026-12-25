// 25.12.2026: «Скоромовки, які придумали діти» — роботи учасників конкурсу. Публікуємо лише ім'я, вік і місто дитини.
import type { Metadata } from 'next'
import { C, Card, H1, Lead, Crumbs } from '../../pravopys/ui'
import { Page, H2 } from '../parts'
import { dbQuery } from '@/lib/db'
import { KIDS_CONTEST, AGE_GROUPS } from '@/lib/kids-contest'
import { HIDDEN, fixText, fixCity } from './fixes'

export const revalidate = 86400

const TITLE = 'Скоромовки, які придумали діти | Балабони'
const DESC = 'Скоромовки українською від учасників конкурсу «Скоромовка Балабонів» 2026 року: 1–4, 5–7, 8–11 клас і родинні.'
const URL_ = 'https://balabony.com/skoromovky/dytiachi'

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: URL_ },
  openGraph: { images: ['https://balabony.com/og-image-v6.jpg'], title: TITLE, description: DESC, url: URL_, type: 'website' },
}

type Row = { id: string; child_name: string; child_age: number; age_group: string; city: string; title: string | null; body: string }

const NAMES: Record<string, string> = { '1-4': '1–4 клас', '5-7': '5–7 клас', '8-11': '8–11 клас', rodynna: 'Родинні скоромовки' }

export default async function Dytiachi() {
  const r = await dbQuery(
    `select id::text, child_name, child_age, age_group, city, title, body
       from kids_contest_entries where contest = $1 order by id`,
    [KIDS_CONTEST.id],
  )
  const rows = (r.rows as Row[]).filter((x) => !HIDDEN.has(Number(x.id)))
  const groups = AGE_GROUPS.map((g) => ({ id: g.id, items: rows.filter((x) => x.age_group === g.id) })).filter((g) => g.items.length)
  const link = { color: C.NAVY, fontWeight: 800 } as const

  return (
    <Page>
      <Crumbs items={[{ name: 'Балабони', href: '/' }, { name: 'Скоромовки', href: '/skoromovky' }, { name: 'Придумали діти', href: '/skoromovky/dytiachi' }]} />
      <div style={{ height: 18 }} />
      <Card>
        <H1>Скоромовки, які придумали діти</H1>
        <Lead>Ці скоромовки написали учасники конкурсу «Скоромовка Балабонів» 2026 року. Прочитайте повільно, а тоді тричі поспіль якомога швидше.</Lead>
        <p style={{ margin: 0 }}>
          {groups.map((g, i) => (
            <span key={g.id}>{i > 0 && ' · '}<a href={`#klas-${g.id}`} style={link}>{NAMES[g.id]}</a></span>
          ))}
        </p>
      </Card>

      {groups.map((g) => (
        <Card key={g.id} id={`klas-${g.id}`}>
          <H2>{NAMES[g.id]}</H2>
          {g.items.map((x) => (
            <div key={x.id} style={{ margin: '0 0 22px' }}>
              {x.title && <h3 style={{ fontSize: 20, color: C.NAVY, margin: '0 0 4px' }}>{x.title}</h3>}
              <p style={{ margin: '0 0 4px', whiteSpace: 'pre-line' }}>{fixText(Number(x.id), x.body)}</p>
              <p style={{ margin: 0, fontSize: 15, opacity: 0.75 }}>{x.child_name}, {x.child_age} р., {fixCity(x.city)}</p>
            </div>
          ))}
        </Card>
      ))}

      <Card>
        <p style={{ margin: 0 }}>
          <a href="/skoromovky" style={link}>Усі скоромовки</a> · <a href={KIDS_CONTEST.path} style={link}>Конкурс «Скоромовка Балабонів»</a> · <a href="/fairytales" style={link}>Казки</a>
        </p>
      </Card>
    </Page>
  )
}
