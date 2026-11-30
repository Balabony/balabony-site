import { NextRequest, NextResponse } from 'next/server'
import { dbQuery } from '@/lib/db'
import { createSupabaseServerClient } from '@/lib/supabase-ssr'
import { ensureCommentsTables, moderateComment, MAX_COMMENT_CHARS, MIN_COMMENT_CHARS } from '@/lib/comments'

// Відповідь автора на коментар під власним твором. Один рівень: відповідь на
// відповідь не робимо. Автор перевіряється за content.author_id.
export async function POST(request: NextRequest) {
  let uid: string | null = null
  try {
    const supabase = await createSupabaseServerClient()
    const { data } = await supabase.auth.getUser()
    uid = data?.user?.id ?? null
  } catch {
    uid = null
  }
  if (!uid) return NextResponse.json({ ok: false, error: 'Увійдіть в акаунт автора' }, { status: 401 })

  const body = (await request.json().catch(() => ({}))) as { commentId?: number | string; text?: string }
  const parentId = Number(body.commentId)
  const text = String(body.text ?? '').trim()
  if (!Number.isInteger(parentId) || parentId <= 0) return NextResponse.json({ ok: false }, { status: 400 })
  if (text.length < MIN_COMMENT_CHARS || text.length > MAX_COMMENT_CHARS) {
    return NextResponse.json({ ok: false, error: 'Відповідь має бути від 2 до 1500 символів' }, { status: 400 })
  }
  try {
    await ensureCommentsTables()
    const p = await dbQuery(
      `select w.content_id, w.parent_id, c.author_id::text as author_id
         from work_comments w
         join content c on c.id::text = w.content_id
        where w.id = $1 and w.status = 'visible'`,
      [parentId],
    )
    const row = p.rows[0] as { content_id: string; parent_id: number | null; author_id: string | null } | undefined
    if (!row) return NextResponse.json({ ok: false, error: 'Коментар не знайдено' }, { status: 404 })
    if (row.author_id !== uid) return NextResponse.json({ ok: false, error: 'Відповідати може лише автор твору' }, { status: 403 })
    if (row.parent_id) return NextResponse.json({ ok: false, error: 'Відповісти можна лише на коментар читача' }, { status: 400 })

    // Автор теж проходить перевірку: відповідь бачать усі читачі.
    const verdict = await moderateComment(text)
    const status = verdict.ok ? 'visible' : 'held'
    await dbQuery(
      `insert into work_comments (content_id, user_id, parent_id, is_author_reply, body, status, reasons)
       values ($1, $2, $3, true, $4, $5, $6::jsonb)`,
      [row.content_id, uid, parentId, text, status, JSON.stringify(verdict.reasons)],
    )
    return NextResponse.json({ ok: true, status })
  } catch (err: unknown) {
    return NextResponse.json({ ok: false, error: err instanceof Error ? err.message : 'Database error' }, { status: 500 })
  }
}
