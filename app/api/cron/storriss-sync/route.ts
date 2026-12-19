import { NextRequest, NextResponse } from 'next/server'
import { syncStorriss } from '@/lib/storriss-sync'

/**
 * Щотижневе перенесення нових історій із газет зі Storriss у Балабони
 * (див. lib/storriss-sync.ts, з 19.12.2026). Запускається cron-ом щопонеділка;
 * адміністратор може запустити вручну, відкривши цю адресу в адмінці.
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
  try {
    const report = await syncStorriss(240_000)
    console.log('[cron storriss-sync]', JSON.stringify({ ...report, added: report.added.length }))
    return NextResponse.json({ ok: true, ...report })
  } catch (err) {
    console.error('[cron storriss-sync]', (err as Error)?.message)
    return NextResponse.json({ ok: false, error: (err as Error)?.message }, { status: 500 })
  }
}
