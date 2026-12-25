'use client'

import { Fragment } from 'react'
import { FooterLegalSection } from './FooterLegalSection'
import { GENRE_PAGES, type Genre } from '@/lib/genres'

const E_USER = 'nazar'
const E_HOST = 'balabony'
const E_TLD  = 'com'

/**
 * ЖАНРОВІ РОЗДІЛИ В ПІДВАЛІ (17.09.2026).
 *
 * ПРИЧИНА — вимір, не бажання. Search Console за 28 днів: 49 кліків, з них
 * 10 за словом «балабони» і 4 за календарем. Каталог у пошуку практично не
 * існує. Коли подивилися чому, виявилося, що на жанрові розділи НЕМАЄ
 * ЖОДНОГО внутрішнього посилання з усього сайту: головна має самі якорі
 * (#tysha, #series), у підвалі були лише службові сторінки. Тобто розділи,
 * перейменовані 16–17.09 під виміряний попит («казки на ніч» 10–100 тис./міс,
 * «українські детективи» 1–10 тис.), не отримували ваги нізвідки.
 *
 * Підвал обрано першим, бо він стоїть на всіх 1132 сторінках: кожен твір
 * тепер передає вагу своєму розділу, і це одна правка замість тисячі.
 *
 * Назви беремо з GENRE_PAGES — там читацькі заголовки, а не назви жанрів
 * із бази; порядок ручний, за виміряним попитом, а не алфавітний.
 *
 * ВИНЯТОК: казки ведуть на /fairytales, а не на /stories/zhanr/kazky-na-nich.
 * Це та сама добірка, але повніша (плюс секція оповідань для дітей), і саме
 * вона оголошена канонічною 17.09.
 */
const FOOTER_GENRES: { label: string; href: string }[] = [
  { label: GENRE_PAGES['Казка'].title,              href: '/fairytales' },
  ...(['Життєві історії', 'Детектив', 'Містика', 'Драма', 'Гумор',
       'Про кохання', 'Сімейна історія', 'Спогади',
       'Дитяче оповідання', 'Військова проза'] as Genre[])
    .map(g => ({ label: GENRE_PAGES[g].title, href: `/stories/zhanr/${GENRE_PAGES[g].slug}` })),
]

/**
 * Email у вигляді клікабельного посилання mailto:.
 * Залишаємо текст у форматі user@host.tld видимим — бо це футер, не публічна форма,
 * і відкритий показ email тут є нормою.
 */
function ProtectedEmail() {
  const email = `${E_USER}@${E_HOST}.${E_TLD}`
  return (
    <a
      href={`mailto:${email}`}
      className="footer-email-btn"
      style={{
        color: 'rgba(255,255,255,0.8)', fontSize: 14,
        fontFamily: "'Montserrat', sans-serif",
        textDecoration: 'none',
      }}
    >
      {email}
    </a>
  )
}

const LEGAL_LINKS = [
  { title: 'Політика конфіденційності', href: '/legal/privacy' },
  { title: 'Угода користувача',         href: '/legal/terms' },
  { title: 'Публічна оферта',           href: '/legal/offer' },
  { title: 'Політика Cookies',          href: '/legal/cookies' },
  { title: 'Захист дітей',              href: '/legal/child-safety' },
  { title: 'Договір з автором',         href: '/legal/author-contract' },
  { title: 'Повернення коштів',         href: '/legal/refund' },
]

const SOCIALS = [
  { label: 'Telegram',  href: 'https://t.me/balabony' },
  { label: 'Viber',     href: 'https://invite.viber.com/?g2=AQBMgFGe%2Fjk0PlcLhJHUZH2E2oZwkFAw%2FlwxOFzMzeyndRSZrPl0L6YpePg1hlZR' },
  { label: 'Instagram', href: 'https://www.instagram.com/balabony_' },
  { label: 'TikTok',    href: 'https://www.tiktok.com/@balabony_' },
  { label: 'Facebook',  href: 'https://www.facebook.com/profile.php?id=61593491802778' },
  { label: 'WhatsApp',  href: 'https://wa.me/380505859141' },
]

const READ_LINKS = [
  { label: 'Серіал «Балабони»', href: '/episodes' },
  { label: 'Серіал «Тиша» 18+', href: '/tysha' },
  { label: 'Історії читачів',   href: '/stories' },
  { label: 'Історії для підлітків', href: '/istorii-dlia-pidlitkiv' },
  // 17.09.2026: «Казки» (/fairytales) і «Оповідання для дітей» звідси
  // прибрано — вони тепер у списку «Жанри» нижче, у тій самій колонці,
  // з читацькими назвами («Казки на ніч»). Двічі те саме посилання за
  // п'ять рядків одне від одного виглядало як недогляд, бо й було ним.
  { label: 'Що читають',        href: '/top' },
  { label: 'Черга на озвучення', href: '/cherga' },
  { label: 'Ігри онлайн',       href: '/games' },
  { label: 'Моя Україна на мапі', href: '/moia-ukraina' },
  // 27.10.2026: новий розділ, «загадки» — 40 500 запитів/міс. Підвал є на
  // всіх сторінках, тож це головне джерело внутрішньої ваги для /zahadky.
  { label: 'Загадки з відповідями', href: '/zahadky' },
  { label: 'Скоромовки',          href: '/skoromovky' },
  { label: 'Правопис',          href: '/pravopys' },
  { label: 'Автори Балабонів',  href: '/avtory' },
  { label: 'Клуб Балабонів',    href: '/klub' },
]

