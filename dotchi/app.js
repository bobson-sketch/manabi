// ---------- どっちが すごい？ ----------
// [番号, 絵, 名前, { テーマ: [小, 大, ひとこと] }]
const X = /*ITEMS*/[];
const KEY = 'dotchi-rec-v1', BY = Object.fromEntries(X.map(x => [x[0], x]));
const KD = { a: 'りくの 動物[どうぶつ]', o: '水[みず]の 生[い]きもの', b: '鳥[とり]と 虫[むし]', d: '恐竜[きょうりゅう]', v: 'のりもの', t: 'たてもの', n: '自然[しぜん]', x: 'うちゅう', g: '人[ひと]と もの' };
// テーマ: [絵, 名前, 問い, 大きいほうの言い方]
const TH = { L: ['📏', '長[なが]さ', '長[なが]いのは どっち？', '長[なが]い'], W: ['⚖️', '重[おも]さ', '重[おも]いのは どっち？', '重[おも]い'], H: ['🗼', '高[たか]さ', '高[たか]いのは どっち？', '高[たか]い'], S: ['💨', '速[はや]さ', '速[はや]いのは どっち？', '速[はや]い'],
  Y: ['🎂', '長生[ながい]き', '長生[ながい]きなのは どっち？', '長生[ながい]きの'], T: ['🌡️', '温度[おんど]', '温度[おんど]が 高[たか]いのは どっち？', '温度[おんど]が 高[たか]い'], D: ['🤿', '深[ふか]さ', '深[ふか]いのは どっち？', '深[ふか]い'], P: ['🪐', '星[ほし]の 大[おお]きさ', '大[おお]きいのは どっち？', '大[おお]きい'] };
const TK = Object.keys(TH), POOL = Object.fromEntries(TK.map(t => [t, X.filter(x => x[3][t])]));
const LV = { e: ['やさしい', 2.5, 60], n: ['ふつう', 1.5, 4], h: ['むずかしい', 0, 1.9] };
const RANK = [[0, '🥚', 'みならい'], [15, '🐣', 'かけだし'], [40, '🥉', 'くらべ 名人[めいじん]'], [80, '🥈', 'くらべ たつじん'], [130, '🥇', 'くらべ はかせ'], [190, '👑', 'くらべ 王[おう]'], [X.length, '🌈', 'くらべ でんせつ']];

// ---------- 数字 ----------
const num = n => { n = +n.toPrecision(n >= 1000 ? 6 : 4); return n >= 1e8 ? (n / 1e8) + '億[おく]' : n >= 1e4 ? +(n / 1e4).toPrecision(4) + '万[まん]' : n.toLocaleString('en-US'); };
const span = (a, b, u) => a === b ? num(a) + u : `${num(a)}〜${num(b)}${u}`;
const size = v => v < 1 ? Math.round(v * 100) + 'cm' : num(v) + 'm';
const FMT = {
  L: ([, v]) => size(v), H: ([, v]) => size(v), D: ([, v]) => num(v) + 'm', P: ([, v]) => num(v) + 'km',
  W: ([, v]) => v < 1 ? Math.round(v * 1000) + 'g' : v < 1000 ? num(v) + 'kg' : num(v / 1000) + 't', S: ([, v]) => '時速[じそく] ' + num(v) + 'km',
  Y: ([a, b]) => b < .1 ? span(Math.round(a * 52), Math.round(b * 52), '週間[しゅうかん]') : a < 1 ? span(Math.round(a * 12), Math.round(b * 12), 'か月[げつ]') : span(a, b, '年[ねん]'),
  T: ([, v]) => (v < 0 ? 'マイナス ' : '') + num(Math.abs(v)) + '℃'
};
const val = (x, t) => FMT[t](x[3][t]), mid = (x, t) => (x[3][t][0] + x[3][t][1]) / 2, big = (a, b, t) => mid(a, t) > mid(b, t) ? a : b;
// どれくらい差があるか。幅のある数字は、近いほうの端どうしで見る。温度は 0 をまたぐので引き算をもとにする
function gap(a, b, t) { const h = big(a, b, t), l = h === a ? b : a, lo = h[3][t][0], hi = l[3][t][1]; return t === 'T' ? 1 + (lo - hi) / (10 + Math.min(Math.abs(lo), Math.abs(hi))) : lo / hi; }
const LOW = t => t === 'Y' ? 1.4 : 1.15;
const near = (a, b, t, lv) => { if (a === b) return false; const g = gap(a, b, t); return g >= Math.max(LOW(t), LV[lv][1]) && g <= LV[lv][2]; };
// 数字が飛びぬけていて、その難しさでは相手が 3 つに足りないものは、差の近い 3 つと組む。どのものも必ず出るようにするため
const lone = {}; const pals = (a, t, lv) => lone[a[0] + t + lv] ||= POOL[t].filter(b => near(a, b, t, lv)).length > 2 ? [] : POOL[t].filter(b => a !== b && gap(a, b, t) >= LOW(t)).sort((b, c) => gap(a, b, t) - gap(a, c, t)).slice(0, 3);
const fits = (a, b, t, lv) => near(a, b, t, lv) || pals(a, t, lv).includes(b) || pals(b, t, lv).includes(a);

