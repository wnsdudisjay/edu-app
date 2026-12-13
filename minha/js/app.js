/* 피자 수학 교실 주니어: grade 3 maths + science (Korean 2022 curriculum), 20 minutes a weekday, stickers and the shared pizza game (js/game.js). */
{
const { make } = window.GEN2;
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
const AREAS = [['math', '수학'], ['sci', '과학']];
const SK = [ // math in teaching order (3-1 then 3-2), science topics rotate one a week
  ['m_as3', 'math', '덧셈과 뺄셈 (세 자리 수)', '덧뺄'], ['m_plane', 'math', '평면도형 (선분, 각, 직각)', '도형'], ['m_div', 'math', '나눗셈', '나눗'], ['m_mul21', 'math', '곱셈 (두 자리 × 한 자리)', '곱셈'],
  ['m_lent', 'math', '길이와 시간 (mm, km, 초)', '길이'], ['m_fd', 'math', '분수와 소수', '분소'], ['m_mul3', 'math', '곱셈 (세 자리 × 한 자리, 두 자리 × 두 자리)', '곱셈2'], ['m_divr', 'math', '나눗셈 (나머지)', '나머지'],
  ['m_circle', 'math', '원 (반지름, 지름)', '원'], ['m_frac', 'math', '분수 (가분수, 대분수)', '분수'], ['m_vw', 'math', '들이와 무게 (L, mL, kg, g)', '들이'], ['m_data', 'math', '자료의 정리 (그림그래프)', '자료'],
  ['s_mat', 'sci', '물질의 성질', '물질'], ['s_cycle', 'sci', '동물의 한살이', '한살이'], ['s_mag', 'sci', '자석의 이용', '자석'], ['s_earth', 'sci', '지구의 모습', '지구'],
  ['s_ani', 'sci', '동물의 생활', '동물'], ['s_land', 'sci', '지표의 변화', '지표'], ['s_state', 'sci', '물질의 상태 (고체, 액체, 기체)', '상태'], ['s_sound', 'sci', '소리의 성질', '소리']
].map(([id, area, name, sh]) => ({ id, area, name, sh }));
const SKM = Object.fromEntries(SK.map(s => [s.id, s]));
const MATH = SK.filter(s => s.area === 'math'), SCI = SK.filter(s => s.area === 'sci');
const LV = ['시작 전', '시도함', '익숙함', '능숙함', '마스터'];
const SEC = { warm: '몸풀기', focus: '오늘의 수학', sci: '오늘의 과학', rv: '오답 복습', free: '연습' };

/* ---------------- stickers (64×64 drawings on a round white sticker) ---------------- */
const STK = [
  ['pep', 'pizza', '페퍼로니', '<circle cx="32" cy="32" r="18" fill="#c8321e"/><circle cx="25" cy="27" r="3.5" fill="#8f1f10"/><circle cx="38" cy="29" r="3" fill="#8f1f10"/><circle cx="30" cy="40" r="3.5" fill="#8f1f10"/><circle cx="40" cy="39" r="2" fill="#8f1f10"/>'],
  ['mush', 'pizza', '버섯', '<path d="M12 34 Q32 4 52 34 Z" fill="#b9784a"/><rect x="25" y="33" width="14" height="17" rx="5" fill="#f4e3c7" stroke="#b9784a" stroke-width="1.5"/><circle cx="24" cy="25" r="3" fill="#f4e3c7"/><circle cx="37" cy="21" r="2.5" fill="#f4e3c7"/>'],
  ['olive', 'pizza', '올리브', '<ellipse cx="32" cy="32" rx="17" ry="14" fill="#2b2b2b"/><ellipse cx="32" cy="32" rx="6" ry="5" fill="#fff"/><ellipse cx="26" cy="25" rx="4" ry="2" fill="#666"/>'],
  ['pepper', 'pizza', '피망', '<path d="M19 27 Q32 17 45 27 Q51 41 41 50 Q32 55 23 50 Q13 41 19 27Z" fill="#2e9d4f"/><rect x="30" y="12" width="4" height="11" rx="2" fill="#1d6b34"/><path d="M24 30 Q22 40 27 46" stroke="#7fd39a" stroke-width="3" fill="none" stroke-linecap="round"/>'],
  ['tomato', 'pizza', '토마토', '<circle cx="32" cy="35" r="17" fill="#e23b2a"/><path d="M32 18 L36 23 L42 21 L38 26 L32 25 L26 26 L22 21 L28 23Z" fill="#2e9d4f"/><circle cx="25" cy="30" r="3" fill="#f58a7c"/>'],
  ['cheese', 'pizza', '치즈', '<path d="M11 46 L53 46 L53 19 Z" fill="#ffc53d" stroke="#e0a21a" stroke-width="2" stroke-linejoin="round"/><circle cx="44" cy="35" r="4" fill="#e0a21a"/><circle cx="33" cy="41" r="2.5" fill="#e0a21a"/><circle cx="48" cy="26" r="2" fill="#e0a21a"/>'],
  ['basil', 'pizza', '바질', '<path d="M13 47 Q15 17 51 13 Q49 45 13 47Z" fill="#3a9a52"/><path d="M15 45 Q32 32 49 15" stroke="#1f6b35" stroke-width="2" fill="none"/>'],
  ['pine', 'pizza', '파인애플', '<path d="M24 20 L32 8 L40 20Z" fill="#2e9d4f"/><ellipse cx="32" cy="37" rx="14" ry="17" fill="#f6c744"/><path d="M21 28 L43 48 M43 28 L21 48 M18 38 L32 52 M46 38 L32 52 M24 22 L46 42 M40 22 L18 42" stroke="#c9931c" stroke-width="1.5"/>'],
  ['cat', 'animal', '고양이', '<path d="M15 28 L18 10 L28 20Z M49 28 L46 10 L36 20Z" fill="#f2a65a"/><circle cx="32" cy="34" r="18" fill="#f2a65a"/><circle cx="25" cy="31" r="2.5" fill="#2b2b2b"/><circle cx="39" cy="31" r="2.5" fill="#2b2b2b"/><path d="M30 37 L34 37 L32 40Z" fill="#e57373"/><path d="M14 36 L24 38 M14 42 L24 40 M50 36 L40 38 M50 42 L40 40" stroke="#7a4a1c" stroke-width="1.2"/>'],
  ['dog', 'animal', '강아지', '<circle cx="32" cy="34" r="17" fill="#d9a46c"/><ellipse cx="15" cy="32" rx="6" ry="12" fill="#8a5a2e"/><ellipse cx="49" cy="32" rx="6" ry="12" fill="#8a5a2e"/><ellipse cx="32" cy="41" rx="8" ry="6" fill="#f4e3c7"/><circle cx="26" cy="30" r="2.5" fill="#2b2b2b"/><circle cx="38" cy="30" r="2.5" fill="#2b2b2b"/><ellipse cx="32" cy="38" rx="3.5" ry="2.5" fill="#2b2b2b"/>'],
  ['frog', 'animal', '개구리', '<circle cx="22" cy="20" r="8" fill="#5cb85c"/><circle cx="42" cy="20" r="8" fill="#5cb85c"/><ellipse cx="32" cy="36" rx="20" ry="15" fill="#5cb85c"/><circle cx="22" cy="20" r="3.5" fill="#fff"/><circle cx="42" cy="20" r="3.5" fill="#fff"/><circle cx="22" cy="20" r="1.8" fill="#2b2b2b"/><circle cx="42" cy="20" r="1.8" fill="#2b2b2b"/><path d="M22 40 Q32 47 42 40" stroke="#1f6b35" stroke-width="2.5" fill="none" stroke-linecap="round"/>'],
  ['rabbit', 'animal', '토끼', '<ellipse cx="24" cy="16" rx="5" ry="13" fill="#f3f0ee" stroke="#d8cfc9"/><ellipse cx="40" cy="16" rx="5" ry="13" fill="#f3f0ee" stroke="#d8cfc9"/><ellipse cx="24" cy="16" rx="2" ry="9" fill="#f8b8c4"/><ellipse cx="40" cy="16" rx="2" ry="9" fill="#f8b8c4"/><circle cx="32" cy="38" r="15" fill="#f3f0ee" stroke="#d8cfc9"/><circle cx="27" cy="36" r="2.2" fill="#2b2b2b"/><circle cx="37" cy="36" r="2.2" fill="#2b2b2b"/><circle cx="32" cy="42" r="2" fill="#f08aa0"/>'],
  ['bear', 'animal', '곰', '<circle cx="18" cy="20" r="7" fill="#8a5a2e"/><circle cx="46" cy="20" r="7" fill="#8a5a2e"/><circle cx="32" cy="35" r="18" fill="#8a5a2e"/><ellipse cx="32" cy="41" rx="8" ry="6" fill="#d9a46c"/><circle cx="25" cy="31" r="2.5" fill="#2b2b2b"/><circle cx="39" cy="31" r="2.5" fill="#2b2b2b"/><ellipse cx="32" cy="38" rx="3" ry="2.2" fill="#2b2b2b"/>'],
  ['penguin', 'animal', '펭귄', '<ellipse cx="32" cy="34" rx="16" ry="21" fill="#26323a"/><ellipse cx="32" cy="38" rx="10" ry="15" fill="#fff"/><circle cx="27" cy="25" r="2.2" fill="#fff"/><circle cx="37" cy="25" r="2.2" fill="#fff"/><circle cx="27" cy="25" r="1" fill="#26323a"/><circle cx="37" cy="25" r="1" fill="#26323a"/><path d="M28 30 L36 30 L32 35Z" fill="#f39c12"/>'],
  ['owl', 'animal', '부엉이', '<path d="M16 22 L20 12 L26 18 L38 18 L44 12 L48 22 Q50 50 32 52 Q14 50 16 22Z" fill="#9c6b3c"/><circle cx="25" cy="28" r="7" fill="#fff"/><circle cx="39" cy="28" r="7" fill="#fff"/><circle cx="25" cy="28" r="3" fill="#2b2b2b"/><circle cx="39" cy="28" r="3" fill="#2b2b2b"/><path d="M29 34 L35 34 L32 39Z" fill="#f39c12"/><path d="M24 44 Q32 40 40 44" stroke="#f4e3c7" stroke-width="2" fill="none"/>'],
  ['fish', 'animal', '물고기', '<path d="M44 32 L56 22 L56 42Z" fill="#f39c12"/><ellipse cx="30" cy="32" rx="18" ry="12" fill="#f5a623"/><circle cx="21" cy="29" r="2.5" fill="#2b2b2b"/><path d="M30 22 Q34 32 30 42" stroke="#d35400" stroke-width="2" fill="none"/>'],
  ['rocket', 'space', '로켓', '<path d="M32 8 Q44 20 42 42 L22 42 Q20 20 32 8Z" fill="#eceff1" stroke="#90a4ae" stroke-width="1.5"/><circle cx="32" cy="25" r="5" fill="#4fc3f7" stroke="#0277bd" stroke-width="1.5"/><path d="M22 34 L14 46 L22 44Z M42 34 L50 46 L42 44Z" fill="#d23c22"/><path d="M26 42 L32 56 L38 42Z" fill="#ffc53d"/>'],
  ['moon', 'space', '달', '<circle cx="30" cy="32" r="19" fill="#ffd54a"/><circle cx="40" cy="26" r="16" fill="#fff"/><circle cx="22" cy="38" r="2.5" fill="#f0b90b"/><circle cx="27" cy="45" r="1.8" fill="#f0b90b"/>'],
  ['star', 'space', '별', '<polygon points="32,9 38.5,24 54,25 42,35 46,51 32,42 18,51 22,35 10,25 25.5,24" fill="#ffc53d" stroke="#e0a21a" stroke-width="1.5" stroke-linejoin="round"/>'],
  ['saturn', 'space', '토성', '<circle cx="32" cy="32" r="13" fill="#e8a64a"/><ellipse cx="32" cy="34" rx="24" ry="7" fill="none" stroke="#a0522d" stroke-width="3" transform="rotate(-15 32 34)"/><path d="M21 28 Q32 25 43 28" stroke="#c9822e" stroke-width="2" fill="none"/>'],
  ['comet', 'space', '혜성', '<path d="M42 22 L10 46 L18 50 Z" fill="#81d4fa"/><path d="M42 22 L14 40 L12 46Z" fill="#b3e5fc"/><circle cx="44" cy="20" r="9" fill="#4fc3f7" stroke="#0277bd" stroke-width="1.5"/>'],
  ['ufo', 'space', 'UFO', '<ellipse cx="32" cy="28" rx="10" ry="9" fill="#80deea" stroke="#00838f" stroke-width="1.5"/><ellipse cx="32" cy="36" rx="22" ry="8" fill="#90a4ae"/><circle cx="20" cy="37" r="2" fill="#ffc53d"/><circle cx="32" cy="39" r="2" fill="#ffc53d"/><circle cx="44" cy="37" r="2" fill="#ffc53d"/>'],
  ['earth', 'space', '지구', '<circle cx="32" cy="32" r="19" fill="#3b82c4"/><path d="M20 22 Q28 18 30 26 Q26 32 20 30Z M34 34 Q44 30 46 38 Q40 48 34 44Z M36 16 Q42 18 40 22Z" fill="#4caf50"/>'],
  ['astro', 'space', '우주인', '<circle cx="32" cy="30" r="17" fill="#eceff1" stroke="#90a4ae" stroke-width="2"/><rect x="21" y="22" width="22" height="15" rx="7" fill="#37474f"/><path d="M25 26 L30 26" stroke="#fff" stroke-width="2" stroke-linecap="round"/><rect x="22" y="46" width="20" height="8" rx="3" fill="#eceff1" stroke="#90a4ae" stroke-width="2"/>'],
  ['sun', 'weather', '해', '<g stroke="#f39c12" stroke-width="3" stroke-linecap="round"><path d="M32 6v8M32 50v8M6 32h8M50 32h8M13 13l6 6M45 45l6 6M13 51l6-6M45 19l6-6"/></g><circle cx="32" cy="32" r="13" fill="#ffc53d"/>'],
  ['cloud', 'weather', '구름', '<circle cx="24" cy="34" r="10" fill="#cfd8dc"/><circle cx="36" cy="28" r="13" fill="#cfd8dc"/><circle cx="45" cy="36" r="8" fill="#cfd8dc"/><rect x="16" y="34" width="36" height="10" rx="5" fill="#cfd8dc"/>'],
  ['rain', 'weather', '비', '<circle cx="24" cy="26" r="9" fill="#90a4ae"/><circle cx="36" cy="22" r="11" fill="#90a4ae"/><rect x="16" y="26" width="34" height="9" rx="4.5" fill="#90a4ae"/><g stroke="#3b82c4" stroke-width="3" stroke-linecap="round"><path d="M22 40l-3 7M32 40l-3 7M42 40l-3 7"/></g>'],
  ['snow', 'weather', '눈송이', '<g stroke="#4fc3f7" stroke-width="3" stroke-linecap="round"><path d="M32 12v40M15 22l34 20M15 42l34-20M28 15l4 4 4-4M28 49l4-4 4 4"/></g>'],
  ['rainbow', 'weather', '무지개', '<g fill="none" stroke-width="4"><path d="M10 44 A22 22 0 0 1 54 44" stroke="#e53935"/><path d="M14 44 A18 18 0 0 1 50 44" stroke="#fb8c00"/><path d="M18 44 A14 14 0 0 1 46 44" stroke="#fdd835"/><path d="M22 44 A10 10 0 0 1 42 44" stroke="#43a047"/><path d="M26 44 A6 6 0 0 1 38 44" stroke="#1e88e5"/></g>'],
  ['bolt', 'weather', '번개', '<polygon points="36,8 18,36 30,36 26,56 46,26 34,26 40,8" fill="#ffc53d" stroke="#e0a21a" stroke-width="1.5" stroke-linejoin="round"/>'],
  ['snowman', 'weather', '눈사람', '<circle cx="32" cy="42" r="12" fill="#fff" stroke="#b0bec5" stroke-width="1.5"/><circle cx="32" cy="24" r="9" fill="#fff" stroke="#b0bec5" stroke-width="1.5"/><rect x="25" y="9" width="14" height="8" fill="#37474f"/><rect x="22" y="16" width="20" height="3" fill="#37474f"/><path d="M32 25 L39 27 L32 28Z" fill="#f39c12"/><circle cx="29" cy="22" r="1.3" fill="#37474f"/><circle cx="35" cy="22" r="1.3" fill="#37474f"/>'],
  ['umbrella', 'weather', '우산', '<path d="M10 32 A22 22 0 0 1 54 32 Q48 28 43 32 Q37 28 32 32 Q27 28 21 32 Q15 28 10 32Z" fill="#d23c22"/><path d="M32 32 L32 50 Q32 55 27 55 Q23 55 23 51" stroke="#5d4037" stroke-width="3" fill="none" stroke-linecap="round"/>']
].map(([id, page, n, art]) => ({ id, page, n, art }));
const STKM = Object.fromEntries(STK.map(s => [s.id, s]));
const PAGES = [['pizza', '피자 토핑'], ['animal', '동물'], ['space', '우주'], ['weather', '날씨'], ['badge', '마스터 배지']];
const stkSvg = (s, shiny, gray) => `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="#fff" stroke="${shiny ? '#e0b100' : '#e5d6c6'}" stroke-width="${shiny ? 4 : 2}"/>${s.art}${shiny ? '<polygon points="53,4 55,10 61,12 55,14 53,20 51,14 45,12 51,10" fill="#ffd54a" stroke="#b7860b" stroke-width="1"/>' : ''}</svg>`;
const badgeSvg = sk => `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M22 4 L32 22 L42 4 Z" fill="${sk.area === 'sci' ? '#2e7d4f' : '#d23c22'}"/><circle cx="32" cy="37" r="22" fill="#ffc53d" stroke="#b7860b" stroke-width="3"/><circle cx="32" cy="37" r="16" fill="none" stroke="#fff3c4" stroke-width="2"/><text x="32" y="${sk.sh.length > 3 ? 41 : 43}" text-anchor="middle" font-family="Jua,sans-serif" font-size="${sk.sh.length > 3 ? 10 : 14}" fill="#5a3d00">${esc(sk.sh)}</text></svg>`;

/* ---------------- state & storage ---------------- */
let S = null, db = null, uid = null, store = 'local', saveTimer = null, saving = false, dirty = false, unlocked = false;
const APP = 'pizza-junior';
const LKEY = 'pizza-junior-v1';                    // not pizza-math-v1: the upper-grade app keeps its own records
const dbCol = id => 'data/users/' + id + '/lists/pizza-junior'; // private per person, apart from the upper-grade app's data/users/<id>
let PREVIEW = null;
const KEEP = ['setup', 'learner', 'pw', 'admin', 'gameMin', 'autoRead', 'gift'];
const GIFT_KEY = 'pizza-junior-gift'; // the one-time welcome gift (4 stickers + 100 coins) is also remembered outside the state, so a restore or reset never pays it twice
const newSkill = () => ({ lv: 0, d: 1, st: 0, cs: 0, cw: 0, n: 0, c: 0, mix: 0, last: '' });
const fresh = () => ({ v: 1, app: APP, setup: false, learner: '', pw: '', admin: '', gameMin: 7, autoRead: false, coins: 0, coinLog: [], streak: { n: 0, last: '', fr: 0, best: 0 }, shop: { name: '', theme: 0, chef: 0, own: [] }, onboard: false,
  skills: Object.fromEntries(SK.map(s => [s.id, newSkill()])), reviews: [], days: {}, week: { k: '', m: '', s: '' }, stk: {}, stkLog: [], badges: {}, biz: PizzaGame.BIZ0() });
const wipe = old => { const n = fresh(); KEEP.forEach(k => { if (old && old[k] !== undefined) n[k] = old[k]; }); return n; };
const sk = id => S.skills[id] || (S.skills[id] = newSkill());
const day = (k = dk()) => S.days[k] || (S.days[k] = { tasks: [], i: 0, n: 0, c: 0, hints: 0, sec: 0, done: false, game: 0, got: [] });
const lsGet = () => { try { const t = localStorage.getItem(LKEY); return t ? JSON.parse(t) : null; } catch { return null; } };
const lsSet = () => { try { localStorage.setItem(LKEY, JSON.stringify(S)); } catch { } };
function save() { if (PREVIEW) return; S.upd = Date.now(); dirty = true; lsSet(); clearTimeout(saveTimer); saveTimer = setTimeout(flush, 1500); }
async function flush() {
  if (!db || saving || !dirty || PREVIEW) return; saving = true; dirty = false;
  try { await db.collection(dbCol(uid)).doc('state').set(JSON.parse(JSON.stringify(S))); } catch (e) { dirty = true; }
  saving = false; if (dirty) saveTimer = setTimeout(flush, 3000);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
async function boot() {
  const local = lsGet();
  let got = null, decided = false;
  const timer = setTimeout(() => { if (!decided) { decided = true; start(local); } }, 10000);
  try {
    if (window.claude?.use) {
      const [d, u] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
      if (d && u) {
        const id = await u.id(); const snap = await d.collection(dbCol(id)).doc('state').get();
        if (snap.exists) { got = snap.data(); db = d; uid = id; store = 'cloud'; }
        else if (!snap.metadata?.fromCache) { db = d; uid = id; store = 'cloud'; }
      }
    }
  } catch (e) { }
  if (decided) return; decided = true; clearTimeout(timer);
  start(got ? JSON.parse(JSON.stringify(got)) : local, !got && local && store === 'cloud');
}
function start(data, pushLocal) {
  S = data && data.v && data.app === APP ? Object.assign(fresh(), data) : fresh();
  cleanSkills();
  const today = dk(); for (const k of Object.keys(S.days)) if (k < today && S.days[k].tasks?.length) S.days[k].tasks = [];
  if (pushLocal) save();
  window.claude?.hot?.snapshot?.(() => S);
  route();
}

/* ---------------- backup ---------------- */
const backupCode = () => btoa(unescape(encodeURIComponent(JSON.stringify(S))));
const readCode = t => { const o = JSON.parse(decodeURIComponent(escape(atob(String(t).replace(/\s+/g, ''))))); if (!o || !o.v) throw 0; if (o.app !== APP) throw 'other'; return o; };
const codeErr = e => toast(e === 'other' ? '이 앱(주니어)의 백업 코드가 아니에요. 고학년 앱 코드는 섞지 않아요' : '코드가 올바르지 않아요');
function copyBackup() {
  const code = backupCode(), done = () => { S.lastBk = dk(); save(); toast('복사했어요. 보호자에게 메신저로 보내 주세요'); if (view === 'home' && !SESSION) shell(); };
  const fallback = () => sheet(`<div class="stack"><h2>백업 코드</h2><p class="small">아래 코드를 길게 눌러 전체 선택한 뒤 복사해서 보호자에게 보내 주세요.</p><textarea rows="6" readonly style="font-size:12px">${esc(code)}</textarea><button class="btn" data-close>닫기</button></div>`, d => { const t = d.querySelector('textarea'); t.focus(); t.select(); S.lastBk = dk(); save(); });
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(code).then(done, fallback); else fallback();
}
function mergeState(a, b) { // a = current, b = incoming; more practice leads, nothing from either is lost
  const act = o => Object.values(o.skills || {}).reduce((t, s) => t + (s.n || 0), 0);
  const [nw, old] = (act(b) > act(a) || (act(b) === act(a) && (b.upd || 0) >= (a.upd || 0))) ? [b, a] : [a, b];
  const m = JSON.parse(JSON.stringify(Object.assign(fresh(), nw)));
  for (const [k, d] of Object.entries(old.days || {})) { const x = m.days[k]; if (!x || (d.n || 0) + (d.sec || 0) > (x.n || 0) + (x.sec || 0)) m.days[k] = d; }
  for (const [id, s] of Object.entries(old.skills || {})) { const x = m.skills[id]; if (!x || (s.n || 0) > (x.n || 0)) m.skills[id] = s; }
  const grad = new Set([...(a.gradIds || []), ...(b.gradIds || [])]); m.gradIds = [...grad];
  const rv = new Map(); [...(old.reviews || []), ...(nw.reviews || [])].forEach(r => rv.set(r.id, r)); m.reviews = [...rv.values()].filter(r => !grad.has(r.id));
  for (const [id, x] of Object.entries(old.stk || {})) { const y = m.stk[id]; m.stk[id] = y ? { n: Math.max(x.n, y.n), sh: x.sh || y.sh } : x; }
  m.badges = Object.assign({}, old.badges, nw.badges);
  m.biz = PizzaGame.mergeBiz(old.biz, nw.biz, m.biz);
  KEEP.forEach(k => { if (a[k] !== undefined && a.setup) m[k] = a[k]; }); m.gift = a.gift || b.gift || m.gift; m.app = APP; m.upd = Date.now();
  return m;
}

/* ---------------- mastery, coins, streak, stickers ---------------- */
function addCoins(n, why) { S.coins += n; S.coinLog.unshift({ d: dk(), n, why }); S.coinLog = S.coinLog.slice(0, 200); toast(`+${n} 코인 · ${why}`); }
function updateSkill(id, res, ctx) {
  const s = sk(id), before = s.lv; s.n++; s.last = dk();
  if (res.ok) s.c++;
  if (res.ok && res.clean) {
    s.st++; s.cw = 0; s.cs++;
    if (s.cs >= 4 && s.d < 3) { s.d++; s.cs = 0; }
    if (['warm', 'rv', 'free'].includes(ctx) || SKM[id].area === 'sci') s.mix++;
    if (s.lv < 2 && s.st >= 3) s.lv = 2; else if (s.lv === 2 && s.st >= 6) s.lv = 3; else if (s.lv === 3 && s.mix >= 3 && s.d >= (SKM[id].area === 'sci' ? 1 : 3)) s.lv = 4;
    if (s.lv === 0) s.lv = 1;
  } else if (!res.ok) {
    s.st = 0; s.cs = 0; s.cw++; s.mix = 0;
    if (s.cw >= 2 && s.d > 1) { s.d--; s.cw = 0; }
    if (s.lv >= 3) s.lv--; if (s.lv === 0) s.lv = 1;
  } else if (s.lv === 0) s.lv = 1;
  if (s.lv > before && s.lv >= 2 && s.lv > (s.pd || 0)) { s.pd = s.lv; addCoins(10, `${SKM[id].name} ${LV[s.lv]}`); } // each level pays once, so dropping and regaining a level is not a coin loop
  if (s.lv === 4 && !S.badges[id]) { S.badges[id] = dk(); setTimeout(() => toast(`마스터 배지: ${SKM[id].name}! 스티커북에 붙었어요`), 2700); }
}
function weekFocus() {
  const wk = weekKey(), W = S.week;
  if (W.k !== wk || !SKM[W.m] || !SKM[W.s]) {
    const m = MATH.find(s => sk(s.id).lv < 3) || MATH.slice().sort((a, b) => sk(a.id).c / (sk(a.id).n || 1) - sk(b.id).c / (sk(b.id).n || 1))[0];
    const last = SCI.findIndex(s => s.id === W.s); let sc = null;
    for (let i = 1; i <= SCI.length; i++) { const c = SCI[(last + i + SCI.length) % SCI.length]; if (sk(c.id).lv < 4) { sc = c; break; } }
    S.week = { k: wk, m: m.id, s: (sc || SCI[(last + 1) % SCI.length]).id };
  }
  return S.week;
}
function streakOnComplete() {
  const t = dk(), st = S.streak; if (st.last === t) return null;
  let k = st.last ? addDays(st.last, 1) : t, missed = 0;
  if (st.last) while (k < t) { if (isWeekday(k)) missed++; k = addDays(k, 1); }
  if (!st.last) st.n = 1; else if (missed === 0) st.n++; else if (missed <= st.fr) { st.fr -= missed; st.n++; toast(`프리즈 ${missed}개로 연속 기록을 지켰어요`); } else st.n = 1;
  st.last = t; st.best = Math.max(st.best, st.n);
  let shiny = null;
  if (st.n % 7 === 0) { if (st.fr < 2) st.fr++; shiny = shinySticker(); }
  if ([7, 30, 100].includes(st.n)) addCoins(st.n === 7 ? 20 : 50, `연속 ${st.n}일`);
  return shiny;
}
function streakView() {
  const st = S.streak, t = dk(); if (!st.last) return 0;
  let k = addDays(st.last, 1), missed = 0; while (k < t) { if (isWeekday(k)) missed++; k = addDays(k, 1); }
  return missed <= st.fr ? st.n : 0;
}
function giveSticker(why) {
  const un = STK.filter(s => !S.stk[s.id]), s = un.length ? pick(un) : pick(STK);
  const o = S.stk[s.id] || (S.stk[s.id] = { n: 0, sh: false }); o.n++;
  S.stkLog.unshift({ d: dk(), id: s.id, why }); S.stkLog = S.stkLog.slice(0, 200); return { id: s.id, sh: false, why };
}
function shinySticker() {
  const c = STK.filter(s => S.stk[s.id] && !S.stk[s.id].sh), s = c.length ? pick(c) : pick(STK);
  const o = S.stk[s.id] || (S.stk[s.id] = { n: 1, sh: false }); o.sh = true;
  S.stkLog.unshift({ d: dk(), id: s.id, why: 'shiny' }); return { id: s.id, sh: true, why: 'shiny' };
}

/* ---------------- one-time welcome gift ---------------- */
const giftDone = () => { try { return !!localStorage.getItem(GIFT_KEY); } catch { return false; } };
function markGift() { S.gift = S.gift || dk(); try { localStorage.setItem(GIFT_KEY, S.gift); } catch { } }
function giveGift() {
  markGift(); const got = Array.from({ length: 4 }, () => giveSticker('gift')); addCoins(100, '새 출발 선물'); save();
  setTimeout(() => sheet(`<div class="stack" style="text-align:center"><h2>새 출발 선물!</h2><div class="row reveal" style="justify-content:center">${got.map(g => `<div class="stk">${stkSvg(STKM[g.id])}<b>${esc(STKM[g.id].n)}</b></div>`).join('')}</div><p>스티커 4장과 코인 100개를 받았어요. 3학년 공부, 신나게 시작해요!</p><button class="btn" data-close>좋아요</button></div>`), 300);
}

/* ---------------- daily plan ---------------- */
const dueReviews = () => S.reviews.filter(r => r.due <= dk());
const pTask = (id, ctx, sd) => ({ t: 'p', sk: id, ctx, seed: sd || seed(), d: sk(id).d });
const sciSeeds = (id, n) => { const L = window.GEN2.SCI[id].length; return shuffle([...Array(L).keys()]).slice(0, n).map(i => i + L * (1 + rnd(100000))); };
function buildTasks() {
  const W = weekFocus();
  const pool = ['m_as3', 'm_div', 'm_mul21', 'm_lent', 'm_fd', 'm_mul3', 'm_divr', 'm_vw'].filter(id => id !== W.m && sk(id).lv >= 1);
  const warmPool = pool.length >= 2 ? pool : ['m_as3', 'm_div', 'm_mul21'].filter(id => id !== W.m).concat(pool).slice(0, 3);
  const warm = Array.from({ length: 4 }, (_, i) => pTask(warmPool[i % warmPool.length], 'warm'));
  const focus = Array.from({ length: 6 }, () => pTask(W.m, 'focus'));
  const sci = sciSeeds(W.s, 3).map(sd => pTask(W.s, 'sci', sd));
  const rv = dueReviews().slice(0, 3).map(r => ({ t: 'rv', rid: r.id, ctx: 'rv' }));
  return [...shuffle(warm), ...focus, ...sci, ...rv];
}
function buildExt() { // optional extra study after the day is done, about 10 minutes; pays 20 coins once a day like the older app's extension
  const W = weekFocus(), other = MATH.filter(s => s.id !== W.m && sk(s.id).lv >= 1).map(s => s.id), mix = other.length ? other : MATH.filter(s => s.id !== W.m).slice(0, 2).map(s => s.id);
  const focus = Array.from({ length: 4 }, () => pTask(W.m, 'focus')), warm = Array.from({ length: 2 }, () => pTask(pick(mix), 'warm'));
  const sci = sciSeeds(W.s, 2).map(sd => pTask(W.s, 'sci', sd));
  return [...warm, ...focus, ...sci];
}

/* ---------------- routing ---------------- */
let view = 'home', SESSION = null, bookPage = 'pizza';
const VIEWS = ['home', 'map', 'review', 'stickers', 'shop', 'admin'];
function route() {
  PizzaGame.stop();
  if (!S.setup) return renderSetup();
  if (!unlocked) return renderLock();
  if (!S.onboard) return renderOnboard();
  if (!S.gift && !giftDone() && !PREVIEW) giveGift();
  const h = location.hash.slice(1); if (VIEWS.includes(h) && !SESSION) view = h;
  shell();
}
window.addEventListener('hashchange', () => { if (S && unlocked && S.onboard) { SESSION = null; route(); } });
const ICONS = {
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" fill="none" stroke="currentColor" stroke-width="2"/>',
  map: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z M9 4v14 M15 6v14" fill="none" stroke="currentColor" stroke-width="2"/>',
  review: '<path d="M4 4h12l4 4v12H4z M8 12h8 M8 16h5" fill="none" stroke="currentColor" stroke-width="2"/>',
  stickers: '<path d="M4 4h16v10l-6 6H4z M14 20v-6h6" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="10" cy="10" r="2.5" fill="currentColor"/>',
  shop: '<path d="M4 10h16v10H4z M3 10l2-6h14l2 6 M10 20v-5h4v5" fill="none" stroke="currentColor" stroke-width="2"/>'
};
function shell() {
  PizzaGame.stop();
  const tabs = [['home', '오늘'], ['map', '지도'], ['review', '오답노트'], ['stickers', '스티커'], ['shop', '피자 가게']];
  $('#app').innerHTML = `<header class="top"><span class="dsp">${esc(S.shop.name || '피자 수학 교실 주니어')}</span><span class="pill" title="연속 학습일">${flame()} ${streakView()}일</span><span class="pill">${coinSvg()} <b id="coins">${S.coins}</b></span><button class="ic" data-act="admin" aria-label="보호자 모드">${lockSvg()}</button></header><div class="awn"></div>${PREVIEW ? '<div class="warn" style="border-radius:0;display:flex;gap:10px;align-items:center;justify-content:space-between;padding:8px max(16px,3vw)"><b>보호자 체험 모드: 저장되지 않아요</b><button class="btn alt" data-act="endpreview" style="min-height:40px">체험 끝내기</button></div>' : ''}<main id="main"></main>
  <nav class="tabs">${tabs.map(([k, l]) => `<button data-go="${k}" class="${view === k && !SESSION ? 'on' : ''}"><svg viewBox="0 0 24 24">${ICONS[k]}</svg>${l}</button>`).join('')}</nav>`;
  if (SESSION) return renderSession();
  ({ home: renderHome, map: renderMap, review: renderReview, stickers: renderBook, shop: () => PizzaGame.render($('#main')), admin: renderAdmin })[view]();
}
const flame = () => '<svg width="18" height="18" viewBox="0 0 24 24"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4-1-6 1-9z" fill="#ffc53d"/></svg>';
const coinSvg = () => '<svg width="18" height="18" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#ffc53d" stroke="#b7860b" stroke-width="2"/><path d="M12 7v10M9.5 9.5h4a1.5 1.5 0 0 1 0 3h-3a1.5 1.5 0 0 0 0 3h4" stroke="#7a5600" stroke-width="1.6" fill="none"/></svg>';
const lockSvg = () => '<svg width="20" height="20" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2" fill="none" stroke="#fff" stroke-width="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="#fff" stroke-width="2"/></svg>';
const spkSvg = () => '<svg width="20" height="20" viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8a5 5 0 0 1 0 8M18.5 5.5a8.5 8.5 0 0 1 0 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
function go(v) { SESSION = null; const moved = view !== v; view = v; if (location.hash !== '#' + v) location.hash = v; else shell(); if (moved) window.scrollTo(0, 0); }
let toastT; function toast(msg) { let t = $('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.style.cssText = 'position:fixed;left:50%;bottom:84px;transform:translateX(-50%);background:#22160f;color:#fff;padding:10px 16px;border-radius:14px;z-index:30;font-weight:700;max-width:90vw;text-align:center'; document.body.appendChild(t); } t.textContent = msg; t.style.display = 'block'; clearTimeout(toastT); toastT = setTimeout(() => t.style.display = 'none', 2600); }
function sheet(html, bind) { const d = document.createElement('div'); d.className = 'sheet'; d.innerHTML = `<div class="card pop">${html}</div>`; d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.remove(); }); document.body.appendChild(d); bind?.(d); return d; }
function updCoins() { const c = $('#coins'); if (c) c.textContent = S.coins; }
function speak(text) {
  try {
    const ss = window.speechSynthesis; if (!ss) throw 0;
    const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = 0.85;
    const v = ss.getVoices().find(v => /^en[-_]US/i.test(v.lang)); if (v) u.voice = v;
    ss.cancel(); ss.speak(u);
  } catch { toast('이 기기에서는 읽어 주기를 쓸 수 없어요'); }
}

/* ---------------- setup, lock, onboarding ---------------- */
function renderSetup() {
  $('#app').innerHTML = `<div class="top"><span class="dsp">처음 설정 (보호자)</span></div><div class="awn"></div><main><div class="card stack" style="max-width:560px;margin:auto">
  <h2>앱을 시작하기 전에</h2><p class="mute">보호자가 한 번만 설정해요. 나중에 보호자 모드에서 바꿀 수 있어요.</p>
  <label>학습자 이름<input type="text" id="s-name" maxlength="20" autocomplete="off"></label>
  <label>학습자 암호 (숫자 4자리, 앱을 열 때 입력)<input type="password" id="s-pw" inputmode="numeric" maxlength="4" autocomplete="off"></label>
  <label>보호자 PIN (숫자 4자리, 리포트와 설정용)<input type="password" id="s-ad" inputmode="numeric" maxlength="4" autocomplete="off"></label>
  <label>학습 후 게임 시간 (분)<select id="s-gm">${[5, 6, 7, 8, 9, 10].map(m => `<option ${m === 7 ? 'selected' : ''}>${m}</option>`).join('')}</select></label>
  <p class="warn">초등 3학년 수학과 과학으로 시작해요. 평일 20분: 몸풀기 → 오늘의 수학 → 오늘의 과학 → 오답 복습 → 스티커 받기. 문제는 영어, 힌트는 한국어예요.</p>
  <p id="s-err" class="small" style="color:var(--tom)"></p><button class="btn" id="s-go">저장하고 시작</button></div>
  <div class="card stack" style="max-width:560px;margin:16px auto 0"><h3>예전 앱의 기록이 있나요?</h3><p class="small mute">예전 주니어 앱에서 "오늘 기록 보내기"나 보호자 모드 &gt; 백업 코드 복사로 받은 코드를 붙여 넣거나, 백업 파일을 고르세요. 이름, 암호, PIN, 학습 기록, 코인, 피자 가게가 모두 그대로 옮겨져요.</p>
  <textarea id="s-bk" rows="3" placeholder="백업 코드를 붙여 넣기" style="font-size:12px"></textarea><div class="row"><button class="btn g" id="s-restore">기록 가져오기</button><label class="btn alt" style="display:inline-block">백업 파일 고르기<input type="file" id="s-file" accept=".json,.txt,application/json,text/plain" hidden></label></div><p id="s-bkerr" class="small" style="color:var(--tom)"></p></div></main>`;
  const restore = t => { try { const o = readCode(t); if (!o.setup) throw 0; S = Object.assign(fresh(), o); reSkills(); save(); toast('기록을 가져왔어요'); route(); } catch (er) { $('#s-bkerr').textContent = er === 'other' ? '이 앱(주니어)의 백업 코드가 아니에요. 고학년 앱 코드는 고학년 앱에 넣어 주세요.' : '코드가 올바르지 않아요. 전체를 빠짐없이 복사했는지 확인해 주세요.'; } };
  $('#s-restore').onclick = () => restore($('#s-bk').value);
  $('#s-file').onchange = e => { const f = e.target.files[0]; if (f) f.text().then(restore); };
  $('#s-go').onclick = () => {
    const name = $('#s-name').value.trim(), pw = $('#s-pw').value, ad = $('#s-ad').value;
    if (!name || !/^\d{4}$/.test(pw) || !/^\d{4}$/.test(ad)) { $('#s-err').textContent = '이름을 쓰고, 암호와 PIN은 숫자 4자리로 넣어 주세요.'; return; }
    Object.assign(S, { learner: name, pw, admin: ad, gameMin: +$('#s-gm').value, setup: true }); unlocked = true; save(); route();
  };
}
function keypad(title, sub, onDone) {
  let v = '';
  $('#app').innerHTML = `<div class="lock"><div class="box"><h1>${title}</h1><p>${sub}</p><div class="dots">${'<i></i>'.repeat(4)}</div><p id="k-msg" style="min-height:1.5em"></p><div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map(k => k === '' ? '<span></span>' : `<button class="key" data-k="${k}">${k}</button>`).join('')}</div></div></div>`;
  const draw = () => document.querySelectorAll('.dots i').forEach((d, i) => d.classList.toggle('f', i < v.length));
  $('.keys').onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k; if (k === '⌫') v = v.slice(0, -1); else if (v.length < 4) v += k; draw(); if (v.length === 4) { const ok = onDone(v); if (!ok) { $('#k-msg').textContent = '다시 눌러 볼까요?'; v = ''; setTimeout(draw, 250); } } };
}
function renderLock() { keypad(`${esc(S.learner)}의 피자 교실`, '암호 4자리를 눌러요', v => { if (v === S.pw || v === S.admin) { unlocked = true; route(); return true; } return false; }); }
function renderOnboard() {
  const sh = S.shop, { THEMES, CHEFS } = PizzaGame;
  $('#app').innerHTML = `<div class="top"><span class="dsp">내 피자 가게 만들기</span></div><div class="awn"></div><main><div class="grid2"><div>${PizzaGame.scene(true)}</div><div class="card stack">
  <h2>${esc(S.learner)}, 어서 와요!</h2><p>작은 노점에서 시작해 세계 피자 체인까지 키워요. 공부를 마치면 가게가 영업하고 스티커도 받아요. 가게 이름과 모습을 골라요. 나중에 바꿀 수 있어요.</p>
  <label>가게 이름<input type="text" id="o-name" maxlength="18" value="${esc(sh.name)}" placeholder="예: Happy Pizza"></label>
  <div><b>가게 색</b><div class="row" style="margin-top:6px">${THEMES.map((t, i) => `<button class="chip ${sh.theme === i ? 'on' : ''}" data-th="${i}"><span style="display:inline-block;width:14px;height:14px;border-radius:4px;background:${t.awn};vertical-align:-2px"></span> ${t.n}</button>`).join('')}</div></div>
  <div><b>요리사</b><div class="row" style="margin-top:6px">${CHEFS.map((c, i) => `<button class="chip ${sh.chef === i ? 'on' : ''}" data-ch="${i}">${c.n}</button>`).join('')}</div></div>
  <button class="btn" id="o-go">가게 열 준비 완료</button></div></div></main>`;
  const upd = () => { const sc = document.querySelector('.scene'); if (sc) sc.outerHTML = PizzaGame.scene(true); };
  $('#o-name').oninput = () => { sh.name = $('#o-name').value.trim(); const t = document.querySelector('#pz-sign'); if (t) t.textContent = sh.name || '내 피자 가게'; };
  document.querySelectorAll('[data-th]').forEach(b => b.onclick = () => { sh.theme = +b.dataset.th; document.querySelectorAll('[data-th]').forEach(x => x.classList.toggle('on', x === b)); upd(); });
  document.querySelectorAll('[data-ch]').forEach(b => b.onclick = () => { sh.chef = +b.dataset.ch; document.querySelectorAll('[data-ch]').forEach(x => x.classList.toggle('on', x === b)); upd(); });
  $('#o-go').onclick = () => { sh.name = $('#o-name').value.trim() || `${S.learner}'s Pizza`; S.onboard = true; save(); view = 'home'; route(); };
}

/* ---------------- home ---------------- */
const lvRow = id => `<div><div class="row" style="justify-content:space-between"><span>${esc(SKM[id].name)}</span><span class="badge lv${sk(id).lv}">${LV[sk(id).lv]}</span></div><div class="bar" style="margin-top:4px"><i style="width:${sk(id).lv * 25}%"></i></div></div>`;
function renderHome() {
  const D = day(), W = weekFocus(), due = dueReviews().length;
  if (!D.done && !D.tasks.length) { D.tasks = buildTasks(); D.i = 0; save(); }
  const n = D.tasks.length, k = Math.min(D.i, n);
  const secs = ['warm', 'focus', 'sci', 'rv'].map(c => { const idx = D.tasks.map((t, i) => t.ctx === c ? i : -1).filter(i => i >= 0); return { c, n: idx.length, first: idx[0], last: idx[idx.length - 1] }; }).filter(s => s.n);
  const what = { warm: '빠른 계산', focus: esc(SKM[W.m].name), sci: esc(SKM[W.s].name), rv: '틀렸던 문제 다시 풀기' };
  const flow = D.done && !n ? '' : `<div class="flow">${secs.map((s, j) => `<div class="${k > s.last ? 'd' : k >= s.first ? 'c' : ''}"><b>${j + 1}</b><span><strong>${SEC[s.c]}</strong> · ${what[s.c]} · ${s.n}문제</span></div>`).join('')}<div class="${D.done ? 'd' : ''}"><b>${secs.length + 1}</b><span><strong>스티커 받기</strong>, 그다음 피자 가게 열기</span></div></div>`;
  const plan = D.done
    ? `<h2 style="color:var(--bas)">오늘 학습 완료!</h2><p>오늘 받은 스티커</p><div class="row">${(D.got || []).map(g => `<span class="stk">${stkSvg(STKM[g.id], g.sh)}</span>`).join('')}</div><div class="row" style="margin-top:14px"><button class="btn y" data-go="shop">피자 가게 열기</button>${D.extPaid ? `<button class="btn alt" data-free="${W.m}">더 연습하기</button>` : `<button class="btn" data-act="startext">${D.xi ? '추가 공부 이어서' : '추가 공부'} (+20 코인)</button>`}${store === 'local' ? `<button class="btn g" data-act="bksend">${S.lastBk === dk() ? '기록 다시 보내기' : '오늘 기록 보내기'}</button>` : ''}</div>`
    : `<div class="row" style="justify-content:space-between"><h2>오늘의 주문서</h2><span class="badge">${k}/${n}</span></div><div class="bar" style="margin:10px 0"><i style="width:${n ? k / n * 100 : 0}%"></i></div>${flow}<div class="row" style="margin-top:14px"><button class="btn" data-act="startplan" style="min-width:160px;font-size:19px">${k ? '이어서 하기' : '시작하기'}</button><span class="small mute">약 20분</span></div>`;
  const own = STK.filter(s => S.stk[s.id]).length;
  $('#main').innerHTML = `<div class="grid2"><div class="card">${plan}</div><div class="stack">
  <div class="card"><h3>이번 주 단원</h3><div class="stack" style="margin-top:10px"><span class="tag">수학</span>${lvRow(W.m)}<span class="tag sci">과학</span>${lvRow(W.s)}</div></div>
  <div class="card"><div class="row" style="justify-content:space-between"><h3>스티커북</h3><span class="badge">${own}/${STK.length}</span></div><div class="bar" style="margin-top:8px"><i style="width:${own / STK.length * 100}%;background:var(--che)"></i></div><p class="small mute" style="margin-top:8px">매일 1장, 모두 첫 번에 맞히면 1장 더! 7일 연속이면 반짝 스티커.</p></div>
  <div class="card"><div class="row" style="justify-content:space-between"><h3>오답노트</h3><span class="badge">${due}개 복습할 차례</span></div></div>
  ${store === 'local' ? `<p class="warn">기록은 이 기기에만 저장돼요. 하루 학습을 마치면 "오늘 기록 보내기"로 백업 코드를 보호자에게 보내 주세요.${S.lastBk ? ` 마지막으로 보낸 날: ${S.lastBk.slice(5).replace('-', '/')}` : ''}</p>` : ''}
  </div></div>`;
}

/* ---------------- sessions ---------------- */
function startPlan() { const D = day(); if (!D.tasks.length) { D.tasks = buildTasks(); D.i = 0; } SESSION = { kind: 'plan', list: D.tasks, get i() { return D.i; }, set i(v) { D.i = v; } }; shell(); }
function startExt() { const D = day(); if (!D.done) return; if (!D.xt?.length) { D.xt = buildExt(); D.xi = 0; } SESSION = { kind: 'ext', list: D.xt, get i() { return D.xi; }, set i(v) { D.xi = v; } }; shell(); }
function startFree(list, kind) { SESSION = { kind, list, i: 0 }; shell(); }
function nextTask() {
  SESSION.i++; save();
  if (SESSION.i >= SESSION.list.length) {
    const kind = SESSION.kind; SESSION = null;
    if (kind === 'plan') return completeDay();
    if (kind === 'ext') return completeExt();
    toast('끝! 수고했어요'); go(kind === 'review' ? 'review' : 'map'); return;
  }
  shell();
}
function completeDay() {
  const D = day();
  if (!D.done) {
    D.done = true; addCoins(30, '오늘 학습 완료'); PizzaGame.studyDone();
    const got = [giveSticker('day')], shiny = streakOnComplete();
    if (D.n && D.c === D.n) got.push(giveSticker('perfect'));
    if (shiny) got.push(shiny);
    D.got = got; bookPage = STKM[got[got.length - 1].id].page;
  }
  save(); shell(); celebrate(D.got || []);
}
function completeExt() {
  const D = day(); if (!D.extPaid) { D.extPaid = true; addCoins(20, '추가 공부 완료'); }
  save(); shell(); sheet(`<div class="stack" style="text-align:center"><h2>추가 공부 완료!</h2><p>코인 20개를 받았어요. 정말 열심히 했어요!</p><div class="row" style="justify-content:center"><button class="btn y" data-go="shop">피자 가게 열기</button><button class="btn alt" data-close>닫기</button></div></div>`);
}
function celebrate(got) {
  const why = { day: '오늘 학습 완료', perfect: '모두 첫 번에 맞힘', shiny: '연속 학습 반짝 스티커' };
  sheet(`<div class="stack" style="text-align:center"><h2>오늘 학습 완료!</h2><div class="row reveal" style="justify-content:center">${got.map(g => `<div class="stk">${stkSvg(STKM[g.id], g.sh)}<b>${esc(STKM[g.id].n)}</b><span class="small mute">${why[g.why] || ''}</span></div>`).join('')}</div><p>스티커 ${got.length}장을 받았어요. 피자 가게도 영업을 시작했어요. ${S.gameMin}분 동안 가게를 키워요.</p>${store === 'local' ? '<p class="warn">오늘 기록을 보호자에게 보내 주세요. 버튼을 누르면 백업 코드가 복사돼요.</p><button class="btn g" data-act="bksend">오늘 기록 보내기</button>' : ''}<div class="row" style="justify-content:center"><button class="btn alt" data-go="stickers">스티커북 보기</button><button class="btn y" data-go="shop">피자 가게 열기</button></div></div>`);
}
let tStamp = 0; function tickTime() { const now = Date.now(); if (tStamp && (SESSION?.kind === 'plan' || SESSION?.kind === 'ext')) { const dt = Math.min(120, (now - tStamp) / 1000); day().sec += dt; } tStamp = now; }
function renderSession() {
  const t = SESSION.list[SESSION.i]; tickTime();
  const prog = `<div class="prog">${SESSION.list.map((_, i) => `<i class="${i < SESSION.i ? 'd' : i === SESSION.i ? 'c' : ''}"></i>`).join('')}</div>`;
  const head = `<div class="row" style="justify-content:space-between;margin-bottom:8px"><button class="btn alt" data-act="quit">그만하기</button><span class="dsp" style="font-size:20px">${SEC[t.ctx] || ''}</span><span class="mute small">${SESSION.i + 1} / ${SESSION.list.length}</span></div>${prog}`;
  renderQ(t, head);
}

/* ---------------- one question ---------------- */
let Q = null;
const PRAISE = ['정답! 멋져요', '맞았어요!', '최고예요!', '딩동댕!', '잘했어요!'];
function renderQ(t, head) {
  let id = t.sk, sd = t.seed, d = t.d || 1, rv = null;
  if (t.t === 'rv') { rv = S.reviews.find(x => x.id === t.rid); if (!rv) { SESSION.list.splice(SESSION.i, 1); if (SESSION.i >= SESSION.list.length) { SESSION.i--; return nextTask(); } return renderSession(); } id = rv.sk; d = rv.d; sd = rv.seen ? (t.seed || (t.seed = seed())) : rv.seed; }
  if (!Q || Q.t !== t) Q = { t, id, d, sd, rv, p: make(id, sd, d), tries: 0, hints: 0, done: false, val: '', bad: [] };
  const p = Q.p, s = SKM[id], sci = s.area === 'sci';
  const ans = p.type === 'mc'
    ? `<div class="choices">${p.choices.map((c, i) => `<button class="choice ${Q.bad.includes(i) ? 'no' : ''} ${Q.done && c === p.ans ? 'ok' : ''}" data-ch="${i}" ${Q.done || Q.bad.includes(i) ? 'disabled' : ''}>${esc(c)}</button>`).join('')}</div>`
    : `<div class="ansbox"><div class="v ${Q.done ? 'ok' : ''}" id="val">${esc(Q.done ? p.ans : Q.val)}</div>${p.unit ? `<span class="unit">${esc(p.unit)}</span>` : ''}</div>${Q.done ? '' : `<div class="npad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => `<button data-np="${k}">${k}</button>`).join('')}<button data-np="del" aria-label="지우기">⌫</button><button data-np="0">0</button><button class="go" data-np="ok">확인</button></div>`}`;
  $('#main').innerHTML = `${head}<div class="qgrid"><div class="ticket pop"><div class="row" style="justify-content:space-between"><span class="tag ${sci ? 'sci' : ''}">${sci ? '과학' : '수학'} · ${esc(s.name)}</span><button class="say" data-act="say">${spkSvg()} 영어로 듣기</button></div><p class="ptext">${p.text}</p>${p.fig || ''}${ans}</div>
  <div class="stack"><div class="row"><button class="btn y" data-act="hint" ${Q.done || Q.hints >= 2 ? 'disabled' : ''}>힌트 ${Q.hints}/2</button></div><div id="fb">${Q.fbh || ''}</div></div></div>`;
  if (S.autoRead && !Q.read) { Q.read = true; speak(p.say); }
}
function fb(cls, html) { Q.fbh = `<div class="fb ${cls} pop">${html}</div>`; $('#fb').innerHTML = Q.fbh; }
function onHint() { if (!Q || Q.done || Q.hints >= 2) return; Q.hints++; day().hints++; save(); const h = Q.p.hints.slice(0, Q.hints).map((x, i) => `<div>${i + 1}. ${esc(x)}</div>`).join(''); Q.fbh = `<div class="fb hint pop"><b>힌트</b>${h}</div>`; renderSession(); }
function answer(v) {
  if (!Q || Q.done) return;
  const p = Q.p, ok = p.type === 'mc' ? p.choices[v] === p.ans : v !== '' && +v === p.ans;
  if (ok) return finish(true);
  Q.tries++;
  if (p.type === 'mc') Q.bad.push(v); else Q.val = '';
  if (Q.tries >= 2) return finish(false);
  if (Q.hints < 2) { Q.hints++; day().hints++; }
  Q.fbh = `<div class="fb no pop"><b>앗, 다시 해 볼까요?</b>${Q.p.hints.slice(0, Q.hints).map((x, i) => `<div>${i + 1}. ${esc(x)}</div>`).join('')}</div>`;
  renderSession();
}
function finish(ok) {
  Q.done = true; const first = ok && Q.tries === 0, D = day(), t = Q.t;
  if (SESSION.kind === 'plan') { D.n++; if (first) D.c++; }
  updateSkill(Q.id, { ok: first, clean: first && Q.hints === 0 }, t.ctx);
  if (Q.rv) reviewResult(Q.rv.id, first);
  else if (!first) addReview(Q.id, Q.d, Q.sd);
  const sol = `<div class="sol" style="white-space:pre-line">${esc(Q.p.sol)}</div>`;
  Q.fbh = ok ? `<div class="fb ok pop"><b>${pick(PRAISE)}</b>${sol}${first ? '' : '<p class="small">두 번째에 맞혔어요. 이 문제는 오답노트에서 한 번 더 만나요.</p>'}<button class="btn g" data-act="next" style="margin-top:10px">다음</button></div>`
    : `<div class="fb no pop"><b>정답은 ${esc(Q.p.type === 'num' ? Q.p.ans + (Q.p.unit ? ' ' + Q.p.unit : '') : Q.p.ans)}예요.</b>${sol}<p class="small">괜찮아요! 오답노트에 넣어 두었어요. 내일 다시 만나요.</p><button class="btn g" data-act="next" style="margin-top:10px">다음</button></div>`;
  save(); updCoins(); renderSession();
}
function addReview(id, d, sd) { if (S.reviews.some(r => r.sk === id && r.seed === sd)) return; S.reviews.push({ id: 'r' + Date.now().toString(36) + rnd(999), sk: id, d, seed: sd, due: addDays(dk(), 1), box: 0, ok: 0, added: dk(), seen: false }); }
function reviewResult(id, ok) {
  const r = S.reviews.find(x => x.id === id); if (!r) return; r.seen = true;
  if (ok) { r.ok++; r.box = Math.min(2, r.box + 1); r.due = addDays(dk(), [1, 3, 7][r.box]); if (r.ok >= 2) { S.reviews = S.reviews.filter(x => x !== r); S.grad = (S.grad || 0) + 1; (S.gradIds = S.gradIds || []).push(r.id); addCoins(8, '오답노트 졸업'); } }
  else { r.ok = 0; r.box = 0; r.due = addDays(dk(), 1); }
}

/* ---------------- map, review, sticker book ---------------- */
function renderMap() {
  const W = weekFocus();
  $('#main').innerHTML = `<h1 style="margin-bottom:6px">실력 지도</h1><p class="mute">단원을 누르면 그 단원만 5문제 연습해요. 색이 진할수록 잘하는 단원이에요.</p>${AREAS.map(([a, name]) => `<section class="area"><h3 style="margin-top:14px">${name}</h3><div class="skills">${SK.filter(s => s.area === a).map(s => `<button class="sk" data-free="${s.id}"><div class="row" style="justify-content:space-between;width:100%"><b>${esc(s.name)}</b>${s.id === W.m || s.id === W.s ? '<span class="tag">이번 주</span>' : ''}</div><div class="row"><span class="badge lv${sk(s.id).lv}">${LV[sk(s.id).lv]}</span>${S.badges[s.id] ? '<span class="badge lv4">배지</span>' : ''}<span class="small mute">${sk(s.id).n ? Math.round(sk(s.id).c / sk(s.id).n * 100) + '% · ' + sk(s.id).n + '문제' : '아직 안 풀었어요'}</span></div><div class="bar" style="width:100%"><i style="width:${sk(s.id).lv * 25}%"></i></div></button>`).join('')}</div></section>`).join('')}`;
}
function renderReview() {
  const due = dueReviews(), later = S.reviews.filter(r => r.due > dk()).sort((a, b) => a.due < b.due ? -1 : 1);
  const row = r => `<tr><td>${esc(SKM[r.sk]?.name)}</td><td class="n">${r.due.slice(5).replace('-', '/')}</td><td class="n">${r.ok}/2</td></tr>`;
  $('#main').innerHTML = `<div class="grid2"><div class="card stack"><h1>오답노트</h1><p>오늘 복습할 문제 <b>${due.length}</b>개 · 졸업한 문제 <b>${S.grad || 0}</b>개</p><p class="small mute">틀린 문제는 다음 날 다시 나와요. 처음엔 같은 문제, 그다음엔 비슷한 새 문제예요. 두 번 연속 첫 번에 맞히면 졸업하고 8코인을 받아요.</p>${due.length ? '<button class="btn" data-act="startreview">오늘 복습 시작</button>' : '<p>오늘은 복습할 문제가 없어요.</p>'}</div>
  <div class="card"><h3>기다리는 문제</h3>${S.reviews.length ? `<div class="scroll"><table><thead><tr><th>단원</th><th class="n">복습일</th><th class="n">연속</th></tr></thead><tbody>${due.concat(later).map(row).join('')}</tbody></table></div>` : '<p class="mute">아직 없어요.</p>'}</div></div>`;
}
function renderBook() {
  const own = STK.filter(s => S.stk[s.id]).length, sh = STK.filter(s => S.stk[s.id]?.sh).length, bd = Object.keys(S.badges).length;
  const grid = bookPage === 'badge'
    ? SK.map(s => `<div class="stk ${S.badges[s.id] ? '' : 'no'}">${badgeSvg(s)}<b>${esc(s.name)}</b>${S.badges[s.id] ? `<span class="n">${S.badges[s.id].slice(5).replace('-', '/')}</span>` : ''}</div>`).join('')
    : STK.filter(s => s.page === bookPage).map(s => { const o = S.stk[s.id]; return `<div class="stk ${o ? '' : 'no'}">${stkSvg(s, o?.sh, !o)}<b>${o ? esc(s.n) : '?'}</b>${o && o.n > 1 ? `<span class="n">×${o.n}</span>` : ''}</div>`; }).join('');
  $('#main').innerHTML = `<div class="card stack"><div class="row" style="justify-content:space-between"><h1>스티커북</h1><span class="badge">${own}/${STK.length} · 반짝 ${sh} · 배지 ${bd}</span></div>
  <div class="pages">${PAGES.map(([k, n]) => `<button class="chip ${bookPage === k ? 'on' : ''}" data-page="${k}">${n}</button>`).join('')}</div>
  <div class="book">${grid}</div>
  <p class="small mute">하루 학습을 마치면 1장, 모두 첫 번에 맞히면 1장 더. 7일 연속이면 반짝 스티커, 단원을 마스터하면 배지를 받아요. 스티커는 모으는 거라 코인과는 따로예요.</p></div>`;
}

/* ---------------- admin ---------------- */
let adminOK = false;
function openAdmin() { if (adminOK) return go('admin'); sheet(`<div class="stack"><h2>보호자 PIN</h2><input type="password" id="apin" inputmode="numeric" maxlength="4" autocomplete="off"><p id="aerr" class="small" style="color:var(--tom)"></p><div class="row"><button class="btn" id="ago">열기</button><button class="btn alt" data-close>취소</button></div></div>`, d => { const tryIt = () => { if ($('#apin').value === S.admin) { adminOK = true; d.remove(); go('admin'); } else $('#aerr').textContent = 'PIN이 맞지 않아요.'; }; $('#ago').onclick = tryIt; $('#apin').onkeydown = e => { if (e.key === 'Enter') tryIt(); }; setTimeout(() => $('#apin').focus(), 50); }); }
function renderAdmin() {
  if (!adminOK || PREVIEW) { view = 'home'; return shell(); }
  const W = weekFocus();
  const keys = Array.from({ length: 14 }, (_, i) => addDays(dk(), -i)), rows = keys.map(k => [k, S.days[k]]).filter(([, d]) => d && (d.n || d.done));
  const tot = rows.reduce((a, [, d]) => ({ n: a.n + d.n, c: a.c + d.c, sec: a.sec + d.sec, h: a.h + d.hints }), { n: 0, c: 0, sec: 0, h: 0 });
  const area = AREAS.map(([a, n]) => { const ss = SK.filter(s => s.area === a).map(s => sk(s.id)); return [n, ss.reduce((x, s) => x + s.n, 0), ss.reduce((x, s) => x + s.c, 0)]; });
  const weak = SK.filter(s => sk(s.id).n).sort((a, b) => (sk(a.id).c / sk(a.id).n) - (sk(b.id).c / sk(b.id).n)).slice(0, 3);
  const sel = (id, list) => `<select id="${id}">${list.map(s => `<option value="${s.id}" ${W[id === 'wm' ? 'm' : 's'] === s.id ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select>`;
  $('#main').innerHTML = `<div class="row" style="justify-content:space-between"><h1>보호자 리포트</h1><button class="btn alt" data-act="adminout">잠그기</button></div>
  <p class="mute">${esc(S.learner)} · 최근 14일 · 기록 저장: ${store === 'cloud' ? 'claude.ai (기기 사이 동기화)' : '이 기기 브라우저만'}</p>
  <div class="grid2" style="margin-top:12px"><div class="stack"><div class="card"><h3>최근 14일</h3><div class="row" style="margin:10px 0;gap:22px"><div><div class="dsp" style="font-size:30px">${Math.round(tot.sec / 60)}분</div><span class="small mute">학습 시간</span></div><div><div class="dsp" style="font-size:30px">${tot.n}</div><span class="small mute">문제</span></div><div><div class="dsp" style="font-size:30px">${tot.n ? Math.round(tot.c / tot.n * 100) : 0}%</div><span class="small mute">첫 번에 정답</span></div><div><div class="dsp" style="font-size:30px">${streakView()}일</div><span class="small mute">연속 (최고 ${S.streak.best})</span></div></div>
  <div class="scroll"><table><thead><tr><th>날짜</th><th class="n">분</th><th class="n">문제</th><th class="n">첫 번 정답</th><th class="n">힌트</th><th>완료</th></tr></thead><tbody>${rows.map(([k, d]) => `<tr><td>${k.slice(5)}</td><td class="n">${Math.round(d.sec / 60)}</td><td class="n">${d.n}</td><td class="n">${d.c}</td><td class="n">${d.hints}</td><td>${d.done ? '완료' : ''}</td></tr>`).join('') || '<tr><td colspan="6" class="mute">아직 기록이 없어요</td></tr>'}</tbody></table></div></div>
  <div class="card"><h3>영역별 첫 번 정답률 (전체 기간)</h3>${area.map(([n, N, C]) => `<div style="margin-top:10px"><div class="row" style="justify-content:space-between"><span>${n}</span><span class="small mute">${N ? Math.round(C / N * 100) + '% · ' + C + '/' + N : '아직 없음'}</span></div><div class="bar"><i style="width:${N ? C / N * 100 : 0}%"></i></div></div>`).join('')}</div>
  <div class="card"><h3>어려워하는 단원</h3>${weak.length ? `<ol>${weak.map(s => `<li>${esc(s.name)} <span class="small mute">${Math.round(sk(s.id).c / sk(s.id).n * 100)}%</span></li>`).join('')}</ol>` : '<p class="mute">아직 기록이 없어요</p>'}<p class="small mute">오답노트 ${S.reviews.length}개 · 졸업 ${S.grad || 0}개 · 스티커 ${STK.filter(s => S.stk[s.id]).length}/${STK.length} · 배지 ${Object.keys(S.badges).length}</p></div>
  <div class="card stack"><h3>이번 주 단원</h3><p class="small mute">매주 월요일에 자동으로 정해져요 (수학은 교과서 순서, 과학은 한 주제씩 돌아가요). 바꾸면 내일 주문서부터 적용돼요.</p><label>수학${sel('wm', MATH)}</label><label>과학${sel('ws', SCI)}</label><button class="btn" data-act="wsave">단원 저장</button></div></div>
  <div class="stack"><div class="card"><h3>단원별 수준 조정</h3><div class="scroll"><table><thead><tr><th>단원</th><th>숙련도</th><th>난이도</th></tr></thead><tbody>${SK.map(s => `<tr><td class="small">${esc(s.name)}</td><td><select data-alv="${s.id}" style="min-height:40px;font-size:15px">${LV.map((l, i) => `<option value="${i}" ${sk(s.id).lv === i ? 'selected' : ''}>${l}</option>`).join('')}</select></td><td>${s.area === 'math' ? `<select data-ad="${s.id}" style="min-height:40px;font-size:15px">${[1, 2, 3].map(i => `<option ${sk(s.id).d === i ? 'selected' : ''}>${i}</option>`).join('')}</select>` : '<span class="small mute">-</span>'}</td></tr>`).join('')}</tbody></table></div></div>
  <div class="card stack"><h3>설정</h3><label>게임 시간 (분)<select id="ag">${[5, 6, 7, 8, 9, 10].map(m => `<option ${S.gameMin === m ? 'selected' : ''}>${m}</option>`).join('')}</select></label><label class="row"><input type="checkbox" id="aread" ${S.autoRead ? 'checked' : ''} style="width:24px;height:24px"> 문제를 영어로 자동으로 읽어 주기</label><label>학습자 암호 바꾸기<input type="password" id="apw" inputmode="numeric" maxlength="4" placeholder="숫자 4자리"></label><label>보호자 PIN 바꾸기<input type="password" id="aad" inputmode="numeric" maxlength="4" placeholder="숫자 4자리"></label><label>코인 조정 (+/−)<input type="text" id="acoin" inputmode="numeric" placeholder="예: 20 또는 -10"></label><button class="btn" data-act="asave">설정 저장</button></div>
  ${PizzaGame.adminCard()}
  <div class="card stack"><h3>백업 받기</h3><p class="small mute">아이가 보낸 백업 코드를 붙여 넣고 합치기를 누르면 이 기기 기록이 최신으로 바뀌어요. 날짜별 기록은 양쪽 모두 남아요. 고학년 앱의 코드는 받지 않아요.</p><textarea id="bkin" rows="3" placeholder="백업 코드를 붙여 넣기" style="font-size:12px"></textarea><div class="row"><button class="btn" data-act="bkmerge">합치기 (추천)</button><button class="btn alt" data-act="bkload">덮어쓰기</button></div><p class="small mute">이 기기 기록의 백업 코드</p><textarea id="bk" rows="2" readonly style="font-size:12px"></textarea><div class="row"><button class="btn alt" data-act="bkcopy">백업 코드 복사</button><button class="btn alt" data-act="bkfile">백업 파일로 저장</button><label class="btn alt" style="display:inline-block">백업 파일 불러오기 (합치기)<input type="file" id="bkf" accept=".json,.txt,application/json,text/plain" hidden data-act-change="bkfin"></label></div><p class="small mute">기록은 이 기기 브라우저에 저장돼요. 브라우저 데이터를 지우면 사라지니 가끔 백업 파일로 저장해 두세요.</p></div>
  <div class="card stack"><h3>보호자 도구</h3><p class="small mute">체험 모드에서는 학습 없이 피자 가게를 열고, 코인 500개와 다음 이사 비용보다 조금 많은 돈으로 업그레이드와 이사를 해 볼 수 있어요. 체험 중에 한 일은 저장되지 않아요.</p><button class="btn y" data-act="preview">피자 가게 체험하기</button><p class="small mute">학습 기록 초기화: 코인, 오답노트, 숙련도, 스티커, 피자 가게 진행이 처음 상태로 돌아가요. 이름, 암호, PIN은 그대로예요.</p><button class="btn alt" data-act="wipe">학습 기록 초기화</button></div>
  <div class="card"><h3>코인 기록</h3><div class="scroll"><table><tbody>${S.coinLog.slice(0, 15).map(c => `<tr><td>${c.d.slice(5)}</td><td>${esc(c.why)}</td><td class="n">${c.n > 0 ? '+' : ''}${c.n}</td></tr>`).join('') || '<tr><td class="mute">아직 없어요</td></tr>'}</tbody></table></div></div></div></div>`;
  $('#bk').value = backupCode();
}
function adminSave() {
  S.gameMin = +$('#ag').value; S.autoRead = $('#aread').checked; const pw = $('#apw').value, ad = $('#aad').value, c = parseInt($('#acoin').value, 10);
  if (pw) { if (/^\d{4}$/.test(pw)) S.pw = pw; else return toast('암호는 숫자 4자리'); }
  if (ad) { if (/^\d{4}$/.test(ad)) S.admin = ad; else return toast('PIN은 숫자 4자리'); }
  if (c) { S.coins = Math.max(0, S.coins + c); S.coinLog.unshift({ d: dk(), n: c, why: '보호자 조정' }); }
  save(); toast('저장했어요'); shell();
}
function cleanSkills() { // drop records of units that no longer exist (grade 2 → grade 3), so old backups still load
  for (const x of SK) sk(x.id);
  for (const id of Object.keys(S.skills)) if (!SKM[id]) delete S.skills[id];
  for (const id of Object.keys(S.badges || {})) if (!SKM[id]) delete S.badges[id];
  S.reviews = (S.reviews || []).filter(r => SKM[r.sk]);
  for (const D of Object.values(S.days || {})) if ((D.tasks || []).some(t => t.sk && !SKM[t.sk]) || (D.xt || []).some(t => t.sk && !SKM[t.sk])) { if (!D.done) { D.tasks = []; D.i = 0; } D.xt = []; D.xi = 0; }
  PizzaGame.normalize();
}
const reSkills = () => { cleanSkills(); markGift(); }; // after a restore or merge: restored records never earn the welcome gift again

/* ---------------- events ---------------- */
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  const d = b.dataset;
  if (d.go) { if (b.closest('.sheet')) b.closest('.sheet').remove(); return go(d.go); }
  if (d.ch != null) return answer(+d.ch);
  if (d.np != null) {
    if (!Q || Q.done) return;
    if (d.np === 'ok') return Q.val ? answer(Q.val) : null;
    Q.val = d.np === 'del' ? Q.val.slice(0, -1) : (Q.val.length < 5 ? (Q.val === '0' ? '' : Q.val) + d.np : Q.val);
    const v = $('#val'); if (v) v.textContent = Q.val; return;
  }
  if (d.free) { const id = d.free, sci = SKM[id].area === 'sci'; const list = sci ? sciSeeds(id, 5).map(sd => pTask(id, 'free', sd)) : Array.from({ length: 5 }, () => pTask(id, 'free')); return startFree(list, 'free'); }
  if (d.page) { bookPage = d.page; return renderBook(); }
  if (d.alv || d.ad) return;
  switch (d.act) {
    case 'admin': return openAdmin();
    case 'adminout': adminOK = false; return go('home');
    case 'startplan': return startPlan();
    case 'startext': return startExt();
    case 'quit': SESSION = null; Q = null; save(); return shell();
    case 'say': return Q && speak(Q.p.say);
    case 'hint': return onHint();
    case 'next': Q = null; return nextTask();
    case 'startreview': return startFree(dueReviews().map(r => ({ t: 'rv', rid: r.id, ctx: 'rv' })), 'review');
    case 'asave': return adminSave();
    case 'wsave': S.week.m = $('#wm').value; S.week.s = $('#ws').value; S.week.k = weekKey(); { const D = day(); if (!D.done && !D.i) D.tasks = []; } save(); toast('이번 주 단원을 바꿨어요'); return;
    case 'bkcopy': navigator.clipboard?.writeText($('#bk').value).then(() => toast('복사했어요'), () => { $('#bk').select(); toast('코드를 길게 눌러 복사해 주세요'); }); return;
    case 'bksend': return copyBackup();
    case 'bkfile': { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([backupCode()], { type: 'text/plain' })); a.download = `pizza-junior-backup-${dk()}.txt`; document.body.appendChild(a); a.click(); a.remove(); S.lastBk = dk(); save(); toast('백업 파일을 저장했어요'); return; }
    case 'bkmerge': try { const o = readCode($('#bkin').value); S = mergeState(S, o); reSkills(); save(); toast('합쳤어요'); shell(); } catch (er) { codeErr(er); } return;
    case 'bkload': try { const o = readCode($('#bkin').value); sheet('<div class="stack"><h2>백업을 불러올까요?</h2><p>지금 기록은 백업 내용으로 바뀌어요.</p><div class="row"><button class="btn" id="bkyes">불러오기</button><button class="btn alt" data-close>취소</button></div></div>', s => { $('#bkyes').onclick = () => { S = Object.assign(fresh(), o); reSkills(); save(); s.remove(); toast('불러왔어요'); shell(); }; }); } catch (er) { codeErr(er); } return;
    case 'preview': PREVIEW = JSON.stringify(S); PizzaGame.startPreview(); { const D = day(); D.done = true; D.game = 0; } return go('shop');
    case 'endpreview': S = JSON.parse(PREVIEW); PREVIEW = null; return go('admin');
    case 'wipe': return sheet('<div class="stack"><h2>학습 기록을 초기화할까요?</h2><p>코인, 오답노트, 숙련도, 스티커, 피자 가게 진행이 처음 상태로 돌아가요. 되돌릴 수 없어요.</p><div class="row"><button class="btn" id="wipeyes">초기화</button><button class="btn alt" data-close>취소</button></div></div>', s => { $('#wipeyes').onclick = () => { S = wipe(S); S.onboard = false; PizzaGame.normalize(); save(); s.remove(); toast('초기화했어요'); route(); }; });
  }
});
document.addEventListener('change', e => { const d = e.target.dataset; if (d.actChange === 'bkfin' && e.target.files[0]) e.target.files[0].text().then(t => { try { const o = readCode(t); S = mergeState(S, o); reSkills(); save(); toast('합쳤어요'); shell(); } catch (er) { codeErr(er); } }); if (d.alv) { sk(d.alv).lv = +e.target.value; save(); } if (d.ad) { sk(d.ad).d = +e.target.value; save(); } });
document.addEventListener('keydown', e => { if (!SESSION || !Q || Q.done || Q.p.type !== 'num' || e.target.matches('input,textarea,select')) return; if (/^\d$/.test(e.key) && Q.val.length < 5) Q.val = (Q.val === '0' ? '' : Q.val) + e.key; else if (e.key === 'Backspace') Q.val = Q.val.slice(0, -1); else if (e.key === 'Enter' && Q.val) return answer(Q.val); else return; const v = $('#val'); if (v) v.textContent = Q.val; });
document.addEventListener('pointerdown', () => { if (SESSION) tickTime(); }, { passive: true });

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
