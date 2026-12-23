// Блок добровільної підтримки на головній: золота картка з власним значком
// (книжка, з якої звучить голос). Анімація вимикається через prefers-reduced-motion.
const css = `
.sb-card{position:relative;overflow:hidden;display:flex;align-items:center;gap:22px;flex-wrap:wrap;justify-content:center;
  border-radius:20px;padding:22px 26px;color:#0E1A2B;
  background:radial-gradient(120% 160% at 0% 0%,#fff3d6 0%,#ffd37a 45%,#ef9f27 100%);
  box-shadow:0 0 0 1px rgba(255,214,128,.9),0 10px 40px rgba(239,159,39,.38)}
.sb-card::after{content:'';position:absolute;top:-60%;bottom:-60%;width:90px;left:-160px;transform:rotate(18deg);
  background:linear-gradient(90deg,transparent,rgba(255,255,255,.55),transparent);animation:sb-shine 6s ease-in-out infinite}
.sb-icon{flex:0 0 auto;width:92px;height:92px;border-radius:50%;background:#0E1A2B;display:flex;align-items:center;justify-content:center;
  box-shadow:0 0 0 6px rgba(255,255,255,.55)}
.sb-bar{transform-box:fill-box;transform-origin:center;animation:sb-eq 1.4s ease-in-out infinite}
.sb-text{flex:1 1 320px;text-align:left}
.sb-title{font-size:25px;font-weight:900;line-height:1.2}
.sb-p{margin:6px 0 0;font-size:16px;line-height:1.5;font-weight:600}
.sb-btn{position:relative;z-index:1;display:inline-block;background:#0E1A2B;color:#ffd37a;font-weight:900;font-size:18px;
  padding:15px 34px;border-radius:40px;text-decoration:none;white-space:nowrap;animation:sb-pulse 2.4s ease-out infinite}
.sb-btn:hover{background:#16294a;color:#fff}
.sb-btn:focus-visible{outline:3px solid #fff;outline-offset:3px}
@keyframes sb-shine{0%,60%{left:-160px}100%{left:115%}}
@keyframes sb-eq{0%,100%{transform:scaleY(.45)}50%{transform:scaleY(1)}}
@keyframes sb-pulse{0%{box-shadow:0 0 0 0 rgba(14,26,43,.45)}70%,100%{box-shadow:0 0 0 14px rgba(14,26,43,0)}}
@media (max-width:640px){.sb-card{padding:20px 16px;gap:14px}.sb-text{flex-basis:100%;text-align:center}.sb-btn{width:100%;text-align:center}}
@media (prefers-reduced-motion:reduce){.sb-card::after,.sb-bar,.sb-btn{animation:none}.sb-card::after{display:none}}
`

export default function SupportBlock() {
  return (
    <section aria-label="Підтримайте Балабонів" style={{ maxWidth: 1100, margin: '0 auto', padding: '8px 20px 18px' }}>
      <style>{css}</style>
      <div className="sb-card">
        <div className="sb-icon" aria-hidden="true">
          <svg width="60" height="60" viewBox="0 0 60 60" fill="none">
            <path d="M8 36c8-4 15-3 22 2 7-5 14-6 22-2v13c-8-3-15-2-22 3-7-5-14-6-22-3V36z" fill="#ffd37a" />
            <path d="M30 38v14" stroke="#0E1A2B" strokeWidth="2" />
            {[[14, 14], [22, 22], [30, 28], [38, 20], [46, 12]].map(([x, h], i) => (
              <rect key={x} className="sb-bar" style={{ animationDelay: `${i * 0.18}s` }} x={x - 2.5} y={18 - h / 2} width="5" height={h} rx="2.5" fill="#ef9f27" />
            ))}
          </svg>
        </div>
        <div className="sb-text">
          <div className="sb-title">Підтримайте Балабонів</div>
          <p className="sb-p">Ваш внесок допоможе озвучити твори наших письменників. Він добровільний і не є платою за доступ.</p>
        </div>
        <a className="sb-btn" href="/pidtrymaty">Підтримати&nbsp;→</a>
      </div>
    </section>
  )
}
