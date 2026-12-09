// ---------- ことばあそび ----------
// w [ことば, 絵, 種類]、n [難しさ, もんだい, こたえ, ちがう1, ちがう2, わけ]、r [ことば, 意味, さかさ, 意味]、p 回文のことば、s [回文, 意味]
const { w: WD, n: NZ, r: RV, p: PL, s: SN } = /*DATA*/{};
const WM = Object.fromEntries(WD.map(x => [x[0], x])), KN = { a: 'どうぶつ', b: 'とり', m: 'むし', s: 'うみの いきもの', f: 'くだもの', v: 'やさい', g: 'たべもの', n: 'のりもの', t: 'どうぐ', w: 'みに つけるもの', y: 'そらの もの', h: 'はなや き', p: 'がっき', l: 'ばしょ', o: 'おはなしに でるもの' };
const hira = s => s.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60)), back = s => [...s].reverse().join(''), LV = [{ id: 'e', t: 'やさしい' }, { id: 'h', t: 'むずかしい' }];
const face = w => el('span', { className: 'em' }, (WM[w] || [0, '❓'])[1]), pic = w => [face(w), el('span', { className: 'nm' }, w)];
// 小さい字や のばす音を含まないことば
const easy = w => !/[ぁぃぅぇぉっゃゅょァィゥェォッャュョー]/.test(w), words = f => WD.filter(x => f(x[0], x[2])).map(x => x[0]), some = (a, n) => shuffle(a).slice(0, n);

// ---------- 出題者と ともだち ----------
// R.f = { 出題者: 1 回目で正解した数 }。5 で ともだち、20 で しんゆう
const FR = 5, BF = 20; let last = '', open = '';
const monster = (id, m) => svg('0 0 200 200', MON.draw(id, m));
function host(q) {
  const c = MON.all.filter(a => a.id !== last), n = c.filter(a => (R.f[a.id] || 0) < FR), id = last = one(n.length && Math.random() < .7 ? n : c).id;
  const fig = el('div', { className: 'mon' }), set = m => { fig.className = 'mon ' + m; fig.replaceChildren(monster(id, m), el('small', {}, MON.of(id).t)); }; set('n');
  return { view: el('div', { className: 'host' }, fig, el('div', { className: 'bub' }, P(q, 'q'))), play: f => d => { let miss = 0, t; return f((ok, why) => {
    clearTimeout(t); if (ok) { if (!miss) { R.f[id] = (R.f[id] || 0) + 1; if (R.f[id] === FR || R.f[id] === BF) open = id; } set('y'); } else { miss++; set('x'); if (miss < 2) t = setTimeout(() => set('n'), 1800); }
    d(ok, why); if (ok) setTimeout(tomo, 0); }); } };
}
function tomo() {
  const n = MON.all.filter(a => (R.f[a.id] || 0) >= FR).length, a = open && MON.of(open), k = a ? R.f[a.id] || 0 : 0;
  $('tomo').replaceChildren(el('h2', {}, `へんてこ ともだち ${n} / ${MON.all.length}`), a ? el('div', { className: 'host' }, el('div', { className: 'mon y' }, monster(a.id, 'y')), el('div', { className: 'bub' }, P(`「${a.s}」`, 'q'), P(`${a.t}は ${k >= BF ? 'しんゆう' : 'ともだち'}！ ${k}かい あてたよ。`))) : P(`おなじ この もんだいを ${FR}こ、いっぱつで あてると、ともだちに なれるよ。`),
    el('div', { className: 'fr' }, MON.all.map(x => { const c = R.f[x.id] || 0, ok = c >= FR; return el('button', { className: ok ? c >= BF ? 'bf' : 'ok' : '', disabled: !ok, ariaLabel: ok ? x.t : `あと ${FR - c}もんで ともだち`, on: () => { open = x.id; tone([523, 784]); tomo(); say(x.s); $('tomo').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } }, monster(x.id, 'n'), el('small', {}, ok ? x.t : '●'.repeat(c) + '○'.repeat(FR - c))); })));
}

