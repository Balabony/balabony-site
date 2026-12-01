import { syncAuthorWorks } from '@/lib/contract/sync-works'
import type { ReactNode } from 'react'
import { redirect } from 'next/navigation'
import { createSupabaseServerClient } from '@/lib/supabase-ssr'
import NarrationOrderForm from '@/app/components/NarrationOrderForm'
import EditDraftForm from '@/app/components/EditDraftForm'
import AuthorContracts, { type ContractRow } from '@/app/components/AuthorContracts'
import AuthorContractAck from '@/app/components/AuthorContractAck'
import { CONTRACT_REVISION, CONTRACT_REVISION_DATE } from '@/lib/contract/template'
import AuthorRequisites, { type Requisites } from '@/app/components/AuthorRequisites'
import AuthorRevisions from '@/app/components/AuthorRevisions'
import AuthorSurvey, { type Feedback } from '@/app/components/AuthorSurvey'
import AuthorNewsletter from '@/app/components/AuthorNewsletter'
import AuthorMessageForm from '@/app/components/AuthorMessageForm'
import ContestCountdown from '@/app/components/ContestCountdown'
import ContestIntent from '@/app/components/ContestIntent'
import ContestSupportNote from '@/app/components/ContestSupportNote'
import AuthorCoverUpload from '@/app/components/AuthorCoverUpload'
import AuthorSeriesCovers from '@/app/components/AuthorSeriesCovers'
import AuthorProfileEditor from '@/app/components/AuthorProfileEditor'
import { dbQuery } from '@/lib/db'
import { authorReadTotals, newReaderLeaders } from '@/lib/author-read-totals'
import { getSupabaseAdmin } from '@/lib/supabase-server'
import PublishWorkButton from '@/app/components/PublishWorkButton'
import { getAuthorVotes, getNarrationOrder, VOTE_COST } from '@/lib/voice-queue'
import { POINTS } from '@/lib/points'
import { workPath } from '@/lib/rss'
import { countInvited, countInvitedFinished } from '@/lib/referral'
import AddWorkForm from '@/app/components/AddWorkForm'
import WorksFilter from '@/app/components/WorksFilter'
import DeleteDraftButton from '@/app/components/DeleteDraftButton'
import ShareWorkTemplate from '@/app/components/ShareWorkTemplate'
import RequestUnpublishButton from '@/app/components/RequestUnpublishButton'
import RequestUnpublishAllButton from '@/app/components/RequestUnpublishAllButton'
import CopyLinkButton from '@/app/components/CopyLinkButton'
import { realPen } from '@/lib/pen-name'
import { authorSlug } from '@/lib/author-slug'

export const dynamic = 'force-dynamic'

type AuthorProfile = {
  user_id: string
  display_name: string
  email: string | null
  is_fop: boolean
  revenue_share: number
  payout_iban: string | null
  is_active: boolean
  full_name?: string | null
  rnokpp?: string | null
  birth_date?: string | null
  address?: string | null
  phone?: string | null
  bank_name?: string | null
  payout_recipient?: string | null
  pen_name?: string | null
  bio?: string | null
  avatar_url?: string | null
  avatar_position?: number | null
  avatar_source_url?: string | null
  postal_code?: string | null
  np_branch?: string | null
  requisites_updated_at?: string | null
  newsletter_opt_out?: boolean | null
  hide_from_directory?: boolean | null
}

type StoryStat = {
  content_id: string
  title: string
  slug: string
  status: string
  is_free: boolean
  views_count: number
  reads_total: number
  reads_completed: number
  avg_read_percentage: number
  type: string | null
  episode_number: number | null
}

type Balance = {
  total_accrued: number
  total_paid: number
  balance: number
}

const STATUS_LABEL: Record<string, string> = {
  draft: 'Чернетка',
  humanizing: 'Обробка',
  human_review: 'Перевірка',
  approved: 'Опубліковано',
  review: 'На редактурі',
  published: 'Опубліковано',
}

// Коротке «що далі» для статусів у роботі — щоб автор розумів процес і не писав у підтримку.
const STATUS_NEXT: Record<string, string> = {
  humanizing: 'Йде автоматична обробка тексту. Трохи зачекайте — статус оновиться сам.',
  human_review: 'Редакція переглядає текст. Коли завершить, статус тут зміниться — окремо писати не потрібно.',
  review: 'Твір у редакції на вичитці. Після неї статус оновиться; дія від вас наразі не потрібна.',
}

// --- Бренд-токени Balabony (зі сайту: theme-color #ef9f27, темно-синя героїка, кремові поверхні, сериф) ---
const BRAND = {
  navy: '#0a1628',
  navyCard: '#122445',
  cream: '#0f1e3a',
  amber: '#ef9f27',
  amberDark: '#FFB347',
  ink: '#f5f0e8',
  text: '#e8eef7',
  muted: '#b9c6db',
  line: 'rgba(143,163,196,0.22)',
}
const SERIF = 'Georgia, "Times New Roman", serif'

// Групування кабінету: спершу серіали (за номером серії), потім окремі історії
const GROUP_LABEL: Record<string, string> = {
  balabony: 'Серіал «Балабони»',
  tysha: 'Серіал «Тиша»',
  story: 'Окремі історії',
}
const GROUP_ORDER = ['balabony', 'tysha', 'story']

type StoryGroup = { key: string; label: string; items: StoryStat[] }

function groupStories(list: StoryStat[]): StoryGroup[] {
  const map = new Map<string, StoryStat[]>()
  for (const s of list) {
    const key = s.type || 'story'
    const arr = map.get(key)
    if (arr) arr.push(s)
    else map.set(key, [s])
  }

  const keys = Array.from(map.keys()).sort((a, b) => {
    const ia = GROUP_ORDER.indexOf(a)
    const ib = GROUP_ORDER.indexOf(b)
    const wa = ia < 0 ? 99 : ia
    const wb = ib < 0 ? 99 : ib
    return wa - wb || a.localeCompare(b, 'uk')
  })

  return keys.map((key) => ({
    key,
    label: GROUP_LABEL[key] || key,
    items: (map.get(key) || []).slice().sort((a, b) => {
      const na = a.episode_number
      const nb = b.episode_number
      if (na != null && nb != null) return na - nb
      if (na != null) return -1
      if (nb != null) return 1
      return (a.title || '').localeCompare(b.title || '', 'uk')
    }),
  }))
}

function uah(n: number) {
  return new Intl.NumberFormat('uk-UA', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n || 0)
}

// Верхня смуга з лого — щоб кабінет відчувався частиною сайту
/**
 * ОДНА ДОШКА РЕЙТИНГУ — окрема картка (17.09.2026).
 *
 * До цього три рейтинги йшли суцільним стовпчиком: заголовок такого ж
 * розміру, як підпис, і жодної межі між дошками. Око читало це як один
 * довгий список, у якому «Рейтинг авторів» — просто рядок посередині.
 *
 * Картка з власним тлом, рамкою і кольоровою рискою зліва каже те саме без
 * пояснень: це окремий рахунок, з окремим правилом. Колір риски — та сама
 * мова, що й у смугах: золото = голоси, зелень = дочитування.
 */
