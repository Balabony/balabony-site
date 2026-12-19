import { dbQuery } from '@/lib/db'

/**
 * Запис однієї історії зі Storriss у Балабони — спільний для ручного імпорту
 * (/admin/import-archive) і щотижневого перенесення (cron storriss-sync).
 *
 * Логіку винесено сюди 19.12.2026 без змін: до того вона жила лише в роуті
 * import-archive, а щотижневе перенесення мусило б її скопіювати. Дві копії
 * перевірки дублів розійшлися б при першій же правці — як це вже було з
 * сімома списками жанрів (див. lib/genres.ts).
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
 */

export type StorrissItem = {
  source_id?: number | string
  source_url?: string | null
  title?: string
  author?: string
  pen_name?: string | null
  text?: string
  image_url?: string | null
  published_at?: string | null
  category?: string | null
  tags?: string | null
  is_pay?: string | null
  /** Назва газети, див. lib/storriss-newspaper.ts */
  newspaper?: string | null
}

export type ImportResult =
  | { kind: 'added'; slug: string }
  | { kind: 'duplicate'; reason?: string }
  | { kind: 'failed'; reason: string }

const TRANSLIT: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'h', ґ: 'g', д: 'd', е: 'e', є: 'ie', ж: 'zh', з: 'z',
  и: 'y', і: 'i', ї: 'i', й: 'i', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p',
  р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh',
  щ: 'shch', ь: '', ю: 'iu', я: 'ia', "'": '', '’': '',
}

export function slugify(s: string): string {
  const out = s.toLowerCase().split('').map(ch => TRANSLIT[ch] ?? ch).join('')
  return out.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80) || 'istoriia'
}

function slugFromUrl(url: string | null | undefined, title: string): string {
  if (url) {
    const tail = url.split('/').filter(Boolean).pop()
    if (tail && /^[a-z0-9-]+$/i.test(tail)) return tail.toLowerCase().slice(0, 80)
  }
  return slugify(title)
}

export async function importStorrissItem(it: StorrissItem): Promise<ImportResult> {
  const title = (it.title ?? '').trim()
  const text = (it.text ?? '').trim()
  const author = (it.author ?? '').trim()

  if (!title || !text || !author) return { kind: 'failed', reason: `без назви або тексту: ${title || it.source_id}` }

  const sourceId = String(it.source_id ?? '').trim()
  if (!sourceId) return { kind: 'failed', reason: `без source_id: ${title.slice(0, 40)}` }

  const mark = `storriss:${sourceId}`

  const dup = await dbQuery(
    `select id from content where split_part(writer_note, ' · ', 1) = $1 limit 1`,
    [mark],
  )
  if (dup.rowCount && dup.rowCount > 0) return { kind: 'duplicate' }

  // ДРУГА ПЕРЕВІРКА — ЗА АВТОРОМ І НАЗВОЮ (17.09.2026).
  //
  // Мітки storriss:<source_id> НЕ ДОСИТЬ. У липні 2026 той самий текст
  // зайшов двічі: одного разу з адреси-джерела (slugFromUrl бере хвіст
  // URL, а на Storriss слаг має номер статті — звідси `...698`, `...369`),
  // другого — з назви. На Storriss це були дві статті з різними id, тож
  // перша перевірка нічого не побачила. Результат — дев'ять пар дублікатів
  // у каталозі, кожна з двома проіндексованими адресами, що конкурували
  // між собою в пошуку. Знайшли випадково, через розбір жанрів.
  //
  // Порівнюємо нормалізовано: лапки, кома чи тире в заголовку робили
  // «Я бачу!» і «"Я бачу!"» різними рядками. Регулярний вираз той самий,
  // яким шукали дублі в базі.
  const NORM = `regexp_replace(lower($1), '[^а-щьюяєіїґa-z0-9]+', '', 'g')`
  const sameTitle = await dbQuery(
    `select id from content
      where lower(trim(author_name)) = lower(trim($2))
        and regexp_replace(lower(title), '[^а-щьюяєіїґa-z0-9]+', '', 'g') = ${NORM}
      limit 1`,
    [title, author],
  )
  if (sameTitle.rowCount && sameTitle.rowCount > 0) {
    return { kind: 'duplicate', reason: `вже є твір із такою назвою в цього автора: ${title.slice(0, 40)}` }
  }

  let slug = slugFromUrl(it.source_url, title)
  for (let i = 0; i < 12; i++) {
    const busy = await dbQuery(`select id from content where slug = $1 limit 1`, [slug])
    if (!busy.rowCount) break
    slug = `${slugFromUrl(it.source_url, title)}-${i + 2}`
  }

  const note = [
    mark,
    it.source_url ? `джерело: ${it.source_url}` : '',
    it.published_at ? `у газеті: ${String(it.published_at).slice(0, 10)}` : '',
    it.pen_name ? `псевдонім: ${it.pen_name}` : '',
    it.newspaper ? `газета: ${it.newspaper}` : '',
    it.tags ? `теги: ${it.tags}` : '',
  ].filter(Boolean).join(' · ')

  try {
    await dbQuery(
      `insert into content
         (type, status, audio_status, slug, title, text, author_name, category,
          cover_url, is_free, is_adult, is_premium, images, writer_note)
       values ('story', 'draft', 'pending', $1, $2, $3, $4, $5, $6, $7, false, false, '[]'::jsonb, $8)`,
      [slug, title, text, author, it.category ?? null, it.image_url ?? null, it.is_pay === 'free', note],
    )
    return { kind: 'added', slug }
  } catch (e) {
    return { kind: 'failed', reason: `${title.slice(0, 40)}: ${(e as Error).message.slice(0, 90)}` }
  }
}
