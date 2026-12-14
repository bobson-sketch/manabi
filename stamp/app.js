// ---------- スタンプちょう ----------
KANA = true;
const LAST = 's16', ALL = [...SCENE, ...WEIRD], BYS = Object.fromEntries(ALL.map(s => [s.id, s])), odd = s => s.id[0] === 'w', H = (t, c, h) => el(t, { className: c, innerHTML: h });
// はじめの絵は小さく、あとは 4×4。さいごの「みんな あつまれ」は 5×5
const side = id => id === LAST ? 5 : R.a.length ? 4 : 3;
let d0 = ''; for (let k = 0; k <= 60; k++) { const t = k / 60 * Math.PI * 4.2 - 1.6, r = 2 + k / 60 * 17; d0 += (k ? 'L' : 'M') + (50 + r * Math.cos(t)).toFixed(1) + ' ' + (50 + r * Math.sin(t)).toFixed(1); } for (let k = 0; k <= 120; k++) { const t = k / 120 * Math.PI * 2 + 1.2; d0 += (k ? 'L' : 'M') + (50 + 33 * Math.cos(t) + 8 * Math.cos(8 * t)).toFixed(1) + ' ' + (50 + 33 * Math.sin(t) + 8 * Math.sin(8 * t)).toFixed(1); }
const HANA = `<svg class="hk" viewBox="0 0 100 100" aria-hidden="true"><path d="${d0}"/></svg>`;
const GOOG = '<svg viewBox="0 0 100 56" aria-hidden="true"><g stroke="#1d1418" stroke-width="5" fill="#fffdf2"><circle cx="27" cy="28" r="23"/><circle cx="73" cy="28" r="23"/></g><circle cx="35" cy="35" r="9" fill="#1d1418"/><circle cx="66" cy="20" r="9" fill="#1d1418"/></svg>';
const art = s => `<svg viewBox="0 0 400 400" aria-hidden="true">${s.d()}</svg>`;
let today = {}, busy = false, view = null;
function sync() { const r = SB.sync(); R = r.S; today = r.today; if (R.n && !BYS[R.n]) { R.n = null; R.o = []; } R.a = R.a.filter(x => BYS[x[0]]); }
// 使った数 = できあがった絵のます + いまの絵で開けたます
const spent = () => R.a.reduce((n, x) => n + x[2], 0) + R.o.length, left = () => Math.max(0, SB.total(R) - spent());
const rest = () => { const d = new Set(R.a.map(x => x[0])), r = ALL.filter(s => !d.has(s.id)); return r.length > 1 ? r.filter(s => s.id !== LAST) : r; };
const card = (...k) => el('div', { className: 'cd sec' }, k), save = () => SB.save(R);

