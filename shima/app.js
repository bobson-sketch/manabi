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
const kind = k => BK[k][4], idx = (x, y) => y * N + x, xy = i => [i % N, Math.floor(i / N)];

// ---------- 記録 ----------
// c: 81 マスの ブロックの つみかさね（下から。null は 海）、st: ほし、u: つかえる ブロック、q: いまの おねがい、d: { 日付: かなえた数 }、p: なかまの いる マス、lv: 1 か 3、e: なかまごとの かなえた数、sg: 見せた 進化の 段階、lb: さいごに たのんだ なかま、w: { マス: { g: ぬりかえる 前の 地面, f: うえかえる 前の 花 } }（スコップで ほると 出てくる）
const fresh = () => { const c = Array(N * N).fill(null); for (let y = 2; y <= 6; y++) for (let x = 2; x <= 6; x++) c[idx(x, y)] = ['g']; c[idx(2, 2)].push('t'); c[idx(6, 3)].push('fy'); return { s: true, lv: 0, c, st: 0, u: [...START], q: null, d: {}, n: 0, p: [idx(4, 4)], lt: '', lb: -1, e: [0, 0, 0, 0, 0], sg: [0, 0, 0, 0, 0], w: {} }; };
R = fresh();
const okR = v => v && Array.isArray(v.c) && v.c.length === N * N && Array.isArray(v.u) && v.d && typeof v.d === 'object';
// 進化が なかった ころの 記録（e が ない）は、かなえた 数を はじめの ぽよの 分に する
try { for (const k of [KEY, KEY + '.bak']) { let v; try { v = JSON.parse(localStorage.getItem(k)); } catch (e) {} if (okR(v)) { R = { ...R, ...v }; if (!Array.isArray(v.e)) R.e = [+v.n || 0, 0, 0, 0, 0]; break; } } } catch (e) {}
R.c = R.c.map(c => Array.isArray(c) && c.length && c.every(k => BK[k]) ? c : null); R.u = R.u.filter(k => BK[k]); if (!R.w || typeof R.w !== 'object' || Array.isArray(R.w)) R.w = {}; R.p = (Array.isArray(R.p) && R.p.length ? R.p : [idx(4, 4)]).slice(0, 5); if (R.q && !(R.q.by < R.p.length)) R.q = null;
// 前の 版の「ブロックを」は、手札に ない 名前で 分からなかった
if (R.q && !R.q.k && ['tow', 'tows'].includes(R.q.t)) for (const a of ['text', 'ask']) if (R.q[a]) R.q[a] = R.q[a].replace(/(^|。)ブロック/, '$1「つむ」の もの');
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
/*FRIENDS*/
// 手札の 小さな 絵
function icon(k) {
  if (k === 'del') return '<svg viewBox="0 0 46 42" aria-hidden="true"><g transform="rotate(40 23 21)"><rect x="20.5" y="2" width="5" height="22" rx="1.5" fill="#d9a066"/><path d="M15.5 1.5H30.5V5H15.5Z" fill="#e5483f" stroke="#e5483f" stroke-width="3" stroke-linejoin="round"/><path d="M14 20H32V30Q31 38 23 43Q15 38 14 30Z" fill="#c3ccd6"/><path d="M23 22V41Q16 37 16 30V22Z" fill="#e3e9ef"/><path d="M14 20H32V30Q31 38 23 43Q15 38 14 30Z" fill="none" stroke="#7c8896" stroke-width="1.8" stroke-linejoin="round"/></g></svg>';
  if (k === 'ex') return '<svg viewBox="0 0 46 42" aria-hidden="true"><path d="M23 30L41 21L23 12L5 21Z" fill="#c8f0ff" stroke="#3f9acf" stroke-width="2" stroke-dasharray="4 3"/><path d="M23 4V26M12 15H34" stroke="#2fa84f" stroke-width="5" stroke-linecap="round"/></svg>';
  const o = Pz(0, 0, 0), s = kind(k) === 'f' ? column(0, 0, ['g', k], 7) : column(0, 0, [k], 7);
  return `<svg viewBox="${-HW - 2} ${kind(k) === 'f' && k === 't' ? -ZH * 4.2 : -ZH - 22} ${HW * 2 + 4} ${k === 't' ? ZH * 4.2 + HH * 2 + 4 : ZH + HH * 2 + 26}" aria-hidden="true">${s}</svg>`;
}

