'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { withPlural } from '@/lib/plural'

/**
 * Сторінка продажу друкованого календаря-планувальника на 2027.
 *
 * Форму збираємо ДО оплати (рішення Богдана 12.09.2026): інакше частина
 * покупців закриє вкладку після платежу, і адресу доведеться випрошувати
 * листами. Дані летять у calendar_orders разом зі створенням замовлення,
 * далі фронт сабмітить приховану форму на LiqPay.
 *
 * Зображення лежать у /public/kalendar/. Це рендери сторінок макета, не
 * фото друкованого виробу — фото зробити варто, воно продає краще.
 *
 * Ціна одна — 400 (з 18.12.2026; раніше 550). «Розетку» зі сторінки прибрано 12.09.2026: сторінка
 * продажу не повинна відправляти покупця на майданчик, де ми платимо
 * комісію. Замість порівняння кажемо просто, що нижчої ціни немає, бо
 * продаємо як виробник.
 *
 * Знижку для рівня «Знавець Балабонів» показує /api/kalendar/price, а
 * реальну суму для LiqPay рахує /api/kalendar/create — клієнту тут не
 * вірять.
 */

const GOLD   = '#ef9f27'
const GOLD_L = '#FAC775'
const CREAM  = '#f5f0e8'
const TEXT   = '#dbe4f0'
const MUTED  = '#8CA0B8'
const CARD   = '#0f1f38'
const LINE   = 'rgba(239,159,39,.25)'
const SERIF  = "'Lora', Georgia, serif"

const PRICE = 400
const MAX_QTY = 5

const PAGES = [
  { src: '/kalendar/sichen.webp',       name: 'Січень',
    cap: 'Великі клітинки з місцем для записів і поле «Нотатки» збоку' },
  { src: '/kalendar/traven.webp',       name: 'Травень',
    cap: 'Свята позначені просто в сітці — державні, церковні й пам’ятні дати' },
  { src: '/kalendar/richnyi-plan.webp', name: 'Річний план',
    cap: 'Увесь 2027-й на одному аркуші' },
]

const input: React.CSSProperties = {
  width: '100%',
  padding: '.6rem .75rem',
  background: 'rgba(255,255,255,.04)',
  border: '1px solid rgba(255,255,255,.15)',
  borderRadius: 8,
  color: CREAM,
  fontSize: '1rem',
  fontFamily: 'inherit',
}

const label: React.CSSProperties = {
  display: 'block',
  fontSize: '.85rem',
  color: MUTED,
  marginBottom: '.3rem',
}