// ---------- 変な音 ----------
// [波形, はじめの高さ, おわりの高さ, いつから, 長さ, 大きさ, ふるえ]。波形 n は雑音
const FX = { boing: [['sine', 180, 620, 0, .16, .2], ['sine', 620, 240, .16, .3, .18, 22]], cat: [['sawtooth', 520, 820, 0, .25, .06], ['sawtooth', 820, 430, .25, .75, .06, 8]], splash: [['n', 1800, 500, 0, .35, .12], ['sine', 700, 240, .1, .18, .12]], sigh: [['n', 900, 260, 0, .9, .07], ['sine', 260, 140, .05, .8, .08]], growl: [['sawtooth', 110, 70, 0, .6, .12, 26]], blink: [['square', 900, 1300, 0, .05, .05], ['square', 1300, 800, .09, .06, .05]], ding: [['sine', 1320, 1320, 0, .5, .14], ['sine', 1980, 1980, 0, .4, .07]], laugh: [0, .15, .3, .45, .6].map((t, i) => ['square', 620 - i * 50, 440 - i * 40, t, .11, .06]), chick: [['sine', 2600, 3400, 0, .08, .12], ['sine', 2600, 3400, .14, .08, .12]], slurp: [['n', 400, 3200, 0, .6, .12], ['sine', 200, 900, .05, .55, .07, 18]], duck: [['sawtooth', 330, 220, 0, .16, .12, 40], ['sawtooth', 330, 200, .22, .2, .12, 40]], sneeze: [['sine', 400, 900, 0, .5, .07], ['n', 5000, 600, .58, .5, .25]], kiss: [['sine', 700, 1900, 0, .09, .14], ['n', 4000, 2000, .09, .05, .1]], cry: [['triangle', 700, 520, 0, .35, .12, 9], ['triangle', 760, 420, .4, .6, .12, 9]], pig: [['sawtooth', 160, 420, 0, .13, .1, 50], ['sawtooth', 160, 300, .2, .18, .1, 50]], fart: [['sawtooth', 130, 62, 0, .85, .2, 34], ['n', 300, 160, 0, .8, .07]], fart2: [['sawtooth', 210, 330, 0, .28, .13, 44], ['sawtooth', 150, 90, .34, .14, .13, 30]], buzz: [['sawtooth', 240, 270, 0, .5, .06, 14], ['sawtooth', 270, 60, .5, .4, .06]], burp: [['sawtooth', 95, 150, 0, .2, .16, 30], ['sawtooth', 150, 70, .2, .45, .16, 24]], flush: [['n', 700, 2600, 0, .35, .14], ['n', 2600, 260, .3, 1.2, .18], ['sine', 320, 80, .5, 1, .1, 11]], munch: [0, .2, .4].flatMap(t => [['n', 2600, 700, t, .09, .2], ['sawtooth', 190, 90, t, .1, .1]]), drill: [['sawtooth', 170, 230, 0, .5, .1, 55], ['sawtooth', 230, 150, .5, .4, .1, 70], ['n', 3000, 2400, 0, .9, .05]], disco: [[0, 130], [.18, 260], [.36, 195], [.54, 390]].flatMap(([t, f]) => [['square', f, f, t, .12, .06], ['sine', 120, 45, t, .11, .2]]) };
function fx(k) {
  if (!R.s || !FX[k]) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); const t0 = ac.currentTime + .02;
    for (const [w, a, b, at, len, vol, vib] of FX[k]) { const g = ac.createGain(), t = t0 + at; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(.03, len / 3)); g.gain.exponentialRampToValueAtTime(.0001, t + len); g.connect(ac.destination);
      if (w === 'n') { const n = ac.createBufferSource(), u = ac.createBuffer(1, Math.ceil(ac.sampleRate * len), ac.sampleRate), d = u.getChannelData(0), f = ac.createBiquadFilter(); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; n.buffer = u; f.type = 'bandpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(a, t); f.frequency.exponentialRampToValueAtTime(b, t + len); n.connect(f).connect(g); n.start(t); }
      else { const o = ac.createOscillator(); o.type = w; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + len); if (vib) { const l = ac.createOscillator(), q = ac.createGain(); l.frequency.value = vib; q.gain.value = a * .18; l.connect(q).connect(o.frequency); l.start(t); l.stop(t + len); } o.connect(g); o.start(t); o.stop(t + len + .02); } } } catch (e) {}
}
const PITCH = { growl: .3, sigh: .4, burp: .3, cat: 1.7, chick: .1, laugh: 1.8, cry: 1.7, duck: .2, blink: 1.5, kiss: 1.9, pig: .6, slurp: .5, fart: 1.2, fart2: 1.8, flush: .5, munch: .3, drill: 1.6, disco: 1.4 };
function talk(t, k) { try { speechSynthesis.cancel(); if (!R.s) return; const u = new SpeechSynthesisUtterance(spoken(t)); u.lang = 'ja-JP'; u.rate = .95; u.pitch = PITCH[k] ?? 1; speechSynthesis.speak(u); } catch (e) {} }
function live(box, s, out) { // できあがった絵。押したものが動いて、名前やせりふを読む
  if (odd(s)) return box.querySelectorAll('.sp').forEach(g => g.addEventListener('click', () => { g.classList.remove('wob'); void g.getBoundingClientRect(); g.classList.add('wob'); out.textContent = g.dataset.n; fx(g.dataset.s); clearTimeout(live.t); live.t = setTimeout(() => talk(g.dataset.n, g.dataset.s), 450); }));
  box.querySelectorAll('.sp').forEach(g => g.addEventListener('click', () => { g.classList.remove('hop'); void g.getBoundingClientRect(); g.classList.add('hop'); out.textContent = g.dataset.n; touched = true; tone([660, 880]); say(g.dataset.n); }));
}
function now() {
  const s = BYS[R.n]; if (!s) return choose(); const w = side(s.id), all = w * w, n = left(), msg = el('p', { className: 'nm', ariaLive: 'polite' }), fin = R.o.length >= all;
  if (fin) return finish(s, all);
  const gr = el('div', { className: 'gr', style: `--cv:${s.c};grid-template-columns:repeat(${w},minmax(0,1fr));grid-template-rows:repeat(${w},minmax(0,1fr))` }, Array.from({ length: all }, (_, i) => R.o.includes(i) ? el('i') : el('button', { ariaLabel: `${i + 1}ばんめの ます`, on: e => open(i, e.currentTarget) }, '？')));
  function open(i, b) {
    if (busy || R.o.includes(i)) return; if (left() < 1) { msg.textContent = 'アプリで あそぶと、スタンプが もらえるよ。'; tone([330]); say(msg.textContent); return; }
    busy = true; R.o.push(i); save(); b.classList.add('hit'); b.innerHTML = HANA; tone([523, 784]);
    const end = R.o.length >= all; setTimeout(() => { busy = false; draw(); if (end) { tone([523, 659, 784, 1047]); say('かんせい！ ' + s.t); } }, end ? 1100 : 900);
  }
  msg.textContent = n ? 'すきな ますを おしてね。' : `あと ${all - R.o.length}こで かんせい。`;
  return el('div', { className: 'cd' }, have(n), el('p', { className: 'ttl' }, odd(s) ? 'なんだ これは…？' : 'なんの えかな？'), el('div', { className: 'pic' }, H('div', '', art(s)).firstChild, gr), msg);
}
const have = n => el('div', { className: 'have' }, H('span', '', HANA), el('p', {}, 'スタンプ ', el('b', {}, n), 'こ', el('small', {}, n ? 'つかえるよ' : 'ぜんぶ つかったよ。また あつめよう')));
function finish(s, all) {
  const out = el('p', { className: 'nm', ariaLive: 'polite' }, 'おすと うごくよ'), box = el('div', { className: 'pic' }, H('div', '', art(s)).firstChild); live(box, s, out);
  return el('div', { className: 'cd' }, el('p', { className: 'ttl' }, 'かんせい！ 「', tx(s.t), '」'), box, out, el('button', { className: 'bt go', on: () => { R.a.push([s.id, SB.day(), all]); R.n = null; R.o = []; R.q = null; save(); draw(); scrollTo({ top: 0 }); } }, 'アルバムに いれて、つぎの えへ'));
}
function choose() {
  const r = rest(); if (!r.length) return el('div', { className: 'cd' }, have(left()), el('p', { className: 'ttl' }, 'ぜんぶの えが かんせい！ すごい！'), el('p', { className: 'center' }, 'スタンプは これからも たまるよ。アルバムの えで あそんでね。'));
  if (!R.q || !R.q.length || R.q.some(i => !r.some(s => s.id === i))) { const a = shuffle(r.filter(odd)), b = shuffle(r.filter(s => !odd(s))), z = [...a.slice(0, 1), ...b.slice(0, 1)]; R.q = shuffle([...z, ...shuffle([...a.slice(1), ...b.slice(1)]).slice(0, 3 - z.length)]).map(s => s.id); save(); } // かわいい絵と、へんてこな絵を、どちらも入れる
  return el('div', { className: 'cd' }, have(left()), el('p', { className: 'ttl' }, 'つぎは どの えに する？'), el('div', { className: 'cho' }, R.q.map(i => BYS[i]).map(s => el('button', { className: odd(s) ? 'od' : '', style: `--cv:${s.c}`, on: () => { R.n = s.id; R.o = []; save(); tone([660, 880]); draw(); } }, odd(s) ? H('span', '', GOOG) : el('span', {}, '？'), s.h))));
}
// 絵が多いと作るのに時間がかかるので、増えたときだけ作り直す
let alb = null, albN = '';
function album() {
  const k = ALL.length, key = R.a.map(x => x[0]).join(); if (alb && albN === key) return alb; albN = key; return alb = card(el('h2', {}, `アルバム ${R.a.length} / ${k}`), el('div', { className: 'al' }, R.a.map(x => BYS[x[0]]).map(s => el('button', { on: () => { view = s.id; draw(); scrollTo({ top: 0 }); } }, H('span', '', art(s)), tx(s.t))), Array.from({ length: Math.min(3, k - R.a.length) }, () => el('div', { className: 'no' }, '？'))));
}
function show(s) {
  const out = el('p', { className: 'nm', ariaLive: 'polite' }, 'おすと うごくよ'), box = el('div', { className: 'pic' }, H('div', '', art(s)).firstChild); live(box, s, out);
  return el('div', { className: 'cd' }, el('p', { className: 'ttl' }, tx(s.t)), box, out, el('button', { className: 'bt go', on: () => { view = null; draw(); } }, 'もどる'));
}
// スタンプの もらいかたと、もんだいの しくみ。子どもが読めるように かなで書き、おすと 読みあげる
const HOW = [
  [H('span', 'hi', HANA), 'どの アプリでも、10もん やると スタンプ 1こ', 'もじは 5もじ、ロボットは 3めん、ぶんしょうだいは 5もん'],
  [el('span', { className: 'hb os' }, 'おすすめ'), '「おすすめ」の アプリは 2こ', 'まなびの いりぐちで、あかい しるしが ついているよ。3つの くみに 1つずつ。まいにち かわるよ'],
  [el('span', { className: 'hi' }, '🥇'), 'ていねいに やると、きんの ハンコで ＋1こ', '10もんの うち 8もんを 1かいめで せいかい。ロボットは こたえを みないで 3つ ゴール'],
  [el('span', { className: 'hb rv' }, 'ふくしゅう'), 'まちがえた もんだいは、つぎの ひに また でるよ', '2かい つづけて できたら「にがて やっつけた！」'],
  [el('span', { className: 'hb up' }, 'すすむ'), '2かい つづけて よく できると、つぎの だんかいへ', 'むずかしかったら ひとつ まえに もどるよ']
];
function how() {
  return card(el('h2', {}, 'スタンプの もらいかた'), el('ul', { className: 'how' }, HOW.map(([i, a, b]) => el('li', {}, el('button', { className: 'hw', ariaLabel: a + '。' + b, on: () => talk(a + '。' + b) }, i, el('span', {}, a, el('small', {}, b)))))));
}
// にがてを やっつけた数（各アプリの記録の kf = { 日付: 数 }）を 読むだけ
const KF = ['okane', 'jikan', 'chizukigo', 'tashihiki', 'bunshodai', 'kokki', 'todofuken', 'romaji', 'kotoba', 'keisan'].map(x => x + '-rec-v1').concat('kanji3-rec-v1');
function kf() { let t = 0, a = 0; for (const k of KF) { try { const o = (JSON.parse(localStorage.getItem(k)) || {}).kf || {}; for (const [d, n] of Object.entries(o)) { a += +n || 0; if (d === SB.day()) t += +n || 0; } } catch (e) {} } return [t, a]; }
function diary() {
  const [kt, ka] = kf(); // 4 週間のこよみ。もらった数を出す
  const t = new Date(), off = 21 + t.getDay(), c = []; for (let i = off; i > off - 28; i--) { const d = new Date(t); d.setDate(d.getDate() - i); const k = SB.day(i), n = Object.values(R.g[k] || {}).reduce((a, b) => a + b, 0); c.push(i < 0 ? el('div', { style: 'opacity:.35' }, d.getDate()) : el('div', { className: i ? '' : 't', ariaLabel: `${d.getMonth() + 1}がつ ${d.getDate()}にち スタンプ ${n}こ`, innerHTML: n ? `${HANA}<u>${n}</u>` : String(d.getDate()) })); }
  const g = Object.entries(R.g[SB.day()] || {}), os = SB.APPS.filter(x => SB.rec(R, x.id) && !(R.g[SB.day()] || {})[x.id]);
  return card(el('h2', {}, 'きょうの スタンプ'), el('div', { className: 'td' }, g.length ? g.map(([i, n]) => el('span', {}, `${(R.k || {})[SB.day()]?.[i] ? '🥇' : ''}${yomi(i)} ${n}こ`)) : el('span', {}, 'まだ ないよ')), os.length ? el('p', { style: 'font-weight:700;margin:10px 0 0' }, 'きょうの おすすめは ', os.map(a => `「${yomi(a.id)}」`).join(''), '。どれも 2こ もらえるよ。') : null, ka ? el('p', { className: 'kfl' }, `💪 にがて やっつけた: きょう ${kt}こ ／ ぜんぶで ${ka}こ`) : null, el('h2', { style: 'margin-top:16px' }, 'こよみ'), el('div', { className: 'cal' }, [...'にげかすもきど'].map(x => el('b', {}, x)), c));
}
const YOMI = { kanji: 'かんじ', keisan: 'けいさん', bunshodai: 'ぶんしょうだい', romaji: 'ローマじ', chizukigo: 'ちずきごう', todofuken: 'とどうふけん' }, yomi = i => YOMI[i] || SB.APPS.find(a => a.id === i)?.name || i;
function draw() { $('stage').replaceChildren(...(view ? [show(BYS[view])] : [now(), how(), album(), diary()])); $('snd').setAttribute('aria-pressed', !!R.s); }
$('modes').hidden = $('lv').hidden = $('rec').hidden = true;
$('snd').onclick = () => { R.s = !R.s; save(); if (!R.s) try { speechSynthesis.cancel(); } catch (e) {} $('snd').setAttribute('aria-pressed', !!R.s); };
let sure = 0; $('del').textContent = 'えと アルバムを けす'; $('del').onclick = e => { const b = e.currentTarget; if (!sure) { sure = 1; b.textContent = 'もういちど おすと きえます'; setTimeout(() => { sure = 0; b.textContent = 'えと アルバムを けす'; }, 5000); return; } R.n = null; R.o = []; R.a = []; R.q = null; save(); sure = 0; b.textContent = 'けしました'; view = null; draw(); };
addEventListener('pageshow', e => { if (e.persisted) { sync(); draw(); } }); document.addEventListener('visibilitychange', () => { if (!document.hidden && !busy) { sync(); draw(); } });
sync(); draw();
