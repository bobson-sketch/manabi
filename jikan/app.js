// ---------- 時こくと時間 ----------
// 時こくは 0時からの分で持つ。ap は 午前・午後を つけるか
const HH = t => Math.floor(t / 60), MM = t => t % 60, pick = (a, b, s = 1) => a + s * rnd(0, Math.floor((b - a) / s));
const half = t => HH(t) < 12 ? '午前[ごぜん]' : '午後[ごご]', h12 = t => HH(t) % 12;
const fmt = (t, ap) => `${ap ? half(t) : ''}${ap ? h12(t) : HH(t)}時${MM(t) ? MM(t) + '分' : ''}`;
const dur = d => (HH(d) ? `${HH(d)}時間[じかん]` : '') + (MM(d) || !HH(d) ? `${MM(d)}分` : '');
const NAMES = ['ゆい', 'はると', 'あおい', 'そうた', 'ひまり', 'りく'];

// ---------- 答えの入れ方：箱に数を入れる ----------
// U = [{ u: 単位, lim: いちばん大きい数 }]、ans = 数の列、ap = 午前(0)・午後(1)も答えるとき
function slots(U, ans, done, ap = null) {
  const v = U.map(() => ''); let at = 0, pm = -1;
  const outs = U.map((f, i) => el('button', { className: 'box', ariaLabel: plain(f.u), on: () => { at = i; show(); } }, ''));
  const tg = ap == null ? null : ['午前[ごぜん]', '午後[ごご]'].map((t, i) => el('button', { className: 'ap', on: () => { pm = i; tone([600]); show(); } }, tx(t)));
  const go = el('button', { className: 'key go', disabled: true, on: () => { if (go.disabled) return; const got = v.map(x => +x || 0), ok = got.every((x, i) => x === ans[i]) && (ap == null || pm === ap); if (!ok) { v.fill(''); at = 0; if (ap != null) pm = -1; show(); } done(ok, got); } }, 'こたえる');
  function show() { outs.forEach((o, i) => { o.textContent = v[i]; o.classList.toggle('on', i === at && !locked); }); if (tg) tg.forEach((b, i) => b.setAttribute('aria-pressed', pm === i)); go.disabled = v[0] === '' || (ap != null && pm < 0); }
  // 次の字を入れると大きすぎるときは、次の箱へ移る
  function put(d) {
    if (v[at] !== '' && +(v[at] + d) > U[at].lim) { if (at === U.length - 1) return; at++; }
    if (v[at] === '0') v[at] = ''; v[at] += d; tone([520]);
    if (+(v[at] + '0') > U[at].lim && at < U.length - 1) at++; show();
  }
  const del = () => { if (v[at] === '' && at > 0) at--; v[at] = v[at].slice(0, -1); show(); };
  const ks = [...'12345', 'けす', ...'67890'].map(d => el('button', { className: 'key', style: d === 'けす' ? 'font-size:17px' : '', on: () => d === 'けす' ? del() : put(d) }, d));
  const pad = el('div', { className: 'pad' }, ks, go), key = e => { if (!pad.isConnected) return removeEventListener('keydown', key); if (pad.hidden) return; if (/^\d$/.test(e.key)) put(e.key); else if (e.key === 'Backspace') del(); else if (e.key === 'Enter' && document.activeElement.tagName !== 'BUTTON') go.click(); };
  addEventListener('keydown', key); let locked = false;
  const row = el('div', { className: 'ansb tm' }, tg ? el('span', { className: 'aps' }, tg) : null, U.map((f, i) => [outs[i], el('span', {}, tx(f.u))]));
  show(); return { el: el('div', {}, row, pad), lock: () => { locked = true; ans.forEach((x, i) => v[i] = String(x)); pm = ap == null ? -1 : ap; show(); pad.hidden = true; } };
}
const asTime = (t, ap, d) => slots([{ u: '時', lim: ap ? 11 : 12 }, { u: '分', lim: 59 }], [ap ? h12(t) : HH(t), MM(t)], d, ap ? +(HH(t) >= 12) : null);
const asDur = (x, d) => HH(x) ? slots([{ u: '時間[じかん]', lim: 9 }, { u: '分', lim: 59 }], [HH(x), MM(x)], d) : slots([{ u: '分', lim: 999 }], [x], d);

