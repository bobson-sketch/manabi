// ---------- 都道府県めぐり ----------
// [名前, 県庁所在地, 形, 範囲, 名札の場所, となりの番号, [[種類, 手がかり]]]。番号は 1 から（北海道が 1）
const PF = [null, .../*PREF*/[]];
const NM = i => PF[i][0], CAP = i => PF[i][1], ALL = Array.from({ length: 47 }, (_, i) => i + 1), SN = i => plain(NM(i)), range = (a, b) => ALL.slice(a - 1, b);
const RG = { t: ['北海道・東北', range(1, 7)], k: ['関東', range(8, 14)], c: ['中部', range(15, 23)], n: ['近畿', range(24, 30)], s: ['中国・四国', range(31, 39)], q: ['九州・沖縄', range(40, 47)] };
const rgOf = i => Object.values(RG).find(r => r[1].includes(i))[1], LV = [{ id: 'z', t: '全国' }, ...Object.entries(RG).map(([id, r]) => ({ id, t: r[0] }))], of = l => l === 'z' ? ALL : RG[l][1];
// 橋やトンネル、飛行機で行ける、海の向こうの県
const SEA = [[1, 2, '青函[せいかん]トンネル'], [12, 14, '東京湾[とうきょうわん]アクアライン'], [28, 36, '大鳴門橋[おおなるときょう]'], [33, 37, '瀬戸大橋[せとおおはし]'], [34, 38, 'しまなみ海道[かいどう]'], [35, 40, '関門[かんもん]トンネル'], [46, 47, '飛行機[ひこうき]']];
const way = (a, b) => (SEA.find(s => (s[0] === a && s[1] === b) || (s[0] === b && s[1] === a)) || [])[2], near = i => [...new Set([...PF[i][5], ...SEA.filter(s => s[0] === i || s[1] === i).map(s => s[0] === i ? s[1] : s[0])])].sort((a, b) => a - b);
function dist(a) { const d = { [a]: 0 }, q = [a]; for (const x of q) for (const y of near(x)) if (d[y] == null) { d[y] = d[x] + 1; q.push(y); } return d; }

// ---------- 地図 ----------
// 九州だけを大きく出すときは、沖縄を九州の右下に置く
const OKI = { x: 292, y: 1440 };
/* show: 見せる範囲の県、cls: { 番号: 色の名前 }、tag: 名前を書く県、tap(番号): 押したとき、dim: 範囲の外をうすくする */
function japan({ show = ALL, cls = {}, tag = [], tap, dim }) {
  const kyu = show.includes(47) && show.length < 20, ok = PF[47][3], dx = kyu ? OKI.x - ok[0] : 0, dy = kyu ? OKI.y - ok[1] : 0, box = i => { const b = PF[i][3]; return i === 47 ? [b[0] + dx, b[1] + dy, b[2] + dx, b[3] + dy] : b; };
  const B = show.map(box), m = show.length > 40 ? 12 : 26, x0 = Math.min(...B.map(b => b[0])) - m, y0 = Math.min(...B.map(b => b[1])) - m, w = Math.max(...B.map(b => b[2])) + m - x0, h = Math.max(...B.map(b => b[3])) + m - y0, u = Math.max(w, h * .9) / 400;
  const s = svg(`${x0} ${y0} ${w} ${h}`, ALL.map(i => `<path d="${PF[i][2]}" data-i="${i}" class="${cls[i] || ''}${dim && !show.includes(i) ? ' off' : ''}"${i === 47 && kyu ? ` transform="translate(${dx} ${dy})"` : ''}/>`).join('') + (show.includes(47) ? (() => { const b = box(47), g = 14 * Math.max(1, u * .5); return `<rect class="bx" x="${b[0] - g}" y="${b[1] - g}" width="${b[2] - b[0] + g * 2}" height="${b[3] - b[1] + g * 2}" stroke-width="${2 * u}"/>`; })() : '') + tag.map(i => { const c = PF[i][4], f = 17 * u; return `<text x="${c[0] + (i === 47 ? dx : 0)}" y="${c[1] + (i === 47 ? dy : 0) + f * .35}" font-size="${f.toFixed(1)}" stroke-width="${(f * .26).toFixed(1)}">${SN(i)}</text>`; }).join(''), 'jm' + (tap ? ' tap' : ''));
  if (tap) { s.removeAttribute('aria-hidden'); s.setAttribute('role', 'img'); s.setAttribute('aria-label', '地図'); s.onclick = e => {
    // 小さな県でも押せるように、海や線の上なら、いちばん近い県を選ぶ
    let i = +(e.target.dataset || {}).i; if (!i || !show.includes(i)) { const r = s.getScreenCTM().inverse(), x = e.clientX * r.a + r.e, y = e.clientY * r.d + r.f, c = show.map(k => { const q = PF[k][4]; return [Math.hypot(q[0] + (k === 47 ? dx : 0) - x, q[1] + (k === 47 ? dy : 0) - y), k]; }).sort((a, b) => a[0] - b[0])[0]; i = c[0] < 62 * u ? c[1] : 0; } if (i) tap(i); }; }
  return s;
}
const paint = (s, i, c) => { const p = s.querySelector(`path[data-i="${i}"]`); if (p) p.setAttribute('class', c); };
const shape = i => { const [a, b, c, d] = PF[i][3]; return svg(`${a - 4} ${b - 4} ${c - a + 8} ${d - b + 8}`, `<path d="${PF[i][2]}"/>`, 'sh'); };

