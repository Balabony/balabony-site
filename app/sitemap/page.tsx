import type { Metadata } from 'next'
import Breadcrumbs from '@/app/components/Breadcrumbs'

const GOLD      = '#ef9f27'
const NAVY_DEEP = '#0a1628'
const NAVY      = '#0f1e3a'
const FONT      = "'Montserrat', Arial, sans-serif"
const SERIF     = "'Lora', Georgia, serif"

export const metadata: Metadata = {
  title: 'Карта сайту · Балабони',
  description: 'Повна навігація сайту Балабони: серії, історії, ігри, документи, контакти.',
  alternates: { canonical: '/sitemap' },
}

interface SitemapLink {
  href:  string
  label: string
  note?: string
}

interface SitemapGroup {
  title: string
  links: SitemapLink[]
}

const GROUPS: SitemapGroup[] = [
  {
    title: 'Читати',
    links: [
      { href: '/',           label: 'Головна',           note: 'Свіжі історії, серії, тарифи' },
      { href: '/episodes',   label: 'Серіал «Балабони»', note: 'Усі випуски' },
      { href: '/tysha',      label: 'Серіал «Тиша»',     note: 'Авторський, 18+' },
      { href: '/episodes',   label: 'Усі серії',         note: 'Повний перелік серій' },
      { href: '/fairytales', label: 'Казки',             note: 'Українські казки' },
      { href: '/stories',    label: 'Історії читачів',   note: 'Реальні авторські історії' },
      { href: '/avtory',     label: 'Автори Балабонів',  note: 'Усі автори з опублікованими творами' },
      { href: '/search',     label: 'Пошук',             note: 'Знайти історію чи автора' },
      { href: '/demo',       label: 'Демо озвучення',    note: 'Зразок озвучення серії' },
      { href: '/holosy',     label: 'Голоси платформи',  note: 'Озвучені твори, які можна слухати' },
      { href: '/afisha',     label: 'Афіша без барʼєрів', note: 'Вистави й кіно з аудіодескрипцією, субтитрами, жестовою мовою' },
      { href: '/wolne-lektury', label: 'Wolne Lektury',  note: 'Львів і Галичина у вільних текстах' },
      { href: '/reytyng',    label: 'Рейтинг',           note: 'Найпопулярніші твори' },
    ],
  },
  {
    title: 'Конкурси',
    links: [
      { href: '/konkursy',                     label: 'Літературні конкурси',      note: 'Старт 25 листопада 2026' },
      { href: '/konkursy#dovha-istoriya',      label: '«Це довга історія»',        note: 'Серіальний, 10 серій за 10 тижнів, з головним призом' },
      { href: '/konkursy#rozghin',             label: '«Розгін»',                  note: 'Найкоротша дистанція' },
      { href: '/konkursy#odyn-den',            label: '«Один день, який усе змінив»', note: 'Коротка проза до 1500 слів' },
      { href: '/konkursy#z-viterczem',         label: '«З вітерцем»',              note: 'Гумористична історія' },
    ],
  },
  {
    title: 'Ігри та мова',
    links: [
      { href: '/games',         label: 'Ігри онлайн',         note: 'Пам’ять, увага, мислення' },
      { href: '/moia-ukraina',  label: 'Моя Україна на мапі', note: 'Гра для школярів про міста, історію й памʼять України' },
      { href: '/games/flash',        label: 'Що промайнуло?',      note: 'Швидкість сприйняття' },
      { href: '/games/attention',    label: 'Подвійна увага',      note: 'Розділена увага' },
      { href: '/games/maze',         label: 'Лабіринт',            note: 'Просторове мислення' },
      { href: '/games/memory-order', label: 'Запам’ятай порядок',  note: 'Робоча пам’ять' },
      { href: '/games/digits',       label: 'Цифри навпаки',       note: 'Ряд цифр у зворотному порядку' },
      { href: '/games/fluency',      label: 'Назви якнайбільше',   note: 'Словесна побіжність' },
      { href: '/games/rhythm',       label: 'Ритм і вибір',        note: 'Увага й самоконтроль' },
      { href: '/games/colors',       label: 'Який колір?',         note: 'Зосередженість' },
      { href: '/games/pairs',        label: 'Знайди пару',         note: 'Зорова пам’ять' },
      { href: '/games/chess',        label: 'Шахи',                note: 'Проти машини або вдвох' },
      { href: '/games/checkers',     label: 'Шашки',               note: 'Проти машини або вдвох' },
      { href: '/games/domino',       label: 'Доміно',              note: 'Центрове, три рівні' },
      { href: '/games/sudoku',       label: 'Судоку',              note: 'Логічна головоломка, три рівні' },
      { href: '/games/narde',        label: 'Довгі нарди',         note: 'Проти машини, три рівні' },
      { href: '/pravopys',           label: 'Правопис',               note: 'Правопис української мови 2026' },
      { href: '/pravopys/uchnyam',   label: 'Правопис для учнів',     note: 'Правила 5–9 клас, підказки й мінітести' },
      { href: '/pravopys/studentam', label: 'Правопис для студентів', note: 'Правила з § стандарту, підготовка до НМТ' },
    ],
  },
  {
    title: 'Доступ і подарунки',
    links: [
      { href: '/peredplata', label: 'Передплата',  note: 'Тарифи й доступ до всіх історій' },
      { href: '/pidtrymaty', label: 'Підтримайте Балабонів', note: 'Добровільна пожертва на діяльність ГО' },
      { href: '/free', label: 'Безкоштовно',  note: 'Безкоштовний доступ' },
      { href: '/gift', label: 'Подарунок',    note: 'Подарункова підписка' },
      { href: '/faq',  label: 'Часті питання', note: 'Відповіді про доступ, тарифи й пільги' },
      { href: '/bonusy', label: 'Бонусна програма', note: 'Бали, рівні, календар у подарунок' },
    ],
  },
  {
    title: 'Календарі',
    links: [
      { href: '/kalendar',      label: 'Календар-планувальник 2027', note: 'Друкований А3 на пружині, подарунок найкращим авторам' },
      { href: '/kalendar-2027', label: 'Календар 2027 роздрукувати', note: 'Три макети А4 у PDF, безкоштовно' },
      { href: '/kalendar-2027/na-odnomu-arkushi', label: 'На одному аркуші', note: 'Два макети без картинок — альбомний і книжковий' },
      { href: '/kalendar-2027/dytiachyi',         label: 'Дитячий, з котиком', note: 'А4 альбомний, для дитячої кімнати' },
    ],
  },
  {
    title: 'Підтримка та інклюзія',
    links: [
      { href: '/support',           label: 'Підтримати ініціативу',    note: 'UA · EN · DE донати' },
      { href: '/support?lang=en',   label: 'Donate (English)',         note: 'For international donors' },
      { href: '/support?lang=de',   label: 'Spenden (Deutsch)',        note: 'Für internationale Spenden' },
      { href: '/accessibility',     label: 'Доступність',              note: 'Налаштування шрифту і тем' },
      { href: '/inclusivevoice',    label: 'InclusiveVoice',           note: 'Голосовий інструмент доступності' },
    ],
  },
  {
    title: 'Для авторів',
    links: [
      { href: '/become-author', label: 'Стати автором',      note: 'умови співпраці 50%/40%' },
      { href: '/konkursy',      label: 'Конкурси для авторів', note: 'Призи, публікація в газетах' },
      { href: '/legal/author-contract', label: 'Умови договору', note: 'Ставки й порядок виплат' },
    ],
  },
  {
    title: 'Про нас і зв\'язок',
    links: [
      { href: '/pro-balabony', label: 'Про проєкт', note: 'UA · EN' },
      { href: '/about',    label: 'Про автора' },
      { href: '/vydannya', label: 'Друковані видання',  note: 'Газети' },
      { href: '/contacts', label: 'Контакти',           note: 'Контактні дані та звернення' },
      { href: '/survey',   label: 'Опитування',         note: 'Поділіться думкою' },
    ],
  },
  {
    title: 'Акаунт',
    links: [
      { href: '/profile',          label: 'Профіль',        note: 'Кабінет користувача' },
      { href: '/moi-avtory',       label: 'Мої автори',     note: 'Автори, за якими стежите' },
      { href: '/author/dashboard', label: 'Кабінет автора', note: 'Твори, статистика, виплати' },
      { href: '/login',            label: 'Вхід',           note: 'Увійти / зареєструватись' },
    ],
  },
  {
    title: 'Юридичні документи',
    links: [
      { href: '/legal/terms',           label: 'Угода користувача' },
      { href: '/legal/privacy',         label: 'Політика конфіденційності' },
      { href: '/legal/offer',           label: 'Публічна оферта' },
      { href: '/legal/child-safety',    label: 'Дитяча безпека' },
      { href: '/legal/refund',          label: 'Повернення коштів' },
      { href: '/legal/cookies',         label: 'Файли cookie' },
      { href: '/legal/author-contract', label: 'Договір з автором' },
    ],
  },
]