// 09.09.2026: з iOS і Android знято «Скоро». Це була неправда в гірший бік —
// manifest.json, іконки 192/512 і service worker (public/sw.js) на місці,
// застосунок ставиться на екран телефона вже давно, а ми його ховали.
// Планшети виділено з рядка «Smart TV / Tablets»: на них сайт і PWA працюють
// так само, як на телефоні, тож тримати їх під плашкою «Скоро» — те саме.
// Посилання ведуть не на головну, а на /vstanovyty: «Safari PWA» саме по собі
// читачеві нічого не каже, потрібні три кроки.
const PLATFORMS = [
  { label: 'Web (браузер)',            href: '/',            soon: false, badge: null },
  { label: 'iPhone і iPad',            href: '/vstanovyty',  soon: false, badge: 'Встановити' },
  { label: 'Android',                  href: '/vstanovyty',  soon: false, badge: 'Встановити' },
  // Telegram-бот і Smart TV прибрано 09.09.2026. Бот існує лише як webhook,
  // що віддає chat_id і пише «передай бабусі» — до читання відношення не має;
  // по Smart TV не зроблено нічого. Плашка «Скоро» без жодних робіт — це
  // обіцянка, яку ми не збиралися виконувати найближчим часом. Повернемо
  // рядок тоді, коли буде що показати.
]


// ── ПАРТНЕРИ ─────────────────────────────────────────────
// Щоб додати грантодавця — додай об'єкт у масив.
// ВАЖЛИВО: фон футера темний, тож логотип має бути СВІТЛИМ (білим).
// Зовнішнє лого — повний URL; локальне — клади у /public/partners/ і вказуй '/partners/файл.svg'.
//
// ⚠ НЕ ВИДАЛЯТИ логотип ElevenLabs: це зобов'язання за ElevenLabs Impact Program
// (лист Richard Cave). Умови — логотип на будь-якій сторінці сайту + гіперпосилання
// на elevenlabs.io. Від цього залежить безкоштовний Pro-план на 600 000 кредитів/міс.
// Блок уже одного разу зник випадково у коміті daa5ffd від 23.08.2026.
const PARTNERS = [
  {
    name: 'ElevenLabs Impact Program',
    href: 'https://elevenlabs.io/impact-program',
    logo: '/partners/elevenlabs-white.svg?v=3',
    height: 22,
  },
  {
    name: 'Benevity',
    href: 'https://benevity.com',
    logo: '/partners/benevity-white.svg?v=1',
    height: 22,
  },
  // { name: 'Назва грантодавця', href: 'https://...', logo: '/partners/xxx-white.svg', height: 22 },
]

