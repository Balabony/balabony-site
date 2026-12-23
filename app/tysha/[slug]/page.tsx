import { notFound } from 'next/navigation'
import { ALL_FREE } from '@/lib/open-access'
import { readingMinutes, countWords } from '@/lib/readingTime'
import { cookies } from 'next/headers'
import { getSupabaseAdmin } from '@/lib/supabase-server'
import { readerIdForRender } from '@/lib/reader-id'
import type { Metadata } from 'next'
import Link from 'next/link'
import ReadTracker from '@/app/components/ReadTracker'
import StoryReadTracker from '@/app/components/StoryReadTracker'
import ReadingPosition from '@/app/components/ReadingPosition'
import ReadingProgressBar from '@/app/components/ReadingProgressBar'
import BackToTop from '@/app/components/BackToTop'
import ReaderKeyboardNav from '@/app/components/ReaderKeyboardNav'
import EpisodeNav from '@/app/components/EpisodeNav'
import Breadcrumbs from '@/app/components/Breadcrumbs'
import TyshaProgressTracker from '@/app/components/TyshaProgressTracker'
import TyshaAgeGate from '@/app/components/TyshaAgeGate'
import { leadCssDeclarations, fitsLead, splitLeadSentence } from '@/lib/reader-typography'
import { toExcerpt, toPlainText } from '@/lib/plain-text'
import ReaderSettings from '@/app/components/ReaderSettings'
import EpisodeJsonLd from '@/app/components/EpisodeJsonLd'
import ReviewButton from '@/app/components/ReviewButton'
import CommentsSection from '@/app/components/CommentsSection'
import FollowSeriesButton from '@/app/components/FollowSeriesButton'
import BookmarkButton from '@/app/components/BookmarkButton'
import ReaderActions from '@/app/components/ReaderActions'
import ShareButtons from '@/app/components/ShareButtons'
import StoryEmailCapture from '@/app/components/StoryEmailCapture'

const GOLD = '#ef9f27'
const AMBER = '#FFB347'
const NAVY_DEEP = '#0a1628'
const FONT = "'Montserrat', Arial, sans-serif"
// Базовий кегль тексту серії «Тиші» (сериф Georgia).
const BODY_FONT_SIZE = 17

function escHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

// Рендер тексту як у Балабонів: сцени (порожній рядок) → абзаци з відступом,
// Справжня мітка персонажа: усі слова з великої літери (плюс приставка «о.»
// для священника), максимум 3 слова. Так нарація з двокрапкою («У школі
// згодом сказали:») НЕ фарбується золотим як ім'я.
function isSpeakerLabel(label: string): boolean {
  const t = label.trim()
  if (!t) return false
  return /^(?:о\.)?[А-ЯІЇЄҐ][а-яіїєґ'ʼ’\-.]*(?:\s+[А-ЯІЇЄҐ][а-яіїєґ'ʼ’\-.]*){0,2}$/.test(t)
}