// ---------- 絵：時計と数直線 ----------
function clock(t, small) {
  const a = (MM(t) / 60) * 360, b = ((HH(t) % 12) + MM(t) / 60) * 30, p = (deg, r) => `${(60 + r * Math.sin(deg * Math.PI / 180)).toFixed(1)} ${(60 - r * Math.cos(deg * Math.PI / 180)).toFixed(1)}`;
  let s = '<circle cx="60" cy="60" r="55" class="fc"/>';
  for (let i = 0; i < 60; i++) s += `<path d="M${p(i * 6, i % 5 ? 51 : 47)}L${p(i * 6, 54)}" class="${i % 5 ? 'mt' : 'ht'}"/>`;
  for (let i = 1; i <= 12; i++) s += `<text x="${p(i * 30, 38).split(' ')[0]}" y="${+p(i * 30, 38).split(' ')[1] + 5}">${i}</text>`;
  s += `<path d="M60 60L${p(b, 28)}" class="hh"/><path d="M60 60L${p(a, 42)}" class="mh"/><circle cx="60" cy="60" r="4" class="pin"/>`;
  return svg('0 0 120 120', s, 'clk' + (small ? ' sm' : ''));
}
// 時こくの列を数直線にする。あいだに かかった時間を書く。ちょうどの時こくは 色を変える
function line(pts, ap) {
  const W = 340, seg = pts.slice(1).map((t, i) => t - pts[i]), raw = seg.map(d => Math.max(64, d * 2.2)), k = (W - 24) / raw.reduce((a, b) => a + b, 0);
  let x = 12, s = `<path d="M8 50H${W - 8}" class="ax"/>`; const xs = [x]; raw.forEach(w => xs.push(x += w * k));
  seg.forEach((d, i) => { const m = (xs[i] + xs[i + 1]) / 2; s += `<path d="M${xs[i] + 3} 46Q${m} 22 ${xs[i + 1] - 3} 46" class="arc"/><text x="${m}" y="22" text-anchor="middle" class="d">${plain(dur(d))}</text>`; });
  pts.forEach((t, i) => { const even = !MM(t) && i && i < pts.length - 1; const an = i === 0 ? 'start' : i === pts.length - 1 ? 'end' : 'middle', lx = xs[i] + (i === 0 ? -8 : i === pts.length - 1 ? 8 : 0); s += `<path d="M${xs[i]} 42V58" class="${even ? 'tk ev' : 'tk'}"/><text x="${lx}" y="${i % 2 ? 92 : 76}" text-anchor="${an}" class="${even ? 'tt ev' : 'tt'}">${plain(fmt(t, ap))}</text>`; });
  return svg(`0 0 ${W} 100`, s, 'tl');
}
// a から b までの点。あいだの「ちょうど」の時こくを入れる。何時間もあるときは 1時間ずつ
const marks = (a, b) => { const p = [a]; for (let t = Math.ceil((a + 1) / 60) * 60; t < b; t += 60) p.push(t); p.push(b); return p.length > 6 ? [a, Math.ceil((a + 1) / 60) * 60, Math.floor((b - 1) / 60) * 60, b].filter((x, i, q) => q.indexOf(x) === i) : p; };