export default function Footer() {
  return (
    <footer className="footer-root" style={{ background: 'var(--dark)', color: '#94a3b8', padding: '24px 5% 72px', marginTop: 24 }}>

      {/* ════════ ОСНОВНІ 4 КОЛОНКИ ════════ */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: 32,
        maxWidth: 1200,
        margin: '0 auto 20px'
      }}>

        {/* ───── КОЛОНКА 1: БРЕНД + КОНТАКТИ + ПІДТРИМАТИ ───── */}
        <div>
          <span className="footer-logo" style={{ fontFamily: "'Comfortaa', cursive", fontSize: 22, display: 'block', marginBottom: 6 }}>
            Balabony<sup style={{ fontSize: 10 }}></sup>
          </span>
          <p style={{ fontSize: 13, lineHeight: 1.5, color: 'rgba(255,255,255,0.55)', marginBottom: 8 }}>
            Українські історії для всієї родини
          </p>

          <h2 style={{ color: 'var(--accent-gold)', marginBottom: 8, fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.8px' }}>
            Контакти
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}>
            <ProtectedEmail />
            <a
              href="https://wa.me/380505859141"
              target="_blank"
              rel="noreferrer"
              className="footer-email-btn"
              style={{
                color: 'rgba(255,255,255,0.8)', fontSize: 14,
                fontFamily: "'Montserrat', sans-serif",
                textDecoration: 'none',
              }}
            >
              WhatsApp +380 50 585 9141
            </a>
            <a
              href="/contacts"
              className="footer-cta-write"
              style={{
                display: 'inline-block', padding: '7px 16px',
                background: 'rgba(239,159,39,0.15)', border: '1px solid rgba(239,159,39,0.4)',
                borderRadius: 8, color: 'var(--accent-gold)', fontSize: 13, fontWeight: 700,
                textDecoration: 'none', fontFamily: "'Montserrat', sans-serif",
                width: 'fit-content',
              }}
            >
              Написати нам <span className="footer-cta-arrow">→</span>
            </a>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 8 }}>
            {SOCIALS.map(s => (
              <a key={s.label} href={s.href} target="_blank" rel="noreferrer"
                className="footer-social"
                style={{ textDecoration: 'none', color: 'rgba(255,255,255,0.8)', fontSize: 14, fontWeight: 600 }}>
                {s.label}
              </a>
            ))}
          </div>

          {/* 13.11.2026: виділений блок рубрики «Афіша без барʼєрів» */}
          <a href="/afisha" className="footer-afisha" style={{ display: 'flex', gap: 12, alignItems: 'center', margin: '4px 0 16px', padding: '12px 14px', borderRadius: 12, textDecoration: 'none', background: 'linear-gradient(135deg, rgba(239,159,39,0.22), rgba(239,159,39,0.06))', border: '1px solid rgba(239,159,39,0.55)', maxWidth: 300 }}>
            <svg width="34" height="34" viewBox="0 0 24 24" aria-hidden="true" style={{ flexShrink: 0, color: 'var(--accent-gold)' }}><path d="M3 21V9Q12 2 21 9v12" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" /><path d="M3 9q3 1 4.5-.5C7 13 7 17 8 21M21 9q-3 1-4.5-.5C17 13 17 17 16 21" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d="M10.3 14.6c-.8.9-.8 2.4 0 3.3M13.7 14.6c.8.9.8 2.4 0 3.3" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /><circle cx="12" cy="16.2" r="1.1" fill="currentColor" /></svg>
            <span style={{ display: 'grid', gap: 2 }}>
              <span style={{ color: 'var(--accent-gold)', fontWeight: 800, fontSize: 14.5, fontFamily: "'Montserrat', sans-serif" }}>Афіша без барʼєрів</span>
              <span style={{ color: 'rgba(255,255,255,0.75)', fontSize: 13, lineHeight: 1.4 }}>Вистави й кіно з аудіодескрипцією, субтитрами, жестовою мовою</span>
            </span>
          </a>

          <h2 style={{ color: 'var(--accent-gold)', marginBottom: 10, fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.8px' }}>
            Підтримати
          </h2>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <a
              href="/support"
              className="footer-lang-btn"
              style={{
                padding: '5px 12px', background: 'rgba(239,159,39,0.15)',
                border: '1px solid rgba(239,159,39,0.4)', borderRadius: 6,
                color: 'var(--accent-gold)', fontSize: 13, fontWeight: 700, textDecoration: 'none',
                fontFamily: "'Montserrat', sans-serif",
              }}
            >
              UA
            </a>
            <a
              href="/support?lang=en"
              className="footer-lang-btn"
              style={{
                padding: '5px 12px', background: 'rgba(239,159,39,0.15)',
                border: '1px solid rgba(239,159,39,0.4)', borderRadius: 6,
                color: 'var(--accent-gold)', fontSize: 13, fontWeight: 700, textDecoration: 'none',
                fontFamily: "'Montserrat', sans-serif",
              }}
            >
              EN · Donate
            </a>
            <a
              href="/support?lang=de"
              className="footer-lang-btn"
              style={{
                padding: '5px 12px', background: 'rgba(239,159,39,0.15)',
                border: '1px solid rgba(239,159,39,0.4)', borderRadius: 6,
                color: 'var(--accent-gold)', fontSize: 13, fontWeight: 700, textDecoration: 'none',
                fontFamily: "'Montserrat', sans-serif",
              }}
            >
              DE · Spenden
            </a>
          </div>
        </div>

        {/* ───── КОЛОНКА 2: ЧИТАТИ + ПЛАТФОРМИ + ДЛЯ АВТОРІВ ───── */}
        <div>
          <h2 style={{ color: 'var(--accent-gold)', marginBottom: 8, fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.8px' }}>
            Читати
          </h2>
          <ul style={{ listStyle: 'none', padding: 0, marginBottom: 14 }}>
            {READ_LINKS.map(item => (
              <li key={item.href} style={{ marginBottom: 5 }}>
                <a href={item.href} className="footer-link" style={{ color: 'rgba(255,255,255,0.8)', textDecoration: 'none', fontSize: 14 }}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>

          {/* ЖАНРОВІ РОЗДІЛИ — у колонці «Читати», а не окремою колонкою.
              17.09.2026 цей блок стояв п'ятим елементом сітки
              repeat(auto-fit, minmax(220px,1fr)): чотири колонки заповнювали
              рядок, і п'ятий переносився вниз, розтягуючись на всю ширину
              підвалу. Виглядало як окремий поверх під усім іншим.
              Місце тут правильне й по суті: жанри — це продовження
              списку «Читати», а не сусід «Про нас». */}
          <h2 style={{ color: 'var(--accent-gold)', marginBottom: 8, fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.8px' }}>
            Жанри
          </h2>
          <ul style={{ listStyle: 'none', padding: 0, marginBottom: 14 }}>
            {FOOTER_GENRES.map(item => (
              <li key={item.href} style={{ marginBottom: 5 }}>
                <a href={item.href} className="footer-link" style={{ color: 'rgba(255,255,255,0.8)', textDecoration: 'none', fontSize: 14 }}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>

          <h2 style={{ color: 'var(--accent-gold)', marginBottom: 8, fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.8px' }}>
            Платформи
          </h2>
          <ul style={{ listStyle: 'none', padding: 0, marginBottom: 14 }}>
            {PLATFORMS.map(item => (
              <li key={item.label} style={{ marginBottom: 5, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                {item.href ? (
                  <a href={item.href} className="footer-link" style={{ color: 'rgba(255,255,255,0.8)', textDecoration: 'none', fontSize: 14 }}>
                    {item.label}
                  </a>
                ) : (
                  <span style={{ color: 'rgba(255,255,255,0.55)', fontSize: 14 }}>{item.label}</span>
                )}
                {item.soon && (
                  <span style={{
                    fontSize: 13, fontWeight: 700, letterSpacing: '0.3px',
                    padding: '2px 7px', borderRadius: 999,
                    background: 'rgba(239,159,39,0.15)',
                    color: 'var(--accent-gold)',
                    border: '1px solid rgba(239,159,39,0.35)',
                    fontFamily: "'Montserrat', sans-serif",
                    textTransform: 'uppercase',
                  }}>
                    Скоро
                  </span>
                )}
                {/* 09.09.2026: активна плашка тим самим розміром і формою, що
                    «Скоро», але залита золотом. Без неї рядки «iPhone і iPad» та
                    «Android» після зняття «Скоро» виглядали як звичайний сірий
                    текст, і читач не бачив ні що це готове, ні куди тиснути. */}
                {item.badge && (
                  <a href={item.href ?? '/vstanovyty'} style={{
                    fontSize: 13, fontWeight: 700, letterSpacing: '0.3px',
                    padding: '4px 9px', borderRadius: 999, minHeight: 24, display: 'inline-flex', alignItems: 'center',
                    background: 'var(--accent-gold)',
                    color: '#0a1628',
                    border: '1px solid var(--accent-gold)',
                    fontFamily: "'Montserrat', sans-serif",
                    textTransform: 'uppercase',
                    textDecoration: 'none',
                  }}>
                    {item.badge}
                  </a>
                )}
              </li>
            ))}
          </ul>

          <h2 style={{ color: 'var(--accent-gold)', marginBottom: 10, fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.8px' }}>
            Для авторів
          </h2>
          <a
            href="/become-author"
            className="footer-author-cta"
            style={{
              display: 'inline-block', padding: '8px 16px',
              background: '#EF9F27', borderRadius: 8,
              color: '#0a1628', fontSize: 14, fontWeight: 700,
              textDecoration: 'none', fontFamily: "'Montserrat', sans-serif",
              marginBottom: 6,
            }}
          >
            Стати автором →
          </a>
          <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.55)', margin: '0 0 10px' }}>
            Запропонувати свою історію
          </p>
          <a
            href="/konkursy"
            className="footer-link"
            style={{
              display: 'inline-block',
              color: 'var(--accent-gold)', fontSize: 14, fontWeight: 600,
              textDecoration: 'none', fontFamily: "'Montserrat', sans-serif",
            }}
          >
            Літературні конкурси →
          </a>
          {/* 17.09.2026, аудит: сторінка «Як підписати договір» існувала без
              жодного внутрішнього посилання — її знаходив лише той, кому
              дали пряму адресу. Питання при цьому живе: автори питають про
              підписання щотижня. Місце тут, поряд зі «Стати автором»: хто
              дійшов до договору, уже пройшов цей крок. */}
          <a
            href="/yak-pidpysaty"
            className="footer-link"
            style={{
              display: 'block', marginTop: 6,
              color: 'var(--accent-gold)', fontSize: 14, fontWeight: 600,
              textDecoration: 'none', fontFamily: "'Montserrat', sans-serif",
            }}
          >
            Як підписати договір →
          </a>
          {/* 10.11.2026: практика в редакції «Життя» й перша публікація для студентів */}
          <a
            href="/maibutnim-avtoram"
            className="footer-link"
            style={{
              display: 'block', marginTop: 6,
              color: 'var(--accent-gold)', fontSize: 14, fontWeight: 600,
              textDecoration: 'none', fontFamily: "'Montserrat', sans-serif",
            }}
          >
            Практика для студентів →
          </a>
          {/* 13.09.2026: було «Озвучення на замовлення» — напис обіцяв платну
              послугу, якої на /holosy немає (там голоси платформи й голосування
              читачів). Комерційний сигнал у підвалі зайвий і при перевірці на
              Google Ad Grants читається як продаж послуг. */}
          <a
            href="/holosy"
            className="footer-link"
            style={{
              display: 'block', marginTop: 6,
              color: 'var(--accent-gold)', fontSize: 14, fontWeight: 600,
              textDecoration: 'none', fontFamily: "'Montserrat', sans-serif",
            }}
          >
            Голоси платформи →
          </a>
          {/* 18.09.2026: знаки зодіаку й письменницький гороскоп. Текст посилання
              стоїть на всіх сторінках сайту, тож несе пошуковий ключ «знаки
              зодіаку» (1–10 тис./міс), а не «письменницький гороскоп» (нуль). */}
          <a
            href="/znaky-zodiaku"
            className="footer-link"
            style={{
              display: 'block', marginTop: 6,
              color: 'var(--accent-gold)', fontSize: 14, fontWeight: 600,
              textDecoration: 'none', fontFamily: "'Montserrat', sans-serif",
            }}
          >
            Знаки зодіаку для авторів →
          </a>
          {/* 18.10.2026: ігри — на всіх сторінках, ключ «безкоштовні ігри онлайн». */}
          <a
            href="/games"
            data-games-src="pidval"
            className="footer-link"
            style={{
              display: 'block', marginTop: 6,
              color: 'var(--accent-gold)', fontSize: 14, fontWeight: 600,
              textDecoration: 'none', fontFamily: "'Montserrat', sans-serif",
            }}
          >
            Безкоштовні ігри онлайн →
          </a>
        </div>

        {/* ───── КОЛОНКА 3: ВИДІЛЕНІ КАРТКИ ─ ІНКЛЮЗИВНІСТЬ + ДОСТУПНІСТЬ ───── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{
            background: 'rgba(239,159,39,0.08)',
            border: '1px solid rgba(239,159,39,0.4)',
            borderRadius: 10,
            padding: 16,
          }}>
            <h2 style={{ color: 'var(--accent-gold)', marginBottom: 10, fontSize: 15, fontWeight: 700, fontFamily: "'Montserrat', sans-serif" }}>
              Інклюзивність
            </h2>
            <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.85)', lineHeight: 1.6, marginBottom: 10 }}>
              Робимо історії доступними для ВПО, ветеранів і людей з інвалідністю.
            </p>
            <a
              href="/support"
              className="footer-support-main"
              style={{
                display: 'inline-block',
                color: 'var(--accent-gold)', fontSize: 13, fontWeight: 700,
                textDecoration: 'none',
              }}
            >
              <span className="footer-heart">❤</span> Підтримати ініціативу <span className="footer-cta-arrow">→</span>
            </a>
          </div>

          <div style={{
            background: 'rgba(239,159,39,0.08)',
            border: '1px solid rgba(239,159,39,0.4)',
            borderRadius: 10,
            padding: 16,
          }}>
            <h2 style={{ color: 'var(--accent-gold)', marginBottom: 10, fontSize: 15, fontWeight: 700, fontFamily: "'Montserrat', sans-serif" }}>
              Доступність
            </h2>
            <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.85)', lineHeight: 1.6, marginBottom: 10 }}>
              Зручно для людей зі слабким зором, дислексією, обмеженою моторикою.
            </p>
            <a
              href="/accessibility"
              className="footer-support-main"
              style={{
                display: 'inline-block',
                color: 'var(--accent-gold)', fontSize: 13, fontWeight: 700,
                textDecoration: 'none',
              }}
            >
              ♿ Доступність сайту <span className="footer-cta-arrow">→</span>
            </a>
          </div>
        </div>

        {/* ───── КОЛОНКА 4: ДОКУМЕНТИ + ПРО НАС + НАВІГАЦІЯ ───── */}
        <div>
          <h2 style={{ color: 'var(--accent-gold)', marginBottom: 8, fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.8px' }}>
            Документи
          </h2>
          <ul style={{ listStyle: 'none', padding: 0, marginBottom: 8 }}>
            {LEGAL_LINKS.map(d => (
              <li key={d.title} style={{ marginBottom: 5 }}>
                <a
                  href={d.href}
                  className="footer-link"
                  style={{ color: 'rgba(255,255,255,0.8)', textDecoration: 'none', fontSize: 14, fontFamily: "'Montserrat', sans-serif" }}
                >
                  {d.title}
                </a>
              </li>
            ))}
          </ul>

          <h2 style={{ color: 'var(--accent-gold)', marginBottom: 10, fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.8px' }}>
            Про нас
          </h2>
          <ul style={{ listStyle: 'none', padding: 0, marginBottom: 8 }}>
            <li style={{ marginBottom: 5 }}>
              <a href="/pro-balabony" className="footer-link" style={{ color: 'var(--accent-gold)', textDecoration: 'none', fontSize: 14, fontWeight: 600 }}>
                Про проєкт
              </a>
            </li>
            <li style={{ marginBottom: 5 }}>
              <a href="/about" className="footer-link" style={{ color: 'var(--accent-gold)', textDecoration: 'none', fontSize: 14, fontWeight: 600 }}>
                Про автора
              </a>
            </li>
            <li style={{ marginBottom: 5 }}>
              <a href="/vydannya" className="footer-link" style={{ color: 'var(--accent-gold)', textDecoration: 'none', fontSize: 14, fontWeight: 600 }}>
                Друковані видання
              </a>
            </li>
            <li style={{ marginBottom: 5 }}>
              <a href="/sitemap" className="footer-link" style={{ color: 'var(--accent-gold)', textDecoration: 'none', fontSize: 14, fontWeight: 600 }}>
                Навігація сайту
              </a>
            </li>
            {/* 14.11.2026: опитування читачів і авторів */}
            <li style={{ marginBottom: 5 }}>
              <a href="/survey" className="footer-link" style={{ color: 'var(--accent-gold)', textDecoration: 'none', fontSize: 14, fontWeight: 600 }}>
                Пройти опитування
              </a>
            </li>
          </ul>

          <h2 style={{ color: 'var(--accent-gold)', marginBottom: 10, fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.8px' }}>
            Розділи
          </h2>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {[
              // 17.09.2026: прибрано «Конкурси» (є в «Для авторів» як
              // «Літературні конкурси») і «Історії» (є в «Читати» як
              // «Історії читачів»). Одне й те саме посилання двічі в
              // підвалі не додає ваги, лише робить його довшим.
              { label: 'Безкоштовно', href: '/free'     },
              { label: 'Подарунок',   href: '/gift'     },
              { label: 'Тарифи',      href: '/peredplata' },
              { label: 'Підтримати',  href: '/pidtrymaty' },
              { label: 'Часті питання', href: '/faq'    },
              { label: 'Календар 2027 роздрукувати', href: '/kalendar-2027' },
              { label: 'Бонусна програма', href: '/bonusy' },
              { label: 'RSS-стрічка', href: '/feed.xml' },
            ].map(item => (
              <li key={item.label} style={{ marginBottom: 5 }}>
                <a href={item.href} className="footer-link" style={{ color: 'rgba(255,255,255,0.8)', textDecoration: 'none', fontSize: 14 }}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

      </div>

      {/* ════════ БЛОК «ПРО БАЛАБОНІВ» ════════ */}
      <div style={{
        maxWidth: 1200, margin: '0 auto 28px',
        padding: '22px 24px',
        background: 'rgba(239,159,39,0.06)',
        border: '1px solid rgba(239,159,39,0.18)',
        borderRadius: 12,
      }}>
        <h2 style={{
          color: 'var(--accent-gold)', marginBottom: 8, fontSize: 14, fontWeight: 700,
          fontFamily: "'Montserrat', sans-serif", letterSpacing: '0.5px',
          textTransform: 'uppercase',
        }}>
          Про Балабонів
        </h2>
        <p style={{
          fontSize: 14, lineHeight: 1.7, color: 'rgba(255,255,255,0.85)',
          marginBottom: 8, fontFamily: "'Montserrat', sans-serif",
        }}>
          Balabony — українська літературна платформа: серіали, історії письменників і казки для читачів різного віку. Проєкт розвиває <span style={{ color: 'var(--accent-gold)', fontWeight: 600 }}>ЛОГО «Інститут громадянського суспільства»</span> (Львів, з 2005 року). Після запуску передплати ветерани, люди з інвалідністю та родини ВПО отримуватимуть повний доступ за 1 гривню на рік (статус підтверджуватиметься через «Дію» або за документом). Платформа побудована з урахуванням стандарту доступності WCAG 2.1 рівня AA. Десятки історій уже озвучено кількома голосами — слухайте на сторінці «Голоси».
        </p>
        <p style={{
          fontSize: 13, lineHeight: 1.6, color: 'rgba(255,255,255,0.55)',
          margin: 0, fontStyle: 'italic',
          fontFamily: "'Montserrat', sans-serif",
        }}>
          Balabony is a Ukrainian literary platform: serialised fiction, writers&rsquo; stories and fairy tales for readers of all ages. The project is run by the NGO &laquo;Institute of Civil Society&raquo; (Lviv, founded 2005). After subscriptions launch, veterans, people with disabilities and internally displaced families will get full access for one hryvnia a year, with status verified through the state Diia service. The platform is built to WCAG 2.1 level AA accessibility. Dozens of stories are already voiced in several voices — listen on the Voices page.
        </p>
      </div>

      {/* 14.11.2026: невеликий блок з онлайн-грою внизу футера — яскравий, щоб було видно */}
      <div style={{
        maxWidth: 1200, margin: '0 auto 28px',
        padding: '18px 22px',
        border: '1.5px solid #EF9F27',
        borderRadius: 14,
        background: 'linear-gradient(135deg, rgba(239,159,39,0.28) 0%, rgba(239,159,39,0.10) 100%)',
        boxShadow: '0 0 0 3px rgba(239,159,39,0.12)',
        display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px 20px',
      }}>
        <div style={{ fontFamily: "'Montserrat', sans-serif" }}>
          <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: '1.2px', color: '#FFD888', marginBottom: 4 }}>ОНЛАЙН-ГРА · 5–11 КЛАСИ</div>
          <div style={{ fontSize: 17, fontWeight: 700, color: '#FFFFFF', marginBottom: 2 }}>Моя Україна на мапі</div>
          <div style={{ fontSize: 14, lineHeight: 1.5, color: 'rgba(255,255,255,0.88)' }}>Запитання про історію, пам’ять і культуру міст України.</div>
        </div>
        <a href="/moia-ukraina" style={{ background: '#EF9F27', color: '#0a0f1a', fontWeight: 700, fontSize: 15, textDecoration: 'none', borderRadius: 12, padding: '12px 22px', fontFamily: "'Montserrat', sans-serif" }}>
          Грати →
        </a>
      </div>

      {/* ════════ ПАРТНЕРИ ════════ */}
      {/* Щоб додати партнера — додай об'єкт у масив PARTNERS вгорі файлу.
          Для темного фону футера логотип має бути світлим (білим). */}
      <div style={{
        maxWidth: 1200, margin: '0 auto 24px', paddingTop: 4,
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
      }}>
        <h2 style={{
          color: 'var(--accent-gold)', fontSize: 13, fontWeight: 700,
          textTransform: 'uppercase', letterSpacing: '0.8px', margin: 0,
          fontFamily: "'Montserrat', sans-serif",
        }}>
          Партнери
        </h2>
        <div style={{
          display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center',
          gap: '12px 22px', maxWidth: 760,
        }}>
          {PARTNERS.map((p, i) => (
            <Fragment key={p.name}>
              {i > 0 && (
                <span aria-hidden="true" style={{
                  width: 1, height: 16, background: 'rgba(255,255,255,0.18)',
                }} />
              )}
              <a
                href={p.href}
                target="_blank"
                rel="noreferrer"
                aria-label={p.name}
                className="footer-partner-logo"
                style={{ display: 'inline-flex', opacity: 0.7, transition: 'opacity 0.2s ease' }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.logo}
                  alt={p.name}
                  height={p.height}
                  style={{ height: p.height, width: 'auto', display: 'block' }}
                />
              </a>
            </Fragment>
          ))}
        </div>
      </div>

      {/* ════════ КОПІРАЙТИ ════════ */}
      <div style={{
        borderTop: '1px solid rgba(255,255,255,0.15)', paddingTop: 22, textAlign: 'center',
        fontSize: 13, color: 'rgba(255,255,255,0.6)', maxWidth: 1200, margin: '0 auto'
      }}>
        <p style={{ margin: '0 0 14px 0', fontSize: 14, lineHeight: 1.6, color: 'rgba(255,255,255,0.8)' }}>
          Проєкт існує завдяки підтримці благодійників. Благодійні внески на статутну діяльність приймає ЛОГО «Інститут громадянського суспільства».{' '}
          <a href="/support" style={{ color: '#FAC775', fontWeight: 700, textDecoration: 'underline', textUnderlineOffset: 3 }}>
            Реквізити для благодійників →
          </a>
        </p>
        {/* 25.12.2026: перелінковка між нашими сайтами */}
        <p style={{ margin: '0 0 14px 0', fontSize: 14, lineHeight: 1.8 }}>
          <b style={{ color: '#FAC775' }}>Наші проєкти:</b>{' '}
          <a href="https://storriss.com" target="_blank" rel="noopener" style={{ color: '#ffffff', textDecoration: 'underline', textUnderlineOffset: 3 }}>Storriss: історії з життя</a>
          {' · '}
          <a href="https://lvivdim.com" target="_blank" rel="noopener" style={{ color: '#ffffff', textDecoration: 'underline', textUnderlineOffset: 3 }}>Інститут громадянського суспільства</a>
        </p>
        <p style={{ marginBottom: 6 }}>
          © 2026 Balabony. Історії українською. Усі права захищено згідно із законодавством України.
        </p>
        <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)', margin: '3px 0 0 0' }}>
          Торговельна марка: заявка №m202607908 до Укрпатенту.
        </p>
        <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)', margin: '3px 0 0 0' }}>
          Авторське право: свідоцтво АП №147106 від 18.05.2026 (УКРНОІВІ).
        </p>
        {/* 09.11.2026: підпис студії-розробника — активне посилання на OLBO на всіх сторінках */}
        <p style={{ fontSize: 13, color: '#B5D4F4', fontWeight: 600, margin: '10px 0 0 0' }}>
          Розробка:{' '}
          <a
            href="https://olbo.com.ua/?utm_source=balabony&utm_medium=footer&utm_campaign=credit"
            target="_blank"
            rel="noopener"
            aria-label="Розробка: студія OLBO (відкривається в новій вкладці)"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#ffffff', fontWeight: 600, textDecoration: 'underline', textDecorationColor: '#B5D4F4', textUnderlineOffset: 3, verticalAlign: 'middle', background: 'rgba(181,212,244,0.14)', border: '1px solid rgba(181,212,244,0.45)', borderRadius: 8, padding: '4px 10px' }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/olbo-logo.svg" alt="" height={14} style={{ height: 14, width: 'auto', display: 'block' }} />
          </a>
        </p>
      </div>

      {/* ════════ РЕКВІЗИТИ ФОП (юридичний блок, видно на всіх сторінках) ════════ */}
      <FooterLegalSection />

      <style jsx>{`
        /* ── Logo shimmer ── */
        .footer-logo {
          background: linear-gradient(90deg, #EF9F27 0%, #EF9F27 35%, #FAC775 50%, #EF9F27 65%, #EF9F27 100%);
          background-size: 250% auto;
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          color: transparent;
          animation: footerShimmer 4.5s linear infinite;
        }
        @keyframes footerShimmer {
          0% { background-position: 200% center; }
          100% { background-position: -200% center; }
        }

        /* ── Regular nav links ── */
        .footer-root :global(.footer-link) {
          position: relative;
          transition: color 0.25s ease, transform 0.2s ease;
          display: inline-block;
        }
        .footer-root :global(.footer-link::after) {
          content: '';
          position: absolute;
          left: 0;
          bottom: -2px;
          width: 0;
          height: 1px;
          background: #EF9F27;
          transition: width 0.3s ease;
        }
        .footer-root :global(.footer-link:hover) {
          color: #EF9F27 !important;
          transform: translateX(3px);
        }
        .footer-root :global(.footer-link:hover::after) {
          width: 100%;
        }

        /* 14.11.2026: PageSpeed «області дотику» — мінімум 24 px заввишки для всіх посилань футера */
        .footer-root :global(a) {
          display: inline-block;
          padding-block: 4px;
        }

        /* ── Social text links ── */
        .footer-root :global(.footer-social) {
          position: relative;
          transition: color 0.25s ease, transform 0.25s ease;
        }
        .footer-root :global(.footer-social::after) {
          content: '';
          position: absolute;
          left: 0;
          bottom: -3px;
          width: 0;
          height: 1.5px;
          background: #EF9F27;
          transition: width 0.3s ease;
        }
        .footer-root :global(.footer-social:hover) {
          color: #EF9F27 !important;
          transform: translateY(-2px);
        }
        .footer-root :global(.footer-social:hover::after) {
          width: 100%;
        }

        /* ── Partner logo (ElevenLabs, Benevity) ── */
        .footer-root :global(.footer-partner-logo:hover) {
          opacity: 1 !important;
        }

        /* ── Email button ── */
        .footer-root :global(.footer-email-btn) {
          transition: color 0.25s ease;
        }
        .footer-root :global(.footer-email-btn:hover) {
          color: #EF9F27 !important;
        }

        /* ── Write to us CTA ── */
        .footer-root :global(.footer-cta-write) {
          transition: background 0.25s ease, border-color 0.25s ease,
                      transform 0.2s ease, box-shadow 0.25s ease;
        }
        .footer-root :global(.footer-cta-write:hover) {
          background: rgba(239, 159, 39, 0.25) !important;
          border-color: #EF9F27 !important;
          transform: translateY(-2px);
          box-shadow: 0 6px 18px rgba(239, 159, 39, 0.35);
        }
        .footer-root :global(.footer-cta-arrow) {
          display: inline-block;
          transition: transform 0.25s ease;
        }
        .footer-root :global(.footer-cta-write:hover .footer-cta-arrow),
        .footer-root :global(.footer-support-main:hover .footer-cta-arrow),
        .footer-root :global(.footer-author-cta:hover .footer-cta-arrow) {
          transform: translateX(4px);
        }

        /* ── Become author CTA (golden filled button) ── */
        .footer-root :global(.footer-author-cta) {
          transition: background 0.25s ease, transform 0.2s ease, box-shadow 0.25s ease;
        }
        .footer-root :global(.footer-author-cta:hover) {
          background: #FAC775 !important;
          transform: translateY(-2px);
          box-shadow: 0 6px 18px rgba(239, 159, 39, 0.45);
        }

        /* ── Language donate buttons (UA / EN / DE) ── */
        .footer-root :global(.footer-lang-btn) {
          transition: background 0.25s ease, border-color 0.25s ease,
                      transform 0.2s ease, box-shadow 0.25s ease, color 0.2s ease;
        }
        .footer-root :global(.footer-lang-btn:hover) {
          background: #EF9F27 !important;
          border-color: #FAC775 !important;
          color: #FFFFFF !important;
          transform: translateY(-2px);
          box-shadow: 0 6px 16px rgba(239, 159, 39, 0.4);
        }

        /* ── Inclusivity / Accessibility CTAs ── */
        .footer-root :global(.footer-support-main) {
          transition: color 0.25s ease, transform 0.2s ease;
        }
        .footer-root :global(.footer-support-main:hover) {
          color: #FAC775 !important;
          transform: translateX(3px);
        }

        /* ── Pulsing heart ── */
        .footer-root :global(.footer-heart) {
          display: inline-block;
          animation: footerHeartBeat 1.8s ease-in-out infinite;
          transform-origin: center;
        }
        @keyframes footerHeartBeat {
          0%, 100% { transform: scale(1); }
          15%      { transform: scale(1.2); }
          30%      { transform: scale(1); }
          45%      { transform: scale(1.15); }
          60%      { transform: scale(1); }
        }
      `}</style>
    </footer>
  )
}
