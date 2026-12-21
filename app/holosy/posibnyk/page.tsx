import type { Metadata } from 'next'
import Link from 'next/link'
import type { ReactNode } from 'react'
import Header from '../../components/Header'
import Footer from '../../components/Footer'
import { ThemeProvider } from '../../context/ThemeContext'

// 21.12.2026: методичний посібник за проєктом uCare «Голоси, які вони можуть почути».
// Текст погоджено з Назаром (сім правок у чаті). Зміст не міняти без його згоди.

const NAVY_DEEP = '#0a1628'
const GOLD = '#ef9f27'
const TEXT = '#dbe4f0'
const HEAD = '#f5f0e8'
const MUTED = '#a9b8d0'
const FONT = "'Montserrat', Arial, sans-serif"

export const metadata: Metadata = {
  title: 'Як створити доступне українське аудіо — методичний посібник | Балабони',
  description:
    'Практичний посібник для видавців, бібліотек і громадських організацій: як озвучити українську прозу для незрячих і слабозорих. Відбір творів, наголоси, голоси, темп, гучність, чекліст.',
  alternates: {
    canonical: '/holosy/posibnyk',
    languages: { uk: '/holosy/posibnyk', en: '/holosy/guide' },
  },
  openGraph: {
    title: 'Як створити доступне українське аудіо',
    description: 'Методичний посібник за результатами проєкту «Голоси, які вони можуть почути» (грант uCare № 4809).',
    url: '/holosy/posibnyk',
    type: 'article',
  },
}

const linkStyle = { color: GOLD, fontWeight: 600, textDecoration: 'underline', textUnderlineOffset: 3 } as const

function Ext({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} style={{ ...linkStyle, overflowWrap: 'anywhere' }} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  )
}

function H2({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 id={id} style={{ fontSize: 23, fontWeight: 800, color: HEAD, lineHeight: 1.3, margin: '40px 0 14px', scrollMarginTop: 80 }}>
      {children}
    </h2>
  )
}

function H3({ children }: { children: ReactNode }) {
  return <h3 style={{ fontSize: 19, fontWeight: 700, color: HEAD, lineHeight: 1.35, margin: '24px 0 10px' }}>{children}</h3>
}

function P({ children }: { children: ReactNode }) {
  return <p style={{ fontSize: 17, lineHeight: 1.7, color: TEXT, margin: '0 0 14px' }}>{children}</p>
}

function UL({ items }: { items: ReactNode[] }) {
  return (
    <ul style={{ fontSize: 17, lineHeight: 1.7, color: TEXT, margin: '0 0 14px', paddingLeft: 24 }}>
      {items.map((it, i) => (
        <li key={i} style={{ marginBottom: 10 }}>
          {it}
        </li>
      ))}
    </ul>
  )
}

const CONTENTS: { id: string; title: string }[] = [
  { id: 'dlia-koho', title: 'Для кого цей посібник' },
  { id: 'vidbir', title: '1. Відбір творів' },
  { id: 'tekst', title: '2. Підготовка тексту' },
  { id: 'holosy', title: '3. Голоси' },
  { id: 'ozvuchennia', title: '4. Озвучення' },
  { id: 'zvedennia', title: '5. Зведення й перевірка якості' },
  { id: 'publikatsiia', title: '6. Публікація й доступність' },
  { id: 'pomylky', title: '7. Типові помилки' },
  { id: 'cheklist', title: '8. Чекліст на один твір' },
]

const RELATED: { href: string; title: string; note: string }[] = [
  { href: '/holosy', title: 'Українські аудіоісторії', note: 'Твори, озвучені за цим посібником' },
  { href: '/holosy/guide', title: 'English version', note: 'Цей посібник англійською' },
  { href: '/cherga', title: 'Черга на озвучення', note: 'Голосуйте, що озвучити далі' },
  { href: '/accessibility', title: 'Доступність Балабонів', note: 'Як сайт працює з екранним читанням' },
  { href: '/inclusivevoice', title: 'Інклюзивний голос', note: 'Публікація для авторів з інвалідністю' },
  { href: '/vstanovyty', title: 'Застосунок на телефон', note: 'Як встановити Балабони' },
  { href: '/pro-balabony', title: 'Про Балабони', note: 'Хто ми і що робимо' },
]

