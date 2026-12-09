// ---------- せかいの こっき ----------
// k [コード, なまえ, 州, 段階, もよう, ほしの数, はなし]、s そっくりな組、x 絵文字では見分けられない組
const { k: KU, s: SET, x: NEVER } = /*DATA*/{};
const KM = Object.fromEntries(KU.map(a => [a[0], a])), ALL = KU.map(a => a[0]), NM = c => KM[c][1];
const ZN = { A: 'アジア', E: 'ヨーロッパ', F: 'アフリカ', N: 'きたアメリカ', S: 'みなみアメリカ', O: 'オセアニア' };
const zone = c => KM[c][2] === 'X' ? 'アジアと ヨーロッパに またがる' : ZN[KM[c][2]];
// コードの 2 文字を、国旗の絵文字にする
const fl = c => String.fromCodePoint(...[...c].map(x => 0x1F1E6 + x.charCodeAt(0) - 65));
const flag = (c, cls) => el('span', { className: 'fl ' + cls, role: 'img', ariaLabel: 'はた' }, fl(c));
const LV = [{ id: 'a', t: 'よく みる くに' }, { id: 'b', t: 'もっと' }, { id: 'c', t: 'ぜんぶ' }], pool = l => ALL.filter(c => KM[c][3] <= l);
const got = c => R.kc[c] || 0;
// まだ あつめて いない くにを 多めに出す
const pick = a => { const n = a.filter(c => !got(c)); return one(n.length && Math.random() < .6 ? n : a); };
const clash = (a, b) => NEVER.some(([x, y]) => (x === a && y === b) || (x === b && y === a)), twin = (a, b) => SET.some(g => g.includes(a) && g.includes(b));
// ちがう 答え。「ぜんぶ」では 同じ州から 2 つ選んで むずかしくする。そっくりな はたは「ぜんぶ」だけ
function others(c, l, n = 3) {
  const p = shuffle(pool(l).filter(x => x !== c && !clash(x, c) && (l === 'c' || !twin(x, c)))), o = [];
  for (const x of [...(l === 'c' ? p.filter(x => KM[x][2] === KM[c][2]).slice(0, 2) : []), ...p]) if (o.length < n && !o.includes(x) && !o.some(y => clash(x, y))) o.push(x);
  return o;
}
// 見分けられない 2 つを いっしょに しないで n こ選ぶ
const apart = (a, n) => a.reduce((o, x) => o.length < n && !o.some(y => clash(x, y)) ? [...o, x] : o, []);
const flags = (c, o, d) => choice([{ ok: 1, node: () => flag(c, 'fo') }, ...o.map(x => ({ why: x, node: () => flag(x, 'fo') }))], d, true);
function card(c) {
  const a = KM[c];
  return el('div', { className: 'kc' }, flag(c, 'fm'), el('div', {}, el('h3', {}, NM(c)), el('p', { className: 'z' }, `${zone(c)}の くに`)), a[6] ? P(a[6], 'tx') : null);
}

// ---------- こっき ずかん ----------
// R.kc = { コード: 1 回目で正解した数 }。1 で色がつき、3 で金の わく
let sel = '', nu = '';
const win = (c, f) => d => { let miss = false; return f((ok, why) => { if (ok && !miss) { R.kc[c] = (R.kc[c] || 0) + 1; if (R.kc[c] === 1) nu = c; } if (!ok) miss = true; d(ok, why); if (ok) setTimeout(zukan, 0); }); };
const opened = new Set();
function zukan() {
  const n = ALL.filter(got).length, g = ALL.filter(c => got(c) >= 3).length;
  $('zukan').replaceChildren(...[el('h2', {}, `こっき ずかん ${n} / ${ALL.length}`), el('p', { className: 'lg' }, `1かいめで せいかいすると、いろが つくよ。3かいで きんの わく${g ? `（いま ${g}こ）` : ''}。`),
    sel ? got(sel) ? card(sel) : el('div', { className: 'kc' }, flag(sel, 'fm off'), el('div', {}, el('h3', {}, '？')), P('まだ みつけて いない くに。もんだいで せいかいすると、なまえが わかるよ。', 'tx')) : null,
    ...[...Object.keys(ZN), 'X'].map(z => { const a = ALL.filter(c => KM[c][2] === z), d = el('details', { open: opened.has(z) }, el('summary', {}, `${z === 'X' ? 'アジアと ヨーロッパに またがる' : ZN[z]} ${a.filter(got).length} / ${a.length}`),
      el('div', { className: 'zg' }, a.map(c => el('button', { className: (got(c) ? got(c) >= 3 ? 'g3' : 'g1' : '') + (c === nu ? ' nu' : '') + (c === sel ? ' on' : ''), ariaLabel: got(c) ? NM(c) : 'まだ', on: () => { sel = c; opened.add(z); zukan(); $('zukan').scrollIntoView({ block: 'start', behavior: 'smooth' }); } }, fl(c)))));
      d.ontoggle = () => d.open ? opened.add(z) : opened.delete(z); return d; }),
    n === ALL.length ? el('p', { className: 'score', style: 'font-size:28px' }, 'せかい いっしゅう、おめでとう！') : null].filter(Boolean));
}

