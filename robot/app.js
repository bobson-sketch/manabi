// ---------- ロボット めいろ ----------
// 決まった面。世界ごとの配列。「世界-番号」が記録のキーなので、順番を変えない
const ST = /*STAGES*/[];
const KEY = 'robot-rec-v1', N = 24;
const WD = [null,
  { t: '矢印[やじるし]の のはら', s: 'ならべて すすむ', f: ['#dff0bf', '#cfe6a8'], w: '#4f9a58', tip: '矢印[やじるし]の カードを ならべて、ロボットを はたまで つれて いこう。' },
  { t: '右左[みぎひだり]の はまべ', s: 'むきを かえる', f: ['#faeac2', '#f2dca8'], w: '#c07a3e', tip: 'ロボットは、むいて いる ほうへ すすむよ。「右[みぎ]」と「左[ひだり]」は、その場[ば]で むきを かえるだけ。' },
  { t: '星[ほし]ひろいの 夜[よる]', s: 'ぜんぶ あつめる', f: ['#d8dcfa', '#c8cef4'], w: '#4b4fa6', tip: '星[ほし]を ぜんぶ とってから、はたの ところへ いこう。' },
  { t: 'くりかえしの お菓子[かし]', s: 'おなじ ことを まとめる', f: ['#ffe9ef', '#fcd9e3'], w: '#d9628c', tip: '「くりかえし」に カードを 入[い]れると、なんども やって くれるよ。数[かず]を おすと、回数[かいすう]が かわるよ。' },
  { t: 'わざの 雪山[ゆきやま]', s: 'うごきに 名前[なまえ]を つける', f: ['#eef7ff', '#dcecf9'], w: '#5f9ccc', tip: '「わざ」の 中[なか]に うごきを 入[い]れて おくと、1枚[まい]の カードで よび出[だ]せるよ。' },
  { t: 'もしもの 工場[こうじょう]', s: 'ばしょで うごきを かえる', f: ['#ececf0', '#dfe0e7'], w: '#667085', tip: 'ならべた カードを、ゴールまで ずっと くりかえすよ。「もし」の カードは、その ゆかの ときだけ まがるよ。' }];
const BOT = [['ピコ', '#3f8cff', 0], ['トマト', '#e5483f', 8, 'leaf'], ['ニャンボ', '#f29a2e', 20, 'cat'], ['ウサロボ', '#f08ab0', 36, 'bunny'], ['プロペラ', '#2fae8c', 56, 'prop'], ['カブトン', '#7a4a2a', 80, 'horn'], ['ハカセ', '#8a8fa3', 108, 'glass'], ['おひめ', '#d45fc0', 140, 'crown'], ['ドラゴ', '#3f9a4a', 180, 'spike'], ['ロケット', '#f4f4f8', 225, 'fire'], ['ゴールド', '#f2b91f', 280, 'gem'], ['レインボー', 'rain', 340, 'star']];