export default function PosibnykPage() {
  return (
    <ThemeProvider>
      <Header />
      <main style={{ background: NAVY_DEEP, padding: '48px 20px 72px', fontFamily: FONT }}>
        <article style={{ maxWidth: 760, margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 18 }}>
            <nav aria-label="Навігаційний ланцюжок" style={{ fontSize: 14, color: MUTED }}>
              <Link href="/holosy" style={{ color: MUTED, textDecoration: 'underline' }}>
                Аудіоісторії
              </Link>{' '}
              <span aria-hidden="true">›</span> Посібник
            </nav>
            <Link href="/holosy/guide" hrefLang="en" lang="en" style={{ ...linkStyle, fontSize: 15 }}>
              English version
            </Link>
          </div>

          <h1 style={{ fontSize: 32, fontWeight: 800, color: HEAD, lineHeight: 1.22, margin: '0 0 14px' }}>
            Як створити доступне українське аудіо
          </h1>
          <p style={{ fontSize: 18, lineHeight: 1.6, color: TEXT, fontStyle: 'italic', margin: '0 0 14px' }}>
            Методичний посібник за результатами проєкту «Голоси, які вони можуть почути» (грант uCare № 4809)
          </p>
          <p style={{ fontSize: 15.5, lineHeight: 1.65, color: MUTED, margin: '0 0 24px' }}>
            ЛОГО «Інститут громадянського суспільства» та платформа Balabony, грудень 2026. Матеріал можна вільно
            копіювати й використовувати з посиланням на <Link href="/" style={linkStyle}>balabony.com</Link>.
          </p>

          <nav
            aria-label="Зміст посібника"
            style={{
              background: 'linear-gradient(180deg, #11234a 0%, #0f1e3a 100%)',
              border: '1px solid rgba(239,159,39,0.35)',
              borderRadius: 14,
              padding: '18px 20px',
              marginBottom: 8,
            }}
          >
            <h2 style={{ fontSize: 17, fontWeight: 700, color: HEAD, margin: '0 0 8px' }}>Зміст</h2>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, fontSize: 16, lineHeight: 1.9 }}>
              {CONTENTS.map((c) => (
                <li key={c.id}>
                  <a href={`#${c.id}`} style={{ color: TEXT, textDecoration: 'underline', textUnderlineOffset: 3 }}>
                    {c.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <H2 id="dlia-koho">Для кого цей посібник</H2>
          <P>
            Для видавців, бібліотек і громадських організацій, які хочуть озвучити українську прозу для людей, що не
            можуть читати з екрана: незрячих, слабозорих, ветеранів після поранень.
          </P>
          <P>
            У жовтні–грудні 2026 року ми озвучили 65 творів сучасних українських авторів загальною тривалістю 20 годин
            36 хвилин. Усі вони безкоштовно доступні на сторінці{' '}
            <Link href="/holosy" style={linkStyle}>
              https://balabony.com/holosy
            </Link>
            . Нижче описано, як ми це робили, скільки це коштувало і які помилки ми зробили, щоб ви їх не повторювали.
          </P>

          <H2 id="vidbir">1. Відбір творів</H2>
          <UL
            items={[
              'Від кожного автора — один–два окремі твори. Серіали й продовження не беріть: кожен твір має слухатися сам по собі, без знання попередніх частин.',
              'Виключіть тексти, які погано звучать вголос, наприклад схожі на інтерв’ю.',
              'Позначте вік читача (0+, 6+, 12+, 16+, 18+) на сторінці кожного твору: не всі історії дитячі.',
            ]}
          />

          <H2 id="tekst">2. Підготовка тексту</H2>
          <H3>2.1. Грамотність</H3>
          <P>
            Кожен текст перевіряйте на грамотність до озвучення. Виправляйте друкарські помилки, склеєні слова, зайві
            дефіси, що лишилися від переносів: голос прочитає їх так, як написано.
          </P>
          <H3>2.2. Складні слова й наголоси</H3>
          <UL
            items={[
              'Виписуйте слова, де можлива помилка в наголосі: рідкісні слова, діалектизми, імена, назви.',
              <>
                Спершу перевіряйте наголос в онлайн-словниках (ми користувалися{' '}
                <Ext href="https://goroh.pp.ua">goroh.pp.ua</Ext>). До редактора йдуть лише слова, у яких залишився
                сумнів.
              </>,
              'Озвучте всі складні слова одним файлом і проказуйте номер перед кожним словом. Редактор слухає й відповідає за номерами: «3 ок, 5 ні».',
            ]}
          />
          <H3>2.3. Розмітка ролей</H3>
          <P>
            Позначте в тексті, хто говорить: оповідач і кожен персонаж. Внутрішні думки героя, взяті в лапки, озвучує
            голос героя. Текст листів і записок озвучує голос їхнього автора.
          </P>
          <H3>2.4. Іншомовні репліки</H3>
          <P>
            Репліку іншою мовою записуйте цією мовою. Російську фразу, написану українськими літерами, голос прочитає з
            українською вимовою, а для персонажа, що говорить російською, потрібна справжня російська вимова.
          </P>
          <H3>2.5. Вступ і закінчення</H3>
          <P>Кожен запис починайте з назви твору й імені автора. Слово «Кінець.» кажіть лише в кінці дитячих творів.</P>

          <H2 id="holosy">3. Голоси</H2>
          <UL
            items={[
              'Власні голоси. Ми клонували голоси шістьох редакторів і письменників за їхньою письмовою згодою. Зберігайте ці згоди. Налаштуйте так, щоб голос могли використовувати лише ви.',
              'Для ролей, яких немає серед власних голосів (наприклад, окремих чоловічих), ми додавали готові голоси з бібліотеки сервісу.',
              'Стать і вік голосу мають відповідати героєві. Старші жінки — голоси, що звучать старшими (матері, бабусі). Надто молодий голос не ставте на роль батька.',
              'У творі краще 3–4 голоси: більше плутає слухача.',
              'Оповідача обирає редактор. Розподіл ролей надсилайте йому перед записом і починайте запис тільки після його «ок».',
            ]}
          />

          <H2 id="ozvuchennia">4. Озвучення</H2>
          <UL
            items={[
              'Знак наголосу над голосною працює, але не завжди. Якщо голос його ігнорує, підготуйте другий варіант із великою літерою на наголошеній голосній (мурлИкати) і дайте редактору послухати обидва.',
              'Темп: приблизно 118–120 слів за хвилину. Ми перевіряли його на кожному творі: 105 слів за хвилину звучало занадто повільно, а перший наш твір був занадто швидким.',
              'Правки. Кожну виправлену фразу озвучуйте окремо у двох варіантах, редактор обирає. Схвалене вставляйте в запис і повідомляйте точні хвилини змін, щоб редактор слухав лише ці місця.',
            ]}
          />

          <H2 id="zvedennia">5. Зведення й перевірка якості</H2>
          <UL
            items={[
              'Вирівняйте гучність кожного голосу до спільного рівня, потім нормалізуйте весь запис. У нас загальний рівень близько −17,7 LUFS, піки не вище −1,5 dBFS. Жоден герой не має бути помітно тихішим чи гучнішим.',
              'Перед надсиланням виміряйте гучність і темп.',
              'Редактор слухає весь твір: автоматика не гарантує правильного наголосу й інтонації.',
            ]}
          />

          <H2 id="publikatsiia">6. Публікація й доступність</H2>
          <UL
            items={[
              'Розмістіть mp3 на сайті; на сторінці твору — кнопка «Слухати» з тривалістю, вікова позначка, ім’я автора з посиланням на його твори.',
              'Зробіть усі аудіо безкоштовними й без реєстрації: для людей без зору це найпростіший шлях.',
              'Перевірте, що кожен файл відкривається і що тривалість на кнопці збігається з реальною.',
              <>
                Протестуйте з людьми, для яких це робиться. Ми запросили 6 людей з інвалідністю. Висновки:{' '}
                <Ext href="https://lvivdim.com/platforma-audioistorij-balabony-utos-protestuvav/">
                  https://lvivdim.com/platforma-audioistorij-balabony-utos-protestuvav/
                </Ext>
              </>,
            ]}
          />

          <H2 id="pomylky">7. Типові помилки</H2>
          <UL
            items={[
              'Записали весь твір, не дочекавшись підтвердження складних слів. Наслідок: переозвучення й втрачені кредити.',
              'Не погодили розподіл ролей до запису.',
              'Поставили молодий голос на роль батька.',
              'Різна гучність героїв: один голос ледве чути, інший надто гучний.',
              'Російська репліка записана українськими літерами.',
              'Покладалися лише на знак наголосу, а голос його проігнорував.',
              'Забули вступ із назвою й автором.',
              'Сказали «Кінець.» у кінці історії для дорослих.',
            ]}
          />

          <H2 id="cheklist">8. Чекліст на один твір</H2>
          <ol style={{ fontSize: 17, lineHeight: 1.7, color: TEXT, margin: '0 0 14px', paddingLeft: 28 }}>
            {[
              'Текст перевірено на грамотність.',
              'Складні слова перевірено в словниках; сумнівні слова погоджено з редактором.',
              'Ролі розмічено, голоси розподілено й погоджено.',
              'Складні слова озвучено одним файлом із номерами; редактор відповів.',
              'Озвучено весь твір за репліками; є вступ із назвою й автором.',
              'Темп 118–120 слів за хвилину; гучність голосів вирівняно.',
              'Редактор прослухав і прислав правки; правки озвучено окремо й схвалено.',
              'Схвалені правки вставлено, хвилини змін повідомлено.',
              'Файл опубліковано, відкривається, тривалість на кнопці правильна.',
              'Вікову позначку й посилання на автора перевірено.',
            ].map((t, i) => (
              <li key={i} style={{ marginBottom: 8 }}>
                {t}
              </li>
            ))}
          </ol>

          <section
            aria-labelledby="dyvis-takozh"
            style={{ marginTop: 48, paddingTop: 24, borderTop: '1px solid rgba(200,212,232,0.18)' }}
          >
            <h2 id="dyvis-takozh" style={{ fontSize: 20, fontWeight: 700, color: HEAD, margin: '0 0 14px' }}>
              Дивіться також
            </h2>
            <ul
              style={{
                listStyle: 'none',
                padding: 0,
                margin: 0,
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(min(220px, 100%), 1fr))',
                gap: 12,
              }}
            >
              {RELATED.map((r) => (
                <li key={r.href}>
                  <Link
                    href={r.href}
                    style={{
                      display: 'block',
                      height: '100%',
                      background: 'linear-gradient(180deg, #11234a 0%, #0f1e3a 100%)',
                      border: '1px solid rgba(239,159,39,0.3)',
                      borderRadius: 12,
                      padding: '14px 16px',
                      textDecoration: 'none',
                    }}
                  >
                    <span style={{ display: 'block', fontSize: 16, fontWeight: 700, color: GOLD }}>{r.title}</span>
                    <span style={{ display: 'block', fontSize: 14.5, color: MUTED, marginTop: 4, lineHeight: 1.5 }}>
                      {r.note}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <div
            style={{
              marginTop: 40,
              paddingTop: 22,
              borderTop: '1px solid rgba(200,212,232,0.18)',
              fontSize: 14,
              lineHeight: 1.6,
              color: '#8fa3c4',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/ucare-logo.png"
                alt="uCare"
                width={120}
                height={48}
                style={{ display: 'block', flexShrink: 0 }}
              />
              <span style={{ flex: '1 1 280px' }}>Цей проєкт реалізовано за підтримки uCare в межах програм uCare Empowerment та Victory Hubs 2026 Rise.</span>
            </div>
          </div>
        </article>
      </main>
      <Footer />
    </ThemeProvider>
  )
}
