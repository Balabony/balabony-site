// Малий банер передплати Storriss під текстом дорослих творів (25.12.2026,
// текст і заголовок погоджені Богданом). На дитячих творах не показуємо.
const HREF =
  'https://storriss.com/subscription?utm_source=balabony&utm_medium=banner&utm_campaign=pidpyska2027'

const CSS = `
.stb{display:flex;flex-wrap:wrap;align-items:center;gap:14px 20px;margin:24px 0;padding:16px 18px;border-radius:12px;background:#11271c;color:#f6efe0;text-decoration:none;font-family:'Montserrat',sans-serif}
.stb-l{flex:1 1 280px;display:block}
.stb-k{display:block;font-size:11px;font-weight:700;letter-spacing:3px;color:#e9b654}
.stb-h{display:block;margin:4px 0;font-family:'Lora',Georgia,serif;font-size:20px;font-weight:700;line-height:1.3}
.stb-t{display:block;font-size:13px;line-height:1.5;color:#d8d5c8}
.stb-r{flex:0 0 auto;margin:0 auto;text-align:center;display:block}
.stb-p{display:block;margin-bottom:8px;font-size:12px}
.stb-p b{font-family:'Lora',Georgia,serif;font-size:22px;color:#e9b654}
.stb-b{display:inline-block;padding:10px 18px;border-radius:20px;background:#c9321f;color:#fff;font-size:12px;font-weight:700;letter-spacing:.5px}
.stb:focus-visible{outline:3px solid #e9b654;outline-offset:3px}
`

export default function StorrissBanner() {
  return (
    <>
      <style>{CSS}</style>
      <a className="stb" href={HREF} target="_blank" rel="noopener">
        <span className="stb-l">
          <span className="stb-k">STORRISS</span>
          <span className="stb-h">Історії, яких ви ще не читали</span>
          <span className="stb-t">
            Історії українських авторів, яких немає у вільному доступі. Щотижня нові.
            <br />
            Кошти йдуть на підтримку платформи і незалежних журналістів.
          </span>
        </span>
        <span className="stb-r">
          <span className="stb-p">з 1 січня від <b>39</b> грн на місяць</span>
          <span className="stb-b">ОБРАТИ ПЕРЕДПЛАТУ</span>
        </span>
      </a>
    </>
  )
}
