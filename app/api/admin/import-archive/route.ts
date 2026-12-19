import { NextRequest, NextResponse } from 'next/server'
import { importStorrissItem, type StorrissItem } from '@/lib/storriss-import'

/**
 * Імпорт архіву Сторріса в Балабони.
 *
 * Кожна історія лягає чернеткою з іменем автора в author_name; author_id
 * лишається порожнім, доки автор не зареєструється — тоді прив’язуємо окремо.
 *
 * Повторний запуск нічого не дублює: у writer_note першим сегментом
 * записано мітку storriss:<id>, і рядки з такою міткою пропускаються.
 *
 * Мітка звіряється ТОЧНО (split_part по ' · '), а не через like '%…%':
 * пошук за шаблоном збігався з будь-яким довшим числом — storriss:12
 * ловило storriss:120, storriss:125, і нові історії мовчки зникали.
 *
 * Лічильники роздільні: added — вставлено, duplicates — уже були,
 * failed — не вдалося. Інакше «пропущено» змішує дублі з помилками
 * і виглядає так, ніби імпорт нічого не зробив.
 */

function isAdmin(req: NextRequest): boolean {
  const pass = process.env.ADMIN_PASSWORD
  if (!pass) return false
  return req.cookies.get('admin_session')?.value === pass
}

export async function POST(req: NextRequest) {
  if (!isAdmin(req)) return NextResponse.json({ ok: false, error: 'Немає доступу' }, { status: 401 })

  let items: StorrissItem[]
  try {
    const body = (await req.json()) as { items?: StorrissItem[] }
    items = Array.isArray(body.items) ? body.items : []
  } catch {
    return NextResponse.json({ ok: false, error: 'Невірний запит' }, { status: 400 })
  }
  if (items.length === 0) return NextResponse.json({ ok: false, error: 'Порожня партія' }, { status: 400 })
  if (items.length > 30) return NextResponse.json({ ok: false, error: 'Не більше 30 за раз' }, { status: 400 })

  let added = 0
  let duplicates = 0
  let failed = 0
  const problems: string[] = []

  for (const it of items) {
    const res = await importStorrissItem(it)
    if (res.kind === 'added') added++
    else if (res.kind === 'duplicate') {
      duplicates++
      if (res.reason) problems.push(res.reason)
    } else {
      failed++
      problems.push(res.reason)
    }
  }

  return NextResponse.json({
    ok: true,
    added,
    duplicates,
    failed,
    skipped: duplicates + failed,
    problems: problems.slice(0, 10),
  })
}
