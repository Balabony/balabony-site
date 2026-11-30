// =============================================================================
// РОЗДІЛИ АДМІНКИ — ЄДИНЕ ДЖЕРЕЛО ПРАВДИ
//
// Досі перелік розділів жив у двох місцях: у шапці (AdminHeader) і на головній
// (/admin). Через це шапка відставала: у ній було одинадцять пунктів, а всього
// розділів двадцять три. Тепер список один, а обидві сторінки читають його
// звідси.
//
// Додаєте новий розділ — вписуєте ЛИШЕ сюди. Якщо він має бути ще й окремою
// кнопкою в шапці, поставте quick: true (таких небагато, бо місця в рядку
// обмаль). Решта завжди доступна в шапці через кнопку «Ще».
// =============================================================================

export type AdminItem = {
  href: string
  label: string
  note: string
  /** Показувати окремою кнопкою в шапці, а не лише у списку «Ще». */
  quick?: boolean
  /** Коротша назва для кнопки в шапці, якщо повна задовга. */
  short?: string
}

export type AdminGroup = {
  title: string
  items: AdminItem[]
}

export const ADMIN_GROUPS: AdminGroup[] = [
  {
    title: 'Контент',
    items: [
      { href: '/admin/works',           label: 'Каталог творів',  note: 'Усі твори, включно з чернетками: пошук, статуси, видалення', quick: true, short: 'Твори' },
      { href: '/admin/stories',         label: 'Написання серій',  note: 'Редактор тексту серій «Балабонів» — писати й правити', quick: true, short: 'Писати' },
      { href: '/admin/series-list',     label: 'Усі серії «Балабонів»', note: 'Повний перелік серій за сезонами: обкладинки, перевірка канону', quick: true, short: 'Серії' },
      { href: '/admin/stories1',        label: 'Авторські',      note: 'Твори авторів' },
      { href: '/admin/konkursy',        label: 'Конкурсні заявки', note: 'Що надіслали на конкурси: читати, приймати, відхиляти', quick: true, short: 'Конкурси' },
      { href: '/admin/ocinky-konkursiv', label: 'Оцінки конкурсів',         note: 'По кожному конкурсу: оцінка ШІ, редактора й моя поруч, контакти автора й редактора', quick: true, short: 'Оцінки' },
      { href: '/admin/ocinka-shi',      label: 'Оцінка конкурсних творів ШІ', note: 'Незалежна оцінка кожної вимоги умов конкурсу, граматики й стилістики; редактори її не бачать', short: 'Оцінка ШІ' },
      { href: '/admin/na-redakturi',    label: 'На редактурі',   note: 'Черга текстів у роботі' },
      { href: '/admin/editorial',       label: 'Редакція',       note: 'Редакційний розділ' },
      { href: '/admin/cover-position',  label: 'Обкладинки',      note: 'Кадр і ревізія обкладинок в одному: підгонка рамки мишею і перегляд оригіналів великим планом', quick: true, short: 'Кадр' },
      { href: '/admin/genres',          label: 'Жанри',                 note: 'Довідник жанрів творів' },
      { href: '/admin/compress-covers', label: 'Стиснення обкладинок',  note: 'Пакетне зменшення ваги картинок' },
      { href: '/admin/rozklad',         label: 'Розклад публікацій', note: 'Вівторок і пʼятниця о 18:00 — що на які дати призначено', quick: true, short: 'Розклад' },
      { href: '/admin/bez-opysu',       label: 'Описи для ukr.net',  note: 'Історії без опису не потрапляють у стрічку ukr.net — дописати тут', quick: true, short: 'Описи' },
      { href: '/admin/shorts',          label: 'Шорти',              note: 'Готові тексти гачків для роликів: копіювання, кадр 9:16, тривалість озвучення' },
      { href: '/admin/afisha',          label: 'Афіша без барʼєрів', note: 'Вставити лист-анонс (кіно, вистави) — ШІ розкладе по полях, ви перевіряєте й публікуєте', quick: true, short: 'Афіша' },
    ],
  },
  {
    title: 'Тиша',
    items: [
      { href: '/admin/tysha',        label: 'Серії «Тиші»',      note: 'Майстерня серіалу' },
      { href: '/admin/tysha-covers', label: 'Обкладинки «Тиші»', note: 'Генерація обкладинок' },
    ],
  },
  {
    title: 'Автори й договори',
    items: [
      { href: '/admin/shi-perevirka',   label: 'Перевірка стилю (ШІ)',         note: 'Ознаки можливого використання ШІ: цифри, цитати, запитання до автора', quick: true, short: 'ШІ-перевірка' },
      { href: '/admin/oliudnennia',     label: 'Олюднення тексту',             note: 'Редактура ВЛАСНИХ текстів редакції за 10 ознаками ШІ-перевірки; індекс до і після. Не для творів авторів', short: 'Олюднення' },
      { href: '/admin/zayavky-avtoriv', label: 'Заявки авторів',               note: 'Пробні історії з форми «Стати автором»: читати, приймати, відхиляти', quick: true, short: 'Заявки' },
      { href: '/admin/authors',         label: 'Заведення авторів',            note: 'Кабінет автора і запис згоди',   quick: true, short: 'Автори' },
      { href: '/admin/author-accounts', label: 'Кабінети авторів',             note: 'Хто заходив, реквізити, договори', quick: true, short: 'Кабінети' },
      { href: '/admin/link-authors',    label: 'Привʼязка авторів',            note: 'Архівні твори → профіль автора', quick: true, short: 'Привʼязка' },
      { href: '/admin/sync-works',      label: 'Перелік творів за договорами', note: 'Додаток № 1. Чернетки не бере',  quick: true, short: 'Перелік творів' },
      { href: '/admin/author-messages', label: 'Звернення авторів',            note: 'Листи з кабінетів авторів', quick: true, short: 'Звернення' },
      { href: '/admin/correspondence',  label: 'Реєстр листування',            note: 'Вхідні й вихідні листи авторів, строки відповіді 14 і 30 днів', short: 'Листування' },
      { href: '/admin/notify',          label: 'Сповістити підписників',       note: 'Лист тим, хто стежить за автором — вручну на конкретний твір', short: 'Сповіщення' },
      { href: '/admin/editors',         label: 'Редактори',                    note: 'Доступи редакційної команди' },
      { href: '/admin/withdraw-author', label: 'Зняття творів автора',         note: 'АВАРІЙНЕ: знімає з сайту всі твори автора, який відкликав згоду', short: 'Зняття' },
    ],
  },
  {
    title: 'Перевірка й аналітика',
    items: [
      { href: '/admin/review',             label: 'AI-Перегляд',        note: 'Розбір тексту по одному' },
      { href: '/admin/batch-review',       label: 'Пакетний перегляд',  note: 'Те саме гуртом' },
      { href: '/admin/protagonist-report', label: 'Хто головний герой', note: 'Класифікація серій для обкладинок' },
      { href: '/admin/reviews',            label: 'Відгуки',            note: 'Відгуки читачів' },
      { href: '/admin/komentari',         label: 'Коментарі',          note: 'Затримані й оскаржені коментарі' },
      { href: '/admin/analytics',          label: 'Аналітика',          note: 'Перегляди, сесії, доходимість', quick: true },
      { href: '/admin/konversii',          label: 'Конверсії (реклама)', note: 'Підписки, заявки, пожертви, реєстрації — скільки й звідки; відвідування сторінок клубу, календаря, пільги', quick: true, short: 'Конверсії' },
      { href: '/admin/dzherela',          label: 'Джерела й повернення', note: 'Звідки приходять, час на сторінках, повторні візити, команда, серійне читання', quick: true, short: 'Джерела' },
      { href: '/admin/dochytuvannia',      label: 'Дочитуваність',      note: 'Скільки читачів дійшли до кінця — з позицій читання', quick: true, short: 'Дочитуваність' },
      { href: '/admin/kanaly',             label: 'Канали приходу',     note: 'Газета, пошта і банери Storriss: приходи, дочитування, підписки', quick: true, short: 'Канали' },
      { href: '/admin/chytach',            label: 'Шлях читача',        note: 'Що робить читач після першої серії — воронка, жанри, профілі', quick: true, short: 'Читач' },
      { href: '/admin/qr',                 label: 'QR-посилання',       note: 'Куди веде код у газеті. Міняти в неділю ввечері', quick: true, short: 'QR' },
    ],
  },
  {
    title: 'Читачі',
    items: [
      { href: '/admin/chytachi',    label: 'Залогінені читачі', note: 'Хто з акаунтом, чи ростуть реєстрації, хто проходить конкурсний залік', quick: true, short: 'Читачі з акаунтом' },
      { href: '/admin/benefits',    label: 'Пільгові статуси', note: 'Ручні заявки на пільгу — те, що Дія не валідує', quick: true, short: 'Пільги' },
      { href: '/admin/plan-requests', label: 'Груповий доступ',   note: 'Заявки юросіб на корпоративний і бібліотечний пакети', short: 'Групи' },
      { href: '/admin/pidpysnyky',  label: 'Підписники',       note: 'База пошт із блоку під історіями, вивантаження CSV', quick: true, short: 'Підписники' },
    ],
  },
  {
    title: 'Довідники та інструменти',
    items: [
      { href: '/admin/spelling',        label: 'Довідник правопису',   note: 'Статті правопису, чернетка → звірено' },
      { href: '/admin/import-archive',  label: 'Імпорт архіву',        note: 'Завантаження текстів зі Сторріса' },
      { href: '/admin/import-balabony', label: 'Імпорт Балабонів',     note: 'Завантаження серій' },
      { href: '/admin/poses',           label: 'Пози героїв',          note: 'Генератор ілюстрацій Панаса і Гані — еталон обличчя й пози' },
      { href: '/admin/stt-test',        label: 'Розпізнавання голосу', note: 'Перевірка Deepgram' },
    ],
  },
]

/** Плаский список усіх розділів — для пошуку за адресою. */
export const ADMIN_ITEMS: AdminItem[] = ADMIN_GROUPS.flatMap(g => g.items)

/** Ті, що виносяться окремими кнопками в шапку. */
export const ADMIN_QUICK: AdminItem[] = ADMIN_ITEMS.filter(i => i.quick)
