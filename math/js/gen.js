/* Problem generators. Each returns a problem object:
   {text, q, ask[0]=correct, unit, ans, steps[{t,a}], checks[], hints[], sol[], slips[{v,k,m}], fig}
   Problem text is English (exam language); guidance is Korean. */
(function (root) {
  const rng = seed => { let s = seed >>> 0 || 1; return () => { s += 0x6D2B79F5; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const R = r => ({ i: (a, b) => a + Math.floor(r() * (b - a + 1)), p: arr => arr[Math.floor(r() * arr.length)] });
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
  const lcm = (a, b) => a / gcd(a, b) * b;
  const C2 = n => n * (n - 1) / 2;
  const r2 = x => Math.round(x * 100) / 100;
  const fmt = x => Number.isInteger(x) ? String(x) : String(r2(x));
  const PI = '<i>Take π = 22/7.</i>';

  /* ---------- figures ---------- */
  const svg = (w, h, body) => `<svg class="pfig" viewBox="0 0 ${w} ${h}" role="img">${body}</svg>`;
  const lab = (x, y, t, a = 'middle') => `<text x="${x}" y="${y}" text-anchor="${a}" class="fl">${t}</text>`;
  const figCircle = (label, semi) => svg(220, 150, semi
    ? `<path d="M30 120 A80 80 0 0 1 190 120 Z" class="fs"/><line x1="30" y1="120" x2="190" y2="120" class="fk"/>${lab(110, 140, label)}`
    : `<circle cx="110" cy="75" r="62" class="fs"/><line x1="110" y1="75" x2="172" y2="75" class="fk"/><circle cx="110" cy="75" r="3" class="fd"/>${lab(141, 68, label)}`);
  const figQuarter = (s, kind) => {
    const x0 = 40, y0 = 20, S = 140;
    if (kind === 'leaf') return svg(220, 190, `<rect x="${x0}" y="${y0}" width="${S}" height="${S}" class="fk" fill="none"/><path d="M${x0} ${y0 + S} A${S} ${S} 0 0 1 ${x0 + S} ${y0} A${S} ${S} 0 0 1 ${x0} ${y0 + S} Z" class="fh"/>${lab(110, 185, s + ' cm')}`);
    return svg(220, 190, `<rect x="${x0}" y="${y0}" width="${S}" height="${S}" class="fh"/><path d="M${x0} ${y0 + S} L${x0} ${y0} A${S} ${S} 0 0 1 ${x0 + S} ${y0 + S} Z" class="fw"/><rect x="${x0}" y="${y0}" width="${S}" height="${S}" class="fk" fill="none"/>${lab(110, 185, s + ' cm')}${lab(x0 - 6, y0 + S + 4, 'A', 'end')}`);
  };
  const figGrid = (m, n) => { const c = Math.min(26, 180 / Math.max(m, n)); let b = ''; for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) b += `<rect x="${10 + j * c}" y="${10 + i * c}" width="${c}" height="${c}" class="fk" fill="none"/>`; return svg(n * c + 20, m * c + 20, b); };
  const figTank = (l, w, h, water) => svg(240, 160, `<path d="M40 50 L150 50 L190 25 L80 25 Z" class="fk" fill="none"/><rect x="40" y="50" width="110" height="90" class="fk" fill="none"/><path d="M150 50 L190 25 L190 115 L150 140" class="fk" fill="none"/>${water ? `<rect x="40" y="${140 - water}" width="110" height="${water}" class="fwt"/>` : ''}${lab(95, 156, l + ' cm')}${lab(182, 140, w + ' cm', 'start')}${h ? lab(34, 100, h + ' cm', 'end') : ''}`);
  const figTri = (a) => svg(260, 150, `<path d="M40 130 L200 130 L120 25 Z" class="fk" fill="none"/><line x1="200" y1="130" x2="250" y2="130" class="fk"/>${lab(120, 18, 'A')}${lab(34, 140, 'B', 'end')}${lab(200, 146, 'C')}${lab(250, 146, 'D')}${lab(120, 50, a)}<path d="M108 34 l4 6 M132 34 l-4 6" class="fk"/>`);
  const figClock = (h, m) => { const ah = (h % 12 + m / 60) * 30 * Math.PI / 180, am = m * 6 * Math.PI / 180; let t = ''; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; t += `<line x1="${80 + 52 * Math.sin(a)}" y1="${80 - 52 * Math.cos(a)}" x2="${80 + 58 * Math.sin(a)}" y2="${80 - 58 * Math.cos(a)}" class="fk"/>`; } return svg(160, 160, `<circle cx="80" cy="80" r="64" class="fk" fill="none"/>${t}<line x1="80" y1="80" x2="${80 + 32 * Math.sin(ah)}" y2="${80 - 32 * Math.cos(ah)}" class="fk" stroke-width="5"/><line x1="80" y1="80" x2="${80 + 50 * Math.sin(am)}" y2="${80 - 50 * Math.cos(am)}" class="fk" stroke-width="3"/>`); };
  const figPath = (L, W, p) => svg(240, 160, `<rect x="20" y="15" width="200" height="130" class="fh"/><rect x="40" y="35" width="160" height="90" class="fw"/><rect x="20" y="15" width="200" height="130" class="fk" fill="none"/>${lab(120, 158, L + ' m')}${lab(228, 84, W + ' m', 'start')}`);

  const G = {};

  /* ---------- Geometry ---------- */
  G.g_circle = (r, d) => {
    const rad = r.p([7, 14, 21]), A = 22 / 7 * rad * rad, Cc = 44 / 7 * rad;
    if (d <= 1) return { text: `A circle has a [[radius]] of ${rad} cm.`, q: 'Find its [[area]].', ask: ['원의 넓이 (cm²)', '원의 둘레 (cm)', '지름 (cm)'], unit: 'cm²', ans: A,
      steps: [{ t: 'r × r', a: rad * rad }, { t: '넓이 = 22/7 × r × r', a: A }], checks: ['넓이는 πr², 둘레는 2πr. 넓이 공식을 썼나요?', '단위가 cm² 인가요?'],
      hints: ['넓이 = π × 반지름 × 반지름 이에요.', `22/7 × ${rad} × ${rad} 에서 7로 먼저 약분해 보세요.`], sol: [`넓이 = 22/7 × ${rad} × ${rad} = ${fmt(A)} cm²`],
      slips: [{ v: Cc, k: 'concept', m: '둘레 공식(2πr)으로 계산했어요. 넓이는 πr² 이에요.' }, { v: 22 / 7 * 4 * rad * rad, k: 'read', m: '반지름 대신 지름을 넣었어요.' }], fig: figCircle(rad + ' cm') };
    if (d === 2) { const dia = rad * 2; return { text: `A circular table top has a [[diameter]] of ${dia} cm.`, q: 'Find its [[circumference]].', ask: ['둘레 (cm)', '넓이 (cm²)', '반지름 (cm)'], unit: 'cm', ans: Cc,
      steps: [{ t: '반지름 r', a: rad }, { t: '둘레 = 2 × 22/7 × r', a: Cc }], checks: ['지름을 반지름으로 착각하지 않았나요?', '둘레를 구했나요, 넓이를 구했나요?'],
      hints: ['둘레 = π × 지름 = 2 × π × 반지름이에요.', `22/7 × ${dia} 를 계산해 보세요.`], sol: [`둘레 = 22/7 × ${dia} = ${fmt(Cc)} cm`],
      slips: [{ v: 22 / 7 * dia * 2, k: 'read', m: '지름을 반지름처럼 써서 2배가 됐어요.' }, { v: A, k: 'concept', m: '넓이를 구했어요. 둘레는 π × 지름이에요.' }], fig: figCircle(dia + ' cm (diameter)') }; }
    if (d === 3) { const P = 22 / 7 * rad + 2 * rad; return { text: `A [[semicircle]] has a [[radius]] of ${rad} cm.`, q: 'Find the [[perimeter]] of the semicircle.', ask: ['반원의 둘레 전체 (cm)', '곡선 부분의 길이만 (cm)', '반원의 넓이 (cm²)'], unit: 'cm', ans: P,
      steps: [{ t: '곡선 부분 = 1/2 × 2πr', a: 22 / 7 * rad }, { t: '지름 길이', a: 2 * rad }, { t: '둘레 전체', a: P }], checks: ['반원의 둘레에는 곧은 지름 부분도 들어가요. 더했나요?', '단위가 cm 인가요?'],
      hints: ['반원의 둘레 = 곡선 부분 + 곧은 부분(지름)', `곡선 부분은 원 둘레의 절반: 22/7 × ${rad}`], sol: [`곡선 = 22/7 × ${rad} = ${fmt(22 / 7 * rad)}`, `지름 = ${2 * rad}`, `합 = ${fmt(P)} cm`],
      slips: [{ v: 22 / 7 * rad, k: 'cond', m: '곡선 부분만 구했어요. 지름(곧은 부분)도 더해야 해요.' }, { v: 11 / 7 * rad * rad, k: 'concept', m: '넓이를 구했어요.' }], fig: figCircle(rad + ' cm', true) }; }
    return { text: `The [[circumference]] of a circle is ${fmt(Cc)} cm.`, q: 'Find the [[area]] of the circle.', ask: ['원의 넓이 (cm²)', '반지름 (cm)', '지름 (cm)'], unit: 'cm²', ans: A,
      steps: [{ t: '반지름 r', a: rad }, { t: '넓이', a: A }], checks: ['반지름을 먼저 구했나요? (둘레 ÷ 2π)', '마지막에 넓이를 답했나요?'],
      hints: ['둘레 = 2πr 에서 r을 먼저 구해요.', `${fmt(Cc)} ÷ (2 × 22/7) = r`], sol: [`r = ${fmt(Cc)} ÷ 44/7 = ${rad}`, `넓이 = 22/7 × ${rad}² = ${fmt(A)} cm²`],
      slips: [{ v: rad, k: 'read', m: '반지름에서 멈췄어요. 묻는 것은 넓이예요.' }], fig: null };
  };

  G.g_quarter = (r, d) => {
    const s = r.p([7, 14, 21, 28]), sq = s * s, qa = 22 / 7 * sq / 4;
    if (d <= 2) { const ans = sq - qa; return { text: `The figure shows a square of side ${s} cm. A [[quarter circle]] with centre A and radius ${s} cm is drawn inside it.`, q: 'Find the [[shaded]] area.', ask: ['정사각형에서 사분원을 뺀 부분의 넓이', '사분원의 넓이', '정사각형의 넓이'], unit: 'cm²', ans,
      steps: [{ t: '정사각형 넓이', a: sq }, { t: '사분원 넓이 = 1/4 × 22/7 × r²', a: qa }, { t: '색칠한 부분', a: ans }], checks: ['사분원은 원의 1/4. 1/4을 곱했나요?', '넓이 공식 πr²를 썼나요? (2πr 아님)'],
      hints: ['색칠한 부분 = 정사각형 − 사분원 이에요.', `사분원 = 1/4 × 22/7 × ${s} × ${s}`], sol: [`정사각형 = ${sq}`, `사분원 = 1/4 × 22/7 × ${s}² = ${fmt(qa)}`, `색칠 = ${sq} − ${fmt(qa)} = ${fmt(ans)} cm²`],
      slips: [{ v: qa, k: 'read', m: '사분원 넓이를 답했어요. 색칠한 부분은 그 바깥이에요.' }, { v: sq - 22 / 7 * sq, k: 'concept', m: '1/4을 빼먹었어요.' }, { v: sq - 22 / 7 * s / 2, k: 'concept', m: '둘레 공식(2πr)을 넣었어요.' }], fig: figQuarter(s) }; }
    if (d === 3) { const ans = 2 * qa - sq; return { text: `Two [[quarter circle]]s of radius ${s} cm are drawn inside a square of side ${s} cm, with centres at opposite corners.`, q: 'Find the area of the [[shaded]] leaf shape where they overlap.', ask: ['겹친 잎 모양의 넓이', '사분원 하나의 넓이', '정사각형에서 잎을 뺀 넓이'], unit: 'cm²', ans,
      steps: [{ t: '사분원 하나', a: qa }, { t: '사분원 두 개의 합', a: 2 * qa }, { t: '잎 = 두 사분원 − 정사각형', a: ans }], checks: ['두 사분원을 더하면 잎 부분이 두 번 세어져요.', '잎은 정사각형보다 작아야 해요.'],
      hints: ['사분원 두 개를 겹쳐 놓으면 정사각형 전체를 덮고, 잎 부분만 두 번 덮여요.', '잎 = 사분원 + 사분원 − 정사각형'], sol: [`사분원 = ${fmt(qa)}`, `잎 = 2 × ${fmt(qa)} − ${sq} = ${fmt(ans)} cm²`],
      slips: [{ v: sq - ans, k: 'read', m: '잎 바깥 부분을 구했어요.' }, { v: qa, k: 'strat', m: '사분원 하나만 구했어요.' }], fig: figQuarter(s, 'leaf') }; }
    const ans = 2 * s + 11 / 7 * s; return { text: `The figure shows a square of side ${s} cm and a [[quarter circle]] with centre A.`, q: 'Find the [[perimeter]] of the [[shaded]] part.', ask: ['색칠한 부분의 둘레', '색칠한 부분의 넓이', '사분원의 호 길이만'], unit: 'cm', ans,
      steps: [{ t: '호의 길이 = 1/4 × 2 × 22/7 × r', a: 11 / 7 * s }, { t: '곧은 변 2개', a: 2 * s }, { t: '둘레', a: ans }], checks: ['둘레는 색칠한 부분을 한 바퀴 도는 길이예요. 곧은 변도 넣었나요?', '단위가 cm 인가요?'],
      hints: ['색칠한 부분의 테두리를 손가락으로 따라가 보세요: 곧은 변 2개 + 호 1개.', `호 = 1/4 × 2 × 22/7 × ${s}`], sol: [`호 = ${fmt(11 / 7 * s)}`, `곧은 변 = ${s} + ${s}`, `둘레 = ${fmt(ans)} cm`],
      slips: [{ v: 11 / 7 * s, k: 'cond', m: '호만 구했어요. 곧은 변도 더해야 해요.' }, { v: 4 * s, k: 'concept', m: '정사각형 둘레를 구했어요.' }], fig: figQuarter(s) };
  };

  G.g_volume = (r, d) => {
    if (d <= 1) { const l = r.p([20, 25, 30, 40, 50]), w = r.p([10, 20, 30]), h = r.p([10, 20, 30, 40]), V = l * w * h; return { text: `A rectangular tank measures ${l} cm by ${w} cm by ${h} cm.`, q: 'What is its [[capacity]] in litres?', ask: ['들이 (L)', '부피 (cm³)', '밑넓이 (cm²)'], unit: 'L', ans: V / 1000,
      steps: [{ t: '부피 (cm³)', a: V }, { t: '리터로: ÷ 1000', a: V / 1000 }], checks: ['1 L = 1000 cm³. 단위를 바꿨나요?', '세 길이를 모두 곱했나요?'],
      hints: ['부피 = 가로 × 세로 × 높이 (cm³)', '1 L = 1000 cm³ 이니까 1000으로 나눠요.'], sol: [`${l} × ${w} × ${h} = ${V} cm³`, `${V} ÷ 1000 = ${fmt(V / 1000)} L`],
      slips: [{ v: V, k: 'cond', m: 'cm³ 그대로 답했어요. 리터로 바꿔야 해요 (÷1000).' }, { v: V / 100, k: 'calc', m: '1 L = 1000 cm³ 이에요 (100 아님).' }], fig: figTank(l, w, h) }; }
    if (d === 2) { const l = r.p([20, 25, 40, 50]), w = r.p([20, 40]), h = r.p([6, 8, 12, 15]), V = l * w * h / 1000; return { text: `A rectangular tank has a base of ${l} cm by ${w} cm. It contains ${fmt(V)} L of water.`, q: 'What is the height of the water in cm?', ask: ['물의 높이 (cm)', '물의 부피 (L)', '밑넓이 (cm²)'], unit: 'cm', ans: h,
      steps: [{ t: '물의 부피 (cm³)', a: V * 1000 }, { t: '밑넓이 (cm²)', a: l * w }, { t: '높이 = 부피 ÷ 밑넓이', a: h }], checks: ['리터를 cm³로 바꾼 뒤 나눴나요?', '높이가 탱크 크기에 비해 말이 되나요?'],
      hints: ['부피 = 밑넓이 × 높이 이니까 높이 = 부피 ÷ 밑넓이', `${fmt(V)} L = ${V * 1000} cm³`], sol: [`${fmt(V)} L = ${V * 1000} cm³`, `밑넓이 = ${l} × ${w} = ${l * w}`, `높이 = ${V * 1000} ÷ ${l * w} = ${h} cm`],
      slips: [{ v: h / 1000, k: 'cond', m: '리터를 cm³로 바꾸지 않았어요.' }], fig: figTank(l, w, null, 40) }; }
    if (d === 3) { const l1 = r.p([30, 40, 60]), w1 = r.p([20, 30]), h1 = r.p([10, 12, 15, 20]), V = l1 * w1 * h1; const opts = [[20, 15], [25, 24], [40, 30], [30, 25], [24, 25], [50, 20]].filter(([a, b]) => V % (a * b) === 0 && a * b !== l1 * w1); const [l2, w2] = opts.length ? r.p(opts) : [l1, w1 / 2]; const h2 = V / (l2 * w2);
      return { text: `Tank A measures ${l1} cm by ${w1} cm and is filled with water to a height of ${h1} cm. All the water is poured into an empty Tank B with a base of ${l2} cm by ${w2} cm.`, q: 'What is the height of the water in Tank B?', ask: ['B의 물 높이 (cm)', 'A의 물 부피 (cm³)', 'B의 밑넓이 (cm²)'], unit: 'cm', ans: h2,
      steps: [{ t: '물의 부피 (cm³)', a: V }, { t: 'B의 밑넓이', a: l2 * w2 }, { t: 'B의 물 높이', a: h2 }], checks: ['물의 부피는 옮겨도 그대로예요.', 'B의 밑넓이로 나눴나요?'],
      hints: ['물을 옮겨도 부피는 같아요. 먼저 A의 물 부피를 구해요.', '높이 = 부피 ÷ B의 밑넓이'], sol: [`부피 = ${l1} × ${w1} × ${h1} = ${V}`, `높이 = ${V} ÷ (${l2} × ${w2}) = ${fmt(h2)} cm`],
      slips: [{ v: V, k: 'read', m: '부피에서 멈췄어요. 묻는 것은 높이예요.' }], fig: figTank(l1, w1, null, 50) }; }
    const l = r.p([40, 50, 60]), w = r.p([30, 40]), H = r.p([40, 50, 60]), V = l * w * H; const [a, b] = r.p([[2, 5], [1, 4], [1, 3], [3, 8]]); const [c, e] = r.p([[3, 4], [5, 6], [7, 8]]); const ans = V * (c / e - a / b) / 1000;
    return { text: `A tank measuring ${l} cm by ${w} cm by ${H} cm is ${a}/${b} full of water.`, q: `How many more litres of water are needed to make it ${c}/${e} full?`, ask: ['더 부어야 할 물의 양 (L)', '지금 들어 있는 물의 양 (L)', '탱크 전체 들이 (L)'], unit: 'L', ans: r2(ans),
      steps: [{ t: '탱크 전체 들이 (L)', a: V / 1000 }, { t: '분수 차이 (소수로)', a: r2(c / e - a / b) }, { t: '더 필요한 양 (L)', a: r2(ans) }], checks: ['cm³를 L로 바꿨나요?', '지금 양이 아니라 "더" 필요한 양을 구했나요?'],
      hints: [`${c}/${e} − ${a}/${b} 만큼 더 채워야 해요.`, `전체 들이 = ${l} × ${w} × ${H} ÷ 1000 L`], sol: [`전체 = ${V / 1000} L`, `${c}/${e} − ${a}/${b} = ${fmt(c / e - a / b)}`, `${V / 1000} × ${fmt(c / e - a / b)} = ${fmt(ans)} L`],
      slips: [{ v: r2(V * c / e / 1000), k: 'read', m: `${c}/${e} 만큼의 전체 양을 구했어요. "더" 필요한 양이에요.` }, { v: r2(ans * 1000), k: 'cond', m: 'L로 바꾸지 않았어요.' }], fig: figTank(l, w, H, 30) };
  };

  G.g_angles = (r, d) => {
    if (d <= 2) { const a = r.p([30, 36, 40, 44, 50, 56, 64, 70, 80]); const ans = 180 - (180 - a) / 2; return { text: `In triangle ABC, AB = AC and ∠BAC = ${a}°. BC is extended to D.`, q: 'Find ∠ACD.', ask: ['∠ACD (외각)', '∠ACB', '∠ABC'], unit: '°', ans,
      steps: [{ t: '∠ABC = ∠ACB', a: (180 - a) / 2 }, { t: '∠ACD = 180° − ∠ACB', a: ans }], checks: ['[[isosceles]] 삼각형: 두 밑각이 같아요.', '외각은 180° − 안쪽 각이에요.'],
      hints: ['AB = AC 이면 ∠B = ∠C 예요.', `∠ACB = (180 − ${a}) ÷ 2`], sol: [`∠ACB = (180 − ${a}) ÷ 2 = ${(180 - a) / 2}°`, `∠ACD = 180 − ${(180 - a) / 2} = ${ans}°`],
      slips: [{ v: (180 - a) / 2, k: 'read', m: '∠ACB에서 멈췄어요. 묻는 것은 외각 ∠ACD예요.' }], fig: figTri(a + '°') }; }
    const ext = r.p([110, 115, 120, 125, 130, 140]); const base = 180 - ext, apex = 180 - 2 * base; return { text: `In triangle ABC, AB = AC. BC is extended to D and ∠ACD = ${ext}°.`, q: 'Find ∠BAC.', ask: ['꼭지각 ∠BAC', '∠ACB', '∠ABC'], unit: '°', ans: apex,
      steps: [{ t: '∠ACB', a: base }, { t: '∠ABC', a: base }, { t: '∠BAC', a: apex }], checks: ['두 밑각이 같은지 확인했나요?', '세 각의 합이 180°인가요?'],
      hints: ['∠ACB = 180° − ∠ACD', '∠BAC = 180° − 2 × 밑각'], sol: [`∠ACB = 180 − ${ext} = ${base}°`, `∠BAC = 180 − 2 × ${base} = ${apex}°`],
      slips: [{ v: base, k: 'read', m: '밑각을 답했어요.' }, { v: 180 - base - ext > 0 ? 180 - base - ext : -1, k: 'concept', m: '외각을 삼각형 안의 각처럼 썼어요.' }], fig: figTri('?') };
  };

  G.g_area_sub = (r, d) => {
    const L = r.p([20, 24, 30, 36, 40]), W = r.p([12, 15, 16, 18]), p = d >= 3 ? r.p([1.5, 2.5]) : r.p([1, 2, 3]); const inner = (L - 2 * p) * (W - 2 * p), ans = r2(L * W - inner);
    return { text: `A rectangular garden measures ${L} m by ${W} m. A path ${p} m wide runs all around the inside edge of the garden.`, q: 'Find the area of the path.', ask: ['길의 넓이 (m²)', '안쪽 정원의 넓이 (m²)', '정원 전체 넓이 (m²)'], unit: 'm²', ans,
      steps: [{ t: '전체 넓이', a: L * W }, { t: '안쪽 직사각형 넓이', a: r2(inner) }, { t: '길의 넓이', a: ans }], checks: ['안쪽 직사각형의 가로는 양쪽에서 길 폭을 빼요 (− 2 × 폭).', '모서리를 두 번 세지 않았나요?'],
      hints: ['길 = 큰 직사각형 − 안쪽 직사각형', `안쪽 = (${L} − ${2 * p}) × (${W} − ${2 * p})`], sol: [`${L} × ${W} = ${L * W}`, `(${L - 2 * p}) × (${W - 2 * p}) = ${fmt(inner)}`, `${L * W} − ${fmt(inner)} = ${fmt(ans)} m²`],
      slips: [{ v: r2(2 * p * (L + W)), k: 'strat', m: '네 모서리를 두 번 셌어요.' }, { v: r2(L * W - (L - p) * (W - p)), k: 'concept', m: '폭을 한쪽에서만 뺐어요.' }, { v: r2(inner), k: 'read', m: '안쪽 정원의 넓이를 답했어요.' }], fig: figPath(L, W, p) };
  };

  /* ---------- Ratio, fractions, percent, speed ---------- */
  const NAMES = [['Ken', 'Lim'], ['Mei', 'Raj'], ['Ali', 'Ben'], ['Siti', 'Tom'], ['Jun', 'Ava']];
  G.r_one_changes = (r, d) => {
    let p, q, rr, s, tries = 0;
    do { q = r.i(2, 7); s = d <= 1 ? q : r.i(2, 7); p = r.i(1, 6); rr = r.i(1, 8); tries++; } while (tries < 200 && !(gcd(p, q) === 1 && gcd(rr, s) === 1 && (d <= 1 ? rr > p : q !== s) && Math.abs(rr * lcm(q, s) / s - p * lcm(q, s) / q) > 0));
    const L = lcm(q, s), a0 = p * L / q, a1 = rr * L / s, du = a1 - a0, u = r.i(2, 9), C = Math.abs(du) * u, [A, B] = r.p(NAMES), up = du > 0;
    const askEnd = d >= 3; const ans = askEnd ? a1 * u + L * u : a0 * u;
    const naiveU = Math.abs(rr - p) ? C / Math.abs(rr - p) : 0;
    return { text: `The ratio of ${A}'s stickers to ${B}'s stickers was ${p} : ${q}. After ${A} ${up ? 'bought' : 'gave away'} ${C} stickers, the ratio became ${rr} : ${s}. ${B}'s stickers did not change.`, q: askEnd ? 'How many stickers did they have altogether in the end?' : `How many stickers did ${A} have at first?`,
      ask: askEnd ? ['마지막에 두 사람 스티커의 합', `${A}의 처음 스티커 수`, `${B}의 스티커 수`] : [`${A}의 처음 스티커 수`, `${A}의 나중 스티커 수`, `${B}의 스티커 수`], unit: '', ans,
      steps: [{ t: `변하지 않은 ${B}의 단위를 같게: ${B} = ? 단위`, a: L }, { t: `${A}의 단위 변화 (몇 단위 차이)`, a: Math.abs(du) }, { t: '1 단위 = ?', a: u }, { t: '답', a: ans }],
      checks: [`변하지 않은 쪽(${B})의 단위를 먼저 같게 맞췄나요?`, askEnd ? '처음이 아니라 마지막 합을 구했나요?' : '처음 수를 답했나요? (나중 수 아님)'],
      hints: [`${B}는 변하지 않았어요. ${p} : ${q} 와 ${rr} : ${s} 에서 ${B}의 몫을 ${L}로 같게 만들어요.`, `${A}: ${a0} 단위 → ${a1} 단위. ${Math.abs(du)} 단위 = ${C}`],
      sol: [`${p} : ${q} = ${a0} : ${L},  ${rr} : ${s} = ${a1} : ${L}`, `${Math.abs(du)} 단위 = ${C} → 1 단위 = ${u}`, askEnd ? `합 = (${a1} + ${L}) × ${u} = ${ans}` : `${A} 처음 = ${a0} × ${u} = ${ans}`],
      slips: [{ v: askEnd ? -1 : a1 * u, k: 'read', m: '나중 스티커 수를 답했어요.' }, { v: naiveU && Number.isInteger(naiveU) ? p * naiveU : -1, k: 'strat', m: '변하지 않은 쪽의 단위를 맞추지 않고 비의 숫자를 그대로 썼어요.' }], fig: null };
  };

  G.r_const_total = (r, d) => {
    let p, q, rr, s, t = 0; const ok = () => gcd(p, q) === 1 && gcd(rr, s) === 1 && rr * q < p * s && (d <= 1 ? (p + q) === (rr + s) : (p + q) !== (rr + s));
    do { p = r.i(2, 9); q = r.i(1, 7); rr = r.i(1, 9); s = r.i(1, 9); t++; } while (t < 800 && !ok());
    if (!ok()) { p = 7; q = 3; rr = 3; s = 2; }
    const T = lcm(p + q, rr + s), a0 = p * T / (p + q), a1 = rr * T / (rr + s), du = a0 - a1, u = r.i(2, 6), [A, B] = r.p(NAMES), give = du * u;
    const ans = d >= 3 ? (q * T / (p + q)) * u : a0 * u;
    return { text: `${A} and ${B} had money in the ratio ${p} : ${q}. After ${A} gave $${give} to ${B}, the ratio became ${rr} : ${s}.`, q: d >= 3 ? `How much money did ${B} have at first?` : `How much money did ${A} have at first?`,
      ask: d >= 3 ? [`${B}의 처음 돈`, `${A}의 처음 돈`, '두 사람의 합'] : [`${A}의 처음 돈`, `${A}의 나중 돈`, '두 사람의 합'], unit: '$', ans,
      steps: [{ t: '합을 같은 단위로: 합 = ? 단위', a: T }, { t: `${A}가 준 단위 수`, a: du }, { t: '1 단위', a: u }, { t: '답', a: ans }], checks: ['주고받아도 합은 그대로예요. 합의 단위를 맞췄나요?', '처음 금액을 답했나요?'],
      hints: [`돈을 주고받아도 합은 변하지 않아요. ${p}+${q} 와 ${rr}+${s} 를 ${T}로 맞춰요.`, `${A}: ${a0} 단위 → ${a1} 단위`], sol: [`합 = ${T} 단위`, `${A}: ${a0} → ${a1}, ${du} 단위 = $${give}`, `1 단위 = ${u}, 답 = ${ans}`],
      slips: [{ v: a1 * u, k: 'read', m: '나중 금액을 답했어요.' }], fig: null };
  };

  G.f_fraction = (r, d) => {
    const [a, b] = r.p([[1, 3], [1, 4], [2, 5], [1, 5], [3, 8]]), [c, e] = r.p([[1, 4], [1, 3], [2, 3], [1, 2], [3, 5]]); const k = r.i(2, 6) * 10, M = b * e * k / gcd(b * e, k) > 2000 ? b * e * 4 : b * e * r.i(2, 8); const left = M * (b - a) / b * (e - c) / e;
    return { text: `Mrs Tan spent ${a}/${b} of her money on a bag and ${c}/${e} of the [[remainder]] on shoes. She had $${left} left.`, q: 'How much money did she have at first?', ask: ['처음 가진 돈', '남은 돈', '신발 값'], unit: '$', ans: M,
      steps: [{ t: '가방을 사고 남은 비율 (분수로 써도 돼요)', a: r2((b - a) / b) }, { t: '마지막에 남은 비율', a: r2((b - a) / b * (e - c) / e) }, { t: '처음 돈', a: M }], checks: [`${c}/${e} 은 "나머지"의 ${c}/${e} 이에요. 전체의 ${c}/${e} 로 계산하지 않았나요?`, '답을 넣어 거꾸로 계산하면 남은 돈이 맞나요?'],
      hints: ['막대를 그려서 가방 부분을 먼저 잘라내고, 남은 막대를 다시 나눠 보세요.', `남은 비율 = (1 − ${a}/${b}) × (1 − ${c}/${e})`], sol: (() => { const nu = (b - a) * (e - c), de = b * e, g = gcd(nu, de); return [`남은 비율 = ${b - a}/${b} × ${e - c}/${e} = ${nu / g}/${de / g}`, `${nu / g}/${de / g} 이 ${left}달러 이므로 1/${de / g} 은 ${left * g / nu}달러`, `처음 = ${left * g / nu} × ${de / g} = ${M}달러`]; })(),
      slips: [{ v: (1 - a / b - c / e) > 0 ? r2(left / (1 - a / b - c / e)) : -1, k: 'concept', m: `"나머지의 ${c}/${e}"을 "전체의 ${c}/${e}"로 계산했어요.` }], fig: null };
  };

  G.p_successive = (r, d) => {
    if (d <= 2) { const P = r.p([80, 120, 200, 250, 400]), x = r.p([10, 20, 25]), y = r.p([10, 20]); const ans = r2(P * (1 - x / 100) * (1 - y / 100)); return { text: `A jacket cost $${P}. It was sold at a [[discount]] of ${x}%, and then a further ${y}% discount was given on the new price.`, q: 'What was the final price?', ask: ['마지막 가격 ($)', '할인된 금액 ($)', '첫 할인 후 가격 ($)'], unit: '$', ans,
      steps: [{ t: '첫 할인 후 가격', a: r2(P * (1 - x / 100)) }, { t: '두 번째 할인 후 가격', a: ans }], checks: [`두 번째 ${y}%는 새 가격에서 빼요. ${x + y}%를 한 번에 빼지 않았나요?`, '가격이 처음보다 작나요?'],
      hints: ['연속 할인은 한 번씩 차례로 계산해요.', `${P} × ${(100 - x) / 100} × ${(100 - y) / 100}`], sol: [`${P} × ${100 - x}% = ${fmt(P * (1 - x / 100))}`, `× ${100 - y}% = ${fmt(ans)}`],
      slips: [{ v: r2(P * (1 - (x + y) / 100)), k: 'concept', m: `${x}% + ${y}%를 한꺼번에 뺐어요.` }, { v: r2(P - ans), k: 'read', m: '할인된 금액을 답했어요.' }], fig: null }; }
    const x = r.p([10, 20, 25, 50]), y = r.p([10, 20, 25]); const ans = r2(100 - (100 - x) * (100 - y) / 100); return { text: `A shop gives two successive [[discount]]s of ${x}% and ${y}%.`, q: 'What single percentage discount is this equal to?', ask: ['한 번의 할인율 (%)', '마지막 가격 비율 (%)', '두 할인율의 합'], unit: '%', ans,
      steps: [{ t: '처음 가격을 100으로: 두 할인 후', a: r2((100 - x) * (100 - y) / 100) }, { t: '할인율', a: ans }], checks: ['두 할인율을 그냥 더하지 않았나요?', '"할인율"을 답했나요, "남은 가격"을 답했나요?'],
      hints: ['처음 가격을 $100이라고 놓고 계산해 보세요.', `100 × ${100 - x}% × ${100 - y}%`], sol: [`100 → ${100 - x} → ${fmt((100 - x) * (100 - y) / 100)}`, `할인율 = ${fmt(ans)}%`],
      slips: [{ v: x + y, k: 'concept', m: '두 할인율을 그냥 더했어요.' }, { v: r2((100 - x) * (100 - y) / 100), k: 'read', m: '남은 가격 비율을 답했어요.' }], fig: null };
  };

  G.s_speed = (r, d) => {
    if (d <= 1) { const v = r.p([45, 60, 72, 80, 90]), t = r.p([1.5, 2, 2.5, 3]); return { text: `A car travelled at ${v} km/h for ${t} hours.`, q: 'How far did it travel?', ask: ['거리 (km)', '시간 (h)', '속력 (km/h)'], unit: 'km', ans: v * t, steps: [{ t: '거리 = 속력 × 시간', a: v * t }], checks: ['단위가 km 인가요?', '시간이 소수(2.5시간 = 2시간 30분)인 것을 맞게 썼나요?'], hints: ['거리 = 속력 × 시간', `${v} × ${t}`], sol: [`${v} × ${t} = ${fmt(v * t)} km`], slips: [], fig: null }; }
    if (d === 2) { const D = r.p([60, 120, 180, 240]), v1 = r.p([40, 60]), v2 = r.p([80, 120]); const T = D / v1 + D / v2, ans = r2(2 * D / T); return { text: `Mr Lee drove ${D} km from Town A to Town B at ${v1} km/h. He drove back along the same road at ${v2} km/h.`, q: 'What was his [[average speed]] for the whole journey?', ask: ['왕복 평균 속력 (km/h)', '걸린 시간 (h)', '두 속력의 평균'], unit: 'km/h', ans,
      steps: [{ t: '갈 때 시간', a: r2(D / v1) }, { t: '올 때 시간', a: r2(D / v2) }, { t: '평균 속력 = 전체 거리 ÷ 전체 시간', a: ans }], checks: ['두 속력을 더해서 2로 나누지 않았나요?', '전체 거리는 왕복 거리예요.'],
      hints: ['평균 속력 = 전체 거리 ÷ 전체 시간', `시간 = ${D}/${v1} + ${D}/${v2}`], sol: [`시간 = ${fmt(D / v1)} + ${fmt(D / v2)} = ${fmt(T)} h`, `${2 * D} ÷ ${fmt(T)} = ${fmt(ans)} km/h`],
      slips: [{ v: (v1 + v2) / 2, k: 'concept', m: '속력의 평균을 냈어요. 평균 속력은 전체 거리 ÷ 전체 시간이에요.' }], fig: null }; }
    if (d === 3) { const v1 = r.p([50, 60, 70]), v2 = r.p([40, 45, 80]), t = r.p([1.5, 2, 3]), D = (v1 + v2) * t; return { text: `Two cars start at the same time from towns ${D} km apart and drive towards each other. One travels at ${v1} km/h and the other at ${v2} km/h.`, q: 'After how many hours will they meet?', ask: ['만날 때까지 시간 (h)', '만나는 지점까지 거리 (km)', '두 속력의 합'], unit: 'h', ans: t,
      steps: [{ t: '1시간에 가까워지는 거리', a: v1 + v2 }, { t: '만나는 시간', a: t }], checks: ['마주 보고 오면 속력을 더해요.', '시간을 답했나요?'], hints: ['두 차가 1시간에 함께 줄이는 거리를 생각해요.', `${D} ÷ (${v1} + ${v2})`], sol: [`${D} ÷ ${v1 + v2} = ${t} h`], slips: [{ v: r2(D / Math.abs(v1 - v2)), k: 'concept', m: '속력을 빼서 계산했어요. 마주 보면 더해요.' }], fig: null }; }
    const v1 = r.p([40, 50, 60]), lead = r.p([1, 2]), v2 = v1 + r.p([20, 30, 40]), t = v1 * lead / (v2 - v1); return { text: `A van left a depot at ${v1} km/h. ${lead} hour${lead > 1 ? 's' : ''} later, a car left the same depot along the same road at ${v2} km/h.`, q: 'How many hours after it started did the car catch up with the van?', ask: ['자동차가 출발해서 따라잡을 때까지 시간 (h)', '밴이 달린 전체 시간 (h)', '따라잡은 거리 (km)'], unit: 'h', ans: r2(t),
      steps: [{ t: '자동차 출발 때 밴과의 거리', a: v1 * lead }, { t: '1시간에 좁혀지는 거리', a: v2 - v1 }, { t: '따라잡는 시간', a: r2(t) }], checks: ['같은 방향이면 속력의 차이로 좁혀져요.', '밴의 시간이 아니라 자동차의 시간을 답했나요?'], hints: ['자동차가 출발할 때 밴은 이미 앞에 있어요.', `${v1 * lead} ÷ (${v2} − ${v1})`], sol: [`앞선 거리 = ${v1 * lead}`, `${v1 * lead} ÷ ${v2 - v1} = ${fmt(t)} h`], slips: [{ v: r2(t + lead), k: 'read', m: '밴이 달린 시간을 답했어요.' }], fig: null };
  };

  /* ---------- Algebra & patterns ---------- */
  G.a_consecutive = (r, d) => {
    const n = d <= 2 ? 3 : r.p([4, 5]), even = r.p([true, false]), start = 2 * r.i(10, 60) + (even ? 0 : 1); const nums = Array.from({ length: n }, (_, i) => start + 2 * i), S = nums.reduce((a, b) => a + b, 0), wantLarge = r.p([true, false]); const ans = wantLarge ? nums[n - 1] : nums[0];
    const mid = S / n; return { text: `The sum of ${n} [[consecutive]] ${even ? 'even' : 'odd'} numbers is ${S}.`, q: `What is the ${wantLarge ? 'largest' : 'smallest'} number?`, ask: [wantLarge ? '가장 큰 수' : '가장 작은 수', '가운데 수 (평균)', wantLarge ? '가장 작은 수' : '가장 큰 수'], unit: '', ans,
      steps: [{ t: '평균 (가운데 값)', a: mid }, { t: '답', a: ans }], checks: [`답이 ${even ? '짝수' : '홀수'}인가요?`, `가운데 값이 아니라 ${wantLarge ? '가장 큰' : '가장 작은'} 수를 답했나요?`],
      hints: [`${n}개의 평균이 가운데 값이에요: ${S} ÷ ${n}`, `연속하는 ${even ? '짝수' : '홀수'}는 2씩 차이 나요.`], sol: [`평균 = ${S} ÷ ${n} = ${fmt(mid)}`, `수: ${nums.join(', ')}`, `답 = ${ans}`],
      slips: [{ v: mid, k: 'read', m: '가운데 값(평균)에서 멈췄어요.' }, { v: wantLarge ? nums[n - 1] - 1 : nums[0] + 1, k: 'cond', m: `${even ? '짝수' : '홀수'} 조건을 확인하지 않았어요 (1씩 더함).` }, { v: wantLarge ? mid + (n - 1) / 2 : mid - (n - 1) / 2, k: 'cond', m: '1씩 차이 나는 수로 계산했어요. 2씩 차이 나요.' }], fig: null };
  };

  G.a_expr = (r, d) => {
    const y = r.i(2, 9), a = r.i(3, 6), b = r.i(5, 12), c = r.i(1, a - 1); const forms = [
      [`(${a}y + ${b}) − ${c}y`, (a - c) * y + b], [`${a}(y + ${b}) − ${c}y`, a * (y + b) - c * y], [`(${a * 2}y + ${b * 2}) ÷ 2 + ${c}`, a * y + b + c], [`y² − ${c}y + ${b}`, y * y - c * y + b]];
    const [e, v] = d >= 3 ? r.p(forms.slice(1)) : forms[0]; return { text: `y = ${y}`, q: `Find the value of ${e}.`, ask: ['식의 값', 'y의 값', '계수'], unit: '', ans: v, steps: [{ t: '값', a: v }], checks: ['곱셈을 덧셈보다 먼저 했나요?', '괄호를 먼저 풀었나요?'], hints: ['y 자리에 숫자를 넣어요.', '곱셈·나눗셈 먼저, 덧셈·뺄셈은 나중에'], sol: [`${e.replace(/y/g, '(' + y + ')')} = ${v}`], slips: [], fig: null };
  };

  G.a_pattern = (r, d) => {
    const a = r.i(3, 8), b = r.i(2, 6), n = d <= 1 ? r.i(8, 15) : r.i(20, 60); const term = k => a + b * (k - 1);
    if (d >= 3) { const N = term(n); return { text: `Figure 1 uses ${term(1)} sticks, Figure 2 uses ${term(2)} sticks and Figure 3 uses ${term(3)} sticks. The pattern continues.`, q: `Which figure uses ${N} sticks?`, ask: ['그림의 번호', '막대 수', '늘어나는 수'], unit: '', ans: n, steps: [{ t: '한 번에 늘어나는 수', a: b }, { t: '그림 번호', a: n }], checks: ['그림 번호를 답했나요 (막대 수 아님)?', '답을 다시 넣어 막대 수가 맞는지 확인했나요?'], hints: [`막대 수 = ${a} + ${b} × (n − 1)`, `(${N} − ${a}) ÷ ${b} + 1`], sol: [`(${N} − ${a}) ÷ ${b} = ${n - 1}`, `n = ${n}`], slips: [{ v: n - 1, k: 'calc', m: '+1을 빼먹었어요. 그림 1부터 세요.' }], fig: null }; }
    return { text: `Figure 1 uses ${term(1)} sticks, Figure 2 uses ${term(2)} sticks and Figure 3 uses ${term(3)} sticks. The pattern continues.`, q: `How many sticks are used in Figure ${n}?`, ask: ['막대 수', '그림 번호', '늘어나는 수'], unit: '', ans: term(n), steps: [{ t: '한 번에 늘어나는 수', a: b }, { t: '답', a: term(n) }], checks: ['그림 1에서 시작해 (n − 1)번 늘어나요.', '규칙을 그림 4에서 확인했나요?'], hints: [`매번 ${b}개씩 늘어나요.`, `${a} + ${b} × (${n} − 1)`], sol: [`${a} + ${b} × ${n - 1} = ${term(n)}`], slips: [{ v: a + b * n, k: 'calc', m: 'n번 더했어요. 그림 1에서 (n − 1)번 늘어나요.' }, { v: b * n, k: 'strat', m: '첫 그림의 수를 고려하지 않았어요.' }], fig: null };
  };

  G.a_recur = (r, d) => {
    const n = d <= 2 ? r.i(5, 8) : r.i(9, 12), three = d >= 4; const f = [1, 1]; const g = [1, 1, 2]; for (let i = 2; i <= n; i++) f[i] = f[i - 1] + f[i - 2]; for (let i = 3; i <= n; i++) g[i] = g[i - 1] + g[i - 2] + g[i - 3]; const ans = three ? g[n] : f[n];
    return { text: `Amy climbs a staircase of ${n} steps. Each time, she climbs 1 or 2${three ? ' or 3' : ''} steps.`, q: 'In how many different ways can she reach the top?', ask: ['올라가는 방법의 수', '걸음 수', '계단 수'], unit: '', ans, steps: [{ t: `${n - 1}계단까지 방법 수`, a: three ? g[n - 1] : f[n - 1] }, { t: '답', a: ans }], checks: ['작은 계단 수(1, 2, 3)부터 표로 확인했나요?', '마지막 걸음이 1칸인 경우와 2칸인 경우를 더했나요?'], hints: ['마지막 걸음을 생각해요: n계단 = (n−1)계단 방법 + (n−2)계단 방법' + (three ? ' + (n−3)계단 방법' : ''), '1계단: 1, 2계단: 2, 3계단: ' + (three ? '4' : '3')], sol: [(three ? g : f).slice(1, n + 1).join(', ')], slips: [{ v: three ? g[n - 1] : f[n - 1], k: 'calc', m: '한 칸 덜 계산했어요.' }], fig: null };
  };

  /* ---------- Counting & logic ---------- */
  G.c_rect = (r, d) => {
    let m, n; if (d <= 1) { m = 1; n = r.i(4, 7); } else if (d === 2) { m = 2; n = r.i(3, 6); } else { m = r.i(3, 4); n = r.i(4, 6); }
    if (d >= 4) { const k = r.i(4, 6); let sq = 0; for (let i = 1; i <= k; i++) sq += i * i; return { text: `A ${k} by ${k} grid is made of unit squares.`, q: 'How many squares of all sizes are there?', ask: ['모든 크기의 정사각형 수', '1×1 정사각형 수', '모든 직사각형 수'], unit: '', ans: sq, steps: [{ t: '1×1 정사각형', a: k * k }, { t: '2×2 정사각형', a: (k - 1) * (k - 1) }, { t: '모두', a: sq }], checks: ['크기별로 나눠서 셌나요?', `${k}×${k} 크기도 1개 넣었나요?`], hints: ['크기별로 세요: 1×1, 2×2, …', `1×1은 ${k}², 2×2는 ${k - 1}², …`], sol: [Array.from({ length: k }, (_, i) => `${(k - i)}²`).join(' + ') + ` = ${sq}`], slips: [{ v: k * k, k: 'strat', m: '1×1 정사각형만 셌어요.' }, { v: C2(k + 1) * C2(k + 1), k: 'read', m: '직사각형 전체를 셌어요.' }], fig: figGrid(k, k) }; }
    const ans = C2(m + 1) * C2(n + 1); return { text: `The figure is a ${m} by ${n} grid of unit squares.`, q: 'How many rectangles (including squares) are there in the figure?', ask: ['모든 직사각형의 수 (정사각형 포함)', '작은 정사각형의 수', '선의 수'], unit: '', ans,
      steps: [{ t: '세로선 개수', a: n + 1 }, { t: '세로선 2개 고르는 방법', a: C2(n + 1) }, { t: '가로선 2개 고르는 방법', a: C2(m + 1) }, { t: '직사각형 수', a: ans }], checks: ['직사각형 = 세로선 2개 + 가로선 2개를 고르는 것', '작은 칸만 세지 않았나요?'],
      hints: ['직사각형 하나는 세로선 2개와 가로선 2개로 정해져요.', `세로선 ${n + 1}개 중 2개: ${C2(n + 1)}가지, 가로선 ${m + 1}개 중 2개: ${C2(m + 1)}가지`], sol: [`${C2(n + 1)} × ${C2(m + 1)} = ${ans}`],
      slips: [{ v: m * n, k: 'strat', m: '작은 칸만 셌어요.' }, { v: C2(n) * C2(m), k: 'calc', m: '칸 수에서 골랐어요. 선은 칸보다 1개 많아요.' }], fig: figGrid(m, n) };
  };

  const digitsUpTo = N => { let t = 0; for (let i = 1; i <= N; i++) t += String(i).length; return t; };
  G.c_digits = (r, d) => {
    if (d <= 2) { const N = d <= 1 ? r.i(30, 99) : r.i(120, 400); const ans = digitsUpTo(N); return { text: `The pages of a book are numbered from 1 to ${N}.`, q: 'How many digits are used altogether?', ask: ['사용한 숫자(digit)의 개수', '쪽수', '두 자리 쪽의 수'], unit: '', ans,
      steps: [{ t: '1~9: 숫자 개수', a: 9 }, { t: '10~99 (또는 N까지): 숫자 개수', a: (Math.min(N, 99) - 9) * 2 }, { t: '전체', a: ans }], checks: ['구간마다 쪽 수 = 끝 − 시작 + 1 이에요.', '두 자리 쪽은 숫자 2개, 세 자리 쪽은 3개'],
      hints: ['한 자리, 두 자리, 세 자리 쪽으로 나눠서 세요.', `10~${Math.min(N, 99)}: ${Math.min(N, 99) - 9}쪽`], sol: [`1~9: 9`, `10~${Math.min(N, 99)}: ${Math.min(N, 99) - 9} × 2 = ${(Math.min(N, 99) - 9) * 2}`, ...(N > 99 ? [`100~${N}: ${N - 99} × 3 = ${(N - 99) * 3}`] : []), `합 = ${ans}`],
      slips: [{ v: N > 99 ? 9 + 180 + (N - 100) * 3 : 9 + (N - 10) * 2, k: 'calc', m: '구간의 쪽 수를 1개 적게 셌어요 (끝 − 시작 + 1).' }], fig: null }; }
    if (d === 3) { const N = r.i(110, 600), D = digitsUpTo(N); return { text: `A total of ${D} digits were used to number the pages of a book, starting from page 1.`, q: 'How many pages does the book have?', ask: ['쪽수', '숫자 개수', '세 자리 쪽의 수'], unit: '', ans: N,
      steps: [{ t: '1~99까지 쓴 숫자', a: 189 }, { t: '세 자리 쪽에 쓴 숫자', a: D - 189 }, { t: '세 자리 쪽 수', a: N - 99 }, { t: '쪽수', a: N }], checks: ['1~99에 189개를 먼저 빼고 3으로 나눴나요?', '세 자리 쪽 수에 99를 더했나요?'], hints: ['1~9: 9개, 10~99: 180개 → 합 189개', `(${D} − 189) ÷ 3 = 세 자리 쪽 수`], sol: [`${D} − 189 = ${D - 189}`, `÷ 3 = ${N - 99}`, `99 + ${N - 99} = ${N}`], slips: [{ v: N - 99, k: 'read', m: '세 자리 쪽 수에서 멈췄어요. 99를 더해요.' }, { v: N - 1, k: 'calc', m: '1쪽 차이: 99 + (세 자리 쪽 수)' }], fig: null }; }
    const N = r.i(100, 199); let c = 0; for (let i = 1; i <= N; i++) for (const ch of String(i)) if (ch === '1') c++; return { text: `The numbers from 1 to ${N} are written down.`, q: 'How many times is the digit 1 written?', ask: ['숫자 1이 쓰인 횟수', '1이 들어 있는 수의 개수', '쓴 숫자의 개수'], unit: '', ans: c, steps: [{ t: '1~99에서 1의 개수', a: 20 }, { t: `100~${N} 백의 자리 1`, a: N - 99 }, { t: '전체', a: c }], checks: ['11처럼 1이 두 번 나오는 수를 두 번 셌나요?', '자리별(일·십·백)로 나눠 셌나요?'], hints: ['자리별로 세요: 일의 자리, 십의 자리, 백의 자리', '1~99에는 1이 20번 나와요.'], sol: [`1~99: 20`, `100~${N}: 백의 자리 ${N - 99}, 나머지 자리 ${c - 20 - (N - 99)}`, `합 = ${c}`], slips: [], fig: null };
  };

  G.c_clock = (r, d) => {
    if (d <= 2) { const h = r.i(1, 11), m = d <= 1 ? 5 * r.i(0, 11) : r.p([12, 18, 24, 36, 42, 48]); let a = Math.abs(30 * h - 5.5 * m); if (a > 180) a = 360 - a; return { text: `The time is ${h}:${String(m).padStart(2, '0')}.`, q: 'What is the smaller angle between the hour hand and the minute hand?', ask: ['두 바늘 사이의 작은 각 (°)', '분침이 12에서 돈 각 (°)', '시침이 12에서 돈 각 (°)'], unit: '°', ans: a,
      steps: [{ t: '분침 각 (12시 기준) = 6 × 분', a: 6 * m }, { t: '시침 각 = 30 × 시 + 0.5 × 분', a: 30 * h + 0.5 * m }, { t: '두 바늘 사이 작은 각', a: a }], checks: ['시침도 분마다 0.5°씩 움직여요. 넣었나요?', '180°보다 크면 360°에서 빼요.'],
      hints: ['분침은 1분에 6°, 시침은 1분에 0.5° 움직여요.', `분침 ${6 * m}°, 시침 ${30 * h + 0.5 * m}°`], sol: [`|${30 * h + 0.5 * m} − ${6 * m}| = ${Math.abs(30 * h - 5.5 * m)}°`, ...(Math.abs(30 * h - 5.5 * m) > 180 ? [`360 − ${Math.abs(30 * h - 5.5 * m)} = ${a}°`] : [])],
      slips: [{ v: (() => { let x = Math.abs(30 * h - 6 * m); return x > 180 ? 360 - x : x; })(), k: 'concept', m: '시침이 분에 따라 움직이는 것(0.5°/분)을 빼먹었어요.' }], fig: figClock(h, m) }; }
    if (d === 3) { const a = r.i(1, 8), span = r.p([3, 4, 6, 12]), b = a + span; let cnt = 0; for (let k = -2; k < 40; k++) for (const base of [90, 270]) { const t = (base + 360 * k) / 5.5; if (t >= a * 60 - 1e-9 && t <= b * 60 + 1e-9) cnt++; } return { text: `Consider the times from ${a}:00 to ${b > 12 ? b - 12 : b}:00${b > 12 ? ' (the next round)' : ''}, including both.`, q: 'How many times do the hands form a [[right angle]] in this period?', ask: ['직각이 되는 횟수', '두 바늘이 겹치는 횟수', '시간 수'], unit: '', ans: cnt,
      steps: [{ t: '두 바늘이 상대적으로 360° 도는 데 걸리는 분 (소수 1자리)', a: r2(720 / 11) }, { t: '직각 횟수', a: cnt }], checks: ['직각은 한 바퀴(상대) 동안 2번이에요 (90°, 270°).', '겹치는 횟수(1번)와 혼동하지 않았나요?'],
      hints: ['분침은 시침보다 1분에 5.5° 더 가요. 상대 각이 90° 또는 270°일 때 직각이에요.', '12시간 동안 직각은 22번, 겹침은 11번이에요. 3:00, 9:00은 정확히 직각이에요.'], sol: [`해당 구간에서 상대 각이 90°/270°가 되는 순간을 세면 ${cnt}번`],
      slips: [{ v: Math.round(cnt / 2), k: 'concept', m: '겹치는 횟수처럼 계산했어요. 직각은 한 바퀴에 2번이에요.' }, { v: 2 * span, k: 'strat', m: '한 시간에 2번씩으로 계산했어요. 12시간에 22번이에요.' }], fig: figClock(a, 0) }; }
    const hrs = r.p([12, 24]), what = r.p(['right', 'overlap', 'straight']); const per = what === 'right' ? 2 : 1, ans = 11 * per * hrs / 12; return { text: `A clock runs for ${hrs} hours, starting at 12:00 midnight and ending just before 12:00 ${hrs === 12 ? 'noon' : 'the next midnight'}.`, q: `How many times do the hands ${what === 'right' ? 'form a right angle' : what === 'overlap' ? 'overlap' : 'form a straight line (180°)'}?`, ask: ['횟수', '각의 크기', '시간'], unit: '', ans,
      steps: [{ t: '12시간 동안 상대 회전 수', a: 11 }, { t: '답', a: ans }], checks: ['12시간 동안 분침은 시침을 11번 따라잡아요 (12번 아님).', '직각은 한 바퀴에 2번이에요.'], hints: ['분침과 시침의 상대 회전은 12시간에 11바퀴예요.', what === 'right' ? '한 바퀴에 직각 2번' : '한 바퀴에 1번'], sol: [`11 × ${per} × ${hrs / 12} = ${ans}`], slips: [{ v: 12 * per * hrs / 12, k: 'concept', m: '상대 회전을 12번으로 셌어요. 11번이에요.' }, { v: what === 'right' ? 11 * hrs / 12 : -1, k: 'concept', m: '겹치는 횟수와 혼동했어요.' }], fig: null };
  };

  G.c_incl = (r, d) => {
    const N = r.p([100, 120, 150, 200, 300]); const [a, b] = r.p([[2, 3], [3, 5], [4, 6], [3, 7], [4, 5], [6, 8]]); const f = x => Math.floor(N / x); const both = f(lcm(a, b));
    if (d >= 3) { const ans = N - (f(a) + f(b) - both); return { text: `Consider the whole numbers from 1 to ${N}.`, q: `How many are divisible by neither ${a} nor ${b}?`, ask: [`${a}로도 ${b}로도 나누어떨어지지 않는 수`, `${a} 또는 ${b}로 나누어떨어지는 수`, `둘 다로 나누어떨어지는 수`], unit: '', ans, steps: [{ t: `${a}의 배수`, a: f(a) }, { t: `${b}의 배수`, a: f(b) }, { t: `둘 다 (${lcm(a, b)}의 배수)`, a: both }, { t: '답', a: ans }], checks: [`겹치는 수는 ${a}×${b}가 아니라 최소공배수 ${lcm(a, b)}의 배수예요.`, '"neither"는 전체에서 빼요.'], hints: ['전체 − (A 또는 B)', `A 또는 B = ${f(a)} + ${f(b)} − ${both}`], sol: [`${f(a)} + ${f(b)} − ${both} = ${f(a) + f(b) - both}`, `${N} − ${f(a) + f(b) - both} = ${ans}`], slips: [{ v: f(a) + f(b) - both, k: 'read', m: '나누어떨어지는 수를 답했어요. "neither"예요.' }, { v: N - f(a) - f(b), k: 'concept', m: '겹치는 수를 두 번 뺐어요.' }], fig: null }; }
    const ans = f(a) + f(b) - both; return { text: `Consider the whole numbers from 1 to ${N}.`, q: `How many are divisible by ${a} or ${b}?`, ask: [`${a} 또는 ${b}로 나누어떨어지는 수`, `둘 다로 나누어떨어지는 수`, `둘 다 아닌 수`], unit: '', ans, steps: [{ t: `${a}의 배수`, a: f(a) }, { t: `${b}의 배수`, a: f(b) }, { t: '겹치는 수', a: both }, { t: '답', a: ans }], checks: ['겹치는 수를 한 번 뺐나요?', `겹치는 수는 ${lcm(a, b)}의 배수예요.`], hints: ['A의 개수 + B의 개수 − 겹치는 개수', `겹치는 수 = ${lcm(a, b)}의 배수`], sol: [`${f(a)} + ${f(b)} − ${both} = ${ans}`], slips: [{ v: f(a) + f(b), k: 'concept', m: '겹치는 수를 빼지 않았어요.' }, { v: f(a) + f(b) - f(a * b), k: 'calc', m: `겹치는 수를 ${a * b}의 배수로 셌어요. 최소공배수는 ${lcm(a, b)}예요.` }].filter(s => s.v !== ans), fig: null };
  };

  G.c_digit_sum = (r, d) => {
    const three = d >= 2, S = three ? r.i(5, 12) : r.i(5, 12); let c = 0; const lo = three ? 100 : 10, hi = three ? 999 : 99; for (let i = lo; i <= hi; i++) if (String(i).split('').reduce((a, b) => a + +b, 0) === S) c++;
    return { text: '', q: `How many ${three ? '3' : '2'}-digit numbers have a [[digit sum]] of ${S}?`, ask: ['조건을 만족하는 수의 개수', '자릿수의 합', '가장 큰 수'], unit: '', ans: c, steps: [{ t: '답', a: c }], checks: ['맨 앞자리는 0이 될 수 없어요.', '각 자리는 0~9까지만 돼요.'], hints: ['맨 앞자리를 1, 2, 3 … 으로 정하고 나머지 자리를 세요.', three ? '앞자리를 정하면 남은 두 자리의 합이 정해져요. 두 자리 합 k의 경우 수는 k ≤ 9일 때 k + 1개' : '십의 자리를 1부터 차례로'], sol: [`맨 앞자리별로 세서 합하면 ${c}`], slips: [], fig: null };
  };

  G.h_chicken = (r, d) => {
    if (d >= 3) { const n = 20, cor = r.i(12, 19), w = n - cor, pts = r.p([[5, 2], [4, 1], [3, 1]]), S = cor * pts[0] - w * pts[1]; return { text: `In a quiz of ${n} questions, ${pts[0]} marks are given for each correct answer and ${pts[1]} mark${pts[1] > 1 ? 's are' : ' is'} taken away for each wrong answer. Ravi answered all the questions and scored ${S} marks.`, q: 'How many questions did he answer correctly?', ask: ['맞힌 문제 수', '틀린 문제 수', '점수'], unit: '', ans: cor, steps: [{ t: '모두 맞혔다면 점수', a: n * pts[0] }, { t: '하나 틀릴 때 줄어드는 점수', a: pts[0] + pts[1] }, { t: '틀린 수', a: w }, { t: '맞힌 수', a: cor }], checks: ['틀린 수가 아니라 맞힌 수를 답했나요?', '답을 넣어 점수를 다시 계산했나요?'], hints: ['모두 맞혔다고 가정해 보세요 (가정법).', `하나 틀리면 ${pts[0]} + ${pts[1]} = ${pts[0] + pts[1]}점 줄어요.`], sol: [`가정: ${n * pts[0]}점`, `차이 ${n * pts[0] - S} ÷ ${pts[0] + pts[1]} = ${w} (틀림)`, `맞힘 = ${cor}`], slips: [{ v: w, k: 'read', m: '틀린 문제 수를 답했어요.' }], fig: null }; }
    const sp = d >= 2 ? [['spiders', 8], ['beetles', 6]] : [['chickens', 2], ['rabbits', 4]]; const x = r.i(8, 30), y = r.i(5, 25), H = x + y, L = x * sp[0][1] + y * sp[1][1], askFirst = r.p([true, false]); const ans = askFirst ? x : y;
    return { text: `A farm has ${sp[0][0]} and ${sp[1][0]}. There are ${H} ${d >= 2 ? 'animals' : 'heads'} and ${L} legs altogether.`, q: `How many ${askFirst ? sp[0][0] : sp[1][0]} are there?`, ask: [askFirst ? sp[0][0] + ' 수' : sp[1][0] + ' 수', askFirst ? sp[1][0] + ' 수' : sp[0][0] + ' 수', '다리 수'], unit: '', ans,
      steps: [{ t: `모두 ${sp[0][0]}라면 다리 수`, a: H * sp[0][1] }, { t: '남는 다리 수', a: L - H * sp[0][1] }, { t: `${sp[1][0]} 수`, a: y }, { t: '답', a: ans }], checks: [`묻는 것이 ${askFirst ? sp[0][0] : sp[1][0]}인가요?`, '두 수의 합과 다리 수를 다시 확인했나요?'],
      hints: [`모두 ${sp[0][0]}라고 가정해 보세요.`, `한 마리를 바꾸면 다리가 ${sp[1][1] - sp[0][1]}개 늘어요.`], sol: [`가정: ${H} × ${sp[0][1]} = ${H * sp[0][1]}`, `(${L} − ${H * sp[0][1]}) ÷ ${sp[1][1] - sp[0][1]} = ${y} (${sp[1][0]})`, `${sp[0][0]} = ${x}`],
      slips: [{ v: askFirst ? y : x, k: 'read', m: '다른 동물의 수를 답했어요. 묻는 것을 다시 확인해요.' }], fig: null };
  };

  G.h_product = (r, d) => {
    const A = r.i(2, 9), B = r.i(2, 9), C = r.i(2, 9); const ab = A * B, bc = B * C, ac = A * C, P = A * B * C, want = d >= 3 ? 'B' : 'ABC';
    return { text: `A, B and C are whole numbers. A × B = ${ab}, B × C = ${bc} and A × C = ${ac}.`, q: want === 'B' ? 'Find B.' : 'Find A × B × C.', ask: [want === 'B' ? 'B의 값' : 'A × B × C', 'A의 값', 'A × B'], unit: '', ans: want === 'B' ? B : P,
      steps: [{ t: '(A×B)×(B×C)×(A×C)', a: ab * bc * ac }, { t: 'A×B×C', a: P }, ...(want === 'B' ? [{ t: 'B = ABC ÷ AC', a: B }] : [])], checks: ['세 곱을 모두 곱하면 (ABC)² 이에요.', '정수인지 확인했나요?'],
      hints: ['세 곱을 모두 곱하면 A, B, C가 각각 두 번씩 곱해져요.', `(A×B×C)² = ${ab} × ${bc} × ${ac}`], sol: [`(ABC)² = ${ab * bc * ac}`, `ABC = ${P}`, ...(want === 'B' ? [`B = ${P} ÷ ${ac} = ${B}`] : [])], slips: [{ v: ab * bc * ac, k: 'strat', m: '제곱근을 구하지 않았어요.' }], fig: null };
  };

  /* ---------- Number ---------- */
  const cyc = b => { const c = []; let v = b % 10; while (!c.includes(v)) { c.push(v); v = v * b % 10; } return c; };
  G.n_units = (r, d) => {
    const b = r.p([2, 3, 7, 8]), c = cyc(b), n = d <= 1 ? r.i(5, 12) : r.i(25, 2026); const u = c[(n - 1) % c.length];
    if (d >= 3) { const b2 = r.p([3, 7, 9]), m = r.i(20, 999), c2 = cyc(b2), u2 = c2[(m - 1) % c2.length], ans = (u + u2) % 10; return { text: '', q: `What is the units digit of ${b}<sup>${n}</sup> + ${b2}<sup>${m}</sup>?`, ask: ['합의 일의 자리 숫자', `${b}^${n}의 일의 자리`, '두 수의 합'], unit: '', ans, steps: [{ t: `${b}^${n}의 일의 자리`, a: u }, { t: `${b2}^${m}의 일의 자리`, a: u2 }, { t: '답', a: ans }], checks: ['주기를 직접 몇 개 써서 확인했나요?', '나머지가 0이면 주기의 마지막 숫자예요.'], hints: [`${b}의 거듭제곱 일의 자리: ${c.join(', ')} 반복`, `${b2}의 거듭제곱 일의 자리: ${c2.join(', ')} 반복`], sol: [`${n} ÷ ${c.length} 나머지 ${n % c.length || c.length} → ${u}`, `${m} ÷ ${c2.length} 나머지 ${m % c2.length || c2.length} → ${u2}`, `(${u} + ${u2})의 일의 자리 = ${ans}`], slips: [], fig: null }; }
    return { text: '', q: `What is the units digit of ${b}<sup>${n}</sup>?`, ask: ['일의 자리 숫자', '주기의 길이', '거듭제곱의 값'], unit: '', ans: u, steps: [{ t: `${b}¹, ${b}², ${b}³, ${b}⁴의 일의 자리 주기 길이`, a: c.length }, { t: `${n} ÷ ${c.length}의 나머지 (0이면 ${c.length})`, a: n % c.length || c.length }, { t: '답', a: u }], checks: [`${b}³ 같은 작은 거듭제곱을 직접 계산해 확인했나요?`, '나머지가 0이면 주기의 마지막 숫자예요.'],
      hints: [`${b}¹부터 일의 자리만 차례로 써 보세요.`, `주기: ${c.join(', ')}`], sol: [`주기 ${c.join(', ')} (길이 ${c.length})`, `${n} ÷ ${c.length} 나머지 ${n % c.length || c.length} → ${u}`], slips: [{ v: c[n % c.length], k: 'calc', m: '주기 위치를 하나 밀려서 골랐어요.' }].filter(s => s.v !== u), fig: null };
  };

  G.n_lcm = (r, d) => {
    const sets = [[2, 3, 4], [3, 4, 5], [2, 3, 4, 5, 6], [4, 6, 9], [3, 5, 6], [4, 5, 6]]; const ds = r.p(sets), L = ds.reduce(lcm), P = ds.reduce((a, b) => a * b, 1);
    if (d <= 1) { const ans = L + 1; return { text: '', q: `What is the smallest number greater than 1 that leaves a [[remainder]] of 1 when divided by each of ${ds.join(', ')}?`, ask: ['가장 작은 수', '최소공배수', '나머지'], unit: '', ans, steps: [{ t: `${ds.join(', ')}의 최소공배수`, a: L }, { t: '답', a: ans }], checks: ['곱이 아니라 최소공배수를 썼나요?', '"가장 작은" 조건을 확인했나요?'], hints: ['(답 − 1)은 모든 수로 나누어떨어져요.', `${ds.join(', ')}의 최소공배수를 구해요.`], sol: [`LCM = ${L}`, `${L} + 1 = ${ans}`], slips: [{ v: P + 1, k: 'strat', m: '최소공배수 대신 곱을 썼어요. 조건은 맞지만 가장 작지 않아요.' }, { v: L, k: 'read', m: '나머지 1을 더하지 않았어요.' }].filter(s => s.v !== ans), fig: null }; }
    if (d === 2) { const ds2 = r.p([[3, 4, 5], [4, 5, 6], [2, 3, 4], [5, 6, 8]]), L2 = ds2.reduce(lcm), ans = L2 - 1; return { text: '', q: `A number leaves a remainder of ${ds2[0] - 1} when divided by ${ds2[0]}, ${ds2[1] - 1} when divided by ${ds2[1]}, and ${ds2[2] - 1} when divided by ${ds2[2]}. What is the smallest such number?`, ask: ['가장 작은 수', '최소공배수', '나머지들의 합'], unit: '', ans, steps: [{ t: '최소공배수', a: L2 }, { t: '답', a: ans }], checks: ['각 나머지가 나누는 수보다 1 작아요. (답 + 1)이 공배수예요.', '최소공배수를 썼나요?'], hints: ['나머지가 모두 (나누는 수 − 1)이에요. 1을 더하면?', '(답 + 1) = 최소공배수'], sol: [`LCM = ${L2}`, `${L2} − 1 = ${ans}`], slips: [{ v: L2 + 1, k: 'concept', m: '1을 더했어요. (답 + 1)이 공배수이니 1을 빼야 해요.' }, { v: ds2.reduce((a, b) => a * b, 1) - 1, k: 'strat', m: '최소공배수 대신 곱을 썼어요.' }].filter(s => s.v !== ans), fig: null }; }
    const rem = r.i(1, Math.min(...ds) - 1), lo = d >= 4 ? r.p([500, 700]) : 100; let k = Math.ceil((lo - rem) / L); const ans = k * L + rem; return { text: '', q: `What is the smallest number ${d >= 4 ? 'greater than ' + lo : 'with 3 digits'} that leaves a [[remainder]] of ${rem} when divided by each of ${ds.join(', ')}?`, ask: ['조건에 맞는 가장 작은 수', '최소공배수', '나머지'], unit: '', ans, steps: [{ t: '최소공배수', a: L }, { t: `몇 배 해야 ${lo} 이상?`, a: k }, { t: '답', a: ans }], checks: ['최소공배수의 배수 + 나머지 꼴인가요?', '범위 조건(자릿수, 이상)을 만족하나요?'], hints: [`(답 − ${rem})은 ${L}의 배수예요.`, `${L}의 배수 중 ${lo - rem} 이상인 가장 작은 것`], sol: [`LCM = ${L}`, `${L} × ${k} + ${rem} = ${ans}`], slips: [{ v: (k + 1) * L + rem, k: 'cond', m: '가장 작은 수가 아니에요.' }, { v: k * L, k: 'read', m: '나머지를 더하지 않았어요.' }], fig: null };
  };

  G.n_factors = (r, d) => {
    if (d <= 2) { const h = r.p([6, 8, 9, 12, 15]), a = h * r.i(3, 9), b = h * r.i(3, 9); if (gcd(a, b) !== h) return G.n_factors(r, d); const ans = (a + b) / h; return { text: `Two ribbons are ${a} cm and ${b} cm long. They are cut into pieces of equal length, as long as possible, with nothing left over.`, q: 'How many pieces are there altogether?', ask: ['조각의 총 개수', '조각 하나의 길이', '두 리본의 길이 합'], unit: '', ans, steps: [{ t: '조각 길이 = 최대공약수 (HCF)', a: h }, { t: '조각 수', a: ans }], checks: ['"가능한 길게"이므로 최대공약수예요.', '조각 수를 답했나요 (길이 아님)?'], hints: ['같은 길이로 남김없이 자르려면 길이가 두 수의 공약수여야 해요.', `${a}와 ${b}의 [[HCF]]`], sol: [`HCF = ${h}`, `${a}/${h} + ${b}/${h} = ${ans}`], slips: [{ v: h, k: 'read', m: '조각의 길이를 답했어요.' }], fig: null }; }
    const N = r.p([36, 48, 60, 72, 84, 90, 96, 100, 120]); let c = 0; for (let i = 1; i <= N; i++) if (N % i === 0) c++; return { text: '', q: `How many [[factor]]s does ${N} have?`, ask: ['약수의 개수', '약수의 합', '소인수의 개수'], unit: '', ans: c, steps: [{ t: '답', a: c }], checks: ['1과 자기 자신도 셌나요?', '짝을 지어 (a × b = N) 셌나요?'], hints: ['곱해서 N이 되는 짝을 찾아요.', '소인수분해 후 (지수 + 1)을 곱해요.'], sol: [`약수 개수 = ${c}`], slips: [{ v: c - 2, k: 'cond', m: '1과 자기 자신을 빼먹었어요.' }], fig: null };
  };

  G.n_trailing = (r, d) => {
    const N = d <= 1 ? r.i(10, 30) : d === 2 ? r.i(40, 100) : r.i(126, 500); let z = 0; for (let p = 5; p <= N; p *= 5) z += Math.floor(N / p);
    return { text: '', q: `How many zeros are at the end of 1 × 2 × 3 × … × ${N}?`, ask: ['끝에 오는 0의 개수', '5의 배수의 개수', '곱의 값'], unit: '', ans: z, steps: [{ t: `5의 배수 개수`, a: Math.floor(N / 5) }, { t: '25의 배수 개수', a: Math.floor(N / 25) }, { t: '답', a: z }], checks: ['25, 125처럼 5가 여러 번 들어간 수를 더 셌나요?', '2는 충분히 많아서 5만 세면 돼요.'], hints: ['끝의 0은 2 × 5 짝의 수예요. 5의 개수를 세요.', `${N} ÷ 5, ${N} ÷ 25, ${N} ÷ 125 …`], sol: [`${Math.floor(N / 5)} + ${Math.floor(N / 25)}${N >= 125 ? ' + ' + Math.floor(N / 125) : ''} = ${z}`], slips: [{ v: Math.floor(N / 5), k: 'concept', m: '25의 배수에 5가 두 번 들어간 것을 빼먹었어요.' }].filter(s => s.v !== z), fig: null };
  };

  G.d_average = (r, d) => {
    if (d <= 2) { const n = r.i(4, 6), X = r.i(20, 60), Y = X + r.p([-4, -3, -2, 2, 3]), removed = n * X - (n - 1) * Y; return { text: `The [[average]] of ${n} numbers is ${X}. When one number is removed, the average of the remaining numbers is ${Y}.`, q: 'What number was removed?', ask: ['뺀 수', '남은 수들의 합', '처음 합'], unit: '', ans: removed, steps: [{ t: '처음 합', a: n * X }, { t: '남은 합', a: (n - 1) * Y }, { t: '뺀 수', a: removed }], checks: ['평균끼리 빼지 않고 합으로 바꿨나요?', '남은 수는 n − 1개예요.'], hints: ['평균 × 개수 = 합', `${n} × ${X} − ${n - 1} × ${Y}`], sol: [`${n * X} − ${(n - 1) * Y} = ${removed}`], slips: [{ v: X - Y, k: 'concept', m: '평균끼리 뺐어요. 합으로 바꿔야 해요.' }], fig: null }; }
    const k = r.i(3, 5), A1 = r.i(70, 84), T = A1 + r.p([2, 3, 4]), need = (k + 1) * T - k * A1; return { text: `Priya's [[average]] score for her first ${k} tests was ${A1}.`, q: `What must she score in the next test so that her average for ${k + 1} tests is ${T}?`, ask: ['다음 시험 점수', '새 평균', '전체 합'], unit: '', ans: need, steps: [{ t: `${k}번 합`, a: k * A1 }, { t: `${k + 1}번 목표 합`, a: (k + 1) * T }, { t: '필요한 점수', a: need }], checks: ['목표 합에서 지금 합을 뺐나요?', '점수가 100 이하인가요?'], hints: ['평균 × 개수 = 합', `${k + 1} × ${T} − ${k} × ${A1}`], sol: [`${(k + 1) * T} − ${k * A1} = ${need}`], slips: [{ v: T + (T - A1), k: 'concept', m: '평균 차이만 더했어요.' }], fig: null };
  };

  /* ---------- Word problem -> equation templates ---------- */
  const W = {};
  W.transfer = r => { const k = r.p([2, 3, 4]), g = r.i(6, 30), x = g * 2 / (k - 1); if (!Number.isInteger(x)) return W.transfer(r); const [A, B] = r.p(NAMES); return { text: `${A} had ${k} times as many stickers as ${B}. After ${A} gave ${g} stickers to ${B}, they had the same number of stickers.`, q: `How many stickers did ${A} have at first?`, unk: [`${B}의 처음 스티커 수`, `${A}가 준 스티커 수`, `${A}의 나중 스티커 수`], eq: [`${k}x − ${g} = x + ${g}`, `${k}x + ${g} = x − ${g}`, `${k}x − ${g} = x`, `${k}x = x + ${g}`], x: x, ans: k * x, ansLabel: `${A}의 처음 스티커 수`, bars: [[A, k], [B, 1]], check: `${A}: ${k * x} − ${g} = ${k * x - g},  ${B}: ${x} + ${g} = ${x + g}` }; };
  W.sumdiff = r => { const big = r.i(30, 90), small = r.i(10, big - 5), S = big + small, D = big - small; return { text: `The sum of two numbers is ${S}. Their difference is ${D}.`, q: 'What is the larger number?', unk: ['작은 수', '큰 수와 작은 수의 차', '두 수의 합'], eq: [`x + (x + ${D}) = ${S}`, `x + ${D} = ${S}`, `2x = ${S} + ${D} + x`, `x − (x + ${D}) = ${S}`], x: small, ans: big, ansLabel: '큰 수', bars: [['small', 1], ['big', 1]], check: `${big} + ${small} = ${S},  ${big} − ${small} = ${D}` }; };
  W.age = r => { const s = r.i(6, 12), k = r.p([3, 4]), f = k * s, n = r.i(4, 12); return { text: `Mr Goh is ${k} times as old as his son now. The sum of their ages in ${n} years' time will be ${f + s + 2 * n}.`, q: 'How old is Mr Goh now?', unk: ['아들의 지금 나이', `${n}년 뒤 아들의 나이`, '두 사람 나이의 합'], eq: [`(${k}x + ${n}) + (x + ${n}) = ${f + s + 2 * n}`, `${k}x + x + ${n} = ${f + s + 2 * n}`, `${k}x + x = ${f + s + 2 * n}`, `${k}(x + ${n}) = ${f + s + 2 * n}`], x: s, ans: f, ansLabel: '아버지의 지금 나이', bars: [['Goh', k], ['son', 1]], check: `${n}년 뒤: ${f + n} + ${s + n} = ${f + s + 2 * n}` }; };
  W.excess = r => { const c = r.i(8, 20), a = r.i(3, 6), left = r.i(2, 9), short = r.i(2, 9); const total = a * c + left; const b = a + 1; if (b * c - total <= 0) return W.excess(r); const sh = b * c - total; return { text: `A teacher shares sweets among her pupils. If each pupil gets ${a} sweets, ${left} sweets are left over. If each pupil gets ${b} sweets, ${sh} more sweets are needed.`, q: 'How many sweets does the teacher have?', unk: ['학생 수', '사탕 수', '부족한 사탕 수'], eq: [`${a}x + ${left} = ${b}x − ${sh}`, `${a}x − ${left} = ${b}x + ${sh}`, `${a}x + ${b}x = ${left} + ${sh}`, `${a}x + ${left} = ${b}x + ${sh}`], x: c, ans: total, ansLabel: '사탕 수', bars: null, check: `${a} × ${c} + ${left} = ${total},  ${b} × ${c} − ${sh} = ${total}` }; };
  W.consec = r => { const ev = r.p([true, false]), s = 2 * r.i(15, 60) + (ev ? 0 : 1), S = 3 * s + 6; return { text: `The sum of three [[consecutive]] ${ev ? 'even' : 'odd'} numbers is ${S}.`, q: 'What is the largest of the three numbers?', unk: ['가장 작은 수', '가운데 수', '가장 큰 수'], eq: [`x + (x + 2) + (x + 4) = ${S}`, `x + (x + 1) + (x + 2) = ${S}`, `3x = ${S} + 6`, `x + 2x + 4x = ${S}`], x: s, ans: s + 4, ansLabel: '가장 큰 수', bars: null, check: `${s} + ${s + 2} + ${s + 4} = ${S}` }; };
  W.chicken = r => { const x = r.i(8, 25), y = r.i(5, 20), H = x + y, L = 2 * x + 4 * y; return { text: `There are ${H} chickens and rabbits on a farm. They have ${L} legs altogether.`, q: 'How many rabbits are there?', unk: ['닭의 수', '다리 수', '머리 수'], eq: [`2x + 4(${H} − x) = ${L}`, `2x + 4x = ${L}`, `x + 4(${H} − x) = ${L}`, `2x + 4(${H} + x) = ${L}`], x: x, ans: y, ansLabel: '토끼의 수', bars: null, check: `${x} + ${y} = ${H},  2 × ${x} + 4 × ${y} = ${L}` }; };
  W.fraction = r => { const M = 12 * r.i(4, 15), left = M / 2; return { text: `Sam spent 1/3 of his money on a book and 1/4 of the [[remainder]] on a pen. He had $${left} left.`, q: 'How much money did he have at first?', unk: ['처음 가진 돈', '책 값', '펜 값'], eq: [`x − x/3 − (1/4)(2x/3) = ${left}`, `x − x/3 − x/4 = ${left}`, `x/3 + x/4 = ${left}`, `(2x/3) × 1/4 = ${left}`], x: M, ans: M, ansLabel: '처음 가진 돈', bars: null, check: `${M} − ${M / 3} = ${2 * M / 3},  − ${M / 6} = ${left}` }; };

  root.GEN = { G, W, rng, R, lcm, gcd, r2, fmt };
  if (typeof module !== 'undefined') module.exports = root.GEN;
})(typeof window !== 'undefined' ? window : globalThis);