export default function KalendarPage() {
  const [i, setI]         = useState(0)
  const [zoom, setZoom]   = useState(false)
  const [price, setPrice] = useState<{ price: number; base: number; expert: boolean; toExpert: number | null } | null>(null)
  const [qty, setQty]     = useState(1)
  const [busy, setBusy]   = useState(false)
  const [err, setErr]     = useState('')
  const [form, setForm]   = useState({
    buyerName: '', buyerPhone: '', buyerEmail: '',
    npCity: '', npBranch: '', comment: '',
  })

  // Ціну питаємо в сервера: рівень читача видно тільки там.
  useEffect(() => {
    fetch('/api/kalendar/price')
      .then(r => r.json())
      .then(d => setPrice(d))
      .catch(() => {})
  }, [])

  const unit = price?.price ?? PRICE

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }))

  async function order() {
    setErr('')
    setBusy(true)
    try {
      const res = await fetch('/api/kalendar/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, qty }),
      })
      const d = await res.json()
      if (!res.ok) {
        setErr(d?.error || 'Не вдалося створити замовлення')
        setBusy(false)
        return
      }
      // Приховану форму сабмітимо самі — LiqPay приймає лише POST.
      const f = document.createElement('form')
      f.method = 'POST'
      f.action = 'https://www.liqpay.ua/api/3/checkout'
      f.acceptCharset = 'utf-8'
      for (const [k, v] of Object.entries({ data: d.data, signature: d.signature })) {
        const inp = document.createElement('input')
        inp.type = 'hidden'; inp.name = k; inp.value = String(v)
        f.appendChild(inp)
      }
      document.body.appendChild(f)
      f.submit()
    } catch {
      setErr('Не вдалося зв’язатися із сервером. Спробуйте ще раз.')
      setBusy(false)
    }
  }

  return (
    <main style={{ background: '#0a1628', minHeight: '100vh', padding: '1.5rem 1rem 4rem' }}>
      <div style={{ maxWidth: 900, margin: '0 auto', color: TEXT, lineHeight: 1.7 }}>

        {/* Заголовки — золотом, текст — світлим. Золото тут несе ієрархію,
            а не прикрасу: три рівні (золото / кремовий / приглушений) */}
        <h1 style={{ fontFamily: SERIF, fontSize: 'clamp(1.4rem,4vw,2rem)', color: GOLD_L,
                     fontWeight: 400, margin: '.5rem 0 .75rem' }}>
          Настінний календар-планувальник на 2027 рік від Балабонів
        </h1>
        <p style={{ fontSize: '1.05rem', marginBottom: '.9rem' }}>
          Фірмовий подарунковий планувальник: поле для нотаток на кожному
          місяці, державні й церковні свята просто в сітці. Ми зробили його
          самі — від макета до друку, як робимо все на цій платформі.
        </p>

        {/* ── Гортання сторінок ─────────────────────────────
            Обводка золотом: зовнішня рамка кольору бренду, всередині
            вузьке біле паспарту. Це потрібно не лише для краси — сам
            макет календаря бірюзовий, і без золотої рамки знімок
            випадає з палітри сайту. */}
        <div style={{ background: CARD, border: `1px solid ${LINE}`, borderRadius: 12,
                      padding: '.85rem', margin: '1.5rem 0 .75rem' }}>
          <div style={{
            border: `2px solid ${GOLD}`,
            borderRadius: 10,
            padding: 6,
            background: 'rgba(239,159,39,.08)',
            boxShadow: '0 0 0 1px rgba(255,255,255,.06) inset',
          }}>
            <div style={{ background: '#fff', borderRadius: 4, overflow: 'hidden',
                          aspectRatio: '1190/842',
                          boxShadow: '0 2px 14px rgba(0,0,0,.35)' }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={PAGES[i].src} alt={`Календар 2027, ${PAGES[i].name}`}
                   onClick={() => setZoom(true)}
                   title="Натисніть, щоб роздивитися"
                   style={{ width: '100%', height: '100%', objectFit: 'contain',
                            display: 'block', cursor: 'zoom-in' }} />
            </div>
          </div>
          <div style={{ textAlign: 'center', marginTop: '.7rem', minHeight: '2.6em' }}>
            <b style={{ display: 'block', color: GOLD_L, fontWeight: 500 }}>{PAGES[i].name}</b>
            <span style={{ fontSize: '.92rem' }}>{PAGES[i].cap}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center',
                        gap: '.75rem', marginTop: '.6rem' }}>
            <button onClick={() => setI((i - 1 + PAGES.length) % PAGES.length)}
                    aria-label="Попередня сторінка" style={btn}>←</button>
            <div style={{ display: 'flex', gap: 8 }}>
              {PAGES.map((_, k) => (
                <span key={k} onClick={() => setI(k)} role="button" tabIndex={0}
                      aria-label={`Сторінка ${k + 1}`}
                      onKeyDown={e => { if (e.key === 'Enter') setI(k) }}
                      style={{ width: 10, height: 10, borderRadius: '50%', cursor: 'pointer',
                               background: k === i ? GOLD : 'rgba(255,255,255,.18)' }} />
              ))}
            </div>
            <button onClick={() => setI((i + 1) % PAGES.length)}
                    aria-label="Наступна сторінка" style={btn}>→</button>
          </div>

          {/* Три факти, які вирішують покупку, стоять під знімком, а не
              внизу сторінки, куди більшість не долистує. */}
          <p style={{ textAlign: 'center', marginTop: '.9rem', marginBottom: 0,
                      color: CREAM, fontSize: '.95rem' }}>
            <b>29,7 × 42 см (А3)</b> · <b>15 сторінок</b> · кріплення пружина
          </p>
          <p style={{ textAlign: 'center', margin: '.3rem 0 0', color: MUTED, fontSize: '.85rem' }}>
            Натисніть на знімок, щоб роздивитися
          </p>
        </div>

        {/* 18.12.2026: календар знову продається, за ціною виробника — 400 грн для всіх.
            Кошти йдуть на підтримку платформи. Оплата — LiqPay (мерчант ФОП, ГО продавати не може).
            Форму збираємо ДО оплати: адреса Нової пошти потрібна для відправлення. */}
        <div id="zamovlennia" style={{ background: CARD, border: `1px solid rgba(239,159,39,.55)`,
                      borderRadius: 12, padding: '1.25rem', margin: '2rem 0' }}>
          <div style={{ fontSize: '1.35rem', color: GOLD_L, fontWeight: 500 }}>
            Календар-планувальник 2027 — {PRICE} грн
          </div>
          <p style={{ margin: '.6rem 0 1rem' }}>
            Продаємо за ціною виробника: {PRICE} грн за примірник. Усі кошти йдуть на підтримку
            платформи Balabony. Оплатити можна онлайн карткою через LiqPay. Доставка Новою
            поштою за тарифами перевізника.
          </p>
          <p style={{ margin: '0 0 1rem' }}>
            Питання щодо замовлення: телефон і Viber{' '}
            <a href="tel:+380983302416" style={{ color: GOLD_L }}>098 330 24 16</a>.
          </p>

          <form
            onSubmit={e => { e.preventDefault(); order() }}
            style={{ display: 'grid', gap: '.8rem' }}
          >
            <div>
              <label htmlFor="cal-name" style={label}>Прізвище та ім’я</label>
              <input id="cal-name" style={input} value={form.buyerName} onChange={set('buyerName')}
                     autoComplete="name" required />
            </div>
            <div>
              <label htmlFor="cal-phone" style={label}>Телефон</label>
              <input id="cal-phone" style={input} value={form.buyerPhone} onChange={set('buyerPhone')}
                     autoComplete="tel" inputMode="tel" placeholder="0XX XXX XX XX" required />
            </div>
            <div>
              <label htmlFor="cal-email" style={label}>Електронна пошта (необов’язково)</label>
              <input id="cal-email" style={input} value={form.buyerEmail} onChange={set('buyerEmail')}
                     autoComplete="email" inputMode="email" />
            </div>
            <div>
              <label htmlFor="cal-city" style={label}>Місто</label>
              <input id="cal-city" style={input} value={form.npCity} onChange={set('npCity')}
                     autoComplete="address-level2" required />
            </div>
            <div>
              <label htmlFor="cal-branch" style={label}>Відділення Нової пошти</label>
              <input id="cal-branch" style={input} value={form.npBranch} onChange={set('npBranch')}
                     placeholder="Наприклад, відділення № 5" required />
            </div>
            <div>
              <label htmlFor="cal-qty" style={label}>Кількість (від 1 до {MAX_QTY})</label>
              <input id="cal-qty" style={{ ...input, maxWidth: 120 }} type="number" min={1} max={MAX_QTY}
                     value={qty}
                     onChange={e => setQty(Math.max(1, Math.min(MAX_QTY, parseInt(e.target.value, 10) || 1)))} />
            </div>
            <div>
              <label htmlFor="cal-comment" style={label}>Коментар (необов’язково)</label>
              <textarea id="cal-comment" style={{ ...input, minHeight: 70 }} value={form.comment}
                        maxLength={300} onChange={set('comment')} />
            </div>

            <div style={{ color: CREAM, fontSize: '1.05rem' }}>
              До сплати: <b>{unit * qty} грн</b>
            </div>
            {err && <div role="alert" style={{ color: '#ff9b8a' }}>{err}</div>}
            <button type="submit" disabled={busy}
                    style={{ ...btn, fontSize: '1.05rem', padding: '.7rem 1.2rem',
                             opacity: busy ? .6 : 1, cursor: busy ? 'wait' : 'pointer' }}>
              {busy ? 'Зачекайте…' : `Оплатити онлайн ${unit * qty} грн`}
            </button>
          </form>
        </div>

        {/* Блок подарунка стоїть ПІД формою навмисно. Над нею він забирав би
            покупців: людина, готова заплатити, читає «можна безкоштовно» і
            йде думати. Тут його бачить той, хто вже прогорнув повз оплату. */}
        <h2 style={h2}>Календарі для найкращих авторів</h2>
        <p>
          Найкращим авторам Balabony ми дарували календарі-планувальники. Тепер їх може придбати кожен.
        </p>

        <h2 style={h2}>Що всередині</h2>
        <ul style={ul}>
          <li>12 місяців — великі клітинки з місцем для записів, поле «Нотатки» збоку</li>
          <li>Річний план — увесь 2027-й на одному аркуші</li>
          <li>Календар свят — державні, церковні, професійні та міжнародні</li>
          <li>План відпочинку на 2028 рік</li>
        </ul>

        <h2 style={h2}>Характеристики</h2>
        <ul style={ul}>
          <li>Формат: 29,7 × 42 см (А3), альбомна орієнтація</li>
          <li>Сторінок: 15</li>
          <li>Кріплення: пружина</li>
          <li>Матеріал: папір</li>
          <li>Тип паперу: офсетний</li>
          <li>Країна-виробник: Україна</li>
        </ul>

        <h2 style={h2}>Потрібен просто аркуш?</h2>
        <p>
          Якщо великий настінний планер зайвий, а треба тільки сітка на рік —
          у нас є три безкоштовні макети А4 у PDF. Без полів для нотаток і без
          свят, зате друкуються на домашньому принтері.{' '}
          <Link href="/kalendar-2027" style={{ color: GOLD_L }}>
            Календар 2027 роздрукувати безкоштовно →
          </Link>
        </p>

        {/* Навіщо цей блок: сторінка продавала предмет, але не пояснювала,
            хто його продає і куди йдуть гроші. Плюс зі сторінки календаря
            не було ЖОДНОГО виходу на саму платформу — людина приходила з
            пошуку за календарем і йшла, хоча сенс затії був зворотний. */}
        <h2 style={h2}>Чому календар робить літературна платформа</h2>
        <p>
          Балабони — це українські історії, серіали й казки, які пишуть живі
          автори. Ми видаємо їх на сайті й у чотирьох друкованих газетах, і вже
          двадцять з гаком років маємо справу з папером: макет, коректура, друк,
          відправлення поштою.
        </p>
        <p>
          Календар виріс звідти ж. Це не куплений на стороні товар із перебитою
          наліпкою: макет наш, друк ми замовляли самі.
        </p>
        <p>
          Якщо ви тут уперше:{' '}
          <Link href="/stories" style={{ color: GOLD_L }}>почніть з історій</Link>
          {' '}або{' '}
          <Link href="/episodes" style={{ color: GOLD_L }}>подивіться серіали</Link>.
          Читати можна безкоштовно.
        </p>

        <p style={{ color: MUTED, fontSize: '.9rem', marginTop: '2rem' }}>
          Календар-планувальник є твором, захищеним авторським правом.
        </p>
      </div>

      {/* Збільшення знімка. Той, хто вагається, хоче роздивитися сітку
          зблизька — інакше йому доводиться вірити на слово. */}
      {zoom && (
        <div
          onClick={() => setZoom(false)}
          role="dialog"
          aria-label={`Календар 2027, ${PAGES[i].name}`}
          style={{
            position: 'fixed', inset: 0, zIndex: 1000,
            background: 'rgba(4,10,20,.92)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '1rem', cursor: 'zoom-out',
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={PAGES[i].src} alt={`Календар 2027, ${PAGES[i].name}`}
               style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain',
                        borderRadius: 6, background: '#fff' }} />
          <button onClick={() => setZoom(false)} aria-label="Закрити"
                  style={{ position: 'fixed', top: 14, right: 16, font: 'inherit',
                           fontSize: '1.6rem', lineHeight: 1, color: CREAM,
                           background: 'transparent', border: 0, cursor: 'pointer' }}>
            ×
          </button>
        </div>
      )}
    </main>
  )
}

const btn: React.CSSProperties = {
  font: 'inherit',
  cursor: 'pointer',
  background: 'rgba(239,159,39,.10)',
  color: GOLD_L,
  border: '1px solid rgba(239,159,39,.55)',
  borderRadius: 8,
  padding: '.45rem 1rem',
}

const h2: React.CSSProperties = {
  fontFamily: SERIF, fontSize: '1.25rem', color: GOLD_L,
  fontWeight: 400, margin: '2rem 0 .6rem',
}

const ul: React.CSSProperties = { margin: '0 0 .9rem', paddingLeft: '1.2rem' }