// ---------- しまの 絵 ----------
let rot = 0, tool = 'g', fresh1 = -1, sel = null, msgT = '';
const view = (x, y) => [[x, y], [N - 1 - y, x], [N - 1 - x, N - 1 - y], [y, N - 1 - x]][rot];
const isl = el('div', { className: 'isl' }), ms = el('p', { className: 'ms', ariaLive: 'polite' }), rqBox = el('div'), palBox = el('div', { className: 'pal' }), digBox = el('div', { className: 'pal fix' }), tabBox = el('div', { className: 'tabs' }), shopBox = el('div');
const exCand = () => tool !== 'ex' ? [] : R.c.map((c, i) => !c && near(i).some(land) ? i : -1).filter(i => i >= 0);
function paint() {
  const cs = lands(), ex = exCand(), all = [...cs.map(i => [i, 0]), ...ex.map(i => [i, 1])].map(([i, e]) => { const [u, v] = view(...xy(i)); return { i, e, u, v }; }).sort((a, b) => a.u + a.v - b.u - b.v || a.u - b.u);
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const { i, e, u, v } of all) { const h = e ? 0 : R.c[i].length + (R.c[i].includes('t') ? 2 : 0) + (R.p.includes(i) ? 3 + R.sg[R.p.indexOf(i)] * .6 : 0); for (const [a, b] of [[u, v], [u + 1, v], [u, v + 1], [u + 1, v + 1]]) for (const z of [0, h]) { const [px, py] = Pz(a, b, z); x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); } }
  const pad = 30; x0 -= pad; x1 += pad; y0 -= pad + 36; y1 += pad; let w = x1 - x0, h = y1 - y0; if (h < w * .86) { y0 -= (w * .86 - h) / 2; h = w * .86; } else { x0 -= (h / .86 - w) / 2; w = h / .86; }
  let g = `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="#a8e4ff"/>` + Array.from({ length: 18 }, (_, n) => { const px = x0 + hsh(n, 3) * w, py = y0 + hsh(7, n) * h; return `<path d="M${px.toFixed(0)} ${py.toFixed(0)}q8 -5 16 0" fill="none" stroke="rgba(255,255,255,.75)" stroke-width="2.6" stroke-linecap="round"/>`; }).join('');
  // 島の まわりの あさせ
  for (const { i, e, u, v } of all) if (!e) g += poly([[u - .12, v - .12, .15], [u + 1.12, v - .12, .15], [u + 1.12, v + 1.12, .15], [u - .12, v + 1.12, .15]], '#c4eeff');
  for (const { i, e, u, v } of all) {
    if (e) { const [cx, cy] = Pz(u + .5, v + .5, .3); g += `<g class="ex" data-e="${i}">${poly([[u + .05, v + .05, .3], [u + .95, v + .05, .3], [u + .95, v + .95, .3], [u + .05, v + .95, .3]], 'rgba(150,240,140,.75)', ' stroke="#fff" stroke-width="2.4" stroke-dasharray="6 4"')}<path d="M${cx - 9} ${cy}H${cx + 9}M${cx} ${cy - 9}V${cy + 9}" stroke="#2f8a3f" stroke-width="5" stroke-linecap="round"/></g>`; continue; }
    g += `<g class="c" data-i="${i}">${column(u, v, R.c[i], i, i === fresh1)}</g>`;
    const j = R.p.indexOf(i); if (j >= 0) { const col = R.c[i], zz = col.reduce((a, k) => a + (kind(k) === 'w' ? .78 : kind(k) === 'f' ? 0 : 1), 0), [px, py] = Pz(u + .5, v + .5, zz), ask = R.q && R.q.by === j && !R.q.ok, st = R.sg[j], k = .62 + st * .05;
      g += `<g class="py${hop === j ? ' hop' : ''}${still(j) ? ' still' : ''}" data-p="${j}"><g transform="translate(${(px - 50 * k).toFixed(1)} ${(py - 95 * k).toFixed(1)}) scale(${k.toFixed(2)})"><g class="an">${mon(j, st, happy === j ? 1 : 0)}</g>${ask ? '<circle cx="94" cy="20" r="15" fill="#fff" stroke="#ff8a3c" stroke-width="4"/><path d="M94 11V22" stroke="#ff8a3c" stroke-width="6" stroke-linecap="round"/><circle cx="94" cy="29" r="3.4" fill="#ff8a3c"/>' : ''}</g></g>`; }
  }
  isl.replaceChildren(H(`<svg viewBox="${x0.toFixed(0)} ${y0.toFixed(0)} ${w.toFixed(0)} ${h.toFixed(0)}" role="img" aria-label="しま">${g}</svg>`), el('div', { className: 'st' }, el('i', {}, '★'), ` ${R.st}`), el('div', { className: 'tb' }, el('button', { ariaLabel: 'しまを まわす', on: () => { rot = (rot + 1) % 4; fresh1 = -1; paint(); tone([440]); } }, '↻ まわす')));
  fresh1 = -1;
}
const H = h => { const d = document.createElement('div'); d.innerHTML = h; return d.firstChild; };
let hop = -1, happy = -1;
const tell = (t, c = '') => { ms.className = 'ms ' + c; ms.textContent = t; };

