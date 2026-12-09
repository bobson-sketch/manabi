// ---------- ローマ字 ----------
const T5 = { 'あいうえお': 'a i u e o', 'かきくけこ': 'ka ki ku ke ko', 'さしすせそ': 'sa shi su se so', 'たちつてと': 'ta chi tsu te to', 'なにぬねの': 'na ni nu ne no', 'はひふへほ': 'ha hi fu he ho', 'まみむめも': 'ma mi mu me mo', 'やゆよ': 'ya yu yo', 'らりるれろ': 'ra ri ru re ro', 'わん': 'wa n', 'がぎぐげご': 'ga gi gu ge go', 'ざじずぜぞ': 'za ji zu ze zo', 'だでど': 'da de do', 'ばびぶべぼ': 'ba bi bu be bo', 'ぱぴぷぺぽ': 'pa pi pu pe po' };
const H = {}; for (const [k, v] of Object.entries(T5)) [...k].forEach((c, i) => H[c] = v.split(' ')[i]);
H['ぢ'] = 'ji'; H['づ'] = 'zu'; H['を'] = 'o';
for (const [k, r] of Object.entries({ き: 'ky', し: 'sh', ち: 'ch', に: 'ny', ひ: 'hy', み: 'my', り: 'ry', ぎ: 'gy', じ: 'j', び: 'by', ぴ: 'py' })) [...'ゃゅょ'].forEach((s, i) => H[k + s] = r + 'auo'[i]);
const K = { shi: 'si', chi: 'ti', tsu: 'tu', fu: 'hu', ji: 'zi', sha: 'sya', shu: 'syu', sho: 'syo', cha: 'tya', chu: 'tyu', cho: 'tyo', ja: 'zya', ju: 'zyu', jo: 'zyo' }; // 前の決まり（訓令式）
const split = w => w.match(/.[ゃゅょ]|./g);
function roma(w, map = x => x) {
  const u = split(w); let o = '';
  u.forEach((c, i) => { const nx = u[i + 1] && map(H[u[i + 1]] || ''); o += c === 'っ' ? nx[0] : c === 'ん' ? 'n' + (nx && /^[aiueoy]/.test(nx) ? "'" : '') : map(H[c]); });
  return o;
}
const cap = s => s[0].toUpperCase() + s.slice(1), macron = s => s.replace(/[oO][uo]/g, m => m[0] === 'O' ? 'Ō' : 'ō').replace(/uu/g, 'ū').replace(/aa/g, 'ā').replace(/ee/g, 'ē');
const keys = s => Object.entries(T5).filter(([k]) => s.includes(k[0])).flatMap(([k]) => [...k]);
const W1 = 'ねこ🐱 いぬ🐶 さくら🌸 すし🍣 うみ🌊 やま🗻 つき🌙 ほし⭐ はな🌼 さかな🐟 とり🐦 くるま🚗 ふね🚢 かさ☔ たまご🥚 めがね👓 うさぎ🐰 かぎ🔑 ひつじ🐑 にわとり🐔 きつね🦊 はち🐝 かに🦀 おちゃ🍵 くつした🧦 しか🦌 つくし🌱 はさみ✂️ さる🐵 ぶた🐷 うし🐮 うま🐴 とら🐯 くま🐻 へび🐍 かめ🐢 りす🐿️ わに🐊 はと🕊️ たこ🐙 いか🦑 えび🦐 くも🕷️ しまうま🦓 ふく👕 くつ👟 いす🪑 まど🪟 かみ📄 ふで🖌️ はこ📦 いと🧵 ゆき⛄ あめ🌧️ かぜ🍃 にじ🌈 ひまわり🌻 きのこ🍄 いちご🍓 もも🍑 すいか🍉 なす🍆 おにぎり🍙 てがみ💌 しごと💼 ふくろ👜 じしゃく🧲 おもちゃ🧸 ひゃく💯 じゃがいも🥔 つばめ つくえ とびら たぬき すずめ ほたる あじさい ゆびわ💍 ちず つる あひる🦆'.split(' ');
const W2 = 'きって📮 がっこう🏫 ざっし📖 まっちゃ🍵 きっぷ🎫 らっこ🦦 しんぶん📰 えんぴつ✏️ さんぽ🚶 ほんや📚 きんようび📅 おとうさん👨 おかあさん👩 おにいさん👦 おねえさん👧 ぶどう🍇 こおり🧊 ひこうき✈️ とけい⏰ きゅうり🥒 ぎゅうにゅう🥛 でんしゃ🚃 じてんしゃ🚲 しゃしん📷 りょこう🧳 かぼちゃ🎃 にんじん🥕 すうじ🔢 ぞう🐘 ぼうし👒 ふうせん🎈 たいよう☀️ ちきゅう🌏 がっき🎸 らっぱ🎺 せっけん🧼 にっき📔 はっぱ🍀 しっぽ🐕 おっとせい🦭 ちょうちょ🦋 きょうりゅう🦖 うちゅう🚀 りゅう🐉 どうぶつ🦁 れいぞうこ ほうちょう🔪 こうえん🌳 びょういん🏥 しょうぼうしゃ🚒 しんごう🚦 さんかく🔺 てんき🌤️ ふとん🛏️ みかん🍊 きりん🦒 だいこん ほん📖 さんま🐟 こんや🌃 てんいん まんいん こっち👉 けっこん💒 ばった🦗 いっしょ👭 とっきゅう🚄 がっしょう🎶 おおかみ🐺 おうさま👑 いもうと おとうと ゆうやけ🌇 ぼうえんきょう🔭 たんじょうび🎂 きゅうしょく🍱 しょうがつ🎍 にんじゃ🥷 おんがく🎵 てっきょう🌉 ろうそく🕯️'.split(' ');
const W3 = 'とうきょう おおさか きょうと ほっかいどう さっぽろ せんだい なごや こうべ ひろしま ふくおか ちば しずおか にいがた なら おきなわ ふじさん かごしま ぐんま とっとり つくば あおもり いわて みやぎ あきた やまがた ふくしま いばらき とちぎ さいたま かながわ とやま いしかわ ふくい やまなし ながの ぎふ あいち みえ しが ひょうご わかやま しまね おかやま やまぐち とくしま かがわ えひめ こうち さが ながさき くまもと おおいた みやざき よこはま はこだて にっこう かまくら しんじゅく あさくさ いずも'.split(' ');
const pic = {}; for (const x of [...W1, ...W2]) { const m = x.match(/^([ぁ-ん]+)(.*)$/u); if (m[2]) pic[m[1]] = m[2]; }
const words = a => a.map(x => x.match(/^[ぁ-ん]+/)[0]);
const SET = { a: keys('あかさたな'), b: keys('はまやらわ'), c: keys('がざだばぱ'), d: Object.keys(H).filter(k => k[1]), e: words(W1), f: words(W2), g: W3 };
const LV = [['a', 'あ〜な'], ['b', 'は〜ん'], ['c', 'が〜ぱ'], ['d', 'きゃ・しゃ'], ['e', 'ことば'], ['f', 'っ・ん・のばす音'], ['g', '地名']].map(([id, t]) => ({ id, t }));
const spell = (w, l) => l === 'g' ? cap(roma(w)) : roma(w);
const sta = (w, l) => el('div', { className: 'sta' }, pic[w] ? el('i', { className: 'em' }, pic[w]) : null, el('div', { className: 'w' }, w));
function rule(w, l) {
  const r = spell(w, l), m = macron(r), o = [];
  if (/っ/.test(w)) o.push(P('「っ」は、次[つぎ]の 字[じ]の はじめを 重[かさ]ねる。' + (/っち/.test(w) ? 'ch の 前[まえ]も c を 重[かさ]ねるよ。' : '')));
  if (r.includes("'")) o.push(P("「ん」の あとが あいうえお・やゆよ の ときは、n のあとに ' を 入[い]れて 切[き]る。"));
  else if (/ん/.test(w)) o.push(P('「ん」は いつも n。'));
  if (m !== r) o.push(P('のばす 音[おと]は、上[うえ]に 線[せん]を つけて ' + m + ' と 書[か]いても 正[ただ]しい。'));
  if (l === 'g') o.push(P('地名[ちめい]や 人[ひと]の 名前[なまえ]は、はじめを 大文字[おおもじ]に する。'));
  return o;
}
const answer = (w, l) => [el('p', { className: 'tin' }, spell(w, l)), rule(w, l)];