// ---------- 記録 ----------
R = { s: true, j: false, lv: 'e', th: '*', two: ['e', 'n'], d: {}, c: {}, u: {}, b: {}, o: {}, dy: {}, q: [] };
const okR = v => v && v.d && v.c && v.b && v.dy && Array.isArray(v.q);
try { for (const k of [KEY, KEY + '.bak']) { let v; try { v = JSON.parse(localStorage.getItem(k)); } catch (e) {} if (okR(v)) { R = { ...R, ...v }; break; } } } catch (e) {}
if (!LV[R.lv]) R.lv = 'e'; if (R.th !== '*' && !TH[R.th]) R.th = '*'; R.two = [0, 1].map(i => LV[R.two[i]] ? R.two[i] : 'e');
const save = () => { try { const o = localStorage.getItem(KEY); if (o) localStorage.setItem(KEY + '.bak', o); localStorage.setItem(KEY, JSON.stringify(R)); } catch (e) {} };
const got = () => X.filter(x => R.c[x[0]]).length, rank = n => RANK.filter(r => n >= r[0]).pop();
// 正解したら出てきたものを図鑑に入れる。はじめてのものだけを返す
function win(xs) { const nw = xs.filter(x => !R.c[x[0]]), b = rank(got()); xs.forEach(x => R.c[x[0]] = (R.c[x[0]] || 0) + 1); const a = rank(got()); return { nw, up: a !== b ? a : null }; }
function count(ok) { const d = R.d[day()] = R.d[day()] || [0, 0]; d[1]++; if (ok) d[0]++; }
const used = (xs, t) => { xs.forEach(x => R.u[x[0] + t] = (R.u[x[0] + t] || 0) + 1); R.q = [...R.q, xs.map(x => x[0]).sort().join('') + t].slice(-400); };

// ---------- 出題 ----------
// 出た回数の少ないもの、種類のちがう組み合わせを先に出す。rng を渡すと、だれがやっても同じ問題になる
function pick(t, lv, { keep, keepWins, rng, avoid = [] } = {}) {
  const r = rng || Math.random, one = a => a[Math.floor(r() * a.length)]; let best, bs = 1e9;
  const few = rng ? POOL[t] : shuffle(POOL[t]).sort((a, b) => (R.u[a[0] + t] || 0) - (R.u[b[0] + t] || 0)).slice(0, 6);
  for (const wide of [0, 1]) {
    for (let i = 0; i < 160; i++) {
      const a = keep || one(i % 2 ? few : POOL[t]), b = i % 4 === 1 && pals(a, t, lv).length ? one(pals(a, t, lv)) : one(POOL[t]);
      if (a === b || avoid.includes(b[0]) || (!keep && avoid.includes(a[0])) || !(wide ? gap(a, b, t) >= LOW(t) : fits(a, b, t, lv))) continue;
      if (keep && !wide && keepWins != null && (big(a, b, t) === a) !== keepWins) continue;
      let s = r() * 1.2 + (a[0][0] === b[0][0] ? .8 : 0);
      if (!rng) s += (R.u[a[0] + t] || 0) * (keep ? 0 : 1) + (R.u[b[0] + t] || 0) + (R.q.includes([a[0], b[0]].sort().join('') + t) ? 6 : 0);
      if (s < bs) { bs = s; best = [a, b]; }
    }
    if (best) break;
  }
  return best && { t, p: r() < .5 ? best : [best[1], best[0]] };
}
const seeded = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ h >>> 15, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; };
const bag = []; const theme = () => { if (R.th !== '*') return R.th; if (!bag.length) bag.push(...shuffle(['L', 'W', 'S', 'Y', 'H', 'T', 'D', 'P', 'L', 'W', 'S', 'Y'])); return bag.pop(); };

