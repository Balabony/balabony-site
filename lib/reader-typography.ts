// Єдине джерело правди для оформлення лід-абзацу (зачину) в усіх читалках.
//
// Лід — це перший абзац нарації. Він трохи більший, золотий і напівжирний:
// журнальний прийом, за який чіпляється око на початку тексту.
//
// Рішення Богдана 16.09.2026: зробити лід ЗОЛОТИМ. Доти він був білий, і на
// живій сторінці «Тиші» не відрізнявся від решти — різниця в кеглі на 12%
// і вазі 500 на екрані не читалася.
// Записую заперечення, яке лишається чинним: золото на сайті означає
// керування (кнопки, меню, посилання, імена персонажів у репліках), тож
// золотий абзац може читатися як клікабельний. Якщо помітимо — вертаємось.
// У ДЕННІЙ темі золотий #EF9F27 дає контраст ~1,9:1 при нормі 4,5, тому там
// свій, темний відтінок — див. reader.css, правило для data-reader-theme='day'.
//
// Базовий кегль у читалках різний (історії 18px, «Тиша» 17px, серії 16px),
// тому правило задане ВІДНОСНО бази, а не абсолютним числом. Так стрибок
// виглядає однаково скрізь.
//
// На репліку («Панас: …») лід не ставимо: там уже є золоте імʼя, другий
// акцент поруч перевантажив би рядок. За це відповідає виклик у читалці.

/** На скільки пікселів лід більший за основний текст. */
export const LEAD_SIZE_BUMP = 2

/** Спільні властивості ліду, окрім розміру. */
export const LEAD_COLOR = '#EF9F27'
export const LEAD_WEIGHT = 500
export const LEAD_LINE_HEIGHT = 1.6
export const LEAD_MARGIN_BOTTOM = 20

/**
 * CSS-декларації ліду для читалок, що вставляють <style> у розмітку
 * (/episodes, /tysha).
 * @param baseFontSizePx базовий кегль основного тексту цієї читалки
 */
export function leadCssDeclarations(baseFontSizePx: number): string {
  return [
    `font-size:${baseFontSizePx + LEAD_SIZE_BUMP}px`,
    `line-height:${LEAD_LINE_HEIGHT}`,
    `color:${LEAD_COLOR}`,
    `font-weight:${LEAD_WEIGHT}`,
    `margin-bottom:${LEAD_MARGIN_BOTTOM}px`,
  ].join(';')
}

/**
 * Інлайн-стиль ліду для читалки, що збирає абзаци поштучно (/stories).
 * @param baseFontSizePx базовий кегль основного тексту цієї читалки
 */
export function leadInlineStyle(baseFontSizePx: number): string {
  return `margin:0 0 ${LEAD_MARGIN_BOTTOM}px 0;${[
    `font-size:${baseFontSizePx + LEAD_SIZE_BUMP}px`,
    `line-height:${LEAD_LINE_HEIGHT}`,
    `color:${LEAD_COLOR}`,
    `font-weight:${LEAD_WEIGHT}`,
  ].join(';')}`
}

/**
 * Максимальна довжина першого абзацу, який ще має сенс подавати лідом.
 * Понад це — зачин перестає бути зачином: збільшений і напівжирний текст
 * на пів екрана читається як помилка верстки, а не як акцент. Такий абзац
 * лишаємо звичайним. Поріг приблизно дорівнює пʼятьом рядкам на десктопі.
 */
export const LEAD_MAX_CHARS = 400

/** Чи годиться цей абзац на лід за довжиною. */
export function fitsLead(paragraph: string): boolean {
  return paragraph.trim().length <= LEAD_MAX_CHARS
}

/**
 * 19.12.2026, рішення Назара: зачин має бути в УСІХ творах. Якщо перший
 * абзац задовгий для ліду, лідом подаємо лише його перше речення.
 * Повертає [перше речення, решта абзацу] або null, якщо речення не
 * виділяється (немає крапки) чи й саме воно задовге.
 */
export function splitLeadSentence(paragraph: string): [string, string] | null {
  const m = paragraph.trim().match(/^([\s\S]{10,}?[.!?…]+[»"”)]*)\s+([\s\S]+)$/)
  if (!m) return null
  if (!fitsLead(m[1])) return null
  return [m[1], m[2]]
}