function RankBoard({ title, hint, accent, children }: {
  title: string
  hint: ReactNode
  accent: string
  children: ReactNode
}) {
  return (
    <section style={{
      marginBottom: 16,
      padding: '14px 16px 12px',
      borderRadius: 12,
      background: 'rgba(8,20,38,0.45)',
      border: '1px solid rgba(143,163,196,0.22)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 5 }}>
        <span style={{ width: 4, height: 20, borderRadius: 2, background: accent, flex: '0 0 auto' }} />
        <h3 style={{
          margin: 0, color: '#FFF8EE', fontWeight: 800,
          fontSize: '1.05rem', lineHeight: 1.2, letterSpacing: '0.01em',
        }}>
          {title}
        </h3>
      </div>
      <div style={{ color: '#9fb0c6', fontSize: '0.82rem', lineHeight: 1.6, marginBottom: 12 }}>
        {hint}
      </div>
      {children}
    </section>
  )
}

function BrandBar() {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.75rem' }}>
      <a href="/" style={{ textDecoration: 'none', fontFamily: SERIF, fontSize: '1.4rem', fontWeight: 700, color: BRAND.amber, letterSpacing: '0.5px' }}>
        Balabony<span style={{ fontSize: '0.7rem', verticalAlign: 'super' }}>™</span>
      </a>
      <a href="/" style={{ textDecoration: 'none', fontSize: '0.85rem', color: 'rgba(255,255,255,0.65)' }}>
        ← На сайт
      </a>
    </div>
  )
}

export default async function AuthorDashboardPage() {
  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login?next=/author/dashboard')
  }
  // 08.11.2026: перелік творів у договорі — завжди свіжий (раніше лише після ручної синхронізації в адмінці)
  await syncAuthorWorks(user.id)

  // Профіль автора (RLS: лише свій). Якщо профілю немає — користувач не автор.
  const { data: profile } = await supabase
    .from('author_profiles')
    .select('*')
    .eq('user_id', user.id)
    .single() as { data: AuthorProfile | null }

  if (!profile) {
    return (
      <main style={{ padding: '2rem 1rem', background: BRAND.navy }}>
        <div style={{ maxWidth: 640, margin: '0 auto' }}>
          <BrandBar />
          <div style={{ background: BRAND.cream, padding: '2.5rem', borderRadius: 16, boxShadow: '0 20px 50px rgba(0,0,0,0.35)' }}>
            <h1 style={{ fontFamily: SERIF, fontSize: '1.9rem', marginBottom: '1rem', color: BRAND.ink }}>Кабінет автора</h1>
            <p style={{ color: BRAND.text, lineHeight: 1.65, marginBottom: '1.5rem' }}>
              Ваш обліковий запис ще не підключено як авторський. Якщо ви подали заявку
              й очікуєте підтвердження — редакція активує доступ після підписання угоди.
            </p>
            <a href="/become-author" style={{ display: 'inline-block', padding: '0.75rem 1.5rem', background: BRAND.amber, color: BRAND.ink, borderRadius: 10, textDecoration: 'none', fontWeight: 700 }}>
              Стати автором →
            </a>
          </div>
        </div>
      </main>
    )
  }

  // Історії автора + перегляди/прочитання (RLS на content успадковується)
  const { data: stats } = await supabase
    .from('author_story_stats')
    .select('*')
    .eq('author_id', user.id) as { data: StoryStat[] | null }

  const stories = stats || []
  const groups = groupStories(stories)
  // 11.11.2026: серіали автора (назви «… Серія N») — для масового завантаження обкладинок.
  const seriesCovers = (() => {
    const m = new Map<string, { contentId: string; n: number }[]>()
    for (const s of stories) {
      const r = (s.title || '').match(/^(.+?)[.\s–—-]*\s*Серія\s*(\d+)\s*$/i)
      const n = r ? Number(r[2]) : s.episode_number
      const base = r ? r[1].trim() : null
      if (!base || n == null) continue
      const arr = m.get(base) ?? []
      arr.push({ contentId: s.content_id, n })
      m.set(base, arr)
    }
    return Array.from(m.entries()).filter(([, eps]) => eps.length >= 2)
  })()

  // Обкладинки тягнемо окремо: view author_story_stats зібрана під
  // статистику і колонки cover_url не має.
  const { data: coverRows } = await supabase
    .from('content')
    .select('id, cover_url, created_at, published_at')
    .eq('author_id', user.id) as { data: { id: string; cover_url: string | null; created_at: string | null; published_at: string | null }[] | null }

  const coverById = new Map<string, string | null>()
  // 22.11.2026: дата твору для сортування в кабінеті (пропозиція авторки):
  // дата публікації, а для чернеток — дата створення.
  const dateById = new Map<string, string>()
  const pubIds = new Set<string>()
  for (const c of coverRows ?? []) {
    coverById.set(c.id, c.cover_url)
    const d = c.published_at || c.created_at
    if (d) dateById.set(c.id, d)
    if (c.published_at) pubIds.add(c.id)
  }

  // 11.11.2026: які твори вже мають згоду автора. Запланований твір без згоди не виходить
  // (тригер check_publish_consent), тож показуємо автору кнопку «Дати згоду».
  const { data: consentRows } = await supabase
    .from('publish_consents')
    .select('content_id')
    .eq('author_id', user.id) as { data: { content_id: string }[] | null }
  const hasConsent = new Set((consentRows ?? []).map((r) => r.content_id))

  // Голоси читачів за озвучення кожного твору автора — для карток нижче.
  // Рейтинг АВТОРІВ — окремо від черги творів. Черга показує лише те, за що
  // вже голосували; тут є всі, зокрема з нулем, і автор бачить своє місце
  // серед усіх, а не лише переможців.
  const authorVotes = await getAuthorVotes(100)

  const votesById = new Map<string, number>()

  // Ім'я, під яким твори автора лежать у content.author_name — саме за ним
  // порівнюємо рядки черги, щоб підсвітити його власний твір.
  const myName = (realPen(profile.pen_name) || profile.display_name || '').trim()
  try {
    const v = await dbQuery(
      `select v.content_id::text as id, count(*)::int as votes
         from voice_votes v
         join content c on c.id = v.content_id
        where c.author_id = $1
        group by v.content_id`,
      [user.id],
    )
    for (const row of v.rows as { id: string; votes: number }[]) {
      votesById.set(row.id, row.votes)
    }
  } catch {
    // Голоси — не головне в кабінеті: якщо запит упав, показуємо решту.
  }

  // Місце автора — ЗА ВЕСЬ ЧАС (16.11.2026, було 30 днів: число падало, автори ображались).
  // Показуємо лише йому: публічно висить тільки топ, бо побачити себе останнім —
  // привід піти, а не писати краще. Правила підрахунку — lib/author-read-totals.ts.
  const admin = getSupabaseAdmin()
  const monthRows = await authorReadTotals().catch(() => [])

  const ranked = (monthRows ?? [])
    .filter((r) => r.reads_completed > 0)
    .sort((a, b) => b.reads_completed - a.reads_completed)

  const myIndex = ranked.findIndex((r) => r.author_id === user.id)
  const mine = myIndex >= 0 ? ranked[myIndex] : null

  // ТРЕТІЙ РЕЙТИНГ — ЗА ДОЧИТУВАННЯМИ (17.09.2026).
  //
  // Два попередні рахують ГОЛОСИ за озвучення: це те, чого читач хоче, а не
  // те, що він прочитав. Дочитування — інша величина й інша заслуга: 70%
  // тексту, доведені до кінця. Тому окремий блок, а не колонка в наявному.
  //
  // Ті самі дані, що на /avtory (за весь час, lib/author-read-totals.ts).
  // Бракує лише імен: у таблиці лежить author_id.
  const topReadIds = ranked.slice(0, 40).map(r => r.author_id)
  const { data: topReadProfiles } = topReadIds.length
    ? await admin
        .from('author_profiles')
        .select('user_id, display_name, pen_name, hide_from_directory')
        .in('user_id', topReadIds) as {
          data: { user_id: string; display_name: string | null; pen_name: string | null; hide_from_directory: boolean | null }[] | null
        }
    : { data: [] }

  const readNameById = new Map(
    (topReadProfiles ?? []).map(p => [p.user_id, (realPen(p.pen_name) || p.display_name || 'Автор').trim()]),
  )

  // Псевдонім засновника з рейтингів прибрано — як і в голосуванні.
  const readBoard = ranked
    .filter(r => readNameById.has(r.author_id))
    .filter(r => (readNameById.get(r.author_id) ?? '') !== 'Назар Колодій')
    .slice(0, 25)
    .map(r => ({
      name: readNameById.get(r.author_id) ?? 'Автор',
      reads: r.reads_completed,
      depth: r.avg_percentage,
      isMe: r.author_id === user.id,
    }))

  // НОВІ ЧИТАЧІ МІСЯЦЯ (16.11.2026): рейтинг тепер за весь час, і новачкові до
  // верху не дістати. Тут — хто за 30 днів здобув найбільше нових читачів. Лише імена.
  const newIds = await newReaderLeaders(5).catch(() => [] as string[])
  const { data: newProfiles } = newIds.length
    ? await admin
        .from('author_profiles')
        .select('user_id, display_name, pen_name, hide_from_directory')
        .in('user_id', newIds) as {
          data: { user_id: string; display_name: string | null; pen_name: string | null; hide_from_directory: boolean | null }[] | null
        }
    : { data: [] }
  const newNameById = new Map(
    (newProfiles ?? []).map(p => [p.user_id, (realPen(p.pen_name) || p.display_name || 'Автор').trim()]),
  )
  const newReaderBoard = newIds
    .filter(id => newNameById.has(id) && newNameById.get(id) !== 'Назар Колодій')
    .slice(0, 5)
    .map(id => ({ name: newNameById.get(id) ?? 'Автор', isMe: id === user.id }))

  // ПОРЯДОК ОЗВУЧЕННЯ — окрема дошка (17.09.2026).
  //
  // Дошка «Рейтинг творів» рахувала самі голоси, а голос на платформі один:
  // автор відкривав кабінет і бачив список із одного рядка. Питання «що з
  // наших творів озвучуватимуть» лишалося без відповіді, хоча дані для неї є.
  //
  // Правило: голоси, при рівності — дочитування. Розрахунок і всі застереження
  // до нього — у getNarrationOrder(), lib/voice-queue.ts.
  const narration = await getNarrationOrder(25)

  // ЩО НАБИРАЄ ЗАРАЗ — рух за тиждень (17.09.2026).
  //
  // Усі інші дошки показують накопичене: за весь час або за 30 днів. Автор,
  // який учора виклав твір, бачить угорі тих, хто стоїть там місяцями, і не
  // має жодного сигналу, що його текст пішов. Тиждень — єдиний зріз, у якому
  // новий твір може опинитися першим, і єдиний, який показує НАСЛІДОК допису
  // в соцмережах: поділився в понеділок — побачив у середу.
  //
  // Сім днів беремо по `read_date` (київська доба), а не по read_at: саме за
  // цією колонкою стоїть індекс і рахується унікальність рядка.
  //
  // Десять рядків, а не двадцять п'ять: за тиждень на платформі набирається
  // кілька десятків дочитувань, і хвіст складався б із нулів — та сама
  // помилка, через яку прибрали дошку авторів за голосами.
  type WeekWork = { id: string; slug: string | null; title: string; type: string | null; author_name: string; reads: number }
  let weekWorks: WeekWork[] = []
  try {
    const ww = await dbQuery(
      `with week as (
         select c.id::text as id, c.slug, c.title, c.type,
                coalesce(c.author_name, '') as author_name,
                count(*)::int as reads,
                max(r.read_at) as last_read
           from article_reads r
           join content c on c.id = r.content_id
          where r.completed = true
            and r.read_date >= (now() at time zone 'Europe/Kyiv')::date - 7
            and c.status in ('approved', 'published')
            and coalesce(c.author_name, '') <> 'Назар Колодій'
            and (c.author_id is null or r.user_id <> c.author_id)
          group by c.id, c.slug, c.title, c.type, c.author_name
       ),
       ranked as (
         select w.*,
                row_number() over (
                  partition by w.author_name
                      order by w.reads desc, w.last_read desc
                ) as rn
           from week w
       )
       select id, slug, title, type, author_name, reads
         from ranked
        where rn <= 2
        order by reads desc, last_read desc
        limit 10`,
    )
    weekWorks = ww.rows as WeekWork[]
  } catch {
    // Дошка не критична: якщо запит упав, блок просто не з'явиться.
  }

  // Реферальний код автора — для мітки в шаблоні допису.
  // Лежить у `users`, генерується при реєстрації; та сама колонка, з якої
  // будується посилання «Запросити друзів» у /profile.
  const { data: refRow } = await admin
    .from('users')
    .select('referral_code')
    .eq('id', user.id)
    .maybeSingle() as { data: { referral_code: string | null } | null }

  const myRefCode = refRow?.referral_code ?? null

  // Скільки читачів з акаунтом прийшло за особистим посиланням автора
  // (users.referred_by). Показуємо в блоці просування — щоб автор бачив те
  // саме число, за яким редакція обирає трійку місяця.
  const myInvited = await countInvited(user.id)
  const myInvitedFinished = await countInvitedFinished(user.id)

  // Баланс
  const { data: bal } = await supabase
    .from('author_balance')
    .select('total_accrued, total_paid, balance')
    .eq('author_id', user.id)
    .single() as { data: Balance | null }

  const balance: Balance = bal || { total_accrued: 0, total_paid: 0, balance: 0 }

  const requisites: Requisites = {
    full_name: profile.full_name ?? null,
    rnokpp: profile.rnokpp ?? null,
    birth_date: profile.birth_date ?? null,
    address: profile.address ?? null,
    phone: profile.phone ?? null,
    payout_iban: profile.payout_iban ?? null,
    bank_name: profile.bank_name ?? null,
    payout_recipient: profile.payout_recipient ?? null,
    pen_name: profile.pen_name ?? null,
    postal_code: profile.postal_code ?? null,
    np_branch: profile.np_branch ?? null,
    is_fop: profile.is_fop,
    requisites_updated_at: profile.requisites_updated_at ?? null,
  }

  // Опитування автора
  let feedback: Feedback = {
    ease_rating: null, inconvenience: null, topics: null, topics_other: null,
    helps_write: null, audio_interest: null, wishes: null, updated_at: null,
  }
  try {
    const fr = await dbQuery(
      `select ease_rating, inconvenience, topics, topics_other,
              helps_write, audio_interest, wishes, updated_at
         from author_feedback where author_id = $1 limit 1`,
      [user.id],
    )
    if (fr.rows[0]) feedback = fr.rows[0] as Feedback
  } catch {
    // таблиці ще немає — показуємо порожню форму
  }

  // Договори автора + кількість творів у переліку (Додаток № 1)
  let contracts: ContractRow[] = []
  try {
    const cr = await dbQuery(
      `select c.id, c.number, c.status, c.rate, c.is_fop,
              c.doc_url, c.signed_pdf_url, c.signature_url, c.signed_at,
              (select count(*) from contract_works w where w.contract_id = c.id)::int as works_count,
              -- Скільки творів чекають підтвердження. Підтвердження — це згода
              -- автора на розміщення й озвучення, тобто юридично значуща дія,
              -- а не перегляд списку. Станом на 09.09.2026 її не зробив ЖОДЕН
              -- автор: 508 творів у договорах, підтверджено 0 (крім власних
              -- творів засновника). Причина не в небажанні — кнопка звалася
              -- «Перелік творів» і виглядала як довідка, а лічильник стояв уже
              -- всередині сторінки, куди ніхто не заходив.
              (select count(*) from contract_works w
                where w.contract_id = c.id and w.confirmed_at is null)::int as pending_count
         from author_contracts c
        where c.author_id = $1
        order by c.created_at desc`,
      [user.id],
    )
    contracts = cr.rows as ContractRow[]
  } catch {
    contracts = []
  }

  const totalCompleted = stories.reduce((s, x) => s + (x.reads_completed || 0), 0)
  const totalReads = stories.reduce((s, x) => s + (x.reads_total || 0), 0)
  // На сайті твір видно за статусом approved або published — публічні сторінки
  // беруть обидва (.in('status', ['approved','published'])). Рахуємо так само,
  // інакше автор бачить нуль при живому архіві.
  const LIVE = ['approved', 'published']
  const published = stories.filter(s => LIVE.includes(s.status)).length

  // Скільки читачів стежить за автором. Рахує service role: RLS показує
  // людині лише її власні підписки, і звичайний клієнт повернув би нуль.
  const { count: followersCount } = await admin
    .from('author_follows')
    .select('follower_id', { count: 'exact', head: true })
    .eq('author_user_id', user.id)
  const followers = followersCount ?? 0

  // Скільки творів чекають підтвердження і в якому договорі. Договір зазвичай
  // один; якщо їх кілька, ведемо в перший, де є непідтверджені.
  // 17.11.2026: чи ознайомився автор із поточною редакцією договору (v8.8)
  let ackNeeded = false
  if (contracts.some(c => c.status === 'signed')) {
    try {
      const ak = await dbQuery(
        `select 1 from author_contract_acks where user_id = $1 and revision = $2`,
        [user.id, CONTRACT_REVISION],
      )
      ackNeeded = ak.rows.length === 0
    } catch {
      ackNeeded = false // таблиці ще немає — блок не показуємо
    }
  }
  const pendingWorks = contracts.reduce((n, c) => n + (c.pending_count ?? 0), 0)
  const pendingContractId = contracts.find(c => (c.pending_count ?? 0) > 0)?.id ?? null

  const card: React.CSSProperties = {
    background: BRAND.cream, borderRadius: 14, padding: '1.25rem 1.5rem',
    boxShadow: '0 10px 30px rgba(0,0,0,0.25)', flex: '1 1 160px',
  }
  const statNum: React.CSSProperties = { fontSize: '2rem', fontWeight: 700, color: BRAND.ink, lineHeight: 1 }
  const statLabel: React.CSSProperties = { fontSize: '0.88rem', color: '#b9c6db', fontWeight: 600, marginTop: 6 }


  // Відгуки читачів на твори автора. Рішення 18.09.2026: автор бачить відгуки
  // сам — дослідження мотивації авторів показують, що визнання від читачів
  // тримає довше за гроші. Показуємо текст лише відгуків з оцінкою 3+;
  // нижчі входять у кількість і середню оцінку, але без тексту, щоб різкий
  // коментар не прилітав авторові без редакції. Хто залишив відгук — не
  // показуємо ніколи.
  type AuthorReview = { title: string; slug: string | null; type: string | null; rating: number; comment: string | null; created_at: string }
  let myReviews: AuthorReview[] = []
  let reviewStats = { total: 0, avg: null as number | null }
  // 05.11.2026 (Богдан, після листа О. Трегубова): скільки відгуків лише з оцінкою —
  // щоб «Відгуків: 4» при трьох видимих текстах не дивувало автора.
  let reviewsNoText = 0
  try {
    const rs = await dbQuery(
      `select count(*)::int as total, round(avg(r.rating)::numeric, 1)::float8 as avg
         from reviews r
         join content c on c.id::text = r.content_id::text
        where c.author_id = $1
          and (r.user_id is null or r.user_id::text <> $1::text)`,
      [user.id],
    )
    const row = rs.rows[0] as { total: number; avg: number | null } | undefined
    reviewStats = { total: row?.total ?? 0, avg: row?.avg ?? null }
    const rv = await dbQuery(
      `select c.title, c.slug, c.type, r.rating, r.comment, r.created_at
         from reviews r
         join content c on c.id::text = r.content_id::text
        where c.author_id = $1
          and r.rating >= 3
          and coalesce(trim(r.comment), '') <> ''
          and (r.user_id is null or r.user_id::text <> $1::text)
        order by r.created_at desc
        limit 20`,
      [user.id],
    )
    myReviews = rv.rows as AuthorReview[]
    const vc = await dbQuery(
      `select count(*)::int as n
         from reviews r
         join content c on c.id::text = r.content_id::text
        where c.author_id = $1
          and r.rating >= 3
          and coalesce(trim(r.comment), '') <> ''
          and (r.user_id is null or r.user_id::text <> $1::text)`,
      [user.id],
    )
    reviewsNoText = Math.max(0, reviewStats.total - ((vc.rows[0] as { n: number } | undefined)?.n ?? 0))
  } catch {
    // Блок не критичний: якщо запит упав, його просто не буде.
  }

  return (
    <main style={{ padding: '2rem 1rem', background: BRAND.navy }}>
      <div style={{ maxWidth: 960, margin: '0 auto' }}>

        <BrandBar />

        {/* ТЕСТОВИЙ РЕЖИМ — НАЙПЕРШИЙ БЛОК КАБІНЕТУ (17.09.2026).

            Кабінет показує баланс, «нараховано» і «до виплати». Автор бачить
            суму, не отримує грошей і робить єдиний можливий висновок — що його
            обманюють. Причина в тому, що передплата ще не продається, і сказати
            це мусимо ми першими, до того як про це спитають.

            Дата запуску (09.10.2026 змінено з 23.11.2026 на «кінець 2026 року» —
            озвучення чекає фінансування) — та сама, що й старт передплати й озвучення.
            УВАГА: це НЕ дата конкурсних публікацій — ті стартують 25.11.2026
            і живуть окремо в lib/contests.ts.
            Міняється разом з ними, у трьох місцях одночасно. */}
        <div style={{
          marginBottom: '1.5rem', padding: '0.9rem 1.2rem', borderRadius: 12,
          background: 'rgba(239,159,39,0.12)', border: '1px solid rgba(239,159,39,0.45)',
        }}>
          {/* 14.11.2026: умови викладено прямо — платформа безкоштовна, виплат немає. */}
          <div style={{ color: '#FAC775', fontWeight: 700, marginBottom: 6 }}>
            Умови співпраці на сьогодні
          </div>
          <div style={{ color: '#e8eef7', lineHeight: 1.7, fontSize: '0.93rem' }}>
            <strong style={{ color: '#FFF8EE' }}>Balabony — безкоштовна платформа. Ми не отримуємо доходів, і автори також: гонорар за прочитання наразі не нараховується.</strong>
            Усі історії авторів, крім серіалів, відкриті для читачів безкоштовно.
            <strong style={{ color: '#FFF8EE' }}>Наразі вся команда Balabony працює волонтерами й не отримує жодної гривні за свою роботу. Balabony також не заробляє на розміщенні реклами.</strong>
            Наша мета — створити платформу аудіоісторій. Після перетворення текстових
            історій на аудіо ми плануємо перейти до платної моделі, і винагорода авторам
            визначатиметься умовами авторського договору.
            Якщо така модель вас не влаштовує, просимо не публікувати твори на платформі.
            Дякуємо за розуміння. Автор може в будь-який момент відмовитися від співпраці й попросити зняти всі свої текстові твори з публікації: для цього нижче є кнопка. Редакція зніме твори й напише вам. Аудіоверсії та переклади, створені платформою, лишаються за умовами договору.
          </div>
          <RequestUnpublishAllButton
            works={stories
              .filter((s) => s.status === 'published')
              .map((s) => ({ contentId: s.content_id, title: s.title, slug: s.slug, type: s.type }))}
          />
        </div>

        {/* Заголовок сторінки */}
        <div style={{ marginBottom: '1.5rem' }}>
          <h1 style={{ fontFamily: SERIF, fontSize: '2.1rem', color: 'white', margin: 0 }}>Кабінет автора</h1>
          <p style={{ color: 'rgba(255,255,255,0.7)', margin: '0.35rem 0 0' }}>{profile.display_name}</p>
        </div>

        {/* Редакційні правки конкурсних серій. Стоїть найвище з плашок:
            у неї єдиної є строк, після якого мовчання означає згоду. */}
        <AuthorRevisions />

        {/* Плашка про непідтверджені твори.

            Підтвердження стоїть на сторінці, куди веде одна кнопка в блоці
            договорів нижче. Лічильник «Підтверджено 0 із 62» був УСЕРЕДИНІ тієї
            сторінки, тобто його бачив лише той, хто вже дійшов. Тому виносимо
            саму суть нагору: скільки чекає, що це означає і куди тиснути. */}
        {pendingWorks > 0 && pendingContractId && (
          <div style={{
            marginBottom: '1.5rem', padding: '1rem 1.25rem', borderRadius: 12,
            background: 'rgba(239,159,39,0.10)', border: '1px solid rgba(239,159,39,0.45)',
          }}>
            <div style={{ color: '#FAC775', fontWeight: 700, marginBottom: 6 }}>
              Чекають вашого підтвердження: {pendingWorks}
            </div>
            <div style={{ color: '#e8eef7', lineHeight: 1.7, fontSize: '0.95rem', marginBottom: 12 }}>
              Підтвердження твору — це ваша згода на його розміщення та озвучення
              на умовах договору. Поки твір не підтверджений, ми не маємо
              письмової підстави його публікувати. Це займе кілька хвилин:
              перегляньте перелік і натисніть «Підтвердити».
            </div>
            <a
              href={`/author/dashboard/works?contract=${pendingContractId}`}
              style={{
                display: 'inline-block', padding: '0.6rem 1.1rem', borderRadius: 8,
                background: '#ef9f27', color: '#0a1628', fontWeight: 700,
                textDecoration: 'none', fontSize: '0.95rem',
              }}
            >
              Переглянути й підтвердити
            </a>
          </div>
        )}

        {/* Умови коментарів (30.11.2026). Автор має знати, що саме бачать читачі,
            хто може відповідати і що буде з коментарем, який не пройшов перевірку. */}
        <section aria-labelledby="komentari-umovy" style={{
          marginBottom: '1.5rem', padding: '1rem 1.25rem', borderRadius: 12,
          background: 'rgba(239,159,39,0.08)', border: '1px solid rgba(239,159,39,0.35)',
        }}>
          <h2 id="komentari-umovy" style={{ margin: '0 0 8px', color: '#FFF8EE', fontWeight: 800, fontSize: '1.35rem', lineHeight: 1.25 }}>
            Коментарі під вашими творами
          </h2>
          <ul style={{ margin: 0, paddingLeft: '1.2rem', color: '#e8eef7', lineHeight: 1.7, fontSize: '0.95rem' }}>
            <li>Коментувати можуть лише читачі, які увійшли в акаунт. Коментарі видно всім відвідувачам.</li>
            <li>Імені й пошти читача ви не бачите: лише текст і дату. Ми не показуємо вам автора коментаря.</li>
            <li>Ви можете один раз публічно відповісти під коментарем. Відповідь підписано «Автор», її бачать усі. Щоб відповісти, відкрийте свій твір на сайті, увійшовши з вашого акаунта, і натисніть «Відповісти».</li>
            <li>Перед показом кожен коментар і кожну вашу відповідь перевіряє програма. Образи, мат, рекламу, посилання й особисті дані ми не публікуємо: такий текст іде на перевірку редакції.</li>
            <li>У відповідях дотримуйтеся тих самих правил: без образ читачів, без реклами й посилань, без особистих даних.</li>
            <li>Образливий коментар під вашим твором можна оскаржити кнопкою «Поскаржитись». Від трьох скарг він ховається до рішення редакції. Також можете написати редакції через форму в кабінеті.</li>
            <li>Редакція може прибрати коментар чи відповідь, що порушують ці правила.</li>
          </ul>
        </section>

        {/* Відгуки читачів (18.09.2026). */}
        {reviewStats.total > 0 && (
          <section style={{
            marginBottom: '1.5rem', padding: '1rem 1.25rem', borderRadius: 12,
            background: 'rgba(239,159,39,0.08)', border: '1px solid rgba(239,159,39,0.35)',
          }}>
            <h2 style={{ margin: '0 0 6px', color: '#FFF8EE', fontWeight: 800, fontSize: '1.35rem', lineHeight: 1.25 }}>
              Що кажуть читачі
            </h2>
            <div style={{ color: '#c9d6e6', fontSize: '0.9rem', marginBottom: 12 }}>
              Відгуків на ваші твори: <strong style={{ color: '#FAC775' }}>{reviewStats.total}</strong>
              {reviewStats.avg !== null && <> · середня оцінка <strong style={{ color: '#FAC775' }}>{reviewStats.avg}</strong> з 5</>}
            </div>
            {myReviews.length > 0 ? (
              <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 10 }}>
                {myReviews.map((r, i) => (
                  <li key={i} style={{ padding: '10px 12px', borderRadius: 10, background: 'rgba(8,20,38,0.45)', border: '1px solid rgba(143,163,196,0.22)' }}>
                    <div style={{ color: '#FAC775', fontSize: '0.85rem', marginBottom: 4 }}>
                      {'★'.repeat(Math.max(0, Math.min(5, Math.round(r.rating))))}
                      <span style={{ color: '#9fb0c6' }}>
                        {' · '}
                        {r.slug ? <a href={workPath(r.type, r.slug)} style={{ color: '#9fb0c6' }}>«{r.title}»</a> : <>«{r.title}»</>}
                        {' · '}{new Date(r.created_at).toLocaleDateString('uk-UA')}
                      </span>
                    </div>
                    <div style={{ color: '#e8eef7', lineHeight: 1.6, fontSize: '0.95rem', whiteSpace: 'pre-line' }}>{r.comment}</div>
                  </li>
                ))}
              </ul>
            ) : (
              <div style={{ color: '#9fb0c6', fontSize: '0.88rem' }}>Читачі поставили оцінки, але текстових відгуків ще немає.</div>
            )}
            {myReviews.length > 0 && reviewsNoText > 0 && (
              <div style={{ color: '#9fb0c6', fontSize: '0.88rem', marginTop: 10 }}>
                Ще {reviewsNoText} {reviewsNoText % 10 === 1 && reviewsNoText % 100 !== 11 ? 'відгук' : reviewsNoText % 10 >= 2 && reviewsNoText % 10 <= 4 && (reviewsNoText % 100 < 12 || reviewsNoText % 100 > 14) ? 'відгуки' : 'відгуків'} — лише оцінка, без тексту. Вони враховані в кількості й середній оцінці. Імена читачів ми не показуємо, щоб відгуки були щирими.
              </div>
            )}
          </section>
        )}

        {/* Додати свою історію. Стоїть перед чергою на озвучення: автори
            питали, чи можна залити старі твори, і до 09.09.2026 зробити це
            самостійно було неможливо. */}
        <AddWorkForm />

        {/* Черга на озвучення.

            Автори мають знати, що озвучення тепер не рішення редакції, а вибір
            читачів: вони витрачають зароблені бали, щоб просунути твір уперед.
            Це водночас відповідь на питання «коли озвучите мене» — раніше на
            нього не було чесної відповіді, бо коштів на озвучення немає. */}
        <div style={{
          marginBottom: '1.5rem', padding: '1rem 1.25rem', borderRadius: 12,
          background: 'rgba(143,163,196,0.10)', border: '1px solid rgba(143,163,196,0.35)',
        }}>
          {/* Заголовок усього блоку має бути помітно більшим за заголовки
              окремих дощок, інакше їхня ієрархія не читається. */}
          <h2 style={{
            margin: '0 0 8px', color: '#FFF8EE', fontWeight: 800,
            fontSize: '1.35rem', lineHeight: 1.25,
          }}>
            Що озвучимо першим — вирішують читачі
          </h2>
          <div style={{ color: '#e8eef7', lineHeight: 1.7, fontSize: '0.95rem', marginBottom: 12 }}>
            Ми не вибираємо самі, кого озвучити. На платформі є черга: читач витрачає
            бали, зароблені читанням, і віддає голос за твір, який хоче почути. Коли
            з&apos;являться кошти на запис, ми почнемо з того, що набрало найбільше
            голосів.
            <br /><br />
            Тому просування ваших історій — це не лише читачі, а й місце в черзі на
            озвучення. Розкажіть про свої твори там, де вас читають: кожен новий читач
            може віддати голос саме за вас.
            <br /><br />
            Порядок такий: спершу голоси, а серед творів із однаковою кількістю
            голосів вище стоїть той, кого більше дочитали. Голосів поки одиниці,
            тому сьогодні черга майже повністю вишикувана за дочитуваннями — і
            саме її ви бачите нижче.
          </div>
          {/* ДОШКА ПОРЯДКУ ОЗВУЧЕННЯ.
              Смуга малюється за ДОЧИТУВАННЯМИ, а не за голосами: за голосами
              вона була б порожньою в усіх рядках, крім одного. Голоси стоять
              числом ліворуч від дочитувань — саме вони вирішують порядок,
              щойно з'являться. */}
          {narration.length > 0 && (() => {
            const maxR = Math.max(1, ...narration.map(w => w.reads))
            const isMineName = (n: string | null) =>
              (n ?? '').trim().toLowerCase() === myName.trim().toLowerCase()
            return (
              <RankBoard
                title="Порядок озвучення"
                accent="#ef9f27"
                hint={<>Двадцять п&apos;ять творів, які стоять першими. Спершу голоси; у кого
                  голосів порівну — вище той, кого більше дочитали. Смуга показує
                  дочитування, бо голосів поки одиниці. Від одного автора в дошці
                  не більше трьох творів — інакше один плідний автор займав би її
                  всю; на справжній порядок запису це не впливає.</>}
              >
                {narration.map((w, i) => {
                  const mine = isMineName(w.author_name)
                  return (
                    <div key={w.id} style={{ marginBottom: 7 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, fontSize: '0.86rem', marginBottom: 3 }}>
                        <span style={{ color: mine ? '#FAC775' : '#e8eef7', fontWeight: mine ? 700 : 400 }}>
                          {i + 1}.{' '}
                          {w.slug ? (
                            <a
                              href={workPath(w.type, w.slug)}
                              style={{ color: 'inherit', textDecoration: 'none', borderBottom: '1px dotted rgba(143,163,196,0.5)' }}
                            >
                              {w.title}
                            </a>
                          ) : w.title}
                          <span style={{ color: '#9fb0c6' }}>
                            {' · '}{mine ? 'ваш твір' : (w.author_name ?? '')}
                          </span>
                        </span>
                        <span style={{ whiteSpace: 'nowrap' }}>
                          <span style={{ color: w.votes > 0 ? '#FAC775' : '#8296ad', fontWeight: 700 }}>
                            {w.votes} гол.
                          </span>
                          <span style={{ color: '#9fb0c6' }}>{' · '}</span>
                          <span style={{ color: '#97C459', fontWeight: 700 }}>
                            {w.reads} дочит.
                          </span>
                        </span>
                      </div>
                      <div style={{
                        height: 10, borderRadius: 5, overflow: 'hidden',
                        background: 'rgba(143,163,196,0.16)',
                        border: mine ? '1px solid rgba(239,159,39,0.55)' : '1px solid transparent',
                      }}>
                        <div style={{
                          width: `${w.reads > 0 ? Math.max(6, Math.round((w.reads / maxR) * 100)) : 0}%`,
                          height: '100%', background: mine ? '#FAC775' : '#97C459', borderRadius: 5,
                        }} />
                      </div>
                    </div>
                  )
                })}
              </RankBoard>
            )
          })()}

          {weekWorks.length > 0 && (() => {
            const maxW = Math.max(1, ...weekWorks.map(w => w.reads))
            const isMineName = (n: string) =>
              n.trim().toLowerCase() === myName.trim().toLowerCase()
            return (
              <RankBoard
                title="Що набирає зараз"
                accent="#5FB3C4"
                hint={<>Десять творів, які найбільше дочитували за останні сім днів.
                  Тут новий текст може бути першим — на відміну від дошки вище,
                  де виграє накопичене за місяці. Від одного автора — не більше двох.</>}
              >
                {weekWorks.map((w, i) => {
                  const mine = isMineName(w.author_name)
                  return (
                    <div key={w.id} style={{ marginBottom: 7 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, fontSize: '0.86rem', marginBottom: 3 }}>
                        <span style={{ color: mine ? '#FAC775' : '#e8eef7', fontWeight: mine ? 700 : 400 }}>
                          {i + 1}.{' '}
                          {w.slug ? (
                            <a
                              href={workPath(w.type, w.slug)}
                              style={{ color: 'inherit', textDecoration: 'none', borderBottom: '1px dotted rgba(143,163,196,0.5)' }}
                            >
                              {w.title}
                            </a>
                          ) : w.title}
                          <span style={{ color: '#9fb0c6' }}>
                            {' · '}{mine ? 'ваш твір' : w.author_name}
                          </span>
                        </span>
                        <span style={{ color: '#5FB3C4', fontWeight: 700, whiteSpace: 'nowrap' }}>
                          {/* 16.11.2026: без числа — тижневе число щодня падає, а це ображає авторів. */}
                        </span>
                      </div>
                      <div style={{
                        height: 10, borderRadius: 5, overflow: 'hidden',
                        background: 'rgba(143,163,196,0.16)',
                        border: mine ? '1px solid rgba(239,159,39,0.55)' : '1px solid transparent',
                      }}>
                        <div style={{
                          width: `${Math.max(6, Math.round((w.reads / maxW) * 100))}%`,
                          height: '100%', background: mine ? '#FAC775' : '#5FB3C4', borderRadius: 5,
                        }} />
                      </div>
                    </div>
                  )
                })}
              </RankBoard>
            )
          })()}

          {/* РЕЙТИНГ АВТОРІВ ЗА ГОЛОСАМИ — З'ЯВЛЯЄТЬСЯ САМ (17.09.2026).
              Дошка творів переїхала вище, в «Порядок озвучення». Сума голосів
              по авторові лишається корисною, але ЛИШЕ коли є що сумувати:
              при одному голосі на платформу вона показувала один рядок з
              одиницею і дев'ять з нулями — не рейтинг, а список тих, за кого
              не голосували, з автором у ньому.
              Поріг три автори з ненульовими голосами: дошка вмикається сама,
              коли голосування розійдеться. Повертати руками не доведеться —
              саме на цьому такі блоки й губляться. */}
          {authorVotes.filter(a => a.votes > 0).length >= 3 && (() => {
            const Bar = ({ pos, label, sub, votes, recent, mine, max }: {
              pos: number; label: string; sub?: string
              votes: number; recent: number; mine: boolean; max: number
            }) => {
              const w = votes > 0 ? Math.max(6, Math.round((votes / max) * 100)) : 0
              const word = votes === 1
                ? 'голос'
                : votes % 10 >= 2 && votes % 10 <= 4 && (votes < 10 || votes > 20)
                  ? 'голоси'
                  : 'голосів'
              return (
                <div style={{ marginBottom: 7 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, fontSize: '0.86rem', marginBottom: 3 }}>
                    <span style={{ color: mine ? '#FAC775' : '#e8eef7', fontWeight: mine ? 700 : 400 }}>
                      {pos}. {label}
                      {sub && <span style={{ color: '#9fb0c6' }}>{' · '}{sub}</span>}
                    </span>
                    <span style={{ color: '#FAC775', fontWeight: 700, whiteSpace: 'nowrap' }}>
                      {votes} {word}
                      {recent > 0 && <span style={{ color: '#97C459' }}>{' +'}{recent}</span>}
                    </span>
                  </div>
                  <div style={{
                    height: 10, borderRadius: 5, overflow: 'hidden',
                    background: 'rgba(143,163,196,0.16)',
                    border: mine ? '1px solid rgba(239,159,39,0.55)' : '1px solid transparent',
                  }}>
                    <div style={{ width: `${w}%`, height: '100%', background: mine ? '#FAC775' : '#ef9f27', borderRadius: 5 }} />
                  </div>
                </div>
              )
            }

            const isMine = (n: string | null) =>
              (n ?? '').trim().toLowerCase() === myName.trim().toLowerCase()

            const authors = authorVotes.slice(0, 10)
            const maxAuthor = Math.max(1, ...authors.map(a => a.votes))

            return (
              <>
                <RankBoard
                  title="Рейтинг авторів за голосами"
                  accent="#ef9f27"
                  hint="Сума голосів за всі твори автора."
                >
                  {authors.map((a, i) => (
                    <Bar key={a.author_name} pos={i + 1}
                      label={isMine(a.author_name) ? 'Ви' : a.author_name}
                      votes={a.votes} recent={a.recent} mine={isMine(a.author_name)} max={maxAuthor} />
                  ))}
                </RankBoard>
              </>
            )
          })()}

          {readBoard.length > 0 && (() => {
            const maxRead = Math.max(1, ...readBoard.map(r => r.reads))
            return (
              <RankBoard
                title="Рейтинг авторів за дочитуваннями"
                accent="#97C459"
                hint={<>Двадцять п&apos;ять авторів за дочитуваннями їхніх текстів за весь час.
                  Це інша величина, ніж голоси: не «хочу почути», а «прочитав».</>}
              >
                {readBoard.map((r, i) => (
                  <div key={r.name} style={{ marginBottom: 7 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, fontSize: '0.86rem', marginBottom: 3 }}>
                      <span style={{ color: r.isMe ? '#FAC775' : '#e8eef7', fontWeight: r.isMe ? 700 : 400 }}>
                        {i + 1}. {r.isMe ? 'Ви' : r.name}
                        <span style={{ color: '#9fb0c6' }}>{' · '}глибина {r.depth}%</span>
                      </span>
                      <span style={{ color: '#FAC775', fontWeight: 700, whiteSpace: 'nowrap' }}>
                        {r.reads} дочитувань
                      </span>
                    </div>
                    <div style={{
                      height: 10, borderRadius: 5, overflow: 'hidden',
                      background: 'rgba(143,163,196,0.16)',
                      border: r.isMe ? '1px solid rgba(239,159,39,0.55)' : '1px solid transparent',
                    }}>
                      <div style={{
                        width: `${Math.max(6, Math.round((r.reads / maxRead) * 100))}%`,
                        height: '100%', background: r.isMe ? '#FAC775' : '#97C459', borderRadius: 5,
                      }} />
                    </div>
                  </div>
                ))}
              </RankBoard>
            )
          })()}

          {newReaderBoard.length > 0 && (
            <RankBoard
              title="Нові читачі цього місяця"
              accent="#5FB3C4"
              hint={<>Автори, яких за останні 30 днів дочитало найбільше нових читачів: зареєстрованих цього місяця, не авторів, які читають не лише одного автора.
                Тут має шанс кожен — і той, хто прийшов учора.</>}
            >
              {newReaderBoard.map((r, i) => (
                <div key={r.name} style={{ fontSize: '0.86rem', marginBottom: 6,
                  color: r.isMe ? '#FAC775' : '#e8eef7', fontWeight: r.isMe ? 700 : 400 }}>
                  {i + 1}. {r.isMe ? 'Ви' : r.name}
                </div>
              ))}
            </RankBoard>
          )}

          {/* ПОЯСНЕННЯ ПІД ДОШКАМИ (17.09.2026).
              Три рейтинги поруч читалися як одне «місце автора», і питання
              «як мене озвучать» лишалося без відповіді. Тут єдине джерело
              правди для автора: що на що впливає, скільки коштує голос і
              що саме він може зробити. Цифри беруться з POINTS і VOTE_COST —
              якщо їх змінять у lib/points.ts чи lib/voice-queue.ts, текст
              треба поправити разом. */}
          <section style={{
            marginBottom: 16, padding: '14px 16px 12px', borderRadius: 12,
            background: 'rgba(8,20,38,0.45)',
            border: '1px solid rgba(143,163,196,0.22)',
            color: '#c9d6e6', fontSize: '0.86rem', lineHeight: 1.7,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <span style={{ width: 4, height: 20, borderRadius: 2, background: '#8FA3C4', flex: '0 0 auto' }} />
              <h3 style={{
                margin: 0, color: '#FFF8EE', fontWeight: 800,
                fontSize: '1.05rem', lineHeight: 1.2, letterSpacing: '0.01em',
              }}>
                Що на що впливає
              </h3>
            </div>

            <p style={{ margin: '0 0 10px' }}>
              <strong>Правило черги.</strong>{' '}
              Спершу голоси: твір із двома голосами стоїть вище за твір з одним,
              скільки б його не читали. Серед творів з однаковою кількістю голосів
              вище той, кого більше дочитали. Сьогодні голос на платформі майже
              скрізь нуль, тож порядок фактично задають дочитування — але щойно
              голоси підуть, вони переважать.
            </p>

            <p style={{ margin: '0 0 10px' }}>
              <strong style={{ color: '#FAC775' }}>Голоси.</strong>{' '}
              Один читач може віддати за
              твір один голос, і голос коштує йому {VOTE_COST} балів. Бали читач
              заробляє читанням: {POINTS.read} за дочитаний текст, {POINTS.streak} за
              день поспіль, {POINTS.review} за відгук, {POINTS.survey} за опитування,
              плюс бали за приведеного друга. Тобто голос — це приблизно п&apos;ять
              дочитаних текстів.
            </p>

            <p style={{ margin: '0 0 10px' }}>
              <strong style={{ color: '#5FB3C4' }}>«Що набирає зараз»</strong>{' '}
              — та сама величина, лише за останні сім днів. Це єдина дошка, де
              новий твір може стати першим, і найшвидший спосіб побачити, чи
              спрацював ваш допис у соцмережах.
            </p>

            <p style={{ margin: '0 0 10px' }}>
              <strong style={{ color: '#97C459' }}>Дочитування.</strong>{' '}
              Дочитування зараховується, коли
              читач довів текст щонайменше до 70% і провів на сторінці понад
              15 секунд; один читач дає одне зарахування за твір на добу. Відкриття
              сторінки не рахується, власні відкриття автора теж ні. Це та сама
              величина, за якою рахується винагорода за договором.
            </p>

            <p style={{ margin: '0 0 10px' }}>
              <strong>Хто взагалі бере участь у голосуванні.</strong>{' '}
              Усі опубліковані твори авторів, які підписали згоду. Уже озвучені
              з черги зникають. Автори, які згоду відкликали, не беруть участі:
              озвучувати їх ми не маємо права.
            </p>

            <p style={{ margin: '0 0 10px' }}>
              <strong>Як просунути свій твір уперед.</strong>{' '}
              Спосіб один — привести читачів. Редакція місць у черзі не роздає і
              порядок не міняє: ні за стаж, ні за кількість творів, ні на прохання.
              Розкажіть про свою історію там, де вас уже читають, — кожен новий
              читач, який дочитає кілька текстів, отримає голос і зможе віддати
              його саме за вас. Готовий допис для соцмереж є вище в кабінеті.
            </p>

            {/* ІНСТРУКЦІЯ ДЛЯ ЧИТАЧА, а не для автора (17.09.2026).
                Автор питає «як мене озвучать», але зробити сам він може одне —
                пояснити механіку своїм читачам. Доти ці кроки жили лише на
                /cherga, куди читач не зайде, поки хтось його не покличе. */}
            <div style={{
              margin: '0 0 12px', padding: '10px 12px', borderRadius: 10,
              background: 'rgba(143,163,196,0.10)',
            }}>
              <div style={{ color: '#f5f0e8', fontWeight: 700, marginBottom: 6 }}>
                Як читач голосує — перекажіть це своїм читачам
              </div>
              <ol style={{ margin: 0, paddingLeft: '1.1rem' }}>
                <li style={{ marginBottom: 4 }}>
                  Зареєструватися на сайті. Без акаунта бали не нараховуються й голос не зарахується.
                </li>
                <li style={{ marginBottom: 4 }}>
                  Читати. {POINTS.read} балів за дочитаний текст, {POINTS.streak} за читання
                  кілька днів поспіль, {POINTS.review} за відгук, {POINTS.survey} за опитування,
                  плюс бали за друга, який прийшов за запрошенням.
                </li>
                <li style={{ marginBottom: 4 }}>
                  Відкрити сторінку{' '}
                  <a href="/cherga" style={{ color: '#FAC775' }}>balabony.com/cherga</a>,
                  вибрати зі списку автора, а потім його твір.
                </li>
                <li>
                  Натиснути «Проголосувати»: спишеться {VOTE_COST} балів. За кожен твір —
                  один раз, тож голоси варто розкласти на кілька текстів.
                </li>
              </ol>
              <div style={{ color: '#9fb0c6', marginTop: 6 }}>
                Коротко: приблизно п&apos;ять дочитаних текстів — один голос.
              </div>
            </div>

            <p style={{ margin: 0, color: '#9fb0c6' }}>
              Коштів на озвучення зараз немає — ми про це казали чесно. Черга
              потрібна, щоб у день, коли гроші з&apos;являться, не вирішувала
              редакція.
            </p>
          </section>

          <a
            href="/cherga"
            style={{
              display: 'inline-block', padding: '0.55rem 1rem', borderRadius: 8,
              background: 'transparent', color: '#FAC775', fontWeight: 700,
              textDecoration: 'none', fontSize: '0.92rem',
              border: '1px solid rgba(239,159,39,0.5)',
            }}
          >
            Уся черга й голосування →
          </a>
        </div>

        <AuthorProfileEditor
          initialAvatar={profile.avatar_url ?? null}
          initialBio={profile.bio ?? null}
          initialPosition={profile.avatar_position ?? null}
          hasSource={Boolean(profile.avatar_source_url)}
          displayName={realPen(profile.pen_name) || profile.display_name || 'Автор'}
          initialHidden={profile.hide_from_directory ?? false}
        />

        {/* 07.11.2026: автори не могли знайти посилання на свою сторінку. */}
        {myName && (
          <div style={{
            border: '1px solid rgba(239,159,39,0.45)', borderRadius: 12,
            padding: '12px 16px', margin: '0 0 1.5rem',
          }}>
            <div style={{ fontWeight: 700, marginBottom: 4 }}>Ваша сторінка автора</div>
            <a href={`/avtor/${authorSlug(myName)}`} style={{ color: '#FAC775', wordBreak: 'break-all' }}>
              {`https://balabony.com/avtor/${authorSlug(myName)}`}
            </a>
            <div style={{ fontSize: '0.85rem', opacity: 0.75, marginTop: 4 }}>
              Якщо змінити ім&apos;я чи псевдонім у профілі, адреса сторінки теж зміниться.
            </div>
            <CopyLinkButton url={`https://balabony.com/avtor/${authorSlug(myName)}`} />
          </div>
        )}

        {/* Конкурси — усі активні, з дедлайнами. Компонент рахує дні в браузері. */}
        <ContestCountdown />

        {/* Намір узяти участь. Стоїть ОДРАЗУ під анонсами: автор щойно
            побачив конкурси й строки — саме тут відповідь має сенс. */}
        <ContestIntent />

        {/* 01.12.2026: заклик читати колег у «П'яти вечорах», до 08.12.2026 */}
        <ContestSupportNote />

        {/* 18.09.2026, рішення Богдана: це пояснення — у кабінеті, а НЕ листом
            (листи йшли щодня, почалися відписки). Правило заліку — у
            lib/contest-reads.ts: рахуються лише читачі з акаунтом. */}
        <div style={{
          background: 'rgba(239,159,39,0.10)',
          border: '1px solid rgba(239,159,39,0.45)',
          borderRadius: 12, padding: '12px 16px', margin: '0 0 1.5rem',
          color: '#f5f0e8', fontSize: '0.95rem', lineHeight: 1.6,
        }}>
          <strong style={{ color: BRAND.amber }}>Для конкурсу:</strong> у залік ідуть лише прочитання
          читачів, які <strong>увійшли на сайт</strong>. Вхід займає хвилину — пошта й код із
          листа, без пароля, або Google. Ділитися найкраще кнопкою «Поділитися» біля твору:
          у ній ваше особисте посилання, і ми бачимо, кого привели саме ви.
          {/* Програма просування, рішення Богдана 18.09.2026. Нагороди — лише те,
              що редакція реально дає щомісяця. Конкурсні твори — тільки після
              підсумків: просування додає прочитань, а конкурс рахує прочитання.
              Хто лідирує — /admin/chytachi, блок «Хто приводить читачів». */}
          {/* Виділено окремим кольором і жирним — на прохання Богдана 18.09.2026. */}
          <div style={{
            marginTop: 12, padding: '10px 14px', borderRadius: 10,
            background: 'rgba(34,197,94,0.14)', border: '1px solid rgba(34,197,94,0.55)',
            color: '#bbf7d0', fontWeight: 700,
          }}>
            <span style={{ color: '#4ade80', fontWeight: 800 }}>Просуваємо тих, хто приводить читачів.</span>{' '}
            Щомісяця троє авторів, які привели найбільше нових читачів за своїм посиланням,
            отримують від Балабонів кілька днів на головній сторінці, допис про себе в наших
            соцмережах і згадку в розсилці. Рахуємо читачів, які зареєструвалися й дочитали твір.
            Конкурсні твори просуваємо лише після підсумків конкурсу.
            <div style={{ marginTop: 8, fontWeight: 600, color: '#dcfce7' }}>
              Як ми це бачимо: у кожному посиланні з кнопки «Поділитися» є ваш особистий код.
              Коли читач приходить за ним, реєструється й дочитує твір, наша аналітика
              зараховує його саме вам — не за кліки, а за реальних читачів.
            </div>
            {/* Два числа, бо відбір — за другим. Одне число «привели» обіцяло б
                більше, ніж ми рахуємо (вирівняно 18.09.2026). */}
            <div style={{ marginTop: 8, color: '#4ade80', fontWeight: 800 }}>
              Зареєструвалися за вашим посиланням: {myInvited}
            </div>
            <div style={{ marginTop: 2, color: '#4ade80', fontWeight: 800 }}>
              З них дочитали твір: {myInvitedFinished} — саме це число враховуємо у відборі
            </div>
          </div>
        </div>

        {/* Публікація в газеті — це просування, а не другий гонорар.
            Автор має знати це до того, як подасться на конкурс. */}
        <div style={{
          background: 'rgba(239,159,39,0.07)',
          border: '1px solid rgba(239,159,39,0.22)',
          borderRadius: 12, padding: '0.95rem 1.3rem', marginBottom: '1.5rem',
          color: 'rgba(255,255,255,0.8)', fontSize: '0.9rem', lineHeight: 1.6,
        }}>
          <strong style={{ color: BRAND.amber, fontWeight: 700 }}>Про публікацію в газеті.</strong>{' '}
          Історії переможців друкуються в газеті «Життя» разом із QR-кодом, що веде
          на вашу сторінку тут, на Балабонах. Це просування, а не другий гонорар:
          газета за публікацію нічого не виплачує, і саме тому вона й безкоштовна для вас.
          Газета виходить щотижня і поширюється по всій Україні через Укрпошту.
          Читач, який відсканував код, приходить на платформу й читає далі — а прочитання
          вже нараховуються вам за вашою ставкою.
        </div>

        {/* Формат і читач. Автори питали, що саме писати — тепер відповідь
            стоїть у кабінеті, а не тільки в листах. */}
        <div style={{
          background: BRAND.navyCard, borderRadius: 14,
          padding: '1.1rem 1.5rem', marginBottom: '1.5rem',
          border: '1px solid rgba(239,159,39,0.25)',
          color: 'rgba(255,255,255,0.85)', fontSize: '0.93rem', lineHeight: 1.65,
        }}>
          <div style={{
            fontSize: '0.85rem', color: BRAND.amber, fontWeight: 700,
            letterSpacing: 1, textTransform: 'uppercase', marginBottom: '0.6rem',
          }}>
            Що ми шукаємо
          </div>

          <p style={{ margin: '0 0 0.7rem' }}>
            <strong style={{ color: 'white' }}>Формат.</strong> Платформа будується навколо
            серіалів. Одна серія — приблизно 1500 слів: саме такий обсяг читається за раз,
            без відкладання «на потім». Окремі історії теж потрібні, але серіал дає те, чого
            окрема історія дати не може — читач повертається наступного тижня, і його
            повернення нараховується вам.
          </p>

          <p style={{ margin: '0 0 0.7rem' }}>
            <strong style={{ color: 'white' }}>Читач.</strong> Переважно жінка. Найкраще
            заходять історії, де є героїня, у якій читачка впізнає себе: та, що зараз щось
            вирішує у власному житті — робота, стосунки, діти, гроші, вибір між своїм і чужим.
            Не обов&apos;язково молода і не обов&apos;язково міська. Важливо, щоб вона була жива
            і щоб її рішення щось коштувало.
          </p>

          <p style={{ margin: 0 }}>
            <strong style={{ color: 'white' }}>Гачок.</strong> У серіалі кожна серія має
            закінчуватися так, щоб хотілося наступної. Ми міряємо не перегляди, а доходимість:
            скільки людей дочитали до кінця і скільки повернулися. За цим же визначаємо
            переможців конкурсів.
          </p>
        </div>

        {/* Умови співпраці */}
        <div style={{ background: BRAND.navyCard, color: 'white', borderRadius: 14, padding: '1.1rem 1.5rem', marginBottom: '1.5rem', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', border: '1px solid rgba(239,159,39,0.25)' }}>
          <div>
            <div style={{ fontSize: '0.85rem', opacity: 0.7 }}>Ваші умови</div>
            <div style={{ fontFamily: SERIF, fontSize: '1.25rem', fontWeight: 700, color: BRAND.amber }}>
              {profile.is_fop ? 'Автор-ФОП · 50%' : 'Без ФОП · 40%'}
            </div>
          </div>
          <div style={{ fontSize: '0.85rem', opacity: 0.85, maxWidth: 420 }}>
            {profile.is_fop
              ? 'Половина доходу з ваших історій — ваша. Податки ви сплачуєте самостійно.'
              : '40% доходу з ваших історій — ваші. Податки сплачує платформа.'}
          </div>
        </div>

        {/* Зведення */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
          <div style={card}><div style={statNum}>{published}</div><div style={statLabel}>опубліковано історій</div></div>
          {/* Підписи виправлено 16.09.2026. Було навпаки: reads_total стояв під
              словом «прочитань», хоча це ВІДКРИТТЯ. За п. 1.5 договору
              прочитанням вважається 70% обсягу плюс час — у базі це
              reads_completed. Автор бачив 627 «прочитань» там, де за договором
              їх 141, і саме за цим числом він рахуватиме свою винагороду. */}
          <div style={card}><div style={statNum}>{totalCompleted}</div><div style={statLabel}>прочитань (п. 1.5)</div></div>
          <div style={card}><div style={statNum}>{totalReads}</div><div style={statLabel}>відкриттів</div></div>
          <div style={card}><div style={statNum}>{followers}</div><div style={statLabel}>читачів стежать</div></div>
          <div style={{ ...card, background: BRAND.amber }}>
            <div style={{ ...statNum, color: BRAND.ink }}>{uah(balance.balance)} ₴</div>
            <div style={{ ...statLabel, color: 'rgba(28,25,23,0.7)' }}>баланс до виплати</div>
          </div>
        </div>

        {/* Деталі балансу */}
        <div style={{ background: BRAND.cream, borderRadius: 14, padding: '1.1rem 1.5rem', marginBottom: '1.5rem', display: 'flex', flexWrap: 'wrap', gap: '2rem', boxShadow: '0 10px 30px rgba(0,0,0,0.25)' }}>
          <div><div style={statLabel}>Нараховано всього</div><div style={{ fontWeight: 700, color: BRAND.ink }}>{uah(balance.total_accrued)} ₴</div></div>
          <div><div style={statLabel}>Виплачено</div><div style={{ fontWeight: 700, color: BRAND.ink }}>{uah(balance.total_paid)} ₴</div></div>
          <div><div style={statLabel}>До виплати</div><div style={{ fontWeight: 700, color: BRAND.amberDark }}>{uah(balance.balance)} ₴</div></div>
        </div>

        {/* РЯДОК ПІД БАЛАНСОМ (17.09.2026).

            Плашка вгорі каже, що виплат не буде до 2027 року, а тут автор
            бачить конкретну суму «До виплати». Дві сторінки прокрутки між
            ними — і два твердження виглядають як суперечність: або він не
            помітив плашки, або вирішив, що гроші вже мали прийти.
            Те саме речення поруч із самим числом знімає питання. */}
        <p style={{ fontSize: '0.85rem', color: '#b9c6db', lineHeight: 1.6, margin: '-0.9rem 0 1.5rem' }}>
          Зараз платформа безкоштовна, виплат немає. Суми тут — це нарахування за
          механікою договору, а не гроші до перерахунку. Виплати можливі лише після
          переходу до платної моделі.
        </p>

        {/* Список історій */}
        <div style={{ background: BRAND.cream, borderRadius: 14, overflow: 'hidden', boxShadow: '0 10px 30px rgba(0,0,0,0.25)' }}>
          <div style={{ padding: '1rem 1.5rem', borderBottom: `1px solid ${BRAND.line}`, fontFamily: SERIF, fontWeight: 700, fontSize: '1.2rem', color: BRAND.amber }}>
            Мої історії ({stories.length})
          </div>

          {stories.length === 0 ? (
            <div style={{ padding: '2rem 1.5rem', color: BRAND.muted, textAlign: 'center' }}>
              Поки що до вашого профілю не прив&apos;язано жодної історії.
            </div>
          ) : (
            <div>
              {/* Пошук і фільтр. Показуємо лише коли творів справді багато:
                  при трьох історіях поле пошуку — зайвий елемент. */}
              {stories.length >= 2 && <WorksFilter total={stories.length} showSearch={stories.length >= 8} />}

              {seriesCovers.map(([title, eps]) => (
                <AuthorSeriesCovers key={title} title={title} episodes={eps} />
              ))}
              {groups.map((g) => (
                <div key={g.key} data-group={g.key}>
                  <div style={{
                    borderTop: `1px solid ${BRAND.line}`,
                    background: 'rgba(143,163,196,0.08)',
                    padding: '0.6rem 1.5rem',
                    fontSize: '0.82rem', fontWeight: 700, letterSpacing: '0.4px',
                    textTransform: 'uppercase', color: BRAND.muted,
                  }}>
                    {g.label} · {g.items.length}
                  </div>

              {g.items.map((s) => (
                <div
                  key={s.content_id}
                  data-work={s.title}
                  data-status={s.status}
                  data-date={dateById.get(s.content_id) ?? ''}
                  style={{ borderTop: `1px solid ${BRAND.line}`, padding: '0.9rem 1.5rem' }}
                >
                  <div style={{ display: 'flex', gap: 10, justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                    <div style={{ color: BRAND.ink, fontWeight: 700, fontSize: '1rem', lineHeight: 1.35, minWidth: 0, flex: '1 1 200px' }}>
                      {s.episode_number != null && (
                        <span style={{ color: BRAND.muted, fontWeight: 700, marginRight: 8 }}>
                          №{s.episode_number}
                        </span>
                      )}
                      {s.title}
                      {s.is_free && (
                        <span style={{ marginLeft: 8, fontSize: '0.7rem', color: '#ef9f27', background: 'rgba(239,159,39,0.18)', border: '1px solid rgba(239,159,39,0.5)', padding: '2px 8px', borderRadius: 999, fontWeight: 700, whiteSpace: 'nowrap' }}>
                          безкоштовна
                        </span>
                      )}
                      {dateById.get(s.content_id) && (
                        <span style={{ display: 'block', marginTop: 3, fontSize: '0.75rem', fontWeight: 500, color: BRAND.muted }}>
                          {pubIds.has(s.content_id) ? 'Опубліковано' : 'Створено'}{' '}
                          {new Date(dateById.get(s.content_id)!).toLocaleDateString('uk-UA')}
                        </span>
                      )}
                    </div>
                    <span style={{
                      flex: 'none', fontSize: '0.72rem', padding: '3px 9px', borderRadius: 999,
                      background: 'rgba(143,163,196,0.15)', border: '1px solid rgba(143,163,196,0.35)', color: '#e8eef7', fontWeight: 700,
                      whiteSpace: 'nowrap', lineHeight: 1.5,
                    }}>
                      {STATUS_LABEL[s.status] || s.status}
                    </span>
                  </div>
                  {STATUS_NEXT[s.status] && (
                    <p style={{ margin: '6px 0 0', fontSize: '0.82rem', color: BRAND.muted, lineHeight: 1.5 }}>
                      {STATUS_NEXT[s.status]}
                    </p>
                  )}
                  <div style={{ display: 'flex', gap: '1.1rem', flexWrap: 'wrap', marginTop: 8, fontSize: '0.88rem', color: '#b9c6db' }}>
                    {/* «Перегляди» прибрано 09.09.2026.

                        Показник рахувався клієнтським трекером (`/api/analytics/track`,
                        подія open/read_start, унікальні сесії) і працював уривками: на
                        весь сайт максимум 30 переглядів, тоді як на одній серії 119
                        прочитань. Поруч із «Прочитаннями», за якими рахується
                        винагорода, це виглядало як помилка в грошах. Замість нього —
                        «Дочитали», яке в базі вже є (reads_completed) і яке автору
                        справді цікаве. Сам лічильник не чіпали: він лишається в базі
                        й в аналітиці. */}
                    <span>Прочитань: <strong style={{ color: BRAND.ink }}>{s.reads_completed}</strong></span>
                    <span>Відкриттів: <strong style={{ color: BRAND.ink }}>{s.reads_total}</strong></span>
                    <span>Дочитування: <strong style={{ color: BRAND.ink }}>{s.avg_read_percentage}%</strong></span>
                    {/* Голоси показуємо лише там, де вони є: нуль біля кожного
                        твору читався б як докір, а не як інформація. */}
                    {(votesById.get(s.content_id) ?? 0) > 0 && (
                      <span>
                        Голосів за озвучення:{' '}
                        <strong style={{ color: BRAND.ink }}>{votesById.get(s.content_id)}</strong>
                      </span>
                    )}
                  </div>
                  <AuthorCoverUpload
                    contentId={s.content_id}
                    initialCover={coverById.get(s.content_id) ?? null}
                  />

                  {/* Подивитися очима читача. Для чернетки це єдиний спосіб
                      перевірити верстку до публікації: сторінка твору показує
                      неопублікований текст авторові й нікому більше. */}
                  {s.slug && (
                    <a
                      href={workPath(s.type, s.slug)}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: 'inline-block', marginTop: 10, marginRight: 8,
                        fontSize: '0.85rem', fontWeight: 700, color: BRAND.amber,
                        textDecoration: 'none', border: '1px solid rgba(239,159,39,0.45)',
                        borderRadius: 8, padding: '7px 13px',
                      }}
                    >
                      {s.status === 'draft' ? 'Переглянути чернетку' : 'Відкрити на сайті'}
                    </a>
                  )}

                  {/* Копіювати посилання — лише для живих творів (approved/published),
                      щоб автор одним кліком кинув лінк у соцмережі чи друзям. */}
                  {(s.status === 'approved' || s.status === 'published') && s.slug && (
                    <CopyLinkButton url={`https://balabony.com${workPath(s.type, s.slug)}`} />
                  )}

                  {/* Готовий допис для соцмереж — тільки для опублікованих:
                      посилання на чернетку читач не відкриє, і поділ ним
                      обернувся б порожньою сторінкою. */}
                  {s.status === 'published' && s.slug && (
                    <ShareWorkTemplate
                      title={s.title}
                      slug={s.slug}
                      type={s.type}
                      refCode={myRefCode}
                      votes={votesById.get(s.content_id) ?? 0}
                    />
                  )}

                  {['draft', 'approved', 'published'].includes(s.status) && (
                    <EditDraftForm contentId={s.content_id} />
                  )}

                  {s.status === 'scheduled' && !hasConsent.has(s.content_id) && (
                    <PublishWorkButton contentId={s.content_id} title={s.title} consentOnly />
                  )}
                  {s.status === 'draft' && (
                    <PublishWorkButton contentId={s.content_id} title={s.title} />
                  )}

                  {/* Видалення — лише для чернеток. Опублікований твір має
                      прочитання, з яких рахується винагорода, і посилання
                      ззовні: зняти його з публікації — розмова з редакцією. */}
                  {s.status === 'draft' && (
                    <DeleteDraftButton contentId={s.content_id} title={s.title} />
                  )}

                  {/* Опублікований твір автор зняти не може — але й шукати
                      пошту редакції не мусить: кнопка надсилає звернення
                      через /api/author/message. */}
                  {s.status === 'published' && (
                    <RequestUnpublishButton
                      contentId={s.content_id}
                      title={s.title}
                      slug={s.slug}
                      type={s.type}
                    />
                  )}

                  <a
                    href={`/author/series/${s.content_id}`}
                    style={{
                      display: 'inline-block', marginTop: 10, fontSize: '0.85rem', fontWeight: 700,
                      color: BRAND.amber, textDecoration: 'none',
                      border: '1px solid rgba(239,159,39,0.45)', borderRadius: 8, padding: '7px 13px',
                    }}
                  >
                    Супровідні тексти →
                  </a>
                </div>
              ))}
                </div>
              ))}
            </div>
          )}
        </div>


        {mine && (
          <div style={{
            background: BRAND.cream,
            border: `1px solid ${BRAND.line}`,
            borderRadius: 14,
            padding: '1.1rem 1.5rem',
            marginBottom: '1.5rem',
          }}>
            <div style={{
              fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.4px',
              textTransform: 'uppercase', color: BRAND.muted, marginBottom: 8,
            }}>
              Ваші показники за весь час
            </div>

            <div style={{ display: 'flex', gap: '1.6rem', flexWrap: 'wrap', alignItems: 'baseline' }}>
              <span style={{ color: BRAND.text, fontSize: '0.95rem' }}>
                Дочитувань: <strong style={{ color: BRAND.ink }}>{mine.reads_completed}</strong>
              </span>
              <span style={{ color: BRAND.text, fontSize: '0.95rem' }}>
                Глибина читання: <strong style={{ color: BRAND.ink }}>{mine.avg_percentage}%</strong>
              </span>
              <span style={{ color: BRAND.amber, fontSize: '0.95rem', fontWeight: 700 }}>
                {myIndex + 1} місце з {ranked.length}
              </span>
            </div>

            <p style={{ color: BRAND.muted, fontSize: '0.82rem', lineHeight: 1.6, margin: '10px 0 0' }}>
              Рахуються прочитання, доведені щонайменше до 70% тексту, за весь час. Публічно на
              сторінці авторів видно лише перші місця — ваше місце бачите тільки ви.{' '}
              <a href="/faq" style={{ color: BRAND.amber }}>Як рахуються дочитування</a>
            </p>
          </div>
        )}

        <AuthorRequisites initial={requisites} />

        {ackNeeded && <AuthorContractAck revision={CONTRACT_REVISION} revisionDate={CONTRACT_REVISION_DATE} />}

        <AuthorContracts contracts={contracts} diiaEnabled={Boolean((process.env.SIGN_SERVICE_URL ?? '').trim())} />

        <AuthorSurvey initial={feedback} />

      <AuthorNewsletter initialOptOut={Boolean(profile.newsletter_opt_out)} />

        <p style={{ margin: '1.25rem 0 0', fontSize: '0.95rem', lineHeight: 1.6 }}>
          <a href="/porady-avtoram" style={{ color: BRAND.amber, fontWeight: 700 }}>Поради редакції: що читають до кінця</a>
          <span style={{ color: 'rgba(255,255,255,0.65)' }}> — довжина, назва, зачин, жанри, серіали.</span>
        </p>

        <AuthorMessageForm />

        <div style={{ marginTop: '1.5rem' }}>
          <NarrationOrderForm />
        </div>

        <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: '0.8rem', marginTop: '1rem', lineHeight: 1.5 }}>
          Нарахування з&apos;являються після оплат читачів за ваші історії. Виплати —
          за умовами угоди автора. Питання: <a href="/contacts" style={{ color: BRAND.amber }}>напишіть редакції</a>.
        </p>
      </div>
    </main>
  )
}
