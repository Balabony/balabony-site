import { NextRequest, NextResponse } from 'next/server'
import { dbQuery } from '@/lib/db'
import { createSupabaseServerClient } from '@/lib/supabase-ssr'
import { ensureCommentsTables, REPORTS_TO_HIDE } from '@/lib/comments'

// «Поскаржитись» на коментар. Лише зареєстровані: гість міг би очищати cookie
// і накручувати скарги, щоб ховати чужі коментарі. Одна скарга від однієї
// людини на коментар; від REPORTS_TO_HIDE різних скарг коментар ховається
// до рішення редакції.
export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => ({}))) as { commentId?: number | string }
  const id = Number(body.commentId)
  if (!Number.isInteger(id) || id <= 0) return NextResponse.json({ ok: false }, { status: 400 })
  try {
    const supabase = await createSupabaseServerClient()
    const { data } = await supabase.auth.getUser()
    const reporter = data?.user?.id
    if (!reporter) return NextResponse.json({ ok: false, error: 'Щоб поскаржитись, увійдіть в акаунт' }, { status: 401 })
    await ensureCommentsTables()
    await dbQuery(
      `insert into work_comment_reports (comment_id, reporter_id) values ($1, $2) on conflict do nothing`,
      [id, reporter],
    )
    const c = await dbQuery(`select count(*)::int as n from work_comment_reports where comment_id = $1`, [id])
    const n = (c.rows[0] as { n: number } | undefined)?.n ?? 0
    if (n >= REPORTS_TO_HIDE) {
      await dbQuery(`update work_comments set status = 'held' where id = $1 and status = 'visible'`, [id])
    }
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 })
  }
}