// ---------- 考え方の文 ----------
// 数直線と同じく、ちょうどの時こくで区切って考える
function after(a, d, ap) { // a の d 分後
  const b = a + d, x = Math.ceil((a + 1) / 60) * 60;
  if (b < x) return [`分[ふん]の ところに ${d}分を たして、${fmt(b, ap)}。60分を こえないね。`];
  const u = x - a, rest = d - u, y = x + HH(rest) * 60, out = [`${fmt(a, ap)}から ちょうど ${fmt(x, ap)}までが ${u}分。`, `のこりは ${dur(d)}−${u}分で ${dur(rest)}。`];
  if (HH(rest)) out.push(`${fmt(x, ap)}の ${dur(HH(rest) * 60)}後は ${fmt(y, ap)}。`);
  if (MM(rest)) out.push(`${HH(rest) ? 'さらに ' : `${fmt(x, ap)}から `}${MM(rest)}分で ${fmt(b, ap)}。`);
  return out;
}
function before(b, d, ap) { // b の d 分前
  const a = b - d, y = b - MM(b);
  if (a >= y && MM(b)) return [`分[ふん]の ところから ${d}分を ひいて、${fmt(a, ap)}。`];
  const u = b - y, rest = d - u, x = y - HH(rest) * 60, out = [u ? `${fmt(b, ap)}から ちょうど ${fmt(y, ap)}まで もどると ${u}分。` : `${fmt(b, ap)}は ちょうどの 時[じ]こくだね。`, ...(u ? [`のこりは ${dur(d)}−${u}分で ${dur(rest)}。`] : [])];
  if (HH(rest)) out.push(`${fmt(y, ap)}の ${dur(HH(rest) * 60)}前は ${fmt(x, ap)}。`);
  if (MM(rest)) out.push(`${HH(rest) ? 'さらに ' : `${fmt(y, ap)}から `}${MM(rest)}分 もどって ${fmt(a, ap)}。`);
  return out;
}
function between(a, b, ap) {
  if (HH(a) === HH(b)) return [`分[ふん]の ちがいを 見[み]て、${MM(b)}−${MM(a)}で ${dur(b - a)}。`];
  const x = Math.ceil(a / 60) * 60, y = Math.floor(b / 60) * 60, out = [];
  if (x > a) out.push(`${fmt(a, ap)}から ちょうど ${fmt(x, ap)}までが ${x - a}分。`);
  if (y > x) out.push(`${fmt(x, ap)}から ${fmt(y, ap)}までが ${dur(y - x)}。`);
  if (b > y) out.push(`${fmt(y, ap)}から ${fmt(b, ap)}までが ${b - y}分。`);
  out.push(`あわせて ${dur(b - a)}。`); return out;
}
const why = a => el('div', { className: 'why' }, a.map(s => P(s)));

// ---------- 問題を作る ----------
/* ato と mae: a やさしい（ちょうどを またがない） b ちょうどを またぐ c 1分きざみ・1時間より長い・午前と午後
   p = { a: はじめの時こく, d: 時間 } */