// репліки «Імʼя:» — імʼя золотим. Розділювачі * * * прибираються.
function formatTyshaText(raw: string): string {
  const cleaned = raw.replace(/^[ \t]*\*[ \t]*\*[ \t]*\*[ \t]*$/gm, '') // прибрати * * *
  const scenes = cleaned.split(/\n{2,}/)
  // Задовгий перший абзац лідом не подаємо — див. LEAD_MAX_CHARS.
  //
  // ВАЖЛИВО, виправлено 16.09.2026. Раніше тут стояв .find(): якщо серія
  // починалася з репліки, лід «перестрибував» на наступний абзац нарації —
  // і читач бачив золотий виділений шматок ПОСЕРЕД тексту, без жодної
  // причини (так було на tysha-s1e02, що починається реплікою тітки Люби).
  // Лід — це ЗАЧИН, тобто саме перший абзац. Якщо перший абзац серії
  // виявився реплікою, ліду в цій серії немає зовсім: у репліки вже є
  // золоте ім'я, другий акцент поруч зайвий.
  const firstParagraph = (scenes[0] ?? '')
    .split(/\n/)
    .map(x => x.trim())
    .filter(x => x.length > 0)[0]
  const firstIsSpeaker = (() => {
    if (!firstParagraph) return false
    const m = firstParagraph.match(/^([^:]{1,40}):\s/)
    return Boolean(m && isSpeakerLabel(m[1]))
  })()
  const firstNarrative = firstIsSpeaker ? undefined : firstParagraph
  const leadAllowed = firstNarrative !== undefined && fitsLead(firstNarrative)
  // Задовгий перший абзац — лідом стає лише його перше речення (19.12.2026).
  const leadSplit = firstNarrative !== undefined && !leadAllowed ? splitLeadSentence(firstNarrative) : null
  const rendered = scenes.map((scene, sceneIdx) => {
    const paragraphs = scene.split(/\n/).filter((p) => p.trim().length > 0)
    if (paragraphs.length === 0) return ''
    const inner = paragraphs.map((p) => {
      const trimmed = p.trim()
      const m = trimmed.match(/^([^:]{1,40}):\s/)
      if (m && isSpeakerLabel(m[1])) {
        const speaker = m[1]
        const rest = trimmed.slice(m[0].length)
        return `<p class="speaker"><strong class="speaker-name" style="color:${GOLD};font-weight:700">${escHtml(speaker)}:</strong> ${escHtml(rest)}</p>`
      }
      // Лід позначаємо класом, а не селектором :first-child: клас читає ще й
      // app/reader.css, і без нього задовгий абзац усе одно ставав би лідом.
      const isLead = leadAllowed && sceneIdx === 0 && trimmed === firstNarrative
      if (leadSplit && sceneIdx === 0 && trimmed === firstNarrative) {
        return `<p class="narrative"><span class="lead">${escHtml(leadSplit[0])}</span> ${escHtml(leadSplit[1])}</p>`
      }
      return `<p class="narrative${isLead ? ' lead' : ''}">${escHtml(trimmed)}</p>`
    }).join('')
    return `<div class="scene${sceneIdx === 0 ? ' scene-first' : ''}">${inner}</div>`
  }).join('')
  // Лід: перший абзац нарації більший і світліший. Розмір задано в px, бо
  // .scene p тут уже має свій 17px — відносна одиниця рахувалась би від
  // батька, не від цього значення.
  const styles = `<style>.scene{margin-top:28px}.scene-first{margin-top:0}.scene p{margin:0 0 16px 0;font-size:${BODY_FONT_SIZE}px;line-height:1.75;font-family:'Georgia',serif}.scene p:last-child{margin-bottom:0}${leadAllowed ? `.scene p.lead{${leadCssDeclarations(BODY_FONT_SIZE)}}` : ''}${leadSplit ? `.scene span.lead{${leadCssDeclarations(BODY_FONT_SIZE)}}` : ''}</style>`
  return styles + rendered
}

// Скільки перших серій «Тиші» безкоштовні (далі — підписка).
const FREE_EPISODES = 2

// Тізер для замкненої серії: перші сцени до ~4 абзаців. Решта тексту
// серверно НЕ потрапляє в браузер (на відміну від клієнтського приховування).
function buildTeaser(raw: string, minParagraphs = 4): string {
  // 01.11.2026: було «перші СЦЕНИ до ~4 абзаців». Сцена без порожнього рядка
  // між абзацами бралася цілком, і в серіях, записаних однією сценою, «тізером»
  // ставав увесь текст. Перевірка без входу: /tysha/tysha-s1e47 віддавала всю
  // платну серію в HTML — сховану лише висотою блоку, але видиму ботам, ШІ й
  // режиму читання браузера. Тепер беремо окремі абзаци й не більше ~900 знаків.
  const cleaned = raw.replace(/^[ \t]*\*[ \t]*\*[ \t]*\*[ \t]*$/gm, '')
  const paras = cleaned.split(/\n+/).map((s) => s.trim()).filter((s) => s.length > 0)
  const out: string[] = []
  let chars = 0
  for (const p of paras) {
    out.push(p)
    chars += p.length
    if (out.length >= minParagraphs || chars >= 900) break
  }
  return out.join('\n')
}

