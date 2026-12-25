{
const { G, W, rng, R, lcm, r2, fmt } = window.GEN;
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const dk = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const pk = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (k, n) => { const d = pk(k); d.setDate(d.getDate() + n); return dk(d); };
const isWeekday = k => { const w = pk(k).getDay(); return w > 0 && w < 6; };
const weekKey = (k = dk()) => { const d = pk(k); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return dk(d); };
const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const seed = () => 1 + rnd(2e9);

/* ---------------- curriculum ---------------- */
const AREAS = [['num', '수와 정수론'], ['rat', '분수·비·백분율·속력'], ['alg', '규칙과 대수'], ['geo', '도형과 측정'], ['cnt', '경우의 수와 논리'], ['heu', '문제해결 전략'], ['dat', '평균과 자료']];
// id, area, name, start mastery (0-4), start difficulty (1-4), concept card, diagnostic priority
const SK = [
  ['n_units', 'num', '일의 자리 주기', 2, 3, '', 0], ['n_lcm', 'num', '최소공배수와 나머지', 1, 2, '', 1], ['n_factors', 'num', '약수·배수 (HCF, LCM)', 2, 2, '', 0], ['n_trailing', 'num', '끝자리 0 세기', 3, 3, '', 0],
  ['f_fraction', 'rat', '분수 문장제', 3, 2, '', 0], ['r_const_total', 'rat', '비: 합이 그대로', 3, 2, '', 0], ['r_one_changes', 'rat', '비: 한쪽만 변함 (unit method)', 1, 1, 'cc_unit', 2], ['p_successive', 'rat', '연속 할인·백분율', 3, 2, '', 0], ['s_speed', 'rat', '속력', 3, 2, '', 0],
  ['a_consecutive', 'alg', '연속하는 수', 2, 2, '', 1], ['a_expr', 'alg', '문자식의 값', 3, 2, '', 0], ['a_pattern', 'alg', '규칙 찾기', 3, 2, '', 0], ['a_recur', 'alg', '계단 오르기 (점화식)', 3, 3, '', 0], ['a_wp', 'alg', '문장제를 식으로', 1, 1, 'cc_check', 1],
  ['g_circle', 'geo', '원의 둘레와 넓이 (π = 22/7)', 1, 1, 'cc_circle', 2], ['g_quarter', 'geo', '사분원과 복합 도형', 1, 1, 'cc_circle', 2], ['g_volume', 'geo', '부피와 들이 (L ↔ cm³)', 1, 1, 'cc_volume', 2], ['g_angles', 'geo', '이등변삼각형과 외각', 3, 2, '', 0], ['g_area_sub', 'geo', '넓이 빼기', 3, 3, '', 0],
  ['c_rect', 'cnt', '직사각형 개수 (선 고르기)', 1, 2, 'cc_rect', 2], ['c_digits', 'cnt', '구간별 숫자 세기', 1, 2, '', 2], ['c_clock', 'cnt', '시계 각도와 직각', 1, 1, 'cc_clock', 2], ['c_incl', 'cnt', '포함배제', 3, 3, '', 0], ['c_digit_sum', 'cnt', '자릿수 합 경우의 수', 3, 3, '', 0],
  ['h_chicken', 'heu', '닭·토끼 (가정법)', 2, 2, 'cc_check', 1], ['h_product', 'heu', '곱 관계', 3, 3, '', 0], ['d_average', 'dat', '평균', 3, 2, '', 0]
].map(([id, area, name, lv, d, card, pri]) => ({ id, area, name, lv, d, card, pri }));
const SKM = Object.fromEntries(SK.map(s => [s.id, s]));
const LV = ['시작 전', '시도함', '익숙함', '능숙함', '마스터'];
const CTX = { warm: '워밍업', focus: '집중', mix: '섞어서 복습', chal: '오늘의 도전', twin: '쌍둥이 문제', rv: '오답 복습', free: '자유 연습', wp: '문장제 → 식', think: '생각 4단계' };
const ERR = { concept: '개념을 몰랐어요', strat: '방법을 못 찾았어요', calc: '계산 실수', read: '문제를 잘못 읽었어요', cond: '조건을 놓쳤어요' };
const GL = { radius: ['반지름', '원의 중심에서 원까지 거리'], diameter: ['지름', '반지름의 2배'], circumference: ['원주 (원의 둘레)', '2 × π × 반지름'], area: ['넓이', 'cm² 단위'], perimeter: ['둘레', '도형을 한 바퀴 도는 길이'], semicircle: ['반원', '원의 절반'], 'quarter circle': ['사분원', '원의 1/4'], shaded: ['색칠한 (부분)', 'the shaded part = 색칠한 부분'], capacity: ['들이', '그릇에 담을 수 있는 양, 보통 L나 mL'], volume: ['부피', '입체가 차지하는 공간, cm³'], perpendicular: ['수직인', '두 선이 직각(90°)으로 만남'], parallel: ['평행한', '아무리 늘여도 만나지 않음'], isosceles: ['이등변 (삼각형)', '두 변의 길이가 같은 삼각형'], 'right angle': ['직각', '90°'], consecutive: ['연속하는', '차례로 이어지는: 4, 6, 8은 연속하는 짝수'], remainder: ['나머지', '나누고 남은 수 / 남은 부분'], factor: ['약수', '12의 약수: 1, 2, 3, 4, 6, 12'], HCF: ['최대공약수', 'Highest Common Factor'], LCM: ['최소공배수', 'Lowest Common Multiple'], 'digit sum': ['자릿수의 합', '352 → 3 + 5 + 2 = 10'], average: ['평균', '합 ÷ 개수'], discount: ['할인', '20% discount = 20% 깎아 줌'], 'average speed': ['평균 속력', '전체 거리 ÷ 전체 시간'], 'at first': ['처음에', ''], altogether: ['모두 합해서', ''], quadrilateral: ['사각형', '변이 4개인 도형'], parallelogram: ['평행사변형', ''], trapezium: ['사다리꼴', '싱가포르·영국식 표현'], rhombus: ['마름모', ''], net: ['전개도', '입체를 펼친 그림'], product: ['곱', '곱한 결과'], quotient: ['몫', '나눈 결과'], numerator: ['분자', ''], denominator: ['분모', ''] };

/* ---------------- shop data ---------------- */
const { THEMES, CHEFS } = window.PizzaGame; // pizza game lives in js/game.js (shared with other apps)

/* ---------------- state & storage ---------------- */
let S = null, store = 'local', saveTimer = null, saving = false, dirty = false, unlocked = false;
const LKEY = 'pizza-math-v1';
const PINRESET = '2026-12-25'; // change to reset the admin PIN to 1111 once on every device
const RESET = '2026-12-08-r1'; // bump to wipe learning records once (keeps names, passwords, game minutes)
let PREVIEW = null;
const KEEP = ['setup', 'learner', 'pw', 'admin', 'gameMin'];
const wipe = old => { const n = fresh(); KEEP.forEach(k => { if (old && old[k] !== undefined) n[k] = old[k]; }); n.resetTok = RESET; return n; };
const fresh = () => ({ v: 1, setup: false, learner: '', pw: '', admin: '', gameMin: 10, coins: 0, coinLog: [], streak: { n: 0, last: '', fr: 0, best: 0 }, shop: { name: '', theme: 0, chef: 0, own: [] }, onboard: false,
  skills: Object.fromEntries(SK.map(s => [s.id, { lv: s.lv, d: s.d, st: 0, cs: 0, cw: 0, n: 0, c: 0, mix: 0, last: '' }])), reviews: [], days: {}, seen: {}, week: { k: '', focus: [] }, words: [], think: {}, notes: [], biz: PizzaGame.BIZ0() });
const sk = id => { if (!S.skills[id]) { const s = SKM[id]; S.skills[id] = { lv: s.lv, d: s.d, st: 0, cs: 0, cw: 0, n: 0, c: 0, mix: 0, last: '' }; } return S.skills[id]; };
const day = (k = dk()) => S.days[k] || (S.days[k] = { mode: '', tasks: [], i: 0, n: 0, c: 0, hints: 0, sec: 0, err: {}, done: false, ext: false, game: 0 });
const lsGet = () => { try { const t = localStorage.getItem(LKEY); return t ? JSON.parse(t) : null; } catch { return null; } };
const lsSet = () => { try { localStorage.setItem(LKEY, JSON.stringify(S)); } catch { } };
function save() { if (PREVIEW) return; S.upd = Date.now(); dirty = true; lsSet(); clearTimeout(saveTimer); saveTimer = setTimeout(flush, 1500); }
/* cloud sync (Firebase, see shared/cloud.js): local first, then merge with the signed-in account's copy */
const CAPP = 'math'; let cloudUser = null, cloudMsg = '', cloudAt = 0, pulling = false;
async function flush() {
  if (!cloudUser || saving || !dirty) return; saving = true; dirty = false;
  try { const t = PREVIEW || JSON.stringify(S); await CLOUD.save(CAPP, t, JSON.parse(t).upd); cloudAt = Date.now(); cloudMsg = ''; }
  catch (e) { dirty = true; cloudMsg = cloudErrText(e); }
  saving = false; if (dirty) { clearTimeout(saveTimer); saveTimer = setTimeout(flush, 15000); }
}
const cloudErrText = e => e?.status === 403 ? '저장 권한이 없어요. Firestore 보안 규칙을 확인해 주세요.' : e?.status === 404 ? 'Firestore 데이터베이스를 찾을 수 없어요.' : navigator.onLine === false ? '인터넷이 끊겨 있어요. 연결되면 다시 보내요.' : '클라우드에 연결하지 못했어요. 잠시 뒤 다시 시도해요.';
const busy = () => !!SESSION || !!PREVIEW || view === 'shop';
async function pull(force) {
  if (!S || !cloudUser || pulling || (!force && busy() && S.setup)) return; pulling = true;
  try {
    const c = await CLOUD.load(CAPP); cloudMsg = ''; cloudAt = Date.now();
    if (!c) { if (S.setup) { dirty = true; await flush(); } return; }
    if (c.upd && c.upd === S.upd) return;
    let o = JSON.parse(c.json); if (!o || !o.v) return;
    if (o.resetTok !== RESET) { if (S.setup) { dirty = true; await flush(); return; } o = wipe(o); } // records wiped by RESET stay wiped
    S = S.setup ? mergeState(S, o) : Object.assign(fresh(), o, { resetTok: RESET });
    for (const x of SK) sk(x.id); PizzaGame.normalize(); lsSet(); dirty = true; await flush();
    if (!busy()) route();
  } catch (e) { cloudMsg = cloudErrText(e); } finally { pulling = false; if (view === 'admin' && adminOK && !SESSION) shell(); }
}
function cloudInit() { CLOUD.onUser(u => { cloudUser = u; store = u ? 'cloud' : 'local'; if (u) pull(true); else if (S && view === 'admin') shell(); }); }
if (window.CLOUD) cloudInit(); else window.addEventListener('cloudready', cloudInit, { once: true });
const AUTHERR = { 'auth/wrong-password': '비밀번호가 맞지 않아요.', 'auth/invalid-email': '이메일 형식이 맞지 않아요.', 'auth/weak-password': '비밀번호는 6자 이상이어야 해요.', 'auth/operation-not-allowed': 'Firebase에서 이메일/비밀번호 로그인이 아직 켜져 있지 않아요.', 'auth/network-request-failed': '인터넷 연결을 확인해 주세요.', 'auth/too-many-requests': '시도가 너무 많아요. 잠시 뒤 다시 해 주세요.' };
const authErr = e => AUTHERR[e?.code] || '로그인하지 못했어요 (' + (e?.code || e?.message || '') + ')';
const noCloud = () => { toast('로그인 기능을 불러오지 못했어요. 인터넷 연결을 확인해 주세요.'); return true; };
const loginForm = () => `<label>이메일<input type="email" id="ce-mail" autocomplete="username" placeholder="가족 동기화용 이메일"></label><label>비밀번호 (6자 이상)<input type="password" id="ce-pw" autocomplete="current-password"></label><p id="ce-err" class="small" style="color:var(--tom)"></p><div class="row"><button class="btn" data-act="cloudmail">로그인</button></div><p class="small mute">처음 넣는 이메일이면 그 비밀번호로 계정이 새로 만들어져요. 모든 기기에서 같은 이메일과 비밀번호를 넣으면 기록이 맞춰져요.</p>`;
async function cloudMail() {
  if (!window.CLOUD) return noCloud();
  const m = $('#ce-mail')?.value.trim(), pw = $('#ce-pw')?.value || '', er = $('#ce-err');
  if (!m || pw.length < 6) { if (er) er.textContent = '이메일과 6자 이상 비밀번호를 넣어 주세요.'; return; }
  try { const r = await CLOUD.signInEmail(m, pw); document.querySelector('.sheet')?.remove(); toast(r.created ? '동기화 계정을 만들었어요' : '로그인했어요. 기록을 맞추는 중이에요'); }
  catch (e) { if (er) er.textContent = authErr(e); else toast(authErr(e)); }
}
document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); else pull(); });
window.addEventListener('online', () => { flush(); pull(); });
function boot() { start(lsGet()); }
function start(data, pushLocal) {
  if (data && data.v && data.resetTok !== RESET) { S = wipe(data); pushLocal = true; }
  else S = data && data.v ? Object.assign(fresh(), data) : Object.assign(fresh(), { resetTok: RESET });
  for (const s of SK) sk(s.id);
  PizzaGame.normalize();
  if (S.setup && S.pinTok !== PINRESET) { S.admin = '1111'; S.pinTok = PINRESET; pushLocal = true; } // one-time admin PIN reset (Jay, 2026-12-25); records untouched
  if (S.shop.own?.length) { const OLDITEMS = { plant: 20, lights: 30, menu: 25, bench: 35, jukebox: 50, mixer: 40, register: 40, bigoven: 60, party: 50 }, r = S.shop.own.reduce((t, id) => t + (OLDITEMS[id] || 0), 0); if (r) { S.coins += r; S.coinLog.unshift({ d: dk(), n: r, why: '가게 새 단장: 예전 장식 코인 돌려받기' }); } S.shop.own = []; pushLocal = true; }
  const today = dk(); for (const k of Object.keys(S.days)) if (k < today && S.days[k].tasks?.length) { S.days[k].tasks = []; }
  if (pushLocal) save();
  window.claude?.hot?.snapshot?.(() => S);
  route();
}

/* ---------------- backup ---------------- */
const backupCode = () => btoa(unescape(encodeURIComponent(JSON.stringify(S))));
const readCode = t => { const o = JSON.parse(decodeURIComponent(escape(atob(String(t).replace(/\s+/g, ''))))); if (!o || !o.v) throw 0; if (o.app) throw 'other'; return o; };
function copyBackup() {
  const code = backupCode(), done = () => { S.lastBk = dk(); save(); toast('복사했어요. 보호자에게 메신저로 보내 주세요'); if (view === 'home' && !SESSION) shell(); };
  const fallback = () => sheet(`<div class="stack"><h2>백업 코드</h2><p class="small">아래 코드를 길게 눌러 전체 선택한 뒤 복사해서 보호자에게 보내 주세요.</p><textarea rows="6" readonly style="font-size:12px">${esc(code)}</textarea><button class="btn" data-close>닫기</button></div>`, d => { const t = d.querySelector('textarea'); t.focus(); t.select(); S.lastBk = dk(); save(); });
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(code).then(done, fallback); else fallback();
}
function mergeState(a, b) { // a = current, b = incoming; newer one leads, nothing from either is lost
  const act = o => Object.values(o.skills || {}).reduce((t, s) => t + (s.n || 0), 0); // more practice leads, then newer
  const [nw, old] = (act(b) > act(a) || (act(b) === act(a) && (b.upd || 0) >= (a.upd || 0))) ? [b, a] : [a, b];
  const m = JSON.parse(JSON.stringify(Object.assign(fresh(), nw)));
  for (const [k, d] of Object.entries(old.days || {})) { const x = m.days[k]; if (!x || (d.n || 0) + (d.sec || 0) > (x.n || 0) + (x.sec || 0)) m.days[k] = d; }
  for (const [id, s] of Object.entries(old.skills || {})) { const x = m.skills[id]; if (!x || (s.n || 0) > (x.n || 0)) m.skills[id] = s; }
  const grad = new Set([...(a.gradIds || []), ...(b.gradIds || [])]); m.gradIds = [...grad];
  const rv = new Map(); [...(old.reviews || []), ...(nw.reviews || [])].forEach(r => rv.set(r.id, r)); m.reviews = [...rv.values()].filter(r => !grad.has(r.id));
  m.words = [...new Set([...(a.words || []), ...(b.words || [])])];
  const vc = new Map(); [...(old.voice || []), ...(nw.voice || [])].forEach(x => vc.set(x.id, x)); m.voice = [...vc.values()].sort((x, y) => x.id < y.id ? 1 : -1).slice(0, 120);
  const nt = new Map(); [...(old.notes || []), ...(nw.notes || [])].forEach(x => nt.set(x.id, x)); m.notes = [...nt.values()].sort((x, y) => x.id < y.id ? 1 : -1).slice(0, 300); m.seen = Object.assign({}, old.seen, nw.seen);
  m.biz = PizzaGame.mergeBiz(old.biz, nw.biz, m.biz);
  // coins: keep the leader's balance and add ledger entries only the other device has (earned or spent there)
  const lk = e => e.id || `${e.d}|${e.n}|${e.why}`, L = nw.coinLog || [], O = old.coinLog || [], have = new Map(), cnt = new Map(), add = [];
  L.forEach(e => have.set(lk(e), (have.get(lk(e)) || 0) + 1));
  const minD = L.length >= 200 ? L[L.length - 1].d : '';
  for (const e of O) { const k = lk(e), c = (cnt.get(k) || 0) + 1; cnt.set(k, c); if (c > (have.get(k) || 0) && (!minD || e.d > minD)) add.push(e); }
  m.coins = Math.max(0, (nw.coins || 0) + add.reduce((t, e) => t + (e.n || 0), 0));
  m.coinLog = [...L, ...add].sort((x, y) => x.d < y.d ? 1 : x.d > y.d ? -1 : 0).slice(0, 200);
  const sa = a.streak || {}, sb = b.streak || {}, sl = (sa.last || '') > (sb.last || '') || ((sa.last || '') === (sb.last || '') && (sa.n || 0) >= (sb.n || 0)) ? sa : sb;
  m.streak = Object.assign({}, sl, { best: Math.max(sa.best || 0, sb.best || 0, sl.n || 0) });
  m.shop = JSON.parse(JSON.stringify(((b.upd || 0) > (a.upd || 0) ? b : a).shop || m.shop)); // decor: the device changed most recently
  KEEP.forEach(k => { if (a[k] !== undefined && a.setup) m[k] = a[k]; }); m.resetTok = RESET; m.upd = Date.now();
  return m;
}