const LV3 = [{ id: 'a', t: 'ちょうどを またがない' }, { id: 'b', t: 'ちょうどを またぐ' }, { id: 'c', t: '午前[ごぜん]・午後[ごご]も' }].map(l => ({ ...l, t: plain(l.t) }));
const ok12 = (t, ap) => ap ? HH(t) !== 12 && t >= 6 * 60 && t < 21 * 60 : t >= 60 && t < 12 * 60;
function span(l, back) {
  for (;;) {
    let a, d;
    if (l === 'a') { a = pick(60, 11 * 60 - 5, 5); d = pick(5, 50, 5); if (back ? MM(a) - d < 0 : MM(a) + d >= 60) continue; }
    else if (l === 'b') { a = pick(60 + 5, 11 * 60 - 5, 5); d = pick(10, 55, 5); if (MM(a) === 0 || (back ? MM(a) - d >= 0 : MM(a) + d < 60)) continue; }
    else { a = pick(7 * 60, 19 * 60, 1); d = pick(20, 170, 1); if (MM(d) === 0 || d < 60 && (back ? MM(a) - d >= 0 : MM(a) + d < 60)) continue; }
    const b = back ? a - d : a + d, ap = l === 'c';
    if (ok12(a, ap) && ok12(b, ap)) return { a, d };
  }
}
const qa = (p, l) => { const ap = l === 'c', b = p.a + p.d, q = `${fmt(p.a, ap)}の ${dur(p.d)}後の 時[じ]こくは？`; return { say: q, view: [clock(p.a), P(q, 'q')], input: d => asTime(b, ap, d), hint: () => MM(p.a) + p.d >= 60 ? `まず、${fmt(p.a, ap)}から ちょうど ${fmt(p.a - MM(p.a) + 60, ap)}まで 何分[なんぷん]かを 考[かんが]えよう。のこりを その あとに たすよ。` : '分[ふん]の ところに たすだけで いいよ。60分を こえないね。', ans: [P(`${fmt(b, ap)}だね。`), line(marks(p.a, b), ap), why(after(p.a, p.d, ap)), clock(b, 1)] }; };
const qb = (p, l) => { const ap = l === 'c', b = p.a - p.d, q = `${fmt(p.a, ap)}の ${dur(p.d)}前の 時[じ]こくは？`; return { say: q, view: [clock(p.a), P(q, 'q')], input: d => asTime(b, ap, d), hint: () => MM(p.a) < p.d ? `まず、${fmt(p.a, ap)}から ちょうど ${fmt(p.a - MM(p.a), ap)}まで もどると 何分[なんぷん]かを 考[かんが]えよう。のこりを そこから もどるよ。` : '分[ふん]の ところから ひくだけで いいよ。', ans: [P(`${fmt(b, ap)}だね。`), line(marks(b, p.a), ap), why(before(p.a, p.d, ap)), clock(b, 1)] }; };
const qk = (p, l) => { const ap = l === 'c', b = p.a + p.d, q = `${fmt(p.a, ap)}から ${fmt(b, ap)}までの 時間[じかん]は？`; return { say: q, view: [el('div', { className: 'two' }, clock(p.a, 1), el('b', {}, '→'), clock(b, 1)), P(q, 'q')], input: d => asDur(p.d, d), hint: () => HH(p.a) === HH(b) ? '同[おな]じ 時[じ]の あいだだから、分[ふん]の ちがいを 見[み]よう。' : `ちょうど ${fmt(Math.ceil(p.a / 60) * 60, ap)}で 分[わ]けて 考[かんが]えよう。`, ans: [P(`${dur(p.d)}だね。`), line(marks(p.a, b), ap), why(between(p.a, b, ap))] }; };

