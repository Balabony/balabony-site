/**
 * Розмітка з Word у художньому тексті.
 *
 * Автори пишуть у Word і вставляють у форму разом із HTML. Читалка вміє
 * розгортати таку розмітку на льоту, але база далі засмічується: 138 із 479
 * творів уже лежать як HTML. Тому чистимо на ВХОДІ — у момент, коли текст
 * надходить від автора або зберігається редактором.
 *
 * Ціна рішення свідома: жирний і курсив із Word зникають. У художньому тексті
 * це майже завжди випадковий слід форматування, а не задум автора. Абзаци
 * сайт малює сам, чужі скрипти й стилі у творі не потрібні.
 *
 * Цей модуль — єдине джерело правди. Читалка імпортує звідси ж, щоб правила
 * не розʼїхались між входом і показом.
 */

const HTML_RE = /<\/?(?:p|br|div|strong|em|b|i|span|h[1-6]|ul|ol|li|blockquote|a)\b[^>]*>/i

export function looksLikeHtml(raw: string): boolean {
  return HTML_RE.test(raw)
}

export function decodeEntities(str: string): string {
  return str
    // Пробільні сутності з Word: у художньому тексті вони не несуть змісту,
    // тому зводимо їх до звичайного пробілу, а мʼякий перенос прибираємо.
    .replace(/&nbsp;/gi,   ' ')
    .replace(/&ensp;/gi,   ' ')
    .replace(/&emsp;/gi,   ' ')
    .replace(/&thinsp;/gi, ' ')
    .replace(/&shy;/gi,    '')
    .replace(/&zwnj;/gi,   '')
    .replace(/&zwj;/gi,    '')
    .replace(/&laquo;/gi, '«')
    .replace(/&raquo;/gi, '»')
    .replace(/&lsquo;/gi, '\u2018')
    .replace(/&rsquo;/gi, '\u2019')
    .replace(/&ldquo;/gi, '\u201C')
    .replace(/&rdquo;/gi, '\u201D')
    .replace(/&sbquo;/gi, '\u201A')
    .replace(/&bdquo;/gi, '\u201E')
    .replace(/&ndash;/gi, '–')
    .replace(/&mdash;/gi, '—')
    .replace(/&hellip;/gi, '…')
    .replace(/&middot;/gi, '·')
    .replace(/&quot;/gi,  '"')
    .replace(/&apos;/gi,  "'")
    .replace(/&#39;/g,    "'")
    .replace(/&lt;/gi,    '<')
    .replace(/&gt;/gi,    '>')
    // Числові сутності (&#8194; &#x2003;) — Word сипле і такими.
    // Виносимо в один прохід, інакше довелося б перелічувати їх поіменно.
    .replace(/&#(\d+);/g, (_, code) => safeFromCode(parseInt(code, 10)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => safeFromCode(parseInt(code, 16)))
    // &amp; — ОСТАННІМ, інакше «&amp;lt;» перетвориться на справжній тег
    .replace(/&amp;/gi,   '&')
}

/**
 * Числовий код → символ. Невидимі пробіли зводимо до звичайного, щоб у тексті
 * не лишалось «порожніх» знаків, які виглядають як пробіл, але ним не є.
 */
function safeFromCode(code: number): string {
  if (!Number.isFinite(code) || code < 9) return ''
  // U+2000…U+200A — типографські пробіли, U+00A0 — нерозривний, U+202F — вузький
  if (code === 0xa0 || code === 0x202f || (code >= 0x2000 && code <= 0x200a)) return ' '
  // U+200B…U+200D, U+00AD, U+FEFF — невидимі службові
  if (code === 0xad || code === 0xfeff || (code >= 0x200b && code <= 0x200d)) return ''
  try { return String.fromCodePoint(code) } catch { return '' }
}

export function htmlToPlain(raw: string): string {
  return decodeEntities(
    raw
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<style[\s\S]*?<\/style>/gi, '')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(?:p|div|li|h[1-6]|blockquote|tr)>/gi, '\n\n')
      .replace(/<[^>]+>/g, ''),
  )
    .replace(/\r/g, '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

/**
 * Головна функція для точок входу: якщо текст схожий на HTML — розгортає,
 * якщо ні — повертає як є, лише нормалізує переноси. Безпечна для звичайного
 * тексту: нічого не зіпсує, якщо розмітки немає.
 */
export function toPlainText(raw: string): string {
  if (!raw) return raw
  if (looksLikeHtml(raw)) return htmlToPlain(raw)
  // Тегів немає — але сутності бувають і в чистому тексті («–&ensp;Та ну його»),
  // тож декодуємо завжди, а не лише коли розпізнали розмітку.
  return decodeEntities(raw)
    .replace(/\r/g, '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
}

/**
 * Анонс для картки або meta description.
 *
 * Окрема функція, бо тут легко наступити на ту саму міну двічі: читалка вміє
 * розгортати HTML старих творів на льоту, а список — ні, тому в анонс лізли
 * сирі «<p>», «<strong>» і вордівське «class="MsoNormal"». Спершу знімаємо
 * розмітку, і аж тоді ріжемо — інакше обрізка може розсікти тег навпіл.
 */
/**
 * Багато творів у базі починаються з власної назви («Осіння насолода Ранкову
 * каву знову…»). У зачині на картці, де назва вже стоїть заголовком, це дубль,
 * тож назву з початку тексту прибираємо (регістр, пунктуація й лапки не важливі).
 */
export function stripLeadingTitle(text: string, title: string | null | undefined): string {
  if (!title) return text
  const letters = (t: string) => t.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')
  const want = letters(title)
  if (!want) return text
  let got = ''
  for (let i = 0; i < text.length && i < title.length + 30; i++) {
    if (/[\p{L}\p{N}]/u.test(text[i])) got += text[i].toLowerCase()
    if (got.length === want.length) {
      return got === want ? text.slice(i + 1).replace(/^[\s.…!?:;,—–"«»“”-]+/, '') : text
    }
  }
  return text
}

export function toExcerpt(raw: string | null | undefined, maxLength: number, title?: string | null): string {
  if (!raw) return ''
  const text = stripLeadingTitle(toPlainText(raw).replace(/\s+/g, ' ').trim(), title)
  // Зачин, що вміщається і закінчується розділовим знаком, лишаємо як є.
  if (text.length <= maxLength && /[.!?…»”"')]$/.test(text)) return text
  const part = text.slice(0, maxLength)
  // Охайна обрізка: спершу по кінцю останнього речення, якщо воно не надто коротке…
  const re = /[.!?…]["»”’)]*(?=\s)/g
  let end = -1
  let m: RegExpExecArray | null
  while ((m = re.exec(part))) end = m.index + m[0].length
  if (end >= part.length * 0.6) return closeQuotes(part.slice(0, end).trim())
  // …інакше по останньому цілому слову, з трьома крапками (слово не рвемо).
  const sp = part.lastIndexOf(' ')
  // Не лишаємо наприкінці короткі службові слова («над», «що», «і», «у»…).
  const base = (sp > 0 ? part.slice(0, sp) : part)
    .replace(/(?:[\s,;:–—-]+[\p{L}’']{1,3})+$/u, '')
    .replace(/[\s,;:–—-]+$/, '')
  return closeQuotes(base + '…')
}

// Якщо обрізка лишила відкриту лапку «, закриваємо її, щоб зачин не виглядав обірваним.
function closeQuotes(t: string): string {
  const open = (t.match(/«/g) ?? []).length
  const close = (t.match(/»/g) ?? []).length
  return open > close ? t + '»' : t
}