// ---------- しりとり めいろ ----------
const BIG = { ゃ: 'や', ゅ: 'ゆ', ょ: 'よ', っ: 'つ', ぁ: 'あ', ぃ: 'い', ぅ: 'う', ぇ: 'え', ぉ: 'お' }, head = w => hira(w)[0], tail = w => { const c = hira(w).slice(-1); return BIG[c] || c; };
// 「か」と「が」を同じに読む子がいるので、にた音の絵は となりに置かない
const soft = c => c.normalize('NFD')[0], nbr = (i, c, n) => [i % c ? i - 1 : -1, i % c < c - 1 ? i + 1 : -1, i - c, i + c].filter(j => j >= 0 && j < n);
const SZ = { e: [3, 9, 5], h: [4, 16, 8] };
function maze(l) {
  const [c, n, len] = SZ[l], use = words(w => !/[んンー]$/.test(w));
  for (let t = 0; t < 3000; t++) {
    const a = [0]; while (a.length < len) { const k = nbr(a[a.length - 1], c, n).filter(j => !a.includes(j)); if (!k.length) break; a.push(one(k)); } if (a.length < len) continue;
    const ch = [one(use)]; while (ch.length < len) { const k = use.filter(w => head(w) === tail(ch[ch.length - 1]) && !ch.includes(w)); if (!k.length) break; ch.push(one(k)); } if (ch.length < len) continue;
    const b = Array(n).fill(''); a.forEach((j, i) => b[j] = ch[i]);
    // 道の上のますごとに、次の音で始まる絵が 1 つだけになるようにする
    const ban = Array.from({ length: n }, () => new Set()); a.slice(0, -1).forEach((j, i) => nbr(j, c, n).forEach(k => { if (k !== a[i + 1] && !a.slice(0, i + 1).includes(k)) ban[k].add(soft(tail(ch[i]))); }));
    if (a.some((j, i) => ban[j].has(soft(head(ch[i]))))) continue;
    const rest = shuffle(WD.map(x => x[0]).filter(w => !ch.includes(w))); let ok = true;
    for (let j = 0; j < n && ok; j++) if (!b[j]) { const k = rest.findIndex(w => !ban[j].has(soft(head(w)))); if (k < 0) ok = false; else b[j] = rest.splice(k, 1)[0]; }
    if (ok) return { b, a };
  }
}
function siri({ b, a }, l) {
  const c = SZ[l][0], h = host('しりとりで、はたの ますまで いこう。'), now = el('p', { className: 'now' }); let at = 0, bad = 0, end = false;
  return { say: 'しりとりで、はたの ますまで いこう。', view: [(h.view.classList.add('mini'), h.view), now], input: h.play(d => {
    const cs = b.map((w, j) => el('button', { className: 'cell', ariaLabel: w, on: () => tap(j) }, pic(w), j === a[a.length - 1] ? el('i', { className: 'em' }, '🏁') : null)), g = el('div', { className: 'maze' + (l === 'h' ? ' big' : ''), style: `--c:${c}` }, cs);
    function show() { const cur = a[at], nb = end ? [] : nbr(cur, c, b.length).filter(j => !a.slice(0, at).includes(j)); cs.forEach((x, j) => { const i = a.indexOf(j); x.classList.toggle('on', i >= 0 && i <= at); x.classList.toggle('cur', j === cur && !end); x.classList.toggle('nb', nb.includes(j)); }); const w = b[cur]; now.replaceChildren(...(end ? ['ゴール！'] : [el('b', {}, w), ' の つぎは ', el('b', {}, l === 'e' || bad ? `「${tail(w)}」` : 'なに？')])); }
    function tap(j) { if (end || j === a[at]) return; if (j === a[at + 1]) { at++; say(b[j]); tone([440 + at * 60]); if (at === a.length - 1) { end = true; show(); d(true); } else show(); return; }
      if (a.slice(0, at).includes(j) || !nbr(a[at], c, b.length).includes(j)) { tone([300]); return; }
      const x = cs[j]; x.classList.add('no'); setTimeout(() => x.classList.remove('no'), 700); bad++; show(); if (bad === 1 || bad > 4) d(false, b[j]); else tone([420, 370]); }
    show(); return { el: g, lock: () => { end = true; at = a.length - 1; show(); g.classList.add('done'); } }; }),
    hint: w => `「${w}」は「${head(w)}」から はじまるね。「${b[a[at]]}」の おしりの おとは「${tail(b[a[at]])}」だよ。`, ans: [P(a.map(j => b[j]).join(' → '))] };
}

