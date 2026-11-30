import { NextRequest, NextResponse } from 'next/server'
import { dbQuery } from '@/lib/db'
import { createSupabaseServerClient } from '@/lib/supabase-ssr'
import {
  ensureCommentsTables,
  moderateComment,
  MAX_COMMENT_CHARS,
  MIN_COMMENT_CHARS,
  HOURLY_LIMIT,
} from '@/lib/comments'

// Публічний список коментарів + створення (лише для зареєстрованих).
// Ідентифікатори читачів у відповідь НЕ потрапляють ніколи.

async function currentUserId(): Promise<string | null> {
  try {
    const supabase = await createSupabaseServerClient()
    const { data } = await supabase.auth.getUser()
    return data?.user?.id ?? null
  } catch {
    return null
  }
}

export async function GET(request: NextRequest) {
  const contentId = new URL(request.url).searchParams.get('contentId')
  if (!contentId) return NextResponse.json({ ok: false }, { status: 400 })
  try {
    await ensureCommentsTables()
    const uid = await currentUserId()
    const own = await dbQuery(`select author_id::text as author_id from content where id::text = $1 limit 1`, [contentId])
    const authorId = (own.rows[0] as { author_id: string | null } | undefined)?.author_id ?? null
    const r = await dbQuery(
      `select id, parent_id, is_author_reply, body, created_at
         from work_comments
        where content_id = $1 and status = 'visible'
        order by created_at asc
        limit 300`,
      [contentId],
    )
    return NextResponse.json({
      ok: true,
      comments: r.rows,
      canWrite: Boolean(uid),
      isAuthor: Boolean(uid && authorId && uid === authorId),
    })
  } catch {
    // Блок коментарів не головне на сторінці твору: якщо запит упав, його ховаємо.
    return NextResponse.json({ ok: false })
  }
}

export async function POST(request: NextRequest) {
  const uid = await currentUserId()
  if (!uid) {
    return NextResponse.json({ ok: false, error: 'Щоб написати коментар, увійдіть в акаунт' }, { status: 401 })
  }
  const body = (await request.json().catch(() => ({}))) as { contentId?: string; text?: string }
  const contentId = String(body.contentId ?? '').trim()
  const text = String(body.text ?? '').trim()
  if (!contentId) return NextResponse.json({ ok: false, error: 'Не вказано твір' }, { status: 400 })
  if (text.length < MIN_COMMENT_CHARS) return NextResponse.json({ ok: false, error: 'Коментар закороткий' }, { status: 400 })
  if (text.length > MAX_COMMENT_CHARS) {
    return NextResponse.json({ ok: false, error: `Коментар не може бути довшим за ${MAX_COMMENT_CHARS} символів` }, { status: 400 })
  }
  try {
    await ensureCommentsTables()
    const exists = await dbQuery(
      `select 1 from content where id::text = $1 and status in ('published','approved') limit 1`,
      [contentId],
    )
    if (!exists.rowCount) return NextResponse.json({ ok: false, error: 'Твір не знайдено' }, { status: 404 })

    const recent = await dbQuery(
      `select count(*)::int as n from work_comments
        where user_id = $1 and created_at > now() - interval '1 hour'`,
      [uid],
    )
    if (((recent.rows[0] as { n: number } | undefined)?.n ?? 0) >= HOURLY_LIMIT) {
      return NextResponse.json({ ok: false, error: 'Забагато коментарів за годину. Спробуйте пізніше' }, { status: 429 })
    }

    const verdict = await moderateComment(text)
    const status = verdict.ok ? 'visible' : 'held'
    await dbQuery(
      `insert into work_comments (content_id, user_id, body, status, reasons)
       values ($1, $2, $3, $4, $5::jsonb)`,
      [contentId, uid, text, status, JSON.stringify(verdict.reasons)],
    )
    return NextResponse.json({ ok: true, status })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Database error'
    return NextResponse.json({ ok: false, error: msg }, { status: 500 })
  }
}
