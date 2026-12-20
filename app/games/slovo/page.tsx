'use client';

// FILE: app/games/slovo/page.tsx
// 20.12.2026: гра «Слово» — українська гра в слова на зразок Wordle.
// Правила й налаштування перенесено зі storriss.com/game (5, 6 чи 7 літер,
// стільки ж спроб, одна підказка на вибрану клітинку, «Здатися», без
// обмеження часу). Код і словник зроблено заново. 20.12.2026: за проханням
// Назара лише прості слова (близько 1000) і без «складного» рівня.
// Доступність: гру можна пройти лише з клавіатури та екранного читача —
// поле для слова, оголошення результату кожної спроби текстом, стан літер
// на клавішах у підписах, а клітинки різняться не тільки кольором, а й
// заливкою, рамкою та позначкою.

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SECRET_WORDS } from '@/lib/games/slovo-secret-words';

/* ===================== БРЕНД ===================== */
const NAVY = '#0E1A2B', NAVY2 = '#14253B', GOLD = '#EF9F27', CREAM = '#FFF8EE';
const CARD = '#193049', GOLD_LIGHT = '#FAC775', TEXT_SOFT = '#CFE3FA', TEXT_DESC = '#E3EFFB';
const MISS_BG = '#22303F', MISS_TEXT = '#A3B1C2';

/* ===================== ЛОГІКА ===================== */
type Len = 5 | 6 | 7;
type Mark = 'hit' | 'near' | 'miss';
type Phase = 'idle' | 'play' | 'won' | 'lost';

const LETTERS = "абвгґдеєжзиіїйклмнопрстуфхцчшщьюя'";
// 20.12.2026: «Enter» і «Стерти» винесено в окремий ряд великих кнопок,
// а апостроф — у третій ряд, щоб на телефоні кожна клавіша була не менша
// за 24 пікселі (вимога WCAG 2.2 до розміру цілі).
const ROWS: string[][] = [
  ['й', 'ц', 'у', 'к', 'е', 'н', 'г', 'ш', 'щ', 'з', 'х', 'ї'],
  ['ф', 'і', 'в', 'а', 'п', 'р', 'о', 'л', 'д', 'ж', 'є'],
  ['ґ', 'я', 'ч', 'с', 'м', 'и', 'т', 'ь', 'б', 'ю', "'"],
  ['BACK', 'ENTER'],
];
const LEN_WORDS: Record<Len, string> = { 5: 'пʼять', 6: 'шість', 7: 'сім' };
const LEN_GEN: Record<Len, string> = { 5: 'пʼяти', 6: 'шести', 7: 'семи' };
const MARK_TEXT: Record<Mark, string> = {
  hit: 'є, на своєму місці',
  near: 'є в слові, але в іншому місці',
  miss: 'немає в слові',
};