interface TyshaRow {
  id: string
  slug: string
  title: string
  description: string | null
  season_number: number | null
  episode_number: number | null
  is_premium: boolean | null
  text: string
  corrected_text: string | null
  humanized_text: string | null
  published_version: string | null
  cover_url: string | null
  status: string
  publish_at: string | null
  hook: string | null
  next_teaser: string | null
  audio_url: string | null
  audio_status: string | null
}

// Серія видима, якщо published АБО scheduled із publish_at, що вже настав.
// Адмін бачить будь-яку (включно з draft).
async function getEpisode(slug: string, isAdmin: boolean): Promise<TyshaRow | null> {
  const supabase = getSupabaseAdmin()
  const q = supabase
    .from('content')
    .select('id, slug, title, description, season_number, episode_number, is_premium, text, corrected_text, humanized_text, published_version, cover_url, status, publish_at, hook, next_teaser, audio_url, audio_status')
    .eq('type', 'tysha')
    .eq('slug', slug)

  const { data, error } = await q.single()
  if (error || !data) return null
  const row = data as TyshaRow

  if (isAdmin) return row
  if (row.status === 'published') return row
  if (row.status === 'scheduled' && row.publish_at && new Date(row.publish_at) <= new Date()) return row
  return null
}

async function getNextEpisode(episode: number | null, isAdmin: boolean): Promise<{ slug: string; title: string } | null> {
  if (episode == null) return null
  const supabase = getSupabaseAdmin()
  const nowIso = new Date().toISOString()
  let q = supabase
    .from('content')
    .select('slug, title, status, publish_at')
    .eq('type', 'tysha')
    .gt('episode_number', episode)
    .order('episode_number', { ascending: true })
    .limit(1)
  if (!isAdmin) q = q.or(`status.eq.published,and(status.eq.scheduled,publish_at.lte.${nowIso})`)
  const { data } = await q
  if (!data || data.length === 0) return null
  return { slug: data[0].slug as string, title: data[0].title as string }
}

// Recap ПОПЕРЕДНЬОЇ серії — для блоку «Що було раніше».
// На 1-й серії повертає null (нема попередньої) → блок ховається.
/** Попередня серія: slug для посилання назад і переказ, якщо він є.
    Раніше поверталися тільки слова переказу, тож ланцюг «Тиші» вів лише
    вперед — ні читачеві, ні пошуковому роботу не було чим повернутися. */
async function getPrevTysha(
  episode: number | null,
  isAdmin: boolean,
): Promise<{ slug: string; title: string; recap: string | null } | null> {
  if (episode == null) return null
  const supabase = getSupabaseAdmin()
  const nowIso = new Date().toISOString()
  let q = supabase
    .from('content')
    .select('slug, title, recap, status, publish_at')
    .eq('type', 'tysha')
    .lt('episode_number', episode)
    .order('episode_number', { ascending: false })
    .limit(1)
  if (!isAdmin) q = q.or(`status.eq.published,and(status.eq.scheduled,publish_at.lte.${nowIso})`)
  const { data } = await q
  if (!data || data.length === 0) return null
  const row = data[0] as { slug: string; title: string; recap: string | null }
  if (!row.slug) return null
  const recap = row.recap?.trim()
  return { slug: row.slug, title: row.title, recap: recap ? recap : null }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const ep = await getEpisode(slug, false)
  if (!ep) return { title: 'Серію не знайдено' }
  const desc = toExcerpt(ep.hook ?? ep.description ?? ep.text, 160)
  return {
    title: `${ep.title} · ТИША · Балабони`,
    description: desc,
    alternates: { canonical: `/tysha/${slug}` },
    openGraph: { images: [ep.cover_url ? (ep.cover_url.startsWith('/') ? `https://balabony.com${ep.cover_url}` : ep.cover_url) : 'https://balabony.com/tysha-oblozhka-20260910-d.webp'], type: 'article', siteName: 'Balabony™', locale: 'uk_UA', title: `${ep.title} · ТИША`, description: desc },
  }
}