// ---------- 正解した県をぬる ----------
// 1 回目で正解したら、その県に 1 つ足す。進行と保存は base.js がする
const win = (i, f) => d => { let miss = false; return f((ok, why) => { if (ok && !miss) { R.pf = R.pf || {}; R.pf[i] = (R.pf[i] || 0) + 1; } if (!ok) miss = true; d(ok, why); if (ok || miss) setTimeout(seiha, 0); }); };
const rank = n => !n ? 0 : n < 3 ? 1 : n < 6 ? 2 : 3;
let sel = 0;
const LG = { '--land': 'var(--land)', l1: 'light-dark(#ffd9b8,#9a6a44)', l2: 'light-dark(#ff8a5c,#e0764a)', l3: '#f5b301' };
function seiha() {
  const p = R.pf || {}, n = ALL.filter(i => (p[i] || 0) >= 3).length, g = ALL.filter(i => (p[i] || 0) >= 6).length, c = Object.fromEntries(ALL.map(i => [i, rank(p[i]) ? 'l' + rank(p[i]) : '']));
  $('seiha').replaceChildren(el('h2', { className: 'rb' }, tx(`せいは マップ ${n} / 47${g ? `（金色[きんいろ] ${g}）` : ''}`)), el('p', { className: 'lg' }, [['--land', 'まだ'], ['l1', '1回'], ['l2', 'せいは'], ['l3', '金色']].map(([k, t]) => el('span', {}, el('i', { style: `background:${LG[k]}` }), t))), japan({ cls: c, tap: i => { sel = i; seiha(); } }), sel ? card(sel) : el('p', {}, '県を押すと、カードが見られるよ。'), n === 47 ? el('p', { className: 'score', style: 'font-size:30px' }, '日本せいは、おめでとう！') : null);
}
const KIND = { R: '郷土料理[きょうどりょうり]', S: '日本一[にほんいち]', M: '場所[ばしょ]', K: '産業[さんぎょう]と 文化[ぶんか]', T: '地形[ちけい]など' };
function card(i) { const p = PF[i]; return el('div', { className: 'pc' }, el('h3', { className: 'rb' }, tx(p[0])), P(i === 13 ? `都庁[とちょう]の ある 所[ところ]：${p[1]}` : `${i === 1 ? '道庁' : i === 26 || i === 27 ? '府庁' : '県庁'}所在地[しょざいち]：${p[1]}`.replace('道庁', '道庁[どうちょう]').replace('府庁', '府庁[ふちょう]').replace('県庁', '県庁[けんちょう]')), el('ul', {}, Object.keys(KIND).map(k => { const a = p[6].filter(q => q[0] === k); return a.length ? el('li', {}, tx(`${KIND[k]}：${a.map(q => q[1]).join('、')}`)) : null; })), p[5].length ? P(`となり：${p[5].map(NM).join('、')}`) : P('となりの 県[けん]は ない。まわりは ぜんぶ 海[うみ]。')); }