/* ---------------- mastery, coins, streak ---------------- */
function addCoins(n, why) { S.coins += n; S.coinLog.unshift({ id: 'c' + Date.now().toString(36) + rnd(1296).toString(36), d: dk(), n, why }); S.coinLog = S.coinLog.slice(0, 200); toast(`+${n} 코인 · ${why}`); }
function updateSkill(id, res, ctx) {
  const s = sk(id), before = s.lv; s.n++; s.last = dk();
  if (res.ok) s.c++;
  const clean = res.ok && res.clean && res.conf !== 'guess';
  if (clean) {
    s.st++; s.cw = 0; s.cs++;
    if (s.cs >= 3 && s.d < 4) { s.d++; s.cs = 0; }
    if (['mix', 'warm', 'chal', 'rv', 'game'].includes(ctx)) s.mix++;
    if (s.lv < 2 && s.st >= 3) s.lv = 2; else if (s.lv === 2 && s.st >= 5) s.lv = 3; else if (s.lv === 3 && s.mix >= 2) s.lv = 4;
    if (s.lv === 0) s.lv = 1;
  } else if (!res.ok) {
    s.st = 0; s.cs = 0; s.cw++; s.mix = 0;
    if (s.cw >= 2 && s.d > 1) { s.d--; s.cw = 0; }
    if (s.lv >= 3) s.lv--; if (s.lv === 0) s.lv = 1;
  } else { if (s.lv === 0) s.lv = 1; }
  if (s.lv > before) { addCoins(10, `${SKM[id].name} ${LV[s.lv]}`); }
}
function weekFocus() {
  // weak = tried 4+ times with under 70% correct: these go to the front even mid-week and even at a high level
  const weak = SK.filter(s => sk(s.id).n >= 4 && sk(s.id).c / sk(s.id).n < 0.7).sort((a, b) => sk(a.id).c / sk(a.id).n - sk(b.id).c / sk(b.id).n).map(s => s.id);
  const wk = weekKey(); let f = S.week.focus.filter(id => sk(id).lv < 3 || weak.includes(id));
  const add = weak.filter(id => !f.includes(id)).slice(0, 3);
  if (add.length) { f = [...add, ...f.filter(id => weak.includes(id)), ...f.filter(id => !weak.includes(id))].filter((id, i, a) => a.indexOf(id) === i).slice(0, 3); S.week = { k: wk, focus: f }; save(); }
  if (S.week.k !== wk || f.length < 3) {
    const score = s => s.pri * 2 + (3 - sk(s.id).lv);
    const cand = SK.filter(s => sk(s.id).lv < 3 && !f.includes(s.id)).sort((a, b) => score(b) - score(a));
    for (const c of cand) { if (f.length >= 3) break; if (!f.some(id => SKM[id].area === c.area)) f.push(c.id); }
    for (const c of cand) { if (f.length >= 3) break; if (!f.includes(c.id)) f.push(c.id); }
    S.week = { k: wk, focus: f };
  }
  return S.week.focus;
}
function streakOnComplete() {
  const t = dk(), st = S.streak; if (st.last === t) return;
  let k = st.last ? addDays(st.last, 1) : t, missed = 0;
  if (st.last) while (k < t) { if (isWeekday(k)) missed++; k = addDays(k, 1); }
  if (!st.last) st.n = 1; else if (missed === 0) st.n++; else if (missed <= st.fr) { st.fr -= missed; st.n++; toast(`프리즈 ${missed}개로 연속 기록을 지켰어요`); } else st.n = 1;
  st.last = t; st.best = Math.max(st.best, st.n);
  if (st.n % 7 === 0 && st.fr < 2) { st.fr++; toast('연속 7일! 프리즈 1개를 받았어요'); }
  if ([7, 30, 100].includes(st.n)) addCoins(st.n === 7 ? 20 : 50, `연속 ${st.n}일`);
}
function streakView() {
  const st = S.streak, t = dk(); if (!st.last) return 0;
  let k = addDays(st.last, 1), missed = 0; while (k < t) { if (isWeekday(k)) missed++; k = addDays(k, 1); }
  return missed <= st.fr ? st.n : 0;
}

/* ---------------- daily plan ---------------- */
const dueReviews = () => S.reviews.filter(r => r.due <= dk());
function buildTasks(mode, extOnly) {
  const focus = weekFocus(), t = [];
  const known = SK.filter(s => sk(s.id).lv >= 2 && s.id !== 'a_wp' && !focus.includes(s.id)).map(s => s.id);
  const P = (id, ctx, dd) => ({ t: 'p', sk: id, ctx, seed: seed(), d: Math.max(1, Math.min(4, dd ?? sk(id).d)) });
  if (!extOnly) {
    const per = {}, due = dueReviews().sort((a, b) => a.due < b.due ? -1 : a.due > b.due ? 1 : 0).filter(r => (per[r.sk] = (per[r.sk] || 0) + 1) <= 2).slice(0, 6); // up to 6 a day, at most 2 per skill
    due.forEach(r => t.push({ t: 'rv', rid: r.id }));
    while (t.length < 3 && known.length) t.push(P(pick(known), 'warm'));
    const unseen = focus.map(id => SKM[id].card).find(c => c && !S.seen[c]); if (unseen) t.push({ t: 'card', id: unseen });
    if ([1, 3, 5].includes(pk(dk()).getDay())) t.push({ t: 'sprint', seed: seed() });
    let th = 0; for (let i = 0; i < 6; i++) { const id = focus[i % focus.length]; if (id === 'a_wp') t.push({ t: 'wp', seed: seed() }); else if (th < 2 && TH[id] && tlOf(id).tl < 3) { t.push(P(id, 'think')); th++; } else t.push(P(id, 'focus')); }
    const ex = errxTask([...focus, ...known]);
    for (let i = 0; i < (ex ? 1 : 2) && known.length; i++) t.push(P(pick(known), 'mix'));
    if (ex) t.push(ex);
    t.push({ t: 'wp', seed: seed() }, { t: 'wp', seed: seed() });
    const strong = SK.filter(s => sk(s.id).lv >= 2 && s.id !== 'a_wp').map(s => s.id); if (strong.length) { const id = pick(strong); t.push(P(id, 'chal', sk(id).d + 1)); }
  }
  if (mode === 'ext' || extOnly) {
    let th2 = 0; for (let i = 0; i < 4; i++) { const id = focus[i % focus.length]; if (id === 'a_wp') t.push({ t: 'wp', seed: seed() }); else if (!th2 && TH[id] && tlOf(id).tl < 3) { t.push(P(id, 'think')); th2++; } else t.push(P(id, 'focus')); }
    for (let i = 0; i < 2 && known.length; i++) t.push(P(pick(known), 'mix'));
    t.push({ t: 'wp', seed: seed() });
    const strong = SK.filter(s => sk(s.id).lv >= 3 && s.id !== 'a_wp').map(s => s.id); if (strong.length) { const id = pick(strong); t.push(P(id, 'chal', sk(id).d + 1)); }
  }
  return t;
}
const taskLabel = t => t.t === 'sprint' ? '전략 고르기 5문제' : t.t === 'errx' ? '틀린 풀이 찾기: ' + SKM[t.sk].name : t.t === 'card' ? '개념 카드: ' + CARDS[t.id].title : t.t === 'wp' ? '문장제 → 식 세우기' : t.t === 'rv' ? '오답 복습: ' + (SKM[(S.reviews.find(r => r.id === t.rid) || {}).sk]?.name || '') : `${CTX[t.ctx]}: ${SKM[t.sk].name}`;

/* ---------------- routing ---------------- */
let view = 'home', SESSION = null;
function route() {
  PizzaGame.stop();
  if (!S.setup) return renderSetup();
  if (!unlocked) return renderLock();
  if (!S.onboard) return renderOnboard();
  const h = location.hash.slice(1); if (['home', 'map', 'review', 'shop', 'words', 'admin'].includes(h) && !SESSION) view = h;
  shell();
}
window.addEventListener('hashchange', () => { if (S && unlocked && S.onboard) { SESSION = null; route(); } });
const ICONS = {
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" fill="none" stroke="currentColor" stroke-width="2"/>',
  map: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z M9 4v14 M15 6v14" fill="none" stroke="currentColor" stroke-width="2"/>',
  review: '<path d="M4 4h12l4 4v12H4z M8 12h8 M8 16h5" fill="none" stroke="currentColor" stroke-width="2"/>',
  shop: '<path d="M4 10h16v10H4z M3 10l2-6h14l2 6 M10 20v-5h4v5" fill="none" stroke="currentColor" stroke-width="2"/>',
  words: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z M5 17a3 3 0 0 1 3-3h11" fill="none" stroke="currentColor" stroke-width="2"/>'
};
const fsOK = () => !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
const fsOn = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
const fsBtn = (cls = 'btn alt') => fsOK() ? `<button class="${cls}" data-act="fs" aria-label="전체 화면">${fsOn() ? '전체 화면 끝' : '전체 화면'}</button>` : '';
function toggleFs() {
  const el = document.documentElement;
  try { const r = fsOn() ? (document.exitFullscreen || document.webkitExitFullscreen).call(document) : (el.requestFullscreen || el.webkitRequestFullscreen).call(el); r?.catch?.(() => toast('이 화면에서는 전체 화면을 쓸 수 없어요')); } catch { toast('이 화면에서는 전체 화면을 쓸 수 없어요'); }
}
['fullscreenchange', 'webkitfullscreenchange'].forEach(ev => document.addEventListener(ev, () => document.querySelectorAll('[data-act=fs]').forEach(b => b.textContent = fsOn() ? '전체 화면 끝' : '전체 화면')));
function shell() {
  PizzaGame.stop();
  document.body.classList.toggle('focus', !!SESSION);
  const tabs = [['home', '오늘'], ['map', '지도'], ['review', '오답노트'], ['shop', '피자 가게'], ['words', '용어']];
  $('#app').innerHTML = `<header class="top"><span class="dsp">${esc(S.shop.name || '피자 수학 교실')}</span><span class="pill" title="연속 학습일">${flame()} ${streakView()}일</span><span class="pill">${coinSvg()} <b id="coins">${S.coins}</b></span>${fsBtn('ic')}<button class="ic" data-act="admin" aria-label="관리자 모드">${lockSvg()}</button></header><div class="awn"></div>${PREVIEW ? '<div class="warn" style="border-radius:0;display:flex;gap:10px;align-items:center;justify-content:space-between;padding:8px max(16px,3vw)"><b>보호자 체험 모드: 저장되지 않아요</b><button class="btn alt" data-act="endpreview" style="min-height:40px">체험 끝내기</button></div>' : ''}<main id="main"></main>
  <nav class="tabs">${tabs.map(([k, l]) => `<button data-go="${k}" class="${view === k && !SESSION ? 'on' : ''}"><svg viewBox="0 0 24 24">${ICONS[k]}</svg>${l}</button>`).join('')}</nav>`;
  if (SESSION) return renderSession();
  ({ home: renderHome, map: renderMap, review: renderReview, shop: () => PizzaGame.render($('#main')), words: renderWords, admin: renderAdmin })[view]();
}
const flame = () => '<svg width="18" height="18" viewBox="0 0 24 24"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4-1-6 1-9z" fill="#ffc53d"/></svg>';
const coinSvg = () => '<svg width="18" height="18" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#ffc53d" stroke="#b7860b" stroke-width="2"/><path d="M12 7v10M9.5 9.5h4a1.5 1.5 0 0 1 0 3h-3a1.5 1.5 0 0 0 0 3h4" stroke="#7a5600" stroke-width="1.6" fill="none"/></svg>';
const lockSvg = () => '<svg width="20" height="20" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2" fill="none" stroke="#fff" stroke-width="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="#fff" stroke-width="2"/></svg>';
function go(v) { SESSION = null; const moved = view !== v; view = v; if (location.hash !== '#' + v) location.hash = v; else shell(); if (moved) window.scrollTo(0, 0); }
let toastT; function toast(msg) { let t = $('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.style.cssText = 'position:fixed;left:50%;bottom:84px;transform:translateX(-50%);background:#22160f;color:#fff;padding:10px 16px;border-radius:14px;z-index:30;font-weight:700;max-width:90vw;text-align:center'; document.body.appendChild(t); } t.textContent = msg; t.style.display = 'block'; clearTimeout(toastT); toastT = setTimeout(() => t.style.display = 'none', 2600); }
function sheet(html, bind) { const d = document.createElement('div'); d.className = 'sheet'; d.innerHTML = `<div class="card pop">${html}</div>`; d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.remove(); }); document.body.appendChild(d); bind?.(d); return d; }
function updCoins() { const c = $('#coins'); if (c) c.textContent = S.coins; }

/* ---------------- setup, lock, onboarding ---------------- */
function renderSetup() {
  $('#app').innerHTML = `<div class="top"><span class="dsp">처음 설정 (보호자)</span></div><div class="awn"></div><main><div class="card stack" style="max-width:560px;margin:auto">
  <h2>앱을 시작하기 전에</h2><p class="mute">보호자가 한 번만 설정해요. 나중에 관리자 모드에서 바꿀 수 있어요.</p>
  <label>학습자 이름<input type="text" id="s-name" maxlength="20" autocomplete="off"></label>
  <label>학습자 암호 (숫자 4자리, 앱을 열 때 입력)<input type="password" id="s-pw" inputmode="numeric" maxlength="4" autocomplete="off"></label>
  <label>관리자 PIN (숫자 4자리, 리포트와 설정용)<input type="password" id="s-ad" inputmode="numeric" maxlength="4" autocomplete="off"></label>
  <label>학습 후 게임 시간 (분)<select id="s-gm">${[5, 6, 7, 8, 9, 10].map(m => `<option ${m === 10 ? 'selected' : ''}>${m}</option>`).join('')}</select></label>
  <p class="warn">시작 수준은 2026년 12월 8일 진단 평가(52/80점) 결과로 정해져 있어요. 원의 넓이, 부피·들이, 한쪽만 변하는 비, 직사각형 세기, 숫자 세기, 시계 문제부터 집중해요.</p>
  <p id="s-err" class="small" style="color:var(--tom)"></p><button class="btn" id="s-go">저장하고 시작</button></div>
  <div class="card stack" style="max-width:560px;margin:16px auto 0"><h3>예전 앱의 기록이 있나요?</h3><p class="small mute">예전 앱에서 "오늘 기록 보내기"나 관리자 &gt; 백업 코드 복사로 받은 코드를 붙여 넣거나, 백업 파일을 고르세요. 이름, 암호, PIN, 학습 기록, 코인, 피자 가게가 모두 그대로 옮겨져요.</p>
  <textarea id="s-bk" rows="3" placeholder="백업 코드를 붙여 넣기" style="font-size:12px"></textarea><div class="row"><button class="btn g" id="s-restore">기록 가져오기</button><button class="btn alt" data-act="cloudsheet">동기화 계정으로 불러오기</button><label class="btn alt" style="display:inline-block">백업 파일 고르기<input type="file" id="s-file" accept=".json,.txt,application/json,text/plain" hidden></label></div><p id="s-bkerr" class="small" style="color:var(--tom)"></p></div></main>`;
  const restore = t => { try { const o = readCode(t); if (!o.setup) throw 0; S = Object.assign(fresh(), o, { resetTok: RESET }); for (const x of SK) sk(x.id); PizzaGame.normalize(); save(); toast('기록을 가져왔어요'); route(); } catch (er) { $('#s-bkerr').textContent = er === 'other' ? '주니어 앱의 백업 코드예요. 주니어 앱에 넣어 주세요.' : '코드가 올바르지 않아요. 전체를 빠짐없이 복사했는지 확인해 주세요.'; } };
  $('#s-restore').onclick = () => restore($('#s-bk').value);
  $('#s-file').onchange = e => { const f = e.target.files[0]; if (f) f.text().then(restore); };
  $('#s-go').onclick = () => {
    const name = $('#s-name').value.trim(), pw = $('#s-pw').value, ad = $('#s-ad').value;
    if (!name || !/^\d{4}$/.test(pw) || !/^\d{4}$/.test(ad)) { $('#s-err').textContent = '이름을 쓰고, 암호와 PIN은 숫자 4자리로 넣어 주세요.'; return; }
    Object.assign(S, { learner: name, pw, admin: ad, gameMin: +$('#s-gm').value, setup: true, pinTok: PINRESET }); unlocked = true; save(); route();
  };
}
function keypad(title, sub, onDone) {
  let v = '';
  $('#app').innerHTML = `<div class="lock"><div class="box"><h1>${title}</h1><p>${sub}</p><div class="dots">${'<i></i>'.repeat(4)}</div><p id="k-msg" style="min-height:1.5em"></p><div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map(k => k === '' ? '<span></span>' : `<button class="key" data-k="${k}">${k}</button>`).join('')}</div></div></div>`;
  const draw = () => document.querySelectorAll('.dots i').forEach((d, i) => d.classList.toggle('f', i < v.length));
  $('.keys').onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k; if (k === '⌫') v = v.slice(0, -1); else if (v.length < 4) v += k; draw(); if (v.length === 4) { const ok = onDone(v); if (!ok) { $('#k-msg').textContent = '다시 넣어 볼까요?'; v = ''; setTimeout(draw, 250); } } };
}
function renderLock() { keypad(`${esc(S.learner)}의 피자 수학`, '암호 4자리를 눌러요', v => { if (v === S.pw || v === S.admin) { unlocked = true; route(); return true; } return false; }); }
function renderOnboard() {
  const sh = S.shop;
  $('#app').innerHTML = `<div class="top"><span class="dsp">내 피자 가게 만들기</span></div><div class="awn"></div><main><div class="grid2"><div>${PizzaGame.scene(true)}</div><div class="card stack">
  <h2>${esc(S.learner)}, 어서 와요!</h2><p>작은 노점에서 시작해 세계 피자 체인까지 키워요. 공부를 마치면 가게가 영업해요. 가게 이름과 모습을 골라요. 나중에 바꿀 수 있어요.</p>
  <label>가게 이름<input type="text" id="o-name" maxlength="18" value="${esc(sh.name)}" placeholder="예: Pi Pizza"></label>
  <div><b>가게 색</b><div class="row" style="margin-top:6px">${THEMES.map((t, i) => `<button class="chip ${sh.theme === i ? 'on' : ''}" data-th="${i}"><span style="display:inline-block;width:14px;height:14px;border-radius:4px;background:${t.awn};vertical-align:-2px"></span> ${t.n}</button>`).join('')}</div></div>
  <div><b>요리사</b><div class="row" style="margin-top:6px">${CHEFS.map((c, i) => `<button class="chip ${sh.chef === i ? 'on' : ''}" data-ch="${i}">${c.n}</button>`).join('')}</div></div>
  <button class="btn" id="o-go">가게 열 준비 완료</button></div></div></main>`;
  const upd = () => { sh.name = $('#o-name').value.trim(); const sc = document.querySelector('.scene'); sc.outerHTML = PizzaGame.scene(true); };
  $('#o-name').oninput = () => { sh.name = $('#o-name').value.trim(); const t = document.querySelector('#pz-sign'); if (t) t.textContent = sh.name || '내 피자 가게'; };
  document.querySelectorAll('[data-th]').forEach(b => b.onclick = () => { sh.theme = +b.dataset.th; document.querySelectorAll('[data-th]').forEach(x => x.classList.toggle('on', x === b)); upd(); });
  document.querySelectorAll('[data-ch]').forEach(b => b.onclick = () => { sh.chef = +b.dataset.ch; document.querySelectorAll('[data-ch]').forEach(x => x.classList.toggle('on', x === b)); upd(); });
  $('#o-go').onclick = () => { sh.name = $('#o-name').value.trim() || `${S.learner}'s Pizza`; S.onboard = true; save(); view = 'home'; route(); };
}

/* ---------------- home ---------------- */
function renderHome() {
  const D = day(), focus = weekFocus(), due = dueReviews().length;
  let plan;
  if (!D.mode) plan = `<h2>오늘은 얼마나 할까요?</h2><p class="mute">평일 30~50분. 스스로 골라요.</p><div class="row"><button class="btn" data-mode="basic">기본 약 30분</button><button class="btn y" data-mode="ext">확장 약 50분 (+20 코인)</button></div>`;
  else {
    const n = D.tasks.length, k = Math.min(D.i, n);
    plan = `<div class="row" style="justify-content:space-between"><h2>오늘의 주문서</h2><span class="badge">${D.mode === 'ext' || D.ext ? '확장' : '기본'} · ${k}/${n}</span></div><div class="bar" style="margin:10px 0"><i style="width:${n ? k / n * 100 : 0}%"></i></div>
    <div>${D.tasks.map((t, i) => `<div class="task ${i < D.i ? 'done' : ''}"><i class="dot"></i><span>${esc(taskLabel(t))}</span></div>`).join('')}</div>
    <div class="row" style="margin-top:12px">${D.i < n ? `<button class="btn" data-act="startplan">${D.i ? '이어서 하기' : '시작하기'}</button>` : `<span class="dsp" style="font-size:22px;color:var(--bas)">오늘 학습 완료!</span><button class="btn y" data-go="shop">피자 가게 열기</button>${D.mode === 'basic' && !D.ext ? '<button class="btn alt" data-act="more">더 하기 (+20 코인)</button>' : ''}${store === 'local' ? `<button class="btn g" data-act="bksend">${S.lastBk === dk() ? '기록 다시 보내기' : '오늘 기록 보내기'}</button>` : ''}`}</div>`;
  }
  $('#main').innerHTML = `<div class="grid2"><div class="card">${plan}</div><div class="stack">
  <div class="card"><h3>이번 주 집중 단원</h3><div class="stack" style="margin-top:10px">${focus.map(id => `<div><div class="row" style="justify-content:space-between"><span>${esc(SKM[id].name)}</span><span class="badge lv${sk(id).lv}">${LV[sk(id).lv]}</span></div><div class="bar" style="margin-top:4px"><i style="width:${sk(id).lv * 25}%"></i></div></div>`).join('')}</div></div>
  <div class="card"><div class="row" style="justify-content:space-between"><h3>오답노트</h3><span class="badge">${due}개 복습할 차례</span></div><p class="small mute">틀린 문제는 1·3·7·21일 뒤에 다시 나와요. 두 번 연속 맞히면 졸업이에요.</p></div>
  ${store === 'local' ? `<p class="warn">기록은 이 기기에만 저장돼요. 하루 학습을 마치면 "오늘 기록 보내기"로 백업 코드를 보호자에게 보내 주세요.${S.lastBk ? ` 마지막으로 보낸 날: ${S.lastBk.slice(5).replace('-', '/')}` : ''}</p>` : ''}
  </div></div>`;
}

