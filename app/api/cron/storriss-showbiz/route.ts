import { NextRequest, NextResponse } from 'next/server'
import { runShowbiz, type Rubric } from '@/lib/storriss-showbiz'

/**
 * Новини шоу-бізнесу в «Факти» і «Люди» на Storriss (див. lib/storriss-showbiz.ts, з 20.12.2026).
 * Cron запускає п'ять разів на день, щоразу одна новина (не більше п'яти за київську добу).
 * Адміністратор може відкрити адресу вручну: ?dry=1 — лише показати тексти без публікації,
 * ?count=N — поставити кілька новин за раз (у межах денного ліміту), ?rubric=fakty|lyudi — рубрика.
 */

export const dynamic = 'force-dynamic'
export const maxDuration = 300

function authorized(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET
  if (secret && req.headers.get('authorization') === `Bearer ${secret}`) return true
  if (!secret && (req.headers.get('user-agent') ?? '').startsWith('vercel-cron/')) return true
  const pass = process.env.ADMIN_PASSWORD
  return Boolean(pass) && req.cookies.get('admin_session')?.value === pass
}

export async function GET(req: NextRequest) {
  if (!authorized(req)) return NextResponse.json({ error: 'forbidden' }, { status: 403 })
  const dry = req.nextUrl.searchParams.get('dry') === '1'
  const count = Number(req.nextUrl.searchParams.get('count') ?? '1') || 1
  const r = req.nextUrl.searchParams.get('rubric')
  const rubric: Rubric | undefined = r === 'fakty' || r === 'lyudi' ? r : undefined
  try {
    const report = await runShowbiz({ dry, count, rubric, budgetMs: 270_000 })
    console.log('[cron storriss-showbiz]', JSON.stringify({ ...report, preview: report.preview?.length }))
    return NextResponse.json({ ok: true, ...report })
  } catch (err) {
    console.error('[cron storriss-showbiz]', (err as Error)?.message)
    return NextResponse.json({ ok: false, error: (err as Error)?.message }, { status: 500 })
  }
}
