// ---------- 5 つのアプリで共通の部分 ----------
const $ = id => document.getElementById(id);
const el = (t, a = {}, ...k) => { const e = document.createElement(t); for (const [n, v] of Object.entries(a)) n === 'on' ? e.onclick = v : n in e && n !== 'style' ? e[n] = v : e.setAttribute(n, v); e.append(...k.flat(9).filter(x => x != null && x !== false)); return e; };
const svg = (vb, inner, cls = '') => { const d = document.createElement('div'); d.innerHTML = `<svg viewBox="${vb}" class="${cls}" aria-hidden="true">${inner}</svg>`; return d.firstChild; };
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), one = a => a[rnd(0, a.length - 1)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// 原稿の「漢字[かんじ]」。ひらがなのアプリでは読みだけ、漢字のアプリではふりがなにして分かち書きの空白を消す
const RB = /([一-鿿々〆]+)\[([ぁ-ゖー]+)\]/g;
const plain = t => String(t).replace(RB, '$1').replace(/ /g, '');
let KANA = true;
// 数で 変わる ふりがな。原稿は「${b}本[ほん]」のように 1 とおりで 書き、画面に 出す ときに 数に 合わせる（3本[ぼん]・15分[ふん]・5日間[かかん]・2人[ふたり]）。声は kazu が 直す
const furi = t => String(t).replace(/(\d+)(本\[[ほぼぽ]ん|分\[[ふぷ]ん|人\[にん|日間\[にちかん|日\[にち)\]/g, (m, a, u) => {
  const n = +a, d = n % 10, k = u[0], q = r => a + u.slice(0, u.indexOf('[') + 1) + r + ']';
  if (k === '本') return q(d === 3 || n && n % 1000 === 0 ? 'ぼん' : [0, 1, 6, 8].includes(d) ? 'ぽん' : 'ほん');
  if (k === '分') return q([2, 5, 7, 9].includes(d) ? 'ふん' : 'ぷん');
  if (k === '人') return n === 1 ? q('ひとり') : n === 2 ? q('ふたり') : m;
  return !KANA && (n > 1 && n < 11 || [14, 20, 24].includes(n)) ? q(u.startsWith('日間') ? 'かかん' : 'か') : m;
});
function tx(t) {
  t = furi(t); if (KANA) return [t.replace(RB, '$2')];
  const out = []; let i = 0; t = t.replace(/(?<![A-Za-z0-9']) | (?![A-Za-z0-9'])/g, m => '').replace(/([A-Za-z']) ?(?=[0-9])/g, '$1 ');
  for (const m of t.matchAll(RB)) { if (m.index > i) out.push(t.slice(i, m.index)); out.push(el('ruby', {}, m[1], el('rt', {}, m[2]))); i = m.index + m[0].length; }
  if (i < t.length) out.push(t.slice(i)); return out;
}
const P = (t, c = '') => el('p', { className: c + (KANA ? '' : ' rb') }, tx(t));
let ac, R, touched = false;
addEventListener('pointerdown', () => touched = true, { once: true });
// 読み上げ用。ひらがなや「」のすぐあとの助詞「は」「へ」を、声に出すとおりの「わ」「え」にする。分かち書きの空白が残っているうちに使う
// 漢字・カタカナ・数字のあとは声のほうが正しく読むので変えない（数字のあとを「わ」にすると「3羽」と読まれる）。「はは」「せいは（制覇）」と、ことば 1 つだけの読み上げも変えない
const koe = t => { t = String(t); return /[ 　、。？！?!「]/.test(t.trim()) ? t.replace(/([ぁ-ゖ」□])([はへ])(?=[ 　、。？！?!「『（(…〜0-9０-９]|$)/g, (m, a, b, i, s) => { const w = s.slice(0, i + 2).split(/[ 　、。？！?!「『（(・]/).pop(); return /^(はは|せいは|へへ+)$/.test(w) ? m : a + (b === 'は' ? 'わ' : 'え'); }) : t; };
// ふりがなが付いた字は、ふりがなで読ませる。「時[じ]こく」を「ときこく」、「海[かい]そう」を「うみそう」と読まれないように
// 声がひらがなのままだと読みちがえることばは、カタカナで渡す。「じてんしゃ」は、文の切れ目に来ると「じてんしや」と読まれる
const KAKI = [[/じてんしゃ/g, 'ジテンシャ']];
// 絵文字は 声に しない（国旗の絵文字は「中国の国旗」のように 名前を 読まれる）
// 数字と 数え方は、読みを かなにして 渡す。「1こ」は、文の 中だと「いちこ」と 読まれる（ほかに 2つ・1ぽん・1ぷん・1ひとり・3ひき など）。読みが 変わる ものだけ 直す
const kazu = (() => {
  const D = ['', 'いち', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち', 'きゅう'], DAY = { 2: 'ふつか', 3: 'みっか', 4: 'よっか', 5: 'いつか', 6: 'むいか', 7: 'なのか', 8: 'ようか', 9: 'ここのか', 10: 'とおか', 14: 'じゅうよっか', 20: 'はつか', 24: 'にじゅうよっか' };
  const H = [, 'ひゃく', 'にひゃく', 'さんびゃく', 'よんひゃく', 'ごひゃく', 'ろっぴゃく', 'ななひゃく', 'はっぴゃく', 'きゅうひゃく'], S = [, 'せん', 'にせん', 'さんぜん', 'よんせん', 'ごせん', 'ろくせん', 'ななせん', 'はっせん', 'きゅうせん'];
  const yomi = n => (S[Math.floor(n / 1000)] || '') + (H[Math.floor(n / 100) % 10] || '') + (n % 100 >= 10 ? (n % 100 >= 20 ? D[Math.floor(n / 10) % 10] : '') + 'じゅう' : '') + D[n % 10];
  // つまる 音。six は、6 と 100 も つまるか
  const tsu = (n, six) => { const y = yomi(n), d = n % 10; return d === 1 ? y.replace(/いち$/, 'いっ') : d === 6 && six ? y.replace(/ろく$/, 'ろっ') : d === 8 ? y.replace(/はち$/, 'はっ') : d ? '' : n % 100 ? y.replace(/じゅう$/, 'じゅっ') : n % 1000 && six ? y.replace(/く$/, 'っ') : ''; };
  const h = (n, a) => { const p = { ひ: 'ぴ', ほ: 'ぽ', は: 'ぱ', ふ: 'ぷ' }[a[0]] + a.slice(1), b = { ひ: 'び', ほ: 'ぼ', は: 'ば', ふ: 'ぷ' }[a[0]] + a.slice(1), t = tsu(n, true), d = n % 10; return t ? t + p : yomi(n) + (d === 3 || n % 1000 === 0 ? b : d === 4 && a === 'ふん' ? p : a); };
  const last = (n, o) => o[n % 10] ? yomi(n - n % 10) + o[n % 10] : '';
  const R = [
    [/^(こ|かい)/, (n, u) => tsu(n, true) && tsu(n, true) + u], [/^(さつ|さい|しゅう|そく)/, (n, u) => tsu(n) && tsu(n) + u],
    [/^[ひびぴ]き/, n => h(n, 'ひき')], [/^[ほぼぽ]ん/, n => h(n, 'ほん')], [/^(はい|ぱい)/, n => h(n, 'はい')], [/^[ふぷ]ん/, n => h(n, 'ふん')],
    [/^ひとり/, n => n === 1 && 'ひとり'], [/^ふたり/, n => n === 2 && 'ふたり'], [/^にん/, n => n === 1 ? 'ひとり' : n === 2 ? 'ふたり' : last(n, { 4: 'よ' }) && last(n, { 4: 'よ' }) + 'にん'],
    [/^にち/, n => DAY[n]], [/^はこ/, n => n < 3 && ['', 'ひと', 'ふた'][n] + 'はこ'], [/^(えん|ねん)/, (n, u) => last(n, { 4: 'よ' }) && last(n, { 4: 'よ' }) + u], [/^つ/, n => n < 10 && [, 'ひとつ', 'ふたつ', 'みっつ', 'よっつ', 'いつつ', 'むっつ', 'ななつ', 'やっつ', 'ここのつ'][n]], [/^(じかん|じ)/, (n, u) => last(n, { 4: 'よ', 7: 'しち', 9: 'く' }) && last(n, { 4: 'よ', 7: 'しち', 9: 'く' }) + u]
  ];
  const X = /(^|[^\d.,])(\d{1,4})(こ|かい|さつ|さい|しゅう|そく|[ひびぴ]き|[ほぼぽ]ん|はい(?=[ずぶのをにではも 、。]|$)|ぱい|[ふぷ]ん|ひとり|ふたり|にん|にち|はこ|えん(?![ぴそじ])|ねん|つ(?![づっ])|じかん|じ(?=[はの、。 にをでもが]|から|まで|ごろ|$))/g;
  return t => String(t).replace(X, (m, a, n, u) => { const r = +n && R.find(([x]) => x.test(u))[1](+n, u); return r ? a + r : m; });
})();
const spoken = t => KAKI.reduce((s, [a, b]) => s.replace(a, b), koe(kazu(String(t).replace(RB, '$2')))).replace(/[\u{1F1E6}-\u{1F1FF}\uFE0F\u200D]|\p{Extended_Pictographic}/gu, '').replace(/ /g, '');
function say(t, lang = 'ja-JP') { try { speechSynthesis.cancel(); if (!R.s || !touched || !t) return; const u = new SpeechSynthesisUtterance(spoken(t)); u.lang = lang; u.rate = .95; speechSynthesis.speak(u); } catch (e) {} }
function tone(fs) {
  if (!R.s) return;
  try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); fs.forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * .09; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.12, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .2); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .25); }); } catch (e) {}
}
const day = (n = 0) => { const d = new Date(); d.setDate(d.getDate() - n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
function hanamaru(great) {
  let d = ''; const p = (k, x, y) => d += (k ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
  if (great) { for (let k = 0; k <= 80; k++) { const t = k / 80 * Math.PI * 4.4 - 1.6, r = 1.5 + k / 80 * 15; p(k, 50 + r * Math.cos(t), 50 + r * Math.sin(t)); } for (let k = 0; k <= 200; k++) { const t = k / 200 * Math.PI * 2 + 1.2; p(k, 50 + 30 * Math.cos(t) + 9 * Math.cos(8 * t), 50 + 30 * Math.sin(t) + 9 * Math.sin(8 * t)); } }
  else for (let k = 0; k <= 70; k++) { const t = k / 70 * Math.PI * 2.15 - 2, r = 34 + k / 70 * 4; p(k, 50 + r * Math.cos(t), 50 + r * Math.sin(t)); }
  return svg('0 0 100 100', `<path d="${d}"/>`, 'hm');
}

// ---------- 答えの入れ方 ----------
// まちがえた あと、ヒントを読み上げる あいだは 押せない。でたらめに 押しつづけるのを止める
let holdTo = 0; const held = () => Date.now() < holdTo;
// どれも el と lock() を持ち、答えが決まったら done(正しいか, まちがいの種類) を呼ぶ
function choice(opts, done, two) {
  const bs = [], order = shuffle(opts);
  order.forEach(o => bs.push(el('button', { className: 'op' + (KANA ? '' : ' rb'), ariaLabel: o.label || null, on: () => { const me = bs[order.indexOf(o)]; if (me.disabled || held()) return; if (!o.ok) { me.classList.add('ng'); me.disabled = true; } done(!!o.ok, o.why); } }, o.node ? o.node() : tx(o.t))));
  return { el: el('div', { className: 'ops' + (two ? ' two' : '') }, bs), lock: () => bs.forEach((x, i) => { x.disabled = true; if (order[i].ok) x.classList.add('ok'); }) };
}
function number(ans, done, unit = '', max = 4) {
  let v = ''; const out = el('output', {}, ''), ok = el('button', { className: 'key go', disabled: true, on: () => { if (v === '' || held()) return; const n = +v; if (n !== ans) { v = ''; show(); } done(n === ans, n); } }, 'こたえる');
  const show = () => { out.textContent = v; ok.disabled = v === ''; }, put = d => { if (v.length < max) { v = v === '0' ? d : v + d; show(); tone([520]); } };
  const ks = [...'12345', 'けす', ...'67890'].map(d => el('button', { className: 'key', style: d === 'けす' ? 'font-size:17px' : '', on: () => held() ? 0 : d === 'けす' ? (v = v.slice(0, -1), show()) : put(d) }, d));
  const pad = el('div', { className: 'pad' }, ks, ok), key = e => { if (!pad.isConnected) return removeEventListener('keydown', key); if (pad.hidden || held()) return; if (/^\d$/.test(e.key)) put(e.key); else if (e.key === 'Backspace') { v = v.slice(0, -1); show(); } else if (e.key === 'Enter' && !ok.disabled && document.activeElement.tagName !== 'BUTTON') ok.click(); };
  addEventListener('keydown', key);
  return { el: el('div', {}, el('div', { className: 'ansb' }, out, el('span', {}, tx(unit))), pad), lock: () => { v = String(ans); out.textContent = v; pad.hidden = true; } };
}

// ---------- 進行と記録 ----------
/* A = { key, kana, modes: [{ id, t, levels: [{ id, t }], make(level) → p, build(p, level) → 問題 }], note }
   問題 = { say, view: [部品], input(done) → { el, lock }, hint(why), ans: [部品] }。p は JSON にできる値だけ（にがてに残すため） */
function start(A) {
  KANA = A.kana; const KEY = A.key; R = { s: true, d: {}, k: {}, n: [], m: A.modes[0].id, l: {}, gd: {}, h: {}, kf: {} };
  const good = v => v && v.d && v.k && Array.isArray(v.n);
  try { for (const k of [KEY, KEY + '.bak']) { let v; try { v = JSON.parse(localStorage.getItem(k)); } catch (e) {} if (good(v)) { R = { ...R, ...v }; break; } } } catch (e) {}
  // おうちの方向けの「今週のようす」が読めるように、遊び方と段階の名前を記録に入れておく
  const nm = t => String(t).replace(RB, '$1'); R.nm = { m: Object.fromEntries(A.modes.map(m => [m.id, nm(m.t)])), l: Object.fromEntries(A.modes.map(m => [m.id, Object.fromEntries(m.levels.map(l => [l.id, nm(l.t)]))])) };
  const save = () => { try { const o = localStorage.getItem(KEY); if (o) localStorage.setItem(KEY + '.bak', o); localStorage.setItem(KEY, JSON.stringify(R)); } catch (e) {} };
  const T = (k, j) => A.kana ? k : j, mode = id => A.modes.find(m => m.id === id);
  let rd, cur, w, miss, over;
  const lvOf = m => (m.levels.find(l => l.id === R.l[m.id]) || m.levels[0]).id;
  const alive = x => { const m = mode(x.m); return m && m.levels.some(l => l.id === x.l); };
  function round() {
    let qs = [], rv = [];
    if (R.m === 'nigate') { R.n = R.n.filter(alive); qs = shuffle(R.n).slice(0, 10).map(x => ({ ...x })); }
    else { const m = mode(R.m), l = lvOf(m), seen = new Set(); if (m.begin) m.begin(l);
      // 5. 忘れかけたころに もう一度: 前の日までに まちがえて、きょうが「つぎに出す日」（R.n[].t）に なった問題を 3 問まで まぜる。同じ遊び方のものを先に
      const due = R.n.filter(x => alive(x) && (x.t || '') <= day()); rv = [...shuffle(due.filter(x => x.m === m.id)), ...shuffle(due.filter(x => x.m !== m.id))].slice(0, 3).map(x => ({ m: x.m, l: x.l, p: x.p, rv: 1 }));
      for (const x of rv) if (x.m === m.id) seen.add(JSON.stringify(x.p));
      for (let t = 0; qs.length < 10 - rv.length && t < 400; t++) { const p = m.make(l), s = JSON.stringify(p); if (seen.has(s)) continue; // 種類が 10 に足りない段階では、重ねずに短い回にする
      seen.add(s); qs.push({ m: m.id, l, p }); }
      for (const x of rv) qs.splice(rnd(0, qs.length), 0, x); }
    rd = { qs, i: 0, res: [], fix: 0, n: qs.length, lv: R.m === 'nigate' ? null : lvOf(mode(R.m)) }; ask();
  }
  function ask() { miss = 0; over = false; cur = rd.qs[rd.i]; draw(); if (cur) say(cur.q.say); }
  function done(ok, why) {
    if (over || held()) return; const q = cur.q, fb = $('fb');
    if (!ok && miss === 0) {
      miss = 1; tone([420, 370]); const h = q.hint ? q.hint(why) : 'よく 見[み]て みよう。', ms = 2000 + Math.min(1500, plain(h).length * 30), box = [...fb.parentNode.children].filter(c => c !== fb && !c.classList.contains('hd'));
      holdTo = Date.now() + ms; box.forEach(c => c.classList.add('held')); setTimeout(() => box.forEach(c => c.classList.remove('held')), ms); if (typeof h === 'string') setTimeout(() => say(h), 450);
      fb.replaceChildren(el('div', { className: 'fb ng' }, el('b', { className: 't' }, T('おしい！ もういちど', 'おしい！ もう一度')), P(h), el('i', { className: 'tm', style: `animation-duration:${ms}ms` }))); fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return;
    }
    over = true; w.lock(); const first = ok && miss === 0; cur.ok = first; if (cur.re) { if (first) rd.fix++; } else rd.res.push(first);
    // 3. まちがえた問題は、その回の さいごに もう一度。正解すれば ふつうの正解と同じに数える
    if (!first && !cur.re) rd.qs.push({ m: cur.m, l: cur.l, p: cur.p, re: 1 });
    const d = R.d[day()] = R.d[day()] || [0, 0]; d[1]++; if (first) d[0]++;
    const kk = cur.m + '/' + cur.l, s = R.k[kk] = R.k[kk] || [0, 0]; s[1]++; if (first) s[0]++;
    const id = JSON.stringify([cur.m, cur.l, cur.p]), i = R.n.findIndex(x => JSON.stringify([x.m, x.l, x.p]) === id);
    // 7. にがてを 2 回つづけて 1 回目で正解して 消えたら「にがて やっつけた」。R.kf = { 日付: 数 }。スタンプちょうも 読む
    if (first) { if (i >= 0) { if (++R.n[i].c >= 2) { R.n.splice(i, 1); cur.kf = 1; rd.kf = (rd.kf || 0) + 1; R.kf = R.kf || {}; R.kf[day()] = (R.kf[day()] || 0) + 1; } else { R.n[i].t = day(-3); cur.c1 = 1; } } } else { const tx = n => { if (typeof n === 'string') return nm(n); if (!n || !n.cloneNode) return ''; const c = n.cloneNode(true); c.querySelectorAll && c.querySelectorAll('rt').forEach(r => r.remove()); return c.textContent || ''; };
      const at = [].concat(q.ans || []).map(tx).join(' ').replace(/\s+/g, ' ').trim().split('。')[0], qs = ((typeof q.say === 'string' ? nm(q.say) : '') + (at ? ' → ' + at : '')).slice(0, 70); // x = まちがえた回数、s = 問題の読み（今週のようすで「なかなか消えない にがて」を出す）
      if (i >= 0) { const o = R.n[i]; o.c = 0; o.t = day(-1); o.x = (o.x || 1) + 1; if (!o.s) o.s = qs; } else R.n = [...R.n, { m: cur.m, l: cur.l, p: cur.p, c: 0, t: day(-1), x: 1, s: qs }].slice(-60); }
    save(); tone(ok ? [660, 880, 1100] : [392, 330]);
    fb.replaceChildren(el('div', { className: 'fb ' + (ok ? 'ok' : 'ng') }, el('b', { className: 't' }, ok ? (first ? one(['せいかい！', 'すごい！', 'そのとおり！']) : 'できたね！') : 'こたえは これだよ'), q.ans,
      cur.kf ? el('div', { className: 'kf' }, el('b', {}, '💪 にがて やっつけた！'), P(T('まえに まちがえた もんだいが、2かい つづけて できたよ。', 'まえに まちがえた問題[もんだい]が、2回[かい] つづけて できたよ。'))) : cur.c1 ? P(T('にがて、あと 1かいで やっつけられるよ！', 'にがて、あと 1回[かい]で やっつけられるよ！')) : null),
      el('button', { className: 'bt go', id: 'nx', on: next }, rd.i === rd.qs.length - 1 ? 'けっかを みる' : T('つぎの もんだい', 'つぎの問題')));
    $('modes').lastChild.textContent = `にがて ${R.n.length}`; dots(); rec(); $('nx').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  // 4. 10 問のうち 8 問いじょうを 1 回目で正解した回は「きんの ハンコ」。R.gd = { 日付: 回数 }。スタンプちょうが 1 日 1 こ 足す
  // 6. 段階が やさしい順に ならぶ遊び方（A.step）は、同じ段階で 2 回つづけて 8 わり いじょうなら 1 つ上げ、2 回つづけて 5 わり みまんなら 1 つ下げる。
  //    ふくしゅうと もう一度の問題は 数えない。R.h = { '遊び方/段階': [直近 2 回の正解の わりあい] }
  function step() {
    const m = mode(R.m), qs = rd.qs.filter(x => !x.re && !x.rv); if (!m || !rd.lv || !(A.step || []).includes(m.id) || qs.length < 5) return;
    const k = m.id + '/' + rd.lv, h = R.h[k] = [...(R.h[k] || []), qs.filter(x => x.ok).length / qs.length].slice(-2), ls = m.levels, i = ls.findIndex(x => x.id === rd.lv);
    if (h.length < 2) return; const to = h.every(v => v >= .8) ? ls[i + 1] : h.every(v => v < .5) ? ls[i - 1] : null;
    if (to) { rd.step = { to, from: ls[i], up: ls.indexOf(to) > i }; R.l[m.id] = to.id; delete R.h[k]; delete R.h[m.id + '/' + to.id]; }
  }
  function next() { rd.i++; if (rd.i < rd.qs.length) ask(); else { rd.gold = rd.n >= 10 && rd.res.filter(Boolean).length >= 8; step(); if (rd.gold) { rd.had = (R.gd[day()] || 0) > 0; R.gd[day()] = (R.gd[day()] || 0) + 1; } save(); draw(); tone(rd.gold ? [523, 659, 784, 1047, 1319] : [523, 659, 784, 1047]); } scrollTo({ top: 0, behavior: 'smooth' }); }
  const dots = () => $('dots') && $('dots').replaceChildren(...rd.qs.map((x, i) => el('i', { className: (x.re ? 'r ' : '') + (x.ok === true ? 'o' : x.ok === false ? 'x' : i === rd.i ? 'c' : '') })));
  function draw() {
    $('snd').setAttribute('aria-pressed', !!R.s); R.n = R.n.filter(alive);
    const go = id => { R.m = id; save(); round(); };
    $('modes').replaceChildren(...A.modes.map(m => el('button', { ariaPressed: R.m === m.id, on: () => go(m.id) }, m.t)), el('button', { ariaPressed: R.m === 'nigate', on: () => go('nigate') }, `にがて ${R.n.length}`));
    const m = mode(R.m); $('lv').hidden = !m || m.levels.length < 2;
    if (m) $('lv').replaceChildren(...m.levels.map(l => el('button', { ariaPressed: lvOf(m) === l.id, on: () => { R.l[m.id] = l.id; save(); round(); } }, l.t)));
    const st = $('stage');
    if (!rd.qs.length) st.replaceChildren(el('div', { className: 'cd center' }, el('p', { className: 'q' }, T('にがてな もんだいは ないよ！', 'にがてな問題はないよ！')), el('p', {}, T('まちがえた もんだいが ここに たまるよ。', 'まちがえた問題がここにたまるよ。'))));
    else if (rd.i >= rd.qs.length) {
      const s = rd.res.filter(Boolean).length, n = rd.n;
      st.replaceChildren(el('div', { className: 'cd center' }, hanamaru(s === n), el('p', { className: 'score' }, `${s} / ${n}`), el('p', { className: 'q' }, s === n ? 'ぜんぶ せいかい！ はなまる！' : s >= n * .7 ? 'よく できました！' : 'さいごまで がんばったね！'),
        rd.kf ? el('div', { className: 'kf' }, el('b', {}, `💪 にがてを ${rd.kf}こ やっつけた！`), P(`これまでに ぜんぶで ${Object.values(R.kf).reduce((a, b) => a + b, 0)}こ`)) : null,
        rd.fix ? P(T(`まちがえた もんだいを ${rd.fix}もん なおしたね！`, `まちがえた問題[もんだい]を ${rd.fix}問[もん] なおしたね！`)) : null,
        rd.gold ? el('div', { className: 'gold' }, el('b', {}, '🥇 きんの ハンコ！'), P(rd.had ? 'きょうの きんの ハンコは もう もらって いるよ。また あした ねらおう。' : 'スタンプちょうに 1こ おまけ。1かいめで ていねいに こたえたね。')) : n >= 10 ? P(T('1かいめで 8もん せいかいすると、きんの ハンコが もらえるよ。', '1回[かい]目[め]で 8問[もん] 正[せい]かいすると、きんの ハンコが もらえるよ。'), 'sm') : null,
        rd.step ? el('div', { className: 'step' + (rd.step.up ? ' up' : '') }, el('b', {}, rd.step.up ? T('つぎの だんかいへ すすもう！', 'つぎの段階[だんかい]へ 進[すす]もう！') : T('ひとつ まえで れんしゅう しよう', 'ひとつ前[まえ]で 練習[れんしゅう]しよう')),
          P(rd.step.up ? T(`2かい つづけて よく できたね。つぎは「${plain(rd.step.to.t)}」だよ。`, `2回[かい] つづけて よく できたね。つぎは「${rd.step.to.t}」だよ。`) : T(`「${plain(rd.step.to.t)}」で なれてから、また「${plain(rd.step.from.t)}」に もどろう。`, `「${rd.step.to.t}」で なれてから、また「${rd.step.from.t}」に もどろう。`)),
          el('button', { className: 'bt', on: () => { R.l[R.m] = rd.step.from.id; save(); round(); } }, T(`「${plain(rd.step.from.t)}」で もういちど`, `「${plain(rd.step.from.t)}」で もう一度`))) : null,
        el('button', { className: 'bt go', on: round }, rd.step ? T(`「${plain(rd.step.to.t)}」を やる`, `「${plain(rd.step.to.t)}」をやる`) : 'もういちど やる')));
    } else {
      cur.q = mode(cur.m).build(cur.p, cur.l); w = cur.q.input(done);
      st.replaceChildren(el('div', { className: 'cd' }, el('div', { className: 'hd' }, el('div', { className: 'dots', id: 'dots' }), el('button', { className: 'ic', ariaLabel: 'よみあげる', innerHTML: '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/></svg>', on: () => { touched = true; const s = R.s; R.s = true; say(cur.q.say); R.s = s; } })), cur.re ? el('p', { className: 're' }, T('もういちど！ さっき まちがえた もんだい', 'もう一度！ さっきまちがえた問題')) : cur.rv ? el('p', { className: 're rv' }, T('ふくしゅう！ まえに まちがえた もんだい', 'ふくしゅう！ 前にまちがえた問題')) : null, cur.q.view, w.el, el('div', { id: 'fb', ariaLive: 'polite' })));
      dots();
    }
    rec();
  }
  function rec() {
    const W = '日月火水木金土', t = R.d[day()] || [0, 0];
    $('rec').replaceChildren(el('h2', {}, T(`きょう ${t[0]}もん せいかい`, `今日 ${t[0]}問 正かい`)), el('div', { className: 'wk' }, [6, 5, 4, 3, 2, 1, 0].map(n => { const d = new Date(); d.setDate(d.getDate() - n); const v = (R.d[day(n)] || [0])[0]; return el('div', { className: v >= 10 ? 'full' : '' }, A.kana ? 'にちげつかすいもくきんど'.match(/にち|げつ|か|すい|もく|きん|ど/g)[d.getDay()] : W[d.getDay()], el('b', {}, v || '・')); })));
  }
  $('snd').onclick = () => { R.s = !R.s; save(); if (!R.s) try { speechSynthesis.cancel(); } catch (e) {} $('snd').setAttribute('aria-pressed', !!R.s); };
  let sure = 0; $('del').onclick = e => { const b = e.currentTarget; if (!sure) { sure = 1; b.textContent = 'もういちど おすと きえます'; setTimeout(() => { sure = 0; b.textContent = 'きろくを ぜんぶ けす'; }, 5000); return; } R.d = {}; R.k = {}; R.n = []; R.gd = {}; R.kf = {}; R.h = {}; try { localStorage.removeItem(KEY + '.bak'); localStorage.setItem(KEY, JSON.stringify(R)); } catch (er) {} sure = 0; b.textContent = 'けしました'; round(); };
  if (R.m !== 'nigate' && !mode(R.m)) R.m = A.modes[0].id;
  if (A.init) A.init();
  round();
  return { round };
}