export default async function TyshaEpisodePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const cookieStore = await cookies()
  const isAdmin = cookieStore.get('admin_session')?.value === process.env.ADMIN_PASSWORD

  const ep = await getEpisode(slug, isAdmin)
  if (!ep) notFound()

  const next = await getNextEpisode(ep.episode_number, isAdmin)
  const body = toPlainText((ep.corrected_text?.trim() ? ep.corrected_text : ep.text) ?? '')

  // ── Пейвол «Тиші».
  // 12.08.2026: раніше тут стояло `locked = !isAdmin && epNum > FREE_EPISODES` —
  // сторінка звірялась ЛИШЕ з номером серії й не дивилась у підписку взагалі.
  // Через це читач, який оплатив пакет, бачив той самий замок, що й гість:
  // гроші взяті, доступу немає. Тепер правило те саме, що в «Балабонах»
  // (app/episodes/[slug]/page.tsx): перші FREE_EPISODES серій — промо для всіх,
  // далі відкриває будь-яка активна підписка, а бонусні серії (is_premium) —
  // лише річний тариф або чинний пільговий статус.
  // Вибору серій (user_free_picks) у «Тиші» немає навмисне: серіал 18+,
  // безкоштовна «вітрина» тут обмежена промо-серіями.
  const epNum = ep.episode_number ?? 0
  const readerId = await readerIdForRender()
  const db = getSupabaseAdmin()

  const { data: subRow } = readerId
    ? await db
        .from('app_subscriptions')
        .select('id, plan')
        .eq('user_id', readerId)
        .eq('status', 'active')
        .gt('expires_at', new Date().toISOString())
        .limit(1)
        .maybeSingle()
    : { data: null }
  const hasSub = Boolean(subRow)

  const { data: benefitRow } = readerId
    ? await db
        .from('benefit_status')
        .select('valid_until')
        .eq('user_id', readerId)
        .maybeSingle()
    : { data: null }
  const hasBenefit = Boolean(
    benefitRow &&
      (!benefitRow.valid_until ||
        new Date(benefitRow.valid_until).getTime() >= Date.now())
  )
  const hasPremiumAccess = subRow?.plan === 'yearly' || hasBenefit

  const isPromoEpisode = epNum <= FREE_EPISODES
  const isUnlocked =
    ALL_FREE ||
    isAdmin ||
    isPromoEpisode ||
    (ep.is_premium ? hasPremiumAccess : hasSub)
  const locked = !isUnlocked
  const visibleBody = locked ? buildTeaser(body) : body
  const prev = await getPrevTysha(ep.episode_number, isAdmin)

  return (
    <div
      className="reader-root"
      style={{
        minHeight: '100dvh', background: NAVY_DEEP, color: '#f5f0e8', fontFamily: FONT,
        // Базові величини саме цієї читалки: кегль 17 і сериф Georgia.
        // Діють, поки читач сам не обрав інший шрифт.
        ['--r-base' as string]: `${BODY_FONT_SIZE}px`,
        ['--r-base-ff' as string]: "'Georgia', serif",
      } as React.CSSProperties}
    >
      <EpisodeJsonLd
        title={ep.title}
        path={`/tysha/${ep.slug}`}
        seriesName="Тиша"
        seriesPath="/tysha"
        position={ep.episode_number}
        coverUrl={ep.cover_url}
        datePublished={ep.publish_at}
        isFree={!locked}
        paidSelector=".reader-body"
      />
      <TyshaAgeGate />
      <ReadTracker slug={ep.slug} />
      <TyshaProgressTracker storyId={ep.id} storyTitle={ep.title} locked={locked} />

      {/* Шапка-банер */}
      <div className="reader-col" style={{ maxWidth: 720, margin: '0 auto', padding: '28px 20px 8px' }}>
        {/* Верхній рядок: назад ліворуч, 18+ праворуч — без накладання */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          {/* Хлібні крихти замість самотнього «На головну»: це єдина сторінка
              читання, де їх бракувало, тож у розмітці не було ланцюжка
              Головна → Тиша → серія, а читач не мав переходу до переліку серій. */}
          <div style={{ minWidth: 0 }}>
            <Breadcrumbs items={[{ label: 'Тиша', href: '/tysha' }, { label: ep.title }]} />
          </div>
          <span style={{ fontSize: 13, fontWeight: 800, color: '#fff', background: '#9b1b1e', padding: '3px 8px', borderRadius: 6, flexShrink: 0 }}>18+</span>
        </div>
        <span style={{ display: 'inline-block', marginTop: 12, fontSize: 13, fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase', color: 'var(--r-gold, #ef9f27)', background: 'rgba(239,159,39,0.14)', border: '1px solid rgba(239,159,39,0.5)', padding: '4px 9px', borderRadius: 4 }}>
          Авторський серіал
        </span>
        <h1 style={{ fontSize: 26, fontWeight: 800, color: '#fff', margin: '10px 0 5px', lineHeight: 1.2 }}>{ep.title}</h1>
        <div style={{ fontSize: 13, lineHeight: 1.4 }}>
          {/* Посилання на сторінку автора — див. коментар на сторінці серії. */}
          <Link href="/avtor/nazar-kolodii" style={{ fontWeight: 700, color: GOLD, textDecoration: 'none', borderBottom: `1px solid ${GOLD}55` }}>Назар Колодій</Link>
          <span style={{ color: 'rgba(245,240,232,0.55)', fontStyle: 'italic' }}> · Історія, яку чуєш серцем</span>
        </div>
        {(() => {
          const min = readingMinutes(ep)
          const wc = countWords((ep.published_version === 'humanized' || ep.published_version === 'corrected_humanized') && ep.humanized_text ? ep.humanized_text : ep.published_version === 'corrected' && ep.corrected_text ? ep.corrected_text : ep.text)
          return min ? (
            <div style={{ marginTop: 8, fontSize: 13, color: 'rgba(245,240,232,0.55)', fontFamily: FONT }}>
              {wc} слів · ~{min} хв
            </div>
          ) : null
        })()}
        {isAdmin && ep.status !== 'published' && (
          <div style={{ marginTop: 10, fontSize: 13, color: '#9b8cff', border: '1px solid #9b8cff', borderRadius: 6, padding: '5px 10px', display: 'inline-block' }}>
            попередній перегляд ({ep.status}) — видно лише адміну
          </div>
        )}
      </div>

      {ep.cover_url && (
        <div style={{ position: 'relative', maxWidth: 460, margin: '14px auto 0', aspectRatio: '3 / 4', overflow: 'hidden', borderRadius: 6, border: `2px solid ${GOLD}`, boxShadow: `0 0 18px ${GOLD}33` }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={ep.cover_url} alt={ep.title} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
        </div>
      )}

      {/* Що було раніше — recap попередньої серії */}
      {prev?.recap && (
        <div style={{ maxWidth: 720, margin: '20px auto 0', padding: '0 20px' }}>
          <div style={{ padding: '18px 20px', background: `${GOLD}0f`, border: `1px solid ${GOLD}33`, borderRadius: 12, borderLeft: `3px solid ${GOLD}` }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: GOLD, textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 8 }}>
              Що було раніше
            </div>
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6, color: '#d8d2c6', fontStyle: 'italic' }}>
              {prev.recap}
            </p>
          </div>
        </div>
      )}

      {/* Нижній відступ обов'язковий: у денній темі текст лежить на світлому
          аркуші, і без зазору золоте посилання прилипало до його верхнього
          краю — виглядало як заголовок аркуша, а не як окреме посилання. */}
      {prev && (
        <div style={{ maxWidth: 720, margin: '16px auto 18px', padding: '0 20px' }}>
          <Link
            href={`/tysha/${prev.slug}`}
            style={{ display: 'inline-block', fontSize: 14, fontWeight: 600, color: GOLD, textDecoration: 'none', borderBottom: `1px solid ${GOLD}55` }}
          >
            ← Попередня серія: {prev.title}
          </Link>
        </div>
      )}

      {/* Текст серії — формат як у Балабонів. Замкнена серія: тізер + пейвол. */}
      {locked ? (
        <article className="reader-body reader-col" style={{ maxWidth: 720, margin: '0 auto', padding: '22px 20px 8px' }}>
          <div style={{ position: 'relative', maxHeight: 460, overflow: 'hidden' }}>
            <div dangerouslySetInnerHTML={{ __html: formatTyshaText(visibleBody) }} />
            <div aria-hidden style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 180, background: `linear-gradient(to bottom, transparent, ${NAVY_DEEP})`, pointerEvents: 'none' }} />
          </div>
          <div style={{ marginTop: 24, padding: '32px 24px', borderRadius: 16, background: 'rgba(239,159,39,0.08)', border: `1px solid ${GOLD}44`, textAlign: 'center' }}>
            <div style={{ fontSize: 28, marginBottom: 12 }}>🔒</div>
            {/* Читач із місячною підпискою на бонусній серії має бачити не
                «обери пакет» (пакет у нього вже є), а причину замка. */}
            <p style={{ fontSize: 16, color: '#f5f0e8', lineHeight: 1.6, margin: '0 0 6px', fontWeight: 700 }}>
              {ep.is_premium && hasSub ? 'Бонусна серія' : 'Далі — за підпискою'}
            </p>
            <p style={{ fontSize: 14, color: 'rgba(245,240,232,0.7)', lineHeight: 1.6, margin: '0 0 20px' }}>
              {ep.is_premium && hasSub
                ? 'Бонусні серії «Тиші» відкриті для річної передплати та пільгового доступу.'
                : 'Перші дві серії «Тиші» — вільні. Щоб читати серіал далі, обери пакет.'}
            </p>
            <a href="/peredplata" style={{ display: 'inline-block', padding: '14px 28px', background: GOLD, color: NAVY_DEEP, borderRadius: 10, fontSize: 15, fontWeight: 700, textDecoration: 'none', fontFamily: FONT }}>
              {ep.is_premium && hasSub ? 'Перейти на річну →' : 'Обрати пакет →'}
            </a>
          </div>
        </article>
      ) : (
        <article className="reader-body reader-col" style={{ maxWidth: 720, margin: '0 auto', padding: '22px 20px 40px' }}>
          <div dangerouslySetInnerHTML={{ __html: formatTyshaText(body) }} />
        </article>
      )}

      {/* Облік прочитань за договором (п. 1.5). Замкнена серія не рахується:
          видно лише тізер. Перші FREE_EPISODES серій відкриті всім з
          рекламною метою — це промо, у винагороду не йде (п. 3.4). */}
      {!locked && (
        <StoryReadTracker
          contentId={ep.id}
          slug={ep.slug}
          title={ep.title}
          charCount={body.length}
          promo={epNum <= FREE_EPISODES}
          analytics={false}
          selfRead={isAdmin}
        />
      )}

      {/* ─────────────────────────────────────────────────────────────
          ПОРЯДОК БЛОКІВ ПІСЛЯ ТЕКСТУ, зведено з «Балабонами» 16.09.2026.

          Доти «Тиша» — 103 серії, половина серіального контенту — мала
          після тексту лише навігацію й опитування: ні оцінки, ні кнопки
          «стежити», ні збереження, ні збору пошти. Усе, що додавалося
          протягом тижня, робилося в /episodes/[slug], і сюди не доїхало.

          Порядок той самий: спершу те, що веде ДАЛІ, потім те, що просить
          щось ВІД читача.
          ───────────────────────────────────────────────────────────── */}

      {/* 1. Гачок і наступна серія — найсильніший момент сесії.
          Гачок поточної серії на замкненій не показуємо: це її кінцівка,
          тобто те, за що читач мав би заплатити. Анонс наступної лишається. */}
      {!locked && (ep.hook || (next && ep.next_teaser)) && (
        <div className="reader-col" style={{ maxWidth: 720, margin: '0 auto', padding: '28px 20px 0' }}>
          {/* Гачок поточної серії. Відокремлюємо його від тексту відступом і
              золотою рискою: без них він читався як обірваний останній абзац
              статті, а не як окрема кінцівка. */}
          {ep.hook && (
            <div style={{
              fontSize: 16.5, fontWeight: 600, color: '#F2EDE4', lineHeight: 1.6,
              marginBottom: 18, paddingTop: 18,
              borderTop: `1px solid ${AMBER}55`,
            }}>
              {ep.hook}
            </div>
          )}
          {next && ep.next_teaser && (
            <Link href={`/tysha/${next.slug}`} id="tysha-next-link" className="reader-card" style={{ display: 'block', padding: 16, borderRadius: 12, background: '#0f1e3a', border: `1.5px solid ${AMBER}`, textDecoration: 'none' }}>
              <div style={{ fontSize: 13, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'rgba(245,240,232,0.5)', marginBottom: 6 }}>Далі буде…</div>
              <div style={{ fontSize: 15, fontWeight: 600, color: 'rgba(245,240,232,0.9)', lineHeight: 1.5 }}>{ep.next_teaser}</div>
            </Link>
          )}
        </div>
      )}

      {/* 2. Видимий перехід між серіями. Колонку задає обгортка: сам
          EpisodeNav її більше не задає, інакше в /episodes виходив
          подвійний відступ і блок був вужчий за текст над ним. */}
      <div className="reader-col" style={{ maxWidth: 720, margin: '0 auto', padding: '0 20px' }}>
        <EpisodeNav
          prevUrl={prev ? `/tysha/${prev.slug}` : undefined}
          prevTitle={prev?.title}
          nextUrl={next ? `/tysha/${next.slug}` : undefined}
          nextTitle={next?.title}
          gold={GOLD}
        />
      </div>

      {/* 3. Прохання ДО читача — усі в одній панелі, як у «Балабонах»
          (16.09.2026). Стежити за «Тишею» лишається окремо від
          «Балабонів»: читач воєнної драми 18+ не має отримувати листи про
          сільську комедію. */}
      <div className="reader-col" style={{ maxWidth: 720, margin: '0 auto', padding: '0 20px' }}>
        <ReaderActions
          follow={!locked ? (
            <FollowSeriesButton
              series="tysha"
              seriesTitle="Тиша"
              returnTo={`/tysha/${ep.slug}`}
            />
          ) : undefined}
          bookmark={<BookmarkButton slug={ep.slug} title={ep.title} path={`/tysha/${ep.slug}`} />}
          review={!locked ? (
            <ReviewButton
              contentId={ep.id}
              contentType="series"
              contentTitle={ep.title}
            />
          ) : undefined}
          share={(
            <ShareButtons
              url={`https://balabony.com/tysha/${ep.slug}`}
              title={ep.title}
              storyId={ep.id}
              season={ep.season_number ?? undefined}
              compact
            />
          )}
        />
        {!locked && <CommentsSection contentId={ep.id} returnTo={`/tysha/${ep.slug}`} />}
      </div>

      {/* 6. Збір пошти — останнім, у розігрітого читача. */}
      <div className="reader-col" style={{ maxWidth: 720, margin: '0 auto', padding: '0 20px' }}>
        <StoryEmailCapture slug={ep.slug} />
      </div>

      {/* Технічне, поза візуальним потоком. */}
      {!locked && <ReadingProgressBar />}
      {!locked && <BackToTop gold={GOLD} />}

      <ReaderKeyboardNav
        prevUrl={prev ? `/tysha/${prev.slug}` : undefined}
        nextUrl={next ? `/tysha/${next.slug}` : undefined}
      />

      {!locked && (
        <ReadingPosition
          slug={ep.slug}
          title={ep.title}
          path={`/tysha/${ep.slug}`}
          contentId={ep.id}
        />
      )}

      {/* Опитування «Як вам ця історія?» (ReaderPulse) прибрано 16.09.2026,
          рішення Богдана. Причина — дубль: на тій самій сторінці стояла
          кнопка відгуку з оцінкою «Не зайшло … Чудово», а нижче опитування
          питало те саме іншими словами й іншою шкалою. Читач бачив це як
          збій, а не як два різні інструменти.
          НАСЛІДОК, який лишається відкритим: опитування давало 50 балів
          (kind='survey' у lib/points.ts) — найбільше нарахування на сайті
          після реферала. Тепер цього способу заробити бали немає.
          Компонент і роут живі, повернути можна одним рядком. */}
      {/* Шрифт, розмір літер, день/ніч */}
      <ReaderSettings />
    </div>
  )
}
