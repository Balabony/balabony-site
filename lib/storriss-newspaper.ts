/**
 * Газета, з якої прийшла історія зі Storriss (19.12.2026, рішення Назара).
 *
 * На Storriss кожна історія лежить рівно в одній газетній рубриці. Назву
 * газети ми зберігаємо в writer_note окремим сегментом «газета: …», а на
 * сторінці твору показуємо біля автора: «Ім'я · газета «Життя»».
 *
 * Показуємо лише назви з цього списку: writer_note пишуть і редактори, тож
 * довільний текст звідти на сторінку не потрапляє.
 */
export const NEWSPAPERS = [
  'Життя',
  'Життя. Історії',
  'Життєві історії',
  'Найкращі жіночі історії',
] as const

export type Newspaper = (typeof NEWSPAPERS)[number]

/** Назва газети за назвою рубрики Storriss (порядок перевірок важливий). */
export function newspaperFromRubric(categories: string | null | undefined): Newspaper | null {
  const c = (categories ?? '').toUpperCase()
  if (/ЖИТТЄВІ ІСТОРІЇ\.\s*ГАЗЕТА\s*«ЖИТТЯ»/.test(c)) return 'Життя'
  if (/ГАЗЕТА\s*«ЖИТТЯ\.\s*ІСТОРІЇ»/.test(c)) return 'Життя. Історії'
  if (/ГАЗЕТА\s*«ЖИТТЄВІ ІСТОРІЇ»/.test(c)) return 'Життєві історії'
  if (/ГАЗЕТА\s*«НАЙКРАЩІ ЖІНОЧІ ІСТОРІЇ»/.test(c)) return 'Найкращі жіночі історії'
  return null
}

/** Назва газети з writer_note, лише якщо вона є в списку. */
export function newspaperFromNote(note: string | null | undefined): Newspaper | null {
  for (const part of (note ?? '').split(' · ')) {
    const m = part.match(/^газета: (.+)$/)
    if (m) {
      const name = m[1].trim()
      return (NEWSPAPERS as readonly string[]).includes(name) ? (name as Newspaper) : null
    }
  }
  return null
}
