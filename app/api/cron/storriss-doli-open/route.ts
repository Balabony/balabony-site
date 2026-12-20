import { NextRequest, NextResponse } from 'next/server'
import { checkEditAccess, openScheduledDoli, upcomingDoli } from '@/lib/storriss-scheduled-open'

/**
 * Щоденне відкриття запланованих історій «Долі» на Storriss (див. lib/storriss-scheduled-open.ts, з 20.12.2026).
 * Cron — щодня о 04:00 UTC (06:00 за Києвом взимку). Вручну з адмін-cookie:
 * ?dry=1 — показати, що відкрилося б сьогодні, нічого не змінюючи; ?queue=1 — черга прихованих на 40 днів (&days=N, до 200); ?check=1 — чи може бот відкрити форму редагування (без збереження).
 */

export const dynamic = 'force-dynamic'
export const maxDuration = 120

function authorized(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET
  if (secret && req.headers.get('authorization') === `Bearer ${secret}`) return true
  if (!secret && (req.headers.get('user-agent') ?? '').startsWith('vercel-cron/')) return true
  const pass = process.env.ADMIN_PASSWORD
  return Boolean(pass) && req.cookies.get('admin_session')?.value === pass
}

export async function GET(req: NextRequest) {
  if (!authorized(req)) return NextResponse.json({ error: 'forbidden' }, { status: 403 })
  try {
    if (req.nextUrl.searchParams.get('queue') === '1') {
      const days = Math.min(200, Math.max(1, Number(req.nextUrl.searchParams.get('days')) || 40))
      const { scanned, rows } = await upcomingDoli(days)
      return NextResponse.json({ ok: true, scanned, queue: rows.map((r) => ({ id: r.id, date: r.date, title: r.title })) })
    }
    if (req.nextUrl.searchParams.get('check') === '1') {
      return NextResponse.json({ ok: true, ...(await checkEditAccess()) })
    }
    const report = await openScheduledDoli({ dry: req.nextUrl.searchParams.get('dry') === '1' })
    console.log('[cron storriss-doli-open]', JSON.stringify(report))
    return NextResponse.json({ ok: report.failed.length === 0, ...report })
  } catch (err) {
    console.error('[cron storriss-doli-open]', (err as Error)?.message)
    return NextResponse.json({ ok: false, error: (err as Error)?.message }, { status: 500 })
  }
}