// ---------- 部品 ----------
const hue = x => x[0][0] === 'd' ? `filter:hue-rotate(${(+x[0].slice(1) * 67) % 360}deg)` : '';
const em = (x, st = '', c = '') => PIC[x[0]] ? el('span', { className: 'em pic' + c, ariaHidden: 'true', style: st, innerHTML: `<svg viewBox="0 0 100 100">${PIC[x[0]]}</svg>` }) : el('span', { className: 'em' + c, ariaHidden: 'true', style: hue(x) + ';' + st }, x[1]);
const long = x => { const w = Math.max(...(KANA ? x[2].replace(RB, '$2') : plain(x[2].replace(/ /g, '|')).replace(/\|/g, ' ')).split(/[ （）・]/).map(t => t.length)); return w > 9 ? ' l2' : w > 7 ? ' l1' : ''; };
const Tx = (tag, t, c = '', ...k) => el(tag, { className: c + (KANA ? '' : ' rb') }, tx(t), ...k);
const stage = (...k) => { $('stage').replaceChildren(...k.flat(9).filter(Boolean)); scrollTo({ top: 0 }); };
const card = (...k) => el('div', { className: 'cd' }, k);
const times = (h, l, t) => { const r = mid(h, t) / mid(l, t); return r < 10 ? +r.toFixed(1) : num(+r.toPrecision(2)); };
const seg = (opts, cur, set, cls) => el('div', { className: cls }, opts.map(([id, ...k]) => el('button', { ariaPressed: cur === id, on: () => set(id) }, k)));