/* ---------------- sessions ---------------- */
function startPlan() { const D = day(); SESSION = { kind: 'plan', list: D.tasks, get i() { return D.i; }, set i(v) { D.i = v; } }; shell(); }
function startFree(list, kind) { const o = { kind, list, i: 0 }; SESSION = o; shell(); }
function nextTask() {
  SESSION.i++; save();
  if (SESSION.i >= SESSION.list.length) {
    const kind = SESSION.kind; SESSION = null;
    if (kind === 'plan') { const D = day(); if (!D.done) { D.done = true; addCoins(30, '오늘 학습 완료'); PizzaGame.studyDone(); streakOnComplete(); } if (D.mode === 'ext' || D.ext) { if (!D.extPaid) { D.extPaid = true; addCoins(20, '확장 학습 완료'); } } save(); celebrate(); return; }
    toast('끝! 수고했어요'); go(kind === 'review' ? 'review' : 'map'); return;
  }
  shell();
}
function celebrate() { shell(); sheet(`<div class="stack" style="text-align:center"><h2>오늘 학습 완료!</h2><p>피자 가게 영업 수익이 들어왔어요. ${S.gameMin}분 동안 가게를 키워요.</p>${store === 'local' ? '<p class="warn">오늘 기록을 보호자에게 보내 주세요. 버튼을 누르면 백업 코드가 복사돼요.</p><button class="btn g" data-act="bksend">오늘 기록 보내기 (백업 코드 복사)</button>' : ''}<div class="row" style="justify-content:center"><button class="btn y" data-close data-go="shop">가게로 가기</button><button class="btn alt" data-close>나중에</button></div></div>`); }
let tStamp = 0; function tickTime() { const now = Date.now(); if (tStamp) { const dt = Math.min(180, (now - tStamp) / 1000); day().sec += dt; } tStamp = now; }
function renderSession() {
  const t = SESSION.list[SESSION.i]; tickTime();
  const prog = `<div class="prog">${SESSION.list.map((_, i) => `<i class="${i < SESSION.i ? 'd' : i === SESSION.i ? 'c' : ''}"></i>`).join('')}</div>`;
  const head = `<div class="row" style="justify-content:space-between;margin-bottom:8px"><button class="btn alt" data-act="quit">그만하기</button><span class="row" style="gap:12px">${fsBtn()}<span class="mute small">${SESSION.i + 1} / ${SESSION.list.length}</span></span></div>${prog}`;
  if (t.t === 'card') return renderCard(t, head);
  if (t.t === 'wp') return renderWP(t, head);
  if (t.t === 'sprint') return renderSprint(t, head);
  if (t.t === 'errx') return renderErrx(t, head);
  if (t.ctx === 'think' && TH[t.sk]) return TP && TP.t === t && TP.planned ? renderProblem(t, head, TP) : renderThink(t, head);
  return renderProblem(t, head);
}

/* ---------------- problem view ---------------- */
let P = null;
const parseNum = s => { s = String(s).trim().replace(/,/g, '').replace(/[$°%]|cm²|cm³|cm|m²|km\/h|km|L|h/gi, '').trim(); if (!s) return NaN; let m = s.match(/^(-?\d+)\s+(\d+)\/(\d+)$/); if (m) return (+m[1]) + Math.sign(+m[1] || 1) * (+m[2] / +m[3]); m = s.match(/^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/); if (m) return +m[1] / +m[2]; return /^-?\d*\.?\d+$/.test(s) ? +s : NaN; };
const same = (x, a) => Math.abs(x - a) <= (Number.isInteger(a) ? 1e-9 : 0.011);
const mark = s => String(s).replace(/\[\[([^\]]+)\]\]/g, (_, w) => `<button class="term" data-term="${esc(w)}">${esc(w)}</button>`);
function makeProblem(t) {
  if (t.t === 'rv') { const r = S.reviews.find(x => x.id === t.rid); if (!r) return null; t.sk = r.sk; t.d = r.d; t.seed = r.seen ? (t.seed2 || (t.seed2 = seed())) : r.seed; t.ctx = 'rv'; }
  const p = G[t.sk](R(rng(t.seed)), t.d); p.slips = (p.slips || []).filter(s => s.v >= 0 && !same(s.v, p.ans)); return p;
}
function renderProblem(t, head, th) {
  const prob = makeProblem(t); if (!prob) return nextTask();
  const s = sk(t.sk), lvl = s.lv, showSteps = lvl <= 1 || t.ctx === 'twin' || (th && th.tl === 0);
  P = { t, prob, think: th || null, ask: !!th, hint: 0, tries: 0, done: false, ck: ckOpts(t, prob), ckBad: 0, needChecks: lvl <= 2, askOpts: shuffle(prob.ask.map((a, i) => ({ a, i }))) }; P.checks = P.ck.map(() => false);
  $('#main').innerHTML = `${head}<div class="grid2"><div class="ticket stack">${th ? `<div id="tbar">${thinkBar('solve')}</div>` : ''}
  <div class="row" style="justify-content:space-between"><span class="badge">${CTX[t.ctx] || ''}</span><span class="small mute">${esc(SKM[t.sk].name)} · L${t.d} · ${LV[lvl]}</span></div>
  <div class="ptext">${mark(prob.text)} <span class="q" id="q">${mark(prob.q)}</span></div>${prob.fig || ''}
  ${th ? planBox(th, prob) : ''}<div id="askbox"${th ? ' style="display:none"' : ''}><b>1. 이 문제가 묻는 것은?</b><div class="row" style="margin-top:6px">${P.askOpts.map((o, j) => `<button class="chip" data-ask="${j}">${esc(o.a)}</button>`).join('')}</div></div>
  <div id="solvebox" style="${th ? '' : 'display:none'}" class="stack">
   <details class="steps" ${showSteps ? 'open' : ''}><summary><b>${th ? '단계로 나눠 풀기 (내 계획 순서)' : '2. 단계로 나눠 풀기'}</b> <span class="small mute">${showSteps ? '' : '(필요하면 열어요)'}</span></summary>${prob.steps.map((st, i) => `<div class="st" data-st="${i}"><span>${esc(st.t)}</span><input type="text" inputmode="decimal" aria-label="${esc(st.t)}"><button class="btn alt" data-chk="${i}" style="min-height:44px;padding:0">확인</button></div>`).join('')}</details>
   <div><b>${th ? '답' : '3. 답'}</b><div class="ansrow" style="margin-top:6px"><input type="text" id="ans" inputmode="decimal" autocomplete="off" aria-label="답"><span class="unit">${esc(prob.unit)}</span></div></div>
   <div><b>${th ? '검산' : '4. 검산'}</b> <span class="small mute">${P.needChecks ? `이 문제에 맞는 확인 ${nReal()}가지를 직접 해 보고 골라요. 상관없는 문장도 섞여 있어요.` : '이 문제에 맞는 확인을 골라요. 상관없는 문장도 섞여 있어요.'}</span><div class="row" style="margin-top:6px">${P.ck.map((o, i) => `<button class="chip" data-ck="${i}">${esc(o.c)}</button>`).join('')}</div></div>
   <div><b>제출: 얼마나 확신해요?</b><div class="row" style="margin-top:6px"><button class="btn g" data-sub="sure">확실해요</button><button class="btn y" data-sub="half">반반</button><button class="btn alt" data-sub="guess">찍었어요</button></div></div>
  </div>
  <div id="fb"></div>
  <div class="row"><button class="btn alt" data-act="hint">힌트 <span id="hn">(0/4)</span></button></div>
  </div><div class="stack"><div class="pad" id="pad"><canvas></canvas><button class="btn alt clr" data-act="clr">지우기</button></div><p class="small mute">연습장: 펜이나 손가락으로 풀이를 써요.</p></div></div>`;
  padInit();
  if (P.needChecks) updSubmit();
}
// 검산 chips: the problem's own checks mixed with checks from problems in other areas, so tapping everything fails
const CKGEN = /정수인지|단위가|답이 (짝|홀)수|말이 되나요|이하인가요|보다 작나요|크기별로|괄호/; // checks that could fit any problem: never used as decoys
function ckOpts(t, prob) {
  const r = rng((t.seed || 1) * 7 + 13), area = SKM[t.sk].area, real = prob.checks.map(c => ({ c, real: true })), have = new Set(prob.checks), out = [];
  const others = SK.filter(x => x.area !== area && G[x.id]);
  for (let k = 0; k < 12 && out.length < Math.min(2, real.length); k++) {
    const o = others[Math.floor(r() * others.length)]; let q; try { q = G[o.id](R(rng((t.seed || 1) + k * 977)), 1 + (k % 3)); } catch { continue; }
    const c = q.checks?.[Math.floor(r() * q.checks.length)]; if (c && !have.has(c) && !CKGEN.test(c)) { have.add(c); out.push({ c, real: false }); }
  }
  return shuffle([...real, ...out]);
}
const nReal = () => P.ck.filter(o => o.real).length, nSel = () => P.checks.filter(Boolean).length;
function updSubmit() { const ok = !P.needChecks || nSel() === nReal(); document.querySelectorAll('[data-sub]').forEach(b => b.disabled = !ok || P.done); }
function fb(cls, html) { $('#fb').innerHTML = `<div class="fb ${cls} pop">${html}</div>`; }
function onAsk(j) {
  if (P.ask) return; const o = P.askOpts[j], b = document.querySelector(`[data-ask="${j}"]`);
  if (o.i === 0) { P.ask = true; b.classList.add('ok'); $('#solvebox').style.display = ''; setTimeout(() => $('#ans')?.focus({ preventScroll: true }), 50); }
  else { b.classList.add('no'); $('#q').classList.add('hl'); day().err.askMiss = (day().err.askMiss || 0) + 1; fb('hint', '질문 문장을 다시 읽어 봐요. 노란색으로 표시했어요.'); }
}
function onStep(i) {
  const row = document.querySelector(`[data-st="${i}"]`), v = parseNum(row.querySelector('input').value), a = P.prob.steps[i].a;
  row.classList.remove('ok', 'no'); if (isNaN(v)) return; row.classList.add(same(v, a) ? 'ok' : 'no');
  if (!same(v, a)) fb('hint', '이 단계를 다시 확인해 봐요. 힌트를 써도 좋아요.'); else $('#fb').innerHTML = '';
}
function onHint() {
  if (P.done) return; P.hint++; day().hints++; $('#hn').textContent = `(${Math.min(P.hint, 4)}/4)`;
  const h = P.prob.hints;
  if (P.hint === 1) { $('#q').classList.add('hl'); fb('hint', '<b>힌트 1 · 다시 읽기</b><br>노란 문장이 묻는 것이에요. 무엇을 구해야 하는지 소리 내어 말해 봐요.'); if (!P.ask) onAsk(P.askOpts.findIndex(o => o.i === 0)); }
  else if (P.hint === 2) fb('hint', `<b>힌트 2 · 전략</b><br>${mark(esc(h[0]))}`);
  else if (P.hint === 3) { fb('hint', `<b>힌트 3 · 첫 단계</b><br>${mark(esc(h[1] || ''))}<br>첫 단계 값: <b>${fmt(P.prob.steps[0].a)}</b>`); const d = document.querySelector('details.steps'); if (d) d.open = true; }
  else finish(false, 'hint');
}
function onSubmit(conf) {
  if (P.done || !P.ask) return; const v = parseNum($('#ans').value);
  if (isNaN(v)) { fb('hint', '숫자로 답을 넣어 주세요. 분수는 3/4, 대분수는 1 3/4 처럼 써요.'); return; }
  if (P.needChecks && nSel() !== nReal()) { fb('hint', `제출 전에 이 문제에 맞는 검산 ${nReal()}가지를 골라 주세요.`); return; }
  if (P.ck.some((o, i) => P.checks[i] && !o.real)) {
    P.ckBad++; const D = day(); D.ckBad = (D.ckBad || 0) + 1; save();
    P.checks = P.ck.map(() => false); document.querySelectorAll('[data-ck]').forEach(b => b.classList.remove('ok')); updSubmit();
    fb('hint', '이 문제와 상관없는 검산을 골랐어요. 문장을 하나씩 읽고, 내 풀이에서 정말 확인한 것만 다시 골라요.'); return;
  }
  P.conf = conf; tickTime();
  if (same(v, P.prob.ans)) return finish(true);
  P.tries++; P.last = v;
  const slip = P.prob.slips.find(s => same(v, s.v));
  if (P.tries === 1) { P.slip = slip; fb('no', `<b>아직이에요.</b> ${slip ? esc(slip.m) : '어디서 달라졌는지 단계별로 확인해 봐요.'}<br><span class="small">한 번 더 풀어 볼 수 있어요. 막히면 힌트를 눌러요.</span>`); const d = document.querySelector('details.steps'); if (d) d.open = true; return; }
  finish(false, slip ? slip.k : '');
}
function finish(ok, why) {
  P.done = true; updSubmit(); const t = P.t, D = day(), prob = P.prob;
  const res = { ok, clean: ok && P.hint === 0 && P.tries === 0, conf: P.conf };
  if (SESSION.kind === 'plan') { D.n++; if (ok) D.c++; }
  updateSkill(t.sk, res, t.ctx);
  if (t.ctx === 'twin' && ok && res.clean) addCoins(3, '쌍둥이 문제 성공');
  if (t.t === 'rv') reviewResult(t.rid, ok && P.hint < 3);
  const solHtml = `<p class="sol">${prob.sol.map(esc).join('\n')}</p>`;
  if (ok) {
    const praise = P.tries ? '다시 풀어서 맞혔어요. 어디서 달라졌는지 찾은 게 중요해요.' : P.hint ? '힌트를 쓰고 맞혔어요. 비슷한 문제를 혼자 풀면 실력이 돼요.' : P.conf === 'guess' ? '맞았어요! 찍어서 맞힌 문제는 나중에 다시 나와요.' : `정답! "${prob.ask[0]}"을 정확히 구했어요.`;
    fb('ok', `<b>${praise}</b>${solHtml}<div class="row" style="margin-top:10px"><button class="btn g" data-act="next">다음</button></div>`);
    if (P.conf === 'guess' && t.t !== 'rv') addReview(t, 'read');
    if (P.hint && t.ctx !== 'twin') queueTwin(t);
  } else {
    fb('no', `<b>정답은 ${prob.unit === '$' ? '$' + fmt(prob.ans) : fmt(prob.ans) + ' ' + esc(prob.unit)}</b>${solHtml}<p style="margin:10px 0 6px"><b>왜 틀렸을까요?</b> 골라요.</p><div class="row">${Object.entries(ERR).map(([k, l]) => `<button class="chip ${k === why ? 'on' : ''}" data-err="${k}">${l}</button>`).join('')}</div><div class="row" style="margin-top:10px"><button class="btn" data-act="next">다음 (쌍둥이 문제가 나와요)</button></div>`);
    P.err = why && ERR[why] ? why : ''; if (P.err) D.err[P.err] = (D.err[P.err] || 0) + 1;
    if (t.t !== 'rv') addReview(t, P.err); queueTwin(t);
  }
  P.okAns = ok;
  if (P.think) {
    const st = tlOf(t.sk); dth().tn++;
    if (res.clean && P.think.sOk) { if (++st.run >= 2) { st.tl = Math.min(3, st.tl + 1); st.run = 0; } } else { st.run = 0; if (!ok) st.tl = Math.max(0, st.tl - 1); }
    const nb = $('#fb [data-act=next]'); if (nb) { nb.dataset.act = 'look'; nb.textContent = '4. 돌아보기'; }
  }
  save(); updCoins();
}
function queueTwin(t) { if (SESSION.list[SESSION.i + 1]?.ctx === 'twin') return; SESSION.list.splice(SESSION.i + 1, 0, { t: 'p', sk: t.sk, ctx: 'twin', seed: seed(), d: t.d }); }
function addReview(t, err) { if (S.reviews.some(r => r.sk === t.sk && r.seed === t.seed)) return; S.reviews.push({ id: 'r' + Date.now().toString(36) + rnd(999), sk: t.sk, d: t.d, seed: t.seed, due: addDays(dk(), 1), box: 0, ok: 0, err: err || '', added: dk(), seen: false }); }
function reviewResult(id, ok) {
  const r = S.reviews.find(x => x.id === id); if (!r) return; r.seen = true;
  if (ok) { r.ok++; r.box = Math.min(3, r.box + 1); r.due = addDays(dk(), [1, 3, 7, 21][r.box]); if (r.ok >= 2) { S.reviews = S.reviews.filter(x => x !== r); S.grad = (S.grad || 0) + 1; (S.gradIds = S.gradIds || []).push(r.id); addCoins(8, '오답노트 졸업'); } }
  else { r.ok = 0; r.box = 0; r.due = addDays(dk(), 1); }
}
function recordErr(k) { if (!P || !P.done) return; const D = day(); if (P.err) D.err[P.err] = Math.max(0, (D.err[P.err] || 1) - 1); P.err = k; D.err[k] = (D.err[k] || 0) + 1; const r = S.reviews.find(x => x.sk === P.t.sk && x.seed === P.t.seed); if (r) r.err = k; document.querySelectorAll('[data-err]').forEach(b => b.classList.toggle('on', b.dataset.err === k)); save(); }

/* ---------------- thinking routine: understand → plan → solve → look back ---------------- */
// Strategy names follow the Singapore heuristics list (Polya-style process). [ko, en, what it means]
const STRAT = {
  model: ['막대 모델 그리기', 'Draw a model', '양을 막대로 그려서 부분과 전체, 크기 비교를 눈으로 봐요.'],
  diagram: ['그림·벤 다이어그램', 'Draw a diagram', '도형이나 겹치는 무리를 그림으로 정리해요.'],
  list: ['체계적으로 세기 (목록·표)', 'Make a systematic list', '빠짐없이, 겹치지 않게 순서대로 적으며 세요.'],
  pattern: ['규칙 찾기', 'Look for a pattern', '앞의 몇 개를 써 보고 되풀이되거나 일정하게 늘어나는 규칙을 찾아요.'],
  backward: ['거꾸로 풀기', 'Work backwards', '마지막 결과에서 출발해 한 단계씩 되돌려요.'],
  beforeafter: ['전후 비교: 변하지 않는 양', 'Before–after', '전과 후에 변하지 않는 양을 찾아 그 기준을 같게 맞춰요.'],
  suppose: ['가정하기', 'Make a supposition', '모두 한 종류라고 가정하고, 생긴 차이로 고쳐 가요.'],
  equation: ['식 세우기', 'Use an equation', '모르는 수를 □나 n으로 두고 식을 세워요.'],
  simplify: ['작은 경우부터', 'Try simpler cases', '수를 작게 줄여 풀어 보고, 찾은 규칙을 늘려 가요.'],
  split: ['나누어 생각하기', 'Split into parts or cases', '구간, 경우, 부분으로 나눠 따로 구한 뒤 합쳐요.'],
  complement: ['전체에서 빼기', 'Subtract from the whole', '구하기 어려운 부분은 전체에서 나머지를 빼서 구해요.'],
  rule: ['공식·성질 이용', 'Use a formula or property', '알맞은 공식이나 도형의 성질을 골라 적용해요.'],
  restate: ['문제를 바꿔 보기', 'Restate the problem', '같은 뜻의 쉬운 문제로 바꿔요. 예: 평균 → 합, 나머지 → 1 더하기.'],
  stepwise: ['한 단계씩 차례로', 'Step by step', '기준이 바뀌면 한꺼번에 하지 말고 차례로 계산해요.'],
  guess: ['어림하고 확인하기', 'Guess and check', '값을 넣어 보고 결과를 보며 고쳐 가요.']
};
// best = strategies the model solution uses; ok = also fine; bad = clearly poor fits (used as distractors)