// ---------- 問題 ----------
const others = (i, a, n = 3) => shuffle(a.filter(x => x !== i)).slice(0, n), names = (i, o, d, two = true) => choice([{ t: NM(i), ok: 1 }, ...o.map(x => ({ t: NM(x) }))], d, two);
const RY = { '北海道・東北': '北海道[ほっかいどう]・東北[とうほく]', 関東: '関東[かんとう]', 中部: '中部[ちゅうぶ]', 近畿: '近畿[きんき]', '中国・四国': '中国[ちゅうごく]・四国[しこく]', '九州・沖縄': '九州[きゅうしゅう]・沖縄[おきなわ]' };
const where = i => { const r = Object.values(RG).find(r => r[1].includes(i))[0], n = PF[i][5]; return n.length ? `${RY[r]}の 地方[ちほう]。${n.slice(0, 3).map(NM).join('と ')}の となりだよ。` : 'まわりが ぜんぶ 海[うみ]だよ。'; };
const fact = i => { const q = one(PF[i][6]); return P(`${NM(i)}の ${KIND[q[0]]}：${q[1]}`); };
// 1 つの手がかりから、問いの文を作る
const ASK = { R: t => `「${t}」は、どこの 郷土料理[きょうどりょうり]？`, S: t => `「${t}」の、日本一[にほんいち]の 産地[さんち]は どこ？`, M: t => `「${t}」が あるのは、どこ？`, K: t => `「${t}」で 知[し]られて いるのは、どこ？`, T: t => `「${t}」の ところは、どこ？` };
const CL = [{ id: 'z', t: 'ぜんぶ' }, { id: 'R', t: '郷土料理' }, { id: 'S', t: '日本一' }, { id: 'M', t: '場所' }, { id: 'K', t: '産業・文化' }];
// 県名とちがう名前の県庁所在地
const DIF = ALL.filter(i => i !== 13 && SN(i).slice(0, -1) !== plain(CAP(i)).slice(0, -1) && SN(i) !== '北海道' || i === 1);
const TRIP = [{ id: 'a', t: 'ちかい' }, { id: 'b', t: 'ふつう' }, { id: 'c', t: 'とおい' }], STEP = { a: [2, 3], b: [4, 6], c: [7, 20] };
start({ key: 'todofuken-rec-v1', kana: false, step: ['trip'], modes: [
  { id: 'map', t: 'ちず', levels: LV, make: l => ({ i: one(of(l)) }), build: ({ i }) => { let s; const r = rgOf(i); return { say: `${NM(i)}は、どこかな？`, view: [P(`「${NM(i)}」は どこ？ 地図[ちず]を おして こたえよう。`, 'q')], input: win(i, d => { let end = false; const out = el('div', {}, s = japan({ show: r, dim: 1, tap: k => { if (end) return; if (k !== i) paint(s, k, 'ng'); d(k === i, k); } })); return { el: out, lock: () => { end = true; out.replaceChildren(s = japan({ show: r, dim: 1, cls: { [i]: 'ok' }, tag: r })); } }; }), hint: k => `そこは ${NM(k)}。${NM(i)}は、${where(i)}`, ans: [fact(i)] }; } },
  { id: 'name', t: 'なまえ', levels: LV, make: l => ({ i: one(of(l)) }), build: ({ i }) => ({ say: '色のついたところは、どこかな？', view: [P('色[いろ]の ついた ところは、どこ？', 'q'), japan({ show: rgOf(i), dim: 1, cls: { [i]: 'hi' } })], input: win(i, d => names(i, others(i, rgOf(i)), d)), hint: () => where(i), ans: [fact(i)] }) },
  { id: 'shape', t: 'かたち', levels: LV, make: l => ({ i: one(of(l)) }), build: ({ i }, l) => ({ say: 'この形は、どこかな？', view: [P('この 形[かたち]は、どこ？', 'q'), shape(i)], input: win(i, d => names(i, others(i, l === 'z' ? ALL : of(l)), d)), hint: () => where(i), ans: [japan({ show: rgOf(i), dim: 1, cls: { [i]: 'ok' }, tag: [i] }), fact(i)] }) },
  { id: 'cap', t: '県庁', levels: [{ id: 'd', t: '名前がちがう県' }, { id: 'z', t: 'ぜんぶ' }], make: l => ({ i: one(l === 'd' ? DIF : ALL.filter(i => i !== 13)) }), build: ({ i }) => { const w = i === 1 ? '道庁[どうちょう]' : i === 26 || i === 27 ? '府庁[ふちょう]' : '県庁[けんちょう]'; return { say: `${NM(i)}の${plain(w)}があるのは、どこかな？`, view: [P(`${NM(i)}の ${w}が ある 市[し]は、どこ？`, 'q')], input: win(i, d => choice([{ t: CAP(i), ok: 1 }, ...shuffle([...new Set([...shuffle(DIF.filter(x => x !== i && rgOf(x) === rgOf(i))), ...shuffle(DIF.filter(x => x !== i))])].slice(0, 5)).slice(0, 3).map(x => ({ t: CAP(x) }))], d, true)), hint: () => `${[...plain(CAP(i))].length}文字[もじ]で、はじめの 読[よ]みは「${kanaOf(CAP(i))[0]}」だよ。`, ans: [P(`${NM(i)}の ${w}は、${CAP(i)}に ある。`), fact(i)] }; } },
  { id: 'clue', t: '名物', levels: CL, make: l => { const i = one(ALL.filter(x => l === 'z' || PF[x][6].some(q => q[0] === l))), a = PF[i][6].map((q, k) => [q, k]).filter(([q]) => l === 'z' || q[0] === l); return { i, t: one(a)[0][1] }; }, build: ({ i, t }) => { const q = PF[i][6].find(x => x[1] === t) || PF[i][6][0]; return { say: ASK[q[0]](q[1]), view: [P(ASK[q[0]](q[1]), 'q')], input: win(i, d => names(i, others(i, ALL.filter(x => !PF[i][5].includes(x))), d)), hint: () => where(i), ans: [japan({ show: rgOf(i), dim: 1, cls: { [i]: 'ok' }, tag: [i] }), P(`${KIND[q[0]]}：${q[1]}。${NM(i)}だよ。`)] }; } },
  { id: 'trip', t: 'たび', levels: TRIP, make: l => { const a = one(ALL), d = dist(a), b = one(ALL.filter(x => d[x] >= STEP[l][0] && d[x] <= STEP[l][1])); return b ? { a, b } : { a: 13, b: 27 }; }, build: ({ a, b }) => {
    const D = dist(b), best = D[a]; let path = [a]; const view = el('div', {}), list = el('div', { className: 'nx' }), tr = el('p', { className: 'tr' });
    const areaOf = () => [...new Set([...path.slice(-1), b, ...near(path[path.length - 1])])];
    return { say: `${NM(a)}から、${NM(b)}まで、となりの県をたどって行こう。`, view: [P(`${NM(a)}から ${NM(b)}まで、となりの 県[けん]を たどって 行[い]こう。`, 'q'), tr, view], input: d => {
      let end = false; const go = k => { if (end) return; path.push(k); tone([440 + path.length * 40]); if (k === b) { const n = path.length - 1; if (n > best + 3) { draw(); d(false, n); path = [a]; setTimeout(draw, 0); return; } end = true; draw(); d(true); return; } draw(); };
      function draw() { const c = path[path.length - 1], cls = { ...Object.fromEntries(near(c).map(x => [x, 'nb'])), ...Object.fromEntries(path.map(x => [x, 'via'])), [b]: end ? 'ok' : 'goal', ...(c === b ? {} : { [c]: 'now' }) };
        view.replaceChildren(japan({ show: end ? [...new Set([...path])] : areaOf(), cls, tag: [...new Set([c, b])], tap: end ? null : k => near(c).includes(k) && go(k) })); tr.replaceChildren(...path.flatMap((x, i) => [i ? '→' : '', el('b', { className: x === b ? 'g' : '' }, tx(NM(x)))])); if (!end) tr.append('→ …');
        list.replaceChildren(...(end ? [] : [...near(c).map(x => el('button', { on: () => go(x) }, tx(NM(x)), way(c, x) && !PF[c][5].includes(x) || way(c, x) ? el('small', {}, tx(way(c, x))) : null)), path.length > 1 ? el('button', { className: 'un', on: () => { path.pop(); draw(); } }, '1つもどる') : null].filter(Boolean))); }
      draw(); return { el: list, lock: () => { end = true; if (path[path.length - 1] !== b) { path = [a]; while (path[path.length - 1] !== b) path.push(near(path[path.length - 1]).find(x => D[x] === D[path[path.length - 1]] - 1)); } draw(); } }; },
      hint: n => `${n}回[かい]で ついたけれど、もっと 近[ちか]い 道[みち]が あるよ。地図[ちず]の 赤[あか]い ところを めざそう。`, get ans() { const n = path.length - 1; return [P(n <= best ? `${n}回[かい]で とうちゃく！ いちばん 近[ちか]い 道[みち]だよ。` : `${n}回[かい]で とうちゃく。いちばん 近[ちか]いと ${best}回[かい]で 行[い]けるよ。`), fact(b)]; } }; } }
], init() { if (!R.pf || typeof R.pf !== 'object') R.pf = {}; seiha(); } });
function kanaOf(t) { return String(t).replace(RB, '$2').replace(/ /g, ''); }
const del0 = $('del').onclick; $('del').onclick = e => { const b = e.currentTarget, armed = b.textContent.startsWith('もういちど'); if (armed) R.pf = {}; del0.call(b, e); if (armed) { sel = 0; seiha(); } };
