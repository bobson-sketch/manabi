// ---------- たしざん・ひきざん ----------
let showB = true; try { showB = localStorage.getItem('tashihiki-blocks') !== '0'; } catch (e) {}
// s: 箱ごとの ブロックの ならび（r 赤 / b 青 / 空）。おすと act(箱, 場所) で 変わる
function frames(s, act) {
  const f = el('div', { className: 'fr', hidden: !showB }), t = el('button', { className: 'tg', ariaPressed: showB, on: () => { showB = !showB; try { localStorage.setItem('tashihiki-blocks', showB ? '1' : '0'); } catch (e) {} f.hidden = !showB; t.textContent = showB ? 'ブロックを かくす' : 'ブロックを だす'; } }, showB ? 'ブロックを かくす' : 'ブロックを だす');
  const draw = () => f.replaceChildren(...s.map((b, i) => el('div', { className: 'bx' }, b.map((c, j) => c && act ? el('button', { className: c, ariaLabel: 'ブロック', on: () => { act(i, j); tone([620]); draw(); } }) : el('span', { className: c })))));
  draw(); return [f, t];
}
const fill = (n, c, size = 10) => Array.from({ length: size }, (_, i) => i < n ? c : '');
function addF(a, b) { // 右の 青を おすと、左の 箱の あいた ところへ うつる。左の 青を おすと もどる
  const s = [fill(a, 'r', a > 10 ? 20 : 10), fill(b, 'b')]; if (a === 10) s[0] = fill(10, 'r');
  return frames(s, (i, j) => { if (s[i][j] !== 'b') return; const o = 1 - i, e = s[o].indexOf(''); if (e < 0) return; s[i][j] = ''; s[o][e] = 'b'; if (i === 1) { const n = s[1].filter(Boolean).length; s[1] = fill(n, 'b'); } });
}
function subF(a) { const s = a > 10 ? [fill(10, 'r'), fill(a - 10, 'r')] : [fill(a, 'r')]; return frames(s, (i, j) => s[i][j] = s[i][j] === 'r' ? 'g' : 'r'); }
const eq = t => el('div', { className: 'big' }, t), N = (n, d) => number(n, d, '', 2);
const pick = (f, ok) => { for (;;) { const p = f(); if (ok(p)) return p; } };
start({ key: 'tashihiki-rec-v1', kana: true, step: ['ten', 'add', 'sub'], modes: [
  { id: 'ten', t: 'あと いくつ', levels: [{ id: 'a', t: '5を つくる' }, { id: 'b', t: '10を つくる' }], make: l => ({ a: rnd(l === 'a' ? 0 : 1, l === 'a' ? 5 : 9) }), build: ({ a }, l) => { const t = l === 'a' ? 5 : 10; return { say: `${a}は、あと いくつで ${t}かな？`, view: [P(`${a}は あと いくつで ${t}？`, 'q'), frames([fill(a, 'r', t)])], input: d => N(t - a, d), hint: () => 'はこの あいて いる ところを かぞえて みよう。', ans: [P(`${a} と ${t - a} で ${t}。`)] }; } },
  { id: 'add', t: 'たしざん', levels: [{ id: 'a', t: '10まで' }, { id: 'b', t: '20まで' }, { id: 'c', t: 'くりあがり' }],
    make: l => l === 'a' ? pick(() => ({ a: rnd(0, 9), b: rnd(0, 9) }), p => p.a + p.b <= 10 && p.a + p.b > 0 && (p.a && p.b || Math.random() < .25)) : l === 'b' ? pick(() => ({ a: rnd(10, 18), b: rnd(1, 9) }), p => p.a % 10 + p.b < 10) : pick(() => ({ a: rnd(2, 9), b: rnd(2, 9) }), p => p.a + p.b > 10),
    build: ({ a, b }, l) => ({ say: `${a} たす ${b} は、いくつ？`, view: [eq(`${a} + ${b}`), addF(a, b)], input: d => N(a + b, d), hint: () => l === 'c' ? `${a}は あと ${10 - a}で 10。あおい ブロックを ${10 - a}こ おして、あかい はこへ うつそう。` : l === 'b' ? `${a}は 10と ${a % 10}。${a % 10} + ${b} を さきに やろう。` : 'ブロックを ぜんぶ かぞえて みよう。',
      ans: l === 'c' ? [P(`${b}を ${10 - a}と ${b - 10 + a}に わける。`), P(`${a}と ${10 - a}で 10。10と ${a + b - 10}で ${a + b}。`)] : l === 'b' ? [P(a % 10 ? `${a % 10} + ${b} = ${a % 10 + b}。10と ${a % 10 + b}で ${a + b}。` : `10と ${b}で ${a + b}。`)] : [P(`${a} + ${b} = ${a + b}`), a && b ? null : P('0を たしても、かずは かわらないよ。')] }) },
  { id: 'sub', t: 'ひきざん', levels: [{ id: 'a', t: '10まで' }, { id: 'b', t: '20まで' }, { id: 'c', t: 'くりさがり' }],
    make: l => l === 'a' ? pick(() => ({ a: rnd(1, 10), b: rnd(0, 10) }), p => p.a >= p.b && (p.b && p.a !== p.b || Math.random() < .2)) : l === 'b' ? pick(() => ({ a: rnd(11, 19), b: rnd(1, 9) }), p => p.a % 10 >= p.b) : pick(() => ({ a: rnd(11, 18), b: rnd(2, 9) }), p => p.a % 10 < p.b),
    build: ({ a, b }, l) => ({ say: `${a} ひく ${b} は、いくつ？`, view: [eq(`${a} − ${b}`), subF(a)], input: d => N(a - b, d), hint: () => l === 'c' ? `${a}は 10と ${a - 10}。10の はこから ${b}こ おして、へらして みよう。` : l === 'b' ? `${a}は 10と ${a - 10}。${a - 10} − ${b} を さきに やろう。` : `ブロックを ${b}こ おすと へるよ。のこりは いくつ？`,
      ans: l === 'c' ? [P(`${a}を 10と ${a - 10}に わける。`), P(`10 − ${b} = ${10 - b}。${10 - b}と ${a - 10}で ${a - b}。`)] : l === 'b' ? [P(`${a - 10} − ${b} = ${a - 10 - b}。10と ${a - 10 - b}で ${a - b}。`)] : [P(`${a} − ${b} = ${a - b}`)] }) }
] });
