/* Grade 3 problem generators (math + science) for 피자 수학 교실 주니어 (Korean 2022 curriculum, 3-1 then 3-2).
   make(sk, seed, d) returns a problem:
   { text (English, may hold <b>), say (English for read-aloud), fig (svg or ''), type: 'mc' | 'num',
     choices (mc, already shuffled), ans (mc: string, num: whole number), unit, hints: [light, detailed] (Korean), sol (Korean) }
   Same seed + same d always gives the same problem, so the mistake log can bring it back. */
(function (root) {
  const rng = seed => { let s = seed >>> 0 || 1; return () => { s += 0x6D2B79F5; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const R = r => ({ i: (a, b) => a + Math.floor(r() * (b - a + 1)), p: arr => arr[Math.floor(r() * arr.length)], sh: arr => { arr = arr.slice(); for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; } });
  const strip = s => String(s).replace(/<[^>]+>/g, '').replace(/_{2,}/g, 'blank');
  const NAMES = ['Tom', 'Lily', 'Ben', 'Mia', 'Sam', 'Zoe', 'Leo', 'Emma', 'Max', 'Ella'];

  /* ---------- figures ---------- */
  const svg = (w, h, body, cls = '') => `<svg class="pfig ${cls}" viewBox="0 0 ${w} ${h}" role="img">${body}</svg>`;
  const lab = (x, y, t, a = 'middle', sz = 14) => `<text x="${x}" y="${y}" text-anchor="${a}" class="fl" style="font-size:${sz}px">${t}</text>`;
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
  function figArray(rows, cols) { let b = ''; for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) b += `<circle cx="${20 + j * 26}" cy="${20 + i * 26}" r="9" style="fill:var(--tom)"/>`; return svg(cols * 26 + 14, rows * 26 + 14, b); }
  const figBar = (n, k) => { const W = 300, w = W / n; let b = ''; for (let i = 0; i < n; i++) b += `<rect x="${10 + i * w}" y="10" width="${w}" height="44" class="${i < k ? 'fh' : 'fw'}" style="stroke:var(--ink);stroke-width:2"/>`; return svg(W + 20, 64, b, 'wide'); };
  function figPie(n, k) {
    const c = 70, R0 = 58; let b = '';
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * 2 * Math.PI - Math.PI / 2, a1 = ((i + 1) / n) * 2 * Math.PI - Math.PI / 2;
      b += `<path d="M${c} ${c} L${(c + R0 * Math.cos(a0)).toFixed(1)} ${(c + R0 * Math.sin(a0)).toFixed(1)} A${R0} ${R0} 0 0 1 ${(c + R0 * Math.cos(a1)).toFixed(1)} ${(c + R0 * Math.sin(a1)).toFixed(1)} Z" class="${i < k ? 'fh' : 'fw'}" style="stroke:var(--ink);stroke-width:2"/>`;
    }
    return svg(140, 140, b, 'clock');
  }
  function figLine(kind) { // segment, ray, line
    let b = `<line x1="40" y1="40" x2="240" y2="40" class="fk" style="stroke-width:3"/>`;
    const arrow = (x, dir) => `<path d="M${x} 40 l${-12 * dir} -8 M${x} 40 l${-12 * dir} 8" class="fk" style="stroke-width:3"/>`;
    if (kind === 'segment') b += `<circle cx="40" cy="40" r="6" class="fd"/><circle cx="240" cy="40" r="6" class="fd"/>${lab(40, 68, 'A')}${lab(240, 68, 'B')}`;
    if (kind === 'ray') b = `<line x1="40" y1="40" x2="262" y2="40" class="fk" style="stroke-width:3"/><circle cx="40" cy="40" r="6" class="fd"/>${arrow(264, 1)}${lab(40, 68, 'A')}${lab(150, 68, 'B')}<circle cx="150" cy="40" r="5" class="fd"/>`;
    if (kind === 'line') b = `<line x1="18" y1="40" x2="262" y2="40" class="fk" style="stroke-width:3"/>${arrow(16, -1)}${arrow(264, 1)}<circle cx="90" cy="40" r="5" class="fd"/><circle cx="190" cy="40" r="5" class="fd"/>${lab(90, 68, 'A')}${lab(190, 68, 'B')}`;
    return svg(280, 80, b, 'wide');
  }
  const RIGHT = { rectangle: 4, square: 4, 'right triangle': 1, triangle: 0, pentagon: 0 };
  function figRight(k) {
    if (k === 'right triangle') return svg(200, 140, `<polygon points="40,120 40,20 170,120" class="fs"/><rect x="40" y="106" width="14" height="14" class="fk" style="stroke-width:1.5"/>`);
    if (k === 'triangle') return svg(200, 140, shapeSvg('triangle', 100, 76, 58));
    if (k === 'pentagon') return svg(200, 140, shapeSvg('pentagon', 100, 74, 58));
    return figShape(k);
  }
  function figDots(n) { const pts = { 3: [[40, 100], [140, 20], [240, 100]], 4: [[50, 30], [230, 30], [230, 110], [50, 110]], 5: [[140, 14], [240, 70], [200, 124], [80, 124], [40, 70]] }[n]; return svg(280, 140, pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" class="fd"/>`).join(''), 'wide'); }
  function figCircle(r, show) { // show: 'r' radius, 'd' diameter
    let b = `<circle cx="90" cy="80" r="64" class="fs"/><circle cx="90" cy="80" r="4" class="fd"/>${lab(96, 74, 'O', 'start', 13)}`;
    if (show === 'r') b += `<line x1="90" y1="80" x2="154" y2="80" style="stroke:var(--tom);stroke-width:3"/>${lab(122, 100, r + ' cm')}`;
    else b += `<line x1="26" y1="80" x2="154" y2="80" style="stroke:var(--tom);stroke-width:3"/>${lab(90, 100, r + ' cm')}`;
    return svg(180, 160, b, 'clock');
  }
  function figCircles(n) { let b = `<rect x="10" y="10" width="${n * 70 + 10}" height="80" class="fk" style="stroke-width:2"/>`; for (let i = 0; i < n; i++) b += `<circle cx="${50 + i * 70}" cy="50" r="35" class="fs" style="stroke-width:1.5"/><circle cx="${50 + i * 70}" cy="50" r="2.5" class="fd"/>`; return svg(n * 70 + 30, 100, b, 'wide'); }
  function figPic(title, cats, vals, unit) { // picture graph: big pizza = 10, small = 1
    let b = lab(10, 20, title, 'start', 15), W = 260;
    cats.forEach((c, i) => { const y = 50 + i * 40, tens = Math.floor(vals[i] / 10), ones = vals[i] % 10; let x = 104; b += lab(92, y + 5, c, 'end', 14);
      for (let j = 0; j < tens; j++) { b += `<circle cx="${x + 13}" cy="${y}" r="13" style="fill:var(--che);stroke:var(--ink);stroke-width:1.5"/><circle cx="${x + 13}" cy="${y}" r="4" style="fill:var(--tom)"/>`; x += 30; }
      for (let j = 0; j < ones; j++) { b += `<circle cx="${x + 6}" cy="${y}" r="6" style="fill:var(--che);stroke:var(--ink);stroke-width:1.2"/>`; x += 15; }
      W = Math.max(W, x + 10); b += `<line x1="96" y1="${y + 20}" x2="${W}" y2="${y + 20}" class="fk" style="stroke-width:.5"/>`; });
    const ly = 50 + cats.length * 40; b += `<circle cx="22" cy="${ly}" r="11" style="fill:var(--che);stroke:var(--ink);stroke-width:1.5"/>${lab(40, ly + 5, '10 ' + unit, 'start', 13)}<circle cx="130" cy="${ly}" r="6" style="fill:var(--che);stroke:var(--ink);stroke-width:1.2"/>${lab(142, ly + 5, '1 ' + unit.replace(/s$/, ''), 'start', 13)}`;
    return svg(Math.max(W, 260), ly + 20, b, 'wide');
  }

  /* ---------- helpers ---------- */
  const mc = (r, text, ans, wrong, hints, sol, fig = '') => { const ch = [String(ans)]; for (const w of wrong) { const s = String(w); if (!ch.includes(s) && ch.length < 4) ch.push(s); } return { text, fig, type: 'mc', choices: R(r).sh(ch), ans: String(ans), hints, sol }; };
  const num = (text, ans, hints, sol, fig = '', unit = '') => ({ text, fig, type: 'num', ans, unit, hints, sol });
  const near = (r, a, spread, n = 3, min = 0) => { const s = new Set(); let g = 0; while (s.size < n && g++ < 60) { const v = a + R(r).i(-spread, spread); if (v !== a && v >= min) s.add(v); } return [...s]; };
  const ITEMS = [['stickers', '스티커'], ['pizza slices', '피자 조각'], ['marbles', '구슬'], ['crayons', '크레파스'], ['cookies', '쿠키'], ['books', '책'], ['cards', '카드'], ['beads', '구슬']];
  const PLACE = ['일', '십', '백', '천'];
  const digits = n => String(n).split('').reverse().map(Number);
  function addHint(a, b) { // column addition steps in Korean
    const A = digits(a), B = digits(b), L = Math.max(A.length, B.length), out = []; let c = 0;
    for (let i = 0; i < L; i++) { const s = (A[i] || 0) + (B[i] || 0) + c; out.push(`${PLACE[i]}의 자리: ${A[i] || 0} + ${B[i] || 0}${c ? ' + 1(올림)' : ''} = ${s}${s >= 10 ? ' → 1을 올려요' : ''}`); c = s >= 10 ? 1 : 0; }
    if (c) out.push('맨 앞에 올린 1을 써요');
    return out;
  }
  function subHint(a, b) {
    const A = digits(a), B = digits(b), out = []; let br = 0;
    for (let i = 0; i < A.length; i++) { let top = A[i] - br, bot = B[i] || 0; br = 0; if (top < bot) { out.push(`${PLACE[i]}의 자리: ${top}에서 ${bot}를 뺄 수 없어 윗자리에서 10을 빌려요 → ${top + 10} − ${bot} = ${top + 10 - bot}`); br = 1; } else if (i < String(a).length - 1 || top || bot) out.push(`${PLACE[i]}의 자리: ${top} − ${bot} = ${top - bot}`); }
    return out;
  }

  /* ---------- math (grade 3, 3-1 then 3-2) ---------- */
  const G = {};
  // 3-1-1 덧셈과 뺄셈 (세 자리 수)
  G.m_as3 = (r, d) => {
    const x = R(r), sub = x.p([false, true]), word = d >= 2 && x.i(0, 2) === 0;
    let a, b;
    if (d === 1) { // no carrying / borrowing
      const ad = [x.i(1, 7), x.i(0, 8), x.i(0, 8)];
      if (sub) { const bd = ad.map((v, i) => x.i(i ? 0 : 1, Math.max(i ? 0 : 1, v))); if (bd[0] > ad[0]) bd[0] = ad[0]; a = +ad.join(''); b = +bd.join(''); if (b >= a) return G.m_as3(r, d); }
      else { const bd = ad.map((v, i) => x.i(i ? 0 : 1, 9 - v)); a = +ad.join(''); b = +bd.join(''); }
    } else if (d === 2) { if (sub) { a = x.i(400, 980); b = x.i(120, a - 100); } else { a = x.i(150, 580); b = x.i(130, 980 - a); } }
    else { if (sub) { a = x.p([x.i(3, 9) * 100 + x.i(0, 9), x.i(3, 9) * 100 + x.i(0, 2) * 10 + x.i(0, 4), 1000]); b = x.i(158, a - 60); } else { a = x.i(380, 890); b = x.i(260, 790); } }
    const ans = sub ? a - b : a + b, steps = sub ? subHint(a, b) : addHint(a, b);
    const h1 = sub ? '일의 자리부터 빼요. 뺄 수 없으면 윗자리에서 10을 빌려요.' : '일의 자리부터 더해요. 10이 넘으면 윗자리로 1을 올려요.';
    if (word) {
      const A = x.p(NAMES), it = x.p(ITEMS);
      if (sub) return num(x.p([`A shop had <b>${a}</b> ${it[0]}. It sold <b>${b}</b>. How many ${it[0]} are left?`, `${A} has ${a} ${it[0]}. ${x.p(NAMES.filter(n => n !== A))} has ${b}. How many <b>more</b> does ${A} have?`]), ans, ['남은 것, 더 많은 것 → 뺄셈이에요.', `${a} − ${b}를 세로로 계산해요.`], [`${a} − ${b} = ${ans}`, ...steps].join('\n'), '', it[0]);
      return num(`There are <b>${a}</b> boys and <b>${b}</b> girls at a school. How many children are there <b>in all</b>?`, ans, ['in all은 모두 합해서, 덧셈이에요.', `${a} + ${b}를 세로로 계산해요.`], [`${a} + ${b} = ${ans}`, ...steps].join('\n'), '', 'children');
    }
    return num(`<b>${a} ${sub ? '−' : '+'} ${b} = ___</b>`, ans, [h1, steps[0] + (steps[1] ? ' / ' + steps[1] : '')], steps.join('\n') + `\n답: ${ans}`);
  };
  // 3-1-2 평면도형
  G.m_plane = (r, d) => {
    const x = R(r), k = d === 1 ? x.p([0, 1, 2]) : d === 2 ? x.p([1, 2, 3, 4]) : x.p([3, 4, 5, 6]);
    if (k === 0) { const kind = x.p(['segment', 'ray', 'line']), nm = { segment: 'line segment', ray: 'ray', line: 'line' }, ko = { segment: '선분', ray: '반직선', line: '직선' };
      return mc(r, 'What is this called?', nm[kind], Object.values(nm).filter(v => v !== nm[kind]).concat(['angle']), ['끝이 점으로 끝나는지, 화살표로 끝없이 늘어나는지 봐요.', '양쪽 끝이 점 → 선분, 한쪽만 끝없이 → 반직선, 양쪽 다 끝없이 → 직선'], `${ko[kind]} = ${nm[kind]}`, figLine(kind)); }
    if (k === 1) { const sh = x.p(['rectangle', 'square', 'right triangle', 'triangle']);
      return num(`How many <b>right angles</b> does this shape have?`, RIGHT[sh], ['right angle은 직각, 종이를 반듯하게 두 번 접은 모서리 모양이에요.', '꼭짓점마다 직각인지 하나씩 확인해요.'], `${{ rectangle: '직사각형', square: '정사각형', 'right triangle': '직각삼각형', triangle: '이 삼각형' }[sh]}의 직각: ${RIGHT[sh]}개`, figRight(sh)); }
    if (k === 2) { const sh = x.p(['triangle', 'square', 'pentagon', 'hexagon']), n = { triangle: 3, square: 4, pentagon: 5, hexagon: 6 }[sh], q = x.p(['angles', 'line segments']);
      return num(`How many <b>${q}</b> does this shape have?`, n, [q === 'angles' ? 'angle은 각, 두 선분이 만나는 곳마다 하나씩 있어요.' : 'line segment는 선분, 도형의 곧은 변이에요.', '한 곳에서 시작해 손가락으로 짚으며 돌아가며 세어요.'], `${q === 'angles' ? '각' : '선분'}: ${n}개`, figShape(sh)); }
    if (k === 3) { const it = x.p([
      ['A shape with <b>4 right angles</b> and <b>4 sides of the same length</b> is a …', 'square', ['rectangle', 'right triangle', 'pentagon'], '직각이 4개이고 네 변의 길이가 모두 같아요.', '정사각형(square)'],
      ['A shape with <b>4 right angles</b> is a …', 'rectangle', ['right triangle', 'triangle', 'circle'], '직각이 4개인 사각형이에요.', '직사각형(rectangle). 정사각형도 직사각형이에요.'],
      ['A triangle with <b>one right angle</b> is a …', 'right triangle', ['square', 'rectangle', 'circle'], '직각이 1개 있는 삼각형이에요.', '직각삼각형(right triangle)'],
      ['A line that goes on forever in <b>both directions</b> is a …', 'line', ['line segment', 'ray', 'angle'], '양쪽 끝이 없어요.', '직선(line)'],
      ['A line that starts at one point and goes on forever in <b>one direction</b> is a …', 'ray', ['line', 'line segment', 'angle'], '한쪽은 점, 한쪽은 끝없이!', '반직선(ray)']]);
      return mc(r, it[0], it[1], it[2], ['도형의 특징을 하나씩 떠올려 봐요.', it[3]], it[4]); }
    if (k === 4) { const it = x.p([['Every square is also a rectangle.', 'true'], ['Every rectangle is also a square.', 'false'], ['A right triangle has 3 right angles.', 'false'], ['A rectangle has 4 right angles.', 'true'], ['A circle has angles.', 'false'], ['A ray has one end point.', 'true'], ['A line segment goes on forever.', 'false']]);
      return mc(r, `True or false? <b>${it[0]}</b>`, it[1], [it[1] === 'true' ? 'false' : 'true'], ['true는 맞다, false는 틀리다예요.', '도형의 직각 수와 변의 길이를 떠올려 봐요.'], `${it[1] === 'true' ? '맞아요' : '틀려요'}: ${it[0]}`); }
    if (k === 5) { const n = x.p([3, 4]), a = n * (n - 1) / 2;
      return num(`Draw a <b>line segment</b> between every two dots. How many line segments can you draw?`, a, ['두 점을 이으면 선분 하나예요. 빠짐없이, 겹치지 않게 세어요.', n === 3 ? '점 3개: 1-2, 1-3, 2-3' : '점 4개: 한 점에서 3개씩 그을 수 있어요. 하지만 같은 선분을 두 번 세면 안 돼요.'], `점 ${n}개 → 선분 ${a}개`, figDots(n)); }
    const w = x.i(3, 9), h = x.i(2, w - 1), sq = x.p([true, false]);
    if (sq) return num(`A <b>square</b> has sides of <b>${w} cm</b>. What is the total length of all 4 sides?`, w * 4, ['정사각형은 네 변의 길이가 모두 같아요.', `${w}를 4번 더해요.`], `${w} × 4 = ${w * 4} cm`, '', 'cm');
    return num(`A <b>rectangle</b> is <b>${w} cm</b> long and <b>${h} cm</b> wide. What is the total length of all 4 sides?`, 2 * (w + h), ['직사각형은 마주 보는 변의 길이가 같아요.', `${w} + ${h} + ${w} + ${h}`], `${w} + ${h} + ${w} + ${h} = ${2 * (w + h)} cm`, '', 'cm');
  };
  // 3-1-3 나눗셈
  G.m_div = (r, d) => {
    const x = R(r), b = x.i(2, d === 1 ? 5 : 9), q = x.i(2, 9), a = b * q, k = d === 1 ? x.p([0, 1, 2]) : d === 2 ? x.p([1, 2, 3, 4]) : x.p([3, 4, 5]);
    const it = x.p(ITEMS);
    if (k === 0) return num(`<b>${a}</b> ${it[0]} are shared <b>equally</b> among <b>${b}</b> friends. How many does each friend get?`, q, ['똑같이 나누면 나눗셈이에요.', `${b} × ? = ${a}, ${b}단을 떠올려요.`], `${a} ÷ ${b} = ${q}`, figArray(b, q), it[0]);
    if (k === 1) return num(`<b>${a} ÷ ${b} = ___</b>`, q, [`${b}에 무엇을 곱하면 ${a}가 될까요?`, `${b}단: ${b}, ${b * 2}, ${b * 3} … ${a}`], `${b} × ${q} = ${a} → ${a} ÷ ${b} = ${q}`);
    if (k === 2) return num(`There are <b>${a}</b> ${it[0]}. Put <b>${q}</b> in each bag. How many bags do you need?`, b, ['몇 개씩 묶으면 몇 묶음인지 구해요.', `${a} ÷ ${q}`], `${a} ÷ ${q} = ${b}`, '', 'bags');
    if (k === 3) return mc(r, `Which multiplication helps you solve <b>${a} ÷ ${b}</b>?`, `${b} × ${q} = ${a}`, [`${b} + ${q} = ${b + q}`, `${a} × ${b} = ${a * b}`, `${b} × ${q + 1} = ${b * (q + 1)}`], ['나눗셈은 곱셈으로 확인할 수 있어요.', `${b} × ? = ${a}`], `${b} × ${q} = ${a}이니까 ${a} ÷ ${b} = ${q}`);
    if (k === 4) return num(`<b>___ × ${b} = ${a}</b>`, q, ['곱셈의 빈칸은 나눗셈으로 구해요.', `${a} ÷ ${b}`], `${a} ÷ ${b} = ${q}`);
    return num(`A pizza has ${a} slices. ${b} children share it equally. How many slices does each child get?`, q, ['똑같이 나눠요.', `${a} ÷ ${b}`], `${a} ÷ ${b} = ${q}`, '', 'slices');
  };
  // 3-1-4 곱셈 (두 자리 × 한 자리)
  G.m_mul21 = (r, d) => {
    const x = R(r); let a, b;
    if (d === 1) { b = x.i(2, 4); a = x.p([x.i(1, 3) * 10, x.i(1, Math.floor(9 / b)) * 10 + x.i(1, Math.floor(9 / b))]); }
    else if (d === 2) { b = x.i(2, 6); a = x.p([x.i(1, 2) * 10 + x.i(Math.ceil(10 / b), 9), x.i(Math.ceil(10 / b), 9) * 10 + x.i(1, Math.floor(9 / b))]); }
    else { b = x.i(4, 9); a = x.i(26, 98); }
    const p = a * b, o = (a % 10) * b, t = Math.floor(a / 10) * b;
    if (d >= 2 && x.i(0, 2) === 0) { const it = x.p([['boxes', 'pencils'], ['bags', 'apples'], ['packs', 'cards'], ['plates', 'cookies']]);
      return num(`There are <b>${b}</b> ${it[0]}. Each one has <b>${a}</b> ${it[1]}. How many ${it[1]} are there in all?`, p, ['같은 수씩 여러 묶음 → 곱셈!', `${a} × ${b}`], `${a} × ${b} = ${p}`, '', it[1]); }
    return num(`<b>${a} × ${b} = ___</b>`, p, ['일의 자리부터 곱해요. 올림이 있으면 십의 자리 곱에 더해요.', `일: ${a % 10} × ${b} = ${o}, 십: ${Math.floor(a / 10)}0 × ${b} = ${t * 10}`], `${a % 10} × ${b} = ${o}\n${Math.floor(a / 10) * 10} × ${b} = ${t * 10}\n${o} + ${t * 10} = ${p}`);
  };
  // 3-1-5 길이와 시간
  G.m_lent = (r, d) => {
    const x = R(r), k = d === 1 ? x.p([0, 1, 2]) : d === 2 ? x.p([1, 2, 3, 4, 5]) : x.p([3, 4, 5, 6, 7]);
    if (k === 0) { const c = x.i(2, 9), m = x.i(1, 9); return num(`How long is the green bar in <b>mm</b>?`, c * 10 + m, ['작은 눈금 한 칸은 1 mm, 1 cm = 10 mm예요.', `${c} cm와 작은 눈금 ${m}칸`], `${c} cm ${m} mm = ${c * 10 + m} mm`, figRuler(0, c + m / 10, 'bar'), 'mm'); }
    if (k === 1) { const c = x.i(2, 15), m = x.i(1, 9); return num(`<b>${c} cm ${m} mm = ___ mm</b>`, c * 10 + m, ['1 cm = 10 mm예요.', `${c} cm = ${c * 10} mm`], `${c * 10} + ${m} = ${c * 10 + m} mm`, '', 'mm'); }
    if (k === 2) { const n = x.i(1, 4); return num(`<b>${n} minute${n > 1 ? 's' : ''} = ___ seconds</b>`, n * 60, ['1분 = 60초예요.', `60 × ${n}`], `${n}분 = ${n * 60}초`, '', 'seconds'); }
    if (k === 3) { const km = x.i(1, 9), m = d === 3 ? x.p([x.i(1, 9) * 10, x.i(1, 9)]) : x.i(1, 9) * 100; return num(`<b>${km} km ${m} m = ___ m</b>`, km * 1000 + m, ['1 km = 1000 m예요.', `${km} km = ${km * 1000} m${m < 100 ? ', 자리를 잘 맞춰요 (0을 빠뜨리지 않기!)' : ''}`], `${km * 1000} + ${m} = ${km * 1000 + m} m`, '', 'm'); }
    if (k === 4) { const mi = x.i(1, 5), s = x.i(5, 55); return num(`<b>${mi} min ${s} s = ___ s</b>`, mi * 60 + s, ['1분 = 60초예요.', `${mi}분 = ${mi * 60}초`], `${mi * 60} + ${s} = ${mi * 60 + s}초`, '', 's'); }
    if (k === 5) { const it = x.p([['the length of your thumb nail', 'mm'], ['the length of a pencil', 'cm'], ['the height of a classroom', 'm'], ['the distance from Seoul to Busan', 'km'], ['the length of an ant', 'mm'], ['a walk to the next town', 'km'], ['the length of a swimming pool', 'm']]);
      return mc(r, `Which unit is best for <b>${it[0]}</b>?`, it[1], ['mm', 'cm', 'm', 'km'].filter(u => u !== it[1]), ['아주 작은 것 mm, 손 크기 cm, 방·건물 m, 먼 거리 km', '실제 크기를 떠올려 봐요.'], `${it[0]} → ${it[1]}`); }
    const h1 = x.i(1, 4), m1 = x.i(1, 5) * 10 + x.p([0, 5]), h2 = x.i(1, 3), m2 = x.i(1, 5) * 10 + x.p([0, 5]), sub = k === 7, T1 = h1 * 60 + m1, T2 = h2 * 60 + m2;
    const fm = t => { const h = Math.floor(t / 60), m = t % 60; return h && m ? `${h} h ${m} min` : h ? `${h} h` : `${m} min`; };
    if (sub) { const [A, B] = T1 >= T2 ? [T1, T2] : [T2, T1]; if (A === B) return G.m_lent(r, d); const v = A - B; return mc(r, `<b>${fm(A)} − ${fm(B)} = ?</b>`, fm(v), [fm(v + 60), v > 60 ? fm(v - 60) : fm(v + 120), fm(Math.floor(v / 60) * 60 + (v % 60 + 40) % 60 || 50)].filter(s => s !== fm(v)), ['분끼리, 시간끼리 빼요. 분을 뺄 수 없으면 1시간 = 60분을 빌려요.', `${A % 60}분 − ${B % 60}분${A % 60 < B % 60 ? ' → 60분을 빌려 ' + (A % 60 + 60) + ' − ' + B % 60 : ''}`], `${fm(A)} − ${fm(B)} = ${fm(v)}`); }
    const v = T1 + T2; return mc(r, `<b>${fm(T1)} + ${fm(T2)} = ?</b>`, fm(v), [`${h1 + h2} h ${m1 + m2} min`, fm(v + 60), fm(v - 60)].filter(s => s !== fm(v)), ['분끼리, 시간끼리 더해요. 분이 60이 넘으면 1시간으로 올려요.', `${m1}분 + ${m2}분 = ${m1 + m2}분${m1 + m2 >= 60 ? ' → 1시간 ' + (m1 + m2 - 60) + '분' : ''}`], `${fm(T1)} + ${fm(T2)} = ${fm(v)}`);
  };
  // 3-1-6 분수와 소수
  G.m_fd = (r, d) => {
    const x = R(r), k = d === 1 ? x.p([0, 1, 2]) : d === 2 ? x.p([1, 2, 3, 4, 5]) : x.p([3, 4, 5, 6]);
    if (k === 0 || k === 1) { const n = x.p([2, 3, 4, 5, 6, 8]), s = x.i(1, n - 1), fig = x.p([0, 1]) ? figPie(n, s) : figBar(n, s);
      if (k === 0) return mc(r, 'What fraction of the shape is <b>shaded</b>?', `${s}/${n}`, [`${n - s}/${n}`, `${s}/${n + 1}`, `${n}/${s}`, `1/${n}`], ['전체를 똑같이 몇 개로 나눴는지(분모), 색칠한 것이 몇 개인지(분자) 세어요.', `전체 ${n}칸 중 ${s}칸`], `${n}칸 중 ${s}칸 → ${s}/${n}`, fig);
      return num(`What fraction is <b>not</b> shaded? <b>___/${n}</b>`, n - s, ['색칠하지 않은 칸을 세어요.', `전체 ${n}칸 − 색칠한 ${s}칸`], `${n} − ${s} = ${n - s} → ${n - s}/${n}`, fig); }
    if (k === 2) { const t = x.i(1, 9), w = d === 1 ? 0 : x.i(0, 3); const dec = w ? `${w}.${t}` : `0.${t}`; return num(`<b>${dec}</b> is the same as ___ tenths (0.1s).`, w * 10 + t, ['0.1이 몇 개인지 세어요.', w ? `1은 0.1이 10개예요. ${w}는 0.1이 ${w * 10}개.` : `0.${t}은 0.1이 ${t}개`], `${dec} = 0.1이 ${w * 10 + t}개`); }
    if (k === 3) { const a = x.i(2, 9), b = x.i(2, 9); if (a === b) return G.m_fd(r, d); const big = Math.min(a, b);
      return mc(r, `Which is <b>bigger</b>?`, `1/${big}`, [`1/${Math.max(a, b)}`], ['분자가 1인 분수는 분모가 작을수록 커요.', '피자를 2조각으로 나눈 것과 8조각으로 나눈 것 중 한 조각이 더 큰 것은?'], `1/${a}와 1/${b} → 분모가 작은 1/${big}이 더 커요.`); }
    if (k === 4) { const n = x.i(5, 12), a = x.i(1, n - 1), b = x.i(1, n - 1); if (a === b) return G.m_fd(r, d);
      return mc(r, `Which is <b>bigger</b>?`, `${Math.max(a, b)}/${n}`, [`${Math.min(a, b)}/${n}`], ['분모가 같으면 분자를 비교해요.', `${n}조각 중 몇 조각인지 비교해요.`], `분모가 같으니 분자가 큰 ${Math.max(a, b)}/${n}이 더 커요.`); }
    if (k === 5) { const a = x.i(1, 9) + x.i(1, 9) / 10, b = Math.round((a + x.p([-1, 1]) * x.p([0.1, 0.3, 1, 0.5])) * 10) / 10; if (b <= 0 || a === b) return G.m_fd(r, d); const A = a.toFixed(1), B = b.toFixed(1);
      return mc(r, `Which is <b>bigger</b>?`, a > b ? A : B, [a > b ? B : A], ['소수점 왼쪽(자연수 부분)부터 비교해요.', '자연수 부분이 같으면 소수 첫째 자리를 비교해요.'], `${A}와 ${B} → ${a > b ? A : B}가 더 커요.`); }
    const c = x.i(1, 15), m = x.i(1, 9); return num(`<b>${c}.${m} cm = ___ mm</b>`, c * 10 + m, ['1 cm = 10 mm, 0.1 cm = 1 mm예요.', `${c} cm = ${c * 10} mm, 0.${m} cm = ${m} mm`], `${c * 10} + ${m} = ${c * 10 + m} mm`, '', 'mm');
  };
  // 3-2-1 곱셈 (세 자리 × 한 자리, 두 자리 × 두 자리)
  G.m_mul3 = (r, d) => {
    const x = R(r), two = d >= 2 && x.p([true, false]); let a, b;
    if (!two) { if (d === 1) { b = x.i(2, 3); a = x.i(1, 3) * 100 + x.i(0, 3) * 10 + x.i(1, 3); } else if (d === 2) { b = x.i(3, 6); a = x.i(112, 299); } else { b = x.i(4, 9); a = x.i(236, 987); } }
    else if (d === 2) { const t = x.p([0, 1]); if (t) { a = x.i(2, 9) * 10; b = x.i(2, 9) * 10; } else { a = x.i(11, 19); b = x.i(11, 15); } }
    else { a = x.i(23, 89); b = x.i(14, 79); }
    const p = a * b;
    if (x.i(0, 3) === 0) { const it = x.p([['boxes', 'pizzas'], ['buses', 'children'], ['shelves', 'books'], ['days', 'steps']]);
      return num(`There are <b>${a}</b> ${it[1]} in each of <b>${b}</b> ${it[0]}. How many ${it[1]} in all?`, p, ['같은 수씩 묶음이 여러 개 → 곱셈!', `${a} × ${b}`], `${a} × ${b} = ${p}`, '', it[1]); }
    if (two && b >= 10 && a % 10 && b % 10) { const bo = b % 10, bt = b - bo; return num(`<b>${a} × ${b} = ___</b>`, p, ['두 자리 수를 십의 자리와 일의 자리로 나눠 곱한 다음 더해요.', `${a} × ${bo} = ${a * bo}, ${a} × ${bt} = ${a * bt}`], `${a} × ${bo} = ${a * bo}\n${a} × ${bt} = ${a * bt}\n${a * bo} + ${a * bt} = ${p}`); }
    if (two) return num(`<b>${a} × ${b} = ___</b>`, p, ['0을 뗀 수끼리 먼저 곱하고, 뗀 0의 개수만큼 붙여요.', `${a / 10 | 0}${a % 10 ? a % 10 : ''} × ${b / 10 | 0}${b % 10 ? b % 10 : ''}처럼 생각해요.`], `${a} × ${b} = ${p}`);
    const H = Math.floor(a / 100) * 100, T = Math.floor(a % 100 / 10) * 10, O = a % 10;
    return num(`<b>${a} × ${b} = ___</b>`, p, ['일, 십, 백의 자리 순서로 곱하고 올림을 더해요.', `${O} × ${b} = ${O * b}, ${T} × ${b} = ${T * b}, ${H} × ${b} = ${H * b}`], `${O * b} + ${T * b} + ${H * b} = ${p}`);
  };
  // 3-2-2 나눗셈 (나머지)
  G.m_divr = (r, d) => {
    const x = R(r), k = d === 1 ? x.p([0, 1]) : d === 2 ? x.p([1, 2, 3, 4]) : x.p([2, 3, 4, 5, 6]);
    if (k === 0) { const b = x.i(2, 4), q = x.p([x.i(1, 3) * 10, x.i(1, 2) * 10 + x.i(1, 3)]); if (q * b > 99) return G.m_divr(r, d); return num(`<b>${q * b} ÷ ${b} = ___</b>`, q, ['십의 자리부터 나눠요.', `${Math.floor(q * b / 10) * 10} ÷ ${b}, 그리고 ${(q * b) % 10 || 0} ÷ ${b}`], `${q * b} ÷ ${b} = ${q} (확인: ${b} × ${q} = ${q * b})`); }
    const b = x.i(d === 1 ? 3 : 3, 9), q = x.i(2, d === 3 ? 25 : 12), rm = x.i(1, b - 1), a = b * q + rm;
    if (a > (d === 3 ? 199 : 99)) return G.m_divr(r, d);
    if (k === 1) return num(`<b>${a} ÷ ${b}</b> = ___ R ${rm}. What is the <b>quotient</b>?`, q, ['quotient는 몫이에요.', `${b} × ? 가 ${a}보다 크지 않은 가장 큰 수를 찾아요.`], `${b} × ${q} = ${b * q}, ${a} − ${b * q} = ${rm} → 몫 ${q}, 나머지 ${rm}`);
    if (k === 2) return num(`<b>${a} ÷ ${b}</b>. What is the <b>remainder</b>?`, rm, ['remainder는 나머지예요. 나머지는 나누는 수보다 항상 작아요.', `${b} × ${q} = ${b * q}`], `${a} − ${b * q} = ${rm} → 나머지 ${rm}`);
    if (k === 3) return mc(r, `<b>${a} ÷ ${b} = ?</b>`, `${q} R ${rm}`, [`${q + 1} R ${rm}`, `${q} R ${rm + b < 10 ? rm + b : (rm + 1) % b || b}`, `${q - 1} R ${rm + b}`], ['R은 나머지예요. 나머지는 나누는 수보다 작아야 해요.', `${b} × ${q} = ${b * q}`], `${a} = ${b} × ${q} + ${rm}`);
    if (k === 4) return num(`Check: <b>${b} × ${q} + ${rm} = ___</b>`, a, ['나눗셈이 맞는지 확인하는 식이에요.', `${b} × ${q} = ${b * q}`], `${b * q} + ${rm} = ${a}`);
    const it = x.p(ITEMS); if (k === 5) return num(`${a} ${it[0]} are put into bags of ${b}. How many ${it[0]} are <b>left over</b>?`, rm, ['남는 것은 나머지예요.', `${a} ÷ ${b}`], `${a} ÷ ${b} = ${q} … ${rm}`, '', it[0]);
    return num(`${a} children ride in cars. Each car holds ${b} children. How many cars are needed so <b>everyone</b> can ride?`, q + 1, ['남은 아이들도 타야 해요!', `${a} ÷ ${b} = ${q} … ${rm}, 나머지 ${rm}명도 차 한 대가 더 필요해요.`], `${a} ÷ ${b} = ${q} … ${rm} → ${q} + 1 = ${q + 1}대`, '', 'cars');
  };
  // 3-2-3 원
  G.m_circle = (r, d) => {
    const x = R(r), k = d === 1 ? x.p([0, 1, 2]) : d === 2 ? x.p([0, 1, 3, 4]) : x.p([3, 4, 5]), rad = x.i(2, 12);
    if (k === 0) return num(`The <b>radius</b> is ${rad} cm. What is the <b>diameter</b>?`, rad * 2, ['diameter(지름)는 radius(반지름)의 2배예요.', `${rad} × 2`], `${rad} × 2 = ${rad * 2} cm`, figCircle(rad, 'r'), 'cm');
    if (k === 1) return num(`The <b>diameter</b> is ${rad * 2} cm. What is the <b>radius</b>?`, rad, ['radius(반지름)는 diameter(지름)의 절반이에요.', `${rad * 2} ÷ 2`], `${rad * 2} ÷ 2 = ${rad} cm`, figCircle(rad * 2, 'd'), 'cm');
    if (k === 2) { const it = x.p([['The point in the very middle of a circle is the …', 'center', ['radius', 'diameter', 'corner'], '원의 한가운데 점이에요.', '원의 중심(center)'], ['A line segment from the center to the circle is a …', 'radius', ['diameter', 'center', 'ray'], '중심에서 원 위의 한 점까지!', '반지름(radius)'], ['A line segment through the center, from one side of the circle to the other, is a …', 'diameter', ['radius', 'center', 'angle'], '중심을 지나 양쪽 끝까지!', '지름(diameter)']]);
      return mc(r, it[0], it[1], it[2], ['center 중심, radius 반지름, diameter 지름', it[3]], it[4], figCircle(rad, 'r')); }
    if (k === 3) { const it = x.p([['How many radii can you draw in one circle?', 'as many as you like', ['only 1', 'only 2', 'only 4'], '반지름은 끝없이 많이 그을 수 있어요.'], ['In one circle, all radii are …', 'the same length', ['different lengths', 'longer than the diameter', 'curved'], '한 원에서 반지름은 모두 길이가 같아요.'], ['Which is the <b>longest</b> line segment inside a circle?', 'the diameter', ['the radius', 'any line', 'the center'], '지름은 원 안에 그을 수 있는 가장 긴 선분이에요.']]);
      return mc(r, it[0], it[1], it[2], ['반지름과 지름의 성질을 떠올려 봐요.', it[3]], it[3]); }
    if (k === 4) { const n = x.i(2, 4), rr = x.i(2, 6); return num(`<b>${n}</b> circles, each with a <b>radius of ${rr} cm</b>, fit in a row inside the box. How long is the box?`, n * rr * 2, ['원 하나의 지름 = 반지름 × 2', `지름 ${rr * 2} cm가 ${n}개`], `${rr} × 2 = ${rr * 2}, ${rr * 2} × ${n} = ${n * rr * 2} cm`, figCircles(n), 'cm'); }
    const R2 = x.i(3, 9); return num(`A big circle has a radius of ${R2 * 2} cm. A small circle's diameter is the same as the big circle's radius. What is the small circle's <b>radius</b>?`, R2, ['차례로 생각해요: 큰 원의 반지름 → 작은 원의 지름 → 작은 원의 반지름', `작은 원의 지름 = ${R2 * 2} cm`], `${R2 * 2} ÷ 2 = ${R2} cm`, '', 'cm');
  };
  // 3-2-4 분수
  G.m_frac = (r, d) => {
    const x = R(r), k = d === 1 ? x.p([0, 1]) : d === 2 ? x.p([1, 2, 3, 4]) : x.p([2, 3, 4, 5, 6]);
    if (k === 0 || k === 1) { const n = x.p([2, 3, 4, 5, 6]), g = x.i(2, 6), tot = n * g, m = k === 0 ? 1 : x.i(2, n - 1 || 1); if (m >= n) return G.m_frac(r, d);
      return num(`What is <b>${m}/${n} of ${tot}</b>?`, g * m, [`${tot}을 똑같이 ${n}묶음으로 나눠요.`, `한 묶음은 ${tot} ÷ ${n} = ${g}${m > 1 ? `, ${m}묶음은 ${g} × ${m}` : ''}`], `${tot} ÷ ${n} = ${g}${m > 1 ? `, ${g} × ${m} = ${g * m}` : ''}`); }
    if (k === 2) { const type = x.p(['proper', 'improper', 'mixed']), n = x.i(3, 8), a = x.i(1, n - 1), ex = { proper: `${a}/${n}`, improper: `${n + a}/${n}`, mixed: `${x.i(1, 3)} ${a}/${n}` }, ko = { proper: '진분수', improper: '가분수', mixed: '대분수' };
      return mc(r, `Which one is ${type === 'improper' ? 'an <b>improper fraction' : type === 'mixed' ? 'a <b>mixed number' : 'a <b>proper fraction'}</b>?`, ex[type], Object.keys(ex).filter(t => t !== type).map(t => ex[t]).concat([type === 'proper' ? `${n}/${n}` : `${a}/${n + 1}`]), ['진분수: 분자 < 분모, 가분수: 분자 ≥ 분모, 대분수: 자연수 + 진분수', `${ko[type]}를 찾아요.`], `${ex[type]}는 ${ko[type]}예요.`); }
    if (k === 3) { const n = x.i(2, 6), w = x.i(1, 4), a = x.i(1, n - 1), imp = w * n + a; return mc(r, `Write <b>${imp}/${n}</b> as a mixed number.`, `${w} ${a}/${n}`, [`${w + 1} ${a}/${n}`, `${w} ${a + 1 < n ? a + 1 : 1}/${n}`, `${a} ${w}/${n}`, `${w + 2} ${a}/${n}`], [`${n}/${n} = 1이에요. ${imp} 안에 ${n}이 몇 번 들어가나요?`, `${imp} ÷ ${n} = ${w} … ${a}`], `${imp}/${n} = ${w} ${a}/${n}`); }
    if (k === 4) { const n = x.i(2, 6), w = x.i(1, 4), a = x.i(1, n - 1), imp = w * n + a; return num(`Write <b>${w} ${a}/${n}</b> as an improper fraction: <b>___/${n}</b>`, imp, [`자연수 1 = ${n}/${n}이에요.`, `${w} = ${w * n}/${n}, 여기에 ${a}/${n}를 더해요.`], `${w * n} + ${a} = ${imp} → ${imp}/${n}`); }
    if (k === 5) { const n = x.i(3, 7), a = n + x.i(1, 8), b = n + x.i(1, 8); if (a === b) return G.m_frac(r, d); const w = Math.floor(b / n), rm = b % n, B = rm ? `${w} ${rm}/${n}` : null; if (!B) return G.m_frac(r, d);
      return mc(r, `Which is <b>bigger</b>: <b>${a}/${n}</b> or <b>${B}</b>?`, a > b ? `${a}/${n}` : B, [a > b ? B : `${a}/${n}`], ['같은 모양(가분수끼리 또는 대분수끼리)으로 바꿔서 비교해요.', `${B} = ${b}/${n}`], `${B} = ${b}/${n}, ${a}/${n}와 비교하면 ${a > b ? a + '/' + n : B}가 더 커요.`); }
    const it = x.p([[60, 'minutes in an hour', '1시간 = 60분'], [12, 'months in a year', '1년 = 12달'], [24, 'hours in a day', '하루 = 24시간'], [100, 'cm in a meter', '1 m = 100 cm']]), n = x.p([2, 3, 4].filter(v => it[0] % v === 0)), m = x.i(1, n - 1);
    return num(`There are ${it[0]} ${it[1]}. What is <b>${m}/${n}</b> of ${it[0]}?`, it[0] / n * m, [it[2], `${it[0]} ÷ ${n} = ${it[0] / n}${m > 1 ? `, × ${m}` : ''}`], `${it[0]} ÷ ${n} × ${m} = ${it[0] / n * m}`);
  };
  // 3-2-5 들이와 무게
  G.m_vw = (r, d) => {
    const x = R(r), vol = x.p([true, false]), [BIG, SM] = vol ? ['L', 'mL'] : ['kg', 'g'], ko = vol ? '들이' : '무게';
    const k = d === 1 ? x.p([0, 1, 4]) : d === 2 ? x.p([1, 2, 3, 4]) : x.p([2, 3, 5, 6]);
    if (k === 0) { const n = x.i(2, 9); return num(`<b>${n} ${BIG} = ___ ${SM}</b>`, n * 1000, [`1 ${BIG} = 1000 ${SM}예요.`, `1000 × ${n}`], `${n} ${BIG} = ${n * 1000} ${SM}`, '', SM); }
    if (k === 1) { const n = x.i(1, 9), m = d === 1 ? x.i(1, 9) * 100 : x.p([x.i(1, 9) * 100, x.i(1, 99) * 10, x.i(1, 9) * 10 + 0]); return num(`<b>${n} ${BIG} ${m} ${SM} = ___ ${SM}</b>`, n * 1000 + m, [`1 ${BIG} = 1000 ${SM}예요.`, `${n} ${BIG} = ${n * 1000} ${SM}`], `${n * 1000} + ${m} = ${n * 1000 + m} ${SM}`, '', SM); }
    if (k === 2) { const n = x.i(1, 9), m = x.i(1, 99) * 10; return num(`<b>${n * 1000 + m} ${SM} = ${n} ${BIG} ___ ${SM}</b>`, m, [`1000 ${SM} = 1 ${BIG}`, `${n * 1000 + m}에서 ${n * 1000}을 빼요.`], `${n * 1000 + m} ${SM} = ${n} ${BIG} ${m} ${SM}`, '', SM); }
    if (k === 3 || k === 5) { const a1 = x.i(1, 5), a2 = x.i(1, 9) * 100, b1 = x.i(1, 4), b2 = x.i(1, 9) * 100, sub = k === 5, A = a1 * 1000 + a2, B = b1 * 1000 + b2;
      const fm = v => `${Math.floor(v / 1000)} ${BIG} ${v % 1000} ${SM}`;
      if (sub) { const [P, Q] = A >= B ? [A, B] : [B, A]; if (P === Q || (P - Q) % 1000 === 0) return G.m_vw(r, d); const v = P - Q; return mc(r, `<b>${fm(P)} − ${fm(Q)} = ?</b>`, fm(v), [fm(v + 1000), fm(Math.abs(v - 1000) || 100), `${Math.floor(v / 1000)} ${BIG} ${1000 - (v % 1000)} ${SM}`].filter(s => s !== fm(v)), [`${SM}끼리, ${BIG}끼리 빼요. ${SM}를 뺄 수 없으면 1 ${BIG} = 1000 ${SM}를 빌려요.`, `${P % 1000} − ${Q % 1000}${P % 1000 < Q % 1000 ? ` → ${P % 1000 + 1000} − ${Q % 1000}` : ''}`], `${fm(P)} − ${fm(Q)} = ${fm(v)}`); }
      const v = A + B; if (v % 1000 === 0) return G.m_vw(r, d); return mc(r, `<b>${fm(A)} + ${fm(B)} = ?</b>`, fm(v), [`${a1 + b1} ${BIG} ${a2 + b2} ${SM}`, fm(v + 1000), fm(Math.max(1100, v - 1000))].filter(s => s !== fm(v)), [`${SM}끼리, ${BIG}끼리 더해요. ${SM}가 1000이 넘으면 1 ${BIG}로 올려요.`, `${a2} + ${b2} = ${a2 + b2}${a2 + b2 >= 1000 ? ` → 1 ${BIG} ${a2 + b2 - 1000} ${SM}` : ''}`], `${fm(A)} + ${fm(B)} = ${fm(v)}`); }
    if (k === 4) { const it = x.p([['the water in a big bottle', 'L'], ['one spoon of medicine', 'mL'], ['the water in a bathtub', 'L'], ['the weight of an eraser', 'g'], ['the weight of a watermelon', 'kg'], ['the weight of a child', 'kg'], ['the weight of an apple', 'g'], ['the milk in a small cup', 'mL']]);
      return mc(r, `Which unit is best for <b>${it[0]}</b>?`, it[1], ['L', 'mL', 'kg', 'g'].filter(u => u !== it[1]), ['L, mL는 들이(담을 수 있는 양), kg, g은 무게예요.', '큰 것은 L, kg / 작은 것은 mL, g'], `${it[0]} → ${it[1]}`); }
    const A = x.i(2, 4) * 1000 + x.i(1, 9) * 100, use = x.i(3, 9) * 100 + 50, left = A - use;
    return num(vol ? `A jug has <b>${A} mL</b> of juice. You drink <b>${use} mL</b>. How many mL are left?` : `A bag of flour weighs <b>${A} g</b>. Mom uses <b>${use} g</b>. How many grams are left?`, left, ['남은 양 → 뺄셈이에요.', `${A} − ${use}`], `${A} − ${use} = ${left} ${SM}`, '', SM);
  };
  // 3-2-6 자료의 정리 (그림그래프)
  G.m_data = (r, d) => {
    const x = R(r), set = x.p([['Pizzas sold this week', ['Mon', 'Tue', 'Wed', 'Thu'], 'pizzas'], ['Apples picked', ['Farm A', 'Farm B', 'Farm C', 'Farm D'], 'apples'], ['Books read', ['Class 1', 'Class 2', 'Class 3', 'Class 4'], 'books']]);
    const nC = d === 1 ? 3 : 4, cats = set[1].slice(0, nC), vals = x.sh([13, 21, 32, 25, 41, 16, 34, 23, 12, 30].slice(0, d === 1 ? 6 : 10)).slice(0, nC); if (new Set(vals).size < nC) return G.m_data(r, d);
    const fig = figPic(set[0], cats, vals, set[2]), k = d === 1 ? x.p([0, 1, 2]) : d === 2 ? x.p([1, 2, 3, 4]) : x.p([3, 4, 5]), i = x.i(0, nC - 1), j = (i + 1 + x.i(0, nC - 2)) % nC;
    if (k === 0) return num(`In this picture graph, a <b>big</b> picture means how many ${set[2]}?`, 10, ['그림 아래의 설명(범례)을 봐요.', '큰 그림 하나, 작은 그림 하나가 각각 얼마인지 확인해요.'], `큰 그림 = 10, 작은 그림 = 1`, fig);
    if (k === 1) return num(`How many ${set[2]} for <b>${cats[i]}</b>?`, vals[i], ['큰 그림은 10, 작은 그림은 1이에요.', `큰 그림 ${Math.floor(vals[i] / 10)}개, 작은 그림 ${vals[i] % 10}개`], `${Math.floor(vals[i] / 10)} × 10 + ${vals[i] % 10} = ${vals[i]}`, fig, set[2]);
    if (k === 2) { const mx = cats[vals.indexOf(Math.max(...vals))]; return mc(r, `Which has the <b>most</b> ${set[2]}?`, mx, cats.filter(c => c !== mx), ['큰 그림의 수를 먼저 비교해요.', '큰 그림 수가 같으면 작은 그림 수를 비교해요.'], `가장 많은 것: ${mx} (${Math.max(...vals)})`, fig); }
    if (k === 3) { const a = Math.max(vals[i], vals[j]), b = Math.min(vals[i], vals[j]); return num(`How many <b>more</b> ${set[2]} for ${cats[vals.indexOf(a)]} than for ${cats[vals.indexOf(b)]}?`, a - b, ['각각 몇인지 먼저 구해요.', `${a} − ${b}`], `${a} − ${b} = ${a - b}`, fig, set[2]); }
    if (k === 4) { const tot = vals.reduce((s, v) => s + v, 0); return num(`How many ${set[2]} are there <b>in all</b>?`, tot, ['각각의 수를 구해서 모두 더해요.', vals.join(' + ')], `${vals.join(' + ')} = ${tot}`, fig, set[2]); }
    const mn = cats[vals.indexOf(Math.min(...vals))]; return mc(r, `Which has the <b>fewest</b> ${set[2]}?`, mn, cats.filter(c => c !== mn), ['fewest는 가장 적은 것이에요.', '큰 그림의 수가 가장 적은 것부터 찾아요.'], `가장 적은 것: ${mn} (${Math.min(...vals)})`, fig);
  };

  /* ---------- science banks (grade 3): [question, [correct, ...wrong], [hint1, hint2], explanation] ---------- */
  const SCI = {
    s_mat: [ // 물질의 성질
      ['A cup, a spoon and a toy can be made of different <b>materials</b>. Which is a material?', ['plastic', 'a cup', 'a chair', 'a bag'], ['material(물질)은 물체를 만드는 재료예요.', '컵은 물체, 컵을 만든 플라스틱은 물질!'], '플라스틱은 물질이에요. 컵, 의자, 가방은 물체예요.'],
      ['Which material is the <b>hardest</b>?', ['metal', 'rubber', 'cotton', 'paper'], ['손으로 눌러도 잘 들어가지 않는 것은?', '숟가락, 못을 만드는 재료예요.'], '금속은 단단해요. 고무, 솜, 종이는 쉽게 모양이 변해요.'],
      ['Which material <b>stretches</b> and then goes back to its shape?', ['rubber', 'glass', 'wood', 'stone'], ['고무줄을 떠올려 봐요.', '늘였다 놓으면 원래대로 돌아와요.'], '고무는 잘 늘어나고 다시 돌아오는 성질이 있어요.'],
      ['Which material <b>floats</b> on water?', ['wood', 'a metal key', 'a stone', 'a glass marble'], ['물에 넣으면 떠오르는 것은?', '나무 배를 떠올려 봐요.'], '나무는 물에 떠요. 금속 열쇠, 돌, 유리구슬은 가라앉아요.'],
      ['Why are windows made of <b>glass</b>?', ['You can see through it.', 'It is soft.', 'It stretches.', 'It is light like paper.'], ['유리창의 좋은 점은?', '밖이 보여요!'], '유리는 투명해서 밖을 볼 수 있어요.'],
      ['Why are many rain boots made of <b>rubber</b>?', ['Water cannot get through it.', 'It is very hard.', 'It breaks easily.', 'It is see-through.'], ['비 오는 날 신는 장화예요.', '물이 스며들지 않아야 해요.'], '고무는 물이 스며들지 않고 잘 구부러져서 장화에 좋아요.'],
      ['Which material is attracted to a magnet?', ['iron', 'wood', 'plastic', 'paper'], ['자석에 붙는 것은?', '클립, 못을 만드는 재료예요.'], '철은 자석에 붙어요.'],
      ['When we mix two materials, we can make something new. Mixing water and <b>clay powder</b> makes …', ['clay you can shape', 'metal', 'glass', 'plastic'], ['가루에 물을 섞으면 어떻게 될까요?', '말랑말랑해져서 모양을 만들 수 있어요.'], '가루와 물을 섞으면 모양을 만들 수 있는 점토가 돼요.'],
      ['Which object is made of <b>more than one</b> material?', ['a pencil (wood and graphite)', 'a glass marble', 'a rubber band', 'a paper sheet'], ['여러 재료로 만든 물체를 찾아요.', '연필은 나무 속에 심이 들어 있어요.'], '연필은 나무와 흑연 심 등 여러 물질로 만들어져요.'],
      ['Which material is the <b>lightest</b> to carry in a big pile?', ['cotton', 'stone', 'iron', 'glass'], ['같은 크기라면 가장 가벼운 것은?', '구름처럼 폭신한 것!'], '솜은 아주 가벼워요.']
    ],
    s_cycle: [ // 동물의 한살이
      ['What does a butterfly lay?', ['eggs', 'seeds', 'babies', 'leaves'], ['나비의 한살이는 무엇부터 시작할까요?', '알 → 애벌레 → 번데기 → 나비'], '나비는 알을 낳아요.'],
      ['What comes out of a butterfly egg?', ['a caterpillar', 'a butterfly', 'a pupa', 'a frog'], ['caterpillar는 애벌레예요.', '알 다음 단계!'], '알에서 애벌레(caterpillar)가 나와요.'],
      ['What is the order of a butterfly\'s life cycle?', ['egg → caterpillar → pupa → butterfly', 'egg → pupa → caterpillar → butterfly', 'caterpillar → egg → butterfly → pupa', 'butterfly → pupa → egg → caterpillar'], ['pupa는 번데기예요.', '알 → 애벌레 → 번데기 → 어른벌레'], '나비: 알 → 애벌레 → 번데기 → 나비 (완전 탈바꿈)'],
      ['What does a caterpillar mostly do?', ['eats leaves and grows', 'flies far away', 'lays eggs', 'sleeps in water'], ['애벌레는 무엇을 하며 자랄까요?', '배추흰나비 애벌레는 배춧잎을 먹어요.'], '애벌레는 잎을 먹으며 허물을 벗고 자라요.'],
      ['A grasshopper has <b>no pupa</b> stage. Its life cycle is …', ['egg → nymph → adult', 'egg → pupa → adult', 'egg → caterpillar → pupa → adult', 'seed → sprout → adult'], ['메뚜기는 번데기 단계가 없어요 (불완전 탈바꿈).', 'nymph는 애벌레(약충)예요.'], '메뚜기: 알 → 애벌레 → 어른벌레'],
      ['What does a tadpole grow into?', ['a frog', 'a fish', 'a butterfly', 'a turtle'], ['tadpole은 올챙이예요.', '올챙이가 자라면?'], '올챙이는 자라서 개구리가 돼요.'],
      ['Which animal gives birth to <b>babies</b> instead of laying eggs?', ['a dog', 'a chicken', 'a frog', 'a butterfly'], ['새끼를 낳는 동물을 찾아요.', '젖을 먹여 키우는 동물이에요.'], '개는 새끼를 낳아요. 닭, 개구리, 나비는 알을 낳아요.'],
      ['How does a baby chick come out of its egg?', ['It breaks the shell from inside.', 'The mother cuts the shell.', 'The shell melts.', 'It waits for rain.'], ['병아리는 스스로 나와요.', '부리로 껍데기를 톡톡!'], '병아리는 부리로 알껍데기를 깨고 나와요.'],
      ['Which animal does <b>not</b> lay eggs?', ['a cow', 'a snake', 'a duck', 'a turtle'], ['알을 낳지 않는 동물은?', '새끼를 낳아 젖을 먹여요.'], '소는 새끼를 낳아요. 뱀, 오리, 거북은 알을 낳아요.'],
      ['When a caterpillar grows, it gets too big for its skin, so it …', ['sheds its skin (molts)', 'stops eating', 'turns into an egg', 'grows wings right away'], ['허물을 벗어요.', 'molt는 허물벗기예요.'], '애벌레는 자라면서 여러 번 허물을 벗어요.']
    ],
    s_mag: [ // 자석의 이용
      ['Which object sticks to a magnet?', ['a paper clip', 'a rubber band', 'a wooden stick', 'a plastic cup'], ['자석은 철로 된 물체를 끌어당겨요.', '클립은 철로 만들어요.'], '철로 된 클립은 자석에 붙어요.'],
      ['A magnet has two poles. What are they called?', ['N and S', 'A and B', 'up and down', 'hot and cold'], ['자석의 두 극 이름은?', 'N극, S극'], '자석에는 N극과 S극이 있어요.'],
      ['What happens when you bring an <b>N pole</b> close to another <b>N pole</b>?', ['They push away.', 'They pull together.', 'Nothing happens.', 'They get hot.'], ['같은 극끼리는 어떻게 될까요?', '같은 극은 밀어내요.'], '같은 극끼리는 서로 밀어내요.'],
      ['What happens when you bring an <b>N pole</b> close to an <b>S pole</b>?', ['They pull together.', 'They push away.', 'Nothing happens.', 'They change color.'], ['다른 극끼리는?', '다른 극은 끌어당겨요.'], '다른 극끼리는 서로 끌어당겨요.'],
      ['Where on a bar magnet do most paper clips stick?', ['at both ends', 'in the middle', 'nowhere', 'only on one side'], ['자석의 힘이 가장 센 곳은 극이에요.', '막대자석의 양 끝이 극이에요.'], '극(양쪽 끝)에 클립이 가장 많이 붙어요.'],
      ['A compass needle is a magnet. Its N pole points …', ['north', 'south', 'up to the sky', 'anywhere it wants'], ['나침반은 방향을 알려 줘요.', 'N은 North(북쪽)!'], '나침반 바늘의 N극은 북쪽을 가리켜요.'],
      ['Can a magnet pull a paper clip through a thin piece of paper?', ['Yes', 'No', 'Only if the paper is wet', 'Only at night'], ['종이를 사이에 두고 해 봐요.', '자석의 힘은 얇은 물체를 통과해요.'], '자석의 힘은 종이, 유리, 물 같은 얇은 물체를 사이에 두어도 작용해요.'],
      ['Which is a good use of magnets at home?', ['a fridge magnet holding a note', 'a rubber eraser', 'a glass cup', 'a paper book'], ['집에서 자석을 어디에 쓸까요?', '냉장고 문에 메모를 붙여요.'], '냉장고 자석은 메모를 붙일 때 써요.'],
      ['A coin made of <b>copper</b> and a <b>steel</b> nail: which one sticks to a magnet?', ['the steel nail', 'the copper coin', 'both', 'neither'], ['철이 들어 있는 것을 찾아요.', 'steel은 강철, 철로 만들어요.'], '강철 못은 자석에 붙고, 구리 동전은 붙지 않아요.'],
      ['If you rub a needle with a magnet many times in one direction, the needle …', ['becomes a magnet', 'melts', 'turns into wood', 'gets heavier'], ['자석으로 문지르면 바늘이 어떻게 될까요?', '바늘도 클립을 끌어당겨요.'], '철 바늘을 자석으로 한 방향으로 문지르면 자석이 돼요.']
    ],
    s_earth: [ // 지구의 모습
      ['What shape is the Earth?', ['round like a ball', 'flat like a plate', 'square like a box', 'long like a stick'], ['우주에서 찍은 지구 사진을 떠올려요.', '공 모양!'], '지구는 둥근 공 모양이에요.'],
      ['Which covers <b>more</b> of the Earth\'s surface?', ['water (oceans)', 'land', 'ice only', 'sand only'], ['지구본에서 파란색이 더 많아요.', '바다가 육지보다 넓어요.'], '지구 표면은 육지보다 바다가 더 넓어요.'],
      ['Why can we breathe on Earth?', ['There is air.', 'There is sand.', 'It is round.', 'The Moon gives us air.'], ['숨을 쉬려면 무엇이 필요할까요?', '지구를 둘러싼 공기!'], '지구에는 공기가 있어서 숨을 쉴 수 있어요.'],
      ['What shape is the Moon?', ['round like a ball', 'a banana shape', 'flat like paper', 'a star shape'], ['달이 초승달로 보여도 실제 모양은?', '지구처럼 공 모양'], '달은 공 모양이에요. 햇빛을 받는 부분만 보여서 모양이 바뀌어 보여요.'],
      ['The dark round holes on the Moon are called …', ['craters', 'oceans', 'rivers', 'clouds'], ['달 표면의 움푹 파인 곳이에요.', 'crater는 충돌 구덩이예요.'], '달 표면의 구덩이를 충돌 구덩이(crater)라고 해요.'],
      ['Is there air and water on the Moon?', ['No', 'Yes, lots of both', 'Only rain', 'Only wind'], ['달에서 우주복을 입는 이유는?', '달에는 공기가 없어요.'], '달에는 공기와 물이 없어서 생물이 살기 어려워요.'],
      ['Why can living things live on Earth?', ['It has air, water and the right temperature.', 'It is close to Mars.', 'It has no air.', 'It is very cold everywhere.'], ['생물에게 필요한 것은?', '공기, 물, 알맞은 온도'], '지구에는 공기와 물이 있고 온도가 알맞아서 생물이 살 수 있어요.'],
      ['The air that surrounds the Earth helps us. Which is <b>true</b>?', ['It lets birds and planes fly.', 'It makes the Earth flat.', 'It is made of water.', 'It only exists at night.'], ['공기가 있어서 할 수 있는 일은?', '새와 비행기가 날 수 있어요.'], '공기가 있어서 새와 비행기가 날 수 있고, 우리가 숨을 쉴 수 있어요.'],
      ['Which is <b>bigger</b>?', ['the Earth', 'the Moon', 'They are the same.', 'a mountain'], ['지구와 달의 크기를 비교해요.', '달은 지구보다 훨씬 작아요.'], '지구가 달보다 약 4배 커요 (지름 기준).'],
      ['Earth water is mostly <b>salty sea water</b>. Where do we get <b>fresh</b> water to drink?', ['rivers, lakes and underground water', 'the ocean straight away', 'the Moon', 'clouds in the desert only'], ['짠물이 아닌 물은 어디에 있을까요?', '강, 호수, 지하수'], '마시는 물은 강, 호수, 지하수 같은 민물에서 얻어요.']
    ],
    s_ani: [ // 동물의 생활
      ['Which animal lives in water and breathes with <b>gills</b>?', ['a fish', 'a dog', 'a rabbit', 'a pigeon'], ['gills는 아가미예요.', '물속에서 숨 쉬는 동물!'], '물고기는 아가미로 숨을 쉬어요.'],
      ['Which animal can fly?', ['a bat', 'a cat', 'a snail', 'a mole'], ['날개가 있는 동물은?', '박쥐는 날개가 있어요.'], '박쥐는 날개로 날 수 있어요.'],
      ['A camel lives in the <b>desert</b>. How does it survive?', ['It can go a long time without water.', 'It swims all day.', 'It eats only fish.', 'It lives in trees.'], ['사막은 물이 적고 더워요.', '낙타는 물을 오래 안 마셔도 돼요.'], '낙타는 물을 마시지 않고도 오래 견딜 수 있어 사막에 살아요.'],
      ['A polar bear lives where it is very cold. What helps it?', ['thick fur and fat', 'thin skin', 'big wings', 'gills'], ['추운 곳에서 따뜻하게 지내려면?', '두꺼운 털과 지방'], '북극곰은 두꺼운 털과 지방층으로 추위를 견뎌요.'],
      ['Which animal lives <b>under the ground</b>?', ['an earthworm', 'an eagle', 'a whale', 'a giraffe'], ['땅속에 사는 동물은?', '비 온 뒤 땅 위로 나오는 동물'], '지렁이는 땅속에 살아요.'],
      ['Which animal has <b>no legs</b>?', ['a snake', 'a spider', 'a dog', 'an ant'], ['다리가 없는 동물은?', '몸을 구부려 기어가요.'], '뱀은 다리가 없고 몸을 구부려 움직여요.'],
      ['How many legs does an insect have?', ['6', '4', '8', '10'], ['곤충은 머리, 가슴, 배로 되어 있어요.', '개미 다리를 세어 봐요.'], '곤충은 다리가 6개예요. 거미는 8개라서 곤충이 아니에요.'],
      ['Ducks have <b>webbed feet</b> (feet with skin between the toes). This helps them …', ['swim', 'climb trees', 'dig holes', 'run in the desert'], ['물갈퀴가 있으면 무엇을 잘할까요?', '물을 밀어내요.'], '물갈퀴는 헤엄을 잘 치게 도와줘요.'],
      ['Which animal lives in <b>both</b> water and on land?', ['a frog', 'a goldfish', 'a squirrel', 'a cow'], ['물과 땅 모두에서 사는 동물은?', '올챙이 때는 물속, 크면 땅 위에서도!'], '개구리는 물과 땅을 오가며 살아요.'],
      ['Scientists copied the <b>burr</b> plant\'s tiny hooks to make …', ['Velcro', 'glass', 'paper', 'rubber balls'], ['찍찍이를 떠올려 봐요.', '갈고리가 고리에 걸려요.'], '도꼬마리 열매의 갈고리를 본떠 찍찍이(벨크로)를 만들었어요. 생물을 본뜬 발명이에요.']
    ],
    s_land: [ // 지표의 변화
      ['What is soil made from?', ['tiny pieces of rock and dead plants', 'only water', 'only air', 'plastic'], ['흙은 어떻게 만들어질까요?', '바위가 부서진 알갱이 + 썩은 식물'], '흙은 바위가 오랫동안 잘게 부서진 알갱이와 썩은 생물로 만들어져요.'],
      ['Which soil holds <b>more water</b>?', ['garden soil with dead leaves', 'sand from a playground', 'small stones', 'dry gravel'], ['화단 흙과 운동장 흙을 비교해요.', '부식물이 많으면 물을 잘 머금어요.'], '부식물이 많은 화단 흙이 물을 더 많이 머금어요.'],
      ['Water flowing fast down a hill can carry away soil. This is called …', ['erosion', 'freezing', 'melting', 'growing'], ['흐르는 물이 흙을 깎아 가요.', 'erosion은 침식이에요.'], '흐르는 물이 땅을 깎는 것을 침식(erosion)이라고 해요.'],
      ['Where does a river drop the sand and soil it carries?', ['where the water slows down', 'at the top of a mountain', 'in the sky', 'nowhere'], ['물이 느려지면 무엇을 내려놓을까요?', '강 하류, 바닷가'], '물이 느려지는 곳에 흙이 쌓여요(퇴적).'],
      ['Big rocks slowly break into small pieces because of …', ['water, ice and plant roots', 'music', 'moonlight', 'paint'], ['바위를 부수는 자연의 힘은?', '물이 얼면 부피가 커져요.'], '물이 얼고 녹기, 나무뿌리 등이 바위를 오랫동안 부숴요.'],
      ['Which place has more <b>rounded</b> pebbles?', ['the lower part of a river', 'the top of a mountain', 'inside a cave wall', 'a rooftop'], ['돌이 오래 굴러가면 어떻게 될까요?', '서로 부딪혀 모서리가 닳아요.'], '강 하류의 돌은 오래 굴러와서 둥글고 작아요.'],
      ['Waves hitting a sea cliff for a long time …', ['wear the cliff away', 'make the cliff taller', 'turn it into metal', 'do nothing'], ['파도는 바위를 어떻게 할까요?', '조금씩 깎아요.'], '파도는 바닷가 바위를 깎아 절벽과 동굴을 만들어요.'],
      ['A sandy beach is made when waves …', ['drop sand on the shore', 'freeze the sea', 'blow the clouds', 'grow trees'], ['모래사장은 어떻게 생길까요?', '파도가 모래를 쌓아요.'], '파도가 모래를 실어 와 쌓으면 모래사장이 생겨요.'],
      ['Why is soil important for plants?', ['It holds water and food for roots.', 'It makes plants blue.', 'It gives plants wings.', 'It keeps plants in the dark forever.'], ['식물 뿌리는 흙에서 무엇을 얻나요?', '물과 양분'], '흙은 식물이 자랄 물과 양분을 주고 뿌리를 붙잡아 줘요.'],
      ['Which is a good way to stop soil from washing away?', ['planting trees and grass', 'cutting all trees', 'removing all plants', 'pouring more water'], ['뿌리가 흙을 붙잡아요.', '산에 나무를 심는 이유!'], '나무와 풀의 뿌리가 흙을 붙잡아 침식을 막아요.']
    ],
    s_state: [ // 물질의 상태
      ['Which is a <b>gas</b>?', ['air', 'water', 'a stone', 'juice'], ['gas(기체)는 눈에 잘 안 보이고 공간을 가득 채워요.', '풍선 안에 들어 있는 것!'], '공기는 기체예요.'],
      ['A solid keeps its …', ['shape', 'nothing', 'smell only', 'color only'], ['solid(고체)는 그릇이 바뀌어도?', '모양과 부피가 그대로!'], '고체는 담는 그릇이 바뀌어도 모양과 부피가 변하지 않아요.'],
      ['A liquid in a different cup changes its <b>shape</b>. Does its amount (volume) change?', ['No', 'Yes, it gets bigger', 'Yes, it gets smaller', 'It disappears'], ['컵을 바꿔 따라도 물의 양은?', '모양만 바뀌어요.'], '액체는 모양은 바뀌지만 부피(양)는 그대로예요.'],
      ['A gas fills …', ['all of its container', 'only the bottom', 'only half', 'nothing'], ['기체는 퍼져 나가요.', '방향제 냄새가 방 전체로 퍼져요.'], '기체는 담긴 그릇을 항상 가득 채워요.'],
      ['How can you show that <b>air takes up space</b>?', ['Push an upside-down cup into water; water does not fill it.', 'Look at a rock.', 'Count to ten.', 'Turn off the light.'], ['컵을 거꾸로 물에 넣으면 어떻게 될까요?', '컵 안의 공기가 자리를 차지해요.'], '거꾸로 넣은 컵 안에 공기가 있어서 물이 들어가지 못해요.'],
      ['Does air have <b>weight</b>?', ['Yes', 'No', 'Only at night', 'Only when it is cold'], ['공기를 넣은 공과 뺀 공의 무게를 비교해요.', '공기를 넣으면 조금 더 무거워요.'], '공기도 무게가 있어요.'],
      ['Which is a <b>liquid</b>?', ['orange juice', 'ice', 'wood', 'steam you cannot see'], ['흐르는 것은?', '컵에 따를 수 있어요.'], '주스는 액체예요.'],
      ['Sand can be poured like water. But each grain of sand is a …', ['solid', 'liquid', 'gas', 'not matter'], ['모래 한 알을 확대해 봐요.', '알갱이 하나하나의 모양이 변하나요?'], '모래 알갱이 하나하나는 모양이 변하지 않는 고체예요.'],
      ['When you blow up a balloon, what goes inside?', ['air (a gas)', 'water', 'sand', 'nothing'], ['입으로 불어 넣는 것은?', '기체!'], '풍선 안에 공기(기체)가 들어가요.'],
      ['Which group has a solid, a liquid and a gas?', ['a desk, milk, air', 'a desk, a book, a pencil', 'milk, juice, water', 'air, steam, wind'], ['고체 하나, 액체 하나, 기체 하나를 찾아요.', '책상 = 고체, 우유 = 액체, 공기 = 기체'], '책상(고체), 우유(액체), 공기(기체)']
    ],
    s_sound: [ // 소리의 성질
      ['When something makes a sound, it is …', ['shaking (vibrating)', 'melting', 'freezing', 'sleeping'], ['소리 나는 소리굽쇠를 물에 대 보면?', 'vibrate는 떨리다예요.'], '소리가 나는 물체는 떨려요.'],
      ['Hit a drum <b>harder</b>. The sound gets …', ['louder', 'quieter', 'higher', 'gone'], ['세게 치면?', '큰 소리!'], '세게 치면 더 크게 떨려서 큰 소리가 나요.'],
      ['A <b>short</b> xylophone bar makes a … sound.', ['higher', 'lower', 'louder', 'no'], ['실로폰의 짧은 쪽과 긴 쪽 소리를 비교해요.', '짧을수록 높은 소리'], '실로폰은 짧은 판일수록 높은 소리가 나요.'],
      ['Sound travels through air. Can it also travel through <b>water</b>?', ['Yes', 'No', 'Only cold water', 'Only salt water'], ['물속에서 소리를 들어 본 적 있나요?', '고래는 물속에서 소리로 대화해요.'], '소리는 공기뿐 아니라 물, 고체(철, 나무)를 통해서도 전달돼요.'],
      ['A string phone (two cups and a string) works because sound travels through …', ['the string', 'the light', 'the air only', 'nothing'], ['실을 팽팽하게 하면 잘 들려요.', '고체인 실이 떨려요.'], '소리가 실(고체)을 통해 전달돼요.'],
      ['When sound hits a wall and comes back, it is called …', ['an echo', 'a shadow', 'a rainbow', 'a magnet'], ['산에서 "야호!" 하면?', 'echo는 메아리예요.'], '소리가 부딪혀 되돌아오는 것을 메아리(반사)라고 해요.'],
      ['Which is a good way to make a room <b>quieter</b>?', ['put soft curtains and carpets', 'put metal plates on the walls', 'open the windows near a road', 'shout louder'], ['소리를 흡수하는 물체는?', '부드러운 물체는 소리를 덜 반사해요.'], '커튼, 카펫 같은 부드러운 물체는 소리를 흡수해요.'],
      ['Which makes a <b>lower</b> sound on a guitar?', ['a thick string', 'a thin string', 'a short string', 'no string'], ['굵은 줄과 가는 줄을 비교해요.', '굵을수록 낮은 소리'], '굵은 줄일수록 낮은 소리가 나요.'],
      ['Why should we talk quietly in a library?', ['Loud sounds bother others.', 'Sound cannot travel there.', 'Books eat sound.', 'It makes books heavy.'], ['소음은 다른 사람에게 어떤 영향을 줄까요?', '다른 사람을 배려해요.'], '큰 소리는 다른 사람을 방해하는 소음이 될 수 있어요.'],
      ['Put your hand on your throat and hum. What do you feel?', ['It shakes.', 'It gets cold.', 'It gets wet.', 'Nothing.'], ['소리를 낼 때 목을 만져 봐요.', '떨림이 느껴져요.'], '소리를 내면 목(성대)이 떨려요.']
    ]
  };
  for (const id of Object.keys(SCI)) G[id] = (r, d, seed) => { const B = SCI[id], it = B[seed % B.length]; return mc(r, it[0], it[1][0], it[1].slice(1), it[2], it[3]); };

  function make(sk, seed, d = 1) {
    const r = rng(seed * 7 + d), p = G[sk](r, d, seed);
    p.say = strip(p.text) + (p.type === 'mc' ? ' ' + p.choices.join('. ') + '.' : '');
    return p;
  }
  root.GEN2 = { make, SCI, rng, has: id => !!G[id] };
})(window);
