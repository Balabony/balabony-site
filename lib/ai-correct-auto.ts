import { dbQuery } from '@/lib/db'
import { runCorrection, applyAll, textHash, type Change } from '@/lib/ai-correct'

/**
 * 15.11.2026 (Богдан): «ШІ робить сам, я лише погоджую правки».
 *
 * Щогодини готуємо ШІ-правки наперед — для тих самих творів, що й у
 * перевірці грамотності (графік публікацій + твори, які автори опублікували
 * самі за 14 днів). Редактор відкриває твір і одразу бачить «ШІ пропонує N
 * правок» — без кнопки й очікування. Текст автора НЕ змінюємо: правки лише
 * пропонуються, застосовує їх редактор.
 *
 * 16.12.2026 (Богдан): «редактори не встигають — редагуй усі нові історії автоматично».
 * Тепер правки, які пройшли перевірку безпеки, ШІ застосовує сам: пише їх у
 * corrected_text і ставить published_version = 'corrected'. Оригінал автора (text)
 * не змінюється ніколи, редактор може повернути оригінал або поправити вичитану
 * версію. Чого НЕ чіпаємо: твори, де вже є вичитка редактора (corrected_text не
 * наш), версії humanized, озвучені твори (аудіо вже записане з іншого тексту).
 *
 * Пропозиція прив'язана до відбитка тексту (text_hash): якщо текст змінили,
 * стару пропозицію не показуємо, і наступного запуску готуємо нову.
 */

const PER_RUN = 8

let ready = false
export async function ensureCorrectionTable() {
  if (ready) return
  await dbQuery(`create table if not exists ai_corrections (
    content_id text primary key,
    text_hash text not null,
    changes jsonb not null default '[]'::jsonb,
    created_at timestamptz not null default now()
  )`)
  // Слід автоматичного застосування: що саме ми записали в corrected_text.
  await dbQuery(`alter table ai_corrections add column if not exists auto_applied_at timestamptz`)
  await dbQuery(`alter table ai_corrections add column if not exists auto_applied_count int`)
  await dbQuery(`alter table ai_corrections add column if not exists auto_corrected_hash text`)
  ready = true
}

export async function getCorrection(contentId: string): Promise<{ text_hash: string; changes: Change[]; created_at: string } | null> {
  await ensureCorrectionTable()
  const r = await dbQuery(`select text_hash, changes, created_at from ai_corrections where content_id = $1`, [contentId])
  return (r.rows[0] as { text_hash: string; changes: Change[]; created_at: string } | undefined) ?? null
}


const digits = (t: string) => (t.match(/\d+/g) ?? []).join(',')

/**
 * Які правки ШІ можна застосовувати без редактора. Відсіюємо підозріле: порожні чи
 * надто розрослі заміни, зміну чисел і дат, нескінченну «правку» самої себе.
 */
export function safeChanges(changes: Change[], text: string): Change[] {
  return changes.filter((c) => {
    if (!c || !c.original || typeof c.corrected !== 'string') return false
    const o = c.original, n = c.corrected
    if (!n.trim() || o === n) return false
    if (!text.includes(o)) return false
    if (n.length > o.length * 1.6 + 20) return false
    if (n.length < o.length * 0.5 - 10) return false
    if (digits(o) !== digits(n)) return false
    return true
  })
}

/**
 * Записує вичитану версію, якщо твір ще ніхто не вичитував. Повертає кількість
 * застосованих правок (0, якщо нічого не записано).
 */
async function applyAuto(row: {
  id: string; text: string; corrected_text: string | null; published_version: string | null
  audio_url: string | null; audio_status: string | null
}, changes: Change[]): Promise<number> {
  const v = row.published_version ?? 'original'
  if (v !== 'original' && v !== 'corrected') return 0
  if (row.audio_url || row.audio_status === 'ready' || row.audio_status === 'processing') return 0
  // Вичитка вважається чужою (редакторською), якщо corrected_text не збігається з тим, що записали ми.
  if (row.corrected_text && row.corrected_text.trim()) {
    const mine = await dbQuery(`select 1 from ai_corrections where content_id = $1 and auto_corrected_hash = $2`, [row.id, textHash(row.corrected_text)])
    if (!mine.rows.length) return 0
  }
  const safe = safeChanges(changes, row.text)
  if (!safe.length) return 0
  const corrected = applyAll(row.text, safe)
  if (corrected === row.text) return 0
  await dbQuery(`update content set corrected_text = $2, published_version = 'corrected' where id::text = $1`, [row.id, corrected])
  await dbQuery(
    `update ai_corrections set auto_applied_at = now(), auto_applied_count = $2, auto_corrected_hash = $3 where content_id = $1`,
    [row.id, safe.length, textHash(corrected)],
  )
  return safe.length
}

export async function autoCorrections(budgetMs = 240_000): Promise<string[]> {
  const started = Date.now()
  await ensureCorrectionTable()
  const r = await dbQuery(
    `select c.id::text as id, c.title, c.genre, c.text, c.corrected_text, c.published_version::text as published_version, c.audio_url, c.audio_status::text as audio_status
       from content c
      where (c.status::text in ('scheduled', 'approved', 'review')
             or (c.status::text = 'published' and coalesce(c.published_at, c.created_at) > now() - interval '14 days'))
        and coalesce(c.text, '') <> ''
      order by c.publish_at asc nulls last
      limit 400`,
  )
  const done: string[] = []
  for (const row of r.rows as { id: string; title: string; genre: string | null; text: string; corrected_text: string | null; published_version: string | null; audio_url: string | null; audio_status: string | null }[]) {
    if (done.length >= PER_RUN || Date.now() - started > budgetMs - 90_000) break
    const hash = textHash(row.text)
    const prev = await dbQuery(`select 1 from ai_corrections where content_id = $1 and text_hash = $2`, [row.id, hash])
    if (prev.rows.length) continue
    if (row.text.split(/\s+/).filter(Boolean).length < 50) continue
    try {
      const res = await runCorrection(row.text, row.genre ?? undefined)
      await dbQuery(
        `insert into ai_corrections (content_id, text_hash, changes) values ($1, $2, $3)
         on conflict (content_id) do update set text_hash = excluded.text_hash, changes = excluded.changes, created_at = now()`,
        [row.id, hash, JSON.stringify(res.changes)],
      )
      const applied = await applyAuto(row, res.changes)
      done.push(`«${row.title}»: правок ${res.changes.length}${applied ? `, застосовано ${applied}` : ''}`)
    } catch (err) {
      console.error('[ai-correct-auto]', row.id, (err as Error)?.message)
    }
  }
  return done
}