/* key words of each skill's key idea (Korean or English), used to check a typed or spoken explanation */
const KW = {
  g_circle: [['(?<!반)지름', 'diameter'], ['반지름', 'radius'], ['둘레', 'circumference', 'perimeter', 'around'], ['넓이', 'area'], ['π', '파이', '\\bpi\\b', '22/7']],
  g_quarter: [['색칠', 'shaded', 'colou?red'], ['전체', 'whole', 'total', 'square', 'big'], ['빼', 'subtract', 'minus', 'take away', 'take off', '−', ' - '], ['1/4', '사분원', 'quarter', 'one fourth', 'a fourth']],
  g_volume: [['단위', 'unit', 'convert', 'change'], ['1000', 'thousand'], ['밑넓이', 'base area', 'base'], ['높이', 'height', 'how high', 'tall'], ['부피', 'volume']],
  g_angles: [['이등변', 'isosceles', 'two equal sides'], ['밑각', 'base angle', 'equal', 'same'], ['180', 'one eighty', 'hundred and eighty', 'straight line']],
  g_area_sub: [['전체', 'whole', 'total', 'outer', 'big'], ['안쪽', 'inner', 'inside', 'small'], ['빼', 'subtract', 'minus', 'take away'], ['폭', 'width', 'path', 'border'], ['양쪽', 'both sides', 'twice', 'two times', '2 times', '× ?2', 'x ?2']],
  r_one_changes: [['그대로', 'unchanged', 'stays', 'same', "doesn'?t change", 'did ?n.?t change', 'not change'], ['단위', 'units?', 'parts?'], ['맞춰', 'match', 'equal', 'same number'], ['차이', 'difference', 'change']],
  r_const_total: [['합', 'total', 'sum', 'altogether'], ['그대로', 'same', 'unchanged', 'constant', 'stays'], ['단위', 'units?', 'parts?'], ['차이', 'difference', 'gave', 'given']],
  f_fraction: [['나머지', 'remaining', 'rest', 'left', 'remainder', 'of what'], ['막대', 'bar', 'model', 'draw'], ['거꾸로', 'backwards?', 'work back', 'reverse', 'from the end']],
  p_successive: [['바뀐 가격', 'new price', 'after the first', '\\bnew\\b', '기준'], ['곱', 'multiply', 'times', '×'], ['0\\.9|90 ?%|0\\.8|80 ?%', 'percent of the new', 'of the new']],
  s_speed: [['거리', 'distance'], ['속력', 'speed'], ['시간', 'time'], ['전체', 'total', 'whole'], ['표', 'table', 'list']],
  a_consecutive: [['합', 'sum', 'total', 'add'], ['개수', 'how many', 'number of', 'count'], ['가운데', 'middle', 'average', 'cent(er|re)'], ['간격', 'gap', 'step', 'difference', 'apart', '2 less', 'two less', 'subtract']],
  a_pattern: [['처음', 'first', 'start', 'beginning'], ['늘어', 'increase', 'add', 'grows?', 'goes up', 'each time'], ['n ?[−-] ?1', 'n minus (1|one)', 'one less', 'one time fewer']],
  a_recur: [['마지막', 'last'], ['n ?[−-] ?1', 'n minus (1|one)', 'one step'], ['n ?[−-] ?2', 'n minus (2|two)', 'two steps'], ['더', 'add', 'plus', 'sum'], ['표', 'table', 'small', 'smaller']],
  c_rect: [['세로', 'vertical'], ['가로', 'horizontal'], ['2개', '\\btwo\\b', '\\b2\\b', 'pair'], ['선', 'lines?'], ['크기', 'size']],
  c_digits: [['구간', 'range', 'group', 'section', 'parts?', 'split', 'divide'], ['자리', 'digit'], ['\\+ ?1', 'plus (1|one)', 'add (1|one)', 'inclusive']],
  c_clock: [['분침', 'minute hand'], ['시침', 'hour hand'], ['6 ?(°|도|degrees?)', 'six degrees?'], ['0\\.5', 'half', '30 ?(°|도|degrees?)', 'thirty'], ['360', 'three sixty']],
  c_incl: [['벤', 'venn', 'diagram'], ['둘 다', 'both', 'overlap', 'common', '겹'], ['빼', 'subtract', 'minus', 'take away'], ['최소공배수', 'lcm', 'common multiple', 'lowest common']],
  c_digit_sum: [['앞자리', 'first digit', 'leading', 'front', 'start'], ['0은', 'zero', 'not 0', 'cannot be 0'], ['체계', 'systematic', 'list', 'cases?', 'organi[sz]ed', 'one by one', '차례']],
  h_chicken: [['가정', 'assume', 'suppose', '\\ball\\b', 'pretend'], ['차이', 'difference', 'extra'], ['나누', '÷', 'divide'], ['바꿀', 'replace', 'swap', 'change', 'exchange']],
  h_product: [['곱', 'multiply', 'product', 'times'], ['두 번', 'twice', 'square', 'two times', '제곱'], ['제곱근', 'square root', '\\broot']],
  n_units: [['일의 자리', 'last digit', 'units? digit', 'ones? digit', 'ones place'], ['주기', 'cycle', 'repeat', 'pattern', 'loop'], ['나머지', 'remainder', 'left over', 'divide by'], ['나머지가 0|0이면', 'remainder (is )?(0|zero)', 'no remainder', 'last one', 'end of the cycle']],
  n_lcm: [['나머지', 'remainder', 'left over'], ['1 ?을 ?더', 'plus (1|one)', '\\+ ?1', 'add (1|one)', 'one more', 'one less', '[−-] ?1', 'minus (1|one)'], ['최소공배수', 'lcm', 'common multiple', 'lowest common']],
  n_factors: [['최대공약수', 'hcf', 'gcd', 'highest common', 'greatest common'], ['최소공배수', 'lcm', 'lowest common', 'least common'], ['나누', 'divide', 'split', '만나', 'meet']],
  n_trailing: [['2 ?× ?5', '2 and 5', '2 ?x ?5', 'two and five', '\\bten\\b', '\\b10\\b'], ['5의 개수', 'fives', 'count.*(5|five)', 'number of (5|five)', 'multiples of (5|five)'], ['25', 'divide by (5|five)', '÷ ?5']],
  d_average: [['합', 'sum', 'total'], ['평균 ?× ?개수', 'multiply', 'times'], ['빼', 'subtract', 'minus', '더하', '\\badd']]
};
const kwLabel = a => { const c = x => x.replace(/\(\?<![^)]*\)/g, '').replace(/\\b/g, '').replace(/\(([^|)]*)(\|[^)]*)?\)/g, '$1').replace(/\[(.)[^\]]*\]/g, '$1').split('|')[0].replace(/ \?/g, ' ').replace(/[?*]|\\/g, '').replace(/\.(?=\s|$)/g, '').replace(/\s+/g, ' ').trim(); const en = a.find(x => /[a-z]{3}/.test(x)); return en && !/[a-z]{3}/.test(a[0]) ? `${c(en)} (${c(a[0])})` : c(a[0]); };
const kwCheck = (sk, txt) => { const t = String(txt || '').toLowerCase(), g = KW[sk] || []; const hit = g.map(alts => alts.some(a => new RegExp(a, 'i').test(t))); return { hit, n: hit.filter(Boolean).length, of: g.length, words: g.map(kwLabel) }; };
const autoRate = k => !k.of ? 1 : k.n / k.of >= 0.6 ? 2 : k.n / k.of >= 0.3 ? 1 : 0;
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let REC = null;
function micToggle(lang) {
  const box = $('#kidea'), btn = $('#mic'); if (!box || !SR) return;
  if (REC) { REC.stop(); return; }
  const r = REC = new SR(); r.lang = lang || 'en-US'; r.interimResults = true; r.continuous = true;
  const base = box.value ? box.value.trim() + ' ' : ''; let fin = '';
  r.onresult = e => { let tmp = ''; for (let i = e.resultIndex; i < e.results.length; i++) { const x = e.results[i]; if (x.isFinal) fin += x[0].transcript + ' '; else tmp += x[0].transcript; } box.value = (base + fin + tmp).trim(); };
  r.onerror = e => { toast(e.error === 'not-allowed' ? '마이크를 쓸 수 있게 허락해 주세요' : e.error === 'network' ? '음성 인식은 인터넷이 필요해요' : e.error === 'no-speech' ? '소리가 안 들렸어요. 다시 눌러 말해 봐요' : '음성 인식이 멈췄어요'); };
  r.onend = () => { REC = null; if ($('#mic')) $('#mic').textContent = '🎤 말하기'; P && (P.spoke = true); };
  try { r.start(); if (btn) btn.textContent = '■ 그만 말하기'; } catch { REC = null; }
}

/* sentence builder for the look-back step: the key idea as an English sentence with 2-3 blanks.
   Each blank: [correct, wrong, wrong]. After 2 all-correct in a row, one more blank is typed instead of tapped. */