// 文章題。場面ごとに 3 つの聞き方。[絵, 時間の はんい, はじまる時こくの はんい, 作る(a, b, D, n)]
const SC = [
  ['🚶', [10, 35], [7 * 60 + 20, 8 * 60], { f: (A, B, D, n) => `${n}さんは ${A}に 家[いえ]を 出[で]て、${D} 歩[ある]いて 学校[がっこう]に 着[つ]きました。学校[がっこう]に 着[つ]いた 時[じ]こくは 何時[なんじ] 何分[なんぷん]ですか。`, b: (A, B, D, n) => `${n}さんの 家[いえ]から 学校[がっこう]までは、歩[ある]いて ${D} かかります。${B}に 学校[がっこう]に 着[つ]くには、何時[なんじ] 何分[なんぷん]に 家[いえ]を 出[で]れば よいですか。`, k: (A, B, D, n) => `${n}さんは ${A}に 家[いえ]を 出[で]て、${B}に 学校[がっこう]に 着[つ]きました。学校[がっこう]まで 何分[なんぷん] かかりましたか。` }],
  ['🎹', [15, 50], [15 * 60 + 30, 17 * 60 + 30], { f: (A, B, D, n) => `${n}さんは ${A}から ${D} ピアノを れんしゅうしました。れんしゅうが 終[お]わったのは 何時[なんじ] 何分[なんぷん]ですか。`, b: (A, B, D, n) => `${n}さんは ピアノを ${D} れんしゅうして、${B}に 終[お]わりました。れんしゅうを 始[はじ]めたのは 何時[なんじ] 何分[なんぷん]ですか。`, k: (A, B, D, n) => `${n}さんは ${A}から ${B}まで ピアノを れんしゅうしました。れんしゅうした 時間[じかん]は 何分[なんぷん]ですか。` }],
  ['🍰', [25, 45], [13 * 60 + 30, 15 * 60 + 30], { f: (A, B, D) => `${A}に ケーキを オーブンに 入[い]れました。${D} やくと できあがります。できあがる 時[じ]こくは 何時[なんじ] 何分[なんぷん]ですか。`, b: (A, B, D) => `ケーキを やくのに ${D} かかります。${B}に できあがるには、何時[なんじ] 何分[なんぷん]に オーブンに 入[い]れれば よいですか。`, k: (A, B) => `${A}に ケーキを オーブンに 入[い]れたら、${B}に やきあがりました。やいた 時間[じかん]は 何分[なんぷん]ですか。` }],
  ['🚃', [20, 95], [8 * 60 + 30, 10 * 60 + 30], { f: (A, B, D) => `${A}に 電車[でんしゃ]に のって、${D} のりました。電車[でんしゃ]を おりたのは 何時[なんじ] 何分[なんぷん]ですか。`, b: (A, B, D) => `おばあちゃんの 家[いえ]の 駅[えき]まで、電車[でんしゃ]で ${D} かかります。${B}に 着[つ]くには、何時[なんじ] 何分[なんぷん]の 電車[でんしゃ]に のれば よいですか。`, k: (A, B) => `${A}に 電車[でんしゃ]に のって、${B}に おりました。電車[でんしゃ]に のって いた 時間[じかん]は どれだけですか。` }],
  ['🎬', [75, 130], [13 * 60, 15 * 60 + 30], { f: (A, B, D) => `${A}に 映画[えいが]が 始[はじ]まりました。映画[えいが]の 長[なが]さは ${D}です。終[お]わる 時[じ]こくは 何時[なんじ] 何分[なんぷん]ですか。`, b: (A, B, D) => `${D}の 映画[えいが]が、${B}に 終[お]わりました。映画[えいが]が 始[はじ]まったのは 何時[なんじ] 何分[なんぷん]ですか。`, k: (A, B) => `${A}に 始[はじ]まった 映画[えいが]が、${B}に 終[お]わりました。映画[えいが]の 長[なが]さは どれだけですか。` }],
  ['🏊', [40, 100], [10 * 60, 11 * 60 + 40], { f: (A, B, D) => `${A}から プールで ${D} およぎました。プールを 出[で]たのは 何時[なんじ] 何分[なんぷん]ですか。`, b: (A, B, D) => `プールで ${D} およいで、${B}に 出[で]ました。およぎ始[はじ]めたのは 何時[なんじ] 何分[なんぷん]ですか。`, k: (A, B) => `${A}に プールに 入[はい]って、${B}に 出[で]ました。およいだ 時間[じかん]は どれだけですか。` }]
];
// p = { s: 場面, k: f/b/k, a, d, n: 名前 }。a やさしい（5分きざみ・1時間より短い）、b 1分きざみ・午前と午後
function scene(l) {
  for (;;) {
    const s = rnd(0, SC.length - 1), [, [d0, d1], [a0, a1]] = SC[s];
    if (l === 'a' && d0 >= 60) continue;
    const d = l === 'a' ? pick(d0, Math.min(d1, 55), 5) : pick(d0, d1, 1), a = l === 'a' ? pick(a0, a1, 5) : pick(a0, a1, 1);
    if (l === 'a' && (a >= 12 * 60 || a + d >= 12 * 60)) { const t = a % (12 * 60); if (t < 60 || t + d >= 12 * 60) continue; return { s, k: one(['f', 'b', 'k']), a: t, d, n: rnd(0, 5) }; }
    if (!ok12(a, true) || !ok12(a + d, true)) continue; // 12時台の時こくは 出さない（「午後0時」と「午後12時」で まよわせない）
    return { s, k: one(['f', 'b', 'k']), a, d, n: rnd(0, 5) };
  }
}
function qs(p, l) {
  const ap = l === 'b', [e, , , T] = SC[p.s], b = p.a + p.d, A = fmt(p.a, ap), B = fmt(b, ap), D = dur(p.d), n = NAMES[p.n], q = T[p.k](A, B, D, n);
  const res = p.k === 'f' ? { input: d => asTime(b, ap, d), ans: [P(`${B}だね。`), line(marks(p.a, b), ap), why(after(p.a, p.d, ap))] } : p.k === 'b' ? { input: d => asTime(p.a, ap, d), ans: [P(`${A}だね。`), line(marks(p.a, b), ap), why(before(b, p.d, ap))] } : { input: d => asDur(p.d, d), ans: [P(`${D}だね。`), line(marks(p.a, b), ap), why(between(p.a, b, ap))] };
  const hint = p.k === 'f' ? `${A}の ${D}後を もとめるよ。` : p.k === 'b' ? `${B}の ${D}前を もとめるよ。もどって 考[かんが]えよう。` : `${A}から ${B}までの 時間[じかん]を もとめるよ。ちょうどの 時[じ]こくで 分[わ]けよう。`;
  return { say: q, view: [el('i', { className: 'em em1' }, e), P(q, 'q')], hint: () => hint, ...res };
}

