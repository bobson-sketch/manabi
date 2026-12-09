// ---------- ロボットの動きと、いちばん少ないカードで解く計算（画面なし）。gen.js と app.js の両方で使う ----------
/* 面 = { k: 世界 1〜6, d: はじめの向き（0 上 1 右 2 下 3 左）, w: 1 辺のます, c: ます目の文字列, par: いちばん少ない枚数, lim: 枚数の上限（0 はなし）, wall: 「かべなら」のカードを使うか }
   ます目: # かべ  . ゆか  S ロボット  G ゴール  * ほし  r 赤いゆか  b 青いゆか
   カード: 0〜3 矢印  F まえ  L ひだり  R みぎ  A わざ  { n, b } くりかえし  rL rR bL bR kL kR もし（赤・青・かべ）なら まがる
   ほしを全部とってゴールのますに来たら、その場で成功。かべにぶつかったら失敗 */
const MZ = (() => {
  const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0], MAX = 200;
  const tile = (g, x, y) => x < 0 || y < 0 || x >= g.w || y >= g.w ? '#' : g.c[y * g.w + x];
  const begin = g => { const i = g.c.indexOf('S'); return { x: i % g.w, y: Math.floor(i / g.w), d: g.d, m: 0 }; };
  const starsOf = g => [...g.c].map((c, i) => c === '*' ? i : -1).filter(i => i >= 0);
  // 1 枚ぶん動かす。返り値: 'hit' ぶつかった / 'goal' 成功 / 'skip' 条件に合わず何もしない / 'ok'
  function step(g, s, op, st) {
    const o = op.length > 1 ? op[1] : op;
    if (op.length > 1) { const on = op[0] === 'k' ? tile(g, s.x + DX[s.d], s.y + DY[s.d]) === '#' : tile(g, s.x, s.y) === op[0]; if (!on) return 'skip'; }
    if (o === 'L') { s.d = (s.d + 3) % 4; return 'ok'; }
    if (o === 'R') { s.d = (s.d + 1) % 4; return 'ok'; }
    if (o !== 'F') s.d = +o;
    const x = s.x + DX[s.d], y = s.y + DY[s.d], t = tile(g, x, y); if (t === '#') return 'hit';
    s.x = x; s.y = y; if (t === '*') s.m |= 1 << st.indexOf(y * g.w + x);
    return t === 'G' && s.m === (1 << st.length) - 1 ? 'goal' : 'ok';
  }
  // カードの並びを 1 枚ずつに開く。ref は画面で光らせるカードの場所
  function* open(prog, fn, at = 'm') {
    for (let i = 0; i < prog.length; i++) { const c = prog[i], ref = at + i; if (c === 'A') { yield* open(fn, [], 'f'); } else if (c.b) for (let k = 0; k < c.n; k++) yield* open(c.b, fn, ref + '.'); else yield [c, ref]; }
  }
  const size = prog => prog.reduce((n, c) => n + (c.b ? 1 + c.b.length : 1), 0);
  function run(g, prog, fn = []) {
    const s = begin(g), st = starsOf(g), steps = []; let n = 0;
    do { let moved = false;
      for (const [op, ref] of open(prog, fn)) { const r = step(g, s, op, st); moved = true; steps.push({ op, ref, r, x: s.x, y: s.y, d: s.d, m: s.m }); if (r === 'goal') return { ok: true, steps }; if (r === 'hit') return { ok: false, why: 'hit', steps }; if (++n >= MAX) return { ok: false, why: 'loop', steps }; }
      if (!moved) break;
    } while (g.k === 6);
    return { ok: false, why: tile(g, s.x, s.y) === 'G' ? 'star' : 'short', steps };
  }
  // 幅優先。acts は [カード, 開いた動き, 枚数]。枚数の少ない順に広げる
  function search(g, acts, cap = 60) {
    const st = starsOf(g), key = s => ((s.y * g.w + s.x) * 4 + s.d) * (1 << st.length) + s.m, b0 = begin(g), dist = new Map([[key(b0), 0]]), from = new Map(), q = [[b0]]; let best = cap + 1, end = null;
    for (let c = 0; c < q.length && c < best; c++) for (const s of q[c] || []) {
      const ks = key(s); if (dist.get(ks) !== c) continue;
      for (const [card, ops, cost] of acts) {
        if (c + cost >= best) continue; const t = { ...s }; let r = 'ok'; for (const o of ops) { r = step(g, t, o, st); if (r === 'hit' || r === 'goal') break; }
        if (r === 'hit') continue; if (r === 'goal') { best = c + cost; end = [ks, card]; continue; }
        const k = key(t); if ((dist.get(k) ?? 1e9) > c + cost) { dist.set(k, c + cost); from.set(k, [ks, card]); (q[c + cost] ||= []).push(t); }
      }
    }
    if (!end) return null; const out = [end[1]]; for (let k = end[0]; from.has(k); k = from.get(k)[0]) out.unshift(from.get(k)[1]); return { n: best, prog: out };
  }
  const words = (abc, max, min = 1) => { let a = [''], out = []; for (let n = 1; n <= max; n++) { a = a.flatMap(w => abc.map(c => w + c)).filter(w => !/LR|RL|LLL|RRR/.test(w)); if (n >= min) out.push(...a); } return out; };
  const one = ops => ops.map(o => [o, [o], 1]), TURN = one(['F', 'L', 'R']), ARW = one(['0', '1', '2', '3']);
  const REP = words(['F', 'L', 'R'], 4).filter(w => w.includes('F')).flatMap(w => [2, 3, 4, 5, 6].map(n => [{ n, b: [...w] }, [...w.repeat(n)], 1 + w.length]));
  const BODY = words(['F', 'L', 'R'], 5, 2).filter(w => w.includes('F'));
  const plain = g => search(g, g.k === 1 ? ARW : TURN);
  function loops(g) { // もし。4 枚までの並びを全部ためす
    const abc = ['F', 'L', 'R', ...(g.c.includes('r') ? ['rL', 'rR'] : []), ...(g.c.includes('b') ? ['bL', 'bR'] : []), ...(g.wall ? ['kL', 'kR'] : [])]; let a = [[]];
    for (let n = 1; n <= 4; n++) { a = a.flatMap(p => abc.map(c => [...p, c])); for (const p of a) if (p.includes('F') && run(g, p).ok) return { n, prog: p }; } return null;
  }
  function solve(g) {
    if (g.k === 6) return loops(g);
    if (g.k === 4) return search(g, [...TURN, ...REP]);
    if (g.k === 5) { let b = plain(g); if (b) b = { ...b, fn: [] }; for (const w of BODY) { const r = search(g, [...TURN, ['A', [...w], 1]], (b ? b.n : 40) - w.length - 1); if (r && r.prog.includes('A') && (!b || r.n + w.length < b.n)) b = { n: r.n + w.length, prog: r.prog, fn: [...w] }; } return b; }
    return plain(g);
  }

  // ---------- 面を作る ----------
  const pick = (r, a) => a[Math.floor(r() * a.length)], int = (r, a, b) => a + Math.floor(r() * (b - a + 1));
  // 通ったます（x,y → 文字）を、正方形のます目に入れる
  function box(cells, d, k, min = 4, max = 7, r = Math.random) {
    const P = [...cells.keys()].map(s => s.split(',').map(Number)), x0 = Math.min(...P.map(p => p[0])), y0 = Math.min(...P.map(p => p[1])), bw = Math.max(...P.map(p => p[0])) - x0 + 1, bh = Math.max(...P.map(p => p[1])) - y0 + 1, w = Math.max(min, bw, bh); if (w > max) return null;
    const ox = Math.floor((w - bw) / 2), oy = Math.floor((w - bh) / 2), a = Array(w * w).fill('#'); for (const [s, c] of cells) { const [x, y] = s.split(',').map(Number); a[(y - y0 + oy) * w + x - x0 + ox] = c; } return { k, d, w, c: a.join(''), par: 0, lim: 0, wall: 0 };
  }
  const put = (g, i, ch) => ({ ...g, c: g.c.slice(0, i) + ch + g.c.slice(i + 1) });
  // かべを少しけずって、わき道を作る
  const dig = (r, g, n) => { const a = [...g.c]; for (let t = 0; n > 0 && t < 60; t++) { const i = Math.floor(r() * a.length); if (a[i] !== '#') continue; const x = i % g.w; if ([i - g.w, i + g.w, x ? i - 1 : -1, x < g.w - 1 ? i + 1 : -1].some(j => a[j] && a[j] !== '#')) { a[i] = '.'; n--; } } return { ...g, c: a.join('') }; };
  function walk(r, k, hard) { // 世界 1〜3。でたらめに歩いた道から作る
    const len = int(r, 2 + Math.round(hard * 8), 3 + Math.round(hard * 13)), cells = new Map([['0,0', 'S']]); let x = 0, y = 0, d = int(r, 0, 3); const d0 = r() < .6 ? d : int(r, 0, 3), way = ['0,0'];
    for (let i = 0; i < len; i++) { if (i && r() < .45) d = (d + (r() < .5 ? 1 : 3)) % 4; let ok = false; for (let t = 0; t < 4 && !ok; t++) { const s = `${x + DX[d]},${y + DY[d]}`; if (!cells.has(s)) { x += DX[d]; y += DY[d]; cells.set(s, '.'); way.push(s); ok = true; } else d = (d + 1) % 4; } if (!ok) return null; }
    cells.set(way[way.length - 1], 'G'); let g = box(cells, d0, k, hard < .25 ? 4 : hard < .6 ? 5 : 6, 7); if (!g) return null; g = dig(r, g, int(r, 0, 2 + Math.round(hard * 9)));
    if (k === 3) { const n = 1 + Math.floor(r() * (1 + hard * 2.2)); for (let i = 0; i < n; i++) { const f = [...g.c].map((c, j) => c === '.' ? j : -1).filter(j => j >= 0); if (!f.length) return null; g = put(g, pick(r, f), '*'); } }
    return g;
  }
  function lay(r, k, seq, d) { // 世界 4・5。プログラムを先に決めて、通ったあとを道にする
    const cells = new Map([['0,0', 'S']]); let x = 0, y = 0, d1 = d, last = ''; for (const o of seq) { if (o === 'L') d1 = (d1 + 3) % 4; else if (o === 'R') d1 = (d1 + 1) % 4; else { x += DX[d1]; y += DY[d1]; last = `${x},${y}`; if (!cells.has(last)) cells.set(last, '.'); } }
    if (!last || cells.get(last) !== '.' || cells.size < 4) return null; cells.set(last, 'G'); return box(cells, d, k, 5, 7);
  }
  const rw = (r, n) => { let s; do s = Array.from({ length: n }, () => r() < .58 ? 'F' : r() < .5 ? 'L' : 'R').join(''); while (!s.includes('F') || /LR|RL|LLL|RRR|LL|RR/.test(s)); return s; };
  function cond(r, hard) { // 世界 6。プログラムを動かしながら、まだ決めていないゆかの色とかべを決めていく
    const u = pick(r, hard < .2 ? ['r', 'b'] : hard < .5 ? ['r', 'b', 'k', 'rb'] : ['rb', 'rk', 'bk', 'rb', 'k']), n = int(r, 2, hard < .35 ? 2 : hard < .6 ? 3 : 4), p = []; for (const c of u) p.push(c + pick(r, ['L', 'R'])); while (p.length < n) p.push(r() < .65 ? 'F' : pick(r, ['L', 'R'])); if (p.length > 4) return null; if (!p.includes('F')) p[int(r, 0, p.length - 1)] = 'F';
    const prog = p.map(v => [r(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]), cells = new Map([['0,0', 'S']]), wl = new Set(), want = int(r, 5, 8 + Math.round(hard * 9)); let x = 0, y = 0, d = int(r, 0, 3); const d0 = d; let last = '', mv = 0;
    const flo = s => { if (!cells.has(s)) cells.set(s, r() < .34 && /[rb]/.test(u) ? pick(r, [...u].filter(c => c !== 'k')) : '.'); };
    for (let i = 0; i < 90 && mv < want; i++) { const op = prog[i % prog.length], c = op.length > 1 ? op[0] : ''; const ah = `${x + DX[d]},${y + DY[d]}`;
      if (c === 'k') { if (!cells.has(ah) && !wl.has(ah)) { if (r() < .4) wl.add(ah); else flo(ah); } if (!wl.has(ah)) continue; } else if (c && cells.get(`${x},${y}`) !== c) continue;
      const o = op[op.length - 1]; if (o === 'L') d = (d + 3) % 4; else if (o === 'R') d = (d + 1) % 4; else { if (wl.has(ah)) return null; const nw = !cells.has(ah); flo(ah); x += DX[d]; y += DY[d]; mv++; last = nw ? ah : ''; } }
    if (!last || mv < want) return null; cells.set(last, 'G'); const g = box(cells, d0, 6, 5, 7); if (g) g.wall = u.includes('k') ? 1 : 0; return g;
  }
  // 1 つ作って解く。気に入らなければ null。hard は 0〜1
  function make(r, k, hard) {
    let g = null;
    if (k <= 3) g = walk(r, k, hard);
    else if (k === 4) { const n = int(r, 2, 5), b = rw(r, int(r, 1, 1 + Math.round(1 + hard * 2))); let s = b.repeat(n); if (r() < hard) s = rw(r, int(r, 1, 2)) + s; if (r() < hard * .9) s += rw(r, int(r, 1, 2 + Math.round(hard))); if (r() < hard - .45) s += rw(r, int(r, 2, 3)).repeat(int(r, 2, 4)); g = lay(r, 4, s, int(r, 0, 3)); }
    else if (k === 5) { const b = rw(r, int(r, 2, 3 + Math.round(hard * 2))), n = int(r, 2, 4); let s = ''; for (let i = 0; i < n; i++) s += b + (r() < .55 + hard * .3 ? rw(r, 1 + (r() < hard * .6 ? 1 : 0)).replace(/^F$/, () => pick(r, ['L', 'R', 'F'])) : pick(r, ['L', 'R', ''])); g = lay(r, 5, s, int(r, 0, 3)); }
    else g = cond(r, hard);
    if (!g) return null; if (k === 4 || k === 5) g = dig(r, g, int(r, 0, Math.round(hard * 5)));
    const a = solve(g); if (!a || a.n < 1) return null; g.par = a.n;
    if (k >= 4) { g.lim = a.n + 1; if (k < 6) { const p = plain(g); if (p.n <= g.lim) return null; } }
    return g;
  }
  const pack = g => `${g.d}${g.w}${g.wall}${g.c}|${g.par}|${g.lim}`, unpack = (k, s) => { const [a, p, l] = s.split('|'); return { k, d: +a[0], w: +a[1], wall: +a[2], c: a.slice(3), par: +p, lim: +l }; };
  const seeded = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  return { DX, DY, tile, begin, starsOf, run, size, solve, plain, make, pack, unpack, seeded, put };
})();
