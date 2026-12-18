// ---------- ぽよの しま ----------
KANA = true;
const KEY = 'shima-rec-v1', N = 9, MAXH = 6, HW = 40, HH = 20, ZH = 24, COST = 3;
// ブロック [なまえ, 上, 左, 右, しゅるい]。g 地面（1だんめなら ぬりかえる）、w 水（地面だけ）、b つむ、f かざり（上に のせられない）
const BK = {
  g: ['くさ', '#9be07a', '#6cbf55', '#58a845', 'g'], s: ['すな', '#ffe9a8', '#f0cf7e', '#e2bd68', 'g'], d: ['はたけ', '#c98f5a', '#a8713f', '#946234', 'g'], w: ['みず', '#7fd3f5', '#5fbde8', '#4fb0dc', 'w'],
  k: ['いた', '#f2c48a', '#d9a066', '#c48a50', 'b'], i: ['いし', '#dfe3e8', '#b8c0cc', '#a2acba', 'b'], r: ['れんが', '#ff9a7a', '#e0705a', '#c85e4a', 'b'], h: ['はっぱ', '#7fd88a', '#5cbf6a', '#4aa85a', 'b'], y: ['きいろの ブロック', '#ffe066', '#f2c53c', '#e0b02a', 'b'],
  fr: ['あかい はな', '#ff6a7a', '', '', 'f'], fy: ['きいろい はな', '#ffd23c', '', '', 'f'], fb: ['あおい はな', '#6fa8ff', '', '', 'f'], t: ['き', '#5cbf6a', '', '', 'f']
};
const START = ['g', 's', 'd', 'w', 'k', 'fr', 'fy', 't'], SHOP = ['r', 'i', 'fb', 'h', 'y'];
// しまの なかま。島が 広がると ふえる
const FR = [['ぽよ', '#8fd8f0', '#6fbfe0'], ['もも', '#ffb8cc', '#f09ab4'], ['きぃ', '#ffe27a', '#f2c84a'], ['りいふ', '#a8e890', '#86d070'], ['るり', '#c8b0f8', '#ab90ec']];
const kind = k => BK[k][4], idx = (x, y) => y * N + x, xy = i => [i % N, Math.floor(i / N)];

// ---------- 記録 ----------
// c: 81 マスの ブロックの つみかさね（下から。null は 海）、st: ほし、u: つかえる ブロック、q: いまの おねがい、d: { 日付: かなえた数 }、p: なかまの いる マス、lv: 1 か 3
const fresh = () => { const c = Array(N * N).fill(null); for (let y = 2; y <= 6; y++) for (let x = 2; x <= 6; x++) c[idx(x, y)] = ['g']; c[idx(2, 2)].push('t'); c[idx(6, 3)].push('fy'); return { s: true, lv: 0, c, st: 0, u: [...START], q: null, d: {}, n: 0, p: [idx(4, 4)], lt: '', fc: 1 }; };
R = fresh();
const okR = v => v && Array.isArray(v.c) && v.c.length === N * N && Array.isArray(v.u) && v.d && typeof v.d === 'object';
try { for (const k of [KEY, KEY + '.bak']) { let v; try { v = JSON.parse(localStorage.getItem(k)); } catch (e) {} if (okR(v)) { R = { ...R, ...v }; break; } } } catch (e) {}
R.c = R.c.map(c => Array.isArray(c) && c.length && c.every(k => BK[k]) ? c : null); R.u = R.u.filter(k => BK[k]);
const save = () => { try { const o = localStorage.getItem(KEY), n = JSON.stringify(R); if (o === n) return; if (o) localStorage.setItem(KEY + '.bak', o); localStorage.setItem(KEY, n); } catch (e) {} };
const land = i => !!R.c[i], lands = () => R.c.reduce((a, c, i) => c ? [...a, i] : a, []), top = i => R.c[i][R.c[i].length - 1];
const stackN = i => R.c[i].filter((k, j) => j > 0 && kind(k) !== 'f').length, near = i => { const [x, y] = xy(i); return [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < N && b < N).map(([a, b]) => idx(a, b)); };

