// 21.12.2026: «Чорний лис» (№ 13, Анна Другова). 02.12 стару редакцію серії 4 зняли з публікації
// в чернетки, але її рядок лишився в contest_episodes. Звідти рахується «Прийнято N із 10»,
// звідти береться номер наступної серії (max(ord) + 1) і дата виходу (scheduleEntry ставить
// дату кожній прив'язаній чернетці за її ord). Тож дубль і далі займав місце в заявці,
// а серії 7 і 8 отримали номери 8 і 9.
//
// Тепер, коли автор видаляє чернетку, яка є конкурсною серією, рядок серії прибирається
// разом з нею, решта серій перенумеровується по порядку (1, 2, 3…), назви «… Серія N»
// і episode_number у творах вирівнюються, а дати виходу перераховуються за календарем.
import { dbQuery } from '@/lib/db'
import { scheduleEntry } from '@/lib/contest-schedule'

/**
 * Прибирає конкурсну серію, прив'язану до твору contentId, і перенумеровує решту серій заявки.
 * Повертає id заявки або null, якщо твір не є конкурсною серією.
 */
export async function removeContestEpisodeByContent(contentId: string): Promise<string | null> {
  const r = await dbQuery(
    `select id::text, entry_id::text from contest_episodes where content_id::text = $1 limit 1`,
    [contentId],
  )
  const row = r.rows[0] as { id: string; entry_id: string } | undefined
  if (!row) return null

  await dbQuery(`delete from episode_revisions where episode_id::text = $1`, [row.id]).catch(() => {})
  await dbQuery(`delete from contest_episodes where id::text = $1`, [row.id])
  await renumberEntry(row.entry_id)
  try { await scheduleEntry(row.entry_id) } catch (e) { console.error('[contest-episode-remove] schedule', (e as Error)?.message) }
  return row.entry_id
}

/** Номери серій заявки підряд: 1, 2, 3… Назви й episode_number творів — так само. */
export async function renumberEntry(entryId: string): Promise<void> {
  const eps = await dbQuery(
    `select id::text, ord, content_id::text as content_id
       from contest_episodes where entry_id::text = $1 order by ord`,
    [entryId],
  )
  const rows = eps.rows as { id: string; ord: number; content_id: string | null }[]
  if (rows.every((x, i) => x.ord === i + 1)) return

  // Два кроки: спершу зсуваємо всі номери далеко вгору, потім ставимо остаточні.
  // Інакше «5 → 4» може натрапити на ще не зсунутий рядок з номером 4.
  await dbQuery(`update contest_episodes set ord = ord + 1000 where entry_id::text = $1`, [entryId])
  for (let i = 0; i < rows.length; i++) {
    const ord = i + 1
    await dbQuery(`update contest_episodes set ord = $2 where id::text = $1`, [rows[i].id, ord])
    if (rows[i].content_id && rows[i].ord !== ord) {
      await dbQuery(
        `update content
            set episode_number = $2,
                title = regexp_replace(title, 'Серія\\s+\\d+\\s*$', 'Серія ' || $2::text),
                updated_at = now()
          where id::text = $1 and episode_number is not null`,
        [rows[i].content_id, ord],
      )
    }
  }
}
