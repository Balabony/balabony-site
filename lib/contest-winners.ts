/**
 * ПЕРЕМОЖЦІ КОНКУРСІВ — єдине джерело для /konkursy і сторінок авторів.
 *
 * authorSlug ставимо ЛИШЕ тим, хто має профіль на Balabony (перевірено в
 * author_profiles). Решта показується без посилання й без знака на сторінці
 * автора, бо сторінки в них немає. Коли переможець зареєструється — досить
 * дописати сюди slug, і знак з'явиться сам.
 *
 * «Зірковий старт-2025»: підсумки оголошено 18.09.2026. На платформі на цю
 * дату лише Тетяна Біденко; Aurelius Odel і Шевченко в базі не знайдені.
 */

export type Place = 1 | 2 | 3

export type Award = {
  contest: string
  place: Place
  name: string
  /** Назва твору — для блоку переможців на /konkursy. */
  work?: string
  /** Куди веде знак на сторінці автора; без нього — /konkursy#pidsumky. */
  href?: string
  /** Справжнє ім'я, якщо автор виступав під псевдонімом. */
  realName?: string
  authorSlug?: string
}

export const AWARDS: Award[] = [
  { contest: 'Зірковий старт-2025', place: 1, name: 'Тетяна Біденко', authorSlug: 'tetiana-bidenko' },
  // 18.09.2026: авторка попросила не показувати справжнє ім'я — лише псевдонім
  // (право з правил конкурсів: «Автор може попросити не називати справжнє ім'я»).
  { contest: 'Зірковий старт-2025', place: 2, name: 'Aurelius Odel' },
  { contest: 'Зірковий старт-2025', place: 3, name: 'Сергій Шевченко' },
  // «П'ять вечорів»: оголошено 12.12.2026, таблиця в PyatVechorivResults.
  { contest: 'П’ять вечорів', place: 1, name: 'Aurelius Odel', authorSlug: 'aurelius-odel', work: '«П’ять пальців долі»', href: '/konkursy/pyat-vechoriv#pv-pidsumky' },
  { contest: 'П’ять вечорів', place: 2, name: 'Олена Гаражина', authorSlug: 'harazhyna-olena', work: '«Війна. Люди та звіри»', href: '/konkursy/pyat-vechoriv#pv-pidsumky' },
]

export const PLACE_LABEL: Record<Place, string> = { 1: 'І місце', 2: 'ІІ місце', 3: 'ІІІ місце' }

export function awardsForAuthor(slug: string): Award[] {
  return AWARDS.filter(a => a.authorSlug === slug)
}
