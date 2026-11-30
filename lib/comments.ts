import Anthropic from '@anthropic-ai/sdk'
import { dbQuery } from '@/lib/db'

// =============================================================================
// КОМЕНТАРІ ПІД ТВОРАМИ (рішення Богдана 30.11.2026, після листа авторки
// Т. Тарасенко: читачка написала під «Новою помадою», а авторка не мала як
// подякувати).
//
// Правила:
//  1. Пишуть лише зареєстровані читачі (увійшли через акаунт). Гості читають.
//  2. Коментарі видно всім відвідувачам. Імені, пошти чи будь-яких даних
//     читача не показуємо ніколи: біля тексту лише дата. Відповідь автора
//     підписано «Автор».
//  3. ШІ перевіряє коментар ДО показу. 'ok' — показується одразу;
//     'block' — статус 'held', у відкритий доступ не потрапляє, лежить у
//     /admin/komentari для рішення. Якщо ШІ недоступний — теж 'held'.
//  4. Кнопка «Поскаржитись»: від трьох різних скарг коментар сам ховається
//     ('held') до рішення редакції.
//  5. Відповісти може лише автор твору, один рівень: коментар → відповідь.
//  6. Ліміт: не більше 5 коментарів на годину від одного читача.
// =============================================================================

const MODEL = 'claude-haiku-4-5-20251001'
export const MAX_COMMENT_CHARS = 1500
export const MIN_COMMENT_CHARS = 2
export const HOURLY_LIMIT = 5
export const REPORTS_TO_HIDE = 3

export type CommentStatus = 'visible' | 'held' | 'removed'
export type CommentVerdict = { ok: boolean; reasons: string[]; error?: string }

let ready = false
export async function ensureCommentsTables(): Promise<void> {
  if (ready) return
  await dbQuery(`create table if not exists work_comments (
    id bigserial primary key,
    content_id text not null,
    user_id uuid not null,
    parent_id bigint references work_comments(id) on delete cascade,
    is_author_reply boolean not null default false,
    body text not null,
    status text not null default 'visible',
    reasons jsonb not null default '[]',
    created_at timestamptz not null default now()
  )`)
  await dbQuery(`create index if not exists work_comments_content_idx
    on work_comments (content_id, created_at desc)`)
  await dbQuery(`create index if not exists work_comments_user_idx
    on work_comments (user_id, created_at desc)`)
  await dbQuery(`create table if not exists work_comment_reports (
    comment_id bigint not null references work_comments(id) on delete cascade,
    reporter_id text not null,
    created_at timestamptz not null default now(),
    primary key (comment_id, reporter_id)
  )`)
  ready = true
}

function prompt(body: string): string {
  return `Ти — модератор коментарів на українській літературній платформі «Балабони». Її читають і діти, і дорослі. Коментар побачать усі відвідувачі та автор твору. Обери: чи можна показувати його одразу.

ok = false (НЕ показувати без перевірки редактором), якщо є хоч щось із цього:
- образи, приниження, цькування автора чи іншого читача, погрози;
- мат і вульгарна лайка;
- ненависть до груп людей, пропаганда держави-агресора, виправдання війни проти України;
- сексуальний зміст; будь-що сексуальне щодо неповнолітніх;
- реклама, спам, посилання, номери телефонів, адреси пошти, запрошення в месенджери;
- особисті дані (чужі чи власні), прохання про контакти;
- заклики до самоушкодження чи самогубства, їх схвалення.

ok = true — усе інше: подяка, емоції, критика змісту твору без образ, особиста історія читача, співчуття, суперечка по суті ввічливо. Гострий, але чесний відгук про твір — це ok. Сумні й важкі теми (війна, втрата) самі по собі не порушення.

reasons — 1–2 короткі причини українською, лише якщо ok = false.

Коментар:
---
${body.slice(0, MAX_COMMENT_CHARS)}
---`
}

export async function moderateComment(body: string): Promise<CommentVerdict> {
  const key = process.env.ANTHROPIC_API_KEY
  if (!key) return { ok: false, reasons: ['ШІ-перевірка недоступна'], error: 'no key' }
  try {
    const client = new Anthropic({ apiKey: key })
    const message = await client.messages.create({
      model: MODEL,
      max_tokens: 300,
      tools: [{
        name: 'comment_moderation',
        description: 'Вердикт модерації коментаря',
        input_schema: {
          type: 'object',
          properties: {
            ok: { type: 'boolean' },
            reasons: { type: 'array', items: { type: 'string' } },
          },
          required: ['ok', 'reasons'],
        },
      }],
      tool_choice: { type: 'tool', name: 'comment_moderation' },
      messages: [{ role: 'user', content: prompt(body) }],
    })
    const tool = message.content.find((c) => c.type === 'tool_use')
    const input = (tool && tool.type === 'tool_use' ? tool.input : {}) as { ok?: unknown; reasons?: unknown }
    // Обережно: показуємо лише коли ШІ прямо сказав ok === true.
    const ok = input.ok === true
    const reasons = (Array.isArray(input.reasons) ? input.reasons : [])
      .filter((r): r is string => typeof r === 'string')
      .slice(0, 2)
    return { ok, reasons }
  } catch (e) {
    return { ok: false, reasons: ['ШІ-перевірка не відповіла'], error: (e as Error)?.message }
  }
}