// ---------- ならべかえ ----------
const NARA = { e: words(w => easy(w) && w.length > 2 && w.length < 5), h: words(w => w.length > 4) };
function nara({ w, o }, l) {
  const h = host(l === 'e' ? 'じを ならべて、えの なまえに しよう。' : `じを ならべて、ことばに しよう。ヒントは「${KN[(WM[w] || [0, 0, 'g'])[2]]}」。`), img = el('div', { className: 'pic' }, face(w)); img.hidden = l === 'h';
  return { say: l === 'e' ? 'じを ならべて、えの なまえに しよう。' : 'じを ならべて、ことばに しよう。', view: [h.view, img], input: h.play(d => {
    let put = [], end = false; const sl = el('div', { className: 'slots', ariaLive: 'polite' }), ts = [...o].map((c, i) => el('button', { className: 'tile', on: () => { if (end || put.includes(i) || put.length === o.length) return; put.push(i); tone([480 + put.length * 50]); show(); if (put.length === o.length) check(); } }, c)), un = el('button', { className: 'bt un', on: () => { if (!end && put.length < o.length) { put.pop(); show(); } } }, 'ひとつ もどす');
    const show = () => { sl.replaceChildren(...[...o].map((_, k) => el('span', { className: put[k] == null ? '' : 'in' }, put[k] == null ? '' : o[put[k]]))); ts.forEach((x, i) => x.disabled = put.includes(i)); un.disabled = !put.length; };
    function check() { const ok = put.map(i => o[i]).join('') === w; if (ok) end = true; else { img.hidden = false; sl.classList.add('no'); setTimeout(() => { sl.classList.remove('no'); if (!end) { put = []; show(); } }, 800); } d(ok); }
    show(); return { el: el('div', {}, sl, el('div', { className: 'tiles' }, ts), un), lock: () => { end = true; img.hidden = false; sl.replaceChildren(...[...w].map(c => el('span', { className: 'in' }, c))); ts.forEach(x => x.disabled = true); un.hidden = true; } }; }),
    hint: () => `はじめの じは「${w[0]}」だよ。`, ans: [P(`「${w}」だね。`)] };
}
const mix = w => { for (let t = 0; t < 50; t++) { const s = shuffle([...w]).join(''); if (s !== w) return s; } return back(w); };