export default function SitemapPage() {
  return (
    <main style={{
      background: NAVY_DEEP,
      color: '#f5f0e8',
      fontFamily: FONT,
    }}>
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '40px 20px 80px' }}>

        <Breadcrumbs items={[{ label: 'Карта сайту' }]} />

        <h1 style={{
          fontFamily: SERIF,
          fontSize: 'clamp(28px, 5vw, 38px)',
          fontWeight: 700,
          color: '#f5f0e8',
          margin: '0 0 8px',
          lineHeight: 1.2,
        }}>
          Карта сайту
        </h1>

        <p style={{
          fontSize: 20,
          color: '#8899bb',
          lineHeight: 1.6,
          margin: '0 0 40px',
          maxWidth: 640,
        }}>
          Повна навігація по сторінках Балабонів. Якщо щось загубили — тут точно знайдеться.
        </p>

        {/* групи карток */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: 20,
        }}>
          {GROUPS.map((group, idx) => (
            <section
              key={idx}
              style={{
                background: NAVY,
                border: `1px solid ${GOLD}33`,
                borderRadius: 16,
                padding: '24px 22px',
              }}
            >
              <h2 style={{
                fontSize: 17,
                fontWeight: 700,
                color: GOLD,
                textTransform: 'uppercase',
                letterSpacing: 1.5,
                margin: '0 0 18px',
                fontFamily: FONT,
              }}>
                {group.title}
              </h2>

              <ul style={{
                listStyle: 'none',
                padding: 0,
                margin: 0,
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
              }}>
                {group.links.map((link, lidx) => (
                  <li key={lidx}>
                    <a
                      href={link.href}
                      style={{
                        display: 'block',
                        padding: '10px 12px',
                        margin: '0 -12px',
                        borderRadius: 8,
                        textDecoration: 'none',
                        transition: 'background 0.15s',
                      }}
                    >
                      <div style={{
                        fontSize: 21,
                        fontWeight: 600,
                        color: '#f5f0e8',
                        marginBottom: link.note ? 4 : 0,
                      }}>
                        {link.label}
                      </div>
                      {link.note && (
                        <div style={{
                          fontSize: 16,
                          color: '#8899bb',
                          lineHeight: 1.45,
                        }}>
                          {link.note}
                        </div>
                      )}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        {/* Подвал з поверненням на головну */}
        <div style={{
          marginTop: 48,
          paddingTop: 28,
          borderTop: '0.5px solid rgba(255,255,255,0.08)',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 16,
        }}>
          <a
            href="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '10px 20px',
              background: `${GOLD}18`,
              border: `1px solid ${GOLD}44`,
              borderRadius: 10,
              color: GOLD,
              fontSize: 16,
              fontWeight: 700,
              textDecoration: 'none',
              fontFamily: FONT,
            }}
          >
            На головну →
          </a>
        </div>

      </div>
    </main>
  )
}
