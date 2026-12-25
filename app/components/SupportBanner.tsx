// Святковий блок добровільної підтримки: три банери змінюються самі (лише CSS).
// Веде на /pidtrymaty (отримувач — ГО «Інститут громадянського суспільства»).

const css = `
.spb{position:relative;width:100%;max-width:600px;height:196px;margin:0 auto}
.spb-s{position:absolute;inset:0;overflow:hidden;display:flex;align-items:center;gap:14px;padding:18px 22px 8px;box-sizing:border-box;
  border-radius:16px;color:#fff;text-decoration:none;box-shadow:0 8px 22px rgba(0,0,0,.25);text-align:left;
  opacity:0;visibility:hidden;animation:spb-cycle 18s infinite}
.spb-s:nth-of-type(2){animation-delay:6s}
.spb-s:nth-of-type(3){animation-delay:12s}
.spb:hover .spb-s,.spb:focus-within .spb-s{animation-play-state:paused}
.spb-s:focus-visible{outline:3px solid #ffd97a;outline-offset:2px}
.spb-s::before{content:'';position:absolute;inset:0;pointer-events:none;
  background-image:radial-gradient(1.6px 1.6px at 20px 30px,#fff,transparent),radial-gradient(1.2px 1.2px at 90px 80px,rgba(255,255,255,.7),transparent),radial-gradient(1.8px 1.8px at 150px 20px,rgba(255,255,255,.6),transparent),radial-gradient(1.2px 1.2px at 60px 130px,rgba(255,255,255,.5),transparent);
  background-size:170px 150px;animation:spb-snow 12s linear infinite}
.spb-s::after{content:'';position:absolute;left:0;right:0;top:4px;height:10px;pointer-events:none;
  background-image:radial-gradient(circle at 8px 5px,#ff5d5d 3px,transparent 4px),radial-gradient(circle at 36px 5px,#ffd23f 3px,transparent 4px),radial-gradient(circle at 64px 5px,#4fd1ff 3px,transparent 4px),radial-gradient(circle at 92px 5px,#6ee07a 3px,transparent 4px);
  background-size:112px 10px;animation:spb-blink 1.6s ease-in-out infinite alternate}
.spb-t{position:relative;flex:1;min-width:0}
.spb-k{display:block;font-size:10px;font-weight:800;letter-spacing:2px;color:#ffd97a;margin-bottom:4px}
.spb-h{display:block;font-family:Lora,Georgia,serif;font-size:21px;font-weight:700;line-height:1.2}
.spb-d{display:block;font-size:13px;line-height:1.4;margin:6px 0 10px}
.spb-b{display:inline-block;background:linear-gradient(#ffe59a,#f0a92c);color:#3a1d05;font-weight:800;font-size:12px;text-transform:uppercase;padding:9px 18px;border-radius:30px;box-shadow:0 3px 0 #9a6412}
.spb-art{position:relative;flex:0 0 auto;width:112px;height:84px}
@keyframes spb-cycle{0%{opacity:0;visibility:hidden}3%,32%{opacity:1;visibility:visible}35%,100%{opacity:0;visibility:hidden}}
@keyframes spb-snow{to{background-position:0 150px}}
@keyframes spb-blink{from{opacity:.4}to{opacity:1}}
@media (max-width:480px){
  .spb{height:226px}
  .spb-s{padding:18px 16px 8px;gap:8px}
  .spb-h{font-size:18px}
  .spb-d{font-size:12px}
  .spb-art{width:60px;height:45px;align-self:flex-start;margin-top:14px}
}
@media (prefers-reduced-motion:reduce){
  .spb-s,.spb-s::before,.spb-s::after{animation:none}
  .spb-s:first-of-type{opacity:1;visibility:visible}
}
`

const SLIDES = [
  {
    key: 'audio',
    bg: 'linear-gradient(120deg,#06281f,#14634a)',
    title: 'Озвучимо українських письменників разом',
    text: 'Коштів на озвучення поки немає. Ваш внесок наближає запуск аудіоплатформи.',
    button: 'Підтримати озвучення',
    art: (
      <>
        <rect x="30" y="4" width="20" height="32" rx="10" fill="#f4d58a" />
        <path d="M22 28c0 24 36 24 36 0M40 46v9M28 56h24" stroke="#f4d58a" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M14 18v16M6 22v8M66 18v16M74 22v8" stroke="#ff8a6a" strokeWidth="4" strokeLinecap="round" />
      </>
    ),
  },
  {
    key: 'access',
    bg: 'linear-gradient(120deg,#0b1533,#263b82)',
    title: 'Історії, доступні кожному',
    text: 'Для людей з порушеннями зору, переселенців, ветеранів і дітей.',
    button: 'Підтримати платформу',
    art: (
      <>
        <path d="M40 22C34 8 14 12 18 26c3 10 22 20 22 20s19-10 22-20c4-14-16-18-22-4z" fill="#ff6b6b" />
        {[[32, 22], [32, 29], [40, 25], [48, 22]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="2.4" fill="#fff" />)}
        <path d="M8 40q14 2 32 16 18-14 32-16" stroke="#ffe29a" strokeWidth="4" fill="none" strokeLinecap="round" />
      </>
    ),
  },
  {
    key: 'daily',
    bg: 'linear-gradient(120deg,#2b1206,#7a3b12)',
    title: 'Щоб Балабони працювали щодня',
    text: 'Від 100 ₴ на місяць або будь-яка разова сума. Внесок добровільний і не є платою за доступ.',
    button: 'Зробити внесок',
    art: (
      <>
        <circle cx="40" cy="32" r="26" fill="#ffd76a" opacity=".22" />
        <path d="M28 14h24l4 6H24z" fill="#e0a852" />
        <path d="M26 20h28l-3 30H29z" fill="#ffd76a" opacity=".5" />
        <path d="M40 24c8 10 6 18 0 19-6-1-8-9 0-19z" fill="#ff9d2e" />
        <path d="M26 50h28v6H26zM34 8h12v6H34z" fill="#e0a852" />
        <path d="M27 20l2 30M53 20l-2 30" stroke="#e0a852" strokeWidth="2.5" />
      </>
    ),
  },
]

export default function SupportBanner() {
  return (
    <div className="spb">
      <style>{css}</style>
      {SLIDES.map((s) => (
        <a key={s.key} className="spb-s" href="/pidtrymaty" style={{ background: s.bg }}>
          <span className="spb-t">
            <span className="spb-k">БАЛАБОНИ · ПІДТРИМКА</span>
            <span className="spb-h">{s.title}</span>
            <span className="spb-d">{s.text}</span>
            <span className="spb-b">{s.button}</span>
          </span>
          <svg className="spb-art" viewBox="0 0 80 60" aria-hidden="true">{s.art}</svg>
        </a>
      ))}
    </div>
  )
}
