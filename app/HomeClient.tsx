'use client'

import { useEffect } from 'react'
import Header from './components/Header'
import Hero from './components/Hero'
import FreeBanner from './components/FreeBanner'
import HowItWorks from './components/HowItWorks'
import PricingSection from './components/PricingSection'
import FAQ from './components/FAQ'
import AudioPlayer from './components/AudioPlayer'
import DemoAudioPlayer from './components/DemoAudioPlayer'
import Footer from './components/Footer'
import AfishaTeaser from './components/AfishaTeaser'
import type { TeaserItem } from '@/lib/afisha-teaser'
import FairytalesSection from './components/FairytalesSection'
import { ThemeProvider } from './context/ThemeContext'
import SeriesStrip, { type SeriesCard } from './components/SeriesStrip'
import FreshStoriesGrid, { type Story } from './components/FreshStoriesGrid'
import type { TyshaItem, GenreCount, SiteStats, StripAuthor } from '@/lib/home-data'
import KonkursyBanner from './components/KonkursyBanner'
import PravopysBanner from './components/PravopysBanner'
import TyshaSection from './components/TyshaSection'
import AuthorSection from './components/AuthorSection'
import AboutBalabonySection from './components/AboutBalabonySection'
import PwaSection from './components/PwaSection'
import NoveNaBalabonakh from './components/StoryEmailCapture'
import AuthorsStrip from './components/AuthorsStrip'
import GenreChips from './components/GenreChips'
import FactsLine from './components/FactsLine'
import ContinueReading from './components/ContinueReading'
import HomePromoRow from './components/HomePromoRow'
import MostFinished from './components/MostFinished'
import FeaturedAuthor from './components/FeaturedAuthor'
import type { FeaturedAuthor as FA } from '@/lib/featured-author'
import type { FinishedItem } from '@/lib/most-finished'



const doorsWrapStyle: React.CSSProperties = { maxWidth: 1100, margin: '0 auto', padding: '4px 20px 24px', display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10 }

const doorStyle: React.CSSProperties = { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5, minWidth: 0, padding: '16px 4px', textAlign: 'center', borderRadius: 12, textDecoration: 'none', background: 'rgba(239,159,39,0.04)', border: '1px solid rgba(239,159,39,0.32)', fontFamily: "'Montserrat', sans-serif" }

// Заголовок підлаштовується під ширину екрана: на вузьких телефонах
// «ДОРОСЛИМ» при 16px виходило за межі картки.
const doorTitleStyle: React.CSSProperties = { fontSize: 'clamp(12px, 3.4vw, 16px)', fontWeight: 700, color: 'var(--accent-gold-light, #FAC775)', letterSpacing: '0.02em', lineHeight: 1.2, whiteSpace: 'nowrap' }

const doorSubStyle: React.CSSProperties = { fontSize: 'clamp(10px, 2.8vw, 12px)', color: '#C08A2E', lineHeight: 1.25 }



/**
 * Головна. Дані приходять готовими із серверної сторінки (app/page.tsx):
 * раніше вони тягнулися fetch'ем у браузері, і Google діставалася порожня
 * оболонка без назв, авторів і тизерів.
 */