// ---------- もんだい ----------
const TQ = { H: 'ほしが ある', T: 'つきが ある', S: 'たいようが ある', B: 'とりが いる', I: 'いきものが いる', P: 'はっぱや きが ある', X: 'じゅうじが ある', M: 'ちずが ある', W: 'もじが かいて ある' };
const has = (c, t) => { const g = KM[c][4]; return t === 'I' ? /[BA]/.test(g) : g.includes(t); }, clean = c => KM[c][4][0] !== '!';
const big = z => one(ALL.filter(c => KM[c][2] === z && KM[c][3] === 'a'));
start({ key: 'kokki-rec-v1', kana: true, step: ['name', 'flag', 'mark', 'kazu', 'doko'], modes: [
  { id: 'name', t: 'なまえ', levels: LV, make: l => ({ c: pick(pool(l)) }), build: ({ c }, l) => ({ say: 'この はたは、どこの くにかな？', view: [P('この はたは、どこの くに？', 'q'), flag(c, 'fq')],
    input: win(c, d => choice([{ t: NM(c), ok: 1 }, ...others(c, l).map(x => ({ t: NM(x), why: x }))], d, true)), hint: x => `「${NM(x)}」の はたは ${fl(x)}。こたえは ${zone(c)}の くにだよ。`, ans: [card(c)] }) },
  { id: 'flag', t: 'はた', levels: LV, make: l => ({ c: pick(pool(l)) }), build: ({ c }, l) => ({ say: `${NM(c)}の はたは、どれかな？`, view: [P(`「${NM(c)}」の はたは どれ？`, 'q')],
    input: win(c, d => flags(c, others(c, l), d)), hint: x => `それは「${NM(x)}」の はた。こたえは ${zone(c)}の くにだよ。`, ans: [card(c)] }) },
  { id: 'twin', t: 'そっくり', levels: [{ id: 'a', t: 'そっくり' }], make: () => { const g = one(SET); return { c: one(g), g }; }, build: ({ c, g }) => ({ say: `そっくりな はた。${NM(c)}は、どれかな？`, view: [P(`そっくりな はた。「${NM(c)}」は どれ？`, 'q')],
    input: win(c, d => flags(c, shuffle(g.filter(x => x !== c)).slice(0, 3), d)), hint: x => `それは「${NM(x)}」の はた。いろの ならびや しるしを よく くらべて みよう。`,
    ans: [el('div', { className: 'cmp' }, g.map(x => el('div', { className: x === c ? 'me' : '' }, flag(x, 'fs'), el('small', {}, NM(x))))), card(c)] }) },
  { id: 'mark', t: 'もよう', levels: [{ id: 'a', t: 'やさしい' }, { id: 'b', t: 'むずかしい' }], make: () => {
    // 答えの多い「ほし」ばかりに ならないよう、半分は もようから選ぶ
    if (Math.random() < .5) { const t = one(Object.keys(TQ)); return { t, c: one(ALL.filter(x => has(x, t))) }; }
    const c = one(ALL.filter(x => Object.keys(TQ).some(t => has(x, t)))); return { t: one(Object.keys(TQ).filter(t => has(c, t))), c }; },
    build: ({ t, c }, l) => { const plain = shuffle(ALL.filter(x => KM[x][4] === '-')), o = apart(l === 'a' ? plain : [...shuffle(ALL.filter(x => clean(x) && KM[x][4] !== '-' && !has(x, t))).slice(0, 2), ...plain], 3);
      return { say: `${TQ[t]}はたは、どれかな？`, view: [P(`${TQ[t]} はたは どれ？`, 'q')], input: win(c, d => flags(c, o, d)), hint: x => `それは「${NM(x)}」の はた。${TQ[t]}かな？ よく みて みよう。`, ans: [P(`${TQ[t]}のは「${NM(c)}」の はた。`), card(c)] }; } },
  { id: 'kazu', t: 'かぞえる', levels: [{ id: 'a', t: '6こ まで' }, { id: 'b', t: 'ぜんぶ' }], make: l => ({ c: one(ALL.filter(x => KM[x][5] && (l === 'b' || KM[x][5] <= 6))) }), build: ({ c }) => ({ say: 'この はたの ほしは、いくつかな？', view: [P('ほしは いくつ？', 'q'), flag(c, 'fq')],
    input: win(c, d => number(KM[c][5], d, 'こ', 2)), hint: n => n > KM[c][5] ? 'すこし おおいよ。ゆびで おさえながら かぞえて みよう。' : 'すこし すくないよ。ちいさい ほしも あるよ。', ans: [P(`ほしは ${KM[c][5]}こ。`), card(c)] }) },
  { id: 'doko', t: 'どこ？', levels: LV, make: l => ({ c: pick(pool(l).filter(x => KM[x][2] !== 'X')) }), build: ({ c }) => { const b = big(KM[c][2]), s = b === c ? ALL.find(x => x !== c && KM[x][2] === KM[c][2] && KM[x][3] === 'a') : b;
    return { say: `${NM(c)}は、どこに ある くにかな？`, view: [P(`「${NM(c)}」は どこに ある くに？`, 'q'), flag(c, 'fq')], input: win(c, d => choice(Object.entries(ZN).map(([z, t]) => ({ t, ok: KM[c][2] === z })), d, true)), hint: () => `「${NM(s)}」と おなじ ところに あるよ。`, ans: [card(c)] }; } }
], init() { if (!R.kc || typeof R.kc !== 'object') R.kc = {}; zukan(); } });
const del0 = $('del').onclick; $('del').onclick = e => { const b = e.currentTarget, armed = b.textContent.startsWith('もういちど'); if (armed) R.kc = {}; del0.call(b, e); if (armed) { sel = nu = ''; zukan(); } };
