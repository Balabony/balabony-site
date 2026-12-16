/**
 * Місце зупинки аудіо в браузері слухача.
 *
 * Працює для всіх, навіть без входу в обліковий запис: позиція лежить у
 * localStorage під ключем історії (slug). Один ключ спільний для плеєра в
 * картці на /holosy і плеєра на сторінці історії, тож людина продовжує з того
 * ж місця, звідки б не почала. Для тих, хто ввійшов, плеєр сторінки історії
 * додатково пише в базу (listening_progress); цей модуль її не замінює.
 */

const PREFIX = 'bly_listen:'
// Не пропонуємо продовжити з перших секунд і з самого кінця.
export const MIN_RESUME_SEC = 15
export const END_MARGIN_SEC = 15

export type ListenMemory = { pos: number; dur: number }

export function readListenMemory(slug: string | null | undefined): ListenMemory | null {
  if (!slug || typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(PREFIX + slug)
    if (!raw) return null
    const o = JSON.parse(raw) as { p?: number; d?: number }
    const pos = Number(o.p) || 0
    const dur = Number(o.d) || 0
    if (pos <= MIN_RESUME_SEC) return null
    if (dur && pos >= dur - END_MARGIN_SEC) return null
    return { pos, dur }
  } catch {
    return null
  }
}

export function writeListenMemory(slug: string | null | undefined, pos: number, dur: number): void {
  if (!slug || typeof window === 'undefined') return
  try {
    if (!pos || pos <= MIN_RESUME_SEC || (dur && pos >= dur - END_MARGIN_SEC)) {
      // Дослухане до кінця або ще на початку: пам'ятати нема що.
      window.localStorage.removeItem(PREFIX + slug)
      return
    }
    window.localStorage.setItem(PREFIX + slug, JSON.stringify({ p: Math.round(pos), d: Math.round(dur || 0), t: Date.now() }))
  } catch {
    // приватний режим або повне сховище: мовчки пропускаємо
  }
}