// ---------- あんごう ----------
const ROW = 'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわ', INK = '#1d1418', path = (d, f, w = 4) => `<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`, ball = (x, y, a, b, f, w = 4) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" stroke="${INK}" stroke-width="${w}"/>`;
const SEAL = {
  // たぬき。頭に葉っぱ、目のまわりが黒い
  た: path('M22 40Q14 14 34 18L44 30ZM98 40Q106 14 86 18L76 30Z', '#8a5a34') + ball(60, 62, 46, 40, '#b98350') + path('M24 60Q34 44 52 54Q54 74 36 78Q22 76 24 60ZM96 60Q86 44 68 54Q66 74 84 78Q98 76 96 60Z', '#3d2a20', 2) + ball(60, 80, 19, 14, '#f3e0c0', 3) + ball(42, 63, 6, 7, '#fff', 2) + ball(78, 63, 6, 7, '#fff', 2) + ball(43, 64, 2, 3, INK, 1) + ball(77, 64, 2, 3, INK, 1) + ball(60, 73, 6, 4, INK, 1) + path('M52 84Q60 92 68 84', 'none', 3) + path('M60 24Q40 16 50 2Q74 4 70 20Q66 26 60 24ZM60 24L56 8', '#6fb84a', 3),
  // 毛抜き
  け: path('M50 8Q60 2 70 8L86 92L68 112L66 92L60 34L54 92L52 112L34 92Z', '#b9c6d0') + path('M42 72h10M68 72h10M41 80h12M67 80h12', 'none', 3) + path('M60 112q-6 -8 2 -18', 'none', 3)
};
const CODE = {
  た: { t: 'たぬきの てがみ。「た」を ぬくと よめるよ。', b: 'たぬきは「た・ぬき」。「た」を ぬいて よもう。' }, け: { t: 'けぬきの てがみ。「け」を ぬくと よめるよ。', b: 'けぬきは「け・ぬき」。「け」を ぬいて よもう。' },
  r: { t: 'さかだちの てがみ。さかさから よんでね。', b: 'おしりの じから、はんたいに よもう。' }, n: { t: 'ひとつ まえの じに なおすと、よめるよ。', b: 'したの ひょうで、ひとつ まえの じを さがそう。「い」なら「あ」だよ。' }
};
const spread = (w, c) => { const a = [...hira(w)], n = Math.max(2, a.length - 1), at = new Set(some(a.map((_, i) => i).concat(a.length), n)); return a.map((x, i) => (at.has(i) ? c : '') + x).join('') + (at.has(a.length) ? c : ''); };
const enc = (k, w) => k === 'r' ? back(hira(w)) : k === 'n' ? [...hira(w)].map(c => ROW[ROW.indexOf(c) + 1]).join('') : spread(w, k), fit = (k, w) => k === 'n' ? [...hira(w)].every(c => ROW.includes(c) && c !== 'わ') : k === 'r' ? easy(w) && back(hira(w)) !== hira(w) : !hira(w).includes(k);
// 同じ長さのことばを、まちがいの選択肢にする。足りなければ 1 字ちがいも使う
const like = (w, n) => { const a = words(x => x !== w && x.length === w.length); return some(a.length >= n ? a : words(x => x !== w && Math.abs(x.length - w.length) <= 2), n); };
const pics = (w, o, d, name = true) => { const c = choice([w, ...o].map(x => ({ ok: x === w, why: x, label: x, node: () => pic(x) })), d, true); c.el.classList.add('pics'); if (!name) c.el.classList.add('q0'); return c; };
function ango({ w, k, c, o }, l) {
  const h = host(CODE[k].t), art = SEAL[k] ? svg('0 0 120 120', SEAL[k], 'seal') : null;
  return { say: CODE[k].t, view: [h.view, el('div', { className: 'let' + (c.length > 8 ? ' long' : '') }, art, el('b', {}, c)), k === 'n' ? el('div', { className: 'row', ariaLabel: 'ごじゅうおんの ひょう' }, [...ROW].map(x => el('span', { className: c.includes(x) ? 'hit' : '' }, x))) : null].filter(Boolean),
    input: h.play(d => pics(w, o, d)), hint: () => CODE[k].b, ans: [P(`「${c}」は「${w}」！`)] };
}