// たんい。p = { k: 種類, x: 数 }。a 時間と分、b 分と秒
function unit(l) { const k = l === 'a' ? one(['hm', 'mh']) : one(['ms', 'sm']), x = k === 'hm' || k === 'ms' ? pick(1, 3) * 60 + pick(5, 55, 5) : pick(65, 190); return { k, x: k === 'mh' || k === 'sm' ? (MM(x) ? x : x + 5) : x }; }
function qu({ k, x }) {
  const [big, small] = k === 'hm' || k === 'mh' ? ['時間[じかん]', '分'] : ['分', '秒[びょう]'], A = `${HH(x)}${big}${MM(x)}${small}`, S = `${x}${small}`, q = k === 'hm' || k === 'ms' ? `${A}は 何[なん]${small}？` : `${S}は 何[なん]${big} 何[なん]${small}？`;
  const U = [{ u: big, lim: 9 }, { u: small, lim: 59 }];
  return { say: q, view: [P(q, 'q'), el('p', { className: 'big' }, tx(k === 'hm' || k === 'ms' ? A : S))], input: d => k === 'hm' || k === 'ms' ? slots([{ u: small, lim: 999 }], [x], d) : slots(U, [HH(x), MM(x)], d),
    hint: () => `1${big}は 60${small}だよ。`, ans: [P(k === 'hm' || k === 'ms' ? `60×${HH(x)}＝${60 * HH(x)}、${60 * HH(x)}＋${MM(x)}で ${S}。` : `${x}の 中[なか]に 60は ${HH(x)}こ。のこりは ${MM(x)}${small}。だから ${A}。`)] };
}

start({ key: 'jikan-rec-v1', kana: false, step: ['ato', 'mae', 'kan', 'bun'], modes: [
  { id: 'ato', t: '〇分後', levels: LV3, make: l => span(l, false), build: qa },
  { id: 'mae', t: '〇分前', levels: LV3, make: l => span(l, true), build: qb },
  { id: 'kan', t: 'かかった時間', levels: LV3, make: l => span(l, false), build: qk },
  { id: 'bun', t: '文章題', levels: [{ id: 'a', t: 'やさしい' }, { id: 'b', t: '1分きざみ・午前と午後' }], make: scene, build: qs },
  { id: 'tan', t: 'たんい', levels: [{ id: 'a', t: '時間と分' }, { id: 'b', t: '分と秒' }], make: unit, build: qu }
] });