// くらべた絵。2 つを同じものさしで並べる
function picture(p, t) {
  const m = p.map(x => mid(x, t)), mx = Math.max(...m);
  if (t === 'S') return el('div', { className: 'rc' }, p.map((x, i) => el('div', { className: 'ln' }, em(x, `--to:calc((100% - 44px) * ${(m[i] / mx).toFixed(4)})`, ' f'))));
  if (t === 'Y') return el('div', { className: 'yr' }, p.map((x, i) => el('div', {}, em(x), el('s', { style: `width:max(3px,calc((100% - 46px) * ${(m[i] / mx).toFixed(5)}));background:${i ? 'var(--blul)' : 'var(--redl)'}` }))));
  if (t === 'D') return el('div', { className: 'sea' }, p.map((x, i) => el('span', { style: `left:${i ? 72 : 28}%;top:${(22 + 160 * m[i] / mx).toFixed(1)}px` }, em(x), el('span', {}, tx(val(x, t))))));
  if (t === 'W') {
    const s = m[0] > m[1] ? -1 : 1, d = 5 + Math.min(11, 4 * Math.log10(mx / Math.min(...m)) * 2), y = (x, k) => PIC[p[k][0]] ? `<svg x="${x - 22}" y="42" width="44" height="44" viewBox="0 0 100 100">${PIC[p[k][0]]}</svg>` : `<text x="${x}" y="78" font-size="38" text-anchor="middle" style="font-family:'Apple Color Emoji','Noto Color Emoji',sans-serif;${hue(p[k])}">${p[k][1]}</text>`;
    return svg('0 0 220 140', `<path d="M110 90L88 132H132Z" fill="var(--soft)"/><g class="bm" style="transform:rotate(${s * d}deg)"><rect x="14" y="84" width="192" height="8" rx="4" fill="var(--ink)"/>${y(38, 0)}${y(182, 1)}</g>`, 'see');
  }
  if (t === 'T') { const lo = Math.min(...m), k = v => mx === v ? 94 : 94 * Math.max(.1, lo < 0 ? .16 : lo / mx); return el('div', { className: 'tm' }, p.map((x, i) => el('div', {}, el('u', {}, el('s', { style: `height:${k(m[i]).toFixed(1)}%;background:${m[i] <= 0 ? '#3c8ff0' : m[i] < 60 ? '#f2a51e' : '#e2362a'}` })), em(x)))); }
  // 長さ・高さ・星。小さすぎて見えないものは、しるしを出す
  return el('div', { className: 'sd' }, p.map((x, i) => { const z = 128 * m[i] / mx; return el('div', {}, z < 9 ? el('i', {}, 'ここ！↓') : null, em(x, `font-size:${Math.max(2.5, z).toFixed(1)}px`)); }));
}
const WHAT = { Y: '生[い]きる 長[なが]さ', P: '直径[ちょっけい]' };
function explain(q) {
  const { p, t } = q, h = big(p[0], p[1], t), l = h === p[0] ? p[1] : p[0];
  const line = t === 'T' ? `${num(mid(h, t) - mid(l, t))}度[ど]も ちがうよ！` : `${h[2]}の ${WHAT[t] || TH[t][1]}は、${l[2]}の やく ${times(h, l, t)}倍[ばい]！`;
  return el('div', { className: 'cmpx' }, picture(p, t), Tx('p', line, 't'), [h, l].map(x => x[3][t][2] ? el('p', { className: 'n' + (KANA ? '' : ' rb') }, em(x, '', ' i'), tx(`${x[2]}：${x[3][t][2]}`)) : null));
}
const fresh = w => [w.nw.length ? Tx('p', `✨ 図鑑[ずかん]に ${w.nw.map(x => x[2]).join('と ')}が 入[はい]ったよ！`, 'new') : null, w.up ? Tx('p', `${w.up[1]} 「${w.up[2]}」に なった！`, 'new') : null];