// ---------- さかさ ----------
// 回文の 1 文字だけを変えて、回文でなくする
const bend = s => { for (;;) { const i = rnd(0, s.length - 1), c = ROW[rnd(0, 43)], t = s.slice(0, i) + c + s.slice(i + 1); if (t !== back(t)) return t; } };
const texts = (a, o, d, two) => choice([a, ...o].map(x => ({ ok: x === a, why: x, t: x })), d, two);
const SAKA = {
  // さかさの字から、絵を当てる
  w: { make: l => { const w = one(words(x => easy(x) && (l === 'e' ? x.length === 3 : x.length > 4) && hira(x) !== back(hira(x)))); return { w, o: like(w, 3) }; }, q: () => 'さかさから よむと、なにかな？', big: p => back(hira(p.w)), in: (p, d) => pics(p.w, p.o, d), hint: p => `はじめの じは「${hira(p.w)[0]}」に なるよ。`, ans: p => `「${back(hira(p.w))}」は「${hira(p.w)}」だね。` },
  // さかさに読むと別のことば
  r: { make: () => { const x = one(RV); return { w: x[0], o: some(RV.filter(y => y !== x && y[2].length === x[2].length || y !== x && x[2].length > 2), 2).map(y => y[2]) }; }, q: p => `${rv(p.w)[1]}を さかさから よむと、どうなる？`, big: p => p.w, in: (p, d) => choice([rv(p.w)[2], ...p.o].map(x => ({ ok: x === rv(p.w)[2], why: x, t: `${x}（${(RV.find(y => y[2] === x) || [0, 0, 0, ''])[3]}）` })), d), hint: p => `おしりの「${p.w.slice(-1)}」から よんで みよう。`, ans: p => `「${p.w}」→「${rv(p.w)[2]}」。${rv(p.w)[3]}に へんしん！` },
  // さかさに読んでも同じことば
  p: { make: () => { const w = one(PL); return { w, o: some(words(x => Math.abs(x.length - w.length) <= 1 && hira(x) !== back(hira(x)) && easy(x)), 2) }; }, q: () => 'さかさから よんでも、おなじ ことばは どれ？', in: (p, d) => texts(p.w, p.o, d), hint: w => `「${w}」を さかさから よむと「${back(w)}」。かわっちゃうね。`, ans: p => `「${p.w}」は、さかさから よんでも「${back(p.w)}」！`, why: 1 },
  s: { make: () => { const x = one(SN); let a = bend(x[0]), b = bend(x[0]); while (b === a) b = bend(x[0]); return { w: x[0], o: [a, b] }; }, q: () => 'さかさから よんでも、おなじ ぶんは どれ？', in: (p, d) => texts(p.w, p.o, d), hint: w => `「${w}」を さかさから よむと「${back(w)}」。かわっちゃうね。`, ans: p => `「${p.w}」。${(SN.find(x => x[0] === p.w) || ['', ''])[1]}。`, why: 1 },
  f: { make: () => { const w = one(SN)[0], k = [...w].map((_, i) => i).filter(i => i !== (w.length - 1) / 2), i = one(k); return { w, i, o: some([...new Set(ROW)].filter(c => c !== w[i]), 3) }; }, q: () => 'さかさから よんでも、おなじ ぶんに しよう。□は なに？', big: p => p.w.slice(0, p.i) + '□' + p.w.slice(p.i + 1), in: (p, d) => texts(p.w[p.i], p.o, d, true), hint: p => `□は、${p.i < p.w.length / 2 ? 'おしり' : 'はじめ'}から ${Math.min(p.i, p.w.length - 1 - p.i) + 1}ばんめの じと おなじだよ。`, ans: p => `「${p.w}」。${(SN.find(x => x[0] === p.w) || ['', ''])[1]}。` }
};
const rv = w => RV.find(x => x[0] === w) || RV[0];
function saka(p, l) { const t = SAKA[p.k], q = t.q(p), h = host(q); return { say: q, view: [h.view, t.big ? el('p', { className: 'big sk' }, t.big(p)) : null].filter(Boolean), input: h.play(d => t.in(p, d)), hint: w => t.hint(t.why ? w : p), ans: [P(t.ans(p))] }; }

// ---------- なかまはずれ ----------
// 「やさしい」は種類で分ける。どちらの仲間にも入りそうな組み合わせは出さない
const BASE = { a: 'fvgnwpty', b: 'fvgnwpta', f: 'anwptyl', v: 'anwptyl', g: 'nwptyl', n: 'afvgwph', w: 'afvgnhy', p: 'afvgnhy', h: 'anwpt' }, SKIP = { a: ['こうもり'], h: ['きのこ'], n: [], w: ['リュック'] };
const kind = k => words((w, c) => c === k && !(SKIP[k] || []).includes(w));
const NK = {
  c: { make: () => { const k = one(Object.keys(BASE)), x = one(kind(one([...BASE[k]]))); return { o: some(kind(k), 3), x }; }, q: () => 'ひとつだけ なかまじゃ ないのは どれ？', hint: p => `ほかの みっつは「${KN[WM[p.o[0]][2]]}」だよ。`, ans: p => `「${p.x}」だけ ちがうね。ほかは みんな「${KN[WM[p.o[0]][2]]}」。` },
  n: { make: () => { const n = rnd(2, 5), a = words(w => easy(w) && w.length === n), b = words(w => easy(w) && Math.abs(w.length - n) === 1); return { o: some(a, 3), x: one(b) }; }, q: () => 'ひとつだけ、じの かずが ちがうのは どれ？', hint: p => `ほかの みっつは ${p.o[0].length}もじだよ。`, ans: p => `「${p.x}」は ${p.x.length}もじ。ほかは ${p.o[0].length}もじ。` },
  f: { make: () => same(head), q: () => 'ひとつだけ、はじめの おとが ちがうのは どれ？', hint: p => `ほかの みっつは「${head(p.o[0])}」から はじまるよ。`, ans: p => `「${p.x}」は「${head(p.x)}」。ほかは「${head(p.o[0])}」から はじまるね。` },
  l: { make: () => same(tail), q: () => 'ひとつだけ、おわりの おとが ちがうのは どれ？', hint: p => `ほかの みっつは「${tail(p.o[0])}」で おわるよ。`, ans: p => `「${p.x}」は「${tail(p.x)}」。ほかは「${tail(p.o[0])}」で おわるね。` }
};
function same(f) { const g = {}; WD.forEach(([w]) => { if (!/ー$/.test(w)) (g[f(w)] = g[f(w)] || []).push(w); }); const k = one(Object.keys(g).filter(c => g[c].length > 2)); return { o: some(g[k], 3), x: one(WD.map(x => x[0]).filter(w => !/ー$/.test(w) && soft(f(w)) !== soft(k))) }; }
// 「むずかしい」は絵だけを見せ、1 回まちがえたら名前を出す
function nakama(p, l) { const t = NK[p.k], q = t.q(), h = host(q); let c; return { say: q, view: [h.view], input: h.play(d => { c = pics(p.x, p.o, (ok, w) => { c.el.classList.remove('q0'); d(ok, w); }, l === 'e'); return c; }), hint: () => t.hint(p), ans: [P(t.ans(p))] }; }