function normalize(raw: string, max: number): string {
  const s = raw.toLowerCase().replace(/[’ʼ`´]/g, "'");
  let out = '';
  for (const ch of s) if (LETTERS.includes(ch)) out += ch;
  return Array.from(out).slice(0, max).join('');
}
function say(ch: string): string { return ch === "'" ? 'апостроф' : ch.toUpperCase(); }
function show(ch: string): string { return ch === "'" ? 'ʼ' : ch; }
function wordShow(w: string): string { return w.replace(/'/g, 'ʼ'); }

function evaluate(guess: string[], secret: string[]): Mark[] {
  const res: Mark[] = guess.map(() => 'miss');
  const left: Record<string, number> = {};
  secret.forEach((ch, i) => { if (guess[i] === ch) res[i] = 'hit'; else left[ch] = (left[ch] || 0) + 1; });
  guess.forEach((ch, i) => { if (res[i] !== 'hit' && left[ch]) { res[i] = 'near'; left[ch]--; } });
  return res;
}
const RANK: Record<Mark, number> = { miss: 0, near: 1, hit: 2 };

function pickSecret(len: Len): string {
  const list = SECRET_WORDS[len];
  let recent: string[] = [];
  try { recent = JSON.parse(localStorage.getItem('bb-slovo-recent') || '[]'); } catch { /* немає сховища */ }
  const fresh = list.filter((w) => !recent.includes(w));
  const pool = fresh.length ? fresh : list;
  const w = pool[Math.floor(Math.random() * pool.length)];
  try { localStorage.setItem('bb-slovo-recent', JSON.stringify([w, ...recent].slice(0, 60))); } catch { /* немає сховища */ }
  return w;
}

let dictCache: Record<string, Set<string>> | null = null;

/* ===================== СТОРІНКА ===================== */
export default function SlovoPage() {
  const [len, setLen] = useState<Len>(5);
  const [phase, setPhase] = useState<Phase>('idle');
  const [secret, setSecret] = useState('');
  const [guesses, setGuesses] = useState<string[]>([]);
  const [current, setCurrent] = useState('');
  const [message, setMessage] = useState('');
  const [announce, setAnnounce] = useState('');
  const [hintUsed, setHintUsed] = useState(false);
  const [hintPicking, setHintPicking] = useState(false);
  const [hintPos, setHintPos] = useState<number | null>(null);
  const [dict, setDict] = useState<Record<string, Set<string>> | null>(dictCache);
  const [shake, setShake] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const gameRef = useRef<HTMLElement>(null);
  const endRef = useRef<HTMLHeadingElement>(null);

  const secretArr = useMemo(() => Array.from(secret), [secret]);
  const marks = useMemo(() => guesses.map((g) => evaluate(Array.from(g), secretArr)), [guesses, secretArr]);
  const keyState = useMemo(() => {
    const st: Record<string, Mark> = {};
    guesses.forEach((g, gi) => Array.from(g).forEach((ch, i) => {
      const m = marks[gi][i];
      if (!st[ch] || RANK[m] > RANK[st[ch]]) st[ch] = m;
    }));
    return st;
  }, [guesses, marks]);

  // підказка-повідомлення над полем зникає сама за кілька секунд
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => setMessage(''), 2800);
    return () => clearTimeout(t);
  }, [message]);

  // словник завантажуємо один раз
  useEffect(() => {
    if (dictCache) return;
    fetch('/games/slovo/slovnyk.json')
      .then((r) => r.json())
      .then((j: Record<string, string[]>) => {
        const d: Record<string, Set<string>> = {};
        for (const k of Object.keys(j)) d[k] = new Set(j[k]);
        dictCache = d; setDict(d);
      })
      .catch(() => { /* без словника приймаємо будь-яке слово */ });
  }, []);

  const speak = (text: string) => { setAnnounce(''); setTimeout(() => setAnnounce(text), 30); };

  const start = useCallback((ln: Len = len) => {
    const w = pickSecret(ln);
    setSecret(w); setGuesses([]); setCurrent(''); setMessage('');
    setHintUsed(false); setHintPicking(false); setHintPos(null);
    setPhase('play');
    speak(`Нова гра. Загадано слово з ${ln} літер, у вас ${ln} спроб. Наберіть слово й натисніть Enter.`);
    setTimeout(() => {
      // 20.12.2026: на ноутбуці вся гра має вміщатися в екран без гортання
      const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      gameRef.current?.scrollIntoView?.({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
      if (window.matchMedia?.('(pointer: fine)').matches) inputRef.current?.focus({ preventScroll: true });
    }, 80);
  }, [len]);

  const submit = useCallback(() => {
    if (phase !== 'play') return;
    const arr = Array.from(current);
    if (arr.length < len) {
      setMessage(`Потрібно ${len} літер, набрано ${arr.length}.`); speak(`Потрібно ${len} літер, набрано ${arr.length}.`); setShake((s) => s + 1); return;
    }
    if (dict && dict[String(len)] && !dict[String(len)].has(current) && current !== secret) {
      setMessage('Такого слова немає в словнику. Спробуйте інше.'); speak(`Слова «${wordShow(current)}» немає в словнику. Спробуйте інше.`); setShake((s) => s + 1); return;
    }
    const m = evaluate(arr, secretArr);
    const next = [...guesses, current];
    setGuesses(next); setCurrent(''); setMessage('');
    const detail = arr.map((ch, i) => `${say(ch)} — ${MARK_TEXT[m[i]]}`).join('. ');
    if (current === secret) {
      setPhase('won');
      speak(`Спроба ${next.length} з ${len}: «${wordShow(current)}». Вгадали! Загадане слово — «${wordShow(secret)}».`);
      setTimeout(() => endRef.current?.focus(), 80);
    } else if (next.length >= len) {
      setPhase('lost');
      speak(`Спроба ${next.length} з ${len}: «${wordShow(current)}». ${detail}. Спроби закінчилися. Загадане слово — «${wordShow(secret)}».`);
      setTimeout(() => endRef.current?.focus(), 80);
    } else {
      speak(`Спроба ${next.length} з ${len}: «${wordShow(current)}». ${detail}. Залишилося спроб: ${len - next.length}.`);
    }
  }, [phase, current, len, dict, secret, secretArr, guesses]);

  const typeKey = useCallback((k: string) => {
    if (phase !== 'play') return;
    if (k === 'ENTER') { submit(); return; }
    if (k === 'BACK') { setCurrent((c) => Array.from(c).slice(0, -1).join('')); setMessage(''); return; }
    setCurrent((c) => normalize(c + k, len)); setMessage('');
  }, [phase, submit, len]);

  // фізична клавіатура, коли фокус не в полі вводу
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phase !== 'play' || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target as HTMLElement;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      if (e.key === 'Enter') { if (t && t.tagName === 'BUTTON') return; e.preventDefault(); submit(); return; }
      if (e.key === 'Backspace') { e.preventDefault(); typeKey('BACK'); return; }
      const ch = normalize(e.key, 1);
      if (ch && e.key.length === 1) { e.preventDefault(); typeKey(ch); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, submit, typeKey]);

  const openHint = (pos: number) => {
    setHintPos(pos); setHintUsed(true); setHintPicking(false);
    speak(`Підказка: літера № ${pos + 1} — ${say(secretArr[pos])}.`);
    setTimeout(() => { if (window.matchMedia?.('(pointer: fine)').matches) inputRef.current?.focus({ preventScroll: true }); }, 50);
  };
  const giveUp = () => {
    setPhase('lost'); speak(`Ви здалися. Загадане слово — «${wordShow(secret)}».`);
    setTimeout(() => endRef.current?.focus(), 80);
  };
  const changeLen = (n: Len) => { setLen(n); if (phase !== 'idle') start(n); };

  /* ---- стилі ---- */
  const wrap: React.CSSProperties = { background: `linear-gradient(180deg, ${NAVY} 0%, ${NAVY2} 50%, ${NAVY} 100%)`, color: TEXT_DESC, padding: '28px 4% calc(96px + env(safe-area-inset-bottom, 0px))', fontFamily: 'Montserrat, sans-serif', display: 'flex', flexDirection: 'column', alignItems: 'center', minHeight: '100vh' };
  const inner: React.CSSProperties = { width: '100%', maxWidth: 520 };
  const ROW: React.CSSProperties = { display: 'flex', gap: 8, marginBottom: 10, width: '100%' };
  const plaque = (active: boolean): React.CSSProperties => ({ flex: '1 1 0', minWidth: 0, padding: '10px 6px', borderRadius: 10, fontSize: 15.5, fontWeight: 700, textAlign: 'center', whiteSpace: 'nowrap', cursor: 'pointer', background: active ? GOLD : CARD, color: active ? NAVY : GOLD_LIGHT, border: active ? `1.5px solid ${GOLD}` : '1.5px solid rgba(250,199,117,0.3)' });
  const bigBtn: React.CSSProperties = { fontSize: 18, fontWeight: 700, padding: '12px 28px', borderRadius: 12, border: 'none', background: GOLD, color: NAVY, cursor: 'pointer' };
  const ghost: React.CSSProperties = { flex: '1 1 0', fontSize: 14.5, fontWeight: 700, padding: '11px 8px', borderRadius: 10, border: '1.5px solid rgba(250,199,117,0.4)', background: 'transparent', color: GOLD_LIGHT, cursor: 'pointer' };
  const label: React.CSSProperties = { fontSize: 13, fontWeight: 700, letterSpacing: 1.2, textTransform: 'uppercase', color: GOLD_LIGHT, margin: '6px 0 8px 2px' };
  const detailsBox: React.CSSProperties = { marginTop: 16, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(239,159,39,0.3)', borderRadius: 16, overflow: 'hidden' };
  const summaryStyle: React.CSSProperties = { cursor: 'pointer', padding: '16px 20px', fontSize: 17, fontWeight: 700, color: GOLD, lineHeight: 1.3 };
  const detailsBody: React.CSSProperties = { padding: '0 20px 18px', fontSize: 15.5, lineHeight: 1.65, color: TEXT_SOFT };
  const navArrow: React.CSSProperties = { display: 'inline-flex', alignItems: 'center', gap: 8, color: GOLD, fontWeight: 700, fontSize: 15, textDecoration: 'none' };

  const cellClass = (m?: Mark) => 'bb-cell' + (m ? ` bb-${m}` : '');

  const rowLabel = (i: number): string => {
    if (i < guesses.length) {
      const g = Array.from(guesses[i]);
      return `Спроба ${i + 1}: «${wordShow(guesses[i])}». ` + g.map((ch, j) => `${say(ch)} — ${MARK_TEXT[marks[i][j]]}`).join('. ');
    }
    if (i === guesses.length && phase === 'play') return current ? `Спроба ${i + 1}: набрано «${wordShow(current)}»` : `Спроба ${i + 1}: ще не зроблена`;
    return `Спроба ${i + 1}: ще не зроблена`;
  };

  return (
    <main lang="uk" style={wrap}>
      <div style={inner}>
        <style>{`
          details > summary { list-style: none; }
          details > summary::-webkit-details-marker { display: none; }
          .bb-details p { margin: 0 0 14px; }
          .bb-details p:last-child { margin-bottom: 0; }
          .bb-details b { color: ${GOLD}; line-height: 1.3; }
          .bb-cream-note { background: #FFF3DF; border-radius: 12px; padding: 14px 16px; color: ${NAVY}; }
          .bb-cream-note b { color: #B5710C !important; }
          .bb-sr { position: absolute !important; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }
          .bb-cell { position: relative; display: flex; align-items: center; justify-content: center; aspect-ratio: 1/1; border-radius: 8px; background: ${NAVY2}; border: 2px solid rgba(250,199,117,0.5); font-family: 'Lora', serif; font-weight: 700; font-size: clamp(20px, 6vw, 30px); color: ${CREAM}; text-transform: uppercase; transition: background .2s, border-color .2s; }
          .bb-cell.bb-typed { border-color: rgba(250,199,117,0.75); }
          .bb-cell.bb-hit { background: ${GOLD}; border: 2px solid ${GOLD}; color: ${NAVY}; }
          .bb-cell.bb-hit::after { content: ''; position: absolute; left: 22%; right: 22%; bottom: 9%; height: 3px; border-radius: 2px; background: ${NAVY}; opacity: .55; }
          .bb-cell.bb-near { background: #1E3A5C; border: 3px dashed ${GOLD_LIGHT}; color: ${GOLD_LIGHT}; }
          .bb-cell.bb-near::after { content: ''; position: absolute; top: 9%; right: 9%; width: 7px; height: 7px; border-radius: 50%; background: ${GOLD_LIGHT}; }
          .bb-cell.bb-miss { background: ${MISS_BG}; border: 2px solid ${MISS_BG}; color: ${MISS_TEXT}; }
          .bb-cell.bb-hint { border: 2px dashed rgba(250,199,117,0.8); color: ${GOLD_LIGHT}; }
          .bb-key { flex: 1 1 0; min-width: 0; height: 52px; border-radius: 8px; border: 1.5px solid rgba(250,199,117,0.5); background: ${CARD}; color: ${CREAM}; font-family: 'Montserrat', sans-serif; font-weight: 700; font-size: clamp(14px, 4vw, 18px); cursor: pointer; padding: 0; text-transform: uppercase; position: relative; transition: transform .08s, background .12s; }
          .bb-key:active { transform: scale(0.93); }
          .bb-key.bb-hit { background: ${GOLD}; color: ${NAVY}; border-color: ${GOLD}; }
          .bb-key.bb-near { background: #1E3A5C; color: ${GOLD_LIGHT}; border: 2px dashed ${GOLD_LIGHT}; }
          .bb-key.bb-miss { background: ${MISS_BG}; color: ${MISS_TEXT}; border-color: ${MISS_BG}; }
          .bb-key.bb-wide { flex: 1 1 0; font-size: 16px; text-transform: none; }
          .bb-key:focus-visible, .bb-btn:focus-visible, .bb-input:focus-visible, summary:focus-visible { outline: 3px solid ${CREAM}; outline-offset: 2px; }
          .bb-grid { width: min(92vw, var(--gw)); }
          .bb-toast { position: absolute; z-index: 2; left: 50%; top: 38%; transform: translate(-50%, -50%); margin: 0; width: max-content; max-width: 90%; text-align: center; background: ${CREAM}; color: ${NAVY}; font-weight: 700; font-size: 15.5px; line-height: 1.35; padding: 10px 16px; border-radius: 12px; box-shadow: 0 6px 24px rgba(0,0,0,0.45); }
          @media (max-width: 899px) {
            .bb-grid { width: min(92vw, var(--gw), calc(100vh - 380px)); min-width: 210px; }
            @supports (height: 100svh) { .bb-grid { width: min(92vw, var(--gw), calc(100svh - 380px)); } }
            .bb-form { position: absolute !important; width: 1px !important; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; margin: 0 !important; }
            .bb-legend { font-size: 12px !important; gap: 4px 8px !important; }
            .bb-legend-used { position: absolute !important; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
            .bb-key { height: 46px; }
          }
          @media (min-width: 900px) {
            .bb-game { display: grid; grid-template-columns: auto minmax(0, 480px); gap: 36px; align-items: start; justify-content: center; width: min(1040px, 94vw); position: relative; left: 50%; transform: translateX(-50%); }
            .bb-grid { width: min(var(--gw), calc(100vh - 250px)); min-width: 260px; }
            .bb-game-right { padding-top: 26px; }
          }
          @keyframes bbShake { 0%,100% { transform: translateX(0); } 20%,60% { transform: translateX(-7px); } 40%,80% { transform: translateX(7px); } }
          .bb-shake { animation: bbShake .35s; }
          @media (prefers-reduced-motion: reduce) { .bb-shake { animation: none; } .bb-cell, .bb-key { transition: none; } }
        `}</style>

        <nav style={{ marginBottom: 14, fontSize: 13 }}><a href="/games" style={{ color: GOLD, textDecoration: 'none' }}>← Ігри для мозку</a></nav>
        <h1 style={{ fontFamily: 'Lora, serif', fontSize: 'clamp(28px,6vw,40px)', fontWeight: 600, color: GOLD_LIGHT, margin: '0 0 8px', lineHeight: 1.15, textShadow: '0 0 22px rgba(239,159,39,0.45)' }}>Гра «Слово»: вгадай слово українською</h1>
        <p style={{ fontSize: 15.5, lineHeight: 1.55, color: TEXT_SOFT, margin: '0 0 18px' }}>
          Українська гра в слова, схожа на Wordle (вордл). Відгадайте приховане слово за кілька спроб: підказки покажуть, які літери є в слові і де вони стоять.
        </p>

        {/* налаштування */}
        <div>
        <div style={label} id="slovo-len">Літер у слові</div>
        <div style={ROW} role="group" aria-labelledby="slovo-len">
          {([5, 6, 7] as Len[]).map((n) => (
            <button key={n} className="bb-btn" style={plaque(len === n)} aria-pressed={len === n} aria-label={`${n} літер`} onClick={() => changeLen(n)}>{n}</button>
          ))}
        </div>

        {phase === 'idle' && (
          <div style={{ background: CARD, borderRadius: 16, border: '1.5px solid rgba(250,199,117,0.25)', padding: '24px 18px', textAlign: 'center', marginTop: 8 }}>
            <p style={{ fontSize: 16, color: TEXT_SOFT, margin: '0 0 16px', lineHeight: 1.5 }}>Відгадайте слово з {LEN_GEN[len]} літер за {LEN_WORDS[len]} спроб.</p>
            <button className="bb-btn" style={bigBtn} onClick={() => start()}>Розпочати</button>
          </div>
        )}

        {phase !== 'idle' && (
          <section ref={gameRef} aria-label="Гра" className="bb-game" style={{ marginTop: 8, scrollMarginTop: 8 }}>
            <div className="bb-game-left">
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, color: TEXT_SOFT, margin: '4px 0 10px' }}>
              <span>Спроба {Math.min(guesses.length + (phase === 'play' ? 1 : 0), len)} з {len}</span>
              <span>{len} літер</span>
            </div>

            {hintPos !== null && (
              <p style={{ textAlign: 'center', margin: '0 0 10px', fontSize: 15, color: GOLD_LIGHT }}>
                Підказка: літера № {hintPos + 1} — <b style={{ fontFamily: 'Lora, serif', fontSize: 19 }}>{show(secretArr[hintPos]).toUpperCase()}</b>
              </p>
            )}

            <div style={{ position: 'relative' }}>
            {message && (
              <p id="slovo-msg" className="bb-toast">{message}</p>
            )}
            <ol aria-label="Поле гри" className="bb-grid" style={{ listStyle: 'none', padding: 0, margin: '0 auto', display: 'grid', gap: 7, ['--gw' as string]: `${len * 62}px` } as React.CSSProperties}>
              {Array.from({ length: len }, (_, r) => {
                const isCur = r === guesses.length && phase === 'play';
                const letters = r < guesses.length ? Array.from(guesses[r]) : isCur ? Array.from(current) : [];
                return (
                  <li key={isCur ? `${r}-${shake}` : r} className={isCur && shake ? 'bb-shake' : undefined}
                    style={{ display: 'grid', gridTemplateColumns: `repeat(${len}, 1fr)`, gap: 7 }}>
                    <span className="bb-sr">{rowLabel(r)}</span>
                    {Array.from({ length: len }, (_, c) => {
                      const ch = letters[c];
                      const m = r < guesses.length ? marks[r][c] : undefined;
                      const hintCell = !ch && isCur && hintPos === c;
                      return (
                        <span key={c} aria-hidden="true" className={cellClass(m) + (isCur && ch ? ' bb-typed' : '') + (hintCell ? ' bb-hint' : '')}>
                          {ch ? show(ch) : hintCell ? show(secretArr[c]) : ''}
                        </span>
                      );
                    })}
                  </li>
                );
              })}
            </ol>
            </div>

            {/* легенда: значення клітинок словами */}
            <ul className={'bb-legend' + (guesses.length ? ' bb-legend-used' : '')} style={{ listStyle: 'none', padding: 0, margin: '10px auto 0', display: 'flex', flexWrap: 'wrap', gap: '4px 12px', justifyContent: 'center', fontSize: 13, color: TEXT_SOFT }} aria-label="Що означають клітинки">
              <li style={{ display: 'flex', alignItems: 'center', gap: 5, whiteSpace: 'nowrap' }}><span aria-hidden="true" className="bb-cell bb-hit" style={{ width: 24, fontSize: 13, borderRadius: 6 }}>а</span>на своєму місці</li>
              <li style={{ display: 'flex', alignItems: 'center', gap: 5, whiteSpace: 'nowrap' }}><span aria-hidden="true" className="bb-cell bb-near" style={{ width: 24, fontSize: 13, borderRadius: 6 }}>а</span>є, але деінде</li>
              <li style={{ display: 'flex', alignItems: 'center', gap: 5, whiteSpace: 'nowrap' }}><span aria-hidden="true" className="bb-cell bb-miss" style={{ width: 24, fontSize: 13, borderRadius: 6 }}>а</span>немає в слові</li>
            </ul>
            </div>

            <div className="bb-game-right">
            {phase === 'play' && (
              <>
                <form className="bb-form" onSubmit={(e) => { e.preventDefault(); submit(); }} style={{ display: 'flex', gap: 8, margin: '16px auto 0', width: '100%', maxWidth: 420 }}>
                  <label htmlFor="slovo-input" className="bb-sr">Ваше слово з {len} літер</label>
                  <input id="slovo-input" ref={inputRef} className="bb-input" value={wordShow(current)} onChange={(e) => { setCurrent(normalize(e.target.value, len)); setMessage(''); }}
                    autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false} lang="uk" inputMode="text" placeholder={`Слово з ${len} літер`}
                    aria-describedby="slovo-msg"
                    style={{ flex: 1, minWidth: 0, fontSize: 18, padding: '11px 14px', borderRadius: 10, border: '1.5px solid rgba(250,199,117,0.5)', background: NAVY, color: CREAM, fontFamily: 'Montserrat, sans-serif', letterSpacing: 2 }} />
                  <button type="submit" className="bb-btn" style={{ ...bigBtn, fontSize: 16, padding: '10px 16px' }}>Перевірити</button>
                </form>

                {/* екранна клавіатура */}
                <div role="group" aria-label="Клавіатура" style={{ marginTop: 12, display: 'grid', gap: 6 }}>
                  {ROWS.map((row, ri) => (
                    <div key={ri} style={{ display: 'flex', gap: ri === 3 ? 8 : 3 }}>
                      {row.map((k) => {
                        if (k === 'ENTER') return <button key={k} type="button" className="bb-key bb-wide" onClick={() => typeKey('ENTER')} aria-label="Перевірити слово">Перевірити</button>;
                        if (k === 'BACK') return (
                          <button key={k} type="button" className="bb-key bb-wide" onClick={() => typeKey('BACK')} aria-label="Стерти літеру">
                            <svg width="26" height="18" viewBox="0 0 26 18" aria-hidden="true" style={{ display: 'block', margin: '0 auto' }}><path d="M8 1 H24 a1 1 0 0 1 1 1 V16 a1 1 0 0 1 -1 1 H8 L1 9 Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /><path d="M12 5.5 L19 12.5 M19 5.5 L12 12.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
                          </button>
                        );
                        const st = keyState[k];
                        return (
                          <button key={k} type="button" className={'bb-key' + (st ? ` bb-${st}` : '')} onClick={() => typeKey(k)}
                            aria-label={say(k) + (st ? `, ${MARK_TEXT[st]}` : '')}>{show(k)}</button>
                        );
                      })}
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
                  <button type="button" className="bb-btn" style={{ ...ghost, opacity: hintUsed ? 0.45 : 1 }} disabled={hintUsed} aria-expanded={hintPicking}
                    onClick={() => { setHintPicking((v) => !v); speak('Оберіть, яку літеру відкрити.'); }}>{hintUsed ? 'Підказку використано' : 'Підказка'}</button>
                  <button type="button" className="bb-btn" style={ghost} onClick={giveUp}>Здатися</button>
                </div>
                {hintPicking && !hintUsed && (
                  <div role="group" aria-label="Яку літеру відкрити" style={{ marginTop: 10, background: CARD, borderRadius: 12, padding: '12px 12px 14px', border: '1.5px solid rgba(250,199,117,0.3)' }}>
                    <p style={{ margin: '0 0 10px', fontSize: 14.5, color: TEXT_SOFT, textAlign: 'center' }}>Яку літеру відкрити? Підказка лише одна.</p>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {secretArr.map((_, i) => (
                        <button key={i} type="button" className="bb-key" onClick={() => openHint(i)} aria-label={`Відкрити літеру № ${i + 1}`}>{i + 1}</button>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            {(phase === 'won' || phase === 'lost') && (
              <div style={{ marginTop: 18, background: CREAM, borderRadius: 18, padding: '22px 20px', textAlign: 'center', color: NAVY2 }}>
                <h2 ref={endRef} tabIndex={-1} style={{ fontFamily: 'Lora, serif', fontSize: 28, margin: '0 0 8px', lineHeight: 1.2, color: '#B5710C', outline: 'none' }}>
                  {phase === 'won' ? 'Вгадали!' : 'Цього разу не вдалося'}
                </h2>
                <p style={{ fontSize: 16.5, margin: '0 0 18px', lineHeight: 1.45 }}>
                  {phase === 'won'
                    ? <>Слово «<b>{wordShow(secret)}</b>» відгадано за {guesses.length} {guesses.length === 1 ? 'спробу' : guesses.length < 5 ? 'спроби' : 'спроб'}.</>
                    : <>Загадане слово — «<b>{wordShow(secret)}</b>».</>}
                </p>
                <button className="bb-btn" style={bigBtn} onClick={() => start()}>Нова гра</button>
              </div>
            )}
            </div>
          </section>
        )}
        </div>

        {/* оголошення для екранного читача */}
        <div className="bb-sr" aria-live="polite" aria-atomic="true">{announce}</div>


        <details style={detailsBox} className="bb-details" open>
          <summary style={summaryStyle}>Правила гри «Слово»</summary>
          <div style={detailsBody}>
            <p><b>Що треба зробити.</b><br />Вгадати приховане слово. Це завжди іменник у називному відмінку, наприклад «книга» чи «сонце».</p>
            <p><b>Скільки літер і спроб.</b><br />Оберіть слово з пʼяти, шести або семи літер. Спроб стільки ж, скільки літер: для слова з пʼяти літер — пʼять спроб, із шести — шість, із семи — сім.</p>
            <p><b>Як вводити.</b><br />Набирайте слово на клавіатурі під полем гри або на своїй, тоді натисніть Enter чи «Перевірити». Апостроф, як у слові «мʼята», — це окрема клітинка.</p>
            <p><b>Що показують клітинки.</b><br />Золота клітинка з рискою — літера є в слові й стоїть на своєму місці. Клітинка з пунктирною рамкою й крапкою — літера є, але в іншому місці. Темна — такої літери в слові немає. Ті самі позначки зʼявляються й на клавішах.</p>
            <p><b>Підказка.</b><br />Одну літеру можна відкрити: натисніть «Підказка» й оберіть, яку саме за номером.</p>
            <p><b>Без поспіху.</b><br />Часу ніхто не рахує, грайте у своєму темпі. Не виходить — натисніть «Здатися», і гра покаже слово.</p>
          </div>
        </details>

        <details style={detailsBox} className="bb-details">
          <summary style={summaryStyle}>Зручно для незрячих і слабозорих</summary>
          <div style={detailsBody}>
            <p>Гру можна пройти лише з клавіатури та екранного читача (NVDA, JAWS, VoiceOver, TalkBack). Слово вводиться у звичайне текстове поле, а після кожної спроби читач промовляє, які літери є в слові і де вони стоять. Стан кожної літери озвучується й на клавішах, а клітинки різняться не лише кольором, а й заливкою, рамкою та позначкою.</p>
          </div>
        </details>

        <details style={detailsBox} className="bb-details">
          <summary style={summaryStyle}>Чим корисна ця гра</summary>
          <div style={detailsBody}>
            <p><b>Що це.</b><br />Гра в слова на зразок Wordle: кожна спроба дає підказку, і з них, як із пазлів, складається відповідь.</p>
            <p><b>Чим корисна.</b><br />Гра тренує словниковий запас, увагу й логіку: треба тримати в памʼяті, які літери вже перевірено, і шукати слово, що підходить до всіх підказок.</p>
            <p className="bb-cream-note"><b>Чесно.</b><br />Ми не наводимо медичних досліджень саме про цю гру, тому не обіцяємо користі для здоровʼя. Це гра для задоволення й тренування мислення, <b>а не лікування</b> чи профілактика хвороб.</p>
          </div>
        </details>

        <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.65)', marginTop: 18, lineHeight: 1.5 }}>
          Слова перевіряються за Великим електронним словником української мови (ВЕСУМ), ліцензія CC BY-NC-SA 4.0.
        </p>

        <nav style={{ display: 'flex', justifyContent: 'space-between', gap: 12, marginTop: 22, borderTop: '1px solid rgba(255,255,255,0.12)', paddingTop: 20 }}>
          <a href="/games" style={navArrow}><span style={{ fontSize: 22, lineHeight: 1 }}>←</span><span>Усі ігри</span></a>
          <a href="/" style={{ ...navArrow, textAlign: 'right' }}><span>Головна</span><span style={{ fontSize: 22, lineHeight: 1 }}>→</span></a>
        </nav>
      </div>
    </main>
  );
}
