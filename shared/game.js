/* Pizza idle-chain game ("피자 체인 키우기"), one self-contained file shared between learning apps.
   The host app owns study, coins and saving; this file owns the business (state.biz), the shop screen and its pictures.
   How to plug it into another app: see GAME_README.md. Keep this file identical in every app that uses it. */
(function () {
'use strict';
const VERSION = '2026-12-11b';
let H = null, tick = null, root = null;
const St = () => H.state();
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const dk = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const addDays = (k, n) => { const [y, m, d] = k.split('-').map(Number); return dk(new Date(y, m - 1, d + n)); };
const rnd = n => Math.floor(Math.random() * n);
const save = () => H.save();
const toast = m => H.toast(m);
const sheet = (html, bind) => H.sheet(html, bind);
const updCoins = () => H.coinsChanged && H.coinsChanged();
const coinSvg = () => '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#ffc53d" stroke="#b7860b" stroke-width="2"/><path d="M12 7v10M9.5 9.5h4a1.5 1.5 0 0 1 0 3h-3a1.5 1.5 0 0 0 0 3h4" stroke="#7a5600" stroke-width="1.6" fill="none"/></svg>';
const stop = () => { clearInterval(tick); tick = null; };
const THEMES = [{ n: '토마토', wall: '#f6dcc8', awn: '#d23c22', trim: '#8f2a17' }, { n: '바질', wall: '#e2efdf', awn: '#2e7d4f', trim: '#1f5536' }, { n: '한밤', wall: '#2f3a58', awn: '#ffc53d', trim: '#1c2338' }, { n: '레몬', wall: '#fff1bf', awn: '#e0761f', trim: '#a24f0e' }];
const CHEFS = [{ n: '토니', skin: '#f1c6a0', hair: '#3b2416' }, { n: '루나', skin: '#e9b48d', hair: '#7a3b1d' }, { n: '맥스', skin: '#c88b62', hair: '#1d1d1d' }, { n: '소라', skin: '#f6d2b5', hair: '#d9a441' }];

/* ---------------- pizza business (idle management sim) ---------------- */
// Balance from simulation (50 coins per study day, 7 min play): truck ~8 study days, small shop ~20, restaurant + chain ~35, 2nd city ~65, then a city every ~30 study days.
const BZ = { g: 1.15, lump: 1200, ps: 0.1, ss: 0.08, rep: 0.25, up: { tables: 40, price: 10, speed: 15 }, bb: 6, bg: 4, bs: 0.5, brB: 0.1, brC: 150, brG: 1.15 };
const PHB = [ // id, store name, place, table cap, price/speed cap, cost scale, money to move on
  ['stall', '허름한 노점', '동네 골목', 3, 10, 71.1, 1.22e5], ['truck', '푸드트럭', '동네 공원', 5, 15, 2310, 1.04e7], ['small', '동네 피자집', '동네 큰길', 8, 20, 58300, 5.94e8],
  ['sg', '레스토랑', '싱가포르', 12, 25, 3.63e6, 2.0e11], ['kl', '레스토랑', '쿠알라룸푸르', 12, 25, 4.27e8, 3.11e12], ['seoul', '레스토랑', '서울', 12, 25, 4.99e9, 2.6e13],
  ['tokyo', '레스토랑', '도쿄', 12, 25, 4.17e10, 2.38e14], ['sydney', '레스토랑', '시드니', 12, 25, 3.07e11, 1.72e15], ['london', '레스토랑', '런던', 12, 25, 2.17e12, 1.18e16],
  ['ny', '레스토랑', '뉴욕', 12, 25, 1.49e13, 8.27e16], ['paris', '레스토랑', '파리', 12, 25, 1.01e14, 5.48e17], ['dubai', '레스토랑', '두바이', 12, 25, 8.08e14, 3.84e18]];
const PMORE = [['naples', '나폴리'], ['rio', '리우데자네이루'], ['cape', '케이프타운'], ['vancouver', '밴쿠버'], ['reykjavik', '레이캬비크'], ['pole', '남극 기지'], ['moon', '달 기지'], ['mars', '화성 기지']];
const PHC = [], placeOf = j => j < PHB.length ? PHB[j][2] : (PMORE[j - PHB.length] || [0, `우주 지점 ${j - PHB.length - PMORE.length + 1}`])[1];
function phase(i) {
  if (PHC[i]) return PHC[i];
  let p;
  if (i < PHB.length) { const [id, name, place, tables, cap, cost, next] = PHB[i]; p = { id, name, place, tables, cap, cost, next }; }
  else { const L = PHB[PHB.length - 1], k = i - PHB.length + 1, m = PMORE[i - PHB.length] || ['space', `우주 지점 ${i - PHB.length - PMORE.length + 1}`]; p = { id: m[0], name: '레스토랑', place: m[1], tables: 12, cap: 25, cost: L[5] * 7.5 ** k, next: L[6] * 7 ** k }; }
  p.mult = 6 ** i; p.chain = i >= 3;
  p.title = i < 3 ? p.name : `${p.place} 레스토랑`;
  p.sub = i < 3 ? `${i + 1}단계 · ${p.place}` : i === 3 ? '4단계 · 피자 체인 본점' : `해외 진출 · ${i - 2}번째 도시`;
  p.go = ['푸드트럭으로 이사', '동네 피자집으로 이사', '싱가포르에 레스토랑 열기'][i] || `${placeOf(i + 1)}에 진출`;
  return (PHC[i] = p);
}
const UNL = [ // id, name, kind, coin cost, income multiplier, note
  ['pep', '페퍼로니 피자', '메뉴', 40, 1.3, '누구나 좋아하는 첫 메뉴'], ['int1', '인테리어 1: 화분', '인테리어', 50, 1.2, '가게가 환해져요'], ['cash', '계산 알바', '직원', 60, 1.25, '계산이 빨라져요'],
  ['haw', '하와이안 피자', '메뉴', 70, 1.25, '파인애플 손님이 와요'], ['oven1', '돌 화덕', '설비', 80, 1.5, '바삭하게 구워요'], ['mush', '버섯 크림 피자', '메뉴', 110, 1.2, '고소한 크림 맛'],
  ['int2', '인테리어 2: 전구 줄', '인테리어', 120, 1.3, '저녁 손님이 늘어요'], ['rider', '배달 라이더', '직원', 120, 1.5, '배달 주문 시작'], ['bulgogi', '불고기 피자', '메뉴', 160, 1.2, '한국의 맛'],
  ['oven2', '2단 오븐', '설비', 180, 1.5, '한 번에 두 판씩'], ['chef', '보조 셰프', '직원', 200, 1.4, '셰프가 둘이 돼요'], ['crab', '칠리크랩 피자', '메뉴', 220, 1.2, '싱가포르의 맛'],
  ['int3', '인테리어 3: 네온 간판', '인테리어', 250, 1.3, '멀리서도 보여요'], ['truffle', '트러플 피자', '메뉴', 300, 1.2, '아주 귀한 버섯'], ['mgr', '점장', '직원', 320, 1.5, '가게를 대신 챙겨요'],
  ['oven3', '컨베이어 오븐', '설비', 350, 1.6, '쉬지 않고 구워요'], ['sig', '시그니처 피자', '메뉴', 400, 1.25, '내 가게 이름 피자'], ['int4', '인테리어 4: 금장식', '인테리어', 450, 1.4, '고급 가게가 돼요']
].map(([id, n, k, c, m, d]) => ({ id, n, k, c, m, d }));
const UNLM = Object.fromEntries(UNL.map(u => [u.id, u]));
const BIZ0 = () => ({ ph: 0, money: 0, lv: { tables: 1, price: 0, speed: 0 }, unl: [], br: 0, brand: 0, rep: 0, legacy: 0, cred: [], exc: [], excPlay: false });
function normalize() {
  const b = St().biz = Object.assign(BIZ0(), St().biz || {}); b.lv = Object.assign({ tables: 1, price: 0, speed: 0 }, b.lv);
  ['unl', 'cred', 'exc'].forEach(k => { if (!Array.isArray(b[k])) b[k] = []; });
  if (!isFinite(b.money) || b.money < 0) b.money = 0;
  return b;
}
const bzM = b => UNL.reduce((m, u) => b.unl.includes(u.id) ? m * u.m : m, 1) * (1 + BZ.brB * b.brand) * (1 + BZ.rep * b.rep);
const bzCore = (b, lv = b.lv, br = b.br) => lv.tables * (1 + BZ.ps * lv.price) * (1 + BZ.ss * lv.speed) * phase(b.ph).mult * (1 + BZ.bs * br);
const bzRate = (b, lv, br) => (bzCore(b, lv, br) + b.legacy) * bzM(b);
const upCap = (b, k) => k === 'tables' ? phase(b.ph).tables : phase(b.ph).cap;
const upCost = (b, k) => BZ.up[k] * phase(b.ph).cost * BZ.g ** (b.lv[k] - (k === 'tables' ? 1 : 0));
const brCost = b => BZ.bb * phase(b.ph).cost * BZ.bg ** b.br;
const brandCost = b => Math.round(BZ.brC * BZ.brG ** b.brand);
const canPlay = () => H.studied(dk()) || (St().biz.excPlay && St().biz.exc.includes(dk()));
const isOpen = () => H.preview() || canPlay();   // after study the shop stays open all day for buying
/* business window: once the day's study is done, the shop earns every second for gameMin minutes of real time,
   whether or not the shop screen is open. Regulars arrive every VIPGAP seconds of business and wait in a queue
   until the child serves them all at once. Money is credited lazily from timestamps (accrue). */
const VIPGAP = 45, VIPS = 6;
const cid = () => 'c' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36); // coin ledger entry id (for merging devices)
function win() {
  const b = St().biz, k = dk();
  if (b.win && b.win.d === k) return b.win;
  if (!canPlay()) return null;
  // no window yet today (e.g. study finished before this version): count game time already used today
  const now = Date.now(), used = Math.min(St().gameMin * 60, H.played() || 0) * 1000;
  return b.win = { d: k, s: now - used, t: now, vr: 0, vq: 0 };
}
const winEnd = w => w.s + St().gameMin * 60000;
const winLeft = () => { const w = St().biz.win; return w && w.d === dk() ? Math.max(0, Math.ceil((winEnd(w) - Date.now()) / 1000)) : 0; };
function accrue() {
  if (H.preview()) return 0; const w = win(); if (!w) return 0;
  const sec = Math.floor((Math.min(Date.now(), winEnd(w)) - w.t) / 1000); if (sec <= 0) return 0;
  const b = St().biz, v = bzRate(b) * sec; b.money += v; w.t += sec * 1000; w.vr += sec; w.vq += Math.floor(w.vr / VIPGAP); w.vr %= VIPGAP; return v;
}
function studyDone() { if (!H || H.preview()) return; const b = St().biz; if (!(b.win && b.win.d === dk())) { win(); save(); } }
const vipBtn = () => { const q = St().biz.win?.d === dk() ? St().biz.win.vq : 0; return q > 0 && !H.preview() ? `<button id="pz-vip" class="vip pop" data-pz="vipall" style="left:12%">단골 손님 ${q}명이 기다려요! 모두 서빙하기</button>` : ''; };
const UNITS = [[1e36, '간'], [1e32, '구'], [1e28, '양'], [1e24, '자'], [1e20, '해'], [1e16, '경'], [1e12, '조'], [1e8, '억'], [1e4, '만']];
const num = n => Math.floor(n).toLocaleString('en-US');
function money(n) {
  n = Math.max(0, Math.floor(n)); if (n < 1e4) return num(n);
  for (let i = 0; i < UNITS.length; i++) { const [u, s] = UNITS[i]; if (n >= u) { const a = Math.floor(n / u + 1e-9), sub = UNITS[i + 1] || [1, ''], r = Math.min(9999, Math.max(0, Math.floor((n - a * u) / sub[0] + 1e-9))); return a >= 1e4 ? n.toExponential(2) : `${num(a)}${s}${r ? ` ${num(r)}${sub[1]}` : ''}`; } }
  return n.toExponential(2);
}
const short = n => { if (n < 1e4) return num(n); const i = UNITS.findIndex(([u]) => n >= u); if (i < 0 || n / UNITS[i][0] >= 1e4) return n.toExponential(2); const a = Math.floor(n / UNITS[i][0] + 1e-9); return a < 10 ? money(n) : `${num(a)}${UNITS[i][1]}`; };
const rateF = r => r < 10 ? (Math.round(r * 10) / 10).toString() : short(r);
const billSvg = (z = 20) => `<svg width="${z}" height="${z}" viewBox="0 0 24 24" aria-hidden="true"><rect x="1.5" y="5.5" width="21" height="13" rx="2.5" fill="#4caf6d" stroke="#2e7d4f" stroke-width="1.5"/><circle cx="12" cy="12" r="3.2" fill="none" stroke="#fff" stroke-width="1.6"/></svg>`;
function bizCredit() { // income for study days and parent exception days in the last 14 days, once each
  const b = St().biz, out = [];
  for (let i = 13; i >= 0; i--) {
    const k = addDays(dk(), -i); if (b.cred.includes(k)) continue;
    const st = H.studied(k), ex = b.exc.includes(k); if (!st && !ex) continue;
    const v = bzRate(b) * BZ.lump; b.money += v; b.cred.push(k); out.push([k, v, st ? '공부한 날' : '예외 날']);
  }
  if (out.length) { b.cred = b.cred.sort().slice(-40); save(); }
  return out;
}

/* scene */
function chefSvg(c, x, y, s = 1) { return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="62" rx="30" ry="34" fill="#fff" stroke="#c9b8a8" stroke-width="2"/><circle cx="0" cy="10" r="22" fill="${c.skin}"/><path d="M-22 6 q22 -26 44 0" fill="${c.hair}"/><rect x="-20" y="-28" width="40" height="22" rx="8" fill="#fff" stroke="#c9b8a8" stroke-width="2"/><circle cx="-12" cy="-30" r="11" fill="#fff" stroke="#c9b8a8" stroke-width="2"/><circle cx="0" cy="-34" r="12" fill="#fff" stroke="#c9b8a8" stroke-width="2"/><circle cx="12" cy="-30" r="11" fill="#fff" stroke="#c9b8a8" stroke-width="2"/><circle cx="-8" cy="10" r="2.6" fill="#22160f"/><circle cx="8" cy="10" r="2.6" fill="#22160f"/><path d="M-7 19 q7 6 14 0" stroke="#22160f" stroke-width="2" fill="none"/><circle cx="-14" cy="17" r="4" fill="#f29b8f" opacity=".6"/><circle cx="14" cy="17" r="4" fill="#f29b8f" opacity=".6"/></g>`; }
const person = (x, y, s, shirt, o = {}) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-13" y="-40" width="26" height="40" rx="9" fill="${shirt}"/>${o.apron ? '<rect x="-9" y="-31" width="18" height="29" rx="4" fill="#fff" opacity=".92"/>' : ''}${o.tie ? '<path d="M-6 -40 l6 5 6 -5z M0 -36 l-3 4 3 16 3 -16z" fill="#c0392b"/>' : ''}<circle cy="-52" r="12" fill="${o.skin || '#f1c6a0'}"/><path d="M-12 -54 q12 -18 24 0" fill="${o.hair || '#3b2416'}"/>${o.cap ? `<path d="M-13 -55 a13 13 0 0 1 26 0z" fill="${o.cap}"/>` : ''}<circle cx="-4" cy="-51" r="1.6" fill="#22160f"/><circle cx="4" cy="-51" r="1.6" fill="#22160f"/><path d="M-4 -46 q4 3 8 0" stroke="#22160f" stroke-width="1.4" fill="none"/></g>`;
function ovenSvg(x, y, s, lv) {
  const g = lv === 1 ? '<path d="M-40 0 v-28 a40 40 0 0 1 80 0 v28z" fill="#b5532f"/><path d="M-30 -30 h60 M-36 -14 h72" stroke="#8f3d20" stroke-width="2"/><path d="M-18 0 v-16 a18 18 0 0 1 36 0 v16z" fill="#2a1a12"/><path d="M-11 -1 q11 -20 22 0" fill="#ff9a3c"/>'
    : lv === 2 ? '<rect x="-40" y="-70" width="80" height="70" rx="6" fill="#8d99a6"/><rect x="-32" y="-62" width="64" height="24" rx="3" fill="#2a1a12"/><rect x="-32" y="-32" width="64" height="24" rx="3" fill="#2a1a12"/><path d="M-26 -42 h52 M-26 -12 h52" stroke="#ff9a3c" stroke-width="3"/><circle cx="30" cy="-66" r="2" fill="#ffc53d"/>'
    : '<rect x="-50" y="-52" width="100" height="40" rx="6" fill="#9aa5b1"/><rect x="-30" y="-36" width="60" height="22" rx="3" fill="#2a1a12"/><path d="M-24 -18 h48" stroke="#ff9a3c" stroke-width="3"/><rect x="-66" y="-12" width="132" height="8" rx="4" fill="#4a4a4a"/><ellipse cx="-56" cy="-14" rx="9" ry="3" fill="#f3d27a"/><ellipse cx="56" cy="-14" rx="9" ry="3" fill="#e0a43a"/><rect x="-44" y="-4" width="6" height="4" fill="#4a4a4a"/><rect x="38" y="-4" width="6" height="4" fill="#4a4a4a"/>';
  return `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;
}
const menuBoard = (x, y, n, legs) => `<g transform="translate(${x} ${y})">${legs ? '<path d="M-20 0 l-6 0 6 -20 M20 0 l6 0 -6 -20" stroke="#7b5b3a" stroke-width="4"/>' : ''}<rect x="-26" y="-${legs ? 78 : 60}" width="52" height="60" rx="5" fill="#2d3a2e" stroke="#7b5b3a" stroke-width="4"/><text y="-${legs ? 63 : 45}" text-anchor="middle" font-size="11" fill="#fff" font-family="Jua, sans-serif">MENU</text>${Array.from({ length: n }, (_, i) => `<path d="M-17 ${(legs ? -54 : -36) + i * 5.4}h${22 + (i * 7) % 12}" stroke="${i ? '#fff' : '#ffc53d'}" stroke-width="2"/>`).join('')}</g>`;
const scooter = (x, y, th) => `<g transform="translate(${x} ${y})"><circle cx="-24" cy="-10" r="10" fill="#333"/><circle cx="24" cy="-10" r="10" fill="#333"/><circle cx="-24" cy="-10" r="4" fill="#bbb"/><circle cx="24" cy="-10" r="4" fill="#bbb"/><path d="M-32 -20 h38 q10 0 14 -10 l8 -20" stroke="${th.awn}" stroke-width="9" fill="none" stroke-linecap="round"/><rect x="-40" y="-50" width="28" height="24" rx="4" fill="${th.trim}"/><text x="-26" y="-34" text-anchor="middle" font-size="8" fill="#fff" font-family="Jua, sans-serif">PIZZA</text>${person(0, -18, 0.62, '#3b82c4', { cap: th.awn })}</g>`;
const pot = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-14 0 h28 l4 -24 h-36z" fill="#b5532f"/><circle cy="-36" r="15" fill="#2e7d4f"/><circle cx="-9" cy="-42" r="9" fill="#3f9a63"/><circle cx="9" cy="-41" r="9" fill="#3f9a63"/><circle cx="3" cy="-48" r="3" fill="#ff7a59"/></g>`;
const bulbs = (x0, x1, y) => { const n = Math.max(4, Math.round((x1 - x0) / 30)); return `<path d="M${x0} ${y} Q${(x0 + x1) / 2} ${y + 18} ${x1} ${y}" stroke="#5b4636" fill="none" stroke-width="1.5"/>` + Array.from({ length: n }, (_, i) => { const t = i / (n - 1), xx = x0 + (x1 - x0) * t, yy = y + 18 * 2 * t * (1 - t) * 1 + 4; return `<circle cx="${xx}" cy="${yy}" r="4.5" fill="${['#ffc53d', '#ff7a59', '#7fd1ae'][i % 3]}"/>`; }).join(''); };
const neon = (x, y) => `<g><rect x="${x - 48}" y="${y - 17}" width="96" height="34" rx="17" fill="#1c1330" stroke="#ff4fd8" stroke-width="3"/><text x="${x}" y="${y + 7}" text-anchor="middle" font-size="19" font-family="Jua, sans-serif" fill="#ffb3f4" stroke="#ff4fd8" stroke-width=".6">PIZZA</text></g>`;
const crown = (x, y) => `<path transform="translate(${x} ${y})" d="M-16 0 h32 l4 -18 -10 8 -10 -14 -10 14 -10 -8z" fill="#ffc53d" stroke="#b7860b" stroke-width="1.5"/>`;
const stripes = (x0, x1, y, h, th, n) => { const w = (x1 - x0) / n; return Array.from({ length: n }, (_, i) => `<path d="M${x0 + i * w} ${y} h${w} v${h} a${w / 2} ${w / 2} 0 0 1 -${w} 0z" fill="${i % 2 ? '#fff' : th.awn}"/>`).join(''); };
const sign = (x, y, w, h, th, fs, gold) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="${th.trim}" ${gold ? 'stroke="#ffc53d" stroke-width="4"' : ''}/><text id="pz-sign" x="${x + w / 2}" y="${y + h / 2 + fs * 0.36}" text-anchor="middle" font-family="Jua, sans-serif" font-size="${fs}" fill="#fff">${esc(St().shop.name || '내 피자 가게')}</text>`;
const openSign = (x, y, open, th) => `<rect x="${x}" y="${y}" width="64" height="22" rx="5" fill="#fff8e8" stroke="${th.trim}" stroke-width="2"/><text x="${x + 32}" y="${y + 16}" text-anchor="middle" font-size="13" font-family="Jua, sans-serif" fill="${open ? '#2e7d4f' : th.trim}">${open ? 'OPEN' : 'CLOSED'}</text>`;
function backdrop(id) {
  const c1 = '#a9c3d8', c2 = '#93b0c8', city = `<rect x="0" y="190" width="34" height="140" fill="${c2}"/><rect x="36" y="140" width="34" height="190" fill="${c1}"/><rect x="72" y="215" width="34" height="115" fill="${c2}"/>`;
  const L = {
    stall: `<path d="M0 250 l45 -40 45 40z M10 250 h70 v80 h-70z" fill="#d9c6ad"/><rect x="30" y="275" width="22" height="24" fill="#a9c3d8"/><path d="M510 240 l45 -42 45 42z M520 240 h70 v90 h-70z" fill="#e3cfb4"/><rect x="545" y="268" width="22" height="24" fill="#a9c3d8"/>`,
    truck: `<rect x="40" y="250" width="10" height="80" fill="#7b5b3a"/><circle cx="45" cy="235" r="34" fill="#5fae6e"/><circle cx="20" cy="258" r="22" fill="#4f9a5e"/><rect x="560" y="245" width="10" height="85" fill="#7b5b3a"/><circle cx="565" cy="228" r="36" fill="#5fae6e"/>`,
    small: '',
    sg: city + `<rect x="512" y="205" width="16" height="125" fill="${c2}"/><rect x="540" y="205" width="16" height="125" fill="${c2}"/><rect x="568" y="205" width="16" height="125" fill="${c2}"/><path d="M500 196 h100 v6 q-4 6 -12 6 h-84 q-6 0 -4 -12z" fill="${c1}"/>`,
    kl: city + `<path d="M515 330 v-150 l6 -14 6 14 v150z M565 330 v-150 l6 -14 6 14 v150z" fill="${c2}"/><path d="M521 166 v-30 M571 166 v-30" stroke="${c2}" stroke-width="2"/><rect x="527" y="238" width="38" height="6" fill="${c1}"/>`,
    seoul: city + `<ellipse cx="550" cy="340" rx="80" ry="58" fill="#8fbf8a"/><rect x="547" y="200" width="6" height="86" fill="${c2}"/><ellipse cx="550" cy="206" rx="15" ry="8" fill="${c2}"/><path d="M550 198 v-40" stroke="${c2}" stroke-width="2"/>`,
    tokyo: city + `<path d="M470 330 L560 205 L650 330z" fill="#8fa9c4"/><path d="M542 230 L560 205 L578 230 l-6 4 -6 -4 -6 4 -6 -4 -6 4z" fill="#fff"/>`,
    sydney: city + `<path d="M498 330 q12 -70 52 -78 q-22 30 -16 78z M530 330 q14 -60 52 -64 q-20 28 -14 64z M560 330 q10 -40 40 -44 v44z" fill="#f2f6f9" stroke="${c2}" stroke-width="2"/>`,
    london: city + `<rect x="530" y="170" width="32" height="160" fill="${c2}"/><circle cx="546" cy="196" r="11" fill="#fff"/><path d="M546 196 v-7 M546 196 h5" stroke="${c2}" stroke-width="2"/><path d="M528 170 L546 128 L564 170z" fill="${c1}"/>`,
    ny: city + `<rect x="525" y="190" width="42" height="140" fill="${c2}"/><rect x="533" y="160" width="26" height="30" fill="${c2}"/><rect x="540" y="136" width="12" height="24" fill="${c2}"/><path d="M546 136 v-34" stroke="${c2}" stroke-width="3"/>`,
    paris: city + `<path d="M505 330 Q540 262 546 140 h8 Q560 262 595 330z" fill="${c2}"/><path d="M528 330 Q550 286 572 330z" fill="#bfe0f5"/><rect x="527" y="266" width="46" height="5" fill="${c1}"/><path d="M550 140 v-22" stroke="${c2}" stroke-width="2"/>`,
    dubai: city + `<path d="M532 330 L541 210 L546 120 L549 46 L552 120 L557 210 L566 330z" fill="${c2}"/>`,
    naples: city + `<path d="M470 330 L528 232 L568 232 L640 330z" fill="#9c8f86"/><circle cx="548" cy="218" r="10" fill="#cfcfcf"/><circle cx="560" cy="200" r="13" fill="#dadada"/><circle cx="578" cy="182" r="15" fill="#e6e6e6"/>`,
    rio: city + `<path d="M480 330 Q500 238 522 330z M515 330 Q556 176 600 330z" fill="#6e9b6f"/>`,
    cape: city + `<path d="M470 330 L496 238 L600 238 L600 330z" fill="#8f9fae"/>`,
    vancouver: city + `<path d="M460 330 L520 220 L580 330z M520 330 L575 240 L640 330z" fill="#8fa9c4"/><path d="M506 246 L520 220 L534 246z M563 260 L575 240 L587 260z" fill="#fff"/><path d="M500 330 l14 -40 14 40z M575 330 l12 -36 12 36z" fill="#2e6b45"/>`,
    reykjavik: city + `<path d="M0 60 Q150 20 300 70 T600 50" stroke="#59e3a2" stroke-width="16" fill="none" opacity=".45"/><path d="M0 95 Q170 55 320 100 T600 80" stroke="#8b7bff" stroke-width="10" fill="none" opacity=".35"/><path d="M505 290 l20 -18 20 18z M507 290 h36 v40 h-36z M550 296 l18 -16 18 16z M552 296 h32 v34 h-32z" fill="#d9534f"/>`,
    pole: `<path d="M0 330 L30 250 L70 270 L95 330z M495 330 L530 240 L575 262 L600 230 V330z" fill="#eef6fb" stroke="#bcd5e6" stroke-width="2"/><g transform="translate(560 330)"><ellipse cy="-16" rx="10" ry="16" fill="#22252b"/><ellipse cy="-13" rx="6" ry="11" fill="#fff"/><circle cy="-34" r="7" fill="#22252b"/><path d="M-2 -33 l4 2 -4 2z" fill="#ffb02e"/></g>`,
    moon: `<circle cx="80" cy="70" r="26" fill="#3b82c4"/><path d="M66 60 q10 -8 18 2 q-4 10 -14 8z M84 80 q8 -4 12 4 q-6 6 -12 2z" fill="#5fae6e"/>`,
    mars: `<path d="M0 330 L40 280 L90 330z M500 330 L560 270 L600 300 V330z" fill="#9c3a12"/>`,
    space: `<circle cx="80" cy="70" r="20" fill="#c9a0ff"/><ellipse cx="80" cy="70" rx="34" ry="7" fill="none" stroke="#ffd6a0" stroke-width="3"/>`
  };
  return L[id] ?? city;
}
function bizScene(onb) {
  const b = St().biz, P = phase(onb ? 0 : b.ph), th = THEMES[St().shop.theme] || THEMES[0], ch = CHEFS[St().shop.chef] || CHEFS[0], has = id => !onb && b.unl.includes(id), open = onb || isOpen();
  const space = ['moon', 'mars', 'space'].includes(P.id), sky = P.id === 'reykjavik' || space ? '#141b3a' : P.id === 'mars' ? '#e8a77a' : '#bfe0f5';
  const ground = P.id === 'pole' ? '#e6eef3' : P.id === 'moon' || P.id === 'space' ? '#b9b9b9' : P.id === 'mars' ? '#c1440e' : '#c9b49c';
  const ov = has('oven3') ? 3 : has('oven2') ? 2 : has('oven1') ? 1 : 0, menus = 1 + ['pep', 'haw', 'mush', 'bulgogi', 'crab', 'truffle', 'sig'].filter(has).length, gold = has('int4');
  let s = `<svg class="scene" viewBox="0 0 600 380" role="img" aria-label="${esc(P.title)} 그림"><rect width="600" height="380" fill="${sky}"/>`;
  s += space || P.id === 'reykjavik' ? Array.from({ length: 26 }, (_, i) => `<circle cx="${(i * 97) % 600}" cy="${(i * 53) % 170 + 8}" r="${i % 3 ? 1.2 : 2}" fill="#fff"/>`).join('') : P.id === 'mars' || (b.brand > 0 && !onb) ? '' : '<circle cx="470" cy="42" r="22" fill="#ffe28a"/>';
  s += backdrop(P.id) + `<rect x="0" y="330" width="600" height="50" fill="${ground}"/>`;
  if (P.chain) s += `<g>${Array.from({ length: 5 }, (_, i) => `<g transform="translate(${14 + i * 30} 14)"><path d="M0 10 l12 -10 12 10 v14 h-24z" fill="${i < b.br ? th.awn : 'none'}" stroke="${i < b.br ? '#fff' : (space ? '#fff' : '#5b6b7a')}" stroke-width="2" ${i < b.br ? '' : 'stroke-dasharray="3 3"'}/></g>`).join('')}</g>`;
  const inner = (cx, cy, cs, c2, cash, ovp) => (ov ? ovenSvg(ovp[0], ovp[1], ovp[2], ov) : '') + chefSvg(ch, cx, cy, cs) + (has('chef') ? chefSvg({ skin: '#c88b62', hair: '#1d1d1d' }, c2[0], c2[1], c2[2]) : '') + (has('cash') ? person(cash[0], cash[1], cash[2], th.awn, { apron: 1, skin: '#e9b48d', hair: '#7a3b1d' }) : '');
  let g;
  if (b.ph === 0 || onb) { // stall
    g = { pots: [118, 482], mgr: 158, menu: [535, 330, 1], rider: 60, lights: [190, 410, 142], neon: [300, 84] };
    s += inner(300, 192, 0.74, [352, 200, 0.6], [392, 268, 0.85], [240, 230, 0.5]);
    s += `<rect x="204" y="112" width="6" height="120" fill="#7b5b3a"/><rect x="390" y="112" width="6" height="120" fill="#7b5b3a"/>${stripes(186, 414, 104, 20, th, 8)}<rect x="186" y="98" width="228" height="8" rx="3" fill="${th.trim}"/>`;
    s += `<rect x="196" y="230" width="208" height="88" rx="6" fill="#b07a45"/><path d="M196 252 h208 M196 274 h208 M196 296 h208" stroke="#8a5a33" stroke-width="2"/>${sign(214, 240, 172, 36, th, 19, gold)}${openSign(268, 284, open, th)}<circle cx="226" cy="322" r="15" fill="#4a3426"/><circle cx="374" cy="322" r="15" fill="#4a3426"/><circle cx="226" cy="322" r="5" fill="#c9b49c"/><circle cx="374" cy="322" r="5" fill="#c9b49c"/>`;
    if (gold) s += crown(300, 98);
  } else if (b.ph === 1) { // truck
    g = { pots: [112, 590], mgr: 556, menu: [442, 262, 0], rider: 58, lights: [140, 455, 164], neon: [300, 104] };
    s += `<rect x="120" y="165" width="352" height="142" rx="16" fill="#fdfaf3" stroke="#d9ccbd" stroke-width="2"/><rect x="468" y="205" width="78" height="102" rx="12" fill="${th.awn}"/><rect x="482" y="216" width="50" height="34" rx="6" fill="#cfe8f7"/><rect x="160" y="192" width="240" height="66" rx="6" fill="#3a2a20"/>`;
    s += inner(255, 228, 0.72, [322, 234, 0.6], [376, 292, 0.85], [200, 258, 0.42]);
    s += `<rect x="120" y="258" width="352" height="49" fill="#fdfaf3"/><rect x="120" y="290" width="352" height="17" fill="${th.awn}"/><rect x="154" y="252" width="252" height="10" rx="4" fill="${th.trim}"/>${stripes(152, 408, 176, 16, th, 8)}${sign(168, 124, 264, 38, th, 22, gold)}${openSign(300, 266, open, th)}`;
    s += [196, 410, 512].map(x => `<circle cx="${x}" cy="312" r="20" fill="#333"/><circle cx="${x}" cy="312" r="7" fill="#bbb"/>`).join('');
    if (gold) s += crown(300, 124);
  } else if (b.ph === 2) { // small shop
    g = { pots: [26, 574], mgr: 476, menu: [522, 330, 1], rider: 86, lights: [48, 552, 128], neon: [455, 150] };
    s += `<rect x="40" y="70" width="520" height="262" fill="${th.wall}"/><rect x="40" y="70" width="520" height="22" fill="${th.trim}"/>${sign(160, 24, 280, 54, th, 28, gold)}${stripes(40, 560, 92, 34, th, 12)}`;
    s += `<rect x="70" y="170" width="230" height="140" rx="8" fill="#3a2a20"/>` + inner(160, 212, 0.9, [235, 222, 0.75], [278, 322, 0.9], [108, 300, 0.55]) + `<rect x="70" y="285" width="230" height="25" fill="#fff8e8"/><rect x="70" y="170" width="230" height="140" rx="8" fill="none" stroke="${th.trim}" stroke-width="6"/>`;
    s += `<rect x="340" y="170" width="110" height="162" rx="6" fill="${th.trim}"/><circle cx="430" cy="252" r="5" fill="#ffc53d"/>${openSign(363, 200, open, th)}`;
    if (gold) s += crown(300, 24);
  } else { // restaurant in a city
    g = { pots: [102, 498], mgr: 470, menu: [536, 330, 1], rider: 52, lights: [112, 488, 190], neon: [300, 160] };
    s += `<rect x="110" y="95" width="380" height="237" fill="${th.wall}"/><rect x="110" y="95" width="380" height="10" fill="${th.trim}"/>${[130, 215, 305, 390].map(x => `<rect x="${x}" y="116" width="80" height="40" rx="4" fill="#cfe8f7" stroke="${th.trim}" stroke-width="4"/>`).join('')}${sign(160, 46, 280, 50, th, 26, gold)}${stripes(110, 490, 196, 22, th, 10)}`;
    s += `<rect x="126" y="232" width="214" height="86" rx="6" fill="#3a2a20"/>` + inner(208, 262, 0.64, [272, 268, 0.55], [322, 330, 0.8], [158, 300, 0.45]) + `<rect x="126" y="300" width="214" height="18" fill="#fff8e8"/><rect x="126" y="232" width="214" height="86" rx="6" fill="none" stroke="${th.trim}" stroke-width="5"/>`;
    s += `<rect x="372" y="232" width="84" height="100" rx="6" fill="${th.trim}"/><circle cx="440" cy="284" r="4" fill="#ffc53d"/>${openSign(382, 246, open, th)}<text x="166" y="33" font-size="16" font-family="Jua, sans-serif" fill="${space || P.id === 'reykjavik' ? '#fff' : '#3d4a5c'}">${esc(P.place)}</text>`;
    if (gold) s += crown(300, 46);
  }
  if (!onb) {
    if (has('int2')) s += bulbs(...g.lights);
    if (has('int3')) s += neon(...g.neon);
    s += menuBoard(g.menu[0], g.menu[1], menus, g.menu[2]);
    if (has('mgr')) s += person(g.mgr, 332, 1, '#34495e', { tie: 1, skin: '#f6d2b5', hair: '#1d1d1d' });
    if (has('int1')) s += pot(g.pots[0], 332) + pot(g.pots[1], 332);
    if (has('rider')) s += scooter(g.rider, 334, th);
    if (b.brand > 0) s += `<g transform="translate(${b.ph === 2 ? '452 44' : '452 24'})"><path d="M70 0 q20 -10 40 0 q-20 10 -40 0z" fill="#e9eef2" stroke="#7b8a99"/><path d="M84 0 l-6 -9 h6 l8 9z" fill="#7b8a99"/><path d="M70 0 h-10" stroke="#7b8a99"/><rect x="-50" y="-9" width="110" height="18" rx="3" fill="#fff" stroke="${th.trim}"/><text x="5" y="4" text-anchor="middle" font-size="10" font-family="Jua, sans-serif" fill="${th.trim}">${esc((St().shop.name || '').slice(0, 14))}</text></g>`;
    const n = b.lv.tables, sp = Math.min(70, 560 / P.tables), x0 = 300 - (n - 1) * sp / 2, cols = ['#e67e22', '#3b82c4', '#9b59b6', '#16a085', '#e84393', '#f1c40f'], skins = ['#f1c6a0', '#c88b62', '#e9b48d', '#8d5a3b'];
    s += Array.from({ length: n }, (_, i) => { const x = x0 + i * sp, side = i % 2 ? 1 : -1; return `<g class="cus" style="animation-delay:${(i * 0.37) % 2}s"><circle cx="${x + side * 15}" cy="${340}" r="7" fill="${skins[i % 4]}"/><rect x="${x + side * 15 - 6}" y="${346}" width="12" height="15" rx="5" fill="${cols[i % 6]}"/></g><ellipse cx="${x}" cy="352" rx="15" ry="5" fill="#fff" stroke="${th.trim}" stroke-width="2"/><rect x="${x - 2}" y="356" width="4" height="16" fill="#7b5b3a"/><ellipse cx="${x}" cy="350" rx="7" ry="2.5" fill="#f3d27a"/>`; }).join('');
  }
  return s + '</svg>';
}

/* shop screen */
let vipIn = 25, vipOn = 0;
const UPN = { tables: ['테이블', '손님 자리 +1'], price: ['피자 가격', '한 판에 10% 더 받기'], speed: ['굽는 속도', '8% 더 빨리 굽기'] };
function statusCard(b) {
  const P = phase(b.ph);
  return `<div class="card stack"><div class="row" style="justify-content:space-between;align-items:flex-start"><div><div class="small mute">${esc(P.sub)}</div><h2>${esc(P.title)}</h2></div><span class="badge" title="이사할 때마다 명성이 올라요">명성 ★${b.rep}${b.rep ? ` · 수입 +${b.rep * 25}%` : ''}</span></div>
  <div class="money">${billSvg(30)}<b id="pz-money">${money(b.money)}</b></div><div class="small">초당 <b id="pz-rate">+${rateF(bzRate(b))}</b>${P.chain ? ` · 지점 ${b.br}/5` : ''}${b.legacy ? ` · 다른 도시 가게들 초당 +${rateF(b.legacy * bzM(b))}` : ''}</div>
  <p class="small mute" style="margin-top:6px">공부를 마치면 20분치 영업 수익이 바로 들어오고, 그다음 ${St().gameMin}분 동안은 화면을 보지 않아도 1초마다 들어와요. 단골 손님은 기다렸다가 한꺼번에 서빙해요.</p></div>`;
}
function nextCard(b, open) {
  const P = phase(b.ph), need = P.chain && b.br < 5, perDay = bzRate(b) * (BZ.lump + St().gameMin * 60), left = Math.max(0, P.next - b.money), days = Math.ceil(left / perDay);
  return `<div class="card stack"><h3>다음 목표: ${esc(P.go)}</h3><div class="bar"><i id="pz-nbar" style="width:${Math.min(100, b.money / P.next * 100)}%"></i></div><div class="row" style="justify-content:space-between"><span class="small"><span id="pz-nmon">${money(b.money)}</span> / ${money(P.next)}</span>${need ? `<span class="badge">먼저 지점 5곳 (${b.br}/5)</span>` : ''}</div>
  <p class="small mute" id="pz-ndays">${left <= 0 ? (need ? '돈은 모였어요. 지점을 5곳 열면 갈 수 있어요.' : '지금 갈 수 있어요!') : days <= 7 ? `거의 다 왔어요! 지금 속도면 공부한 날 약 ${days}일.` : '테이블, 가격, 속도를 올려 수입을 늘리면 더 빨리 모여요.'}</p>${open ? `<button class="btn y" data-pz="move" data-cost="${P.next}"${need ? ' data-need="1"' : ''}>${esc(P.go)}</button>` : ''}</div>`;
}
function upCard(b) {
  const r0 = bzRate(b), P = phase(b.ph);
  const row = (k) => { const cap = upCap(b, k), lv = b.lv[k]; if (lv >= cap) return `<div class="up"><div><b>${UPN[k][0]}</b> <span class="small mute">${lv}/${cap}</span><div class="small mute">이 가게에서는 최고 단계예요</div></div><span class="badge lv3">MAX</span></div>`; const d = bzRate(b, Object.assign({}, b.lv, { [k]: lv + 1 })) - r0, c = upCost(b, k); return `<div class="up"><div><b>${UPN[k][0]}</b> <span class="small mute">${lv}/${cap}</span><div class="small mute">${UPN[k][1]} · 초당 +${rateF(d)}</div></div><button class="btn g buy" data-pzup="${k}" data-cost="${c}">${billSvg(16)} ${short(c)}</button></div>`; };
  let br = '';
  if (P.chain) { if (b.br >= 5) br = `<div class="up"><div><b>지점</b> <span class="small mute">5/5</span><div class="small mute">이 도시 지점을 모두 열었어요</div></div><span class="badge lv3">MAX</span></div>`; else { const d = bzRate(b, b.lv, b.br + 1) - r0, c = brCost(b); br = `<div class="up"><div><b>지점 열기</b> <span class="small mute">${b.br}/5</span><div class="small mute">지점마다 본점 수입의 절반 · 초당 +${rateF(d)}</div></div><button class="btn g buy" data-pz="branch" data-cost="${c}">${billSvg(16)} ${short(c)}</button></div>`; } }
  return `<div class="card"><h3>돈으로 키우기</h3><p class="small mute" style="margin:4px 0 6px">이 가게에서만 쓰는 업그레이드예요. 이사하면 처음부터 다시 키워요.</p>${row('tables')}${row('price')}${row('speed')}${br}</div>`;
}
function coinCard(b) {
  const rest = UNL.filter(u => !b.unl.includes(u.id)), own = UNL.filter(u => b.unl.includes(u.id)), bc = brandCost(b);
  return `<div class="card stack"><div class="row" style="justify-content:space-between"><h3>코인 상점</h3><span class="badge">${coinSvg()} ${St().coins}</span></div><p class="small mute">공부해서 번 코인으로 사요. 이사하거나 다른 도시로 가도 그대로 남아요.</p>
  ${rest.length ? `<div class="store">${rest.slice(0, 6).map(u => `<button class="item" data-pzunl="${u.id}" data-ccost="${u.c}"><span class="small mute">${u.k}</span><b>${esc(u.n)}</b><span class="small">수입 +${Math.round((u.m - 1) * 100)}% · ${esc(u.d)}</span><span class="small"><b>${coinSvg()} ${u.c}</b></span></button>`).join('')}</div>${rest.length > 6 ? `<p class="small mute">하나 사면 다음 것이 나와요. 남은 것 ${rest.length}개</p>` : ''}` : '<p>메뉴, 직원, 설비, 인테리어를 모두 갖췄어요!</p>'}
  <div class="up"><div><b>브랜드 광고</b> <span class="small mute">${b.brand}단계</span><div class="small mute">단계마다 수입 +10% · 하늘에 광고 비행기</div></div><button class="btn y buy" data-pz="brand" data-ccost="${bc}">${coinSvg()} ${bc}</button></div>
  ${own.length ? `<div><div class="small mute">갖춘 것 ${own.length}/${UNL.length}</div><div class="row" style="gap:6px;margin-top:6px">${own.map(u => `<span class="badge">${esc(u.n.split(':')[0])}</span>`).join('')}</div></div>` : ''}</div>`;
}
function decoCard() { return `<div class="card stack"><h3>가게 꾸미기</h3><label>가게 이름<input type="text" id="pz-sn" maxlength="18" value="${esc(St().shop.name)}"></label><div class="row">${THEMES.map((t, i) => `<button class="chip ${St().shop.theme === i ? 'on' : ''}" data-pzth="${i}">${t.n}</button>`).join('')}</div><div class="row">${CHEFS.map((c, i) => `<button class="chip ${St().shop.chef === i ? 'on' : ''}" data-pzch="${i}">${c.n}</button>`).join('')}</div></div>`; }
function bizDim() { const b = St().biz; document.querySelectorAll('[data-cost]').forEach(x => x.classList.toggle('dim', b.money < +x.dataset.cost || !!x.dataset.need)); document.querySelectorAll('[data-ccost]').forEach(x => x.classList.toggle('dim', St().coins < +x.dataset.ccost)); }
function renderShop(el) {
  if (el) root = el; if (!root) return; stop();
  const b = St().biz, got = bizCredit(), away = accrue(), _s = away > 0 && save(), play = H.preview() || canPlay(), open = play;
  let left = H.preview() ? 0 : winLeft();
  const timeTxt = l => H.preview() ? '체험 모드' : l > 0 ? `영업 중 · 남은 시간 ${Math.floor(l / 60)}:${pad(l % 60)}` : '오늘 영업 끝 · 업그레이드는 할 수 있어요';
  const scw = `<div class="scw" id="pz-scw">${bizScene()}</div>`;
  if (!open) {
    const pr = H.progress ? H.progress() : 0;
    const msg = !play ? `<div class="card stack"><h2>가게 문이 닫혀 있어요</h2><p>오늘 학습을 마치면 영업 수익이 들어오고, ${St().gameMin}분 동안 가게를 키울 수 있어요.</p><div class="bar"><i style="width:${Math.round(pr * 100)}%"></i></div>${H.goStudy ? '<button class="btn" data-pz="study">오늘 학습으로</button>' : ''}</div>`
      : `<div class="card stack"><h2>오늘 영업 끝!</h2><p>내일 공부를 마치면 영업 수익이 또 들어와요. 코인은 모아 두었다가 내일 써요.</p></div>`;
    root.innerHTML = `<div class="grid2"><div class="stack">${scw}${statusCard(b)}</div><div class="stack">${msg}${nextCard(b, false)}</div></div>`;
  } else {
    root.innerHTML = `<div class="row" style="justify-content:space-between;margin-bottom:10px"><h1>${esc(St().shop.name)}</h1><span class="badge" id="pz-time">${timeTxt(left)}</span></div><div class="grid2"><div class="stack">${scw}${statusCard(b)}${nextCard(b, true)}</div><div class="stack">${upCard(b)}${coinCard(b)}${decoCard()}</div></div>`;
    root.querySelector('#pz-sn').onchange = e => { St().shop.name = e.target.value.trim() || St().shop.name; save(); H.rerender(); };
    bizDim(); if (H.preview()) { if (vipOn) showVip(true); } else { const vb = vipBtn(); if (vb) $('#pz-scw').insertAdjacentHTML('beforeend', vb); }
    if (!H.preview() && away > 0 && got.length === 0) toast(`가게가 영업하는 동안 +${money(away)} 벌었어요`);
    let vq = b.win?.vq || 0;
    if (H.preview() || left > 0) tick = setInterval(() => {
      if (document.hidden || !H.active()) return;
      if (H.preview()) b.money += bzRate(b); else { H.addPlayed(); accrue(); }
      const l = H.preview() ? 1 : winLeft(), P = phase(b.ph), g = $('#pz-time');
      if (g) g.textContent = timeTxt(l);
      if (!H.preview() && (b.win?.vq || 0) !== vq) { vq = b.win.vq; $('#pz-vip')?.remove(); const vb = vipBtn(); if (vb) $('#pz-scw')?.insertAdjacentHTML('beforeend', vb); }
      const bm = $('#pz-money'); if (bm) bm.textContent = money(b.money);
      const nm = $('#pz-nmon'); if (nm) nm.textContent = money(b.money);
      const nb = $('#pz-nbar'); if (nb) nb.style.width = Math.min(100, b.money / P.next * 100) + '%';
      bizDim();
      if (H.preview()) { if (vipOn) { if (--vipOn <= 0) $('#pz-vip')?.remove(); } else if (--vipIn <= 0) showVip(); }
      if (!H.preview() && H.played() % 15 === 0) save();
      if (!H.preview() && l <= 0) { stop(); save(); toast('오늘 영업 시간이 끝났어요. 업그레이드는 계속 할 수 있어요'); renderShop(); }
    }, 1000);
  }
  if (got.length) sheet(`<div class="stack" style="text-align:center"><h2>영업 수익이 들어왔어요!</h2><div>${got.map(([k, v, why]) => `<div class="row" style="justify-content:space-between;padding:6px 0;border-bottom:1px dashed var(--line)"><span>${k.slice(5).replace('-', '/')} ${why}</span><b>${billSvg(16)} +${money(v)}</b></div>`).join('')}</div><p class="small mute">공부한 날에는 가게가 20분 동안 영업해요.</p><button class="btn y" data-close>좋아요</button></div>`);
}
function showVip(again) {
  const w = $('#pz-scw'); if (!w) return;
  if (!again) { vipOn = 8; vipIn = 35 + rnd(20); }
  $('#pz-vip')?.remove(); w.insertAdjacentHTML('beforeend', `<button id="pz-vip" class="vip pop" data-pz="vip" style="left:${10 + rnd(45)}%">단골 손님 왔어요! 서빙하기</button>`);
}
const need = (c) => toast(`돈이 ${money(c - St().biz.money)} 더 필요해요`);
function bizUp(k) { const b = St().biz; if (!isOpen() || b.lv[k] >= upCap(b, k)) return; const c = upCost(b, k); if (b.money < c) return need(c); b.money -= c; b.lv[k]++; save(); toast(`${UPN[k][0]} ${b.lv[k]}단계!`); renderShop(); }
function bizBranch() { const b = St().biz; if (!isOpen() || !phase(b.ph).chain || b.br >= 5) return; const c = brCost(b); if (b.money < c) return need(c); b.money -= c; b.br++; save(); toast(`${phase(b.ph).place} 지점 ${b.br}호점을 열었어요!`); renderShop(); }
function bizUnl(id) { const b = St().biz, u = UNLM[id]; if (!u || !isOpen() || b.unl.includes(id)) return; if (St().coins < u.c) return toast(`코인이 ${u.c - St().coins}개 더 필요해요. 공부하면 모여요`); St().coins -= u.c; St().coinLog.unshift({ id: cid(), d: dk(), n: -u.c, why: u.n + ' 구입' }); b.unl.push(id); save(); updCoins(); toast(`${u.n} 완성! 수입 +${Math.round((u.m - 1) * 100)}%`); renderShop(); }
function bizBrand() { const b = St().biz, c = brandCost(b); if (!isOpen()) return; if (St().coins < c) return toast(`코인이 ${c - St().coins}개 더 필요해요. 공부하면 모여요`); St().coins -= c; St().coinLog.unshift({ id: cid(), d: dk(), n: -c, why: `브랜드 광고 ${b.brand + 1}단계` }); b.brand++; save(); updCoins(); toast(`브랜드 광고 ${b.brand}단계! 수입 +10%`); renderShop(); }
function bizMoveAsk() {
  const b = St().biz, P = phase(b.ph); if (!isOpen()) return;
  if (P.chain && b.br < 5) return toast(`먼저 지점을 5곳 열어요 (지금 ${b.br}곳)`);
  if (b.money < P.next) return need(P.next);
  sheet(`<div class="stack"><h2>${esc(P.go)}</h2><ul style="margin:0;padding-left:20px"><li>돈 ${money(P.next)}을 써요.</li><li>테이블, 가격, 속도${P.chain ? ', 지점' : ''}는 새 가게에서 처음부터 키워요.</li><li>코인으로 산 메뉴, 직원, 설비, 인테리어, 광고는 그대로예요.</li><li>명성 ★${b.rep + 1}: 수입이 영원히 25% 더 늘어요.</li>${P.chain ? `<li>${esc(P.place)} 가게 6곳은 계속 돈을 벌어요.</li>` : ''}</ul><div class="row"><button class="btn y" id="pz-mvyes">${esc(P.go)}</button><button class="btn alt" data-close>나중에</button></div></div>`, d => { $('#pz-mvyes').onclick = () => { d.remove(); bizMove(); }; });
}
function bizMove() {
  const b = St().biz, P = phase(b.ph);
  if (b.money < P.next || (P.chain && b.br < 5)) return;
  b.money -= P.next; if (P.chain) b.legacy += bzCore(b);
  b.ph++; b.rep++; b.lv = { tables: 1, price: 0, speed: 0 }; b.br = 0; save(); renderShop();
  const N = phase(b.ph);
  sheet(`<div class="stack" style="text-align:center"><h2>${esc(N.title)} 개업!</h2>${bizScene()}<p>${b.ph === 3 ? '이제 피자 체인이에요. 지점을 5곳 열면 다른 나라에 진출할 수 있어요.' : b.ph > 3 ? `${esc(N.place)}에 진출했어요! 예전 도시 가게들도 계속 돈을 벌어요.` : '더 큰 가게로 옮겼어요!'} 명성 ★${b.rep}.</p><button class="btn y" data-close>좋아요</button></div>`);
}
function excAdmin() {
  const b = St().biz, t = dk(), P = phase(b.ph), list = b.exc.slice().sort().reverse().slice(0, 20);
  return `<div class="card stack"><h3>가게 예외 날</h3><p class="small mute">공부하지 않은 날은 가게 수익이 없어요. 아프거나 여행 가는 날처럼 예외로 할 날을 넣으면 그날도 20분치 영업 수익이 들어와요. 지난 13일 안의 날짜나 앞으로의 날짜를 넣을 수 있어요. 아이가 쓰는 기기에서 설정해 주세요.</p>
  <div class="row"><input type="date" id="pz-exd" min="${addDays(t, -13)}" value="${t}" style="max-width:210px"><button class="btn" data-pz="excadd">예외 날 넣기</button></div>
  ${list.length ? `<div>${list.map(k => `<div class="row" style="justify-content:space-between;padding:4px 0;border-bottom:1px dashed var(--line)"><span>${k} ${b.cred.includes(k) ? '<span class="badge lv3">지급됨</span>' : k > t ? '<span class="badge">예정</span>' : ''}</span>${b.cred.includes(k) ? '' : `<button class="chip" data-pzexdel="${k}">빼기</button>`}</div>`).join('')}</div>` : '<p class="small mute">아직 없어요</p>'}
  <label class="row" style="gap:10px;font-weight:500"><input type="checkbox" id="pz-excplay" ${b.excPlay ? 'checked' : ''} style="width:24px;height:24px"> 예외 날에는 게임 시간도 열기</label>
  <p class="small mute">지금 가게: ${esc(P.title)} (${esc(P.sub)}) · 돈 ${money(b.money)} · 초당 ${rateF(bzRate(b))} · 명성 ★${b.rep} · 코인 아이템 ${b.unl.length}/${UNL.length} · 광고 ${b.brand}단계</p></div>`;
}


/* events (namespaced: data-pz*, ids pz-*) */
document.addEventListener('click', e => {
  if (!H) return;
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.pzup) return bizUp(d.pzup);
  if (d.pzunl) return bizUnl(d.pzunl);
  if (d.pzth != null) { St().shop.theme = +d.pzth; save(); return H.rerender(); }
  if (d.pzch != null) { St().shop.chef = +d.pzch; save(); return H.rerender(); }
  if (d.pzexdel) { St().biz.exc = St().biz.exc.filter(k => k !== d.pzexdel); save(); return H.rerender(); }
  switch (d.pz) {
    case 'move': return bizMoveAsk();
    case 'branch': return bizBranch();
    case 'brand': return bizBrand();
    case 'study': return H.goStudy && H.goStudy();
    case 'vipall': { const w = St().biz.win; if (!w || w.d !== dk() || !w.vq) return; const v = bzRate(St().biz) * VIPS * w.vq; St().biz.money += v; toast(`단골 손님 ${w.vq}명 서빙! 팁 +${money(v)}`); w.vq = 0; save(); $('#pz-vip')?.remove(); return renderShop(); }
    case 'vip': { if (!isOpen()) return; const v = bzRate(St().biz) * 6; St().biz.money += v; $('#pz-vip')?.remove(); vipOn = 0; toast(`단골 손님 팁 +${money(v)}`); return bizDim(); }
    case 'excadd': { const k = $('#pz-exd').value; if (!/^\d{4}-\d{2}-\d{2}$/.test(k)) return toast('날짜를 골라 주세요'); if (k < addDays(dk(), -13)) return toast('지난 13일 안의 날짜만 넣을 수 있어요'); if (!St().biz.exc.includes(k)) St().biz.exc.push(k); save(); toast(`${k}을(를) 예외 날로 넣었어요`); return H.rerender(); }
  }
});
document.addEventListener('change', e => {
  if (!H || e.target.id !== 'pz-excplay') return;
  St().biz.excPlay = e.target.checked; save(); toast(e.target.checked ? '예외 날에도 게임 시간이 열려요' : '예외 날에는 수익만 들어와요');
});

const CSS = `.scene{width:100%;display:block;border-radius:18px;background:var(--sky,#e9f2fb)}
.store{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.item{border:1.5px solid var(--line);border-radius:14px;padding:10px;background:var(--bg);text-align:left;display:flex;flex-direction:column;gap:4px}
.up{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 0;border-bottom:1px dashed var(--line)}
.up:last-child{border-bottom:0}
.btn.buy{min-height:44px;padding:8px 12px;white-space:nowrap;display:inline-flex;align-items:center;gap:6px;flex:none}
.dim{opacity:.5}
.money{display:flex;align-items:center;gap:10px;font-family:Jua,"Noto Sans KR",sans-serif;font-size:36px;line-height:1.1}
.money b{font-weight:400}
.scw{position:relative}
.vip{position:absolute;top:34%;border:0;border-radius:99px;background:var(--che,#ffc53d);color:#2b1d00;font-weight:700;padding:10px 18px;min-height:48px;box-shadow:0 6px 18px rgba(0,0,0,.28)}
@media(prefers-reduced-motion:no-preference){.scene .cus{animation:pzbob 2.6s ease-in-out infinite}@keyframes pzbob{50%{transform:translateY(-3px)}}}`;

window.PizzaGame = {
  VERSION, THEMES, CHEFS, BIZ0, phase, money,
  init(host) { H = host; if (!document.getElementById('pz-css')) { const s = document.createElement('style'); s.id = 'pz-css'; s.textContent = CSS; document.head.appendChild(s); } },
  normalize,                               // make sure state.biz exists and is well-formed (call after load, merge, restore, wipe)
  render: renderShop,                      // draw the shop screen into an element; credits income for study/exception days
  stop,                                    // stop the per-second ticking (call whenever the host leaves the shop screen)
  scene: onb => bizScene(onb),             // SVG string of the current shop (true = plain stall for onboarding)
  adminCard: () => excAdmin(),             // HTML card for the parent screen: exception days + game summary
  isOpen, canPlay,
  studyDone,                               // call when the day's study is finished: starts today's business window
  accrue,                                  // credit business income up to now (also done on every shop render)
  startPreview() { St().coins = 500; St().biz.money = Math.max(St().biz.money, phase(St().biz.ph).next * 1.2); },
  mergeBiz(oldB, newB, leadB) {            // merge two devices' businesses: leader's progress, union of exception and paid days
    if (!oldB && !newB) return leadB;
    const m = Object.assign(BIZ0(), leadB || {});
    m.exc = [...new Set([...(oldB?.exc || []), ...(newB?.exc || [])])];
    m.unl = [...new Set([...(oldB?.unl || []), ...(newB?.unl || [])])];   // coin purchases from either device are kept
    m.brand = Math.max(oldB?.brand || 0, newB?.brand || 0);
    m.cred = [...new Set([...(oldB?.cred || []), ...(newB?.cred || [])])].sort().slice(-40);
    return m;
  }
};
})();