// ---------- ブロックを おく・ほる ----------
// おねがいの 数は、おねがいを きいてから 置いて、いまも のこっている 数。マスごとに 数えるので、前から あった ものを 掘っても へらない
// c[k] は マスごとに 数える 前の 版の 記録。マイナスなら 0 と みる
const cnt = (k, n, i) => { const c = R.q && R.q.c; if (!c) return; if (n < 0 && !c[k + i]) { if (c[k] > 0) c[k] -= 1; return; } c[k + i] = (c[k + i] || 0) + n; };
// 上から かえた とき、あたらしく おいた ものだったかを おぼえる（r）。掘って 出てきたら、そのときだけ 数え なおす
const cover = (t, i) => { const c = R.q && R.q.c; if (c) c[t + i + 'r'] = c[t + i] ? 1 : 0; cnt(t, -1, i); };
const placed = k => { const c = R.q.c || {}; return R.c.reduce((a, _, i) => a + (c[k + i] || 0), Math.max(0, c[k] || 0)); };
// かえる 前の ものを 1 つ おぼえる。自分で もとの ものに もどした ときは、わすれる。くさは、ほれば いつも 出るので おぼえない
const forget = (i, x) => { if (R.w[i]) { delete R.w[i][x]; if (!Object.keys(R.w[i]).length) delete R.w[i]; } };
const under = (i, x, t, k) => { if (t === 'g' || (R.w[i] || {})[x] === k) forget(i, x); else (R.w[i] = R.w[i] || {})[x] = t; };
function put(i, k) {
  const col = R.c[i], t = top(i), tk = kind(t), ty = kind(k);
  if (tk === 'f') { if (ty !== 'f') return tell('はなや きの うえには、のせられないよ。', 'ng'); if (t === k) return tell(''); under(i, 'f', t, k); cover(t, i); col[col.length - 1] = k; cnt(k, 1, i); return true; }
  if ((ty === 'g' || ty === 'w') && col.length === 1) { if (t === k) return tell(''); under(i, 'g', t, k); cover(t, i); col[0] = k; cnt(k, 1, i); return true; }
  if (ty === 'w' || ty === 'g') return tell(`${nm(k)}は つめないよ。つめるのは「つむ」の なかの ものだよ。`, 'ng');
  if (tk === 'w') return tell('みずの うえには、おけないよ。', 'ng');
  if (ty !== 'f' && col.length >= MAXH) return tell('これいじょう たかく できないよ。', 'ng');
  col.push(k); cnt(k, 1, i); return true;
}
// スコップ。つんだ ものは 上から とる。かえた 地面や 花は、1 つ前の ものが 出てくる。もう いちど ほると、地面は くさに、花は なくなる
function dig(i) {
  const col = R.c[i], t = top(i), w = R.w[i] || {}, f = kind(t) === 'f', old = f ? w.f : col.length === 1 ? w.g : null, b = BK[old] && old !== t ? old : null;
  if (!b && !f && col.length === 1 && t === 'g') return tell('ここは もう ほれないよ。', 'ng');
  forget(i, f ? 'f' : col.length === 1 ? 'g' : ''); cnt(col.pop(), -1, i);
  if (b || !col.length) col.push(b || 'g');
  if (b && R.q && R.q.c && R.q.c[b + i + 'r']) cnt(b, 1, i);
  return b ? `したから 「${nm(b)}」が でて きたよ。` : true;
}
// 島の 広さが 足りていれば、つぎの なかまを よぶ。i は 立つ マス
function arrive(i) {
  const j = R.p.length; if (j >= FR.length || lands().length < FR[j][4]) return false;
  const free = lands().filter(a => !R.p.includes(a) && !['w', 't'].includes(top(a))); R.p.push(i ?? pick(free.length ? free : lands())); hop = j;
  save(); show(j, 0, `あたらしい なかま「${FR[j][0]}」が きたよ！`, `${FR[j][5] === 'なんでも' ? '' : FR[j][5] + 'が だいすき。'}なかよく してね。`); return true;
}
function grow(i) {
  if (R.st < 1) return tell('ほしが たりないよ。ぽよの おねがいを かなえて、ほしを あつめよう。', 'ng');
  R.st -= 1; R.c[i] = ['g']; fresh1 = i; tone([523, 784]); tell('しまが ひろがった！');
  arrive(i);
  return true;
}
// みちと かこむ おねがいの 間、待っている なかまと 行き先の なかまは うごかない。押すと うしろの マスに とどく
const still = j => !!R.q && !R.q.ok && ['path', 'ring'].includes(R.q.t) && (j === R.q.by || j === R.q.fj);
// なかまを べつの マスへ うつす。押すと よけるので、立っていた マスにも ブロックを 置ける
const stepAside = j => { const free = lands().filter(i => !R.p.includes(i) && !['w', 't'].includes(top(i))); if (free.length) R.p[j] = pick(free); };
isl.addEventListener('click', e => {
  const p = e.target.closest('[data-p]'), x = e.target.closest('[data-e]'), c = e.target.closest('[data-i]');
  if (p) { const j = +p.dataset.p; hop = j; const t = R.q && R.q.by === j && !R.q.ok ? R.q.text : one(FR[j][6]); tell(`${FR[j][0]}「${t}」`); say(t); paint(); setTimeout(() => { hop = -1; stepAside(j); save(); paint(); }, 900); return; }
  if (x) { if (grow(+x.dataset.e)) { save(); draw(); } return; }
  if (!c) return; const i = +c.dataset.i;
  const ok = tool === 'del' ? dig(i) : tool === 'ex' ? tell('うみの マスを おすと、しまが ひろがるよ。') : put(i, tool);
  if (ok) { fresh1 = tool === 'del' && ok === true ? -1 : i; tone(tool === 'del' ? ok === true ? [330] : [330, 440] : [520 + R.c[i].length * 60]); tell(ok === true ? '' : ok); save(); paint(); }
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
// k だけを n こ つんだ とう。k が ない 前の 版の おねがいは、どれを つんでも よい
const tower = (i, n, k) => stackN(i) === n && (!k || R.c[i].every((x, j) => !j || x === k || kind(x) === 'f'));
const USE = { f: k => ['fr', 'fy', 'fb'].includes(k), b: k => kind(k) === 'b', g: k => k === 'd' || k === 't' }, ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
function make(t, o, lv, by = 0) {
  if (MORE[t]) return MORE[t].make(o, lv, by);
  const can = f => R.u.filter(k => f ? f(k) : !['g', 'd', 'w'].includes(k));
  if (t === 'cnt') { const k = pick(can(USE[o])), n = ri(3, 7); return { n, k, text: `${nm(k)}を ${n}こ おいてね。${R.n < 3 ? 'おいたら「できた」を おしてね。' : ''}` }; }
  if (t === 'tow') { const n = ri(2, 4), k = pick(can(USE.b)); return lands().some(i => tower(i, n, k)) ? null : { n, k, text: `${nm(k)}を ${n}こ つみあげて、とうを つくってね。` }; }
  if (t === 'tows') { const a = ri(2, 4), b = ri(2, 4), k = pick(can(USE.b)); return lands().some(i => tower(i, a, k)) ? null : { a, b, k, text: `${nm(k)}を ${a}こ つんだ とうを、${b}つ つくってね。`, ask: `とうは ${b}つ。${nm(k)}は ぜんぶで なんこ つかった？`, ans: a * b, hint: `1つの とうに ${a}こ。それが ${b}つ あるよ。`, how: `${a}×${b}＝${a * b}` }; }
  if (t === 'pat') {
    const ks = R.u.filter(x => x !== 'g' && (USE[o] ? USE[o](x) : x !== 't')), w = lv === 3 || o === '3' ? 3 : 2, h = lv === 3 && o === '3' ? 3 : 2, a = shuffle(ks).slice(0, lv === 3 ? 2 : 1).concat('g');
    let p; do p = Array.from({ length: h }, () => Array.from({ length: w }, () => pick(a))); while (!a.every(k => p.flat().includes(k)));
    return hasPat(p) ? null : { p, text: 'この かたちを しまに つくってね。むきは どっちでも いいよ。' };
  }
  if (t === 'farm') { const a = ri(2, 4), b = ri(2, 4), c = ri(2, 6); return a * b > 12 || isRect(i => top(i) === 'd', a, b) ? null : { a, b, u: c, text: `はたけを たて ${a}マス、よこ ${b}マスの しかくに してね。`, ask: `はたけ 1マスで トマトが ${c}こ とれるよ。ぜんぶで なんこ とれる？`, ans: a * b * c, hint: `はたけは ${a}×${b}で ${a * b}マス。1マスに ${c}こずつ だよ。`, how: `${a}×${b}＝${a * b}、${a * b}×${c}＝${a * b * c}` }; }
  if (t === 'wall') { const m = R.u.includes('r') ? 'r' : 'k', a = ri(2, 3), b = ri(3, 5); return wallOk(m, a, b) ? null : { m, a, b, text: `${nm(m)}で まっすぐな かべを つくってね。よこ ${b}マス、たかさ ${a}だん。`, ask: `${nm(m)}は ぜんぶで なんこ つかった？`, ans: a * b, hint: `1だんに ${b}こ。それが ${a}だん あるよ。`, how: `${b}×${a}＝${a * b}` }; }
  if (t === 'row') { const r = ri(2, 3), k = ri(3, 4), n = r * k, x = o === 't' ? 'き' : 'すきな いろの はな'; return isRect(rowOf(o), r, k) ? null : { o, r, k, n, text: `${x}を ${n}こ、${r}れつに おなじ かずずつ ならべて うえてね。`, ask: '1れつに なんこ うえた？', ans: k, hint: `${n}こを ${r}つに おなじ かずずつ わけると？`, how: `${n}÷${r}＝${k}` }; }
}
const rowOf = o => o === 't' ? i => top(i) === 't' : flower;
/*REQUESTS*/
function gen() {
  const lv = R.lv === 3 ? 3 : 1; let q, by, id;
  // おなじ なかま・おなじ 種類が つづかない ように。むりな ときだけ つづける
  for (let n = 0; n < 80 && !q; n++) {
    by = Math.floor(Math.random() * R.p.length); if (by === R.lb && R.p.length > 1 && n < 40) continue;
    id = pick(TYPES[lv][by]); const [t, o] = id.split(':'); if (n < 60 && (R.lr || []).slice(n < 30 ? -5 : -2).includes(t)) continue;
    q = make(t, o, lv, by); if (q) q.t = t;
  }
  if (!q) { id = 'cnt'; q = { t: 'cnt', ...make('cnt', '', 1) }; }
  if (q.at != null) R.p[by] = q.at;
  R.q = { ...q, why: whyOf(q), by, c: {}, ok: false, miss: 0 }; R.lt = id; R.lr = [...(R.lr || []), q.t].slice(-6); R.lb = by; hop = by; save(); draw(); say(`${R.q.why} ${R.q.text}`); setTimeout(() => { hop = -1; }, 700);
}
function check() {
  const q = R.q; let ok = false, why = '', sp;
  if (MORE[q.t]) [ok, why, sp] = MORE[q.t].test(q);
  if (q.t === 'cnt') { const n = placed(q.k); ok = n === q.n; why = `あたらしく おいたのは ${n}こ だよ。${q.n}こ${n > q.n ? 'より おおいね。' : 'には たりないね。'}`; }
  if (q.t === 'tow') { ok = lands().some(i => tower(i, q.n, q.k)); why = `${q.k ? nm(q.k) + 'を ' : ''}${q.n}こ つみあげた とうが みつからないよ。いちばん したの じめんは かぞえないよ。`; }
  if (q.t === 'tows') { const n = lands().filter(i => tower(i, q.a, q.k)).length; ok = n === q.b; why = `${q.k ? nm(q.k) + 'を ' : ''}${q.a}こ つんだ とうが、${q.b}つ${n > q.b ? 'より おおい' : 'に たりない'}みたい。`; }
  if (q.t === 'pat') { ok = hasPat(q.p); why = 'おなじ かたちが みつからないよ。いろと ならびを よく みてね。'; }
  if (q.t === 'farm') { ok = isRect(i => top(i) === 'd', q.a, q.b); why = `はたけが たて ${q.a}、よこ ${q.b}の しかくに なって いないみたい。`; }
  if (q.t === 'wall') { ok = wallOk(q.m, q.a, q.b); why = `よこ ${q.b}マス、たかさ ${q.a}だんの ${nm(q.m)}の かべが みつからないよ。じめんの うえに じかに つんでね。`; }
  if (q.t === 'row') { ok = isRect(rowOf(q.o), q.r, q.k); why = `${q.r}れつに おなじ かずずつ、くっつけて ならべてね。${q.o === 't' ? 'き' : 'はな'}は ぜんぶで ${q.n}こ だよ。`; }
  if (!ok) { tone([330, 262]); tell(why, 'ng'); say(why); return; }
  // できた ものの ところへ 行く
  q.sp = sp ?? (q.t === 'tow' ? lands().find(i => tower(i, q.n, q.k)) : q.t === 'tows' ? lands().find(i => tower(i, q.a, q.k)) : q.t === 'wall' ? lands().find(i => tower(i, q.a, q.m)) : q.t === 'farm' ? lands().find(i => top(i) === 'd') : null);
  if (q.ask) { q.ok = 'ask'; save(); draw(); say(q.ask); return; }
  done();
}
function done(extra = '') {
  const q = R.q, j = q.by, d = day(); R.st += 1; R.n += 1; R.e[j] += 1; R.d[d] = (R.d[d] || 0) + 1; R.q = null; happy = hop = j;
  // なかまは つくった ものの ところへ 行く。なければ べつの ばしょへ うつる。かこまれた ときは そのまま
  if (stand(q.sp) && !R.p.some((c, a) => a !== j && c === q.sp)) R.p[j] = q.sp; else if (q.t !== 'ring') stepAside(j);
  save(); tone([523, 659, 784, 1047]); const t = `${extra}${thxOf(q)} ほしを 1こ あげるね。`; tell(`${FR[j][0]}「${t}」`); say(t); draw(); setTimeout(() => { hop = happy = -1; paint(); evolve(); }, 1400);
}

// ---------- 進化・おしらせ ----------
const ov = el('div', { className: 'ov', hidden: true }), close = () => { ov.hidden = true; ov.replaceChildren(); draw(); if (!evolve()) arrive(); };
// from が あれば、前の すがたから 光って 変わる
function show(j, s, t, t2, from) {
  ov.hidden = false; ov.replaceChildren(el('div', { className: 'ob' }, el('div', { className: 'mo' + (from == null ? '' : ' ev') }, el('i', { className: 'ry' }), from == null ? null : el('div', { className: 'a' }, H(face0(j, from))), el('div', { className: 'b' }, H(face0(j, s, 1)))), el('p', { className: 't' }, t), el('p', {}, t2), el('button', { className: 'bt go', on: close }, 'やったね！')));
  tone(from == null ? [523, 659, 784, 1047] : [392, 440, 494, 523, 587, 659, 784, 1047, 1319]); setTimeout(() => say(`${t} ${t2}`), from == null ? 300 : 1500); ov.querySelector('button').focus({ preventScroll: true });
}
// まだ 見せていない 進化を 1 つ 見せる
function evolve() {
  if (!ov.hidden) return true; const j = R.p.findIndex((_, i) => stageOf(R.e[i]) > R.sg[i]); if (j < 0) return false;
  const a = R.sg[j], b = stageOf(R.e[j]); R.sg[j] = b; save(); paint(); show(j, b, `${FR[j][0]}が しんかした！`, ['', 'あたまに つぼみが ついたよ。', 'おおきな はなが さいたよ。', 'みが なったよ。きらきら かがやいて いるね。'][b], a); return true;
}
// なかまの 一覧。まだ 来ていない なかまは 影だけ
const frBox = el('div');
function friends() {
  const n = lands().length;
  frBox.replaceChildren(el('div', { className: 'cd sec' }, el('h2', { style: 'margin:0 0 8px;font-size:18px' }, `なかま ${R.p.length} / ${FR.length}`), el('div', { className: 'frs' }, FR.map((f, j) => {
    const here = j < R.p.length, next = j === R.p.length, s = R.sg[j], to = UP[s + 1];
    if (!here) return el('div', { className: 'fr no' }, H(face0(j)), el('span', {}, el('b', {}, '？？？'), el('small', {}, next ? `あと ${f[4] - n}マス ひろげると くるよ` : 'まだ ひみつ')));
    return el('button', { className: 'fr', on: () => { const t = `${f[0]}だよ。${f[5]}が すき。${one(f[6])}`; tell(t); say(t); } }, H(face0(j, s)), el('span', {}, el('b', {}, f[0], el('i', {}, STG[s])), el('small', {}, `すき: ${f[5]}`), to ? el('u', { ariaLabel: `しんかまで あと ${to - R.e[j]}かい` }, el('s', { style: `width:${Math.round((R.e[j] - UP[s]) / (to - UP[s]) * 100)}%` })) : null, el('small', {}, to ? `あと ${Math.max(1, to - R.e[j])}かいで しんか` : 'さいごまで そだったよ！')));
  }))));
}

function answer(v, b) {
  const q = R.q; if (v === q.ans) { b.classList.add('ok'); return done(q.miss ? '' : 'せいかい！ '); }
  q.miss += 1; b.classList.add('ng'); b.disabled = true; tone([330, 262]);
  if (q.miss === 1) { tell('ヒント: ' + q.hint, 'ng'); say(q.hint); save(); return; }
  tell(`こたえは ${q.ans}。${q.how}`, 'ng'); say(`こたえは ${q.ans}`); save(); rqBox.querySelectorAll('.qa button').forEach(x => { x.disabled = true; if (+x.textContent === q.ans) x.classList.add('ok'); }); setTimeout(() => done(), 2600);
}
const choices = q => { const a = q.ans, c = new Set([a]); for (const v of shuffle([a + 1, a - 1, a + q.u || a + 2, q.a && q.b ? (q.a + q.b) * (q.u || 1) : a + 3, a * 2, a + 10, a - 2, q.a ? q.a * q.b : a + 4, q.n || a + 5])) if (v > 0 && Number.isInteger(v) && c.size < 4) c.add(v); return shuffle([...c]); };
// かたちの 見本。？は かくした マス、mi は おりめの 線
const hide = (x, y) => { const [a, b] = Pz(x + .5, y + .5, 1); return box(x, y, x + 1, y + 1, 0, 1, ['#f4f1ff', '#c9c3e2', '#b5aed4']) + `<text x="${a}" y="${b + 10}" text-anchor="middle" font-size="28" font-weight="900" fill="#7a6fb0">？</text>`; };
const patPic = (p, mi) => { let s = '', cells = []; p.forEach((row, y) => row.forEach((k, x) => cells.push([x, y, k]))); cells.sort((a, b) => a[0] + a[1] - b[0] - b[1]); for (const [x, y, k] of cells) s += k === '?' ? hide(x, y) : column(x, y, kind(k) === 'f' ? ['g', k] : [k], x * 7 + y); const w = p[0].length, h = p.length; if (mi) s += line([[w / 2, 0, 1], [w / 2, h, 1], [w / 2, h, 0]], '#ff4a4a', 4); const y0 = p.flat().includes('t') ? ZH * 4 + 10 : ZH + 30; return `<svg viewBox="${-h * HW - 10} ${-y0} ${(w + h) * HW + 20} ${(w + h) * HH + y0 + 14}" aria-hidden="true">${s}</svg>`; };
// おねがいで つかう もの。手札と おなじ 絵と 名前で 見せる。おすと 手札で えらばれる
const ANY = q => q.any || (q.t === 'row' && q.o !== 't' ? 'f' : ['tow', 'tows'].includes(q.t) && !q.k ? 'b' : '');
const uses = q => ANY(q) ? R.u.filter(USE[ANY(q)]) : q.ks || (q.t === 'wall' ? [q.m] : q.t === 'farm' ? ['d'] : q.t === 'row' ? ['t'] : q.t === 'pat' ? [] : [q.k]);
function useBox(q) {
  const a = uses(q); if (!a.length) return null;
  return el('div', { className: a.length > 1 ? 'us many' : 'us' }, el('span', {}, ANY(q) && a.length > 1 ? `「${ANY(q) === 'b' ? 'つむ' : 'うえる'}」の、どれでも いいよ` : `つかう もの（${TABS.find(t => t[0] === tabOf(a[0]))[1]}）`), el('div', {}, a.map(k => { const b = el('button', { ariaPressed: tool === k, on: () => { choose(k); const t = palBox.querySelector('[aria-pressed=true]'); if (t) palBox.scrollLeft = t.offsetLeft - palBox.offsetLeft - 8; } }, H(icon(k)), nm(k)); b.dataset.k = k; return b; })));
}
function request() {
  if (!R.lv) return el('div', { className: 'cd' }, el('div', { className: 'rq' }, H(face0(0, R.sg[0])), el('div', {}, el('b', {}, 'ぽよ'), el('p', {}, 'はじめまして！ ぽよの しまへ ようこそ。おねがいは どっちが いい？'))), el('div', { className: 'lvs' }, [[1, 'ねんちょう〜1ねんせい', 'かずを かぞえる・かたち'], [3, '3ねんせい', 'かけざん・わりざん']].map(([v, a, b]) => el('button', { on: () => { R.lv = v; save(); gen(); } }, a, el('small', {}, b)))));
  const q = R.q;
  if (!q) return el('div', { className: 'cd' }, el('div', { className: 'rq' }, H(face0(0, R.sg[0])), el('div', {}, el('b', {}, 'おねがい'), el('p', {}, `きょう かなえた おねがい ${R.d[day()] || 0}こ。`))), el('button', { className: 'bt go', style: 'width:100%;margin-top:10px', on: gen }, 'つぎの おねがいを きく'));
  const f = FR[q.by] || FR[0], head = el('div', { className: 'rq' }, H(face0(q.by, R.sg[q.by])), el('div', {}, el('b', {}, `${f[0]}の おねがい`), q.why && q.ok !== 'ask' ? el('small', {}, q.why) : null, el('p', {}, q.ok === 'ask' ? q.ask : q.text)));
  if (q.ok === 'ask') return el('div', { className: 'cd' }, head, el('div', { className: 'qa' }, choices(q).map(v => el('button', { on: e => answer(v, e.currentTarget) }, String(v)))));
  return el('div', { className: 'cd' }, head, q.v || q.t === 'pat' ? el('div', { className: 'pt' + (q.t === 'alt' ? ' wide' : '') }, H(patPic(q.v || q.p, q.mi))) : null, useBox(q), el('div', { className: 'row' }, el('button', { className: 'bt', on: () => say(q.text) }, 'もういちど'), el('button', { className: 'bt go', on: check }, 'できた！')), el('button', { className: 'sk', on: () => { R.q = null; tell(''); gen(); } }, 'べつの おねがいに する'));
}

// ---------- 手札・みせ ----------
// 手札は、できる ことで 4 つに 分ける。積めるのは「つむ」の ものだけ
const TABS = [['g', 'じめん', k => kind(k) === 'g' || kind(k) === 'w', 'じめんを ぬりかえるよ。つむ ことは できないよ。'], ['b', 'つむ', k => kind(k) === 'b', `かさねて つめるよ。${MAXH - 1}こまで。`], ['f', 'うえる', k => kind(k) === 'f', 'はなや きを うえるよ。うえには なにも のせられないよ。'], ['ex', 'ひろげる', () => false, '']];
const tabOf = k => k === 'ex' ? 'ex' : (TABS.find(t => t[2](k)) || TABS[0])[0], lastOf = {};
let tab = 'g';
function choose(k) {
  tool = k; if (k !== 'del') { tab = tabOf(k); lastOf[tab] = k; }
  tell(k === 'ex' ? (R.st ? `ほし 1こで、しまが 1マス ひろがるよ。いま ほしは ${R.st}こ。` : 'ほしが あつまったら、しまを ひろげられるよ。') : k === 'del' ? 'おいた ものを おすと、ほって まえに もどせるよ。' : TABS.find(t => t[0] === tab)[3]);
  palette(); paint();
}
function palette() {
  // スコップは いつも 見えるように、左に 固定する
  const b = k => el('button', { ariaPressed: tool === k, on: () => choose(k) }, H(icon(k)), k === 'del' ? 'スコップ' : nm(k)), x = palBox.scrollLeft, T = TABS.find(t => t[0] === tab);
  tabBox.replaceChildren(...TABS.map(([id, n, f]) => el('button', { ariaPressed: tab === id, on: () => { palBox.scrollLeft = 0; choose(id === 'ex' ? 'ex' : lastOf[id] || R.u.find(f)); } }, n)));
  digBox.replaceChildren(b('del')); palBox.replaceChildren(...(tab === 'ex' ? [el('p', {}, H(icon('ex')), el('span', {}, 'うみの ＋を おすと、しまが 1マス ひろがるよ。'))] : R.u.filter(T[2]).map(b))); palBox.classList.toggle('five', palBox.children.length > 4); palBox.scrollLeft = x;
  rqBox.querySelectorAll('.us button').forEach(e => e.setAttribute('aria-pressed', tool === e.dataset.k));
}
function shop() {
  const left = SHOP.filter(k => !R.u.includes(k));
  if (!left.length) return shopBox.replaceChildren();
  shopBox.replaceChildren(el('div', { className: 'cd sec' }, el('h2', { style: 'margin:0 0 8px;font-size:18px' }, 'つかう ものを ふやす'), el('div', { className: 'shop' }, left.map(k => el('button', { disabled: R.st < COST, on: () => { if (R.st < COST) return; R.st -= COST; R.u.push(k); choose(k); tone([523, 659, 784]); tell(`「${nm(k)}」が つかえるように なった！`); save(); draw(); } }, H(icon(k)), el('span', {}, nm(k), el('small', {}, `★${COST}`, el('i', {}, TABS.find(t => t[0] === tabOf(k))[1]))))))));
}
function rec() {
  const t = R.d[day()] || 0;
  $('rec').replaceChildren(el('h2', {}, `きょう かなえた おねがい ${t}こ`), el('div', { className: 'wk' }, [6, 5, 4, 3, 2, 1, 0].map(n => { const d = new Date(); d.setDate(d.getDate() - n); const v = R.d[day(n)] || 0; return el('div', { className: v >= 3 ? 'full' : '' }, ['にち', 'げつ', 'か', 'すい', 'もく', 'きん', 'ど'][d.getDay()], el('b', {}, v || '・')); })),
    R.lv ? el('div', { className: 'sw2' }, 'おねがいの むずかしさ', [[1, 'ねんちょう〜1ねん'], [3, '3ねんせい']].map(([v, a]) => el('button', { ariaPressed: R.lv === v, on: () => { if (R.lv === v) return; R.lv = v; R.q = null; save(); draw(); } }, a))) : null);
}
function draw() { paint(); rqBox.replaceChildren(request()); palette(); shop(); friends(); rec(); }

$('modes').hidden = $('lv').hidden = true;
$('stage').replaceChildren(isl, tabBox, el('div', { className: 'hand' }, digBox, palBox), ms, rqBox, frBox, shopBox, ov);
$('snd').setAttribute('aria-pressed', !!R.s);
$('snd').onclick = () => { R.s = !R.s; save(); if (!R.s) try { speechSynthesis.cancel(); } catch (e) {} $('snd').setAttribute('aria-pressed', !!R.s); };
let sure = 0; $('del').onclick = e => { const b = e.currentTarget; if (!sure) { sure = 1; b.textContent = 'もういちど おすと きえます'; setTimeout(() => { sure = 0; b.textContent = 'きろくを ぜんぶ けす'; }, 5000); return; } R = fresh(); try { localStorage.removeItem(KEY + '.bak'); localStorage.setItem(KEY, JSON.stringify(R)); } catch (er) {} sure = 0; b.textContent = 'けしました'; tool = tab = 'g'; draw(); };
draw();
// 前の 記録を 開いた とき、まだ 見せていない 進化や なかまを 見せる
setTimeout(() => { if (!evolve()) arrive(); }, 700);