const SB = {
  g_circle: ['First check whether you are given the {0}. Circumference = π × {1}, and area = π × {2}.', ['radius or diameter', 'area or perimeter', 'height or width'], ['diameter', 'radius', 'area'], ['radius × radius', 'diameter × diameter', '2 × radius']],
  g_quarter: ['Shaded part = {0}. A quarter circle is {1} of a full circle.', ['whole shape − empty part', 'whole shape + empty part', 'empty part − whole shape'], ['1/4', '1/2', '1/3']],
  g_volume: ['First make the units match: 1 L = {0} cm³. Height = {1}.', ['1000', '100', '10'], ['volume ÷ base area', 'base area ÷ volume', 'volume × base area']],
  g_angles: ['In an isosceles triangle the two {0} are equal. Angles on a straight line, and angles in a triangle, add up to {1}.', ['base angles', 'top angles', 'outside angles'], ['180°', '360°', '90°']],
  g_area_sub: ['Path area = {0}. The path is on both sides, so take {1} off the length and off the breadth.', ['whole − inner', 'inner − whole', 'whole + inner'], ['2 × width', '1 × width', '4 × width']],
  r_one_changes: ['Make the units of the person who {0} the same before and after. Then the change in the other person\'s units is the {1}.', ['did not change', 'changed', 'has more'], ['amount that changed', 'total amount', 'new ratio']],
  r_const_total: ['The {0} stays the same, so make both ratios add up to the same number of units. One person\'s unit difference is the {1}.', ['total', 'difference', 'first amount'], ['amount given', 'total', 'ratio']],
  f_fraction: ['Ask "a fraction of {0}?". Draw the {1} as a new bar, or work {2} from the last amount.', ['what', 'how many', 'when'], ['remaining part', 'whole amount', 'first part'], ['backward', 'forward', 'sideways']],
  p_successive: ['The second percentage is taken from the {0}. Multiply in turn: price × {1}.', ['new price', 'original price', 'discount'], ['0.9 × 0.8', '0.1 × 0.2', '0.7']],
  s_speed: ['Distance = {0}. Average speed = {1}.', ['speed × time', 'speed ÷ time', 'time ÷ speed'], ['total distance ÷ total time', '(speed 1 + speed 2) ÷ 2', 'total time ÷ total distance']],
  a_consecutive: ['Sum ÷ how many = the {0}. Then step down by the {1} to reach the smallest.', ['middle number', 'smallest number', 'largest number'], ['gap', 'sum', 'average']],
  a_pattern: ['nth term = first term + increase × {0}, because it grows {1} than n.', ['(n − 1)', 'n', '(n + 1)'], ['one time fewer', 'one time more', 'two times more']],
  a_recur: ['Split by the {0}: ways(n) = ways(n − 1) + {1}. Fill a table from the {2}.', ['last step', 'first step', 'middle step'], ['ways(n − 2)', 'ways(n + 1)', 'ways(n − 1) × 2'], ['small cases', 'big cases', 'answer']],
  c_rect: ['A rectangle = choose {0} and 2 horizontal lines. There is {1} than there are squares in a row.', ['2 vertical lines', '1 vertical line', '4 corners'], ['one more line', 'one less line', 'the same number of lines']],
  c_digits: ['Split into 1-digit, 2-digit and 3-digit {0}. How many numbers in a range = last − first {1}.', ['ranges', 'pairs', 'patterns'], ['+ 1', '− 1', '× 2']],
  c_clock: ['The minute hand moves {0} per minute and the hour hand moves {1} per minute. If the angle is over 180°, use {2} minus it.', ['6°', '30°', '1°'], ['0.5°', '6°', '30°'], ['360°', '180°', '90°']],
  c_incl: ['Use a Venn diagram: A + B − {0}. "Both" means multiples of the {1}.', ['both', 'neither', 'A'], ['LCM', 'HCF', 'sum']],
  c_digit_sum: ['Fix the digits from the {0} (it cannot be {1}), then count the rest {2}.', ['first digit', 'last digit', 'middle digit'], ['0', '9', '1'], ['systematically', 'randomly', 'by guessing']],
  h_chicken: ['{0} they are all one kind. The gap from the real total ÷ the change from {1} = the number of the other kind.', ['Assume', 'Guess', 'Count'], ['swapping one animal', 'adding one leg', 'the total animals']],
  h_product: ['Multiply all three equations: each letter appears {0}, so you get (A × B × C)². Then take the {1}.', ['twice', 'once', 'three times'], ['square root', 'square', 'half']],
  n_units: ['The last digit repeats in a {0}. Use the {1} of power ÷ cycle length; remainder 0 means the {2} one in the cycle.', ['cycle', 'straight line', 'ratio'], ['remainder', 'quotient', 'product'], ['last', 'first', 'middle']],
  n_lcm: ['When every remainder is (divisor − 1), adding {0} makes a common multiple, so the answer = {1}.', ['1', 'the remainder', 'the divisor'], ['LCM − 1', 'LCM + 1', 'HCF − 1']],
  n_factors: ['The biggest equal pieces with nothing left over = {0}. Meeting again at the same time = {1}.', ['HCF', 'LCM', 'product'], ['LCM', 'HCF', 'sum']],
  n_trailing: ['Each zero at the end needs one {0}. There are fewer 5s, so count the {1}: n ÷ 5 + n ÷ 25 + …', ['2 × 5', '2 × 2', '1 × 10'], ['5s', '2s', '10s']],
  d_average: ['Turn averages into totals: total = {0}. Add or subtract the {1}, then divide again if needed.', ['average × how many', 'average ÷ how many', 'average + how many'], ['totals', 'averages', 'numbers of people']]
};
const sbNorm = t => String(t || '').toLowerCase().replace(/[−–—]/g, '-').replace(/[x*]/g, '×').replace(/\//g, '÷').replace(/[\s()°.]/g, '').replace(/^\+/, '+');
const sbTypedOk = (typed, right) => { const a = sbNorm(typed), b = sbNorm(right); if (!a) return false; if (a === b) return true; const words = right.toLowerCase().split(/[^a-z]+/).filter(w => w.length >= 4); return words.length ? words.every(w => typed.toLowerCase().includes(w)) : false; };
function sbStart() {
  const d = SB[P.t.sk], th = tlOf(P.t.sk), nb = d.length - 1, typed = Math.min(nb, Math.floor((th.sb || 0) / 2));
  const r = rng((P.t.seed || 1) * 3 + 5);
  P.sb = { pick: Array(nb).fill(null), typed, opts: d.slice(1).map(o => { const a = o.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }) };
  sbDraw();
}
function sbDraw(done) {
  const d = SB[P.t.sk], B = P.sb, isTyped = i => i < B.typed;
  const slot = i => { if (done) { const ok = B.res[i]; return `<b style="color:${ok ? 'var(--bas)' : 'var(--tom)'}">${esc(ok ? (isTyped(i) ? B.pick[i] : d[i + 1][0]) : d[i + 1][0])}</b>${ok ? ' ✓' : ` <s class="small mute">${esc(B.pick[i] || '?')}</s>`}`; }
    return isTyped(i) ? `<input type="text" data-sbt="${i}" value="${esc(B.pick[i] || '')}" style="display:inline-block;width:11em;padding:4px 8px" autocomplete="off" placeholder="직접 쓰기">` : `<span class="badge" style="min-width:6em;font-size:16px;${B.pick[i] ? 'background:var(--che2)' : 'opacity:.6'}">${esc(B.pick[i] || `빈칸 ${i + 1}`)}</span>`; };
  const sent = d[0].replace(/\{(\d)\}/g, (_, i) => slot(+i));
  const rows = done ? '' : B.opts.map((o, i) => isTyped(i) ? '' : `<div class="row" style="gap:6px;margin-top:6px"><span class="small mute">빈칸 ${i + 1}</span>${o.map(x => `<button class="chip ${B.pick[i] === x ? 'ok' : ''}" data-sbc="${i}" data-sbv="${esc(x)}">${esc(x)}</button>`).join('')}</div>`).join('');
  const head = done ? '' : `<b>4. 돌아보기 · 핵심 문장 만들기</b><p class="small">빈칸에 맞는 말을 골라 이 문제의 핵심 문장을 완성해요.${B.typed ? ` 잘하고 있어서 ${B.typed}칸은 직접 써요.` : ''}</p>`;
  const html = `${head}<p style="font-size:17px;line-height:2">${sent}</p>${rows}${done ? `<p class="small mute" style="margin-top:6px">선생님의 핵심 정리: ${esc(TH[P.t.sk].key)}</p><div class="row" style="margin-top:10px"><button class="btn g" data-act="sbnext">다음</button></div>` : `<div class="row" style="margin-top:10px"><button class="btn g" data-act="sbcheck">확인</button></div>`}`;
  const box = $('#fb .fb'); if (B.drawn && !done && box) box.innerHTML = html; else fb(done ? 'ok' : 'hint', html); B.drawn = true;
}
function sbCheck() {
  const d = SB[P.t.sk], B = P.sb; document.querySelectorAll('[data-sbt]').forEach(e => B.pick[+e.dataset.sbt] = e.value.trim());
  if (B.pick.some(x => !x)) return toast('빈칸을 모두 채워 주세요');
  B.res = B.pick.map((x, i) => i < B.typed ? sbTypedOk(x, d[i + 1][0]) : x === d[i + 1][0]);
  const wrong = B.res.filter(r => !r).length, th = tlOf(P.t.sk); th.sb = wrong ? 0 : (th.sb || 0) + 1;
  P.idea = d[0].replace(/\{(\d)\}/g, (_, i) => B.res[+i] && i < B.typed ? B.pick[+i] : d[+i + 1][0]); P.sbRate = wrong === 0 ? 2 : wrong === 1 ? 1 : 0;
  sbDraw(true);
}
const voiceToday = () => (S.voice || []).some(v => v.d === dk());
const TH = {
  g_circle: { best: ['rule', 'split'], bad: ['suppose', 'pattern', 'backward'], cue: '원이나 반원이 나오고, 지름이나 반지름으로 둘레나 넓이를 물어요.', key: '먼저 지름인지 반지름인지 확인해요. 둘레 = π × 지름, 넓이 = π × 반지름 × 반지름. 반원 둘레는 곡선 + 지름.' },
  g_quarter: { best: ['complement', 'split'], bad: ['suppose', 'pattern', 'guess'], cue: '색칠한 부분이 정사각형과 사분원이 겹친 모양이에요.', key: '색칠한 부분 = 전체 도형 − 빈 부분. 사분원은 원의 1/4이니 1/4을 꼭 곱해요.' },
  g_volume: { best: ['rule', 'stepwise'], bad: ['suppose', 'pattern', 'list'], cue: 'L나 mL와 cm가 함께 나오고 부피나 물의 높이를 물어요.', key: '단위를 먼저 맞춰요: 1 L = 1000 cm³. 부피 = 밑넓이 × 높이이니 높이 = 부피 ÷ 밑넓이.' },
  g_angles: { best: ['rule', 'diagram'], bad: ['suppose', 'list', 'guess'], cue: 'AB = AC(이등변삼각형)이고, 한 변을 늘려 바깥 각이 생겨요.', key: '이등변삼각형의 두 밑각은 같아요. 직선 위의 각은 180°, 삼각형 세 각의 합도 180°.' },
  g_area_sub: { best: ['complement', 'split'], bad: ['pattern', 'suppose', 'guess'], cue: '가장자리를 따라 길이나 테두리가 있어요.', key: '길의 넓이 = 전체 − 안쪽. 폭은 양쪽에서 빠지니 가로와 세로에서 각각 폭 × 2를 빼요.', alt: { n: '나누어 생각하기', how: '길을 직사각형 4조각으로 나눠 더할 수도 있어요. 이때 네 모서리를 두 번 세지 않게 조심해요.' } },
  r_one_changes: { best: ['beforeafter', 'model'], ok: ['equation'], bad: ['pattern', 'list', 'complement'], cue: '한 사람의 양만 바뀌고 다른 사람의 양은 그대로예요.', key: '변하지 않은 사람의 단위 수를 전후에 같게 맞춰요. 그러면 바뀐 사람의 단위 차이가 바뀐 양이에요.', alt: { n: '식 세우기', how: '처음 양을 2k, 3k처럼 두고, 바뀐 뒤의 비로 식을 세워 k를 구해요. 단위 방법보다 길지만 어떤 비에도 쓸 수 있어요.' } },
  r_const_total: { best: ['beforeafter', 'model'], ok: ['equation'], bad: ['pattern', 'suppose', 'complement'], cue: '두 사람이 주고받기만 해서 합이 변하지 않아요.', key: '합이 그대로니 전후 비의 합을 같은 단위 수로 맞춰요. 한 사람의 단위 차이가 주고받은 양이에요.', alt: { n: '식 세우기', how: '처음 양을 2k, k처럼 두고 준 뒤의 비로 식을 세워요.' } },
  f_fraction: { best: ['model', 'backward'], ok: ['equation'], bad: ['pattern', 'suppose', 'list'], cue: '"나머지의 1/4"처럼 남은 양에 대한 분수가 나와요.', key: '분수가 무엇의 분수인지 확인해요. 남은 양을 막대로 다시 나누거나, 마지막 남은 양에서 거꾸로 올라가요.', alt: { n: '거꾸로 풀기', how: '마지막 남은 돈에서 출발해 "남은 것의 3/4 → 남은 것 → 처음의 2/3 → 처음"처럼 한 단계씩 되돌려요.' } },
  p_successive: { best: ['stepwise'], bad: ['suppose', 'pattern', 'list'], cue: '"then a further … on the new price"처럼 할인이나 증가가 두 번 있어요.', key: '두 번째 %는 바뀐 가격이 기준이에요. 차례로 곱해요: 가격 × 0.9 × 0.8. 10% + 20%를 한꺼번에 빼면 안 돼요.' },
  s_speed: { best: ['rule', 'split'], ok: ['list'], bad: ['pattern', 'suppose', 'guess'], cue: '거리, 속력, 시간 중 두 개가 주어지고, 구간마다 속력이 달라요.', key: '거리 = 속력 × 시간. 구간별로 표에 정리하고, 평균 속력은 전체 거리 ÷ 전체 시간이에요.' },
  a_consecutive: { best: ['restate', 'equation'], bad: ['suppose', 'complement', 'list'], cue: '연속하는 수 몇 개의 합이 주어져요.', key: '합 ÷ 개수 = 가운데 수. 그다음 간격(1 또는 2)만큼 빼서 가장 작은 수를 구해요.', alt: { n: '식 세우기', how: '가장 작은 수를 n으로 두고 n + (n + 2) + (n + 4) = 합을 풀어요.' } },
  a_pattern: { best: ['pattern'], ok: ['list'], bad: ['suppose', 'complement', 'backward'], cue: '그림 1, 2, 3…처럼 일정하게 늘어나는 모양이에요.', key: 'n번째 = 처음 수 + 늘어나는 수 × (n − 1). n번이 아니라 (n − 1)번 늘어나요.' },
  a_recur: { best: ['simplify', 'pattern'], ok: ['list'], bad: ['suppose', 'complement', 'beforeafter'], cue: '1칸 또는 2칸씩처럼 고르는 방법이 있고, 단계가 많아요.', key: '마지막 걸음으로 나눠요: n계단 = (n − 1)계단 방법 + (n − 2)계단 방법. 작은 경우부터 표로 채워요.' },
  c_rect: { best: ['list', 'restate'], ok: ['simplify', 'split'], bad: ['suppose', 'backward', 'beforeafter'], cue: '격자 안에 있는 직사각형이나 정사각형의 개수를 물어요.', key: '직사각형 하나 = 세로선 2개 + 가로선 2개 고르기. 선은 칸보다 1개 많아요. 정사각형은 크기별로 나눠 세요.', alt: { n: '크기별로 세기', how: '1×1, 1×2, 2×2 … 크기마다 몇 개인지 표로 세서 더해요. 느리지만 확인용으로 좋아요.' } },
  c_digits: { best: ['split'], ok: ['list'], bad: ['suppose', 'backward', 'beforeafter'], cue: '1부터 어떤 수까지 쓴 숫자(digit)의 개수예요.', key: '한 자리, 두 자리, 세 자리 구간으로 나눠요. 구간 안의 수의 개수 = 끝 − 시작 + 1.' },
  c_clock: { best: ['rule'], ok: ['split'], bad: ['suppose', 'list', 'beforeafter'], cue: '시계 바늘 사이의 각이나 직각이 되는 때를 물어요.', key: '분침은 1분에 6°, 시침은 1시간에 30°이고 1분에 0.5°씩 움직여요. 두 각의 차가 180°보다 크면 360°에서 빼요.' },
  c_incl: { best: ['diagram', 'split'], bad: ['suppose', 'backward', 'pattern'], cue: '"A 또는 B"처럼 두 조건 중 하나라도 만족하는 개수예요.', key: '벤 다이어그램으로: A + B − (둘 다). 둘 다 = 최소공배수의 배수.' },
  c_digit_sum: { best: ['list', 'split'], bad: ['suppose', 'backward', 'beforeafter'], cue: '자릿수의 합이 정해진 수가 몇 개인지 물어요.', key: '맨 앞자리부터 하나씩 정하고(0은 안 돼요) 남은 자리를 체계적으로 세요.' },
  h_chicken: { best: ['suppose'], ok: ['equation', 'guess', 'list'], bad: ['pattern', 'complement', 'beforeafter'], cue: '두 종류가 섞여 있고 전체 수와 다리(바퀴) 수의 합이 주어져요.', key: '모두 한 종류라고 가정해요. 실제와의 차이 ÷ 한 마리를 바꿀 때 생기는 차이 = 다른 종류의 수.', alt: { n: '표로 어림하기', how: '한 종류의 수를 하나씩 바꿔 가며 표를 만들어 다리 수를 맞춰요. 수가 작을 때 확인용으로 좋아요.' } },
  h_product: { best: ['restate', 'equation'], bad: ['list', 'pattern', 'backward'], cue: '두 수의 곱이 세 가지 주어져요.', key: '세 식을 모두 곱하면 A, B, C가 두 번씩 곱해져요: (A × B × C)². 마지막에 제곱근을 잊지 말아요.' },
  n_units: { best: ['pattern'], ok: ['list'], bad: ['suppose', 'backward', 'complement'], cue: '아주 큰 거듭제곱의 일의 자리를 물어요.', key: '일의 자리는 주기로 되풀이돼요. 지수 ÷ 주기 길이의 나머지로 위치를 찾아요. 나머지가 0이면 주기의 마지막.' },
  n_lcm: { best: ['restate'], ok: ['list', 'guess'], bad: ['suppose', 'complement', 'beforeafter'], cue: '나누는 수마다 나머지가 주어지고, 그런 수 중 가장 작은 것을 물어요.', key: '나머지가 모두 (나누는 수 − 1)이면 1을 더한 수가 공배수예요. 그래서 답 = 최소공배수 − 1.' },
  n_factors: { best: ['rule', 'restate'], bad: ['suppose', 'pattern', 'backward'], cue: '"같은 길이로, 가장 길게, 남김없이"처럼 똑같이 나누는 조건이 나와요.', key: '남김없이 같은 크기로 나누는 가장 큰 수 = 최대공약수(HCF). 동시에 다시 만나는 때는 최소공배수(LCM).' },
  n_trailing: { best: ['restate', 'rule'], bad: ['suppose', 'beforeafter', 'backward'], cue: '1 × 2 × … × n의 끝에 0이 몇 개인지 물어요.', key: '끝의 0 하나 = 2 × 5 한 쌍. 5가 더 적으니 5의 개수를 세요: n ÷ 5 + n ÷ 25 + …' },
  d_average: { best: ['restate'], ok: ['equation'], bad: ['pattern', 'suppose', 'list'], cue: '수를 빼거나 더할 때 평균이 어떻게 바뀌는지 물어요.', key: '평균은 합으로 바꿔 생각해요: 합 = 평균 × 개수. 합끼리 빼거나 더한 뒤 필요하면 다시 나눠요.' }
};
// step groups whose order does not matter (skill:stepCount → first k indices)
const FREE = { 'g_circle:3': [0, 1], 'g_quarter:3': [0, 1], 'g_volume:3': [0, 1], 'g_area_sub:3': [0, 1], 's_speed:3': [0, 1], 'c_rect:3': [0, 1], 'c_rect:4': [0, 1, 2], 'c_digits:3': [0, 1], 'c_clock:3': [0, 1], 'c_incl:4': [0, 1, 2], 'n_trailing:3': [0, 1], 'd_average:3': [0, 1] };
const TL = ['단계마다 안내', '계획과 정리', '방법만', '졸업'];
const tlOf = id => S.think[id] || (S.think[id] = { tl: sk(id).lv >= 4 ? 3 : sk(id).lv >= 3 ? 2 : sk(id).lv >= 2 ? 1 : 0, run: 0 });
const dth = () => { const D = day(); return D.th || (D.th = { sn: 0, sc: 0, on: 0, oc: 0, en: 0, ec: 0, pn: 0, pc: 0, tn: 0 }); };
const stOpts = id => shuffle([TH[id].best[0], ...shuffle(TH[id].bad).slice(0, 3)]);
const stOK = (id, k) => TH[id].best.includes(k) || (TH[id].ok || []).includes(k);
const stChip = (k, attr, j) => `<button class="chip" ${attr}="${j}"><b>${STRAT[k][0]}</b> <span class="small mute">${STRAT[k][1]}</span></button>`;
const ansFmt = (v, u) => u === '$' ? '$' + fmt(v) : fmt(v) + (u ? ' ' + esc(u) : '');
function thinkBar(stage) {
  const L = [['ask', '1. 이해하기'], ['plan', '2. 계획하기'], ['solve', '3. 풀기'], ['look', '4. 돌아보기']], x = L.findIndex(s => s[0] === stage);
  return `<div class="tbar">${L.map(([, l], i) => `<span class="${i < x ? 'd' : i === x ? 'c' : ''}">${i < x ? '✓ ' : ''}${l}</span>`).join('')}</div>`;
}
const padSnap = () => { try { return $('#pad canvas')?.toDataURL(); } catch { return null; } };
const padRestore = url => { if (!url) return; const im = new Image(); im.onload = () => { const cv = $('#pad canvas'); if (!cv) return; const dpr = window.devicePixelRatio || 1; cv.getContext('2d').drawImage(im, 0, 0, cv.width / dpr, cv.height / dpr); }; im.src = url; };
const padHtml = msg => `<div class="stack"><div class="pad" id="pad"><canvas></canvas><button class="btn alt clr" data-act="clr">지우기</button></div><p class="small mute">${msg}</p></div>`;

let TP = null;
function renderThink(t, head) {
  const prob = makeProblem(t); if (!prob) return nextTask();
  const th = tlOf(t.sk);
  TP = { t, head, prob, tl: th.tl, stage: 'ask', askOpts: shuffle(prob.ask.map((a, i) => ({ a, i }))), sOpts: stOpts(t.sk), sTry: 0, sOk: false, strat: '', order: [], oErr: 0, planned: false };
  $('#main').innerHTML = `${head}<div class="grid2"><div class="ticket stack"><div id="tbar">${thinkBar('ask')}</div>
  <div class="row" style="justify-content:space-between"><span class="badge">생각 4단계</span><span class="small mute">${esc(SKM[t.sk].name)} · L${t.d} · 안내: ${TL[th.tl]}</span></div>
  <div class="ptext">${mark(prob.text)} <span class="q" id="q">${mark(prob.q)}</span></div>${prob.fig || ''}<div id="tbody"></div><div id="fb"></div></div>
  ${padHtml('연습장: 막대, 그림, 표를 그리며 생각을 정리해요.')}</div>`;
  padInit(); thStage('ask');
}
function thStage(st) {
  const T = TP; T.stage = st; $('#fb').innerHTML = ''; $('#tbar').innerHTML = thinkBar(st === 'ask' ? 'ask' : 'plan');
  if (st === 'ask') $('#tbody').innerHTML = `<b>이 문제가 묻는 것은 무엇인가요?</b><p class="small mute">계산하기 전에 무엇을 구해야 하는지부터 정해요.</p><div class="row" style="margin-top:6px">${T.askOpts.map((o, j) => `<button class="chip" data-tk="${j}">${esc(o.a)}</button>`).join('')}</div>`;
  if (st === 'strat') $('#tbody').innerHTML = `<b>어떤 방법으로 풀까요?</b><p class="small mute">아직 계산하지 말고 방법만 골라요. 문제 속 신호를 찾아봐요.</p><div class="stack" style="margin-top:6px">${T.sOpts.map((k, j) => stChip(k, 'data-ts', j)).join('')}</div>`;
  if (st === 'order') { T.pool = shuffle(T.prob.steps.map((_, i) => i)); drawOrder(); }
}
function drawOrder() {
  const T = TP, p = T.prob, left = T.pool.filter(i => !T.order.includes(i));
  $('#tbody').innerHTML = `<b>풀이 계획: 무엇부터 구할까요?</b><p class="small mute">먼저 구할 것부터 차례로 눌러요. 이 순서가 풀이의 흐름이에요.</p>
  <ol class="plan-ol">${T.order.map(i => `<li>${esc(p.steps[i].t)}</li>`).join('')}</ol>
  <div class="stack" style="margin-top:6px">${left.map(i => `<button class="chip" data-to="${i}">${esc(p.steps[i].t)}</button>`).join('')}</div>`;
}
function thAsk(j) {
  const T = TP, o = T.askOpts[j], b = document.querySelector(`[data-tk="${j}"]`); if (!T || T.stage !== 'ask' || !b) return;
  if (o.i === 0) { b.classList.add('ok'); document.querySelectorAll('[data-tk]').forEach(x => x.disabled = true); setTimeout(() => thStage('strat'), 450); }
  else { b.classList.add('no'); b.disabled = true; $('#q').classList.add('hl'); day().err.askMiss = (day().err.askMiss || 0) + 1; fb('hint', '노란 질문 문장을 다시 읽어 봐요. 마지막에 무엇을 구하라고 했나요?'); }
}
function thStrat(j) {
  const T = TP; if (!T || T.stage !== 'strat') return;
  const id = T.t.sk, k = T.sOpts[j], b = document.querySelector(`[data-ts="${j}"]`), cfg = TH[id], H = dth(), best = cfg.best[0];
  const ok = stOK(id, k); if (T.sTry === 0) { H.sn++; if (ok) { H.sc++; T.sOk = true; } }
  const go = `<div class="row" style="margin-top:8px"><button class="btn" data-act="tnext">${T.tl === 0 && T.prob.steps.length >= 3 ? '다음: 풀이 순서 정하기' : '3. 풀기 시작'}</button></div>`;
  if (ok) {
    T.strat = k; b.classList.add('ok'); document.querySelectorAll('[data-ts]').forEach(x => x.disabled = true);
    const also = cfg.best.includes(k) ? '' : `<br>이 방법도 돼요. 다만 신호를 보면 <b>${STRAT[best][0]}</b>이 더 빨라요.`;
    fb('ok', `<b>좋아요!</b> 이 문제의 신호: ${esc(cfg.cue)}${also}${go}`);
  } else {
    T.sTry++; b.classList.add('no'); b.disabled = true;
    if (T.sTry === 1) fb('hint', `이 방법은 이 문제에 잘 맞지 않아요. 신호를 찾아봐요: <b>${esc(cfg.cue)}</b>`);
    else { T.strat = best; const bi = T.sOpts.indexOf(best); document.querySelector(`[data-ts="${bi}"]`)?.classList.add('ok'); document.querySelectorAll('[data-ts]').forEach(x => x.disabled = true); fb('hint', `이 문제는 <b>${STRAT[best][0]}</b>: ${STRAT[best][2]}<br>신호: ${esc(cfg.cue)}${go}`); }
  }
}
function thNext() { const T = TP; if (T.stage === 'strat' && T.tl === 0 && T.prob.steps.length >= 3) return thStage('order'); thSolve(); }
function thOrder(i) {
  const T = TP; if (!T || T.stage !== 'order') return;
  const left = T.prob.steps.map((_, k) => k).filter(k => !T.order.includes(k)), first = Math.min(...left), grp = FREE[`${T.t.sk}:${T.prob.steps.length}`] || [];
  const ok = i === first || (grp.includes(i) && grp.includes(first));
  if (!ok) { T.oErr++; const b = document.querySelector(`[data-to="${i}"]`); b?.classList.add('no'); setTimeout(() => b?.classList.remove('no'), 600); fb('hint', '그 값을 구하려면 먼저 알아야 하는 것이 있어요. 무엇이 먼저일까요?'); return; }
  T.order.push(i); $('#fb').innerHTML = ''; drawOrder();
  if (T.order.length === T.prob.steps.length) { const H = dth(); H.on++; if (!T.oErr) H.oc++; fb('ok', `<b>계획 완성!</b> ${T.oErr ? '순서를 고쳐 가며 완성했어요.' : '한 번에 순서를 맞혔어요.'} 이제 계획대로 풀어요.<div class="row" style="margin-top:8px"><button class="btn" data-act="tsolve">3. 풀기 시작</button></div>`); }
}
function thSolve() { const T = TP, img = padSnap(); T.planned = true; renderProblem(T.t, T.head, T); padRestore(img); }
const planBox = (th, prob) => `<div class="plan"><b>내 계획</b> · ${esc(STRAT[th.strat]?.[0] || '')}${th.order.length ? `<ol>${th.order.map(i => `<li>${esc(prob.steps[i].t)}</li>`).join('')}</ol>` : ''}</div>`;
function lookBack() {
  if (!P || !P.think) return nextTask();
  if ($('#tbar')) $('#tbar').innerHTML = thinkBar('look');
  P.look = true; P.voice = !voiceToday() && !PREVIEW;
  if (!P.voice && SB[P.t.sk]) return sbStart();
  const mic = SR ? `<button class="btn ${P.voice ? '' : 'alt'}" id="mic" data-act="mic">🎤 말하기</button><select id="miclang" style="max-width:120px"><option value="en-US">English</option><option value="ko-KR">한국어</option></select>` : '';
  const ask = P.voice
    ? `<b>4. 돌아보기 · 오늘의 말로 설명하기</b><p>선생님에게 설명하듯 <b>어떻게 풀었는지</b> 소리 내어 말해 봐요. 무엇을 먼저 구했는지, 왜 그 방법인지 말하면 좋아요. 영어로 해 보면 더 좋아요. (하루 한 번, 코인 +5)</p>${SR ? '' : '<p class="small mute">이 기기에서는 앱 음성 인식이 안 돼요. 키보드의 마이크 버튼으로 말해서 넣어도 돼요.</p>'}`
    : `<b>4. 돌아보기</b><p>이 문제의 <b>핵심 아이디어</b>를 한 문장으로 써 봐요. 키보드가 불편하면 🎤로 말해도 돼요. 한국어나 영어 모두 좋아요.</p>`;
  fb('hint', `${ask}<textarea id="kidea" rows="3" maxlength="600" placeholder="예: First I found … because … / 먼저 ○○을 구하면 …"></textarea><div class="row" style="margin-top:8px">${mic}<button class="btn g" data-act="kidea">다 했어요</button>${P.think.tl >= 2 && !P.voice ? '<button class="btn alt" data-act="next">건너뛰기</button>' : ''}</div>`);
  if (!SR) setTimeout(() => $('#kidea')?.focus({ preventScroll: true }), 50);
}
function keyIdea() {
  if (REC) REC.stop();
  const txt = ($('#kidea')?.value || '').trim(), min = P.voice ? 15 : 6;
  if (txt.length < min) { toast(P.voice ? '조금 더 말해 볼까요? 무엇을 먼저 구했는지부터요' : '조금만 더 써 볼까요? 6자 이상이요'); return; }
  const cfg = TH[P.t.sk], k = kwCheck(P.t.sk, txt); P.idea = txt; P.kw = k;
  const chips = k.of ? `<div class="row" style="gap:6px;margin-top:6px">${k.words.map((w, i) => `<span class="badge ${k.hit[i] ? 'lv3' : ''}">${k.hit[i] ? '✓' : '○'} ${esc(w)}</span>`).join('')}</div><p class="small mute">✓ 내 설명에 들어간 핵심어 · ○ 빠진 핵심어</p>` : '';
  fb('ok', `<b>내 ${P.voice ? '설명' : '문장'}</b><p>${esc(txt)}</p><b>선생님의 핵심 정리</b><p>${esc(cfg.key)}</p>${cfg.alt ? `<p class="small"><b>다른 방법: ${esc(cfg.alt.n)}</b> · ${esc(cfg.alt.how)}</p>` : ''}${chips}<div class="row" style="margin-top:10px"><button class="btn g" data-act="kidok">확인했어요</button></div>`);
}
function rateIdea(r) {
  if (!P || !P.idea || P.rated) return; P.rated = true;
  const k = P.kw || kwCheck(P.t.sk, P.idea), id = 'n' + Date.now().toString(36);
  S.notes.unshift({ id, d: dk(), sk: P.t.sk, txt: P.idea, rate: r, auto: true, kw: P.sb ? null : [k.n, k.of], sb: P.sb?.res ? { ok: P.sb.res.filter(Boolean).length, of: P.sb.res.length, typed: P.sb.typed, typedOk: P.sb.res.slice(0, P.sb.typed).filter(Boolean).length } : null, voice: !!P.voice, strat: P.think.strat, ok: !!P.okAns }); S.notes = S.notes.slice(0, 300);
  if (P.voice) { (S.voice = S.voice || []).unshift({ id, d: dk(), sk: P.t.sk, txt: P.idea, spoke: !!P.spoke, hit: k.words.filter((w, i) => k.hit[i]), miss: k.words.filter((w, i) => !k.hit[i]), ok: !!P.okAns }); S.voice = S.voice.slice(0, 120); addCoins(5, '말로 설명하기'); }
  save();
  const msg = ['선생님 문장을 소리 내어 읽고, 내 말로 다시 한 번 말해 봐요. 생각 노트에 저장했어요.', '빠진 부분을 연습장에 한 줄 더 적어 봐요. 생각 노트에 저장했어요.', '핵심을 잡았어요! 생각 노트에 저장했어요.'][r];
  fb('ok', `<b>${msg}</b><div class="row" style="margin-top:10px"><button class="btn g" data-act="next">다음</button></div>`);
}

/* strategy sprint: pick the method only, interleaved across units */
let SP = null;
function sprintItems(n) {
  const focus = weekFocus().filter(id => TH[id]), out = [], used = new Set();
  for (const id of [...shuffle(focus), ...shuffle(Object.keys(TH))]) { if (out.length >= n) break; if (used.has(id)) continue; used.add(id); out.push({ sk: id, seed: seed(), d: Math.max(1, Math.min(4, sk(id).d)) }); }
  return out;
}
function renderSprint(t, head) {
  if (!t.items) { t.items = sprintItems(5); save(); }
  if (!SP || SP.t !== t) SP = { t, head, i: 0, score: 0 };
  SP.head = head; drawSprint();
}
function drawSprint() {
  const T = SP, it = T.t.items[T.i], n = T.t.items.length;
  if (!it) {
    if (!T.paid && T.score >= 4) { T.paid = true; addCoins(5, '전략 고르기 4개 이상'); save(); }
    $('#main').innerHTML = `${T.head}<div class="card stack" style="max-width:720px;margin:auto;text-align:center"><h2>전략 고르기 끝!</h2><p style="font-size:22px">${n}문제 중 <b>${T.score}</b>개를 첫 번에 맞혔어요.</p><p class="mute">${T.score >= 4 ? '문제 속 신호를 잘 찾고 있어요.' : '틀린 문제의 신호를 한 번 더 읽어 봐요. 신호를 알면 방법이 보여요.'}</p><div class="row" style="justify-content:center"><button class="btn g" data-act="next">다음</button></div></div>`;
    return;
  }
  const p = G[it.sk](R(rng(it.seed)), it.d); T.p = p; T.opts = stOpts(it.sk); T.tries = 0; T.done = false;
  $('#main').innerHTML = `${T.head}<div class="ticket stack" style="max-width:860px;margin:auto"><div class="row" style="justify-content:space-between"><span class="badge">전략 고르기 ${T.i + 1} / ${n}</span><span class="small mute">풀지 말고 방법만 골라요</span></div>
  <div class="ptext">${mark(p.text)} <span class="q">${mark(p.q)}</span></div>${p.fig || ''}<b style="margin-top:6px">어떤 방법이 가장 잘 맞을까요?</b><div class="stack">${T.opts.map((k, j) => stChip(k, 'data-sp', j)).join('')}</div><div id="fb"></div></div>`;
}
function sprintPick(j) {
  const T = SP; if (!T || T.done) return; const it = T.t.items[T.i], cfg = TH[it.sk], k = T.opts[j], b = document.querySelector(`[data-sp="${j}"]`), H = dth(), best = cfg.best[0];
  const ok = stOK(it.sk, k); if (T.tries === 0) { H.pn++; if (ok) { H.pc++; T.score++; } }
  const last = T.i + 1 >= T.t.items.length, go = `<div class="row" style="margin-top:8px"><button class="btn" data-act="spnext">${last ? '결과 보기' : '다음 문제'}</button></div>`;
  const info = `<br>신호: ${esc(cfg.cue)}<br>첫 단계: <b>${esc(T.p.steps[0].t)}</b>`;
  if (ok) { T.done = true; b.classList.add('ok'); document.querySelectorAll('[data-sp]').forEach(x => x.disabled = true); fb('ok', `<b>${T.tries ? '맞아요.' : '정답!'}</b>${cfg.best.includes(k) ? '' : ` 이 방법도 돼요. <b>${STRAT[best][0]}</b>이 더 빨라요.`}${info}${go}`); }
  else { T.tries++; b.classList.add('no'); b.disabled = true; if (T.tries === 1) fb('hint', `다시 골라 봐요. 신호를 찾아봐요: ${esc(cfg.cue)}`); else { T.done = true; document.querySelector(`[data-sp="${T.opts.indexOf(best)}"]`)?.classList.add('ok'); document.querySelectorAll('[data-sp]').forEach(x => x.disabled = true); fb('hint', `<b>이 문제는 ${STRAT[best][0]}</b>: ${STRAT[best][2]}${info}${go}`); } }
}

/* find the error: a friend's wrong answer built from a real misconception, then fix it */
let EX = null;
// skills whose generators carry at least 3 different misconceptions (so the choice is a real diagnosis)
const EXSK = ['g_circle', 'g_quarter', 'g_volume', 'g_angles', 'g_area_sub', 'f_fraction', 'p_successive', 's_speed', 'a_consecutive', 'a_pattern', 'c_rect', 'c_digits', 'c_clock', 'c_incl', 'n_lcm'];
function errxTask(ids) {
  let c = [...new Set(ids)].filter(i => EXSK.includes(i)); if (!c.length) c = EXSK.slice();
  for (const id of shuffle(c)) { const d = Math.max(1, Math.min(4, sk(id).d)); for (let k = 0; k < 4; k++) { const s = seed(), p = G[id](R(rng(s)), d); if ((p.slips || []).some(x => x.v >= 0 && !same(x.v, p.ans))) return { t: 'errx', sk: id, seed: s, d }; } }
  return null;
}
function renderErrx(t, head) {
  const p = makeProblem({ t: 'p', sk: t.sk, seed: t.seed, d: t.d });
  if (!p || !p.slips.length) { t.t = 'p'; t.ctx = 'mix'; return renderProblem(t, head); }
  if (!EX || EX.t !== t) {
    const slip = p.slips[(t.seed >>> 3) % p.slips.length], pool = new Set();
    p.slips.forEach(s => s.m !== slip.m && pool.add(s.m));
    for (let k = 1; k <= 16 && pool.size < 6; k++) { const q = G[t.sk](R(rng(t.seed + k * 101)), 1 + (k % 4)); (q.slips || []).forEach(s => { if (s.m !== slip.m) pool.add(s.m); }); }
    if (pool.size < 2) { t.t = 'p'; t.ctx = 'mix'; return renderProblem(t, head); }
    EX = { t, p, slip, opts: shuffle([slip.m, ...shuffle([...pool]).slice(0, 3)]), stage: 'find', ftries: 0, tries: 0 };
  }
  const E = EX;
  $('#main').innerHTML = `${head}<div class="grid2"><div class="ticket stack"><div class="row" style="justify-content:space-between"><span class="badge">틀린 풀이 찾기</span><span class="small mute">${esc(SKM[t.sk].name)} · L${t.d}</span></div>
  <div class="ptext">${mark(p.text)} <span class="q">${mark(p.q)}</span></div>${p.fig || ''}
  <div class="plan"><b>친구 Max의 답: ${ansFmt(E.slip.v, p.unit)}</b><br><span class="small">이 답은 틀렸어요. Max의 답이 어떻게 나왔을지 거꾸로 따라가 봐요.</span></div>
  <div id="exbody"></div><div id="fb"></div></div>${padHtml('연습장: Max의 계산을 따라 해 보세요.')}</div>`;
  padInit(); drawErrx();
}
function drawErrx() {
  const E = EX;
  if (E.stage === 'find') $('#exbody').innerHTML = `<b>Max는 어떤 실수를 했을까요?</b><div class="stack" style="margin-top:6px">${E.opts.map((m, j) => `<button class="chip" data-ex="${j}">${esc(m)}</button>`).join('')}</div>`;
  else $('#exbody').innerHTML = `<b>이제 바른 답을 구해요.</b><div class="ansrow" style="margin-top:6px"><input type="text" id="exa" inputmode="decimal" autocomplete="off" aria-label="답"><span class="unit">${esc(E.p.unit)}</span><button class="btn g" data-act="exans">확인</button></div>`;
}
function errxPick(j) {
  const E = EX; if (!E || E.stage !== 'find') return; const b = document.querySelector(`[data-ex="${j}"]`), H = dth(), ok = E.opts[j] === E.slip.m;
  if (E.ftries === 0) { H.en++; if (ok) H.ec++; }
  if (ok || E.ftries >= 1) {
    if (ok) b.classList.add('ok'); else { b.classList.add('no'); document.querySelector(`[data-ex="${E.opts.indexOf(E.slip.m)}"]`)?.classList.add('ok'); }
    document.querySelectorAll('[data-ex]').forEach(x => x.disabled = true);
    fb(ok ? 'ok' : 'hint', `<b>${ok ? '맞아요!' : 'Max의 실수는 이거예요.'}</b> ${esc(E.slip.m)}<br><span class="small">이런 실수를 막으려면 제출 전에 "묻는 것을 구했나?", "조건을 다 썼나?"를 확인해요.</span>`);
    setTimeout(() => { E.stage = 'fix'; drawErrx(); $('#exa')?.focus({ preventScroll: true }); }, 300);
  } else { E.ftries++; b.classList.add('no'); b.disabled = true; fb('hint', `그 실수라면 Max의 답이 ${ansFmt(E.slip.v, E.p.unit)}이 될까요? 하나씩 계산해 확인해 봐요.`); }
}
function errxAns() {
  const E = EX; if (!E || E.stage !== 'fix') return; const v = parseNum($('#exa').value); if (isNaN(v)) return;
  const D = day(), p = E.p, sol = `<p class="sol">${p.sol.map(esc).join('\n')}</p>`, nx = '<div class="row" style="margin-top:10px"><button class="btn g" data-act="next">다음</button></div>';
  if (same(v, p.ans)) { E.stage = 'done'; if (SESSION.kind === 'plan') { D.n++; D.c++; } updateSkill(E.t.sk, { ok: true, clean: E.tries === 0, conf: 'sure' }, 'mix'); fb('ok', `<b>정답! Max에게 바른 풀이를 알려 줄 수 있겠어요.</b>${sol}${nx}`); save(); updCoins(); return; }
  E.tries++;
  if (E.tries === 1) { fb('no', 'Max와 같은 실수를 하지 않았는지 확인하고, 단계별로 다시 풀어 봐요.'); return; }
  E.stage = 'done'; if (SESSION.kind === 'plan') D.n++; updateSkill(E.t.sk, { ok: false }, 'mix'); fb('no', `<b>정답은 ${ansFmt(p.ans, p.unit)}</b>${sol}${nx}`); save();
}

/* strategy book + notes */
function stratBook() {
  const H = { n: 0, c: 0 }; Object.values(S.days).forEach(d => { if (d.th) { H.n += d.th.sn + d.th.pn; H.c += d.th.sc + d.th.pc; } });
  sheet(`<div class="stack"><h2>전략 도감</h2><p class="small mute">문제 속 신호를 보고 방법을 고르는 연습을 해요. 지금까지 방법 고르기 ${H.n}번 중 ${H.c}번을 첫 번에 맞혔어요.</p><div class="scroll" style="max-height:60vh"><table><tbody>${Object.entries(STRAT).map(([k, [ko, en, d]]) => { const us = SK.filter(s => TH[s.id]?.best.includes(k)).map(s => s.name); return `<tr><td><b>${ko}</b><div class="small mute">${en}</div></td><td>${d}${us.length ? `<div class="small mute" style="margin-top:4px">이 단원에서: ${us.map(esc).join(', ')}</div>` : ''}</td></tr>`; }).join('')}</tbody></table></div><button class="btn" data-close>닫기</button></div>`);
}
const RATE = ['달라요', '일부만 같아요', '거의 같아요'];
const noteList = n => S.notes.length ? S.notes.slice(0, n).map(x => `<div class="note"><div class="small mute">${x.d.slice(5).replace('-', '/')} · ${esc(SKM[x.sk]?.name || '')} · ${esc(STRAT[x.strat]?.[0] || '')} · 비교: ${RATE[x.rate] ?? ''}</div><div>${esc(x.txt)}</div></div>`).join('') : '<p class="mute">생각 4단계 문제를 풀면 내가 쓴 핵심 문장이 여기에 모여요.</p>';
function freeThink(kind) {
  const ids = Object.keys(TH).sort((a, b) => (sk(a).lv - sk(b).lv) || (rnd(3) - 1)), exIds = EXSK.slice().sort((a, b) => sk(a).lv - sk(b).lv);
  if (kind === 'sprint') return startFree([{ t: 'sprint', seed: seed() }], 'free');
  if (kind === 'fix') { const list = []; for (let i = 0; i < 8 && list.length < 3; i++) { const x = errxTask([pick(exIds.slice(0, 8))]); if (x && !list.some(y => y.sk === x.sk)) list.push(x); } return startFree(list, 'free'); }
  return startFree(ids.slice(0, 2).map(id => ({ t: 'p', sk: id, ctx: 'think', seed: seed(), d: Math.max(1, Math.min(4, sk(id).d)) })), 'free');
}

/* scratchpad */
let padRO = null;
function padInit() {
  padRO?.disconnect(); const box = $('#pad'); if (!box) return; const cv = box.querySelector('canvas'), ctx = cv.getContext('2d'); let drawing = false, lx = 0, ly = 0;
  const fit = () => {
    const r = box.getBoundingClientRect(), dpr = window.devicePixelRatio || 1, w = Math.round(r.width * dpr), h = Math.round(r.height * dpr); if (!w || !h || (w === cv.width && h === cv.height)) return;
    let keep = null; if (cv.width && cv.height) { keep = document.createElement('canvas'); keep.width = cv.width; keep.height = cv.height; keep.getContext('2d').drawImage(cv, 0, 0); }
    cv.width = w; cv.height = h; if (keep) ctx.drawImage(keep, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 2.4; ctx.strokeStyle = getComputedStyle(document.body).color;
  };
  fit(); padRO = new ResizeObserver(fit); padRO.observe(box);
  const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.onpointerdown = e => { drawing = true; [lx, ly] = pos(e); cv.setPointerCapture(e.pointerId); };
  cv.onpointermove = e => { if (!drawing) return; const [x, y] = pos(e); ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(x, y); ctx.stroke(); lx = x; ly = y; };
  cv.onpointerup = cv.onpointercancel = () => drawing = false;
  box.clear = () => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.restore(); };
}

/* ---------------- word problem -> equation ---------------- */
let WP = null;
function renderWP(t, head) {
  const keys = Object.keys(W), key = keys[t.seed % keys.length], p = W[key](R(rng(t.seed)));
  WP = { t, p, step: 0, miss: 0, unk: shuffle(p.unk.map((a, i) => ({ a, i }))), eq: shuffle(p.eq.map((a, i) => ({ a, i }))) };
  $('#main').innerHTML = `${head}<div class="grid2"><div class="ticket stack"><div class="row" style="justify-content:space-between"><span class="badge">문장제 → 식</span><span class="small mute">${LV[sk('a_wp').lv]}</span></div>
  <div class="ptext">${mark(p.text)} <span class="q" id="q">${mark(p.q)}</span></div><div id="wpbox"></div><div id="fb"></div></div>
  <div class="card stack"><h3>다섯 단계</h3><ol class="small" style="margin:0;padding-left:20px"><li>모르는 수 하나를 x로 정해요</li><li>막대로 관계를 봐요</li><li>문장을 식으로 옮겨요</li><li>x를 구하고, 묻는 것을 답해요</li><li>원래 문장에 넣어 검산해요</li></ol><div class="pad" id="pad"><canvas></canvas><button class="btn alt clr" data-act="clr">지우기</button></div></div></div>`;
  padInit(); wpDraw();
}
function barSvg(bars, xv) {
  if (!bars) return ''; const max = Math.max(...bars.map(b => b[1])), u = 260 / max;
  return `<svg class="pfig" viewBox="0 0 360 ${bars.length * 46 + 10}">${bars.map(([n, k], j) => `<text x="0" y="${j * 46 + 30}" class="fl">${esc(n)}</text>${Array.from({ length: k }, (_, i) => `<rect x="${80 + i * u}" y="${j * 46 + 12}" width="${u - 2}" height="28" rx="4" class="fs"/><text x="${80 + i * u + u / 2}" y="${j * 46 + 31}" text-anchor="middle" class="fl">x</text>`).join('')}`).join('')}</svg>`;
}
function wpDraw() {
  const p = WP.p, s = WP.step; let h = '';
  if (s === 0) h = `<b>1. 무엇을 x로 둘까요? (가장 편한 것)</b><div class="row" style="margin-top:6px">${WP.unk.map((o, j) => `<button class="chip" data-wu="${j}">${esc(o.a)}</button>`).join('')}</div>`;
  if (s >= 1) h += `<p class="small">x = ${esc(p.unk[0])}</p>${p.bars ? `<div><b>막대로 보면</b>${barSvg(p.bars)}</div>` : ''}`;
  if (s === 1) h += `<b>2. 문장과 맞는 식은?</b><div class="stack" style="margin-top:6px">${WP.eq.map((o, j) => `<button class="chip" data-we="${j}" style="font-size:18px">${esc(o.a)}</button>`).join('')}</div>`;
  if (s >= 2) h += `<p><b>식:</b> ${esc(p.eq[0])}</p>`;
  if (s === 2) h += `<b>3. x = ?</b><div class="ansrow" style="margin-top:6px"><input type="text" id="wx" inputmode="decimal"><button class="btn" data-act="wx">확인</button></div>`;
  if (s >= 3) h += `<p>x = <b>${fmt(p.x)}</b></p>`;
  if (s === 3) h += `<b>4. 묻는 것: ${esc(p.ansLabel)} = ?</b><div class="ansrow" style="margin-top:6px"><input type="text" id="wa" inputmode="decimal"><button class="btn" data-act="wa">확인</button></div>`;
  if (s === 4) h += `<p>${esc(p.ansLabel)} = <b>${fmt(p.ans)}</b></p><b>5. 검산: 원래 문장에 넣어 봐요</b><p class="sol">${esc(p.check)}</p><button class="btn g" data-act="wdone">문장과 맞아요</button>`;
  $('#wpbox').innerHTML = h; setTimeout(() => $('#wx,#wa')?.focus?.({ preventScroll: true }), 30);
}
function wpMiss(msg) { WP.miss++; fb('hint', msg); }
function wpUnk(j) { const o = WP.unk[j]; if (o.i === 0) { $('#fb').innerHTML = ''; WP.step = 1; wpDraw(); } else { document.querySelector(`[data-wu="${j}"]`).classList.add('no'); wpMiss('그것도 가능하지만, 다른 양들이 이 양의 몇 배나 몇 더하기로 표현되는 것을 x로 두면 식이 쉬워져요.'); } }
function wpEq(j) { const o = WP.eq[j]; if (o.i === 0) { $('#fb').innerHTML = ''; WP.step = 2; wpDraw(); } else { document.querySelector(`[data-we="${j}"]`).classList.add('no'); wpMiss('문장을 한 구절씩 식과 비교해 봐요. "gave"는 한쪽은 빼고 다른 쪽은 더해요. "the rest", "remainder"는 남은 부분이에요.'); } }
function wpNum(which) { const p = WP.p, v = parseNum($(which === 'x' ? '#wx' : '#wa').value); if (isNaN(v)) return; const a = which === 'x' ? p.x : p.ans; if (same(v, a)) { $('#fb').innerHTML = ''; WP.step++; wpDraw(); } else wpMiss(which === 'x' ? '식을 한 단계씩 정리해 봐요. 같은 수를 양쪽에 더하거나 빼도 돼요.' : (same(v, p.x) ? `x에서 멈췄어요. 묻는 것은 "${p.ansLabel}"이에요.` : '묻는 것을 x로 다시 나타내 봐요.')); }
function wpDone() { const ok = true, clean = WP.miss === 0; if (SESSION.kind === 'plan') { day().n++; day().c++; } updateSkill('a_wp', { ok, clean, conf: 'sure' }, SESSION.kind === 'plan' ? 'focus' : 'free'); save(); updCoins(); nextTask(); }

/* ---------------- concept cards ---------------- */
const CARDS = {
  cc_circle: { title: '원의 넓이와 둘레 (π = 22/7)', html: () => `<p>원 둘레 = 2 × π × r, 넓이 = π × r × r. 싱가포르 시험은 π = 22/7 또는 3.14를 줘요. 반지름이 7의 배수면 22/7이 깔끔하게 약분돼요.</p><label>반지름 r = <b id="cr-v">7</b> cm<input type="range" id="cr" min="7" max="28" step="7" value="7"></label><div class="row"><button class="chip on" data-part="1">원</button><button class="chip" data-part="0.5">반원</button><button class="chip" data-part="0.25">사분원</button></div><div id="cr-fig"></div><div id="cr-out" class="sol"></div>`,
    bind: () => { let part = 1; const draw = () => { const r = +$('#cr').value; $('#cr-v').textContent = r; const A = 22 / 7 * r * r * part, arc = 44 / 7 * r * part, P = part === 1 ? arc : part === 0.5 ? arc + 2 * r : arc + 2 * r; const R0 = 40 + r * 3; const sweep = part === 1 ? `<circle cx="180" cy="130" r="${R0}" class="fs"/>` : part === 0.5 ? `<path d="M${180 - R0} 130 A${R0} ${R0} 0 0 1 ${180 + R0} 130 Z" class="fs"/>` : `<path d="M180 130 L180 ${130 - R0} A${R0} ${R0} 0 0 1 ${180 + R0} 130 Z" class="fs"/>`; $('#cr-fig').innerHTML = `<svg viewBox="0 0 360 260" class="pfig" style="max-width:360px">${sweep}<line x1="180" y1="130" x2="${180 + R0}" y2="130" class="fk"/><text x="${180 + R0 / 2}" y="122" text-anchor="middle" class="fl">r = ${r}</text></svg>`; $('#cr-out').textContent = `넓이 = ${part === 1 ? '' : part === 0.5 ? '1/2 × ' : '1/4 × '}22/7 × ${r} × ${r} = ${fmt(A)} cm²\n둘레 = ${part === 1 ? '' : part === 0.5 ? '1/2 × ' : '1/4 × '}2 × 22/7 × ${r}${part === 1 ? '' : ` + ${2 * r} (곧은 변)`} = ${fmt(P)} cm`; }; $('#cr').oninput = draw; document.querySelectorAll('[data-part]').forEach(b => b.onclick = () => { part = +b.dataset.part; document.querySelectorAll('[data-part]').forEach(x => x.classList.toggle('on', x === b)); draw(); }); draw(); } },
  cc_volume: { title: '부피와 들이: 1 L = 1000 cm³', html: () => `<p>가로 10 cm, 세로 10 cm, 높이 10 cm 상자에 물을 가득 채우면 1 L예요. 그래서 cm³를 1000으로 나누면 L가 돼요. 높이를 구할 때는 부피 ÷ 밑넓이.</p><label>물 높이 <b id="vh-v">10</b> cm<input type="range" id="vh" min="0" max="30" value="10"></label><div id="v-fig"></div><div class="sol" id="v-out"></div>`,
    bind: () => { const draw = () => { const h = +$('#vh').value; $('#vh-v').textContent = h; const V = 40 * 25 * h; $('#v-fig').innerHTML = `<svg viewBox="0 0 300 200" class="pfig" style="max-width:340px"><rect x="40" y="${170 - h * 4.5}" width="160" height="${h * 4.5}" class="fwt"/><path d="M40 35 L200 35 L240 15 L80 15 Z M40 35 V170 H200 V35 M200 170 L240 150 V15" class="fk"/><text x="120" y="190" text-anchor="middle" class="fl">40 cm</text><text x="246" y="165" class="fl">25 cm</text></svg>`; $('#v-out').textContent = `부피 = 40 × 25 × ${h} = ${V} cm³\n들이 = ${V} ÷ 1000 = ${fmt(V / 1000)} L\n거꾸로: ${fmt(V / 1000)} L → ${V} cm³ ÷ (40 × 25) = ${h} cm`; }; $('#vh').oninput = draw; draw(); } },
  cc_unit: { title: '한쪽만 변하는 비: 변하지 않는 쪽 단위 맞추기', html: () => `<p>Ken : Lim = 2 : 3 이었는데 Ken이 스티커를 더 사서 4 : 5 가 됐어요. Lim은 그대로예요. 그대로인 Lim의 단위 수를 같게 만들면 Ken의 변화가 보여요.</p><div id="u-fig"></div><button class="btn" id="u-go">Lim을 15단위로 맞추기</button><p class="sol" id="u-out">2 : 3 과 4 : 5 는 단위 크기가 달라서 바로 비교할 수 없어요.</p>`,
    bind: () => { let st = 0; const bar = (y, n, tot, c) => Array.from({ length: n }, (_, i) => `<rect x="${70 + i * (280 / tot)}" y="${y}" width="${280 / tot - 2}" height="22" rx="3" fill="${c}"/>`).join(''); const draw = () => { const T = st ? 15 : 5; $('#u-fig').innerHTML = `<svg viewBox="0 0 360 150" class="pfig" style="max-width:420px"><text x="0" y="22" class="fl">전 Ken</text>${bar(6, st ? 10 : 2, T, '#d23c22')}<text x="0" y="52" class="fl">전 Lim</text>${bar(36, st ? 15 : 3, T, '#2e7d4f')}<text x="0" y="96" class="fl">후 Ken</text>${bar(80, st ? 12 : 4, T, '#d23c22')}<text x="0" y="126" class="fl">후 Lim</text>${bar(110, st ? 15 : 5, T, '#2e7d4f')}</svg>`; }; $('#u-go').onclick = () => { st = 1; draw(); $('#u-out').textContent = '2 : 3 = 10 : 15,  4 : 5 = 12 : 15\nLim은 15단위 그대로, Ken은 10 → 12단위\n늘어난 2단위 = 산 스티커 수 → 1단위를 구하면 끝'; }; draw(); } },
  cc_rect: { title: '직사각형 세기: 선 2개 + 선 2개', html: () => `<p>직사각형 하나는 세로선 2개와 가로선 2개를 고르면 딱 하나 정해져요. 세로선 2개와 가로선 2개를 눌러 봐요.</p><div id="g-fig"></div><p class="sol" id="g-out"></p>`,
    bind: () => { const m = 3, n = 4, c = 60, sel = { v: [], h: [] }; const draw = () => { let s = ''; for (let i = 0; i <= n; i++) s += `<line x1="${20 + i * c}" y1="20" x2="${20 + i * c}" y2="${20 + m * c}" stroke="${sel.v.includes(i) ? '#d23c22' : 'currentColor'}" stroke-width="${sel.v.includes(i) ? 6 : 2}"/><rect x="${10 + i * c}" y="0" width="20" height="${m * c + 40}" fill="transparent" data-v="${i}" style="cursor:pointer"/>`; for (let j = 0; j <= m; j++) s += `<line x1="20" y1="${20 + j * c}" x2="${20 + n * c}" y2="${20 + j * c}" stroke="${sel.h.includes(j) ? '#2e7d4f' : 'currentColor'}" stroke-width="${sel.h.includes(j) ? 6 : 2}"/><rect x="0" y="${10 + j * c}" width="${n * c + 40}" height="20" fill="transparent" data-h="${j}" style="cursor:pointer"/>`; let hl = ''; if (sel.v.length === 2 && sel.h.length === 2) { const [a, b] = sel.v.slice().sort((x, y) => x - y), [p, q] = sel.h.slice().sort((x, y) => x - y); hl = `<rect x="${20 + a * c}" y="${20 + p * c}" width="${(b - a) * c}" height="${(q - p) * c}" fill="#ffc53d" fill-opacity=".45"/>`; } $('#g-fig').innerHTML = `<svg viewBox="0 0 ${n * c + 40} ${m * c + 40}" class="pfig" style="max-width:380px;color:var(--ink)">${hl}${s}</svg>`; $('#g-out').textContent = `세로선 ${n + 1}개 중 2개: ${(n + 1) * n / 2}가지\n가로선 ${m + 1}개 중 2개: ${(m + 1) * m / 2}가지\n직사각형 = ${(n + 1) * n / 2} × ${(m + 1) * m / 2} = ${(n + 1) * n / 2 * (m + 1) * m / 2}개`; }; $('#g-fig').onclick = e => { const v = e.target.dataset.v, h = e.target.dataset.h; const tog = (arr, x) => { const i = arr.indexOf(x); if (i >= 0) arr.splice(i, 1); else { arr.push(x); if (arr.length > 2) arr.shift(); } }; if (v != null) tog(sel.v, +v); if (h != null) tog(sel.h, +h); draw(); }; draw(); } },
  cc_clock: { title: '시계: 분침은 6°, 시침은 0.5° (1분에)', html: () => `<p>분침은 1분에 6°, 시침은 1분에 0.5° 움직여요. 그래서 분침은 1분에 5.5°씩 시침을 따라잡아요. 12시간 동안 분침은 시침을 11번 따라잡아요. 따라잡을 때마다 직각이 2번 생겨서 12시간에 직각은 22번, 겹침은 11번이에요.</p><label>시각 <b id="ck-v">3:00</b><input type="range" id="ck" min="0" max="719" value="180"></label><div id="ck-fig" style="text-align:center"></div><p class="sol" id="ck-out"></p>`,
    bind: () => { const draw = () => { const t = +$('#ck').value, h = Math.floor(t / 60), m = t % 60; $('#ck-v').textContent = `${h || 12}:${pad(m)}`; let a = Math.abs(30 * h - 5.5 * m); if (a > 180) a = 360 - a; const ah = (h + m / 60) * 30 * Math.PI / 180, am = m * 6 * Math.PI / 180; $('#ck-fig').innerHTML = `<svg viewBox="0 0 160 160" class="pfig" style="max-width:220px;margin:auto"><circle cx="80" cy="80" r="66" class="fs"/><line x1="80" y1="80" x2="${80 + 34 * Math.sin(ah)}" y2="${80 - 34 * Math.cos(ah)}" class="fk" stroke-width="6"/><line x1="80" y1="80" x2="${80 + 54 * Math.sin(am)}" y2="${80 - 54 * Math.cos(am)}" class="fk" stroke-width="3"/></svg>`; $('#ck-out').textContent = `시침 = 30 × ${h} + 0.5 × ${m} = ${30 * h + 0.5 * m}°\n분침 = 6 × ${m} = ${6 * m}°\n사이 각 = ${fmt(a)}°${Math.abs(a - 90) < 1 ? '  ← 직각!' : ''}`; }; $('#ck').oninput = draw; draw(); } },
  cc_check: { title: '묻는 것 확인과 검산 습관', html: () => `<p>진단 평가에서 4문제는 풀이를 거의 다 해 놓고 마지막에 놓쳤어요. 고쳤다면 9점을 더 받을 수 있었어요.</p><div class="card stack"><p><b>예:</b> 닭과 토끼 문제에서 토끼 12마리를 구하고 "닭의 수"를 묻는 질문에 토끼 수를 답함</p><p><b>예:</b> 연속하는 짝수인데 홀수를 답함</p><p><b>예:</b> "가장 작은 수"를 묻는데 조건만 맞는 큰 수를 답함</p></div><p><b>매 문제 3초 습관</b></p><ol><li>풀기 전에: 질문 문장에 밑줄. 무엇을 구하나요?</li><li>답 쓰기 전에: 내가 구한 값이 그것인가요?</li><li>답 쓴 뒤에: 조건(짝수, 가장 작은, 단위)을 다시 확인</li></ol>`, bind: () => { } }
};
function renderCard(t, head) {
  const c = CARDS[t.id];
  $('#main').innerHTML = `${head}<div class="ticket stack cc"><span class="badge">개념 카드</span><h2>${esc(c.title)}</h2>${c.html()}<div class="row"><button class="btn g" data-act="cardok">알겠어요</button></div></div>`;
  c.bind();
}

/* ---------------- map, review, words ---------------- */
function renderMap() {
  $('#main').innerHTML = `<h1 style="margin-bottom:6px">실력 지도</h1><p class="mute">단원을 누르면 그 단원만 5문제 연습해요. 색이 진할수록 잘하는 단원이에요.</p><div class="card" style="margin:12px 0"><div class="row" style="justify-content:space-between"><h3>생각 연습</h3><button class="btn alt" data-act="strats">전략 도감</button></div><p class="small mute">답보다 생각의 흐름을 연습해요: 묻는 것 확인 → 방법 고르기 → 순서 계획 → 풀기 → 핵심 정리.</p><div class="row" style="margin-top:8px"><button class="btn" data-act="thfull">생각 4단계 2문제</button><button class="btn y" data-act="thsprint">전략 고르기 5문제</button><button class="btn alt" data-act="thfix">틀린 풀이 찾기 3문제</button></div></div>${AREAS.map(([a, name]) => `<section class="area"><h3>${name}</h3><div class="skills">${SK.filter(s => s.area === a).map(s => { const x = sk(s.id); return `<button class="sk" data-free="${s.id}"><b>${esc(s.name)}</b><span class="row" style="gap:6px"><span class="badge lv${x.lv}">${LV[x.lv]}</span><span class="small mute">L${x.d}${x.n ? ` · ${x.c}/${x.n}` : ''}</span></span><span class="bar"><i style="width:${x.lv * 25}%"></i></span>${s.card ? `<span class="small" data-cardview="${s.card}" style="color:var(--tom)">개념 카드 보기</span>` : ''}</button>`; }).join('')}</div></section>`).join('')}`;
}
function renderReview() {
  const due = dueReviews(), later = S.reviews.filter(r => r.due > dk()).sort((a, b) => a.due < b.due ? -1 : 1);
  const row = r => `<tr><td>${esc(SKM[r.sk]?.name)}</td><td>${r.err ? ERR[r.err] || '' : ''}</td><td class="n">${r.due.slice(5).replace('-', '/')}</td><td class="n">${r.ok}/2</td></tr>`;
  $('#main').innerHTML = `<div class="grid2"><div class="card stack"><h1>오답노트</h1><p>오늘 복습할 문제 <b>${due.length}</b>개 · 졸업한 문제 <b>${S.grad || 0}</b>개</p><p class="small mute">처음엔 같은 문제를, 그다음부터는 숫자만 바뀐 쌍둥이 문제를 풀어요. 두 번 연속 맞히면 졸업하고 8코인을 받아요.</p>${due.length ? '<button class="btn" data-act="startreview">오늘 복습 시작</button>' : '<p>오늘은 복습할 문제가 없어요.</p>'}</div>
  <div class="card"><h3>기다리는 문제</h3>${S.reviews.length ? `<div class="scroll"><table><thead><tr><th>단원</th><th>틀린 이유</th><th class="n">복습일</th><th class="n">연속</th></tr></thead><tbody>${due.concat(later).map(row).join('')}</tbody></table></div>` : '<p class="mute">아직 없어요.</p>'}</div></div><div class="card stack" style="margin-top:18px"><div class="row" style="justify-content:space-between"><h3>생각 노트</h3><button class="btn alt" data-act="strats">전략 도감</button></div><p class="small mute">생각 4단계에서 내가 쓴 핵심 문장이에요. 시험 전에 훑어 읽으면 좋아요.</p>${noteList(30)}</div>`;
}
function renderWords() {
  const q = (document.querySelector('#wq')?.value || '').toLowerCase();
  $('#main').innerHTML = `<h1>수학 용어 사전</h1><p class="mute">문제 속 밑줄 친 단어를 누르면 뜻이 나와요. 별표를 누르면 내 단어장에 저장돼요.</p><input type="text" id="wq" placeholder="찾기 (영어나 한국어)" value="${esc(q)}" style="max-width:360px;margin:10px 0"><div class="scroll"><table><thead><tr><th></th><th>English</th><th>한국어</th><th>예시</th></tr></thead><tbody>${Object.entries(GL).filter(([e, [k]]) => !q || e.toLowerCase().includes(q) || k.includes(q)).sort((a, b) => (S.words.includes(b[0]) - S.words.includes(a[0])) || a[0].localeCompare(b[0])).map(([e, [k, ex]]) => `<tr><td><button class="chip ${S.words.includes(e) ? 'on' : ''}" data-star="${esc(e)}" aria-label="단어장">★</button></td><td><b>${esc(e)}</b></td><td>${esc(k)}</td><td class="small mute">${esc(ex)}</td></tr>`).join('')}</tbody></table></div>`;
  $('#wq').oninput = () => { const pos = $('#wq').selectionStart; renderWords(); $('#wq').focus(); $('#wq').setSelectionRange(pos, pos); };
}
function termSheet(w) { const lw = w.toLowerCase(), ks = Object.keys(GL).sort((a, b) => b.length - a.length); const key = ks.find(k => lw === k.toLowerCase()) || ks.find(k => lw.startsWith(k.toLowerCase())) || w; const g = GL[key]; sheet(`<div class="stack"><h2>${esc(key)}</h2><p style="font-size:20px">${g ? esc(g[0]) : '사전에 없는 단어예요'}</p>${g && g[1] ? `<p class="mute">${esc(g[1])}</p>` : ''}<div class="row"><button class="btn alt" data-star="${esc(key)}" data-close>${S.words.includes(key) ? '단어장에 있어요' : '단어장에 저장'}</button><button class="btn" data-close>닫기</button></div></div>`); }

/* ---------------- admin ---------------- */
let adminOK = false;
// forgotten admin PIN: prove the parent with the family sync account (existing account only), then set a new PIN
function pinReset() {
  document.querySelector('.sheet')?.remove();
  if (!window.CLOUD) return toast('인터넷에 연결된 뒤 다시 해 주세요');
  sheet(`<div class="stack"><h2>관리자 PIN 다시 정하기</h2><p class="small mute">보호자 확인을 위해 가족 동기화 계정의 이메일과 비밀번호를 넣어 주세요. 확인되면 새 PIN을 정하고, 이 기기는 그 계정으로 동기화돼요.</p>
  <label>이메일<input type="email" id="pr-mail" autocomplete="username" value="${esc(cloudUser?.email || '')}"></label><label>비밀번호<input type="password" id="pr-pw" autocomplete="current-password"></label>
  <label>새 관리자 PIN (숫자 4자리)<input type="password" id="pr-pin" inputmode="numeric" maxlength="4" autocomplete="off"></label><p id="pr-err" class="small" style="color:var(--tom)"></p>
  <div class="row"><button class="btn" id="pr-go">확인하고 바꾸기</button><button class="btn alt" data-close>취소</button></div></div>`, d => {
    $('#pr-go').onclick = async () => {
      const m = $('#pr-mail').value.trim(), pw = $('#pr-pw').value, pin = $('#pr-pin').value, er = $('#pr-err');
      if (!/^\d{4}$/.test(pin)) { er.textContent = '새 PIN은 숫자 4자리로 넣어 주세요.'; return; }
      if (!m || !pw) { er.textContent = '이메일과 비밀번호를 넣어 주세요.'; return; }
      er.textContent = '확인하는 중…';
      try { await CLOUD.verifyEmail(m, pw); } catch (e) { er.textContent = ['auth/invalid-credential', 'auth/wrong-password', 'auth/user-not-found', 'auth/invalid-login-credentials'].includes(e?.code) ? '이메일이나 비밀번호가 맞지 않아요.' : authErr(e); return; }
      S.admin = pin; adminOK = true; save(); d.remove(); toast('새 관리자 PIN을 저장했어요'); go('admin');
    };
  });
}
function openAdmin() { if (adminOK) return go('admin'); sheet(`<div class="stack"><h2>관리자 PIN</h2><input type="password" id="apin" inputmode="numeric" maxlength="4" autocomplete="off"><p id="aerr" class="small" style="color:var(--tom)"></p><div class="row"><button class="btn" id="ago">열기</button><button class="btn alt" data-close>취소</button></div><button class="btn alt" data-act="pinreset" style="align-self:flex-start">PIN을 잊었어요</button></div>`, d => { const tryIt = () => { if ($('#apin').value === S.admin) { adminOK = true; d.remove(); go('admin'); } else $('#aerr').textContent = 'PIN이 맞지 않아요.'; }; $('#ago').onclick = tryIt; $('#apin').onkeydown = e => { if (e.key === 'Enter') tryIt(); }; setTimeout(() => $('#apin').focus(), 50); }); }
function thinkAdmin(rows) {
  const z = { sn: 0, sc: 0, on: 0, oc: 0, en: 0, ec: 0, pn: 0, pc: 0, tn: 0 }; rows.forEach(([, d]) => { const h = d.th || {}; for (const k in z) z[k] += h[k] || 0; });
  const pct = (c, n) => n ? `${Math.round(c / n * 100)}% (${c}/${n})` : '-';
  const lv = Object.entries(S.think || {}).filter(([id]) => SKM[id] && TH[id]).map(([id, x]) => `<span class="badge" style="margin:2px">${esc(SKM[id].name)}: ${TL[x.tl]}</span>`).join('');
  return `<div class="card stack"><h3>생각 흐름 (최근 14일)</h3><table><tbody><tr><td>생각 4단계 문제</td><td class="n">${z.tn}개</td></tr><tr><td>방법 고르기, 첫 번에 맞힘</td><td class="n">${pct(z.sc + z.pc, z.sn + z.pn)}</td></tr><tr><td>풀이 순서 계획, 첫 번에 맞힘</td><td class="n">${pct(z.oc, z.on)}</td></tr><tr><td>틀린 풀이 찾기, 첫 번에 맞힘</td><td class="n">${pct(z.ec, z.en)}</td></tr></tbody></table>
  ${lv ? `<div><div class="small mute">단원별 안내 단계 (잘하면 안내가 줄어요)</div>${lv}</div>` : ''}<div><b>생각 노트 (최근 8개)</b>${noteList(8)}</div>${(S.voice || []).length ? `<div><b>말로 설명하기 (최근 5개)</b>${S.voice.slice(0, 5).map(v => `<div class="small" style="padding:6px 0;border-bottom:1px dashed var(--line)">${v.d.slice(5)} · ${esc(SKM[v.sk]?.name || v.sk)} · 핵심어 ${v.hit.length}/${v.hit.length + v.miss.length}<br>${esc(v.txt)}</div>`).join('')}</div>` : ''}
  <p class="small mute">주 1회 10분: 생각 노트에서 하나를 골라 아이가 영어로 풀이를 설명하게 해 주세요. "왜 그 방법을 골랐어?", "다른 방법은?"을 물어보면 좋아요. NUS High 캠프는 풀이 이유를 말로 설명하는 힘을 봐요.</p></div>`;
}
function cloudCard() {
  const t = cloudAt ? new Date(cloudAt).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }) : '';
  return `<div class="card stack"><h3>기기 사이 동기화</h3>${cloudUser ? `<p class="small">동기화 계정: <b>${esc(cloudUser.email || '')}</b>${t ? ` · 마지막 동기화 ${t}` : ''}</p><p class="small mute">이 계정으로 로그인한 기기끼리 학습 기록, 코인, 피자 가게가 자동으로 맞춰져요. 인터넷이 끊겨도 이 기기에 먼저 저장하고, 연결되면 보내요.</p><div class="row"><button class="btn" data-act="cloudsync">지금 동기화</button><button class="btn alt" data-act="cloudout">로그아웃</button></div>` : `<p class="small mute">동기화 계정으로 로그인하면 기록이 클라우드에 저장되고, 같은 계정으로 로그인한 다른 기기(보호자 휴대폰 등)에서도 볼 수 있어요. 이 기기 기록은 클라우드 기록과 합쳐져요.</p>${loginForm()}`}${cloudMsg ? `<p class="small" style="color:var(--tom)">${esc(cloudMsg)}</p>` : ''}</div>`;
}
function renderAdmin() {
  if (!adminOK || PREVIEW) { view = 'home'; return shell(); }
  const keys = Array.from({ length: 14 }, (_, i) => addDays(dk(), -i)), rows = keys.map(k => [k, S.days[k]]).filter(([, d]) => d && (d.n || d.mode));
  const tot = rows.reduce((a, [, d]) => ({ n: a.n + d.n, c: a.c + d.c, sec: a.sec + d.sec, h: a.h + d.hints }), { n: 0, c: 0, sec: 0, h: 0 });
  const errs = {}; rows.forEach(([, d]) => Object.entries(d.err || {}).forEach(([k, v]) => errs[k] = (errs[k] || 0) + v));
  const area = AREAS.map(([a, n]) => { const ss = SK.filter(s => s.area === a).map(s => sk(s.id)); const N = ss.reduce((x, s) => x + s.n, 0), C = ss.reduce((x, s) => x + s.c, 0); return [n, N, C]; });
  const weak = SK.slice().sort((a, b) => (sk(a.id).lv - sk(b.id).lv) || ((sk(a.id).c / (sk(a.id).n || 1)) - (sk(b.id).c / (sk(b.id).n || 1)))).slice(0, 3);
  $('#main').innerHTML = `<div class="row" style="justify-content:space-between"><h1>관리자 리포트</h1><button class="btn alt" data-act="adminout">잠그기</button></div>
  <p class="mute">${esc(S.learner)} · 최근 14일 · 기록 저장: ${store === 'cloud' ? '클라우드 (기기 사이 동기화)' : '이 기기 브라우저만'}</p>
  <div class="grid2" style="margin-top:12px"><div class="stack"><div class="card"><h3>최근 14일</h3><div class="row" style="margin:10px 0;gap:22px"><div><div class="dsp" style="font-size:30px">${Math.round(tot.sec / 60)}분</div><span class="small mute">학습 시간</span></div><div><div class="dsp" style="font-size:30px">${tot.n}</div><span class="small mute">문제</span></div><div><div class="dsp" style="font-size:30px">${tot.n ? Math.round(tot.c / tot.n * 100) : 0}%</div><span class="small mute">정답률</span></div><div><div class="dsp" style="font-size:30px">${streakView()}일</div><span class="small mute">연속 (최고 ${S.streak.best})</span></div></div>
  <div class="scroll"><table><thead><tr><th>날짜</th><th>모드</th><th class="n">분</th><th class="n">문제</th><th class="n">정답</th><th class="n">힌트</th><th>완료</th></tr></thead><tbody>${rows.map(([k, d]) => `<tr><td>${k.slice(5)}</td><td>${d.mode === 'ext' || d.ext ? '확장' : d.mode ? '기본' : ''}</td><td class="n">${Math.round(d.sec / 60)}</td><td class="n">${d.n}</td><td class="n">${d.c}</td><td class="n">${d.hints}</td><td>${d.done ? '완료' : ''}</td></tr>`).join('') || '<tr><td colspan="7" class="mute">아직 기록이 없어요</td></tr>'}</tbody></table></div></div>
  <div class="card"><h3>영역별 정답률 (전체 기간)</h3>${area.map(([n, N, C]) => `<div style="margin-top:10px"><div class="row" style="justify-content:space-between"><span>${n}</span><span class="small mute">${N ? Math.round(C / N * 100) + '% · ' + C + '/' + N : '아직 없음'}</span></div><div class="bar"><i style="width:${N ? C / N * 100 : 0}%"></i></div></div>`).join('')}</div>
  <div class="card"><h3>틀린 이유 (최근 14일)</h3>${Object.keys(ERR).map(k => `<div class="row" style="justify-content:space-between;padding:4px 0"><span>${ERR[k]}</span><b>${errs[k] || 0}</b></div>`).join('')}<div class="row" style="justify-content:space-between;padding:4px 0"><span>묻는 것 확인에서 다시 읽음</span><b>${errs.askMiss || 0}</b></div></div></div>
  <div class="stack"><div class="card"><h3>약한 단원 3개</h3><ol>${weak.map(s => `<li>${esc(s.name)} <span class="badge lv${sk(s.id).lv}">${LV[sk(s.id).lv]}</span></li>`).join('')}</ol><p class="small mute">이번 주 집중: ${weekFocus().map(id => esc(SKM[id].name)).join(', ')}</p></div>
  <div class="card"><h3>단원별 수준 조정</h3><div class="scroll"><table><thead><tr><th>단원</th><th>숙련도</th><th>난이도</th></tr></thead><tbody>${SK.map(s => `<tr><td class="small">${esc(s.name)}</td><td><select data-alv="${s.id}" style="min-height:40px;font-size:15px">${LV.map((l, i) => `<option value="${i}" ${sk(s.id).lv === i ? 'selected' : ''}>${l}</option>`).join('')}</select></td><td><select data-ad="${s.id}" style="min-height:40px;font-size:15px">${[1, 2, 3, 4].map(i => `<option ${sk(s.id).d === i ? 'selected' : ''}>${i}</option>`).join('')}</select></td></tr>`).join('')}</tbody></table></div></div>
  <div class="card stack"><h3>설정</h3><label>게임 시간 (분)<select id="ag">${[5, 6, 7, 8, 9, 10].map(m => `<option ${S.gameMin === m ? 'selected' : ''}>${m}</option>`).join('')}</select></label><label>학습자 암호 바꾸기<input type="password" id="apw" inputmode="numeric" maxlength="4" placeholder="숫자 4자리"></label><label>관리자 PIN 바꾸기<input type="password" id="aad" inputmode="numeric" maxlength="4" placeholder="숫자 4자리"></label><label>코인 조정 (+/−)<input type="text" id="acoin" inputmode="numeric" placeholder="예: 20 또는 -10"></label><label>가게 돈 조정 (+/−) <span class="small mute">지금 ${PizzaGame.money(S.biz.money)}</span><input type="text" id="amoney" inputmode="numeric" placeholder="예: 5000 또는 -1000"></label><button class="btn" data-act="asave">설정 저장</button></div>
  ${PizzaGame.adminCard()}
  ${thinkAdmin(rows)}
  ${cloudCard()}
  <div class="card stack"><h3>백업 받기</h3><p class="small mute">아이가 보낸 백업 코드를 붙여 넣고 합치기를 누르면 이 기기 기록이 최신으로 바뀌어요. 날짜별 기록은 양쪽 모두 남아요.</p><textarea id="bkin" rows="3" placeholder="백업 코드를 붙여 넣기" style="font-size:12px"></textarea><div class="row"><button class="btn" data-act="bkmerge">합치기 (추천)</button><button class="btn alt" data-act="bkload">덮어쓰기</button></div><p class="small mute">이 기기 기록의 백업 코드</p><textarea id="bk" rows="2" readonly style="font-size:12px"></textarea><div class="row"><button class="btn alt" data-act="bkcopy">백업 코드 복사</button><button class="btn alt" data-act="bkfile">백업 파일로 저장</button><label class="btn alt" style="display:inline-block">백업 파일 불러오기 (합치기)<input type="file" id="bkf" accept=".json,.txt,application/json,text/plain" hidden data-act-change="bkfin"></label></div><p class="small mute">기록은 이 기기 브라우저에 저장돼요. 브라우저 데이터를 지우면 사라지니 가끔 백업 파일로 저장해 두세요.</p></div>
  <div class="card stack"><h3>보호자 도구</h3><p class="small mute">체험 모드에서는 학습 없이 피자 가게를 열고, 코인 500개와 다음 이사 비용보다 조금 많은 돈으로 업그레이드와 이사를 해 볼 수 있어요. 체험 중에 한 일은 저장되지 않아요.</p><button class="btn y" data-act="preview">피자 가게 체험하기</button><p class="small mute">학습 기록 초기화: 코인, 오답노트, 숙련도, 피자 가게 진행이 처음 상태(진단 결과 기준)로 돌아가요. 이름, 암호, PIN은 그대로예요.</p><button class="btn alt" data-act="wipe">학습 기록 초기화</button></div>
  <div class="card"><h3>코인 기록</h3><div class="scroll"><table><tbody>${S.coinLog.slice(0, 15).map(c => `<tr><td>${c.d.slice(5)}</td><td>${esc(c.why)}</td><td class="n">${c.n > 0 ? '+' : ''}${c.n}</td></tr>`).join('')}</tbody></table></div></div></div></div>`;
  $('#bk').value = btoa(unescape(encodeURIComponent(JSON.stringify(S))));
}
function adminSave() {
  S.gameMin = +$('#ag').value; const pw = $('#apw').value, ad = $('#aad').value, c = parseInt($('#acoin').value, 10);
  if (pw) { if (/^\d{4}$/.test(pw)) S.pw = pw; else return toast('암호는 숫자 4자리'); }
  if (ad) { if (/^\d{4}$/.test(ad)) S.admin = ad; else return toast('PIN은 숫자 4자리'); }
  if (c) { S.coins = Math.max(0, S.coins + c); S.coinLog.unshift({ id: 'c' + Date.now().toString(36) + rnd(1296).toString(36), d: dk(), n: c, why: '보호자 조정' }); }
  const mv = parseFloat(($('#amoney')?.value || '').replace(/[,\s]/g, '')); if (mv) { S.biz.money = Math.max(0, (S.biz.money || 0) + mv); }
  save(); toast('저장했어요'); shell();
}