// 2 つの札。選んだら after(正しいか) を呼ぶ
function duel(q, { champ, after, next }) {
  const { p, t } = q, h = big(p[0], p[1], t), fb = el('div', { ariaLive: 'polite' }); let over = false;
  const bs = p.map((x, i) => el('button', { className: 'cn ' + (i ? 'b' : 'r'), on: () => choose(i) }, champ === x ? Tx('span', 'チャンピオン', 'ch') : null, em(x), Tx('span', x[2], 'nm' + long(x))));
  const box = el('div', { className: 'vs' }, bs);
  function choose(i) {
    if (over) return; over = true; const ok = p[i] === h; count(ok); used(p, t); box.classList.add('done');
    bs.forEach((b, k) => { b.disabled = true; b.classList.add(p[k] === h ? 'win' : 'lose'); b.append(Tx('span', val(p[k], t), 'vl')); if (p[k] === h) b.append(el('span', { className: 'em cr', ariaHidden: 'true' }, '👑')); });
    const w = ok ? win(p) : { nw: [], up: null }, r = after(ok, h) || {}; save(); tone(ok ? (r.big ? [523, 659, 784, 1047] : [660, 880, 1100]) : [392, 330]);
    say(`${ok ? 'せいかい！' : 'ざんねん！'}${h[2]}のほうが${TH[t][3]}よ`.replace('のよ', 'よ'));
    const go = el('button', { className: 'bt go', on: next }, r.label || 'つぎの しょうぶ');
    fb.replaceChildren(el('div', { className: 'fb ' + (ok ? 'ok' : 'ng') }, el('b', { className: 't' }, ok ? one(['せいかい！', 'すごい！', 'おみごと！']) : 'ざんねん！ ぎゃくだったね'), r.msg ? Tx('p', r.msg) : null), go, explain(q), ...fresh(w).filter(Boolean));
    rec(); go.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  const ask = () => say(`${TH[t][2]}${p[0][2]}と、${p[1][2]}`);
  ask();
  return [el('p', { className: 'q' + (KANA ? '' : ' rb') }, ico(TH[t][0]), tx(TH[t][2])), box, fb];
}
const ico = e => el('span', { className: 'em i', ariaHidden: 'true' }, e);
const bar = (m, h, x = 'やめる') => el('div', { className: 'bar', id: 'bar' }, el('button', { className: 'x', on: home }, x), Tx('span', m, 'm'), h ? el('span', { className: 'h' }, h) : null);
const result = (icon, ttl, sub, again, extra) => { stage(card(el('div', { className: 'center' }, el('span', { className: 'em bg', style: 'font-size:84px' }, icon), el('p', { className: 'score', style: 'font-size:42px' }, tx(ttl)), Tx('p', sub, 'q'), extra, el('button', { className: 'bt go', on: again }, 'もういちど やる'), el('button', { className: 'bt', style: 'width:100%;margin-top:10px', on: home }, 'さいしょに もどる')))); tone([523, 659, 784, 1047]); rec(); };

// ---------- かちぬき ----------
// 勝ったほうが残る。3 回続けて勝ったら殿堂入りして、2 つとも入れかわる
function kachi() {
  let life = 3, n = 0, champ = null, run = 0, last = []; const bk = R.th + R.lv, hall = [];
  function step() {
    let t = theme();
    if (champ && !champ[3][t]) { const own = Object.keys(champ[3]); t = R.th === '*' ? one(own) : t; }
    let q = champ && pick(t, R.lv, { keep: champ, keepWins: Math.random() < .5, avoid: last });
    if (!q) { champ = null; run = 0; q = pick(t, R.lv, { avoid: last }); }
    last = [...last, ...q.p.map(x => x[0])].slice(-8);
    const top = () => bar(`${n}かい せいかい`, '❤️'.repeat(life) + '🤍'.repeat(3 - life));
    stage(card(top(), duel(q, { champ, next: () => life ? step() : end(), after: (ok, h) => {
      if (ok) n++; else life--;
      $('bar').replaceWith(top());
      run = h === champ ? run + 1 : 1; champ = h; let msg = ''; const b = R.b[bk] || 0;
      if (run >= 3) { hall.push(h); R.o[h[0]] = (R.o[h[0]] || 0) + 1; msg = `🏆 ${h[2]}が 3回[かい] つづけて 勝[か]って、殿堂[でんどう]入[い]り！`; champ = null; run = 0; }
      if (n > b) R.b[bk] = n;
      return { msg, big: !!msg, label: life ? 'つぎの しょうぶ' : 'けっかを みる' };
    } })));
  }
  const b0 = R.b[bk] || 0;
  const end = () => result(n > b0 ? '🎉' : '🥊', `${n}かい せいかい`, n > b0 ? 'しんきろく！' : `いちばんの きろくは ${R.b[bk] || 0}かい`, kachi, hall.length ? [Tx('p', `🏆 殿堂[でんどう]入[い]り`, ''), el('div', { className: 'fs' }, hall.map(x => el('span', {}, em(x), el('span', {}, tx(x[2])))))] : null);
  step();
}

// ---------- きょうの しょうぶ ----------
// 日付から問題を作るので、同じ日ならどの端末でも同じ 10 問になる
function today() {
  const d = day(), rng = seeded('dotchi' + d), qs = [], av = []; const ts = []; while (ts.length < 10) { const t = TK[Math.floor(rng() * TK.length)]; if (ts.filter(x => x === t).length < 2) ts.push(t); }
  ts.forEach((t, i) => { const q = pick(t, i < 4 ? 'e' : i < 8 ? 'n' : 'h', { rng, avoid: av }); av.push(...q.p.map(x => x[0])); qs.push(q); });
  let i = 0, s = 0;
  const top = () => bar(`${i + 1}もんめ / 10`, `⭕ ${s}`);
  const step = () => stage(card(top(), duel(qs[i], { next: () => ++i < 10 ? step() : end(), after: ok => { if (ok) s++; $('bar').replaceWith(top()); return { label: i < 9 ? 'つぎの しょうぶ' : 'けっかを みる' }; } })));
  const end = () => { R.dy[d] = Math.max(R.dy[d] || 0, s); save(); result(s === 10 ? '🏅' : '💮', `10もん中[ちゅう] ${s}もん`, s === 10 ? 'ぜんもん せいかい！ かんぺき！' : s >= 7 ? 'よく できました！ スタンプを おしたよ。' : 'さいごまで がんばったね！ スタンプを おしたよ。', today, Tx('p', 'あしたは ちがう もんだいが 出[で]るよ。')); };
  step();
}

// ---------- ならべっこ ----------
function narabe() {
  const n = { e: 3, n: 4, h: 5 }[R.lv]; let i = 0, s = 0, recent = [];
  function make() {
    const t = theme(), min = Math.max(LOW(t), { e: 1.8, n: 1.35, h: 1.15 }[R.lv]);
    for (const k of [min, LOW(t)]) for (let c = 0; c < 400; c++) {
      const o = []; for (const x of shuffle(POOL[t]).sort((a, b) => (R.u[a[0] + t] || 0) - (R.u[b[0] + t] || 0) + (c ? Math.random() * 6 - 3 : 0))) { if (o.length === n) break; if (!recent.includes(x[0]) && o.every(y => gap(x, y, t) >= k) && (o.length < 1 || o.some(y => gap(x, y, t) < 12))) o.push(x); }
      if (o.length === n) { recent = [...recent, ...o.map(x => x[0])].slice(-15); return { t, o: shuffle(o), r: [...o].sort((a, b) => mid(b, t) - mid(a, t)) }; }
    }
    return null;
  }
  function step() {
    const q = make() || make(); const sel = []; let miss = 0, over = false; const fb = el('div', { ariaLive: 'polite' });
    const bs = q.o.map(x => el('button', { on: () => { if (over) return; const k = sel.indexOf(x); if (k >= 0) sel.splice(k); else sel.push(x); tone([520]); show(); if (sel.length === n) judge(); } }, el('b', {}), em(x), Tx('span', x[2], 'nm')));
    const show = () => bs.forEach((b, k) => { const j = sel.indexOf(q.o[k]); b.className = j >= 0 ? 'on' : ''; b.firstChild.textContent = j >= 0 ? j + 1 : ''; });
    const list = el('div', { className: 'od' }, bs);
    function judge() {
      const c = sel.filter((x, k) => x === q.r[k]).length, ok = c === n;
      if (!ok && !miss) { miss = 1; over = true; tone([420, 370]); fb.replaceChildren(el('div', { className: 'fb ng' }, el('b', { className: 't' }, 'おしい！ もういちど'), Tx('p', c ? `${c}つ あって いるよ。` : 'ぜんぶ いれかえて みよう。')), el('button', { className: 'bt go', on: () => { sel.length = 0; over = false; fb.replaceChildren(); show(); } }, 'ならべなおす')); fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
      over = true; count(ok && !miss); used(q.r, q.t); if (ok) s++; const w = ok ? win(q.r) : { nw: [], up: null }; save(); tone(ok ? [660, 880, 1100] : [392, 330]);
      list.replaceChildren(...q.r.map((x, k) => el('button', { disabled: true, className: 'on' + (ok ? ' g' : '') }, el('b', {}, k + 1), em(x), Tx('span', x[2], 'nm'), Tx('span', val(x, q.t), 'v'))));
      fb.replaceChildren(el('div', { className: 'fb ' + (ok ? 'ok' : 'ng') }, el('b', { className: 't' }, ok ? 'せいかい！' : 'こたえは この じゅんばん')), el('button', { className: 'bt go', on: () => ++i < 5 ? step() : result(s === 5 ? '🏅' : '💮', `5もん中[ちゅう] ${s}もん`, s === 5 ? 'ぜんぶ ならべられた！' : 'よく がんばったね！', narabe) }, i < 4 ? 'つぎの もんだい' : 'けっかを みる'), ...fresh(w).filter(Boolean)); rec(); fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    const qt = `${TH[q.t][3]} じゅんに おしてね`; say(qt.replace('のじゅん', 'じゅん'));
    stage(card(bar(`${i + 1}もんめ / 5`, `⭕ ${s}`), el('p', { className: 'q' + (KANA ? '' : ' rb') }, ico(TH[q.t][0]), tx(qt)), list, fb));
  }
  step();
}

// ---------- ふたりで ----------
function two() {
  const N = ['あかチーム', 'あおチーム'];
  stage(card(bar('ふたりで しょうぶ', '', '← もどる'), Tx('p', '1台[だい]を ふたりで つかって、5もんずつ こたえるよ。', ''), [0, 1].map(i => el('div', { style: 'margin:12px 0' }, el('div', { className: 'tn ' + 'rb'[i] }, N[i]), seg(Object.entries(LV).map(([k, v]) => [k, v[0]]), R.two[i], k => { R.two[i] = k; save(); two(); }, 'lvs'))), el('button', { className: 'bt go', on: play }, 'はじめる')));
  function play() {
    let i = 0; const s = [0, 0], av = [];
    function step() {
      const w = i % 2, q = pick(theme(), R.two[w], { avoid: av.slice(-12) }); av.push(...q.p.map(x => x[0]));
      const top = () => bar(`🔴 ${s[0]} たい ${s[1]} 🔵`);
      stage(card(top(), el('div', { className: 'tn ' + 'rb'[w] }, `${N[w]}の ばん（${(i >> 1) + 1}もんめ / 5）`), duel(q, { next: () => ++i < 10 ? step() : end(), after: ok => { if (ok) s[w]++; $('bar').replaceWith(top()); return { label: i < 9 ? `つぎは ${N[1 - w]}` : 'けっかを みる' }; } })));
    }
    const end = () => result(s[0] === s[1] ? '🤝' : '🏆', `${s[0]} たい ${s[1]}`, s[0] === s[1] ? 'ひきわけ！ いい しょうぶ！' : `${N[s[0] > s[1] ? 0 : 1]}の かち！`, two);
    step();
  }
}

// ---------- ずかん ----------
let kind = 'a';
function zukan() {
  const n = got(), r = rank(n), nx = RANK.find(x => x[0] > n), xs = X.filter(x => x[0][0] === kind);
  stage(card(bar(`図鑑[ずかん] ${n} / ${X.length}`, '', '← もどる'), Tx('p', `${r[1]} ${r[2]}${nx ? `（あと ${nx[0] - n}こで ${nx[1]}）` : ''}`, ''), el('div', { className: 'prog' }, el('i', { style: `width:${100 * n / X.length}%` })),
    el('div', { className: 'kd' }, Object.entries(KD).map(([k, v]) => { const a = X.filter(x => x[0][0] === k); return el('button', { className: KANA ? '' : 'rb', ariaPressed: kind === k, on: () => { kind = k; zukan(); } }, tx(v), el('br'), `${a.filter(x => R.c[x[0]]).length}/${a.length}`); })),
    el('div', { className: 'zk' }, xs.map(x => { const c = R.c[x[0]] || 0; return c ? el('button', { className: KANA ? '' : 'rb', on: () => detail(x) }, em(x), el('span', { className: long(x) }, tx(x[2])), el('small', {}, '⭐'.repeat(c >= 10 ? 3 : c >= 4 ? 2 : 1), R.o[x[0]] ? ' 🏆' : '')) : el('button', { className: 'no', disabled: true, ariaLabel: 'まだ 見つけて いない カード' }, el('span', { className: 'em' }, '❓'), '？？？'); }))));
}
function detail(x) {
  stage(card(el('div', { className: 'bar' }, el('button', { className: 'x', on: zukan }, '← もどる')), em(x, 'font-size:110px;display:block;text-align:center'), Tx('p', x[2], 'q center'),
    el('table', { className: 'st' }, el('tbody', {}, Object.keys(x[3]).map(t => { const o = [...POOL[t]].sort((a, b) => mid(b, t) - mid(a, t)), k = o.findIndex(y => mid(y, t) === mid(x, t)) + 1; return el('tr', {}, el('td', { className: KANA ? '' : 'rb' }, `${TH[t][0]} `, tx(TH[t][1]), el('small', {}, tx(x[3][t][2] || ''))), el('td', { className: KANA ? '' : 'rb' }, tx(val(x, t)), el('small', { style: 'text-align:right' }, tx(`${o.length}この 中[なか]で ${k}番[ばん]`)))); }))),
    R.o[x[0]] ? Tx('p', `🏆 殿堂[でんどう]入[い]り ${R.o[x[0]]}回[かい]`, 'new') : null));
  say(x[2]);
}

// ---------- はじめの画面 ----------
function home() {
  try { speechSynthesis.cancel(); } catch (e) {}
  const t = R.dy[day()], b = R.b[R.th + R.lv] || 0, st = Object.keys(R.dy).length;
  const mb = (c, e, n, s, f) => el('button', { className: 'mb ' + c, on: f }, el('span', { className: 'em', ariaHidden: 'true' }, e), Tx('b', n), el('small', {}, tx(s)));
  stage(el('div', { className: 'home' }, mb('w', t == null ? '📅' : '💮', 'きょうの しょうぶ', t == null ? `10もん。スタンプ ${st}こ` : `きょうは ${t}もん せいかい。スタンプ ${st}こ`, today),
    mb('', '🥊', 'かちぬき', b ? `きろく ${b}かい` : 'どこまで いける？', kachi), mb('', '🔢', 'ならべっこ', 'じゅんばんに ならべる', narabe), mb('', '👭', 'ふたりで', '1台[だい]で しょうぶ', two), mb('', '📖', '図鑑[ずかん]', `${got()} / ${X.length}`, zukan)),
    el('div', { className: 'pk', style: 'margin-top:10px' }, Tx('h2', 'むずかしさ'), seg(Object.entries(LV).map(([k, v]) => [k, v[0]]), R.lv, k => { R.lv = k; save(); home(); }, 'lvs'),
      Tx('h2', 'なにを くらべる？'), seg([['*', el('span', { className: 'em' }, '🎲'), 'ぜんぶ'], ...TK.map(k => [k, el('span', { className: 'em' }, TH[k][0]), tx(TH[k][1])])], R.th, k => { R.th = k; bag.length = 0; save(); home(); }, 'ths' + (KANA ? '' : ' rb'))));
  rec();
}
function rec() {
  const t = R.d[day()] || [0, 0];
  $('rec').replaceChildren(el('h2', {}, `きょう ${t[0]}もん せいかい`), el('div', { className: 'wk' }, [6, 5, 4, 3, 2, 1, 0].map(n => { const d = new Date(); d.setDate(d.getDate() - n); const v = (R.d[day(n)] || [0])[0]; return el('div', { className: R.dy[day(n)] != null ? 'full' : '' }, KANA ? ['にち', 'げつ', 'か', 'すい', 'もく', 'きん', 'ど'][d.getDay()] : '日月火水木金土'[d.getDay()], el('b', {}, v || '・')); })));
}
const aa = () => { KANA = !R.j; $('aa').textContent = KANA ? 'あ' : '漢'; };
$('modes').hidden = $('lv').hidden = true;
$('aa').onclick = () => { R.j = !R.j; save(); aa(); home(); };
$('snd').setAttribute('aria-pressed', !!R.s);
$('snd').onclick = () => { R.s = !R.s; save(); if (!R.s) try { speechSynthesis.cancel(); } catch (e) {} $('snd').setAttribute('aria-pressed', !!R.s); };
let sure = 0; $('del').onclick = e => { const b = e.currentTarget; if (!sure) { sure = 1; b.textContent = 'もういちど おすと きえます'; setTimeout(() => { sure = 0; b.textContent = 'きろくを ぜんぶ けす'; }, 5000); return; } Object.assign(R, { d: {}, c: {}, u: {}, b: {}, o: {}, dy: {}, q: [] }); try { localStorage.removeItem(KEY + '.bak'); localStorage.setItem(KEY, JSON.stringify(R)); } catch (er) {} sure = 0; b.textContent = 'けしました'; home(); };
aa(); home();