export default function HomeClient({
  seriesData,
  freshStories,
  fairytales,
  tyshaItems,
  genreCounts,
  stats,
  authors,
  mostFinished = [],
  featured = null,
  afisha = [],
}: {
  seriesData: SeriesCard[]
  freshStories: Story[]
  fairytales: Story[]
  tyshaItems: TyshaItem[]
  genreCounts: GenreCount[]
  stats: SiteStats
  authors: StripAuthor[]
  mostFinished?: FinishedItem[]
  featured?: FA | null
  afisha?: TeaserItem[]
}) {

  // Доскрол до якоря після того, як ліниві секції
  // встигнуть домонтуватися і вплинути на висоту сторінки. Без цього
  // нативний скрол браузера зупиняється на старій позиції #pricing,
  // яка з'їжджає вниз після підвантаження контенту вище.
  useEffect(() => {
    if (typeof window === 'undefined') return
    const hash = window.location.hash
    if (!hash || hash.length < 2) return

    const scrollToHash = () => {
      const el = document.getElementById(hash.slice(1))
      if (!el) return
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      el.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' })
    }

    // Дві спроби: коротка (на випадок швидкого рендеру) і довша (для лінивого контенту)
    const t1 = setTimeout(scrollToHash, 300)
    const t2 = setTimeout(scrollToHash, 900)
    return () => { clearTimeout(t1); clearTimeout(t2) }
  }, [])

  return (
    <ThemeProvider>
      <Header />
      <Hero />

      <FactsLine initial={stats} />

      <nav aria-label="Розділи" style={doorsWrapStyle}>
        <a href="#series" style={doorStyle}>
          <span style={doorTitleStyle}>ДІТЯМ</span>
          <span style={doorSubStyle}>казки й Балабони</span>
        </a>
        <a href="#stories-fresh" style={doorStyle}>
          <span style={doorTitleStyle}>ДОРОСЛИМ</span>
          <span style={doorSubStyle}>історії авторів</span>
        </a>
        <a href="/holosy" style={doorStyle}>
          <span style={doorTitleStyle}>СЛУХАТИ</span>
          <span style={doorSubStyle}>аудіоісторії</span>
        </a>
      </nav>

      {/* 23.12.2026: замість рядка про пільгу — добровільна підтримка. */}
      <section aria-label="Підтримайте Балабонів" style={{ maxWidth: 1100, margin: '0 auto', padding: '4px 20px 14px' }}>
        <div style={{ border: '2px solid #ef9f27', borderRadius: 14, background: '#ffffff', padding: '16px 20px', textAlign: 'center', color: '#0f1e3a' }}>
          <div style={{ fontSize: 19, fontWeight: 800 }}>Підтримайте Балабонів</div>
          <p style={{ margin: '6px 0 12px', fontSize: 15, lineHeight: 1.55 }}>Ваш внесок допоможе озвучити твори наших письменників. Він добровільний і не є платою за доступ.</p>
          <a href="/pidtrymaty" style={{ display: 'inline-block', background: '#ef9f27', color: '#0E1A2B', fontWeight: 800, padding: '11px 28px', borderRadius: 30, textDecoration: 'none' }}>Підтримати&nbsp;→</a>
        </div>
      </section>

      <FreeBanner />

      <KonkursyBanner />

      {/* Недочитане цим читачем. Стоїть нижче першого екрана: список
          приходить із сервера вже після відкриття сторінки. */}
      <ContinueReading />

      {/* ПОРЯДОК ЗМІНЕНО 16.09.2026: історії авторів стоять ПЕРЕД серіалами.
          Раніше першими йшли «Балабони».
          Підстава: 988 історій від 107 авторів проти двох серіалів, які пише
          одна людина — власник платформи; історії відкриті всім і ведуть
          пошуковий трафік, тоді як серії під пейволом з четвертої.
          Ризик, який приймаємо свідомо: перша серія «Балабонів» — найбільш
          відкриваний матеріал на сайті (124 відкриття проти 26 у найкращої
          історії), тож загальні відкриття можуть просісти. Перевірити через
          два тижні на /admin/dochytuvannia. */}
      {freshStories.length > 0 && (
        <div id="stories-fresh">
          <FreshStoriesGrid stories={freshStories} />
        </div>
      )}

      {/* 24.09.2026: «Найбільше дочитують» одразу після свіжих історій —
          посилання з головної на найкращі твори допомагають їм потрапити в
          пошук. Див. коментар у components/MostFinished.tsx. */}
      <MostFinished items={mostFinished} />


      {/* 21.10.2026: автор тижня — сильні автори, яких не видно в рейтингу */}
      <FeaturedAuthor a={featured} />

      <div id="series"><SeriesStrip series={seriesData} /></div>

      {/* Жанри стоять після історій і серіалів: спершу читач бачить, що є,
          потім може звузити пошук під настрій. */}
      <GenreChips initial={genreCounts} />

      <div id="fairytales"><FairytalesSection initial={fairytales} /></div>

      <div id="tysha"><TyshaSection limit={1} showAllLink initial={tyshaItems} coverOverride="/tysha-oblozhka-20260910-d.webp" /></div>

      {/* 19.12.2026: розсилки не буде — замість форми пошти блок «Нове на Балабонах». */}
      <div style={{ maxWidth: 760, margin: '0 auto', padding: '0 16px' }}><NoveNaBalabonakh /></div>

      <div style={{ display: 'block' }}>
        <HowItWorks />
      </div>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '24px 20px 0' }}>
        <AboutBalabonySection />
        {/* InclusivitySection («Балабони доступні всім») знято 18.09.2026:
            третій поспіль блок про те саме — 1 ₴ уже є в PricingSection нижче,
            а його картка «Зір» стояла під «Соціальним тарифом», хоча пільга за
            Офертою лише для УБД, ВПО й людей з інвалідністю. Файл компонента
            лишився, на сторінці не використовується. */}
      </div>

      <main style={{ maxWidth: 1100, margin: '0 auto', padding: '24px 20px 0' }}>

        <div style={{ display: 'block' }}>
          <PricingSection variant="home" />
        </div>

        <div style={{ display: 'block' }}>
          <FAQ limit={3} showAllLink />
        </div>

        {/* КАЛЕНДАР НА ГОЛОВНІЙ (17.09.2026).

            Календар 2027 — друга за кліками сторінка сайту (6 кліків із
            52 показів за 28 днів, позиція 6,9), і при цьому з головної на
            нього не вело жодного посилання: він жив тільки в підвалі.
            Це наш власний продукт, не чуже вкладення, і сторінка з таким
            попитом має бути видимою.

            Стоїть після бонусів, а не вгорі: головна — про читання, і
            календар не має відтісняти історії. Але й ховати те, що
            справді шукають, немає сенсу. */}
        <section style={{
          margin: '28px 0', padding: '20px 22px', borderRadius: 14,
          background: 'rgba(239,159,39,0.07)',
          border: '1px solid rgba(239,159,39,0.22)',
        }}>
          <h2 style={{
            margin: '0 0 8px', color: 'var(--accent-gold)',
            fontSize: 22, fontWeight: 800, lineHeight: 1.25,
          }}>
            Календар 2027 від Балабонів
          </h2>
          <p style={{ margin: '0 0 12px', color: 'var(--on-dark, #e8eef7)', lineHeight: 1.7 }}>
            Наш календар на 2027 рік — роздрукувати на А4 вдома, безкоштовно.
            Є варіант на одному аркуші, дитячий із котом і настінний планер А3.
            Усередині — літературні дати року.
          </p>
          <p style={{ margin: 0 }}>
            <a href="/kalendar-2027/na-odnomu-arkushi" style={{ color: 'var(--accent-gold)', fontWeight: 700, textDecoration: 'none' }}>
              Календар 2027 на одному аркуші →
            </a>
            <span style={{ color: '#8899bb' }}>{'  ·  '}</span>
            <a href="/kalendar-2027/dytiachyi" style={{ color: 'var(--accent-gold)', textDecoration: 'none' }}>
              Дитячий →
            </a>
            <span style={{ color: '#8899bb' }}>{'  ·  '}</span>
            <a href="/kalendar-2027" style={{ color: 'var(--accent-gold)', textDecoration: 'none' }}>
              Усі макети й літературні дати →
            </a>
          </p>
        </section>

        {/* 17.10.2026: демо-озвучення — дві історії авторок (згода обох) + серія «Балабонів». */}
        <section aria-labelledby="demo-audio-h" style={{ background: '#FFF8EE', padding: '22px 0', margin: '20px 0' }}>
          <div style={{ maxWidth: 760, margin: '0 auto', padding: '0 20px' }}>
            <h2 id="demo-audio-h" style={{ color: '#0E1A2B', fontSize: 26, margin: '0 0 6px' }}>Послухайте: перші озвучення</h2>
            <p style={{ color: '#4a5568', fontSize: 17, margin: '0 0 18px' }}>Історії авторок Балабонів.</p>
            <div style={{ display: 'grid', gap: 12 }}>
              <DemoAudioPlayer compact src="/audio/prividi-minulogo.mp3" title="Привиди минулого" caption="Зоряна Грабар" durationLabel="8:29" href="/stories/prividi-minulogo" />
              <DemoAudioPlayer compact src="/audio/svit-dlya-nogo.mp3" title="Світ для нього" caption="Оксана Ільків" durationLabel="11:56" href="/stories/svit-dlya-nogo" />
              <DemoAudioPlayer compact src="/audio/balabony_seria1_demo.mp3" title="Панас і 5G на вишні" caption="Серія «Балабонів»" durationLabel="5:18" />
            </div>
          </div>
        </section>

        <PwaSection />

        <AuthorsStrip limit={8} initial={authors} />

        <AuthorSection />
      </main>

      {/* 14.11.2026: анонс розділу «Правопис» (SEO-ключі: правопис, абетка, 5–9 клас, НМТ).
          17.12.2026: перенесено з верху головної вниз, перед підвал. За 28 днів сторінки
          /pravopys — 556 переглядів із 92 002 (0,6%), 326 користувачів: блок майже
          нікого не приводив, а займав екран між «Безкоштовно» і клубом/календарем. */}
      <PravopysBanner />

      {/* 17.10.2026: клуб, календар, підтримка — цілі реклами Ad Grants.
          17.12.2026: перенесено вниз разом із правописом. За 28 днів GA: /klub — 28 переглядів,
          /support — 4, календар приходить із пошуку й реклами (головну відкрило 591 користувач
          проти 22 477 на календарі). Вгорі їх місце — свіжі історії. */}
      <HomePromoRow />

      {/* 16.11.2026: «Афіша без барʼєрів» — компактна смуга одразу під героєм.
          17.12.2026: перенесено вниз. GA за 28 днів: /afisha — 28 переглядів, 21 користувач
          (0,03% трафіку); у меню пункт «Афіша» лишається. */}
      <AfishaTeaser items={afisha} />


      <Footer />
      <AudioPlayer />
    </ThemeProvider>
  )
}
