/* Grade 2 problem generators (math + science) for 피자 수학 교실 주니어.
   make(sk, seed, d) returns a problem:
   { text (English, may hold <b>), say (English for read-aloud), fig (svg or ''), type: 'mc' | 'num',
     choices (mc, already shuffled), ans (mc: string, num: number), unit, hints: [light, detailed] (Korean), sol (Korean) }
   Same seed + same d always gives the same problem, so the mistake log can bring it back. */
(function (root) {
  const rng = seed => { let s = seed >>> 0 || 1; return () => { s += 0x6D2B79F5; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const R = r => ({ i: (a, b) => a + Math.floor(r() * (b - a + 1)), p: arr => arr[Math.floor(r() * arr.length)], sh: arr => { arr = arr.slice(); for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; } });
  const strip = s => String(s).replace(/<[^>]+>/g, '').replace(/_{2,}/g, 'blank');
  const NAMES = ['Tom', 'Lily', 'Ben', 'Mia', 'Sam', 'Zoe', 'Leo', 'Emma', 'Max', 'Ella'];

  /* ---------- figures ---------- */
  const svg = (w, h, body, cls = '') => `<svg class="pfig ${cls}" viewBox="0 0 ${w} ${h}" role="img">${body}</svg>`;
  const lab = (x, y, t, a = 'middle', sz = 14) => `<text x="${x}" y="${y}" text-anchor="${a}" class="fl" style="font-size:${sz}px">${t}</text>`;
  function figBlocks(h, t, o) {
    let x = 10, b = '';
    for (let i = 0; i < h; i++) { b += `<rect x="${x}" y="10" width="40" height="40" class="fs"/>`; for (let k = 1; k < 10; k++) b += `<line x1="${x + k * 4}" y1="10" x2="${x + k * 4}" y2="50" class="fk" style="stroke-width:.6"/><line x1="${x}" y1="${10 + k * 4}" x2="${x + 40}" y2="${10 + k * 4}" class="fk" style="stroke-width:.6"/>`; x += 48; }
    if (h) x += 6;
    for (let i = 0; i < t; i++) { b += `<rect x="${x}" y="10" width="8" height="40" class="fh" style="stroke:var(--ink);stroke-width:1.2"/>`; x += 12; }
    if (t) x += 6;
    for (let i = 0; i < o; i++) b += `<rect x="${x + (i % 3) * 11}" y="${18 + Math.floor(i / 3) * 11}" width="8" height="8" class="fy"/>`;
    if (o) x += 36;
    return svg(Math.max(x + 4, 120), 60, b, 'wide');
  }
  function figClock(h, m) {
    const c = 80, hr = ((h % 12) + m / 60) * 30 * Math.PI / 180, mn = m * 6 * Math.PI / 180;
    let b = `<circle cx="${c}" cy="${c}" r="70" class="fs"/><circle cx="${c}" cy="${c}" r="70" class="fk"/>`;
    for (let i = 1; i <= 12; i++) { const a = i * 30 * Math.PI / 180; b += lab(c + 55 * Math.sin(a), c - 55 * Math.cos(a) + 5, i, 'middle', 15); }
    for (let i = 0; i < 60; i++) { const a = i * 6 * Math.PI / 180, r1 = i % 5 ? 66 : 63; b += `<line x1="${c + r1 * Math.sin(a)}" y1="${c - r1 * Math.cos(a)}" x2="${c + 70 * Math.sin(a)}" y2="${c - 70 * Math.cos(a)}" class="fk" style="stroke-width:${i % 5 ? .8 : 2}"/>`; }
    b += `<line x1="${c}" y1="${c}" x2="${c + 34 * Math.sin(hr)}" y2="${c - 34 * Math.cos(hr)}" style="stroke:var(--tom);stroke-width:6;stroke-linecap:round"/>`;
    b += `<line x1="${c}" y1="${c}" x2="${c + 54 * Math.sin(mn)}" y2="${c - 54 * Math.cos(mn)}" style="stroke:var(--ink);stroke-width:3.5;stroke-linecap:round"/><circle cx="${c}" cy="${c}" r="5" class="fd"/>`;
    return svg(160, 160, b, 'clock');
  }
  function figRuler(a, b, what) {
    const u = 26, x0 = 20, n = 12; let s = `<rect x="${x0 - 8}" y="58" width="${n * u + 16}" height="44" rx="4" style="fill:var(--che2);stroke:var(--ink);stroke-width:1.5"/>`;
    for (let i = 0; i <= n * 10; i++) { const x = x0 + i * u / 10, L = i % 10 ? (i % 5 ? 7 : 11) : 16; s += `<line x1="${x}" y1="58" x2="${x}" y2="${58 + L}" class="fk" style="stroke-width:${i % 10 ? .7 : 1.4}"/>`; if (i % 10 === 0) s += lab(x, 92, i / 10, 'middle', 12); }
    const xa = x0 + a * u, xb = x0 + b * u;
    if (what === 'pencil') s += `<rect x="${xa}" y="26" width="${xb - xa - 16}" height="18" style="fill:var(--che);stroke:var(--ink);stroke-width:1.5"/><path d="M${xb - 16} 26 L${xb} 35 L${xb - 16} 44 Z" style="fill:#f3d6a8;stroke:var(--ink);stroke-width:1.5"/><rect x="${xa - 6}" y="26" width="8" height="18" rx="2" style="fill:var(--tom);stroke:var(--ink);stroke-width:1.5"/>`;
    else s += `<rect x="${xa}" y="28" width="${xb - xa}" height="16" rx="8" style="fill:var(--bas);stroke:var(--ink);stroke-width:1.5"/>`;
    s += `<line x1="${xa}" y1="46" x2="${xa}" y2="58" class="fk" style="stroke-dasharray:2 2"/><line x1="${xb}" y1="46" x2="${xb}" y2="58" class="fk" style="stroke-dasharray:2 2"/>`;
    return svg(n * u + 40, 106, s, 'wide');
  }
  const poly = (cx, cy, r, n, rot = -90) => Array.from({ length: n }, (_, i) => { const a = (rot + i * 360 / n) * Math.PI / 180; return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`; }).join(' ');
  function shapeSvg(k, cx, cy, r) {
    if (k === 'circle') return `<circle cx="${cx}" cy="${cy}" r="${r}" class="fs"/>`;
    if (k === 'square') return `<rect x="${cx - r * .8}" y="${cy - r * .8}" width="${r * 1.6}" height="${r * 1.6}" class="fs"/>`;
    if (k === 'rectangle') return `<rect x="${cx - r * 1.2}" y="${cy - r * .7}" width="${r * 2.4}" height="${r * 1.4}" class="fs"/>`;
    const n = { triangle: 3, pentagon: 5, hexagon: 6 }[k]; return `<polygon points="${poly(cx, cy, r, n)}" class="fs"/>`;
  }
  const figShape = k => svg(200, 140, shapeSvg(k, 100, 72, 55));
  const figRow = (ks, q) => svg(ks.length * 56 + 10, 64, ks.map((k, i) => k === '?' ? `<rect x="${12 + i * 56}" y="8" width="48" height="48" rx="8" style="fill:none;stroke:var(--tom);stroke-width:2;stroke-dasharray:5 4"/>${lab(36 + i * 56, 41, '?', 'middle', 24)}` : shapeSvg(k, 36 + i * 56, 32, 21)).join(''), 'wide');
  function figGroups(k, n) {
    let b = ''; const pos = [[0, 0], [-10, -10], [10, 10], [10, -10], [-10, 10], [0, -14], [0, 14], [-14, 0], [14, 0]];
    const P = { 1: [0], 2: [1, 2], 3: [1, 2, 0], 4: [1, 2, 3, 4], 5: [1, 2, 3, 4, 0], 6: [1, 2, 3, 4, 7, 8], 7: [1, 2, 3, 4, 7, 8, 0], 8: [1, 2, 3, 4, 5, 6, 7, 8], 9: [0, 1, 2, 3, 4, 5, 6, 7, 8] }[n];
    for (let g = 0; g < k; g++) { const cx = 40 + (g % 5) * 72, cy = 40 + Math.floor(g / 5) * 72; b += `<circle cx="${cx}" cy="${cy}" r="32" style="fill:var(--che2);stroke:var(--ink);stroke-width:1.5"/>`; P.forEach(j => b += `<circle cx="${cx + pos[j][0]}" cy="${cy + pos[j][1]}" r="5.5" style="fill:var(--tom)"/>`); }
    return svg(Math.min(k, 5) * 72 + 8, Math.ceil(k / 5) * 72 + 8, b, 'wide');
  }
  function figArray(rows, cols) { let b = ''; for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) b += `<circle cx="${20 + j * 26}" cy="${20 + i * 26}" r="9" style="fill:var(--tom)"/>`; return svg(cols * 26 + 14, rows * 26 + 14, b); }
  function figGraph(title, cats, vals, col) {
    const W = 50 + Math.max(...vals) * 30 + 60; let b = lab(10, 20, title, 'start', 15);
    cats.forEach((c, i) => { const y = 46 + i * 36; b += lab(80, y + 5, c, 'end', 14); for (let j = 0; j < vals[i]; j++) b += `<circle cx="${100 + j * 30}" cy="${y}" r="11" style="fill:${col[i]};stroke:var(--ink);stroke-width:1"/>`; b += `<line x1="88" y1="${y + 18}" x2="${W}" y2="${y + 18}" class="fk" style="stroke-width:.5"/>`; });
    return svg(Math.max(W, 260), 40 + cats.length * 36, b, 'wide');
  }

  /* ---------- helpers ---------- */
  const mc = (r, text, ans, wrong, hints, sol, fig = '') => { const ch = [String(ans)]; for (const w of wrong) { const s = String(w); if (!ch.includes(s) && ch.length < 4) ch.push(s); } return { text, fig, type: 'mc', choices: R(r).sh(ch), ans: String(ans), hints, sol }; };
  const num = (text, ans, hints, sol, fig = '', unit = '') => ({ text, fig, type: 'num', ans, unit, hints, sol });
  const near = (r, a, spread, n = 3, min = 0) => { const s = new Set(); let g = 0; while (s.size < n && g++ < 60) { const v = a + R(r).i(-spread, spread); if (v !== a && v >= min) s.add(v); } return [...s]; };

  /* ---------- math ---------- */
  const G = {};
  G.m_num3 = (r, d) => {
    const x = R(r), h = x.i(1, d === 1 ? 5 : 9), t = x.i(0, 9), o = x.i(0, 9), n = h * 100 + t * 10 + o;
    const k = d === 1 ? x.p([0, 0, 1]) : d === 2 ? x.p([1, 2, 3]) : x.p([3, 4, 5]);
    if (k === 0) return num(`Look at the blocks. What number is <b>${h} hundreds, ${t} tens and ${o} ones</b>?`, n, ['큰 네모는 100, 긴 막대는 10, 작은 네모는 1이에요.', `백의 자리 ${h}, 십의 자리 ${t}, 일의 자리 ${o}를 차례로 써요.`], `100이 ${h}개, 10이 ${t}개, 1이 ${o}개 → ${n}`, figBlocks(Math.min(h, 5), t, o));
    if (k === 1) { const pos = x.i(0, 2), dg = String(n)[pos], v = +dg * [100, 10, 1][pos]; if (+dg === 0) return G.m_num3(r, d); return mc(r, `What is the value of the digit <b>${dg}</b> in <b>${n}</b>?`, v, [+dg, +dg * 10, +dg * 100, +dg * 1000].filter(z => z !== v), ['숫자가 어느 자리에 있는지 봐요.', `${n}에서 ${dg}는 ${['백', '십', '일'][pos]}의 자리에 있어요.`], `${dg}는 ${['백', '십', '일'][pos]}의 자리 → ${v}`); }
    if (k === 2) { const a = n, b = n + x.p([-1, 1]) * x.p([x.i(1, 9) * 10, x.i(1, 9), 100]); if (b < 100 || b > 999) return G.m_num3(r, d); const big = Math.max(a, b); return mc(r, `Which number is <b>greater</b>?`, big, [Math.min(a, b)], ['백의 자리부터 비교해요.', '백의 자리가 같으면 십의 자리, 그것도 같으면 일의 자리를 비교해요.'], `${a}와 ${b} 중에서 더 큰 수는 ${big}`); }
    if (k === 3) { const st = x.p([10, 100]), s0 = st === 10 ? x.i(10, 95) * 10 : x.i(1, 5) * 100 + t * 10, seq = [0, 1, 2, 3].map(i => s0 + i * st); return num(`Count by ${st}s: <b>${seq.slice(0, 3).join(', ')}, ___</b>`, seq[3], [`${st}씩 커지고 있어요.`, `${seq[2]}에 ${st}을 더해요.`], `${seq[2]} + ${st} = ${seq[3]}`); }
    if (k === 4) { const st = x.p([10, 100]), more = x.p([true, false]), m = more ? Math.min(n, 899 - (st === 10 ? 0 : 0)) : Math.max(n, 210); if (more && m + st > 999) return G.m_num3(r, d); const a = more ? m + st : m - st; return num(`What is <b>${st} ${more ? 'more' : 'less'}</b> than <b>${m}</b>?`, a, [`${more ? 'more는 더 큰 수' : 'less는 더 작은 수'}를 말해요.`, `${st === 100 ? '백' : '십'}의 자리 숫자만 1 ${more ? '커져요' : '작아져요'}.`], `${m} ${more ? '+' : '−'} ${st} = ${a}`); }
    const ns = x.sh([n, ...near(r, Math.min(Math.max(n, 220), 880), 120, 3, 100).filter(v => v < 1000 && v !== n)]).slice(0, 4), sm = Math.min(...ns); if (ns.length < 3) return G.m_num3(r, d); return mc(r, `Which is the <b>smallest</b> number?`, sm, ns.filter(v => v !== sm), ['smallest는 가장 작은 수예요.', '백의 자리 숫자가 가장 작은 것을 먼저 찾아요.'], `가장 작은 수: ${sm}`);
  };
  G.m_num4 = (r, d) => {
    const x = R(r), th = x.i(1, 9), h = x.i(0, 9), t = x.i(0, 9), o = x.i(0, 9), n = th * 1000 + h * 100 + t * 10 + o;
    const k = d === 1 ? x.p([0, 1]) : d === 2 ? x.p([1, 2, 3]) : x.p([2, 3, 4]);
    if (k === 0) return num(`What number is <b>${th} thousands, ${h} hundreds, ${t} tens and ${o} ones</b>?`, n, ['천의 자리부터 차례로 숫자를 써요.', `천 ${th}, 백 ${h}, 십 ${t}, 일 ${o} → 0도 빠뜨리지 말고 써요.`], `${th}${h}${t}${o} → ${n}`);
    if (k === 1) { const pos = x.i(0, 3), dg = String(n)[pos], v = +dg * [1000, 100, 10, 1][pos]; if (+dg === 0) return G.m_num4(r, d); return mc(r, `What is the value of the digit <b>${dg}</b> in <b>${n}</b>?`, v, [+dg, +dg * 10, +dg * 100, +dg * 1000].filter(z => z !== v), ['숫자가 어느 자리에 있는지 봐요.', `${n}에서 ${dg}는 ${['천', '백', '십', '일'][pos]}의 자리예요.`], `${['천', '백', '십', '일'][pos]}의 자리 ${dg} → ${v}`); }
    if (k === 2) { const st = x.p([100, 1000]), s0 = st === 100 ? th * 1000 + x.i(0, 6) * 100 : x.i(1, 5) * 1000 + h * 100, seq = [0, 1, 2, 3].map(i => s0 + i * st); return num(`Count by ${st}s: <b>${seq.slice(0, 3).join(', ')}, ___</b>`, seq[3], [`${st}씩 커지고 있어요.`, `${seq[2]}에 ${st}을 더해요.`], `${seq[2]} + ${st} = ${seq[3]}`); }
    if (k === 3) { const b = n + x.p([-1, 1]) * x.p([1, 10, 100]); return mc(r, `Which number is <b>greater</b>?`, Math.max(n, b), [Math.min(n, b)], ['천의 자리부터 비교해요.', '같은 자리 숫자가 처음 달라지는 곳을 찾아요.'], `더 큰 수는 ${Math.max(n, b)}`); }
    const q = x.p([0, 1]); if (q === 0) return num(`How many <b>hundreds</b> make <b>1000</b>?`, 10, ['100을 몇 번 더하면 1000이 될까요?', '100, 200, 300 … 하고 세어 봐요.'], '100이 10개면 1000');
    if (n > 8999) return G.m_num4(r, d); return num(`What is <b>1000 more</b> than <b>${n}</b>?`, n + 1000, ['천의 자리 숫자만 바뀌어요.', `천의 자리 ${th}가 ${th + 1}이 돼요.`], `${n} + 1000 = ${n + 1000}`);
  };
  G.m_add = (r, d) => {
    const x = R(r); let a, b;
    if (d === 1) { a = x.i(12, 79); b = x.i(2, 9); }
    else if (d === 2) { const ao = x.i(2, 9), bo = x.i(11 - ao > 9 ? 9 : 11 - ao, 9); a = x.i(1, 4) * 10 + ao; b = x.i(1, 4) * 10 + bo; }
    else { a = x.i(25, 89); b = x.i(25, 89); }
    if (!(b > 0)) return G.m_add(r, 1);
    const o = (a % 10) + (b % 10), s = a + b;
    return num(`<b>${a} + ${b} = ___</b>`, s, ['일의 자리끼리 먼저 더해요.', `일의 자리: ${a % 10} + ${b % 10} = ${o}${o >= 10 ? ` → 10이 넘으니 십의 자리로 1을 올려요.` : ''}`], `일의 자리 ${a % 10}+${b % 10}=${o}${o >= 10 ? ' (받아올림 1)' : ''}\n${a} + ${b} = ${s}`);
  };
  G.m_sub = (r, d) => {
    const x = R(r); let a, b;
    if (d === 1) { a = x.i(20, 90); b = x.i(2, 9); } else if (d === 2) { a = x.i(30, 95); b = x.i(11, a - 10); } else { a = x.i(110, 190); b = x.i(25, 89); }
    if ((a % 10) >= (b % 10) && d > 1 && x.i(0, 3)) b = Math.max(1, b + ((a % 10) + 1 - (b % 10)));
    if (b >= a) return G.m_sub(r, d);
    const borrow = (a % 10) < (b % 10), dd = a - b;
    return num(`<b>${a} − ${b} = ___</b>`, dd, ['일의 자리부터 빼요.', borrow ? `일의 자리 ${a % 10}에서 ${b % 10}를 뺄 수 없어요. 십의 자리에서 10을 빌려와서 ${a % 10 + 10} − ${b % 10}로 계산해요.` : `일의 자리: ${a % 10} − ${b % 10} = ${(a % 10) - (b % 10)}`], `${borrow ? `받아내림: ${a % 10 + 10} − ${b % 10} = ${a % 10 + 10 - b % 10}\n` : ''}${a} − ${b} = ${dd}`);
  };
  G.m_word = (r, d) => {
    const x = R(r), A = x.p(NAMES), B = x.p(NAMES.filter(n => n !== A)), big = d === 1 ? 40 : d === 2 ? 80 : 99;
    const item = x.p([['stickers', '스티커'], ['pizza slices', '피자 조각'], ['marbles', '구슬'], ['crayons', '크레파스'], ['cookies', '쿠키'], ['books', '책']]);
    const k = x.p(d === 1 ? [0, 1] : [0, 1, 2, 3]);
    const a = x.i(Math.floor(big / 2), big), b = x.i(5, Math.floor(big / 2));
    if (k === 0) return num(`${A} has ${a} ${item[0]}. ${A} gets ${b} more. How many ${item[0]} does ${A} have now?`, a + b, ['"gets more"는 더 받았다는 뜻이에요. 늘어나면 덧셈!', `${a} + ${b}를 계산해요.`], `${a} + ${b} = ${a + b}`, '', item[0]);
    if (k === 1) return num(`${A} has ${a} ${item[0]}. ${A} gives ${b} to ${B}. How many ${item[0]} are left?`, a - b, ['"gives"는 주었다, "left"는 남은 것이에요. 줄어들면 뺄셈!', `${a} − ${b}를 계산해요.`], `${a} − ${b} = ${a - b}`, '', item[0]);
    if (k === 2) return num(`${A} has ${a} ${item[0]}. ${B} has ${b} ${item[0]}. How many <b>more</b> ${item[0]} does ${A} have than ${B}?`, a - b, ['"How many more"는 얼마나 더 많은지, 두 수의 차이를 묻는 거예요.', `큰 수에서 작은 수를 빼요: ${a} − ${b}`], `${a} − ${b} = ${a - b}`, '', item[0]);
    const c = x.i(5, 30); return num(`There are ${a} ${item[0]} in a box. ${A} puts in ${b} more, then takes out ${c}. How many ${item[0]} are in the box now?`, a + b - c, ['두 번에 나눠서 계산해요. 먼저 넣은 것, 그다음 꺼낸 것!', `${a} + ${b} = ${a + b}, 그다음 ${a + b} − ${c}`], `${a} + ${b} = ${a + b}\n${a + b} − ${c} = ${a + b - c}`, '', item[0]);
  };
  const SH = { triangle: ['삼각형', 3], square: ['정사각형', 4], rectangle: ['직사각형', 4], pentagon: ['오각형', 5], hexagon: ['육각형', 6], circle: ['원', 0] };
  G.m_shape = (r, d) => {
    const x = R(r), k = d === 1 ? x.p([0, 1]) : d === 2 ? x.p([1, 2, 3]) : x.p([3, 4, 5]);
    const sh = x.p(d === 1 ? ['triangle', 'square', 'rectangle', 'circle'] : ['triangle', 'square', 'rectangle', 'pentagon', 'hexagon']);
    if (k === 0 || (k === 1 && sh === 'circle')) return mc(r, `What is the name of this shape?`, sh, Object.keys(SH).filter(s => s !== sh && !(sh === 'square' && s === 'rectangle')), ['변(곧은 선)이 몇 개인지 세어 봐요.', `변이 ${SH[sh][1]}개인 도형이에요${sh === 'circle' ? ' (둥글고 변이 없어요)' : ''}.`], `${sh} = ${SH[sh][0]}`, figShape(sh));
    if (k === 1) return num(`How many <b>sides</b> does this shape have?`, SH[sh][1], ['sides는 변, 곧은 선이에요.', '한 변을 시작점으로 정하고 손가락으로 짚으며 돌아가며 세어요.'], `${SH[sh][0]}의 변은 ${SH[sh][1]}개`, figShape(sh));
    if (k === 2) return num(`How many <b>corners</b> does this shape have?`, SH[sh][1], ['corners는 꼭짓점, 두 변이 만나는 뾰족한 곳이에요.', '도형은 변의 수와 꼭짓점의 수가 같아요.'], `${SH[sh][0]}의 꼭짓점은 ${SH[sh][1]}개`, figShape(sh));
    if (k === 3) { const t = x.p(['triangle', 'square', 'circle']), row = Array.from({ length: x.i(6, 8) }, () => x.p(['triangle', 'square', 'circle'])), n = row.filter(s => s === t).length; if (!n) return G.m_shape(r, d); return num(`How many <b>${t}s</b> are there?`, n, [`${t}은 ${SH[t][0]}이에요.`, '하나씩 짚으면서 세어요. 센 것은 마음속으로 표시해요.'], `${SH[t][0]}: ${n}개`, figRow(row)); }
    if (k === 4) return mc(r, `Which shape has <b>no corners</b>?`, 'circle', ['triangle', 'square', 'hexagon', 'pentagon'], ['꼭짓점이 없으려면 뾰족한 곳이 없어야 해요.', '둥근 도형을 찾아요.'], '원(circle)은 변도 꼭짓점도 없어요.');
    const n = x.p([3, 4, 5, 6]), right = { 3: 'triangle', 4: x.p(['square', 'rectangle']), 5: 'pentagon', 6: 'hexagon' }[n];
    return mc(r, `Which shape has <b>${n} sides</b>?`, right, Object.keys(SH).filter(s => SH[s][1] !== n), ['변의 수를 떠올려 봐요: 삼각형 3, 사각형 4 …', `"삼", "사", "오", "육"이 변의 수예요. ${n}개면 ${SH[right][0]}!`], `변이 ${n}개 → ${right}`);
  };
  G.m_len = (r, d) => {
    const x = R(r), k = d === 1 ? 0 : d === 2 ? x.p([0, 1, 2]) : x.p([2, 3, 4]);
    if (k === 0) { const L = x.i(3, 11); return num(`How long is the pencil?`, L, ['연필 끝이 자의 0에 맞춰져 있어요.', '연필 뾰족한 끝이 가리키는 큰 눈금 숫자를 읽어요.'], `0부터 ${L}까지 → ${L} cm`, figRuler(0, L, 'pencil'), 'cm'); }
    if (k === 1) { const a = x.i(1, 5), L = x.i(3, 12 - a); return num(`How long is the green bar?`, L, ['막대가 0에서 시작하지 않아요!', `${a}부터 ${a + L}까지 1 cm가 몇 번인지 세거나, ${a + L} − ${a}를 계산해요.`], `${a + L} − ${a} = ${L} cm`, figRuler(a, a + L, 'bar'), 'cm'); }
    if (k === 2) { const m = x.i(1, 4), c = x.i(1, 99); return num(`<b>${m} m ${c} cm = ___ cm</b>`, m * 100 + c, ['1 m는 100 cm예요.', `${m} m = ${m * 100} cm, 여기에 ${c} cm를 더해요.`], `${m * 100} + ${c} = ${m * 100 + c} cm`, '', 'cm'); }
    if (k === 3) { const a = x.i(12, 60), b = x.i(12, 39); return num(`A ribbon is ${a} cm long. Another ribbon is ${b} cm long. How long are they <b>together</b>?`, a + b, ['together는 합쳐서, 덧셈이에요.', `${a} + ${b}`], `${a} + ${b} = ${a + b} cm`, '', 'cm'); }
    const m = x.i(1, 3), c = x.i(5, 60), cm2 = m * 100 + c + x.p([-1, 1]) * x.i(5, 40), L1 = m * 100 + c, lg = L1 > cm2 ? `${m} m ${c} cm` : `${cm2} cm`;
    return mc(r, `Which is <b>longer</b>?`, lg, [L1 > cm2 ? `${cm2} cm` : `${m} m ${c} cm`], ['단위를 똑같이 cm로 바꿔서 비교해요.', `${m} m ${c} cm = ${L1} cm`], `${L1} cm와 ${cm2} cm 비교 → ${lg}`);
  };
  G.m_mul = (r, d) => {
    const x = R(r), k = d === 1 ? x.p([0, 1]) : d === 2 ? x.p([1, 2, 3]) : x.p([2, 3, 4]);
    const g = x.i(2, d === 1 ? 4 : 5), n0 = x.i(2, d === 1 ? 5 : 6), n = n0 === g ? n0 + 1 : n0;
    if (k === 0) return num(`There are <b>${g} plates</b>. Each plate has <b>${n} pepperoni</b>. How many pepperoni in all?`, g * n, [`${n}씩 묶어 세어요.`, `${Array(g).fill(n).join(' + ')}`], `${Array(g).fill(n).join(' + ')} = ${g * n}`, figGroups(g, n));
    if (k === 1) return mc(r, `Which one shows <b>${g} groups of ${n}</b>?`, Array(g).fill(n).join(' + '), [Array(n).fill(g).join(' + ') === Array(g).fill(n).join(' + ') ? `${g} + ${n} + ${g}` : Array(n).fill(g).join(' + '), `${g} + ${n}`, Array(g).fill(n + 1).join(' + ')], [`"${n}씩 ${g}묶음"이라는 뜻이에요.`, `${n}을 ${g}번 더해요.`], `${n}씩 ${g}묶음 = ${Array(g).fill(n).join(' + ')}`, figGroups(g, n));
    if (k === 2) return mc(r, `<b>${Array(g).fill(n).join(' + ')}</b> is the same as …`, `${g} × ${n}`, [`${g} + ${n}`, `${n} × ${n}`, `${g} × ${g}`].filter(s => s !== `${g} × ${n}`), ['같은 수를 여러 번 더하면 곱셈으로 쓸 수 있어요.', `${n}을 ${g}번 더했어요 → ${g} × ${n}`], `${n}을 ${g}번 → ${g} × ${n} = ${g * n}`);
    if (k === 3) return num(`How many dots? <b>${g} × ${n} = ___</b>`, g * n, ['한 줄에 몇 개, 몇 줄인지 봐요.', `${n}개씩 ${g}줄 → ${n}씩 뛰어 세기`], `${g} × ${n} = ${g * n}`, figArray(g, n));
    const b = x.i(3, 6), p = x.i(2, 5); return num(`One pizza box holds ${p} pizzas. How many pizzas are in ${b} boxes?`, b * p, ['상자 하나에 몇 판, 상자가 몇 개인지 찾아요.', `${p}씩 ${b}번 → ${b} × ${p}`], `${b} × ${p} = ${b * p}`, '', 'pizzas');
  };
  G.m_times = (r, d) => {
    const x = R(r), tbl = x.p(d === 1 ? [2, 5, 10] : d === 2 ? [3, 4, 6, 2, 5] : [7, 8, 9, 6]), m = x.i(2, 9);
    const k = d === 3 ? x.p([0, 1, 2]) : d === 2 ? x.p([0, 0, 2]) : 0;
    if (k === 1) return num(`<b>${tbl} × ___ = ${tbl * m}</b>`, m, [`${tbl}단을 외워 봐요.`, `${tbl}, ${tbl * 2}, ${tbl * 3} … 하고 ${tbl * m}이 될 때까지 몇 번 세었나요?`], `${tbl} × ${m} = ${tbl * m}`);
    if (k === 2) { const A = x.p(NAMES); return num(`${A} buys ${m} bags. Each bag has ${tbl} apples. How many apples?`, tbl * m, ['한 봉지에 몇 개, 몇 봉지인지 찾아요.', `${tbl}씩 ${m}묶음 → ${m} × ${tbl}`], `${m} × ${tbl} = ${tbl * m}`, '', 'apples'); }
    return num(`<b>${tbl} × ${m} = ___</b>`, tbl * m, [`${tbl}단이에요.`, `${tbl} × ${m - 1} = ${tbl * (m - 1)}에 ${tbl}을 더해요.`], `${tbl} × ${m} = ${tbl * m}`);
  };
  const tstr = (h, m) => `${((h - 1 + 12) % 12) + 1}:${String(m).padStart(2, '0')}`;
  G.m_time = (r, d) => {
    const x = R(r), h = x.i(1, 12), k = d === 1 ? 0 : d === 2 ? x.p([0, 0, 1]) : x.p([2, 3, 4]);
    if (k === 0) { const m = d === 1 ? x.p([0, 30]) : x.i(1, 11) * 5; return mc(r, `What time is it?`, tstr(h, m), [tstr(h + 1, m), tstr(h, (m + 30) % 60), tstr(m ? m / 5 : 12, h * 5 % 60), tstr(h - 1, m)], ['짧은 바늘(빨강)은 "시", 긴 바늘(검정)은 "분"이에요.', m === 0 ? '긴 바늘이 12에 있으면 "정각"이에요.' : `긴 바늘이 ${m / 5}을 가리키면 ${m / 5} × 5 = ${m}분이에요. 짧은 바늘이 두 숫자 사이에 있으면 작은 숫자를 읽어요.`], `${h}시 ${m}분 → ${tstr(h, m)}`, figClock(h, m)); }
    if (k === 1) return num(`How many <b>minutes</b> are in <b>1 hour</b>?`, 60, ['긴 바늘이 시계를 한 바퀴 돌면 1시간이에요.', '작은 눈금 60칸을 돌아요.'], '1시간 = 60분', '', 'minutes');
    if (k === 2) { const m = x.i(0, 5) * 10, add = x.p([10, 20, 30, 40]), t2 = h * 60 + m + add; return mc(r, `It is <b>${tstr(h, m)}</b>. What time will it be in <b>${add} minutes</b>?`, tstr(Math.floor(t2 / 60), t2 % 60), [tstr(h, (m + add) % 60), tstr(Math.floor(t2 / 60) + 1, t2 % 60), tstr(h + 1, m)], ['10분씩 앞으로 가 봐요.', `${m}분 + ${add}분 = ${m + add}분${m + add >= 60 ? ' → 60분이 넘으면 1시간이 지나요.' : ''}`], `${tstr(h, m)} + ${add}분 = ${tstr(Math.floor(t2 / 60), t2 % 60)}`, figClock(h, m)); }
    if (k === 3) return num(`How many <b>days</b> are in <b>1 week</b>?`, 7, ['월, 화, 수 … 요일을 세어 봐요.', '월화수목금토일'], '1주일 = 7일', '', 'days');
    const a = x.i(2, 3); return num(`<b>${a} hours = ___ minutes</b>`, a * 60, ['1시간은 60분이에요.', `60을 ${a}번 더해요.`], `${a}시간 = ${a * 60}분`, '', 'minutes');
  };
  G.m_graph = (r, d) => {
    const x = R(r), set = x.p([['Favorite fruits', ['apple', 'banana', 'grape', 'peach'], ['#d23c22', '#ffc53d', '#7b4fa0', '#f2a07b']], ['Favorite pizzas', ['cheese', 'pepperoni', 'veggie', 'Hawaiian'], ['#ffc53d', '#d23c22', '#2e7d4f', '#f2a07b']], ['Pets in our class', ['dog', 'cat', 'fish', 'rabbit'], ['#a0703c', '#888', '#3b82c4', '#eee']]]);
    const nC = d === 1 ? 3 : 4, cats = set[1].slice(0, nC), vals = x.sh([1, 2, 3, 4, 5, 6, 7].slice(0, d === 1 ? 5 : 7)).slice(0, nC), fig = figGraph(set[0], cats, vals, set[2]);
    const k = d === 1 ? x.p([0, 1]) : d === 2 ? x.p([0, 1, 2, 3]) : x.p([2, 3, 4]), i = x.i(0, nC - 1), j = (i + 1 + x.i(0, nC - 2)) % nC;
    if (k === 0) return num(`How many children chose <b>${cats[i]}</b>?`, vals[i], ['동그라미 하나가 한 명이에요.', `${cats[i]} 줄의 동그라미를 세어요.`], `${cats[i]}: ${vals[i]}명`, fig);
    if (k === 1) { const mx = cats[vals.indexOf(Math.max(...vals))]; return mc(r, `Which one did the <b>most</b> children choose?`, mx, cats.filter(c => c !== mx), ['most는 가장 많은 것이에요.', '동그라미 줄이 가장 긴 것을 찾아요.'], `가장 많은 것: ${mx}`, fig); }
    if (k === 2) { const a = Math.max(vals[i], vals[j]), b = Math.min(vals[i], vals[j]), A = cats[vals.indexOf(a)], B = cats[vals.indexOf(b)]; return num(`How many <b>more</b> children chose ${A} than ${B}?`, a - b, ['두 줄의 차이를 구해요.', `${a} − ${b}`], `${a} − ${b} = ${a - b}`, fig); }
    if (k === 3) { const mn = cats[vals.indexOf(Math.min(...vals))]; return mc(r, `Which one did the <b>fewest</b> children choose?`, mn, cats.filter(c => c !== mn), ['fewest는 가장 적은 것이에요.', '동그라미 줄이 가장 짧은 것을 찾아요.'], `가장 적은 것: ${mn}`, fig); }
    const tot = vals.reduce((a, b) => a + b, 0); return num(`How many children are there <b>in all</b>?`, tot, ['in all은 모두 합해서예요.', vals.join(' + ')], `${vals.join(' + ')} = ${tot}`, fig);
  };
  G.m_pattern = (r, d) => {
    const x = R(r), k = d === 1 ? x.p([0, 2]) : d === 2 ? x.p([0, 1, 2]) : x.p([1, 3]);
    if (k === 0) { const st = x.p(d === 1 ? [2, 5, 10] : [3, 4, 5, 10]), s0 = x.i(1, 30), seq = [0, 1, 2, 3, 4].map(i => s0 + i * st); return num(`What comes next? <b>${seq.slice(0, 4).join(', ')}, ___</b>`, seq[4], ['수가 얼마씩 커지는지 봐요.', `${seq[1]} − ${seq[0]} = ${st}, ${st}씩 커져요.`], `${seq[3]} + ${st} = ${seq[4]}`); }
    if (k === 1) { const st = x.p([2, 3, 5, 10]), s0 = x.i(40, 90), seq = [0, 1, 2, 3, 4].map(i => s0 - i * st); return num(`What comes next? <b>${seq.slice(0, 4).join(', ')}, ___</b>`, seq[4], ['수가 커지나요, 작아지나요?', `${st}씩 작아져요.`], `${seq[3]} − ${st} = ${seq[4]}`); }
    if (k === 2) { const pool = x.sh(['circle', 'square', 'triangle']), L = d === 1 ? 2 : 3, unit = pool.slice(0, L), n = x.i(5, 7), row = Array.from({ length: n }, (_, i) => unit[i % L]); return mc(r, `What shape comes next?`, unit[n % L], ['circle', 'square', 'triangle'].filter(s => s !== unit[n % L]), ['반복되는 묶음을 찾아요.', `${unit.map(s => SH[s][0]).join(', ')}이(가) 계속 반복돼요.`], `반복: ${unit.join(' → ')} → 다음은 ${unit[n % L]}`, figRow([...row, '?'])); }
    const a = x.i(1, 5), seq = [a, a + 1, a + 3, a + 6, a + 10]; return num(`What comes next? <b>${seq.slice(0, 4).join(', ')}, ___</b>`, seq[4], ['커지는 양이 같지 않아요. 차이를 적어 봐요.', '+1, +2, +3 … 다음은 +4!'], `${seq[3]} + 4 = ${seq[4]}`);
  };

  /* ---------- science banks: [question, [correct, ...wrong], [hint1, hint2], explanation] ---------- */
  const SCI = {
    s_matter: [
      ['Which one is a <b>liquid</b>?', ['milk', 'a rock', 'a spoon', 'an ice cube'], ['액체(liquid)는 흐르고, 담는 그릇에 따라 모양이 바뀌어요.', '컵에 따르면 컵 모양이 되는 것을 찾아요.'], '우유는 흐르는 액체예요. 돌, 숟가락, 얼음은 고체예요.'],
      ['Which one is a <b>solid</b>?', ['a block', 'juice', 'water', 'rain'], ['고체(solid)는 모양이 그대로 있어요.', '손으로 잡을 수 있고 흐르지 않는 것!'], '블록은 모양이 변하지 않는 고체예요.'],
      ['What happens to ice when it gets <b>warm</b>?', ['It melts into water.', 'It gets bigger.', 'It turns into a rock.', 'Nothing happens.'], ['얼음을 햇빛에 두면 어떻게 될까요?', 'melt는 녹는다는 뜻이에요.'], '얼음은 따뜻해지면 녹아서 물(액체)이 돼요.'],
      ['What happens to water in a freezer?', ['It freezes into ice.', 'It boils.', 'It turns into juice.', 'It disappears.'], ['냉동실은 아주 차가워요.', 'freeze는 얼다라는 뜻이에요.'], '물은 아주 차가워지면 얼어서 얼음(고체)이 돼요.'],
      ['Which liquid takes the shape of its cup?', ['All liquids do.', 'Only water.', 'Only milk.', 'No liquid does.'], ['물, 우유, 주스를 컵에 따르면 어떤 모양이 될까요?', '액체는 모두 그릇 모양을 따라가요.'], '모든 액체는 담긴 그릇의 모양이 돼요.'],
      ['Which is <b>hard</b>?', ['a stone', 'a pillow', 'a sponge', 'cotton'], ['hard는 딱딱한 거예요.', '눌러도 들어가지 않는 것을 골라요.'], '돌은 딱딱하고, 베개·스펀지·솜은 부드러워요.'],
      ['Which object can <b>bend</b> easily?', ['a rubber band', 'a glass cup', 'a brick', 'a rock'], ['bend는 구부리다예요.', '잡아당기고 휘어도 부러지지 않는 것!'], '고무줄은 잘 휘어지고 늘어나요.'],
      ['Chocolate left in the hot sun will …', ['melt', 'freeze', 'grow', 'turn to ice'], ['더운 날 초콜릿을 손에 쥐고 있으면?', '열을 받으면 녹아요.'], '초콜릿은 뜨거우면 녹아요 (melt).'],
      ['Which material is best for a <b>window</b>?', ['glass', 'wood', 'paper', 'cloth'], ['창문은 밖이 보여야 해요.', '빛이 통과하는 투명한 재료!'], '유리는 투명해서 밖이 잘 보여요.']
    ],
    s_plant: [
      ['What do plants need to grow?', ['water and sunlight', 'candy and toys', 'only darkness', 'only rocks'], ['우리가 화분을 키울 때 무엇을 주나요?', '물을 주고 햇빛이 드는 곳에 두어요.'], '식물은 물, 햇빛, 공기, 흙의 양분이 필요해요.'],
      ['Which part of a plant takes in <b>water</b> from the soil?', ['roots', 'flowers', 'leaves', 'fruit'], ['흙 속에 있는 부분이에요.', 'roots는 뿌리예요.'], '뿌리가 흙에서 물을 빨아들여요.'],
      ['Which part of a plant makes <b>seeds</b>?', ['flower', 'root', 'stem', 'soil'], ['꽃이 지고 나면 무엇이 생길까요?', 'flower는 꽃이에요.'], '꽃이 열매와 씨를 만들어요.'],
      ['What does the <b>stem</b> do?', ['holds the plant up', 'makes the soil', 'eats bugs', 'sings'], ['stem은 줄기예요.', '줄기는 식물을 세워 주고 물을 위로 날라요.'], '줄기는 식물을 받치고 물을 잎까지 옮겨요.'],
      ['A plant in a dark box for a week will …', ['turn yellow and weak', 'grow faster', 'turn blue', 'make candy'], ['식물은 햇빛으로 양분을 만들어요.', '빛이 없으면 잎이 노래지고 약해져요.'], '햇빛이 없으면 식물이 잘 자라지 못해요.'],
      ['Which grows from a <b>seed</b>?', ['a sunflower', 'a rock', 'a car', 'a spoon'], ['씨앗에서 자라는 것은 살아 있는 것이에요.', '해바라기 씨를 심어 본 적 있나요?'], '해바라기는 씨앗에서 자라요.'],
      ['Where do <b>leaves</b> get light?', ['from the Sun', 'from the soil', 'from the roots', 'from rain'], ['잎은 넓게 펼쳐져 있어요. 왜일까요?', '하늘에서 오는 빛!'], '잎은 해(Sun)의 빛을 받아요.'],
      ['How do bees help flowers?', ['They carry pollen.', 'They eat the roots.', 'They paint them.', 'They water them.'], ['벌은 이 꽃 저 꽃을 날아다녀요.', 'pollen은 꽃가루예요.'], '벌이 꽃가루를 옮겨 주어 씨가 생기도록 도와요.']
    ],
    s_animal: [
      ['Where does a <b>fish</b> live?', ['in water', 'in a desert', 'in a tree', 'on ice only'], ['물고기는 아가미로 숨을 쉬어요.', '물속에서 살아요.'], '물고기는 물에서 살아요.'],
      ['Which animal lives in a very <b>cold</b> place?', ['a polar bear', 'a camel', 'a parrot', 'a lizard'], ['아주 추운 곳은 북극이나 남극이에요.', '두꺼운 털과 지방이 있는 동물!'], '북극곰은 두꺼운 털로 추위를 견뎌요.'],
      ['Which animal lives in the <b>desert</b>?', ['a camel', 'a penguin', 'a whale', 'a frog'], ['사막은 덥고 물이 적어요.', '물 없이 오래 버티는 동물!'], '낙타는 물 없이도 오래 버틸 수 있어 사막에 살아요.'],
      ['Where does a <b>bird</b> usually build a nest?', ['in a tree', 'under the sea', 'in a fridge', 'in the sand of a desert only'], ['새는 날아다니며 높은 곳을 좋아해요.', '나뭇가지 위!'], '새는 주로 나무 위에 둥지를 지어요.'],
      ['What do all animals need?', ['food, water and air', 'toys', 'money', 'shoes'], ['우리도 동물이에요. 살기 위해 꼭 필요한 것은?', '먹이, 물, 공기!'], '모든 동물은 먹이, 물, 공기가 필요해요.'],
      ['Which animal can <b>fly</b>?', ['an owl', 'a dog', 'a snail', 'a cow'], ['날개가 있는 동물을 찾아요.', 'owl은 부엉이예요.'], '부엉이는 날개가 있어 날 수 있어요.'],
      ['A frog can live …', ['in water and on land', 'only in the desert', 'only in the sky', 'only in snow'], ['개구리는 물에서도, 땅에서도 볼 수 있어요.', '연못 근처를 떠올려 봐요.'], '개구리는 물과 땅 양쪽에서 살아요.'],
      ['Which animal has <b>feathers</b>?', ['a duck', 'a cat', 'a fish', 'a snake'], ['feathers는 깃털이에요.', '새 종류를 찾아요.'], '오리는 새라서 깃털이 있어요.'],
      ['Which animal eats <b>plants</b> only?', ['a rabbit', 'a lion', 'a shark', 'a wolf'], ['풀이나 당근을 먹는 동물!', '사자, 상어, 늑대는 고기를 먹어요.'], '토끼는 풀과 채소를 먹는 초식 동물이에요.']
    ],
    s_life: [
      ['A baby frog is called a …', ['tadpole', 'puppy', 'kitten', 'chick'], ['개구리는 물속에서 꼬리가 있는 모습으로 태어나요.', '올챙이를 영어로 뭐라고 할까요?'], '아기 개구리는 올챙이(tadpole)예요.'],
      ['What comes <b>first</b> in a butterfly\'s life?', ['egg', 'butterfly', 'chrysalis', 'caterpillar'], ['모든 한살이는 무엇에서 시작할까요?', '알 → 애벌레 → 번데기 → 나비'], '나비의 한살이는 알에서 시작해요.'],
      ['A caterpillar grows into a …', ['butterfly', 'frog', 'bird', 'fish'], ['caterpillar는 애벌레예요.', '번데기를 거쳐 날개가 생겨요.'], '애벌레는 번데기를 거쳐 나비가 돼요.'],
      ['Which is the right order for a frog?', ['egg → tadpole → frog', 'frog → egg → tadpole', 'tadpole → egg → frog', 'egg → frog → tadpole'], ['알에서 시작해요.', '알 → 올챙이 → 개구리'], '개구리: 알 → 올챙이 → 개구리'],
      ['A chicken comes from …', ['an egg', 'a seed', 'a tadpole', 'a flower'], ['닭은 새예요.', '아침에 먹는 그것!'], '병아리는 알에서 나와 닭이 돼요.'],
      ['A baby dog is called a …', ['puppy', 'kitten', 'calf', 'tadpole'], ['강아지를 영어로!', 'kitten은 아기 고양이예요.'], '아기 개는 puppy예요.'],
      ['What does a seed grow into first?', ['a small sprout', 'a big tree right away', 'a flower right away', 'a fruit'], ['씨앗에서 처음 나오는 작은 싹!', 'sprout는 새싹이에요.'], '씨앗 → 새싹 → 자란 식물 → 꽃 → 열매'],
      ['Living things …', ['grow and change', 'never change', 'are all rocks', 'do not need food'], ['나는 아기 때와 지금 같은가요?', '살아 있는 것은 자라요.'], '살아 있는 것은 자라고 변해요.']
    ],
    s_weather: [
      ['Which season is the <b>coldest</b>?', ['winter', 'summer', 'spring', 'fall'], ['눈이 오는 계절!', 'winter는 겨울이에요.'], '겨울이 가장 추워요.'],
      ['Which season comes after <b>spring</b>?', ['summer', 'winter', 'fall', 'spring'], ['봄 다음은?', '봄 → 여름 → 가을 → 겨울'], '봄 다음은 여름(summer)이에요.'],
      ['What do you need on a <b>rainy</b> day?', ['an umbrella', 'sunglasses only', 'a swimsuit only', 'a fan'], ['비가 오면 무엇을 쓰나요?', 'umbrella는 우산!'], '비 오는 날에는 우산이 필요해요.'],
      ['What tool tells us how <b>hot or cold</b> it is?', ['a thermometer', 'a ruler', 'a clock', 'a spoon'], ['온도를 재는 도구예요.', 'thermo = 열'], '온도계(thermometer)로 온도를 재요.'],
      ['In which season do many leaves turn red and fall?', ['fall', 'spring', 'summer', 'winter'], ['단풍이 드는 계절!', '영어로 fall은 "떨어지다"라는 뜻도 있어요.'], '가을(fall, autumn)에 잎이 물들고 떨어져요.'],
      ['Snow falls when it is …', ['very cold', 'very hot', 'windy only', 'night only'], ['눈은 얼음 조각이에요.', '아주 추워야 물이 얼어요.'], '아주 추울 때 눈이 내려요.'],
      ['What do we see after rain when the Sun comes out?', ['a rainbow', 'snow', 'a moon', 'stars'], ['비 온 뒤 햇빛이 비치면 하늘에 생겨요.', '일곱 빛깔!'], '비 온 뒤 햇빛이 나면 무지개(rainbow)가 생길 수 있어요.'],
      ['Which season is the <b>hottest</b>?', ['summer', 'winter', 'fall', 'spring'], ['수영하러 가는 계절!', 'summer는 여름이에요.'], '여름이 가장 더워요.']
    ],
    s_earth: [
      ['Most of the Earth is covered by …', ['water', 'sand', 'snow', 'trees'], ['지구본을 보면 파란색이 가장 많아요.', '바다!'], '지구 표면의 대부분은 물(바다)이에요.'],
      ['A very tall landform is a …', ['mountain', 'lake', 'river', 'beach'], ['아주 높은 땅!', 'mountain은 산이에요.'], '산(mountain)은 아주 높이 솟은 땅이에요.'],
      ['Water that flows across the land to the sea is a …', ['river', 'mountain', 'desert', 'hill'], ['흐르는 물이에요.', 'river는 강이에요.'], '강(river)은 바다로 흘러가요.'],
      ['Which is the biggest body of water?', ['an ocean', 'a pond', 'a puddle', 'a cup'], ['가장 큰 물은?', 'ocean은 큰 바다예요.'], '바다(ocean)가 가장 커요. 연못·웅덩이는 작아요.'],
      ['Sand is made of tiny pieces of …', ['rock', 'paper', 'sugar', 'ice'], ['바위가 아주 오래 부서지면?', '돌의 작은 조각!'], '모래는 바위가 부서진 아주 작은 조각이에요.'],
      ['Which place has very little water?', ['a desert', 'an ocean', 'a lake', 'a river'], ['아주 메마른 곳!', 'desert는 사막이에요.'], '사막에는 물이 아주 적어요.'],
      ['Wind and water can slowly change the shape of …', ['rocks and land', 'the Sun', 'the Moon', 'the stars'], ['파도가 바위를 계속 치면?', '아주 천천히 깎여요.'], '바람과 물은 아주 천천히 바위와 땅의 모양을 바꿔요.'],
      ['Where does the Sun rise?', ['in the east', 'in the west', 'in the north', 'under the sea'], ['해는 아침에 동쪽에서 떠요.', 'east = 동쪽'], '해는 동쪽(east)에서 떠서 서쪽(west)으로 져요.']
    ],
    s_body: [
      ['Which body part do you use to <b>hear</b>?', ['ears', 'eyes', 'nose', 'feet'], ['hear는 듣다예요.', '소리를 듣는 곳!'], '귀(ears)로 소리를 들어요.'],
      ['Which body part do you use to <b>smell</b>?', ['nose', 'ears', 'hands', 'knees'], ['smell은 냄새 맡다예요.', '얼굴 가운데!'], '코(nose)로 냄새를 맡아요.'],
      ['How many senses do we have?', ['five', 'two', 'ten', 'one'], ['보기, 듣기, 냄새, 맛, 만지기 …', '하나씩 손가락으로 세어 봐요.'], '감각은 5가지: 시각, 청각, 후각, 미각, 촉각'],
      ['Which body part do you use to <b>taste</b> food?', ['tongue', 'elbow', 'hair', 'ears'], ['taste는 맛보다예요.', '입 안에 있어요.'], '혀(tongue)로 맛을 느껴요.'],
      ['What helps you <b>see</b>?', ['eyes', 'teeth', 'nose', 'toes'], ['see는 보다예요.', '얼굴에 두 개!'], '눈(eyes)으로 봐요.'],
      ['Your <b>heart</b> …', ['pumps blood', 'helps you smell', 'grows hair', 'makes food'], ['가슴에 손을 대면 콩닥콩닥!', '피를 온몸으로 보내요.'], '심장(heart)은 피를 온몸으로 보내요.'],
      ['Why should we wash our hands?', ['to remove germs', 'to make them bigger', 'to change color', 'to grow taller'], ['손에는 눈에 안 보이는 것이 묻어 있어요.', 'germs는 세균이에요.'], '손을 씻으면 세균(germs)이 없어져요.'],
      ['Which food helps your body grow strong?', ['vegetables', 'only candy', 'only soda', 'only chips'], ['건강한 음식은?', '골고루 먹어야 해요.'], '채소처럼 건강한 음식이 몸을 튼튼하게 해요.']
    ]
  };
  for (const id of Object.keys(SCI)) G[id] = (r, d, seed) => { const B = SCI[id], it = B[seed % B.length]; return mc(r, it[0], it[1][0], it[1].slice(1), it[2], it[3]); };

  function make(sk, seed, d = 1) {
    const r = rng(seed * 7 + d), p = G[sk](r, d, seed);
    p.say = strip(p.text) + (p.type === 'mc' ? ' ' + p.choices.join('. ') + '.' : '');
    return p;
  }
  root.GEN2 = { make, SCI, rng };
})(window);