// ---------- 文字キー ----------
function board(press, extra) {
  const ks = {}, row = s => el('div', {}, [...s].map(c => ks[c] = el('button', { className: 'key', on: () => press(c) }, c)));
  const last = row("zxcvbnm"); if (extra.shift) last.prepend(ks.shift = el('button', { className: 'key w2', ariaPressed: false, on: () => press('shift') }, '大文字'));
  if (extra.apo) last.append(ks["'"] = el('button', { className: 'key', on: () => press("'") }, "'")); if (extra.del) last.append(ks.del = el('button', { className: 'key w2', on: () => press('del') }, 'けす'));
  const e = el('div', { className: 'kb' }, row('qwertyuiop'), row('asdfghjkl'), last);
  const f = ev => { if (!e.isConnected) return removeEventListener('keydown', f); if (e.hidden || ev.metaKey || ev.ctrlKey || ev.altKey) return; const k = ev.key; if (/^[a-zA-Z']$/.test(k)) { ev.preventDefault(); press(k, true); } else if (k === 'Backspace' && extra.del) press('del'); else if (k === 'Enter' && extra.enter && document.activeElement.tagName !== 'BUTTON') extra.enter(); };
  addEventListener('keydown', f); return { e, ks };
}
function spellInput(w, l) {
  return done => {
    const ans = spell(w, l); let v = '', up = false;
    const out = el('div', { className: 'tin', ariaLive: 'polite' }), ok = el('button', { className: 'bt go', disabled: true, on: () => { const t = v; if (t !== ans) { v = ''; show(); } done(t === ans, t); } }, 'こたえる');
    const show = () => { out.replaceChildren(v || el('i', {}, 'ここに 出るよ'), el('span', { className: 'car' })); ok.disabled = !v; if (b.ks.shift) b.ks.shift.classList.toggle('on', up); for (const c of 'qwertyuiopasdfghjklzxcvbnm') b.ks[c].textContent = up ? c.toUpperCase() : c; };
    const b = board((c, real) => { if (c === 'shift') up = !up; else if (c === 'del') v = v.slice(0, -1); else if (v.length < 16) { v += real ? c : up ? c.toUpperCase() : c; up = false; tone([520]); } show(); }, { shift: l === 'g', apo: l > 'd', del: true, enter: () => ok.disabled || ok.click() });
    show(); return { el: el('div', {}, out, b.e, ok), lock: () => { out.replaceChildren(ans); b.e.hidden = ok.hidden = true; } };
  };
}
function spellHint(w, l) {
  const ans = spell(w, l), ku = roma(w, x => K[x] || x);
  return t => {
    t = t || ''; const low = t.toLowerCase();
    if (l === 'g' && low === ans.toLowerCase()) return '地名[ちめい]の はじめの 1字[じ]だけ 大文字[おおもじ]に しよう。';
    if (low === ku && ku !== ans.toLowerCase()) return 'それは 前[まえ]の 書[か]き方[かた]。「し」は shi、「ち」は chi、「つ」は tsu、「ふ」は fu、「じ」は ji だよ。';
    if (low.replace(/'/g, '') === ans.toLowerCase().replace(/'/g, '')) return "「ん」の あとに ' が いるか 考[かんが]えて みよう。";
    if (/っち/.test(w) && /tch/.test(low)) return '「っ」は 次[つぎ]の 字[じ]を 重[かさ]ねる。ch の 前[まえ]は c だよ。';
    if (/っ/.test(w)) return '「っ」は、次[つぎ]の 字[じ]の はじめを 2つ 重[かさ]ねるよ。';
    if (macron(ans) !== ans) return 'ひらがなを 1字[じ]ずつ ローマ字[じ]に しよう。のばす 音[おと]も ひらがなの とおりに。';
    return `「${split(w)[0]}」は ${H[split(w)[0]]} と 書[か]くよ。`;
  };
}

// ---------- キーボード入力 ----------
// 次に打てるつづりを全部出す。[打つ文字, 進むかなの数]
const alt = c => { const h = H[c], a = [h]; if (K[h]) a.push(K[h]); if (c === 'を') return ['wo']; if (c === 'ぢ') return ['di']; if (c === 'づ') return ['du']; if (/^j[auo]$/.test(h)) a.push('jy' + h[1]); return a; };
function cand(u, i) {
  const c = u[i], nx = u[i + 1];
  if (c === 'っ') { const r = cand(u, i + 1).filter(([s]) => /^[^aiueon]/.test(s)).map(([s, n]) => [s[0] + s, n + 1]); return r; }
  if (c === 'ん') { const r = [['nn', 1], ["n'", 1]]; if (nx && !/^[aiueony]/.test((H[nx] || 'k'))) r.push(['n', 1]); return r; }
  return alt(c).map(s => [s, 1]);
}
const typed = w => { const u = split(w); let i = 0, o = ''; while (i < u.length) { const c = cand(u, i)[0]; o += c[0]; i += c[1]; } return o; };
function typeInput(w) {
  return done => {
    const u = split(w); let i = 0, buf = '', bad = 0, help = false, fin = false;
    const kana = el('div', { className: 'w kana' }), out = el('div', { className: 'tin' });
    const want = () => { const c = cand(u, i).filter(([s]) => s.startsWith(buf)); return c.length ? c[0][0][buf.length] : null; };
    const show = () => { kana.replaceChildren(...u.map((c, k) => el('span', { className: k < i ? 'd' : k === i ? 'n' : '' }, c))); out.replaceChildren(buf || el('i', {}, help && i < u.length ? cand(u, i)[0][0] : '…')); for (const k in b.ks) b.ks[k].classList.toggle('hint', help && k === want()); };
    const press = c => {
      if (fin) return; c = c.toLowerCase(); const t = buf + c, all = cand(u, i), fit = all.filter(([s]) => s.startsWith(t));
      if (fit.length) { buf = t; const ex = fit.find(([s]) => s === t); if (ex && !fit.some(([s]) => s.length > t.length)) { i += ex[1]; buf = ''; help = false; } tone([600]); }
      else { const ex = all.find(([s]) => s === buf); if (ex && i + ex[1] < u.length) { i += ex[1]; buf = ''; help = false; return press(c); } bad++; help = true; const k = b.ks[c]; if (k) { k.classList.add('bad'); setTimeout(() => k.classList.remove('bad'), 350); } tone([300]); if (bad === 3) done(false); }
      show(); if (i >= u.length) { fin = true; setTimeout(() => done(true), 60); }
    };
    const b = board(press, { apo: true }); show();
    return { el: el('div', {}, el('div', { className: 'sta' }, pic[w] ? el('i', { className: 'em' }, pic[w]) : null, kana), out, b.e), lock: () => { fin = true; b.e.hidden = out.hidden = true; } };
  };
}

// ---------- 手書き ----------
function handInput(w, l) {
  return done => {
    const cv = el('canvas', { className: 'wr', ariaLabel: 'かくところ' }), ss = []; let cur = null, shown = false, X;
    const css = n => getComputedStyle(document.body).getPropertyValue(n);
    function paint() {
      const r = cv.getBoundingClientRect(), d = devicePixelRatio || 1; if (!r.width) return; cv.width = r.width * d; cv.height = r.height * d; const g = X = cv.getContext('2d'); g.scale(d, d);
      const st = getComputedStyle(cv), t = spell(w, l); let fs = 92; const font = () => g.font = `500 ${fs}px "Zen Maru Gothic",sans-serif`; font(); while (g.measureText(t).width > r.width - 24 && fs > 24) { fs -= 2; font(); }
      // 4 本線は文字の形に合わせる（h の上、x の上、下の線、p の下）
      const up = g.measureText('h').actualBoundingBoxAscent, mid = g.measureText('x').actualBoundingBoxAscent, dn = g.measureText('p').actualBoundingBoxDescent, base = (r.height + up - dn) / 2;
      g.lineWidth = 1.5; [[up, 0], [mid, 0], [0, 1], [-dn, 0]].forEach(([y, red]) => { g.strokeStyle = red ? '#e2665c' : '#8fb8dc'; g.beginPath(); g.moveTo(8, base - y); g.lineTo(r.width - 8, base - y); g.stroke(); });
      if (shown) { g.fillStyle = 'rgba(226,54,42,.5)'; g.fillText(t, 12, base); }
      g.strokeStyle = st.color; g.lineWidth = 4; g.lineCap = g.lineJoin = 'round'; for (const s of ss) { g.beginPath(); s.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x * r.width, y * r.height)); if (s.length === 1) g.lineTo(s[0][0] * r.width + .1, s[0][1] * r.height); g.stroke(); }
    }
    const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
    cv.onpointerdown = e => { if (shown) return; if (cur) { ss.pop(); cur = null; paint(); return; } if (!e.isPrimary) return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (er) {} cur = { id: e.pointerId, p: [at(e)] }; ss.push(cur.p); paint(); };
    cv.onpointermove = e => { if (!cur || e.pointerId !== cur.id) return; for (const v of (e.getCoalescedEvents ? e.getCoalescedEvents() : []).concat(e)) cur.p.push(at(v)); paint(); };
    cv.onpointerup = cv.onpointercancel = e => { if (cur && e.pointerId === cur.id) cur = null; };
    const b1 = el('div', { className: 'row' }, el('button', { className: 'bt', on: () => { ss.pop(); paint(); } }, 'ひとつ けす'), el('button', { className: 'bt', style: 'background:var(--go);color:var(--got)', on: () => { shown = true; paint(); b1.hidden = true; b2.hidden = false; } }, 'こたえを見る'));
    const b2 = el('div', { className: 'row', hidden: true }, el('button', { className: 'bt', on: () => { done(false); done(false); } }, 'まちがえた'), el('button', { className: 'bt', style: 'background:var(--go);color:var(--got)', on: () => done(true) }, '書けた'));
    new ResizeObserver(() => paint()).observe(cv); document.fonts.ready.then(paint);
    return { el: el('div', {}, cv, b1, b2), lock: () => { b1.hidden = b2.hidden = true; } };
  };
}

// ---------- 出題 ----------
const near = (w, l) => { const s = SET[l].filter(x => x !== w && roma(x) !== roma(w)); const r = roma(w), sc = x => { const y = roma(x); return (y[0] === r[0]) + (y.at(-1) === r.at(-1)) + (y.length === r.length) + Math.random(); }; return s.sort((a, b) => sc(b) - sc(a)).slice(0, 3); };
const mk = l => ({ w: one(SET[l]) });
start({ key: 'romaji-rec-v1', kana: false, step: ['read', 'make', 'type', 'hand'], modes: [
  { id: 'read', t: 'よむ', levels: LV, make: mk, build: ({ w }, l) => ({ say: 'なんと よむかな？', view: [P('なんと 読[よ]む？', 'q'), el('div', { className: 'big' }, Math.random() < .4 && l > 'd' ? macron(spell(w, l)) : spell(w, l))], input: d => choice([{ t: w, ok: 1 }, ...near(w, l).map(t => ({ t }))], d, true), hint: () => '前[まえ]から すこしずつ 声[こえ]に 出[だ]して 読[よ]んで みよう。', ans: [el('p', { className: 'tin' }, `${w} = ${spell(w, l)}`), rule(w, l)] }) },
  { id: 'make', t: 'つくる', levels: LV, make: mk, build: ({ w }, l) => ({ say: w, view: [P('ローマ字[じ]で 書[か]くと？', 'q'), sta(w, l)], input: spellInput(w, l), hint: spellHint(w, l), ans: answer(w, l) }) },
  { id: 'type', t: 'キーボード', levels: LV, make: mk, build: ({ w }, l) => ({ say: w, view: [P('キーボードで 打[う]って みよう', 'q')], input: typeInput(w), hint: () => '黄色[きいろ]い キーを おして みよう。「ん」は n を 2回[かい] 打[う]つよ。', ans: [el('p', { className: 'tin' }, `${w} → ${typed(w)}`), /ん/.test(w) ? P('書[か]く ときは n 1つ、打[う]つ ときは nn。') : null] }) },
  { id: 'hand', t: '手書き', levels: LV.filter(x => x.id > 'd'), make: mk, build: ({ w }, l) => ({ say: w, view: [P('4本[ほん]の 線[せん]に ローマ字[じ]で 書[か]こう', 'q'), sta(w, l)], input: handInput(w, l), ans: answer(w, l) }) }
], init() {
  const c = $('chart'), add = (k, r) => c.append(el('div', { className: k === '・' ? 'no' : K[r] ? 'hi' : '' }, k === '・' ? '' : k, k === '・' ? null : el('small', {}, r)));
  const rows = ['あいうえお', 'かきくけこ', 'さしすせそ', 'たちつてと', 'なにぬねの', 'はひふへほ', 'まみむめも', 'や・ゆ・よ', 'らりるれろ', 'わ・・・を', 'ん・・・・', 'がぎぐげご', 'ざじずぜぞ', 'だぢづでど', 'ばびぶべぼ', 'ぱぴぷぺぽ'];
  rows.forEach(r => [...r].forEach(k => add(k, H[k])));
  c.append(el('p', {}, '小さい「ゃ・ゅ・ょ」')); const y = Object.keys(H).filter(k => k[1]); const g = el('div', { className: 'no', style: 'grid-column:1/-1;display:grid;grid-template-columns:repeat(3,1fr);gap:4px;padding:0' }); y.forEach(k => g.append(el('div', { className: K[H[k]] ? 'hi' : '' }, k, el('small', {}, H[k])))); c.append(g);
  c.append(el('p', {}, '黄色は、前の書き方（si・ti・tu など）とちがうところ。「を」は o と書くよ。'));
} });