// ---------- 絵 ----------
const P0 = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`, C0 = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const ACC = { '': '', leaf: P0('M50 62L38 50L50 54L50 44L54 54L64 50Z', '#3f9a4a'), cat: P0('M24 30L22 8L42 22ZM76 30L78 8L58 22Z', '#c9761a'), bunny: `<ellipse cx="34" cy="70" rx="7" ry="20" fill="#fff" transform="rotate(14 34 70)"/><ellipse cx="66" cy="70" rx="7" ry="20" fill="#fff" transform="rotate(-14 66 70)"/><ellipse cx="34" cy="71" rx="3" ry="13" fill="#f7b5cc" transform="rotate(14 34 71)"/><ellipse cx="66" cy="71" rx="3" ry="13" fill="#f7b5cc" transform="rotate(-14 66 71)"/>`, prop: `<ellipse cx="32" cy="64" rx="17" ry="6" fill="#ffd23c"/><ellipse cx="68" cy="64" rx="17" ry="6" fill="#ff7a5c"/>` + C0(50, 64, 6, '#fff'), horn: P0('M46 26L48 6L40 0L50 2L60 0L52 6L54 26Z', '#4a2a14'), glass: `<circle cx="39" cy="35" r="11" fill="none" stroke="#2b2b33" stroke-width="3.4"/><circle cx="61" cy="35" r="11" fill="none" stroke="#2b2b33" stroke-width="3.4"/>`, crown: P0('M32 72L30 52L41 61L50 48L59 61L70 52L68 72Z', '#ffd23c', 'stroke="#c98d0c" stroke-width="2"'), spike: P0('M50 84L42 70H58ZM50 70L43 57H57Z', '#ffd23c') + P0('M28 26L18 14L36 20ZM72 26L82 14L64 20Z', '#ffd23c'), fire: P0('M36 82Q50 116 64 82Z', '#ff8a2e') + P0('M43 82Q50 100 57 82Z', '#ffe27a') + P0('M30 56H70V64H30Z', '#e5483f'), gem: P0('M50 78L36 62L42 54H58L64 62Z', '#6fe0ee', 'stroke="#2e9fb3" stroke-width="2"'), star: P0('M50 48L55 60L68 61L58 69L61 82L50 75L39 82L42 69L32 61L45 60Z', '#fff') };
// 上から見たロボット。上（0）を向いている
function bot(i = R.sk) {
  const [, c, , a = ''] = BOT[i] || BOT[0], id = 'rb' + i, f = c === 'rain' ? `url(#${id})` : c;
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${c === 'rain' ? `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff5f5f"/><stop offset=".25" stop-color="#ffb52e"/><stop offset=".5" stop-color="#58c95c"/><stop offset=".75" stop-color="#3f8cff"/><stop offset="1" stop-color="#b45cf0"/></linearGradient>` : ''}${a === 'fire' ? ACC.fire.split('<path d="M30')[0] : ''}<rect x="9" y="22" width="17" height="60" rx="7" fill="#2c3142"/><rect x="74" y="22" width="17" height="60" rx="7" fill="#2c3142"/><path d="M11 32H24M11 42H24M11 52H24M11 62H24M11 72H24M76 32H89M76 42H89M76 52H89M76 62H89M76 72H89" stroke="#5a6178" stroke-width="3"/>${P0('M41 16L50 4L59 16Z', '#ffc83d')}<rect x="20" y="15" width="60" height="70" rx="19" fill="${f}" stroke="rgba(0,0,0,.28)" stroke-width="2"/><path d="M27 70Q28 78 37 80H63Q72 78 73 70" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="4" stroke-linecap="round"/><rect x="26" y="21" width="48" height="28" rx="13" fill="#f7fbff"/>${C0(39, 35, 7.5, '#1d2440') + C0(61, 35, 7.5, '#1d2440') + C0(39, 31, 3, '#fff') + C0(61, 31, 3, '#fff')}${a === 'fire' ? '<path d="M30 58H70V66H30Z" fill="#e5483f"/>' : ACC[a]}</svg>`;
}
const STAR = 'M50 18L59 39L82 41L65 56L70 79L50 67L30 79L35 56L18 41L41 39Z';
const WALL = [null, c => C0(34, 38, 24, c) + C0(66, 36, 24, c) + C0(36, 66, 24, c) + C0(66, 66, 25, c) + C0(40, 34, 9, 'rgba(255,255,255,.25)') + C0(68, 60, 8, 'rgba(0,0,0,.1)'), c => P0('M14 78Q8 44 32 24Q56 10 78 28Q96 52 86 80Q50 92 14 78Z', c) + P0('M32 24Q50 14 66 22Q46 34 34 52Q26 40 32 24Z', 'rgba(255,255,255,.28)'), c => P0('M50 6L84 34L72 88H28L16 34Z', c) + P0('M50 6L50 88H28L16 34Z', 'rgba(255,255,255,.2)') + P0('M50 6L84 34H16Z', 'rgba(255,255,255,.25)'), c => C0(50, 52, 42, '#b9743a') + C0(50, 49, 40, '#e0a05c') + C0(50, 48, 35, c) + C0(50, 48, 13, '#b9743a') + C0(50, 49, 10, WD[4].f[1]) + [[28, 36, 30, '#fff'], [44, 22, -40, '#ffe27a'], [66, 26, 20, '#8fe0c0'], [76, 46, 80, '#fff'], [68, 68, -30, '#ffe27a'], [46, 74, 10, '#8fe0c0'], [26, 58, 70, '#ffe27a']].map(([x, y, r, f]) => `<rect x="${x - 5}" y="${y - 2}" width="11" height="4.5" rx="2.2" fill="${f}" transform="rotate(${r} ${x} ${y})"/>`).join(''), c => P0('M50 8L84 48H70L92 86H8L30 48H16Z', c) + P0('M50 8L68 29Q58 34 50 28Q42 34 32 29ZM30 48L24 59Q36 64 46 56Q58 66 76 59L70 48Z', '#fff'), c => `<rect x="9" y="9" width="82" height="82" rx="9" fill="${c}"/><path d="M18 18L82 82M82 18L18 82" stroke="rgba(0,0,0,.22)" stroke-width="7"/><rect x="13" y="13" width="74" height="74" rx="6" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="5"/>`];
const FLAG = '<rect x="30" y="12" width="7" height="74" rx="3" fill="#5a4632"/><path d="M37 14H84L73 32L84 50H37Z" fill="#e5483f"/><path d="M37 14H53V26H37ZM53 26H69V38H53ZM37 38H53V50H37Z" fill="#fff" opacity=".9"/><ellipse cx="34" cy="87" rx="20" ry="6" fill="rgba(0,0,0,.18)"/>';
// 迷路の絵。ロボットは別に重ねる。still を渡すとロボットも描く
function board(g, th = g.k, still, dots) {
  const w = WD[th], s = []; let o = '';
  [...g.c].forEach((c, i) => { const x = i % g.w * 100, y = Math.floor(i / g.w) * 100, in0 = (a, k = '') => `<g transform="translate(${x} ${y})" ${k}>${a}</g>`;
    o += `<rect x="${x}" y="${y}" width="100" height="100" fill="${w.f[(i % g.w + Math.floor(i / g.w)) % 2]}"/>`;
    if (c === '#') o += in0(WALL[th](w.w)); else if (c === 'r' || c === 'b') o += in0(`<rect x="8" y="8" width="84" height="84" rx="14" fill="${c === 'r' ? '#ef6a60' : '#5b8cf2'}"/><rect x="17" y="17" width="66" height="66" rx="9" fill="none" stroke="#fff" stroke-width="5" opacity=".7"/>`); else if (c === 'G') o += in0(FLAG); else if (c === '*') o += in0(P0(STAR, '#ffc21a', 'stroke="#c98d0c" stroke-width="4" stroke-linejoin="round"'), `class="sr" data-i="${i}"`);
    if (c === 'S') { o += in0('<rect x="10" y="10" width="80" height="80" rx="18" fill="none" stroke="rgba(0,0,0,.22)" stroke-width="5" stroke-dasharray="12 9"/>'); if (still) o += `<g transform="translate(${x + 8} ${y + 8}) rotate(${g.k === 1 ? 180 : g.d * 90} 42 42) scale(.84)">${bot().replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>`; } });
  if (dots) o += `<polyline points="${dots.map(p => `${p.x * 100 + 50},${p.y * 100 + 50}`).join(' ')}" fill="none" stroke="#e5483f" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 24"/>`;
  return `<svg viewBox="0 0 ${g.w * 100} ${g.w * 100}" aria-hidden="true">${o}</svg>`;
}
const stars = (n, big) => `<svg class="st${big ? ' b' : ''}" viewBox="0 0 300 100" role="img" aria-label="ほし ${n}こ">${[0, 1, 2].map(i => `<path class="${i < n ? 'o' : ''}" transform="translate(${i * 100} 0)" d="M50 8L62 36L92 39L69 59L76 90L50 74L24 90L31 59L8 39L38 36Z"/>`).join('')}</svg>`;

// ---------- カード ----------
const I0 = d => `<svg viewBox="0 0 32 32" aria-hidden="true">${d}</svg>`, AR = a => `<g transform="rotate(${a} 16 16)"><path d="M16 27V6M7 15L16 5L25 15"/></g>`, TL = '<path d="M24 27V17Q24 10 16 10H7M13 4L6 10L13 16"/>', TR = '<path d="M8 27V17Q8 10 16 10H25M19 4L26 10L19 16"/>';
const CD = { 0: ['mv', AR(0), '上[うえ]'], 1: ['mv', AR(90), '右[みぎ]'], 2: ['mv', AR(180), '下[した]'], 3: ['mv', AR(270), '左[ひだり]'], F: ['mv', AR(0), 'まえへ'], L: ['tn', TL, '左[ひだり]を むく'], R: ['tn', TR, '右[みぎ]を むく'], A: ['fn', '<path d="M16 4L19.5 12L28 13L21.5 18.5L23.5 27L16 22.5L8.5 27L10.5 18.5L4 13L12.5 12Z" fill="currentColor"/>', 'わざ'], rep: ['lp', '<path d="M6 16A10 10 0 0 1 24 9M26 16A10 10 0 0 1 8 23M24 3V10H17M8 29V22H15"/>', 'くりかえし'] };
for (const [k, c, n] of [['r', 'cr', '赤[あか]なら'], ['b', 'cb', '青[あお]なら'], ['k', 'ck', 'かべなら']]) for (const [d, t, m] of [['L', TL, '左[ひだり]'], ['R', TR, '右[みぎ]']]) CD[k + d] = [c, t, `${n} ${m}`];
const pal = g => g.k === 1 ? ['0', '3', '1', '2'] : g.k <= 3 ? ['F', 'L', 'R'] : g.k === 4 ? ['F', 'L', 'R', 'rep'] : g.k === 5 ? ['F', 'L', 'R', 'A'] : ['F', 'L', 'R', ...(g.c.includes('r') ? ['rL', 'rR'] : []), ...(g.c.includes('b') ? ['bL', 'bR'] : []), ...(g.wall ? ['kL', 'kR'] : [])];

// ---------- 記録 ----------
R = { s: true, j: false, v: 0, sk: 0, st: {}, x: 0, d: {}, dy: {}, lv: {}, my: [] };
const okR = v => v && v.st && v.d && v.dy && Array.isArray(v.my);
try { for (const k of [KEY, KEY + '.bak']) { let v; try { v = JSON.parse(localStorage.getItem(k)); } catch (e) {} if (okR(v)) { R = { ...R, ...v }; break; } } } catch (e) {}
if (!BOT[R.sk]) R.sk = 0;
const save = () => { try { const o = localStorage.getItem(KEY); if (o) localStorage.setItem(KEY + '.bak', o); localStorage.setItem(KEY, JSON.stringify(R)); } catch (e) {} };
const total = () => Object.values(R.st).reduce((a, b) => a + b, 0) + R.x, have = () => BOT.filter(b => total() >= b[2]).length;
const stage = (...k) => { $('stage').replaceChildren(...k.flat(9).filter(Boolean)); scrollTo({ top: 0 }); };
const Tx = (tag, t, c = '', ...k) => el(tag, { className: c + (KANA ? '' : ' rb') }, tx(t), ...k), H = (tag, c, h) => el(tag, { className: c, innerHTML: h });
let timer = 0; const halt = () => { clearTimeout(timer); timer = 0; };
const bar = (t, back, ...k) => el('div', { className: 'bar' }, el('button', { className: 'x', on: () => { halt(); back(); } }, '← もどる'), Tx('span', t, 'm'), k);

// ---------- あそぶ ----------
/* o = { title, th 見た目の世界, back, next（なければ出さない）, done(星) → 一言, tip } */
function play(g, o) {
  let prog = [], fn = [], at = prog, sel = null, fails = 0, miss = 0, peek = false, tnd = false, hint = 0, shown = false, on = false, ang = (g.k === 1 ? 2 : g.d) * 90, bad = null; const sol = MZ.solve(g), maxc = g.lim || 40, th = o.th || g.k;
  const bd = el('div', { className: 'bd' }), ms = el('p', { className: 'ms', ariaLive: 'polite' }), ed = el('div'), rb = el('div', { className: 'rb0 no', style: `width:${100 / g.w}%` }, H('div', '', bot()));
  const path = () => [MZ.begin(g), ...MZ.run(g, sol.prog, sol.fn || []).steps];
  const paint = () => bd.replaceChildren(H('div', '', board(g, th, false, hint ? path() : null)).firstChild, rb);
  const put = (s, t) => { rb.classList.toggle('no', !t); rb.style.setProperty('--t', (t || 0) + 'ms'); rb.style.transform = `translate(${s.x * 100}%,${s.y * 100}%)`; const want = s.d * 90; ang += ((want - ang) % 360 + 540) % 360 - 180; rb.firstChild.style.transform = `rotate(${ang}deg) scale(.88)`; bd.querySelectorAll('.sr').forEach((e, i) => e.classList.toggle('g', !!(s.m >> i & 1))); };
  const home0 = () => { const b = MZ.begin(g); if (g.k === 1) b.d = 2; put(b, 0); };
  let said = ''; const say0 = (t, c = '') => { said = t; ms.className = 'ms ' + c + (KANA ? '' : ' rb'); ms.replaceChildren(...tx(t)); };
  const count = () => MZ.size(prog) + fn.length;
  function add(k) {
    bad = null; const isRep = k === 'rep', v = isRep ? { n: 2, b: [] } : k;
    if (sel) { if (isRep && sel[0] !== prog) return say0('くりかえしの 中[なか]に、くりかえしは 入[はい]らないよ。', 'ng'); sel[0][sel[1]] = v; at = isRep ? v.b : sel[0]; sel = null; return draw(); }
    if (count() >= maxc) return say0(`カードは ${maxc}枚[まい]までだよ。へらせる ところは ないかな？`, 'ng');
    if (isRep) { prog.push(v); at = v.b; } else if (k === 'A' && at === fn) return say0('わざの 中[なか]に、わざは 入[はい]らないよ。', 'ng'); else { if (at !== prog && at !== fn && at.length >= 4) at = prog; if (at === fn && fn.length >= 5) return say0('わざの 中[なか]は 5枚[まい]までだよ。', 'ng'); at.push(v); }
    tone([520]); draw();
  }
  function del() {
    bad = null; if (sel) { sel[0].splice(sel[1], 1); at = sel[0]; sel = null; } else if (at.length) { const l = at[at.length - 1]; if (l.b && l.b.length) { at = l.b; at.pop(); } else at.pop(); } else if (at !== prog && at !== fn) { prog = prog.filter(c => c.b !== at); at = prog; } draw();
  }
  const chip = (c, list, i, ref) => { const [k, ic, n] = CD[c]; return el('button', { className: `c ${k}${bad === ref ? ' bad' : ''}`, ariaLabel: plain(n), ariaPressed: !!sel && sel[0] === list && sel[1] === i, innerHTML: I0(ic), on: () => { if (on) return; sel = sel && sel[0] === list && sel[1] === i ? null : [list, i]; at = list; draw(); } }); };
  const refs = new Map();
  const line = (list, p) => list.map((c, i) => { const ref = p + i; let e; if (c.b) e = el('div', { className: 'rp' }, el('button', { className: 'n', ariaLabel: `${c.n}かい くりかえす。おすと かわる`, on: () => { if (on) return; c.n = c.n >= 6 ? 2 : c.n + 1; bad = null; draw(); } }, `${c.n}かい`), line(c.b, ref + '.'), c.b.length < 4 ? plus(c.b) : null); else { e = chip(c, list, i, ref); refs.set(ref, e); } return e; });
  const plus = list => el('button', { className: 'ad' + (at === list && !sel ? ' on' : ''), ariaLabel: 'ここに 入れる', on: () => { if (on) return; at = list; sel = null; draw(); } }, '＋');
  function draw() {
    refs.clear(); const n = count(), wide = g.k === 6;
    ed.replaceChildren(...[el('div', { className: 'lh' }, Tx('span', wide ? 'ゴールまで ずっと くりかえす' : g.k === 5 ? 'めいれい' : 'めいれいの カード'), el('b', {}, g.lim ? `${n} / ${g.lim}まい` : `${n}まい`)),
      el('div', { className: 'ln' + (wide ? ' lo' : '') }, line(prog, 'm'), plus(prog)),
      g.k === 5 ? [el('div', { className: 'lh' }, Tx('span', 'わざの 中[なか]み')), el('div', { className: 'ln', style: 'box-shadow:inset 0 0 0 3px var(--fn)' }, line(fn, 'f'), fn.length < 5 ? plus(fn) : null)] : null,
      el('div', { className: 'pl', style: pal(g).length === 3 ? 'grid-template-columns:repeat(3,minmax(0,1fr))' : '' }, pal(g).map(k => el('button', { className: 'c ' + CD[k][0] + (KANA ? '' : ' rb'), 'data-k': k, disabled: on, on: () => add(k) }, H('span', '', I0(CD[k][1])), el('span', {}, tx(CD[k][2]))))),
      el('div', { className: 'ct' }, el('button', { className: 'bt go', id: 'run', disabled: !on && !n, on: () => on ? stop() : go() }, on ? '■ とめる' : '▶ スタート'), el('button', { className: 'bt', disabled: on || !(n || at !== prog), on: del }, 'けす'), el('button', { className: 'bt', ariaPressed: !!R.v, on: () => { R.v = R.v ? 0 : 1; save(); draw(); } }, R.v ? 'はやい' : 'ゆっくり')),
      !on && fails >= 2 ? Tx('button', hint === 0 ? 'ヒント：とおる 道[みち]を 見[み]る' : hint === 1 ? `ヒント：はじめの カードを 見[み]る` : 'こたえを 見[み]る', 'hn') : null].flat().filter(Boolean));
    const h = ed.querySelector('.hn'); if (h) { if (hint >= 2 && fails < 4) h.remove(); else h.onclick = help; }
  }
  function help() {
    hint++; if (hint >= 2) peek = true; if (hint === 1) { paint(); home0(); say0(`赤[あか]い 点[てん]の 道[みち]を とおるよ。いちばん 少[すく]ないと ${sol.n}枚[まい]。`); }
    else if (hint === 2) { const c = JSON.parse(JSON.stringify(sol)); fn = (c.fn || []).slice(0, 2); prog = fn.length ? [] : c.prog.slice(0, Math.max(1, Math.ceil(c.prog.length / 3))); at = fn.length ? fn : prog; sel = null; say0('はじめの カードを おいたよ。つづきを かんがえよう。'); }
    else { const c = JSON.parse(JSON.stringify(sol)); prog = c.prog; fn = c.fn || []; at = prog; sel = null; shown = true; say0('これが こたえ。スタートを おして、うごきを 見[み]て みよう。'); }
    bad = null; draw();
  }
  function stop() { halt(); on = false; home0(); say0(''); draw(); }
  function go() {
    on = true; sel = null; bad = null; home0(); say0(''); draw(); const r = MZ.run(g, prog, fn), T = R.v ? 170 : 420; let i = 0;
    bd.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    const tick = () => {
      refs.forEach(e => e.classList.remove('now')); if (i >= r.steps.length) return end(r);
      const s = r.steps[i++], c = refs.get(s.ref); if (c) c.classList.add('now');
      if (s.r === 'hit') { if (g.k === 1) put({ ...s }, T); rb.classList.remove('hit'); void rb.offsetWidth; rb.classList.add('hit'); tone([180, 140]); bad = s.ref; timer = setTimeout(() => end(r), 650); return; }
      if (s.r !== 'skip') { put(s, T); tone([s.op === 'L' || s.op === 'R' || s.op.length > 1 ? 440 : 330]); }
      timer = setTimeout(tick, s.r === 'skip' ? T * .45 : T + 60);
    };
    timer = setTimeout(tick, 250);
  }
  function end(r) {
    timer = 0; on = false;
    if (!r.ok) { fails++; say0({ hit: 'かべに ぶつかった！ 赤[あか]い わくの カードを なおそう。', loop: 'ぐるぐる まわって、ゴールに つかないよ。', star: 'ゴールに ついたけど、星[ほし]が のこって いるよ。', short: 'ゴールに とどかなかったよ。つづきを たそう。' }[r.why], 'ng'); say(said);
      // かべに ぶつかる・ぐるぐる・星の とりのこしの あとは、2〜3.5 秒 カードも スタートも おせない。カードを でたらめに かえて ためすのを ふせぐ
      if (r.why !== 'short') { miss++; const t = 2000 + Math.min(1500, plain(said).length * 30); ed.classList.add('held'); ms.append(el('i', { className: 'tm', style: `animation-duration:${t}ms` })); setTimeout(() => { ed.classList.remove('held'); const b = ms.querySelector('.tm'); if (b) b.remove(); }, t); }
      timer = setTimeout(() => { timer = 0; home0(); }, 900); return draw(); }
    // こたえを 見ずに、ぶつかる・ぐるぐるが 1かいまでで ゴールした めいろは「ていねい」。1日 3つで きんの ハンコ（R.tn = { 日付: 数 }、R.gd = { 日付: 1 }）
    let tn = 0; if (!peek && !shown && miss <= 1 && !tnd) { tnd = true; const dd = day(); R.tn = R.tn || {}; R.gd = R.gd || {}; tn = R.tn[dd] = (R.tn[dd] || 0) + 1; if (tn === 3) R.gd[dd] = 1; }
    const n = count(), s = shown ? 1 : n <= sol.n ? 3 : n <= sol.n + 2 ? 2 : 1, h0 = have(), d = R.d[day()] = (R.d[day()] || 0) + 1, msg = o.done(s); save(); rb.classList.add('yay'); tone([523, 659, 784, 1047]);
    say0(''); const nb = have() > h0 ? BOT[have() - 1] : null, word = s === 3 ? 'かんぺき！' : 'ゴール！'; say(word);
    ed.replaceChildren(...[el('div', { className: 'center' }, H('div', '', stars(s, true)), Tx('p', word, 'q'), Tx('p', s === 3 ? `${n}枚[まい]は、いちばん 少[すく]ない 枚数[まいすう]だよ。` : shown ? 'つぎは、じぶんの 力[ちから]で やって みよう。' : `${n}枚[まい]で できたね。${sol.n}枚[まい]でも できるよ。`), msg ? Tx('p', msg) : null, tn === 3 ? el('div', { className: 'gold' }, el('b', {}, '🥇 きんの ハンコ！'), Tx('p', 'きょう 3つ ていねいに できたね。スタンプちょうに 1こ おまけ。')) : tn ? Tx('p', `ていねいに できた！ きょう ${Math.min(tn, 3)}つめ${tn < 3 ? '（3つで きんの ハンコ）' : ''}`) : null,
      nb ? el('div', {}, H('div', '', bot(have() - 1)), Tx('p', `新[あたら]しい ロボット「${nb[0]}」が なかまに なった！`, 'q')) : null), o.next ? el('button', { className: 'bt go', id: 'nx', on: o.next }, 'つぎの めいろ') : null, s < 3 ? el('button', { className: 'bt', style: 'width:100%;margin-top:10px', on: () => { rb.classList.remove('yay'); shown = false; home0(); draw(); } }, 'カードを へらして みる') : null, el('button', { className: 'bt', style: 'width:100%;margin-top:10px', on: o.back }, 'もどる')].filter(Boolean));
    const im = ed.querySelector('.center>div>div>svg'); if (nb && im) im.setAttribute('style', 'width:120px;height:120px;display:block;margin:0 auto');
    rec(); $('nx') && $('nx').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  paint(); home0(); draw(); stage(el('div', { className: 'cd play' }, bar(o.title, o.back), bd, ms, ed)); rec();
  if (o.tip) { say0(o.tip); say(o.tip); }
}

// ---------- 世界と面 ----------
const last = k => { let m = 0; for (let i = 1; i <= N; i++) if (R.st[`${k}-${i}`]) m = i; return m; };
const sum = k => Array.from({ length: N }, (_, i) => R.st[`${k}-${i + 1}`] || 0).reduce((a, b) => a + b, 0);
function world(k) {
  const m = last(k), nx = Array.from({ length: N }, (_, i) => i + 1).find(i => !R.st[`${k}-${i}`]);
  stage(el('div', { className: 'cd' }, bar(`${k}　${WD[k].t}`, home), Tx('p', WD[k].tip, ''), el('div', { className: 'sg' }, Array.from({ length: N }, (_, i) => { const n = i + 1, s = R.st[`${k}-${n}`] || 0, lock = n > m + 3; return el('button', { className: n === nx ? 'nx' : '', disabled: lock, ariaLabel: `${n}めん ${lock ? 'まだ あそべない' : `ほし ${s}こ`}`, on: () => level(k, n) }, n, H('span', '', stars(s))); })),
    el('button', { className: 'bt go', on: () => endless(k) }, 'おまかせ（ずっと あそべる）')));
}
function level(k, n) {
  const g = MZ.unpack(k, ST[k - 1][n - 1]), id = `${k}-${n}`;
  play(g, { title: `${k}の ${n}`, tip: n === 1 ? WD[k].tip : '', back: () => world(k), next: () => n < N ? level(k, n + 1) : endless(k), done: s => { const b = R.st[id] || 0; R.st[id] = Math.max(b, s); return n === N && !b ? 'この 世界[せかい]の さいごの 面[めん]を クリア！' : ''; } });
}
// 気に入った面が出るまで作る。だめなら決まった面を使う
const least = (k, h) => k <= 3 ? 2 + h * 5 : k === 4 ? 2 + h * 3.5 : k === 5 ? 6 + h * 2 : h > .55 ? 3 : 2;
function fresh(r, k, hard) { for (let t = 0; t < 4000; t++) { const g = MZ.make(r, k, hard); if (g && g.par >= least(k, hard)) return g; } return MZ.unpack(k, ST[k - 1][Math.floor(hard * (N - 1))]); }
function endless(k) {
  const lo = k > 3 ? .2 : 0, h = Math.max(lo, R.lv[k] ?? Math.min(.8, last(k) / N)), g = fresh(Math.random, k, h); let first = true;
  play(g, { title: 'おまかせ', back: () => world(k), next: () => endless(k), done: s => { if (!first) return ''; first = false; R.x++; R.lv[k] = Math.max(lo, Math.min(1, h + (s === 3 ? .07 : s === 2 ? .03 : -.04))); return '星[ほし]を 1こ もらったよ。'; } });
}
function today() {
  const d = day(), dn = R.dy[d] || [0, 0, 0], k3 = 4 + [...d].reduce((a, c) => a + c.charCodeAt(0), 0) % 3, q = [[1, .35, 'かんたん'], [3, .45, 'ふつう'], [k3, .5, 'むずかしい']];
  stage(el('div', { className: 'cd' }, bar('きょうの めいろ', home), Tx('p', 'まいにち かわる 3つの めいろ。おなじ 日[ひ]は、どの きかいでも おなじ めいろだよ。'), el('div', { className: 'my' }, q.map(([k, h, t], i) => { const g = fresh(MZ.seeded(`robot-${d}-${i}`), k, h); return el('div', {}, H('div', '', board(g, g.k, true)), el('button', { className: 'go', on: () => play(g, { title: `きょうの めいろ（${t}）`, tip: WD[k].tip, back: today, next: today, done: s => { const a = R.dy[d] = R.dy[d] || [0, 0, 0], b = a[i]; a[i] = Math.max(b, s); if (!b) { R.x += 2; return '星[ほし]を 2こ もらったよ。'; } return ''; } }) }, t), H('div', 'center', stars(dn[i]))); }))));
}

// ---------- つくる ----------
let ed0 = null;
function maker() {
  const E = ed0 ||= { k: 1, d: 1, w: 6, wall: 0, c: '#'.repeat(36).replace(/^.{7}/, '#######').split('').map((c, i) => i === 7 ? 'S' : i === 28 ? 'G' : Math.floor(i / 6) % 5 && i % 6 % 5 ? '.' : '#').join(''), par: 0, lim: 0 }; let tool = '#', ms;
  const TOOL = [['#', 'かべ', WALL[1](WD[1].w)], ['.', 'ゆか', `<rect x="10" y="10" width="80" height="80" rx="10" fill="${WD[1].f[1]}" stroke="#8fae5c" stroke-width="5"/>`], ['*', 'ほし', P0(STAR, '#ffc21a', 'stroke="#c98d0c" stroke-width="4"')], ['S', 'ロボット', bot().replace(/^<svg[^>]*>|<\/svg>$/g, '')], ['G', 'ゴール', FLAG]];
  const bd = el('div', { className: 'bd' }), msg = el('p', { className: 'ms', ariaLive: 'polite' }), tl = el('div', { className: 'tl' }), sw = el('div', { className: 'sw' });
  const tell = (t, c = '') => { msg.className = 'ms ' + c + (KANA ? '' : ' rb'); msg.replaceChildren(...tx(t)); };
  function draw() {
    bd.innerHTML = board({ ...E, k: E.k }, 1, true); tl.replaceChildren(...TOOL.map(([k, n, s]) => el('button', { ariaPressed: tool === k, on: () => { tool = k; draw(); } }, H('span', '', `<svg viewBox="0 0 100 100" aria-hidden="true">${s}</svg>`), n)));
    sw.replaceChildren(...[[1, '矢印[やじるし]で うごく'], [4, '右[みぎ]・左[ひだり]で うごく']].map(([k, t]) => el('button', { className: KANA ? '' : 'rb', ariaPressed: E.k === k, on: () => { E.k = k; draw(); } }, tx(t))));
  }
  bd.onclick = e => { const r = bd.getBoundingClientRect(), x = Math.min(5, Math.max(0, Math.floor((e.clientX - r.left) / r.width * 6))), y = Math.min(5, Math.max(0, Math.floor((e.clientY - r.top) / r.height * 6))), i = y * 6 + x, c = E.c[i]; tell('');
    if (tool === 'S' && c === 'S') { E.d = (E.d + 1) % 4; return draw(); } if (c === 'S' || c === 'G') return tell('ロボットと ゴールは、べつの ばしょを おすと うごくよ。');
    if (tool === 'S' || tool === 'G') E.c = E.c.replace(tool, '.'); if (tool === '*' && MZ.starsOf(E).length >= 4 && c !== '*') return tell('星[ほし]は 4こまでだよ。', 'ng'); E.c = MZ.put(E, i, tool === '*' && c === '*' ? '.' : tool).c; tone([520]); draw(); };
  const check = () => { const a = MZ.solve(E); if (!a) tell('この めいろは ゴールに いけないよ。道[みち]を つなげよう。', 'ng'); return a; };
  draw();
  stage(el('div', { className: 'cd play' }, bar('めいろを つくる', home), bd, msg, tl, sw, el('button', { className: 'bt go', on: () => { const a = check(); if (!a) return; if (R.my.length >= 12) return tell('12こ たまったよ。どれかを けしてから ほぞんしよう。', 'ng'); R.my.push({ g: MZ.pack({ ...E, par: a.n }), k: E.k, n: (R.my.reduce((m, x) => Math.max(m, x.n), 0)) + 1, s: 0 }); save(); tone([660, 880]); maker(); } }, 'ほぞんする'), el('div', { className: 'my' }, R.my.map(x => { const g = MZ.unpack(x.k, x.g); let sure = 0; return el('div', {}, H('div', '', board(g, 1, true)), el('button', { className: 'go', on: () => play(g, { title: `めいろ ${x.n}`, th: 1, back: maker, done: s => { x.s = Math.max(x.s, s); return ''; } }) }, `めいろ ${x.n}で あそぶ`), H('div', 'center', stars(x.s)), el('button', { className: 'dl', on: e => { if (!sure) { sure = 1; e.currentTarget.textContent = 'もういちど おすと きえるよ'; return; } R.my = R.my.filter(y => y !== x); save(); maker(); } }, 'けす')); }))));
  if (!R.my.length) tell('ますを おして、めいろを つくろう。できたら ほぞんして、だれかに 出[だ]して みよう。');
}

// ---------- ロボット ----------
function robots() {
  const t = total(); stage(el('div', { className: 'cd' }, bar('ロボットを えらぶ', home), Tx('p', `あつめた 星[ほし]は ${t}こ。星[ほし]が ふえると、なかまが ふえるよ。`), el('div', { className: 'rbs' }, BOT.map((b, i) => { const ok = t >= b[2]; return el('button', { className: ok ? '' : 'lk', disabled: !ok, ariaPressed: R.sk === i, on: () => { R.sk = i; save(); tone([660, 880]); robots(); } }, H('span', '', bot(i)), ok ? b[0] : tx(`星[ほし] ${b[2]}こで`)); }))));
}
function home() {
  halt(); try { speechSynthesis.cancel(); } catch (e) {} const t = total(), nb = BOT.find(b => t < b[2]), d = R.dy[day()] || [0, 0, 0], done = d.filter(Boolean).length;
  stage(el('button', { className: 'me', on: robots }, H('span', '', bot()), el('span', {}, el('b', {}, BOT[R.sk][0]), el('small', {}, tx(nb ? `あと 星[ほし] ${nb[2] - t}こで なかまが ふえる` : 'ぜんぶの ロボットが そろった！'))), el('i', {}, `★ ${t}`)),
    el('div', { className: 'two' }, Tx('button', 'きょうの めいろ', 'mb', el('small', {}, done === 3 ? 'ぜんぶ できた！' : `${done} / 3 できた`)), Tx('button', 'めいろを つくる', 'mb p', el('small', {}, `${R.my.length}こ つくった`))),
    el('div', { className: 'wds' }, WD.slice(1).map((w, i) => { const k = i + 1; return el('button', { className: 'wd', on: () => world(k) }, H('span', '', scene(k)).firstChild, el('span', { className: KANA ? '' : 'rb' }, el('b', {}, `${k} `, tx(w.t)), el('small', {}, tx(w.s), el('br'), `★ ${sum(k)} / ${N * 3}`))); })));
  const b = document.querySelectorAll('.mb'); b[0].onclick = today; b[1].onclick = maker; rec();
}
// 世界の札の絵。その世界のゆかとかべを 4×2 ますで見せる
function scene(k) { const w = WD[k], m = ['#..G', 'S..#'], x = { 3: ['#*.G', 'S.*#'], 6: ['#r.G', 'S.b#'] }[k] || m; const g = { k, d: 1, w: 4, c: x.join('') + '########' }; return board(g, k, true).replace(/viewBox="[^"]+"/, 'viewBox="0 0 400 200"'); }
function rec() {
  $('rec').replaceChildren(el('h2', {}, `きょう ${R.d[day()] || 0}かい ゴール`), el('div', { className: 'wk' }, [6, 5, 4, 3, 2, 1, 0].map(n => { const d = new Date(); d.setDate(d.getDate() - n); const v = R.d[day(n)] || 0; return el('div', { className: (R.dy[day(n)] || []).some(Boolean) ? 'full' : '' }, KANA ? ['にち', 'げつ', 'か', 'すい', 'もく', 'きん', 'ど'][d.getDay()] : '日月火水木金土'[d.getDay()], el('b', {}, v || '・')); })));
}
const aa = () => { KANA = !R.j; document.body.classList.toggle('ka', KANA); $('aa').textContent = KANA ? 'あ' : '漢'; };
$('modes').hidden = $('lv').hidden = true;
$('aa').onclick = () => { R.j = !R.j; save(); aa(); home(); };
$('snd').setAttribute('aria-pressed', !!R.s);
$('snd').onclick = () => { R.s = !R.s; save(); if (!R.s) try { speechSynthesis.cancel(); } catch (e) {} $('snd').setAttribute('aria-pressed', !!R.s); };
let sure = 0; document.querySelector('.foot .del').onclick = e => { const b = e.currentTarget; if (!sure) { sure = 1; b.textContent = 'もういちど おすと きえます'; setTimeout(() => { sure = 0; b.textContent = 'きろくを ぜんぶ けす'; }, 5000); return; } Object.assign(R, { st: {}, x: 0, d: {}, dy: {}, lv: {}, my: [], sk: 0, tn: {}, gd: {} }); try { localStorage.removeItem(KEY + '.bak'); localStorage.setItem(KEY, JSON.stringify(R)); } catch (er) {} sure = 0; b.textContent = 'けしました'; home(); };
aa(); home();
