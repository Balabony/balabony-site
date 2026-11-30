import { NextRequest, NextResponse } from 'next/server'
import { dbQuery } from '@/lib/db'
import { ensureCommentsTables } from '@/lib/comments'

// Для редакції: затримані й оскаржені коментарі. Шлях під /api/admin, тож
// proxy.ts уже вимагає адмінську сесію.
export async function GET() {
  try {
    await ensureCommentsTables()
    const r = await dbQuery(
      `select w.id, w.body, w.status, w.reasons, w.created_at, w.is_author_reply,
              c.title, c.slug,
              (select count(*)::int from work_comment_reports x where x.comment_id = w.id) as reports
         from work_comments w
         left join content c on c.id::text = w.content_id
        where w.status = 'held'
        order by w.created_at desc
        limit 200`,
    )
    return NextResponse.json({ ok: true, comments: r.rows })
  } catch (err: unknown) {
    return NextResponse.json({ ok: false, error: err instanceof Error ? err.message : 'Database error' }, { status: 500 })
  }
}

// Рішення: show — показати, remove — прибрати назавжди.
export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => ({}))) as { id?: number | string; action?: string }
  const id = Number(body.id)
  if (!Number.isInteger(id) || (body.action !== 'show' && body.action !== 'remove')) {
    return NextResponse.json({ ok: false }, { status: 400 })
  }
  try {
    await ensureCommentsTables()
    await dbQuery(`update work_comments set status = $2 where id = $1`, [id, body.action === 'show' ? 'visible' : 'removed'])
    if (body.action === 'show') {
      // Редактор схвалив: зняті скарги, щоб коментар не сховався знову.
      await dbQuery(`delete from work_comment_reports where comment_id = $1`, [id])
    }
    return NextResponse.json({ ok: true })
  } catch (err: unknown) {
    return NextResponse.json({ ok: false, error: err instanceof Error ? err.message : 'Database error' }, { status: 500 })
  }
}
