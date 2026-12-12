/**
 * Підсумки конкурсу «П'ять вечорів» (оголошені 12.12.2026).
 *
 * Дані вписані вручну, бо підсумок — це підписаний протокол, а не жива
 * вибірка з бази: після оголошення цифри змінюватися не повинні.
 * Читацький бал рахується за місцем: з двох робіт над порогом перша
 * отримує 50, друга 25 (формула в умовах на /konkursy).
 * Місця 3–10 впорядковані за редакційним балом; при рівних 43 вище
 * стоїть робота з більшою кількістю дочитувань.
 */

const FONT  = "'Montserrat', Arial, sans-serif"
const SERIF = "'Lora', Georgia, serif"
const NAVY_DEEP = '#0a1628'
const GOLD  = '#ef9f27'
const GOLD_SOFT = '#FAC775'
const CREAM = '#f5f0e8'
const SOFT  = '#dbe4f0'
const MUTED = '#9fb0c6'

type Row = {
  place: number
  author: string
  work: string
  reads: number
  editor: number
  total?: number
}

const ROWS: Row[] = [
  { place: 1,  author: 'Aurelius Odel',       work: '«П’ять пальців долі»',    reads: 28, editor: 45, total: 95 },
  { place: 2,  author: 'Олена Гаражина',      work: '«Війна. Люди та звіри»',       reads: 16, editor: 41, total: 66 },
  { place: 3,  author: 'Олександр Трегубов',  work: '«Вилізти з болота»',           reads: 6,  editor: 49 },
  { place: 4,  author: 'Анна Другова',        work: '«Ніколи не подорожуй сама»',   reads: 1,  editor: 46 },
  { place: 5,  author: 'Таміла Тарасенко',    work: '«Улюблена Олина іграшка»',     reads: 3,  editor: 43 },
  { place: 6,  author: 'Наталі Артріч',       work: '«Ласуня»',                     reads: 0,  editor: 43 },
  { place: 7,  author: 'Галка Весела',        work: '«Третій»',                     reads: 0,  editor: 42 },
  { place: 8,  author: 'Аліна Слюта',         work: '«Родинна хроніка»',            reads: 0,  editor: 38 },
  { place: 9,  author: 'Оксана Проценко',     work: '«Рішення»',                    reads: 0,  editor: 27 },
  { place: 10, author: 'Дарина Белінська',    work: '«Вижити»',                     reads: 0,  editor: 25 },
]

const th: React.CSSProperties = {
  textAlign: 'left', fontSize: 11.5, fontWeight: 800, letterSpacing: 0.6,
  textTransform: 'uppercase', color: MUTED, padding: '8px 8px',
  borderBottom: '1px solid rgba(239,159,39,0.35)',
}
const td: React.CSSProperties = { fontSize: 14, color: SOFT, padding: '10px 8px', verticalAlign: 'top' }

export default function PyatVechorivResults() {
  return (
    <section aria-labelledby="pv-pidsumky" style={{
      marginTop: 24, padding: '20px 18px', borderRadius: 12,
      background: NAVY_DEEP, borderLeft: `3px solid ${GOLD}`, fontFamily: FONT,
    }}>
      <h2 id="pv-pidsumky" style={{
        fontFamily: SERIF, fontSize: 24, fontWeight: 700, color: CREAM, margin: 0,
      }}>
        Підсумки конкурсу
      </h2>

      <p style={{ fontSize: 15, lineHeight: 1.65, color: SOFT, margin: '12px 0 0' }}>
        Поріг допуску в 10 дочитувань подолали дві роботи, тому призових місць два.
        Третє місце не присуджується, 1 500 ₴ переходять на наступний сезон.
      </p>

      <ul style={{ listStyle: 'none', padding: 0, margin: '16px 0 0', display: 'grid', gap: 10 }}>
        <li style={{ padding: '12px 14px', borderRadius: 9, border: '1px solid rgba(239,159,39,0.5)' }}>
          <div style={{ fontSize: 13, fontWeight: 800, color: GOLD, letterSpacing: 0.5 }}>І МІСЦЕ · 4 000 ₴</div>
          <div style={{ fontSize: 16, fontWeight: 700, color: CREAM, marginTop: 4 }}>
            Aurelius Odel, «П&#8217;ять пальців долі»
          </div>
          <div style={{ fontSize: 14, color: MUTED, marginTop: 3 }}>95 балів: читачі 50, редакція 45</div>
        </li>
        <li style={{ padding: '12px 14px', borderRadius: 9, border: '1px solid rgba(239,159,39,0.5)' }}>
          <div style={{ fontSize: 13, fontWeight: 800, color: GOLD, letterSpacing: 0.5 }}>ІІ МІСЦЕ · 2 500 ₴</div>
          <div style={{ fontSize: 16, fontWeight: 700, color: CREAM, marginTop: 4 }}>
            Олена Гаражина, «Війна. Люди та звіри»
          </div>
          <div style={{ fontSize: 14, color: MUTED, marginTop: 3 }}>66 балів: читачі 25, редакція 41</div>
        </li>
      </ul>

      <h3 style={{ fontSize: 15, fontWeight: 700, color: GOLD_SOFT, margin: '22px 0 0' }}>
        Усі роботи конкурсу
      </h3>
      <p style={{ fontSize: 13.5, lineHeight: 1.6, color: MUTED, margin: '6px 0 0' }}>
        Роботи, які не подолали поріг, не отримують читацького бала, тому для них
        показано лише редакційний. Їхні місця визначені за редакційним балом.
      </p>

      <div style={{ overflowX: 'auto', marginTop: 10 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 420 }}>
          <caption style={{
            position: 'absolute', width: 1, height: 1, overflow: 'hidden',
            clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap',
          }}>
            Підсумкова таблиця конкурсу «П&#8217;ять вечорів»
          </caption>
          <thead>
            <tr>
              <th scope="col" style={th}>Місце</th>
              <th scope="col" style={th}>Автор і робота</th>
              <th scope="col" style={th}>Дочитування</th>
              <th scope="col" style={th}>Редакція</th>
              <th scope="col" style={th}>Разом</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map(r => (
              <tr key={r.place} style={{ borderBottom: '1px solid rgba(159,176,198,0.18)' }}>
                <td style={{ ...td, fontWeight: 800, color: r.place <= 2 ? GOLD : SOFT }}>{r.place}</td>
                <th scope="row" style={{ ...td, textAlign: 'left', fontWeight: 400 }}>
                  <span style={{ display: 'block', fontWeight: 700, color: CREAM }}>{r.author}</span>
                  <span style={{ display: 'block', color: MUTED, fontSize: 13 }}>{r.work}</span>
                </th>
                <td style={td}>{r.reads}</td>
                <td style={td}>{r.editor}</td>
                <td style={{ ...td, fontWeight: r.total ? 700 : 400, color: r.total ? GOLD_SOFT : MUTED }}>
                  {r.total ?? '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p style={{ fontSize: 13.5, lineHeight: 1.6, color: MUTED, margin: '14px 0 0' }}>
        Оскаржити результати можна протягом 10 днів після оголошення.
      </p>
    </section>
  )
}