// ---------- 絵 ----------
const Pz = (u, v, z) => [(u - v) * HW, (u + v) * HH - z * ZH], pt = a => a.map(p => Pz(...p).map(n => +n.toFixed(1)).join(' ')).join('L');
const poly = (a, f, x = '') => `<path d="M${pt(a)}Z" fill="${f}"${x}/>`, line = (a, c, w) => `<path d="M${pt(a)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const C0 = (x, y, r, f) => `<circle cx="${+x.toFixed(1)}" cy="${+y.toFixed(1)}" r="${r}" fill="${f}"/>`, E0 = (x, y, a, b, f) => `<ellipse cx="${+x.toFixed(1)}" cy="${+y.toFixed(1)}" rx="${a}" ry="${b}" fill="${f}"/>`;
const box = (u0, v0, u1, v1, z0, z1, [t, l, r], hl = 1) => poly([[u0, v1, z1], [u1, v1, z1], [u1, v1, z0], [u0, v1, z0]], l) + poly([[u1, v0, z1], [u1, v1, z1], [u1, v1, z0], [u1, v0, z0]], r) + poly([[u0, v0, z1], [u1, v0, z1], [u1, v1, z1], [u0, v1, z1]], t) + (hl ? line([[u0, v1, z1], [u0, v0, z1], [u1, v0, z1]], 'rgba(255,255,255,.55)', 2) : '');
const col3 = k => BK[k].slice(1, 4), hsh = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
// 1 マスの つみかさね。u, v は 見た目の 座標、id は マスの 番号（模様を ずらす ため）
function column(u, v, col, id, isNew) {
  let s = '', z = 0;
  col.forEach((k, j) => {
    const last = j === col.length - 1, nw = isNew && last ? ['<g class="pop">', '</g>'] : ['', ''];
    let b = '';
    if (kind(k) === 'w') { b = box(u, v, u + 1, v + 1, z, z + .78, col3(k), 0) + line([[u + .25, v + .55, z + .78], [u + .45, v + .45, z + .78]], '#e6f8ff', 2.4) + line([[u + .55, v + .3, z + .78], [u + .72, v + .22, z + .78]], '#e6f8ff', 2.4); z += .78; }
    else if (kind(k) !== 'f') {
      b = box(u, v, u + 1, v + 1, z, z + 1, col3(k)); z += 1;
      const next = col[j + 1];
      if (k === 'd' && (!next || kind(next) === 'f')) b += [.28, .5, .72].map(q => line([[u + .12, v + q, z], [u + .88, v + q, z]], '#8a5a2c', 2.4)).join('') + [.28, .72].map(q => [.3, .7].map(p => { const [x, y] = Pz(u + p, v + q, z); return E0(x - 4, y - 5, 4.6, 2.4, '#5fc35a') + E0(x + 4, y - 5, 4.6, 2.4, '#5fc35a'); }).join('')).join('');
      if (k === 'g' && !next) b += [0, 1].map(n => { const [x, y] = Pz(u + .2 + hsh(id, n) * .6, v + .2 + hsh(n, id) * .6, z); return `<path d="M${(x - 4).toFixed(1)} ${y.toFixed(1)}l2 -6l2 6l2 -5l2 5" fill="none" stroke="#6cbf55" stroke-width="1.8" stroke-linejoin="round"/>`; }).join('');
      if (k === 's' && !next) b += [0, 1, 2].map(n => { const [x, y] = Pz(u + .2 + hsh(id, n + 3) * .6, v + .2 + hsh(n + 3, id) * .6, z); return C0(x, y, 1.8, '#e0c070'); }).join('');
      if (k === 'k') b += line([[u, v + 1, z - .5], [u + 1, v + 1, z - .5]], 'rgba(150,90,40,.35)', 1.6) + line([[u + 1, v, z - .5], [u + 1, v + 1, z - .5]], 'rgba(150,90,40,.35)', 1.6);
      if (k === 'r') b += [.33, .66].map(q => line([[u, v + 1, z - q], [u + 1, v + 1, z - q]], 'rgba(255,240,230,.6)', 1.6) + line([[u + 1, v, z - q], [u + 1, v + 1, z - q]], 'rgba(255,240,230,.5)', 1.6)).join('') + line([[u + .5, v + 1, z], [u + .5, v + 1, z - .33]], 'rgba(255,240,230,.6)', 1.6) + line([[u + .25, v + 1, z - .33], [u + .25, v + 1, z - .66]], 'rgba(255,240,230,.6)', 1.6);
      if (k === 'i') b += line([[u + .2, v + 1, z - .3], [u + .45, v + 1, z - .5]], 'rgba(120,130,150,.5)', 1.6) + line([[u + 1, v + .3, z - .6], [u + 1, v + .6, z - .4]], 'rgba(120,130,150,.5)', 1.6);
    } else if (k === 't') {
      b = box(u + .4, v + .4, u + .6, v + .6, z, z + 1, ['#e8b070', '#c98a4e', '#b07840'], 0) + box(u + .1, v + .1, u + .9, v + .9, z + 1, z + 2.3, ['#6fd07a', '#4fb062', '#3f9a52']) + box(u + .28, v + .28, u + .72, v + .72, z + 2.3, z + 3, ['#6fd07a', '#4fb062', '#3f9a52']);
      const [x, y] = Pz(u + .3, v + .9, z + 1.8); b += C0(x, y, 3.2, '#ff5a5a') + C0(x + 16, y + 6, 3.2, '#ff5a5a');
    } else { const c = BK[k][1]; b = [[.3, .35], [.68, .4], [.45, .7]].map(([p, q], n) => { const [x, y] = Pz(u + p, v + q, z); return `<path d="M${x.toFixed(1)} ${y.toFixed(1)}v-9" stroke="#3f9a3f" stroke-width="2.2"/>` + [0, 1, 2, 3, 4].map(a => C0(x + 4.2 * Math.cos(a * 1.257), y - 11 + 4.2 * Math.sin(a * 1.257), 3.4, c)).join('') + C0(x, y - 11, 2.4, n === 1 && k === 'fy' ? '#ff9a3c' : '#fff6b0'); }).join(''); }
    s += nw[0] + b + nw[1];
  });
  return s;
}
// ぽよ。100×100、足もとが 50 95
const poyo = (c, d, face = 0) => E0(50, 95, 24, 6, 'rgba(0,0,0,.15)') + `<path d="M50 22Q48 10 54 4" fill="none" stroke="#4f9a3f" stroke-width="3" stroke-linecap="round"/><path d="M53 8Q64 -2 74 6Q64 16 53 8Z" fill="#7fd06a"/><path d="M50 12Q38 2 28 10Q38 18 50 12Z" fill="#9be07a"/><path d="M50 22Q82 22 86 62Q88 94 50 94Q12 94 14 62Q18 22 50 22Z" fill="${c}"/><path d="M24 52Q26 30 46 28Q32 36 30 54Z" fill="rgba(255,255,255,.6)"/>` + E0(36, 94, 9, 4, d) + E0(64, 94, 9, 4, d) + E0(20, 66, 5, 7, c) + E0(80, 66, 5, 7, c)
  + (face === 1 ? '<path d="M33 58Q39 52 45 58M55 58Q61 52 67 58" fill="none" stroke="#26303c" stroke-width="4" stroke-linecap="round"/><path d="M42 66Q50 78 58 66Z" fill="#e85a6a"/>' : E0(39, 58, 5, 6.5, '#26303c') + E0(61, 58, 5, 6.5, '#26303c') + C0(40.6, 55.6, 1.8, '#fff') + C0(62.6, 55.6, 1.8, '#fff') + '<path d="M45 66Q50 72 55 66Z" fill="#e85a6a"/>') + E0(29, 67, 5.5, 3.4, 'rgba(255,120,150,.5)') + E0(71, 67, 5.5, 3.4, 'rgba(255,120,150,.5)');
// 手札の 小さな 絵
function icon(k) {
  if (k === 'del') return '<svg viewBox="0 0 46 42" aria-hidden="true"><path d="M8 28L24 12L38 26L26 38H14Z" fill="#ff9db0"/><path d="M8 28L18 18L30 30L26 38H14Z" fill="#fff"/><path d="M8 28L24 12L38 26L26 38H14Z" fill="none" stroke="#5a4a52" stroke-width="2.4" stroke-linejoin="round"/></svg>';
  if (k === 'ex') return '<svg viewBox="0 0 46 42" aria-hidden="true"><path d="M23 30L41 21L23 12L5 21Z" fill="#c8f0ff" stroke="#3f9acf" stroke-width="2" stroke-dasharray="4 3"/><path d="M23 4V26M12 15H34" stroke="#2fa84f" stroke-width="5" stroke-linecap="round"/></svg>';
  const o = Pz(0, 0, 0), s = kind(k) === 'f' ? column(0, 0, ['g', k], 7) : column(0, 0, [k], 7);
  return `<svg viewBox="${-HW - 2} ${kind(k) === 'f' && k === 't' ? -ZH * 4.2 : -ZH - 22} ${HW * 2 + 4} ${k === 't' ? ZH * 4.2 + HH * 2 + 4 : ZH + HH * 2 + 26}" aria-hidden="true">${s}</svg>`;
}

// ---------- しまの 絵 ----------
let rot = 0, tool = 'g', fresh1 = -1, sel = null, msgT = '';
const view = (x, y) => [[x, y], [N - 1 - y, x], [N - 1 - x, N - 1 - y], [y, N - 1 - x]][rot];
const isl = el('div', { className: 'isl' }), ms = el('p', { className: 'ms', ariaLive: 'polite' }), rqBox = el('div'), palBox = el('div', { className: 'pal' }), shopBox = el('div');
const exCand = () => tool !== 'ex' ? [] : R.c.map((c, i) => !c && near(i).some(land) ? i : -1).filter(i => i >= 0);
function paint() {
  const cs = lands(), ex = exCand(), all = [...cs.map(i => [i, 0]), ...ex.map(i => [i, 1])].map(([i, e]) => { const [u, v] = view(...xy(i)); return { i, e, u, v }; }).sort((a, b) => a.u + a.v - b.u - b.v || a.u - b.u);
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const { i, e, u, v } of all) { const h = e ? 0 : R.c[i].length + (R.c[i].includes('t') ? 2 : 0) + (R.p.includes(i) ? 2.6 : 0); for (const [a, b] of [[u, v], [u + 1, v], [u, v + 1], [u + 1, v + 1]]) for (const z of [0, h]) { const [px, py] = Pz(a, b, z); x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); } }
  const pad = 30; x0 -= pad; x1 += pad; y0 -= pad + 36; y1 += pad; let w = x1 - x0, h = y1 - y0; if (h < w * .86) { y0 -= (w * .86 - h) / 2; h = w * .86; } else { x0 -= (h / .86 - w) / 2; w = h / .86; }
  let g = `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="#a8e4ff"/>` + Array.from({ length: 18 }, (_, n) => { const px = x0 + hsh(n, 3) * w, py = y0 + hsh(7, n) * h; return `<path d="M${px.toFixed(0)} ${py.toFixed(0)}q8 -5 16 0" fill="none" stroke="rgba(255,255,255,.75)" stroke-width="2.6" stroke-linecap="round"/>`; }).join('');
  // 島の まわりの あさせ
  for (const { i, e, u, v } of all) if (!e) g += poly([[u - .12, v - .12, .15], [u + 1.12, v - .12, .15], [u + 1.12, v + 1.12, .15], [u - .12, v + 1.12, .15]], '#c4eeff');
  for (const { i, e, u, v } of all) {
    if (e) { const [cx, cy] = Pz(u + .5, v + .5, .3); g += `<g class="ex" data-e="${i}">${poly([[u + .05, v + .05, .3], [u + .95, v + .05, .3], [u + .95, v + .95, .3], [u + .05, v + .95, .3]], 'rgba(150,240,140,.75)', ' stroke="#fff" stroke-width="2.4" stroke-dasharray="6 4"')}<path d="M${cx - 9} ${cy}H${cx + 9}M${cx} ${cy - 9}V${cy + 9}" stroke="#2f8a3f" stroke-width="5" stroke-linecap="round"/></g>`; continue; }
    g += `<g class="c" data-i="${i}">${column(u, v, R.c[i], i, i === fresh1)}</g>`;
    const j = R.p.indexOf(i); if (j >= 0) { const col = R.c[i], zz = col.reduce((a, k) => a + (kind(k) === 'w' ? .78 : kind(k) === 'f' ? 0 : 1), 0), [px, py] = Pz(u + .5, v + .5, zz), f = FR[j], ask = R.q && R.q.by === j && !R.q.ok;
      g += `<g class="py${hop === j ? ' hop' : ''}" data-p="${j}"><g transform="translate(${(px - 33).toFixed(1)} ${(py - 63).toFixed(1)}) scale(.66)">${poyo(f[1], f[2], happy === j ? 1 : 0)}${ask ? '<circle cx="84" cy="14" r="15" fill="#fff" stroke="#ff8a3c" stroke-width="4"/><path d="M84 5V16" stroke="#ff8a3c" stroke-width="6" stroke-linecap="round"/><circle cx="84" cy="23" r="3.4" fill="#ff8a3c"/>' : ''}</g></g>`; }
  }
  isl.replaceChildren(H(`<svg viewBox="${x0.toFixed(0)} ${y0.toFixed(0)} ${w.toFixed(0)} ${h.toFixed(0)}" role="img" aria-label="しま">${g}</svg>`), el('div', { className: 'st' }, el('i', {}, '★'), ` ${R.st}`), el('div', { className: 'tb' }, el('button', { ariaLabel: 'しまを まわす', on: () => { rot = (rot + 1) % 4; fresh1 = -1; paint(); tone([440]); } }, '↻ まわす')));
  fresh1 = -1;
}
const H = h => { const d = document.createElement('div'); d.innerHTML = h; return d.firstChild; };
let hop = -1, happy = -1;
const tell = (t, c = '') => { ms.className = 'ms ' + c; ms.textContent = t; };

// ---------- ブロックを おく・けす ----------
// おねがいの 数は、おねがいを きいてから 置いた 数から けした 数を ひく
const cnt = (k, n) => { if (R.q && R.q.c) R.q.c[k] = (R.q.c[k] || 0) + n; };
function put(i, k) {
  const col = R.c[i], t = top(i), tk = kind(t), ty = kind(k);
  if (tk === 'f') { if (ty !== 'f') return tell('はなや きの うえには、のせられないよ。', 'ng'); if (t === k) return tell(''); cnt(t, -1); col[col.length - 1] = k; cnt(k, 1); return true; }
  if ((ty === 'g' || ty === 'w') && col.length === 1) { if (t === k) return tell(''); cnt(t, -1); col[0] = k; cnt(k, 1); return true; }
  if (ty === 'w') return tell('みずは、じめんにだけ おけるよ。', 'ng');
  if (tk === 'w') return tell('みずの うえには、おけないよ。', 'ng');
  if (ty !== 'f' && col.length >= MAXH) return tell('これいじょう たかく できないよ。', 'ng');
  col.push(k); cnt(k, 1); return true;
}
function erase(i) {
  const col = R.c[i];
  if (col.length > 1) { cnt(col.pop(), -1); return true; }
  if (col[0] !== 'g') { cnt(col[0], -1); col[0] = 'g'; cnt('g', 1); return true; }
  return tell('ここは もう けせないよ。', 'ng');
}
function grow(i) {
  if (R.st < 1) return tell('ほしが たりないよ。ぽよの おねがいを かなえて、ほしを あつめよう。', 'ng');
  R.st -= 1; R.c[i] = ['g']; fresh1 = i; tone([523, 784]); tell('しまが ひろがった！');
  const n = Math.min(FR.length, 1 + Math.floor((lands().length - 25) / 10));
  if (n > R.p.length) { const f = FR[R.p.length]; R.p.push(i); hop = R.p.length - 1; setTimeout(() => say(`あたらしい なかま「${f[0]}」が ひっこして きた！`), 400); tell(`あたらしい なかま「${f[0]}」が ひっこして きた！`); }
  return true;
}
isl.addEventListener('click', e => {
  const p = e.target.closest('[data-p]'), x = e.target.closest('[data-e]'), c = e.target.closest('[data-i]');
  if (p) { const j = +p.dataset.p; hop = j; const t = R.q && R.q.by === j && !R.q.ok ? R.q.text : one(['なにを つくろうかな？', 'ここ、すきだよ。', 'ぽよ〜ん', 'たかい ところが すき！']); tell(`${FR[j][0]}「${t}」`); say(t); paint(); setTimeout(() => { hop = -1; }, 700); return; }
  if (x) { if (grow(+x.dataset.e)) { save(); draw(); } return; }
  if (!c) return; const i = +c.dataset.i;
  const ok = tool === 'del' ? erase(i) : tool === 'ex' ? tell('うみの マスを おすと、しまが ひろがるよ。') : put(i, tool);
  if (ok === true) { fresh1 = tool === 'del' ? -1 : i; tone(tool === 'del' ? [330] : [520 + R.c[i].length * 60]); if (!/ひろがった|なかま/.test(ms.textContent)) tell(''); save(); paint(); }
});

// ---------- おねがい ----------
const nm = k => BK[k][0], pick = a => a[Math.floor(Math.random() * a.length)];
// tops の 4 マス つながりで、k に あう マスの かたまり
function groups(test) { const seen = new Set(), out = []; for (const i of lands()) { if (seen.has(i) || !test(i)) continue; const g = [], st = [i]; seen.add(i); while (st.length) { const a = st.pop(); g.push(a); for (const b of near(a)) if (land(b) && !seen.has(b) && test(b)) { seen.add(b); st.push(b); } } out.push(g); } return out; }
const rectOf = g => { const xs = g.map(i => xy(i)[0]), ys = g.map(i => xy(i)[1]), w = Math.max(...xs) - Math.min(...xs) + 1, h = Math.max(...ys) - Math.min(...ys) + 1; return w * h === g.length ? [w, h] : null; };
const isRect = (test, a, b) => groups(test).some(g => { const r = rectOf(g); return r && (r[0] === a && r[1] === b || r[0] === b && r[1] === a); });
const flower = i => ['fr', 'fy', 'fb'].includes(top(i));
// かたち: p は 行の 配列。4 つの むきの どれかで あえば よい
const turn = p => p[0].map((_, x) => p.map(r => r[x]).reverse());
function hasPat(p) { let q = p; for (let r = 0; r < 4; r++, q = turn(q)) for (let y = 0; y + q.length <= N; y++) for (let x = 0; x + q[0].length <= N; x++) if (q.every((row, b) => row.every((k, a) => { const i = idx(x + a, y + b); return land(i) && top(i) === k; }))) return true; return false; }
function wallOk(m, a, b) {
  const ok = i => land(i) && R.c[i].length === a + 1 && R.c[i].slice(1).every(k => k === m);
  for (const [dx, dy] of [[1, 0], [0, 1]]) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let n = 0; while (x + dx * n < N && y + dy * n < N && ok(idx(x + dx * n, y + dy * n))) n++; const pre = x - dx >= 0 && y - dy >= 0 && ok(idx(x - dx, y - dy)); if (!pre && n === b) return true; }
  return false;
}
const TYPES = { 1: ['cnt', 'pat', 'tow'], 3: ['farm', 'wall', 'row', 'pat'] };
function gen() {
  const lv = R.lv === 3 ? 3 : 1, by = Math.floor(Math.random() * R.p.length); let q;
  for (let tries = 0; tries < 40 && !q; tries++) {
    const t = pick(TYPES[lv].filter(x => x !== R.lt));
    if (t === 'cnt') { const k = pick(R.u.filter(x => !['g', 'd', 'w'].includes(x))), n = 3 + Math.floor(Math.random() * 5); q = { t, k, n, text: `${nm(k)}を ${n}こ おいてね。おいたら「できた」を おしてね。` }; }
    if (t === 'tow') { const n = 2 + Math.floor(Math.random() * 3); if (lands().some(i => stackN(i) === n)) continue; q = { t, n, text: `ブロックを ${n}こ つみあげて、とうを つくってね。` }; }
    if (t === 'pat') { const ks = R.u.filter(x => x !== 'g' && x !== 't'), w = lv === 3 ? 3 : 2, h = 2, a = shuffle(ks).slice(0, lv === 3 ? 2 : 1).concat('g'); let p; do p = Array.from({ length: h }, () => Array.from({ length: w }, () => pick(a))); while (!a.every(k => p.flat().includes(k))); if (hasPat(p)) continue; q = { t, p, text: 'この かたちを しまに つくってね。むきは どっちでも いいよ。' }; }
    if (t === 'farm') { const a = 2 + Math.floor(Math.random() * 3), b = 2 + Math.floor(Math.random() * 3), c = 2 + Math.floor(Math.random() * 5); if (a * b > 12 || isRect(i => top(i) === 'd', a, b)) continue; q = { t, a, b, c, text: `はたけを たて ${a}マス、よこ ${b}マスの しかくに してね。`, ask: `はたけ 1マスで トマトが ${c}こ とれるよ。ぜんぶで なんこ とれる？`, ans: a * b * c, hint: `はたけは ${a}×${b}で ${a * b}マス。1マスに ${c}こずつ だよ。`, how: `${a}×${b}＝${a * b}、${a * b}×${c}＝${a * b * c}` }; }
    if (t === 'wall') { const m = R.u.includes('r') ? 'r' : 'k', a = 2 + Math.floor(Math.random() * 2), b = 3 + Math.floor(Math.random() * 3); if (wallOk(m, a, b)) continue; q = { t, m, a, b, text: `${nm(m)}で まっすぐな かべを つくってね。よこ ${b}マス、たかさ ${a}だん。`, ask: `${nm(m)}は ぜんぶで なんこ つかった？`, ans: a * b, hint: `1だんに ${b}こ。それが ${a}だん あるよ。`, how: `${b}×${a}＝${a * b}` }; }
    if (t === 'row') { const r = 2 + Math.floor(Math.random() * 2), k = 3 + Math.floor(Math.random() * 2), n = r * k; if (isRect(flower, r, k)) continue; q = { t, r, k, n, text: `はなを ${n}こ、${r}れつに おなじ かずずつ ならべて うえてね。`, ask: `1れつに なんこ うえた？`, ans: k, hint: `${n}こを ${r}つに おなじ かずずつ わけると？`, how: `${n}÷${r}＝${k}` }; }
  }
  R.q = { ...q, by, c: {}, ok: false, miss: 0 }; R.lt = q.t; hop = by; save(); draw(); say(R.q.text); setTimeout(() => { hop = -1; }, 700);
}
function check() {
  const q = R.q; let ok = false, why = '';
  if (q.t === 'cnt') { const n = q.c[q.k] || 0; ok = n === q.n; why = n > q.n ? `${q.n}こより おおいみたい。かぞえて みよう。` : `${q.n}こに たりないみたい。かぞえて みよう。`; }
  if (q.t === 'tow') { ok = lands().some(i => stackN(i) === q.n); why = `${q.n}こ つみあげた とうが みつからないよ。いちばん したの じめんは かぞえないよ。`; }
  if (q.t === 'pat') { ok = hasPat(q.p); why = 'おなじ かたちが みつからないよ。いろと ならびを よく みてね。'; }
  if (q.t === 'farm') { ok = isRect(i => top(i) === 'd', q.a, q.b); why = `はたけが たて ${q.a}、よこ ${q.b}の しかくに なって いないみたい。`; }
  if (q.t === 'wall') { ok = wallOk(q.m, q.a, q.b); why = `よこ ${q.b}マス、たかさ ${q.a}だんの ${nm(q.m)}の かべが みつからないよ。じめんの うえに じかに つんでね。`; }
  if (q.t === 'row') { ok = isRect(flower, q.r, q.k); why = `${q.r}れつに おなじ かずずつ、くっつけて ならべてね。はなは ぜんぶで ${q.n}こ だよ。`; }
  if (!ok) { tone([330, 262]); tell(why, 'ng'); say(why); return; }
  if (q.ask) { q.ok = 'ask'; save(); draw(); say(q.ask); return; }
  done();
}
function done(extra = '') {
  const q = R.q, j = q.by, d = day(); R.st += 1; R.n += 1; R.d[d] = (R.d[d] || 0) + 1; R.q = null; happy = hop = j;
  // なかまは べつの ばしょへ うつる
  const free = lands().filter(i => !R.p.includes(i) && !['w', 't'].includes(top(i))); if (free.length) R.p[j] = pick(free);
  save(); tone([523, 659, 784, 1047]); const t = `${extra}ありがとう！ ほしを 1こ あげるね。`; tell(`${FR[j][0]}「${t}」`); say(t); draw(); setTimeout(() => { hop = happy = -1; paint(); }, 1400);
}
function answer(v, b) {
  const q = R.q; if (v === q.ans) { b.classList.add('ok'); return done(q.miss ? '' : 'せいかい！ '); }
  q.miss += 1; b.classList.add('ng'); b.disabled = true; tone([330, 262]);
  if (q.miss === 1) { tell('ヒント: ' + q.hint, 'ng'); say(q.hint); save(); return; }
  tell(`こたえは ${q.ans}。${q.how}`, 'ng'); say(`こたえは ${q.ans}`); save(); rqBox.querySelectorAll('.qa button').forEach(x => { x.disabled = true; if (+x.textContent === q.ans) x.classList.add('ok'); }); setTimeout(() => done(), 2600);
}
const choices = q => { const a = q.ans, c = new Set([a]); for (const v of shuffle([a + 1, a - 1, a + q.c || a + 2, q.a && q.b ? (q.a + q.b) * (q.c || 1) : a + 3, a * 2, a + 10, a - 2, q.a ? q.a * q.b : a + 4, q.n || a + 5])) if (v > 0 && Number.isInteger(v) && c.size < 4) c.add(v); return shuffle([...c]); };
// かたちの 見本
const patPic = p => { let s = '', cells = []; p.forEach((row, y) => row.forEach((k, x) => cells.push([x, y, k]))); cells.sort((a, b) => a[0] + a[1] - b[0] - b[1]); for (const [x, y, k] of cells) s += column(x, y, kind(k) === 'f' ? ['g', k] : [k], x * 7 + y); const w = p[0].length, h = p.length; return `<svg viewBox="${-h * HW - 10} ${-ZH - 30} ${(w + h) * HW + 20} ${(w + h) * HH + ZH + 44}" aria-hidden="true">${s}</svg>`; };
function request() {
  if (!R.lv) return el('div', { className: 'cd' }, el('div', { className: 'rq' }, H(`<svg viewBox="0 -6 100 104">${poyo(FR[0][1], FR[0][2])}</svg>`), el('div', {}, el('b', {}, 'ぽよ'), el('p', {}, 'はじめまして！ ぽよの しまへ ようこそ。おねがいは どっちが いい？'))), el('div', { className: 'lvs' }, [[1, 'ねんちょう〜1ねんせい', 'かずを かぞえる・かたち'], [3, '3ねんせい', 'かけざん・わりざん']].map(([v, a, b]) => el('button', { on: () => { R.lv = v; save(); gen(); } }, a, el('small', {}, b)))));
  const q = R.q;
  if (!q) return el('div', { className: 'cd' }, el('div', { className: 'rq' }, H(`<svg viewBox="0 -6 100 104">${poyo(FR[0][1], FR[0][2])}</svg>`), el('div', {}, el('b', {}, 'おねがい'), el('p', {}, `きょう かなえた おねがい ${R.d[day()] || 0}こ。`))), el('button', { className: 'bt go', style: 'width:100%;margin-top:10px', on: gen }, 'つぎの おねがいを きく'));
  const f = FR[q.by] || FR[0], head = el('div', { className: 'rq' }, H(`<svg viewBox="0 -6 100 104">${poyo(f[1], f[2])}</svg>`), el('div', {}, el('b', {}, `${f[0]}の おねがい`), el('p', {}, q.ok === 'ask' ? q.ask : q.text)));
  if (q.ok === 'ask') return el('div', { className: 'cd' }, head, el('div', { className: 'qa' }, choices(q).map(v => el('button', { on: e => answer(v, e.currentTarget) }, String(v)))));
  return el('div', { className: 'cd' }, head, q.t === 'pat' ? el('div', { className: 'pt' }, H(patPic(q.p))) : null, el('div', { className: 'row' }, el('button', { className: 'bt', on: () => say(q.text) }, 'もういちど'), el('button', { className: 'bt go', on: check }, 'できた！')));
}

// ---------- 手札・みせ ----------
function palette() {
  const ks = [...R.u, 'del', 'ex'];
  palBox.replaceChildren(...ks.map(k => el('button', { ariaPressed: tool === k, on: () => { tool = k; tell(k === 'ex' ? (R.st ? `ほし 1こで、しまが 1マス ひろがるよ。いま ほしは ${R.st}こ。` : 'ほしが あつまったら、しまを ひろげられるよ。') : k === 'del' ? 'おすと、いちばん うえの ブロックが きえるよ。' : ''); palette(); paint(); } }, H(icon(k)), k === 'del' ? 'けす' : k === 'ex' ? 'ひろげる' : nm(k))));
}
function shop() {
  const left = SHOP.filter(k => !R.u.includes(k));
  if (!left.length) return shopBox.replaceChildren();
  shopBox.replaceChildren(el('div', { className: 'cd sec' }, el('h2', { style: 'margin:0 0 8px;font-size:18px' }, 'ブロックを ふやす'), el('div', { className: 'shop' }, left.map(k => el('button', { disabled: R.st < COST, on: () => { if (R.st < COST) return; R.st -= COST; R.u.push(k); tool = k; tone([523, 659, 784]); tell(`「${nm(k)}」が つかえるように なった！`); save(); draw(); } }, H(icon(k)), el('span', {}, nm(k), el('small', {}, `★${COST}`)))))));
}
function rec() {
  const t = R.d[day()] || 0;
  $('rec').replaceChildren(el('h2', {}, `きょう かなえた おねがい ${t}こ`), el('div', { className: 'wk' }, [6, 5, 4, 3, 2, 1, 0].map(n => { const d = new Date(); d.setDate(d.getDate() - n); const v = R.d[day(n)] || 0; return el('div', { className: v >= 3 ? 'full' : '' }, ['にち', 'げつ', 'か', 'すい', 'もく', 'きん', 'ど'][d.getDay()], el('b', {}, v || '・')); })),
    R.lv ? el('div', { className: 'sw2' }, 'おねがいの むずかしさ', [[1, 'ねんちょう〜1ねん'], [3, '3ねんせい']].map(([v, a]) => el('button', { ariaPressed: R.lv === v, on: () => { if (R.lv === v) return; R.lv = v; R.q = null; save(); draw(); } }, a))) : null);
}
function draw() { paint(); rqBox.replaceChildren(request()); palette(); shop(); rec(); }

$('modes').hidden = $('lv').hidden = true;
$('stage').replaceChildren(isl, palBox, ms, rqBox, shopBox);
$('snd').setAttribute('aria-pressed', !!R.s);
$('snd').onclick = () => { R.s = !R.s; save(); if (!R.s) try { speechSynthesis.cancel(); } catch (e) {} $('snd').setAttribute('aria-pressed', !!R.s); };
let sure = 0; $('del').onclick = e => { const b = e.currentTarget; if (!sure) { sure = 1; b.textContent = 'もういちど おすと きえます'; setTimeout(() => { sure = 0; b.textContent = 'きろくを ぜんぶ けす'; }, 5000); return; } R = fresh(); try { localStorage.removeItem(KEY + '.bak'); localStorage.setItem(KEY, JSON.stringify(R)); } catch (er) {} sure = 0; b.textContent = 'けしました'; tool = 'g'; draw(); };
draw();