/* ---------------- events ---------------- */
document.addEventListener('click', e => {
  const b = e.target.closest('button,[data-cardview],[data-v],[data-h]'); if (!b) return;
  const d = b.dataset;
  if (d.go) { if (b.closest('.sheet')) b.closest('.sheet').remove(); return go(d.go); }
  if (d.term) return termSheet(d.term);
  if (d.star) { const w = d.star; S.words = S.words.includes(w) ? S.words.filter(x => x !== w) : [...S.words, w]; save(); if (view === 'words' && !SESSION) renderWords(); return; }
  if (d.mode) { const D = day(); D.mode = d.mode; D.tasks = buildTasks(d.mode); D.i = 0; save(); return startPlan(); }
  if (d.cardview) { e.stopPropagation(); const c = CARDS[d.cardview]; return sheet(`<div class="stack cc"><h2>${esc(c.title)}</h2>${c.html()}<button class="btn" data-close>닫기</button></div>`, () => c.bind()); }
  if (d.free) { const id = d.free; if (id === 'a_wp') return startFree(Array.from({ length: 3 }, () => ({ t: 'wp', seed: seed() })), 'free'); return startFree(Array.from({ length: 5 }, () => ({ t: 'p', sk: id, ctx: 'free', seed: seed(), d: sk(id).d })), 'free'); }
  if (d.ask != null) return onAsk(+d.ask);
  if (d.chk != null) return onStep(+d.chk);
  if (d.sbc != null && P?.sb) { document.querySelectorAll('[data-sbt]').forEach(e => P.sb.pick[+e.dataset.sbt] = e.value); P.sb.pick[+d.sbc] = d.sbv; return sbDraw(); }
  if (d.ck != null) { P.checks[+d.ck] = !P.checks[+d.ck]; b.classList.toggle('ok', P.checks[+d.ck]); return updSubmit(); }
  if (d.sub) return onSubmit(d.sub);
  if (d.err) return recordErr(d.err);
  if (d.wu != null) return wpUnk(+d.wu);
  if (d.we != null) return wpEq(+d.we);
  if (d.tk != null) return thAsk(+d.tk);
  if (d.ts != null) return thStrat(+d.ts);
  if (d.to != null) return thOrder(+d.to);
  if (d.sp != null) return sprintPick(+d.sp);
  if (d.ex != null) return errxPick(+d.ex);
  if (d.rate != null) return rateIdea(+d.rate);
  if (d.alv || d.ad) return;
  switch (d.act) {
    case 'admin': return openAdmin();
    case 'adminout': adminOK = false; return go('home');
    case 'startplan': return startPlan();
    case 'more': { const D = day(); D.ext = true; D.tasks = D.tasks.concat(buildTasks('ext', true)); save(); return startPlan(); }
    case 'quit': SESSION = null; save(); return shell();
    case 'hint': return onHint();
    case 'next': return nextTask();
    case 'tnext': return thNext();
    case 'tsolve': return thSolve();
    case 'look': return lookBack();
    case 'kidea': return keyIdea();
    case 'sbcheck': return sbCheck();
    case 'sbnext': return rateIdea(P.sbRate);
    case 'kidok': return rateIdea(autoRate(P.kw || kwCheck(P.t.sk, P.idea)));
    case 'mic': return micToggle($('#miclang')?.value);
    case 'spnext': SP.i++; return drawSprint();
    case 'exans': return errxAns();
    case 'strats': return stratBook();
    case 'thsprint': return freeThink('sprint');
    case 'thfix': return freeThink('fix');
    case 'thfull': return freeThink('full');
    case 'clr': return $('#pad')?.clear?.();
    case 'fs': return toggleFs();
    case 'cardok': S.seen[SESSION.list[SESSION.i].id] = true; return nextTask();
    case 'wx': return wpNum('x');
    case 'wa': return wpNum('a');
    case 'wdone': return wpDone();
    case 'startreview': return startFree(dueReviews().map(r => ({ t: 'rv', rid: r.id })), 'review');
    case 'asave': return adminSave();
    case 'bkcopy': navigator.clipboard?.writeText($('#bk').value).then(() => toast('복사했어요'), () => { $('#bk').select(); toast('코드를 길게 눌러 복사해 주세요'); }); return;
    case 'bksend': return copyBackup();
    case 'cloudmail': return cloudMail();
    case 'pinreset': return pinReset();
    case 'cloudsheet': return sheet(`<div class="stack"><h2>동기화 계정으로 불러오기</h2>${loginForm()}<button class="btn alt" data-close>닫기</button></div>`);
    case 'cloudout': return sheet('<div class="stack"><h2>로그아웃할까요?</h2><p>이 기기 기록은 그대로 남지만, 다른 기기와 더 이상 맞춰지지 않아요.</p><div class="row"><button class="btn" id="coyes">로그아웃</button><button class="btn alt" data-close>취소</button></div></div>', d => { $('#coyes').onclick = () => { flush(); CLOUD.signOut(); d.remove(); toast('로그아웃했어요'); }; });
    case 'cloudsync': toast('동기화하는 중이에요'); dirty = true; return flush().then(() => pull(true)).then(() => toast(cloudMsg || '동기화했어요'));
    case 'bkfile': { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([backupCode()], { type: 'text/plain' })); a.download = `pizza-math-backup-${dk()}.txt`; document.body.appendChild(a); a.click(); a.remove(); S.lastBk = dk(); save(); toast('백업 파일을 저장했어요'); return; }
    case 'bkmerge': try { const o = readCode($('#bkin').value); S = mergeState(S, o); for (const x of SK) sk(x.id); PizzaGame.normalize(); save(); toast('합쳤어요'); shell(); } catch { toast('코드가 올바르지 않아요'); } return;
    case 'preview': PREVIEW = JSON.stringify(S); PizzaGame.startPreview(); { const D = day(); D.done = true; D.game = 0; } return go('shop');
    case 'endpreview': S = JSON.parse(PREVIEW); PREVIEW = null; return go('admin');
    case 'wipe': return sheet('<div class="stack"><h2>학습 기록을 초기화할까요?</h2><p>코인, 오답노트, 숙련도, 피자 가게 진행이 처음 상태로 돌아가요. 되돌릴 수 없어요.</p><div class="row"><button class="btn" id="wipeyes">초기화</button><button class="btn alt" data-close>취소</button></div></div>', d => { $('#wipeyes').onclick = () => { S = wipe(S); PizzaGame.normalize(); save(); d.remove(); toast('초기화했어요'); route(); }; });
    case 'bkload': try { const o = readCode($('#bkin').value); sheet('<div class="stack"><h2>백업을 불러올까요?</h2><p>지금 기록은 백업 내용으로 바뀌어요.</p><div class="row"><button class="btn" id="bkyes">불러오기</button><button class="btn alt" data-close>취소</button></div></div>', s => { $('#bkyes').onclick = () => { S = Object.assign(fresh(), o, { resetTok: RESET }); for (const x of SK) sk(x.id); PizzaGame.normalize(); save(); s.remove(); toast('불러왔어요'); shell(); }; }); } catch { toast('코드가 올바르지 않아요'); } return;
  }
});
document.addEventListener('change', e => { const d = e.target.dataset; if (d.actChange === 'bkfin' && e.target.files[0]) e.target.files[0].text().then(t => { try { const o = readCode(t); S = mergeState(S, o); for (const x of SK) sk(x.id); PizzaGame.normalize(); save(); toast('합쳤어요'); shell(); } catch { toast('파일이 올바르지 않아요'); } }); if (d.alv) { sk(d.alv).lv = +e.target.value; save(); } if (d.ad) { sk(d.ad).d = +e.target.value; save(); } });
document.addEventListener('keydown', e => { if (e.key !== 'Enter') return; if (e.target.id === 'ans') onSubmit('sure'); if (e.target.id === 'wx') wpNum('x'); if (e.target.id === 'wa') wpNum('a'); if (e.target.id === 'exa') errxAns(); if (e.target.closest?.('.st')) onStep(+e.target.closest('.st').dataset.st); });
document.addEventListener('pointerdown', e => { if (SESSION) tickTime(); }, { passive: true });

PizzaGame.init({
  state: () => S,                                   // object holding biz, coins, coinLog, shop, gameMin
  studied: k => !!S.days[k]?.done,                  // did the learner finish study on date k (YYYY-MM-DD)?
  played: () => day().game || 0,                    // game seconds used today
  addPlayed: () => { const D = day(); D.game = (D.game || 0) + 1; },
  progress: () => { const D = day(); return D.tasks.length ? Math.min(D.i, D.tasks.length) / D.tasks.length : 0; },
  preview: () => !!PREVIEW,                         // parent preview: free play, nothing saved
  active: () => view === 'shop' && !SESSION,        // shop screen is showing
  save, toast, sheet, coinsChanged: updCoins, rerender: () => shell(), goStudy: () => go('home')
});
boot();
}
