// ---------- おねがいの 種類（app.js の つづき） ----------
// MORE[種類]: make(つかう ものの しぼり, むずかしさ, なかま) は おねがいか null、test(おねがい) は [できたか, できない わけ, できた あとに なかまが 行く マス]
// おねがいの ks は つかう もの、at は なかまが 待つ マス、to は 行き先の マス、fj は 行き先の なかま
const DIR = [[1, 0], [-1, 0], [0, 1], [0, -1]], PAN = k => k !== 'g';
// まっすぐ つづく n マスで、f に あう ならび
function run(n, f) { for (const [dx, dy] of DIR) for (let i = 0; i < N * N; i++) { const [x, y] = xy(i), ex = x + dx * (n - 1), ey = y + dy * (n - 1); if (ex < 0 || ey < 0 || ex >= N || ey >= N) continue; const a = Array.from({ length: n }, (_, j) => idx(x + dx * j, y + dy * j)); if (a.every(land) && f(a)) return a; } return null; }
const longest = () => { let n = 1; while (n < N && run(n + 1, () => true)) n++; return n; };
const around = (i, all) => { const [x, y] = xy(i), a = []; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && (all || !dx || !dy) && x + dx >= 0 && y + dy >= 0 && x + dx < N && y + dy < N) a.push(idx(x + dx, y + dy)); return a; };
// a の となりから b の となりまで、ok の マスだけを とおる いちばん 短い みちの マス数。つながらなければ 0
function route(a, b, ok) { const end = new Set(near(b)), seen = new Set([a, b]); let now = near(a).filter(i => i !== b && land(i) && ok(i)), n = 1; while (now.length) { const nx = []; for (const i of now) { if (seen.has(i)) continue; if (end.has(i)) return n; seen.add(i); nx.push(...near(i).filter(j => !seen.has(j) && land(j) && ok(j))); } now = nx; n++; } return 0; }
const things = o => R.u.filter(k => USE[o] ? USE[o](k) : !['g', 'd', 'w'].includes(k)), two = o => shuffle(things(o)).slice(0, 2);
const told = ks => `あたらしく おいたのは、${ks.map(k => `${nm(k)} ${placed(k)}こ`).join('と、')} だよ。`;
const stand = i => i != null && land(i) && !['w', 't'].includes(top(i));
const MORE = {
  // みずを くっつけて、きめられた 広さの いけ
  pond: {
    make() { const n = ri(3, 6); return groups(i => top(i) === 'w').some(g => g.length === n) ? null : { n, ks: ['w'], text: `みずを ${n}マス くっつけて、いけを つくってね。` }; },
    test(q) { const gs = groups(i => top(i) === 'w'), g = gs.find(a => a.length === q.n); return [!!g, gs.length ? `みず ${q.n}マスの いけが ないよ。いま あるのは、${gs.map(a => a.length + 'マス').join('と、')}だよ。ななめは くっついて いないよ。` : 'まだ いけが ないよ。みずを くっつけて おいてね。', g && g.flatMap(near).find(stand)]; }
  },
  // なかまの ところまで すなの みち。3年生は できるだけ 少ない すなで
  path: {
    make(o, lv, by) {
      const fr = R.p.map((c, j) => j).filter(j => j !== by && stand(R.p[j])), ts = lands().filter(i => top(i) === 't'), fj = fr.length ? pick(fr) : -1; if (fj < 0 && ts.length !== 1) return null;
      const to = fj < 0 ? ts[0] : R.p[fj], [x, y] = xy(to), far = i => { const [a, b] = xy(i); return Math.abs(a - x) + Math.abs(b - y); };
      const at = pick(lands().filter(i => stand(i) && !R.p.some((c, j) => j !== by && c === i) && far(i) >= 3 && far(i) <= (lv === 3 ? 7 : 5) && route(i, to, () => true) && !route(i, to, a => top(a) === 's'))); if (at == null) return null;
      const n = route(at, to, () => true), who = fj < 0 ? 'きの' : FR[fj][0] + 'の';
      return { at, to, fj, n, lv, ks: ['s'], why: fj < 0 ? 'きの そばで おひるねしたいな。' : `${who} ところへ あそびに いきたいな。`, text: `${who} ところまで、すなの みちを つないでね。${lv === 3 ? 'つかう すなは、できるだけ すくなくしてね。' : ''}` };
    },
    test(q) { if (!route(q.at, q.to, i => top(i) === 's')) return [false, 'すなの みちが、まだ つながって いないよ。ななめは つながらないよ。']; const n = placed('s'); return [q.lv !== 3 || n <= q.n, `みちは つながったね。でも すなを ${n}こ つかったよ。${q.n}こで つなげるかな？`, near(q.to).find(i => land(i) && top(i) === 's' && i !== q.at)]; }
  },
  // 1 だんずつ たかくなる かいだん
  stairs: {
    make(o, lv) { const n = lv === 3 ? ri(4, 5) : ri(3, 4), k = pick(things('b')), L = Array.from({ length: n }, (_, i) => i + 1); if (n > longest() || this.find(n, k)) return null; return { n, k, ks: [k], text: `${nm(k)}で、${L.map(i => i + 'だん').join('、')}と たかくなる かいだんを つくってね。`, ...(lv === 3 ? { ask: `${nm(k)}は ぜんぶで なんこ つかった？`, ans: n * (n + 1) / 2, hint: `${L.join('＋')}を けいさんしてみよう。`, how: `${L.join('＋')}＝${n * (n + 1) / 2}` } : {}) }; },
    find: (n, k) => run(n, a => a.every((i, j) => tower(i, j + 1, k))),
    test(q) { const a = this.find(q.n, q.k); return [!!a, `${nm(q.k)}が 1だんから ${q.n}だんまで、まっすぐ じゅんばんに ならんだ かいだんが みつからないよ。`, a && a[q.n - 1]]; }
  },
  // いまの いちばんより 1 だん たかい とう
  high: {
    make() { const m = Math.max(...lands().map(stackN)); return m < 1 || m >= MAXH - 1 ? null : { n: m + 1, any: 'b', text: `いま いちばん たかい とうは ${m}だん。それより 1だん たかい とうを つくってね。` }; },
    test(q) { const i = lands().find(a => stackN(a) === q.n); return [i != null, `まえの とうは ${q.n - 1}だん だったよ。それより 1だん たかい とうは、なんだんかな？ いちばん したの じめんは かぞえないよ。`, i]; }
  },
  // なかまの まわりを かこむ。3年生は ななめも
  ring: {
    make(o, lv, by) {
      const k = o === 't' ? 't' : o === 'f' || Math.random() < .5 ? 'f' : pick(things('b')), all = lv === 3, n = all ? 8 : 4, q = { k, all, n };
      const at = pick(lands().filter(i => { const a = around(i, all); return stand(i) && a.length === n && a.every(land) && !R.p.some((c, j) => j !== by && c === i) && this.count({ ...q, at: i }) < n / 2; })); if (at == null) return null;
      return { ...q, at, ...(k === 'f' ? { any: 'f' } : { ks: [k] }), why: k === 'f' ? 'おはなに かこまれたいな。' : k === 't' ? 'もりの なかで おひるねしたいな。' : 'ひみつきちが ほしいな。', text: `${FR[by][0]}の まわり ${n}マスを、${k === 'f' ? 'すきな いろの はな' : nm(k)}で かこんでね。${all ? 'ななめも いれてね。' : ''}` };
    },
    count: q => around(q.at, q.all).filter(i => land(i) && (q.k === 'f' ? flower(i) : top(i) === q.k)).length,
    test(q) { const n = this.count(q); return [n === q.n, `まわりの ${q.n}マスの うち、${n}マスが できたよ。のこりは なんマスかな？`]; }
  },
  // じゅんばんの つづき。見本は はじめだけ 見せる
  alt: {
    make(o, lv) {
      const a = shuffle(R.u.filter(k => USE[o] ? USE[o](k) : PAN(k))).slice(0, 2), m = longest(); if (a.length < 2 || m < 5) return null;
      const u = lv === 3 ? pick([[0, 1, 1], [0, 0, 1]]) : [0, 1], n = Math.min(m, lv === 3 ? ri(6, 7) : ri(5, 6)), s = Array.from({ length: n }, (_, i) => a[u[i % u.length]]), v = lv === 3 ? 4 : 3;
      return this.find(s) ? null : { s, n, ks: a, v: [s.map((k, i) => i < v ? k : '?')], text: lv === 3 ? `えの じゅんばんを つづけて、まっすぐ ${n}こ ならべてね。` : `${nm(a[0])}と ${nm(a[1])}を かわりばんこに、まっすぐ ${n}こ ならべてね。` };
    },
    find: s => run(s.length, a => a.every((i, j) => top(i) === s[j])),
    test(q) { const a = this.find(q.s); return [!!a, `じゅんばんの とおりに まっすぐ ${q.n}こ ならんだ ところが みつからないよ。はじめの 1つも かぞえてね。`]; }
  },
  // かがみうつし。左半分だけ 見せる
  mirror: {
    make(o, lv) {
      const ks = shuffle(R.u.filter(k => PAN(k) && k !== 't')).slice(0, lv === 3 ? 2 : 1), a = ks.concat('g'), h = lv === 3 ? 3 : 2;
      let p; do p = Array.from({ length: h }, () => [pick(a), pick(a)]); while (!a.every(k => p.flat().includes(k)) || p.every(([x, y]) => x === y));
      const full = p.map(([x, y]) => [x, y, y, x]); return hasPat(full) ? null : { p: full, v: p.map(r => [...r, '?', '?']), mi: 1, ks, text: 'あかい せんで おった とき、ぴったり かさなる かたちに してね。？の ところは、じぶんで かんがえてね。' };
    },
    test: q => [hasPat(q.p), 'ひだりと みぎが かがみの ように なって いないみたい。せんに ちかい ところから じゅんばんに みてね。']
  },
  // 2 しゅるいを あわせて
  mix: {
    make(o) { const ks = two(o), n = ri(6, 10); return ks.length < 2 ? null : { n, ks, text: `${nm(ks[0])}と ${nm(ks[1])}を、あわせて ${n}こ おいてね。なんこずつかは、じぶんで きめてね。` }; },
    test(q) { const [a, b] = q.ks.map(placed); return [a + b === q.n && a > 0 && b > 0, told(q.ks) + (a && b ? `あわせて ${q.n}こに してね。` : 'りょうほう つかってね。')]; }
  },
  // ここから 3年生。たて・よこ・たかさの はこ
  box: {
    make() { const k = pick(things('b')), a = ri(2, 3), b = ri(2, 3), h = ri(2, 3), s = a * b * h; return s > 12 || this.find(a, b, h, k) ? null : { a, b, u: h, k, ks: [k], text: `${nm(k)}で はこを つくってね。たて ${a}マス、よこ ${b}マス、たかさ ${h}だん。`, ask: `${nm(k)}は ぜんぶで なんこ つかった？`, ans: s, hint: `1だんに ${a * b}こ。それが ${h}だん あるよ。`, how: `${a}×${b}＝${a * b}、${a * b}×${h}＝${s}` }; },
    find: (a, b, h, k) => groups(i => tower(i, h, k)).find(g => { const r = rectOf(g); return r && (r[0] === a && r[1] === b || r[0] === b && r[1] === a); }),
    test(q) { const g = this.find(q.a, q.b, q.u, q.k); return [!!g, `たて ${q.a}、よこ ${q.b}、たかさ ${q.u}だんの はこが みつからないよ。なかまで ぜんぶ つんでね。`, g && g[0]]; }
  },
  // 広さだけ きまった しかく。たてと よこは 自分で
  area: {
    make() { const n = pick([6, 8, 12]); return this.find(n) ? null : { n, ks: ['d'], text: `はたけを ぜんぶで ${n}マスの、ながしかくに してね。たてと よこは、じぶんで きめてね。` }; },
    find: n => groups(i => top(i) === 'd').find(g => { const r = rectOf(g); return r && g.length === n; }),
    test(q) { const g = this.find(q.n); return [!!g, `${q.n}マスの ながしかくの はたけが みつからないよ。たて×よこが ${q.n}に なるのは、なんマスと なんマスかな？`, g && g[0]]; }
  },
  // ぶんすう
  frac: {
    make() { const d = ri(2, 4), m = ri(2, d === 4 ? 3 : 4), n = d * m, ks = two('f'); return ks.length < 2 ? null : { d, m, n, ks, text: `はなを ぜんぶで ${n}こ うえてね。その ${d}ぶんの1を ${nm(ks[0])}、のこりを ${nm(ks[1])}に してね。` }; },
    test(q) { const [a, b] = q.ks.map(placed); return [a === q.m && b === q.n - q.m, told(q.ks) + (a + b !== q.n ? `ぜんぶで ${q.n}こに してね。` : `${q.n}こを ${q.d}つに わけた 1つぶんは、なんこかな？`)]; }
  },
  // なんばい
  bai: {
    make() { const m = ri(2, 3), t = ri(2, 4), ks = two('f'); return ks.length < 2 ? null : { m, u: t, ks, text: `${nm(ks[0])}を ${m}こ、${nm(ks[1])}を その ${t}ばい うえてね。` }; },
    test(q) { const [a, b] = q.ks.map(placed); return [a === q.m && b === q.m * q.u, told(q.ks) + (a !== q.m ? `${nm(q.ks[0])}は ${q.m}こ だよ。` : `${q.m}この ${q.u}ばいは、なんこかな？`)]; }
  },
  // あまりの ある わり算
  rem: {
    make() { const a = ri(3, 5), b = ri(2, 3), r = ri(1, a - 1), n = a * b + r, k = pick(things('b')); return lands().some(i => tower(i, a, k)) ? null : { a, b, n, k, ks: [k], text: `${nm(k)}が ${n}こ あると するよ。${a}こ つんだ とうを、つくれるだけ つくってね。`, ask: `とうは ${b}つ できたね。${n}この ${nm(k)}は、なんこ あまる？`, ans: r, hint: `とうに つかったのは ${a}×${b}＝${a * b}こ だよ。`, how: `${n}÷${a}＝${b} あまり ${r}` }; },
    test(q) { const g = lands().filter(i => tower(i, q.a, q.k)); return [g.length === q.b, `${q.a}こ つんだ とうが ${g.length}つ あるよ。${q.n}こ あると、いくつ つくれるかな？`, g[0]]; }
  }
};
// なかまごとの おねがい。: の あとは つかう もの（f はな、b つむ もの、g はたけと き、t き）
const TYPES = {
  1: [['cnt', 'pat', 'tow', 'pond', 'path', 'stairs', 'ring', 'alt', 'mirror', 'mix', 'high'], ['cnt:f', 'pat:f', 'ring:f', 'alt:f', 'mix:f', 'path'], ['tow', 'cnt:b', 'stairs', 'high', 'mix:b', 'path'], ['cnt:g', 'pat:g', 'pond', 'ring:t', 'path', 'alt'], ['pat', 'pat:3', 'alt', 'mirror', 'ring', 'pond']],
  3: [['farm', 'wall', 'row:f', 'pat', 'path', 'stairs', 'ring', 'alt', 'mirror', 'box', 'area', 'frac', 'bai', 'rem'], ['row:f', 'pat:f', 'ring:f', 'frac', 'bai', 'path'], ['wall', 'tows', 'stairs', 'box', 'rem', 'path'], ['farm', 'row:t', 'area', 'ring:t', 'path', 'bai'], ['pat', 'pat:3', 'alt', 'mirror', 'box', 'frac']]
};
// どうして ほしいのか
const WHY = { tow: ['とおくの うみが みたいな。', 'おほしさまに ちかづきたいな。'], tows: ['とうの ならぶ まちに したいな。'], pat: ['ゆめで みた かたちだよ。', 'ひみつの マークなんだ。'], pond: ['みずあびが したいな。', 'おさかなを よびたいな。'], stairs: ['ぴょんぴょん のぼりたいな。', 'たかい ところへ いきたいな。'], high: ['もっと たかい ところが いいな。', 'くもに さわって みたいな。'], alt: ['おまつりの かざりを つくろう。', 'きれいに ならべたいな。'], mirror: ['かがみって ふしぎだね。', 'おりがみ みたいに したいな。'], mix: ['プレゼントに したいんだ。', 'まぜると たのしいね。'], farm: ['トマトを そだてたいな。'], area: ['おやさいを たくさん そだてたいな。'], wall: ['かぜを ふせぐ かべが ほしいな。'], row: ['きれいな おにわに したいな。'], box: ['おおきな たからばこを つくろう。'], frac: ['はなの もようを かんがえたよ。'], bai: ['おはなを ふやしたいな。'], rem: ['いい ことを かんがえたよ。'] };
const whyOf = q => q.why || (q.t === 'cnt' ? q.k === 's' ? 'おすなばで あそびたいな。' : q.k === 'd' ? 'おやさいを そだてたいな。' : q.k === 't' ? 'すずしい こかげが ほしいな。' : USE.f(q.k) ? 'おはなみが したいな。' : 'おうちの ざいりょうに するよ。' : pick(WHY[q.t] || ['']));
// できた ときの ひとこと
const THX = { tow: 'うわあ、たかーい！', tows: 'まちみたいに なったね！', high: 'いちばん たかいね！', stairs: 'のぼれたよ！', pond: 'わあい、いけだ！', path: 'あそびに こられたよ！', pat: 'ぴったり おなじだ！', mirror: 'かがみ みたい！', alt: 'きれいに ならんだね！', farm: 'おやさいが できそう！', area: 'ひろい はたけだね！', wall: 'がんじょうな かべだね！', box: 'りっぱな はこだね！', row: 'すてきな おにわだね！', mix: 'きれいに まざったね！' };
const thxOf = q => q.t === 'ring' ? q.k === 'f' ? 'おはなに かこまれて うれしいな！' : q.k === 't' ? 'もりみたいで おちつくな！' : 'ひみつきちだ！' : THX[q.t] || 'ありがとう！';
