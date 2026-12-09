// ---------- おかね ----------
const C = { 1: [20, '#e3e6ea', '#8b939c', 0], 5: [22, '#e8c455', '#8f6c14', 1], 10: [23.5, '#cf8752', '#743c16', 0], 50: [21, '#d9dde2', '#7b848e', 1], 100: [22.6, '#d9dde2', '#6d7680', 0], 500: [26.5, '#ecd58c', '#8a6a1c', 0] };
function coin(v, k = 2.5) {
  const [mm, c, d, hole] = C[v], s = Math.round(mm * k), t = (y, f, x) => `<text x="50" y="${y}" font-size="${f}" fill="${d}">${x}</text>`;
  const face = hole ? `<circle cx="50" cy="50" r="13" fill="light-dark(#e2b47c,#6b4a2c)" stroke="${d}" stroke-width="2.5"/>` + (v === 5 ? t(29, 21, '五円') + t(86, 20, '5') : t(30, 23, '50') + t(86, 17, '円')) : t(v === 500 || v === 100 ? 61 : 64, v >= 100 ? 36 : 46, v) + t(84, 15, '円');
  const e = svg('0 0 100 100', `<circle cx="50" cy="50" r="48" fill="${c}" stroke="${d}" stroke-width="3"/><circle cx="50" cy="50" r="42" fill="none" stroke="${d}" stroke-opacity=".45" stroke-width="1.6"/>${face}`, 'coin');
  e.setAttribute('width', s); e.setAttribute('height', s); return e;
}
const sum = a => a.reduce((x, y) => x + y, 0), big = a => [...a].sort((x, y) => y - x);
const LV = [['a', '20えんまで'], ['b', '100えんまで'], ['c', '1000えんまで']].map(([id, t]) => ({ id, t }));
const KIND = { a: [1, 5, 10], b: [1, 5, 10, 50], c: [10, 50, 100, 500] }, MAX = { a: 20, b: 100, c: 1000 };
function pile(l) { // こまかすぎない おかねの 組
  for (;;) { const c = []; for (const v of KIND[l]) { const m = { a: { 1: 4, 5: 2, 10: 1 }, b: { 1: 4, 5: 1, 10: 4, 50: 1 }, c: { 10: 4, 50: 1, 100: 4, 500: 1 } }[l][v]; for (let i = rnd(0, m); i > 0; i--) c.push(v); } if (c.length >= 2 && c.length <= 9 && sum(c) <= MAX[l]) return big(c); }
}
const least = v => { const o = []; for (const c of [500, 100, 50, 10, 5, 1]) while (v >= c) { o.push(c); v -= c; } return o; };
const tray = (a, s, k) => el('div', { className: 'tray' + (s ? ' s' : '') }, a.map(v => coin(v, k)));
function steps(a) { const g = {}; a.forEach(v => g[v] = (g[v] || 0) + 1); return big(Object.keys(g).map(Number)).map(v => g[v] > 1 ? `${v}えんが ${g[v]}まいで ${v * g[v]}えん` : `${v}えん`).join('、'); }
const ITEM = { a: ['あめ🍬', 'どんぐり🌰', 'おはな🌼', 'はっぱ🍀', 'かいがら🐚'], b: ['りんご🍎', 'バナナ🍌', 'にんじん🥕', 'えんぴつ✏️', 'クッキー🍪', 'ドーナツ🍩', 'トマト🍅', 'おにぎり🍙'], c: ['ケーキ🍰', 'ほん📖', 'ボール⚽', 'ぶどう🍇', 'ラーメン🍜', 'ぬいぐるみ🧸', 'おすし🍣', 'えのぐ🎨'] };
const item = x => x.match(/^([ぁ-んァ-ンー]+)(.+)$/u).slice(1);
const shop = (i, v) => el('div', { className: 'shop' }, el('i', { className: 'em' }, item(i)[1]), el('b', {}, v + 'えん'));
function pay(l, v) {
  return done => {
    let a = []; const t = el('div', { className: 'tray' }), ok = el('button', { className: 'bt', style: 'background:var(--go);color:var(--got)', on: () => done(sum(a) === v, sum(a)) }, 'はらう');
    const show = () => { t.replaceChildren(...(a.length ? a.map((c, i) => el('button', { ariaLabel: c + 'えんを もどす', on: () => { if (w.hidden) return; a.splice(i, 1); show(); } }, coin(c))) : [el('p', {}, 'したの おかねを おしてね')])); ok.disabled = !a.length; clr.disabled = !a.length; };
    const w = el('div', { className: 'wal' }, big([...new Set([...KIND[l], ...(l === 'b' ? [100] : [])])]).map(c => el('button', { ariaLabel: c + 'えん', on: () => { if (a.length < 14) { a = big([...a, c]); tone([700 + c % 7 * 30]); show(); } } }, coin(c))));
    const clr = el('button', { className: 'bt', on: () => { a = []; show(); } }, 'ぜんぶ もどす'), r = el('div', { className: 'r2' }, clr, ok); show();
    return { el: el('div', {}, t, w, r), lock: () => { if (sum(a) !== v) { a = least(v); show(); } w.hidden = r.hidden = true; } };
  };
}
start({ key: 'okane-rec-v1', kana: true, step: ['count', 'pay', 'more', 'change'], modes: [
  { id: 'count', t: 'いくら？', levels: LV, make: l => ({ c: pile(l) }), build: ({ c }) => ({ say: 'ぜんぶで いくらかな？', view: [P('ぜんぶで いくら？', 'q'), tray(c)], input: d => number(sum(c), d, 'えん', 4), hint: () => `おおきい おかねから かぞえよう。まず ${c[0]}えんが ${c.filter(x => x === c[0]).length}まい あるね。`, ans: [P(steps(c) + '。'), P(`あわせて ${sum(c)}えん。`)] }) },
  { id: 'pay', t: 'はらおう', levels: LV, make: l => ({ i: rnd(0, ITEM[l].length - 1), v: l === 'a' ? rnd(2, 19) : l === 'b' ? rnd(11, 99) : rnd(11, 99) * 10 }), build: ({ i, v }, l) => ({ say: `${item(ITEM[l][i])[0]}は ${v}円です。ちょうど はらってね。`, view: [P('ちょうどの おかねを だそう', 'q'), shop(ITEM[l][i], v)], input: pay(l, v), hint: t => t < v ? `いま ${t}えん。あと すこし たりないよ。` : `いま ${t}えん。すこし おおいよ。おかねを おすと もどせるよ。`, ans: [P(`${v}えんは、いちばん すくない まいすうだと ${least(v).length}まい。`), tray(least(v), 1, 1.9)] }) },
  { id: 'more', t: 'どっち？', levels: LV, make: l => { for (;;) { const a = pile(l), b = pile(l); if (sum(a) !== sum(b) && a.length <= 6 && b.length <= 6 && (Math.random() < .3 || (sum(a) > sum(b)) !== (a.length > b.length))) return { a, b }; } }, build: ({ a, b }) => ({ say: 'おおいのは どっちかな？', view: [P('おかねが おおいのは どっち？', 'q')], input: d => choice([a, b].map(c => ({ ok: sum(c) === Math.max(sum(a), sum(b)), label: c.join('えんと') + 'えん', node: () => tray(c, 0, 2) })), d, true), hint: () => 'まいすうじゃなくて、なんえんかを くらべよう。', ans: [P(`${sum(a)}えんと ${sum(b)}えん。おおいのは ${Math.max(sum(a), sum(b))}えん。`), a.length > b.length === sum(a) > sum(b) ? null : P('まいすうが おおくても、おかねが おおいとは かぎらないよ。')] }) },
  { id: 'change', t: 'おつり', levels: [{ id: 'a', t: '10えんで かう' }, { id: 'b', t: '100えんで かう' }], make: l => { const n = rnd(1, 9); return { i: n % 5, v: l === 'a' ? n : n * 10 }; }, build: ({ i, v }, l) => { const m = l === 'a' ? 10 : 100; return { say: `${v}円の ものを かって、${m}円玉を だしました。おつりは いくらかな？`, view: [P(`${m}えんを だすと、おつりは いくら？`, 'q'), shop(ITEM[l][i], v), tray([m], 1)], input: d => number(m - v, d, 'えん', 3), hint: () => `${m}えんは ${m / 10}えんが 10こ。そこから ${v}えんを とると、いくら のこるかな？`, ans: [P(`${m} − ${v} = ${m - v}。おつりは ${m - v}えん。`), tray(least(m - v), 1, 1.9)] }; } }
] });
