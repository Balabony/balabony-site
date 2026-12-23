import { ImageResponse } from 'next/og'
import { NextRequest } from 'next/server'
import sharp from 'sharp'
import { dbQuery } from '@/lib/db'
import { getSiteStats } from '@/lib/home-data'
import { CardView, CARD_W, CARD_H, fit, cardTitle, COVER_W, COVER_H } from '@/lib/tg-card-layout'

/**
 * Картка-картинка для анонсу історії в Telegram-каналі: /api/tg-card?slug=…
 * 15.12.2026: розкладка винесена в lib/tg-card-layout.tsx; картка 1080×1350 з квадратною обкладинкою цілком.
 *
 * Telegram не дозволяє міняти колір повідомлення, тому «фірмовий» вигляд (золото на темному,
 * бежева сторінка, книжковий шрифт) живе в самій картинці, а клікабельне (читати, сайт, конкурси,
 * соцмережі) — у кнопках під постом (див. /api/cron/telegram-channel).
 *
 * Три кольори: темно-коричневий, золотий, бежевий. Цифри платформи беремо живими з getSiteStats,
 * не вписуємо вручну. Показуємо лише опубліковані твори без позначки is_adult.
 */

export const dynamic = 'force-dynamic'
export const maxDuration = 30

const FONT_URL = 'https://cdn.jsdelivr.net/fontsource/fonts/lora@latest/cyrillic-400-normal.woff'
const FONT_BOLD_URL = 'https://cdn.jsdelivr.net/fontsource/fonts/lora@latest/cyrillic-600-normal.woff'

function plural(n: number, one: string, few: string, many: string): string {
  const m100 = n % 100
  const m10 = n % 10
  if (m100 >= 11 && m100 <= 14) return many
  if (m10 === 1) return one
  if (m10 >= 2 && m10 <= 4) return few
  return many
}

const SITE = 'https://balabony.com'
// 19.12.2026: спільні обкладинки серій — для епізодів без власної обкладинки.
const SERIES_COVER: Record<string, string> = {
  episode: '/cover-balabony.png',
  balabony: '/cover-balabony.png',
  tysha: '/tysha-oblozhka-20260910-d.webp',
}

// 19.12.2026: обкладинки на сайті записані коротко (/covers/…), тому відносну адресу доповнюємо доменом.
// Картинку будь-якого формату (jpg, png, webp) переводимо в jpeg 1080 px: next/og не читає webp.
async function coverDataUri(url: string | null): Promise<string | null> {
  if (!url) return null
  const abs = url.startsWith('/') && !url.startsWith('//') ? `${SITE}${url}` : url
  if (!/^https:\/\//.test(abs)) return null
  try {
    const r = await fetch(abs)
    if (!r.ok) return null
    const src = await sharp(Buffer.from(await r.arrayBuffer())).rotate().toBuffer()
    // 23.12.2026: картинка цілком, без обрізання; боки заповнюємо нею ж, розмитою.
    const back = await sharp(src).resize(COVER_W, COVER_H, { fit: 'cover' }).blur(24).modulate({ brightness: 0.75 }).toBuffer()
    const front = await sharp(src).resize(COVER_W, COVER_H, { fit: 'inside' }).png().toBuffer()
    const buf = await sharp(back).composite([{ input: front, gravity: 'centre' }]).jpeg({ quality: 88 }).toBuffer()
    return `data:image/jpeg;base64,${buf.toString('base64')}`
  } catch {
    return null
  }
}

export async function GET(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get('slug') ?? ''
  if (!slug) return new Response('no slug', { status: 400 })

  const q = await dbQuery(
    `select title, author_name, cover_url, type::text as type, published_version, text, corrected_text, humanized_text, null::text as author_photo
       from content
      where slug = $1 and status = 'published' and coalesce(is_adult, false) = false`,
    [slug],
  )
  const w = q.rows[0] as
    | { title: string; author_name: string | null; cover_url: string | null; type: string; published_version: string | null; text: string | null; corrected_text: string | null; humanized_text: string | null; author_photo: string | null }
    | undefined
  if (!w) return new Response('not found', { status: 404 })
  // Фото автора, якщо в твору нема обкладинки (для епізодів серій спершу йде спільна обкладинка серії). Окремий запит у try: якщо він упаде, картка все одно буде.
  if (!w.cover_url) {
    try {
      const ph = await dbQuery(
        `select p.avatar_url from author_profiles p join content c on p.user_id = c.author_id where c.slug = $1 limit 1`,
        [slug],
      )
      w.author_photo = (ph.rows[0] as { avatar_url: string | null } | undefined)?.avatar_url ?? null
    } catch {}
  }

  const v = w.published_version ?? 'original'
  const body =
    (v === 'humanized' || v === 'corrected_humanized') && w.humanized_text
      ? w.humanized_text
      : v === 'corrected' && w.corrected_text
        ? w.corrected_text
        : w.text
  const words = (body ?? '').trim().split(/\s+/).filter(Boolean).length
  const minutes = Math.max(1, Math.round(words / 180))
  const shownTitle = cardTitle(w.title)
  const { titleSize, hook } = fit(shownTitle, body, w.author_name)

  const [cover, stats, f400, f600] = await Promise.all([
    coverDataUri(w.cover_url)
      .then((c) => c ?? coverDataUri(SERIES_COVER[w.type] ?? null))
      .then((c) => c ?? coverDataUri(w.author_photo)),
    getSiteStats().catch(() => null),
    fetch(FONT_URL).then((r) => r.arrayBuffer()),
    fetch(FONT_BOLD_URL).then((r) => r.arrayBuffer()),
  ])

  const facts =
    stats && stats.works > 0
      ? `${stats.works} ${plural(stats.works, 'історія', 'історії', 'історій')} · ${stats.authors} ${plural(stats.authors, 'автор', 'автори', 'авторів')}`
      : 'Читайте безкоштовно'

  return new ImageResponse(
    CardView({ title: shownTitle, author: w.author_name, cover, minutes, facts, titleSize, hook }),
    {
      width: CARD_W,
      height: CARD_H,
      fonts: [
        { name: 'Lora', data: f400, weight: 400, style: 'normal' },
        { name: 'Lora', data: f600, weight: 600, style: 'normal' },
      ],
      headers: { 'Cache-Control': 'public, max-age=3600' },
    },
  )
}