// ---------- なぞなぞ ----------
// R.z = { もんだい: 出した回数 }。まだ出していないものから順に出す
let deck = [];
const nz = q => NZ.find(x => x[1] === q) || NZ[0];
const deal = l => { deck = shuffle(NZ.filter(x => x[0] === l)).sort((a, b) => (R.z[a[1]] || 0) - (R.z[b[1]] || 0)).map(x => x[1]); };
function nazo({ q }) { const x = nz(q), h = host(x[1]), n = x[2].replace(/ /g, ''); return { say: x[1], view: [h.view], input: h.play(d => texts(x[2], x.slice(3, 5), (ok, w) => { if (ok) R.z[q] = (R.z[q] || 0) + 1; d(ok, w); })), hint: w => `「${w}」じゃ ないよ。こたえは ${n.length}もじで、「${n[0]}」から はじまるよ。`, ans: [P(`こたえは「${x[2]}」。${x[5]}`)] }; }

start({ key: 'kotoba-rec-v1', kana: true, step: ['nazo', 'siri', 'nara', 'ango', 'saka', 'naka'], modes: [
  { id: 'nazo', t: 'なぞなぞ', levels: LV, begin: deal, make: l => { if (!deck.length) deal(l); return { q: deck.shift() }; }, build: nazo },
  { id: 'siri', t: 'しりとり', levels: LV, make: maze, build: siri },
  { id: 'nara', t: 'ならべかえ', levels: LV, make: l => { const w = one(NARA[l]); return { w, o: mix(w) }; }, build: nara },
  { id: 'ango', t: 'あんごう', levels: LV, make: l => { const k = l === 'e' ? 'た' : one(['た', 'け', 'r', 'n', 'n']), w = one(words(x => fit(k, x) && (l === 'e' ? x.length < 5 && easy(x) : x.length > 2))); return { w, k, c: enc(k, w), o: like(w, 3) }; }, build: ango },
  { id: 'saka', t: 'さかさ', levels: LV, make: l => { const k = one(l === 'e' ? ['w', 'w', 'r', 'p'] : ['w', 's', 'f', 'f']); return { k, ...SAKA[k].make(l) }; }, build: saka },
  { id: 'naka', t: 'なかま', levels: LV, make: l => { const k = l === 'e' ? 'c' : one(['n', 'f', 'l']); return { k, ...NK[k].make() }; }, build: nakama }
], init() { for (const k of ['f', 'z']) if (!R[k] || typeof R[k] !== 'object') R[k] = {}; tomo(); } });
const del0 = $('del').onclick; $('del').onclick = e => { const b = e.currentTarget, armed = b.textContent.startsWith('もういちど'); if (armed) { R.f = {}; R.z = {}; open = ''; } del0.call(b, e); if (armed) tomo(); };
