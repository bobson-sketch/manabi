// ---------- スタンプの数え方（画面なし）。入り口とスタンプ帳の両方で使う ----------
/* ほかのアプリの記録は読むだけで、書きかえない。同じドメインなので localStorage から読める
   スタンプ: 1 つのアプリで 1 日の目標をこなすと 1 こ。「きょうの おすすめ」（入り口の 3 つの組から 1 つずつ）なら 2 こ。その日に きんの ハンコが あれば 1 こ 足す
   自分の記録 = { g: { 日付: { アプリ: こ数 } }, k: { 日付: { きんの ハンコが あった アプリ: 1 } }, b: はじめにもらった分, r3: { d: 日付, a: [組ごとの おすすめ] }, rl: { アプリ: さいごに おすすめに なった日 }, r: 前の形の おすすめ, n: いまの絵, o: 開けたます, a: [[絵, できた日]], q: 次の絵の候補, s: 音 } */
const SB = (() => {
  const KEY = 'manabi-stamp-v1', day = (n = 0) => { const d = new Date(); d.setDate(d.getDate() - n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const raw = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, obj = v => v && typeof v === 'object' ? v : {};
  const num = v => Math.max(0, Math.floor(+v) || 0), map = (o, f) => { const r = {}; for (const [d, v] of Object.entries(obj(o))) if (/^\d{4}-\d\d-\d\d$/.test(d)) r[d] = num(f(v)); return r; };
  // 解いた数で数える。ただし、1 回目の正解が半分より少なければ、その 2 倍まで。苦手な単元でももらえて、でたらめに押すともらいにくい
  const fair = (o, all) => Math.min(num(all), num(o) * 2), old = k => () => map(obj(raw(k)).days, v => fair(obj(v).o, num(obj(v).o) + num(obj(v).n))), arr = k => () => map(obj(raw(k)).d, v => Array.isArray(v) ? fair(v[0], v[1]) : 0), one = k => () => map(obj(raw(k)).d, v => v);
  // きんの ハンコ（10 問のうち 8 問いじょうを 1 回目で正解した回）があった日
  const gd = k => () => map(obj(raw(k)).gd, v => v);
  // [id, 入り口からの道, 名前, 1 日の目標, 数え方の単位, 日付ごとの数を読む]
  const APPS = [
    ['fushigi', '../fushigi-zukan/', 'ふしぎ ずかん', 10, 'まい', one('fushigi-rec-v1'), gd('fushigi-rec-v1')], ['dotchi', 'dotchi/', 'どっちが すごい？', 10, 'もん', arr('dotchi-rec-v1'), () => map(obj(raw('dotchi-rec-v1')).dy, v => num(v) >= 8 ? 1 : 0)], ['robot', 'robot/', 'ロボット めいろ', 3, 'めん', one('robot-rec-v1'), gd('robot-rec-v1')], ['kotoba', 'kotoba/', 'ことば あそび', 10, 'もん', arr('kotoba-rec-v1'), gd('kotoba-rec-v1')],
    ['moji', '../moji-renshu/', 'もじ', 5, 'もじ', () => map(raw('kanaRen.days'), v => v)], ['tashihiki', 'tashihiki/', 'たしざん ひきざん', 10, 'もん', arr('tashihiki-rec-v1'), gd('tashihiki-rec-v1')], ['okane', 'okane/', 'おかね', 10, 'もん', arr('okane-rec-v1'), gd('okane-rec-v1')], ['tokei', '../tokei-renshu/', 'とけい', 10, 'もん', old('tokei-rec-v1'), gd('tokei-rec-v1')],
    ['kanji', '../kanji-renshu/', '漢字', 10, 'もん', old('kanji3-rec-v1'), gd('kanji3-rec-v1')], ['keisan', '../keisan-renshu/', '計算', 10, 'もん', old('keisan-rec-v1'), gd('keisan-rec-v1')], ['bunshodai', 'bunshodai/', '文章題', 5, 'もん', arr('bunshodai-rec-v1'), gd('bunshodai-rec-v1')], ['romaji', 'romaji/', 'ローマ字', 10, 'もん', arr('romaji-rec-v1'), gd('romaji-rec-v1')], ['chizukigo', 'chizukigo/', '地図記号', 10, 'もん', arr('chizukigo-rec-v1'), gd('chizukigo-rec-v1')], ['jikan', 'jikan/', '時こくと時間', 10, 'もん', arr('jikan-rec-v1'), gd('jikan-rec-v1')], ['kokki', 'kokki/', 'せかいの こっき', 10, 'もん', arr('kokki-rec-v1'), gd('kokki-rec-v1')], ['todofuken', 'todofuken/', '都道府県', 10, 'もん', arr('todofuken-rec-v1'), gd('todofuken-rec-v1')], ['shima', 'shima/', 'ぽよの しま', 3, 'こ', one('shima-rec-v1')]
  ].map(([id, href, name, need, unit, read, gold]) => ({ id, href, name, need, unit, read, gold }));
  const ok = v => v && typeof v === 'object' && v.g && typeof v.g === 'object' && Array.isArray(v.o) && Array.isArray(v.a);
  const load = () => { for (const k of [KEY, KEY + '.bak']) { const v = raw(k); if (ok(v)) return { b: 0, r: {}, n: null, q: null, s: true, ...v }; } return null; };
  const save = S => { try { const o = localStorage.getItem(KEY), n = JSON.stringify(S); if (o === n) return; if (o) localStorage.setItem(KEY + '.bak', o); localStorage.setItem(KEY, n); } catch (e) {} };
  // 日付ごとの数を持つ前から使っていた 2 つは、これまでの合計をまとめて数える
  const before = () => { const f = obj(obj(raw('fushigi-rec-v1')).r), fd = Object.values(one('fushigi-rec-v1')()).reduce((a, b) => a + b, 0), m = obj(raw('kanaRen.rec')), md = Object.values(map(raw('kanaRen.days'), v => v)).reduce((a, b) => a + b, 0); return Math.floor(Math.max(0, Object.values(f).reduce((a, v) => a + num(Array.isArray(v) ? v[0] : 0), 0) - fd) / 10) + Math.floor(Math.max(0, Object.values(m).reduce((a, v) => a + (obj(v).t ? 1 : 0) + (obj(v).f ? 1 : 0), 0) - md) / 5); };
  // 入り口の 3 つの組（いっしょに・年長〜1年生・3年生）から、おすすめを 1 つずつ選ぶ。1 日のあいだは変えない
  // 組の中で、さいごに「遊んだ日」か「おすすめになった日」（rl）が いちばん古いもの。まだ遊んでいないアプリばかりが続かず、順に回る
  // r は 1 つだけだったころの形。古いページ（電波なしの保存分）が読むので、残しておく
  const GROUPS = [['fushigi', 'dotchi', 'robot', 'kotoba', 'kokki', 'shima'], ['moji', 'tashihiki', 'okane', 'tokei'], ['kanji', 'keisan', 'bunshodai', 'romaji', 'chizukigo', 'jikan', 'todofuken']];
  const rec = (S, id, d = day()) => { const r = obj(obj(S).r3); return r.d === d && Array.isArray(r.a) && r.a.includes(id); };
  function advise(S, D) {
    const t = day(), r = obj(S.r3); if (r.d === t && Array.isArray(r.a) && GROUPS.every((g, i) => g.includes(r.a[i]))) return;
    const rl = S.rl = obj(S.rl), old = obj(S.r); if (old.a && old.d < t && !(rl[old.a] >= old.d)) rl[old.a] = old.d;
    const last = id => [rl[id] || '', ...Object.entries(D[id]).filter(([d, n]) => n > 0 && d < t).map(([d]) => d)].sort().pop();
    let h = 0; for (const x of t) h = h * 31 + x.charCodeAt(0) >>> 0;
    // 切りかえた日に、もう出ていた おすすめは そのまま残す
    const a = GROUPS.map(g => old.d === t && g.includes(old.a) ? old.a : g.map((id, i) => [last(id), (i + h) % g.length, id]).sort((p, q) => p[0] < q[0] ? -1 : p[0] > q[0] ? 1 : p[1] - q[1])[0][2]);
    for (const id of a) rl[id] = t; S.r3 = { d: t, a }; if (old.d !== t) S.r = { d: t, a: a[0] };
  }
  // 各アプリの記録を読み、まだ渡していないスタンプを足す。S を返す
  function sync() {
    const D = Object.fromEntries(APPS.map(a => { try { return [a.id, a.read()]; } catch (e) { return [a.id, {}]; } })); let S = load(); if (!S) S = { g: {}, b: before(), r: {}, n: null, o: [], a: [], q: null, s: true };
    advise(S, D); for (const a of APPS) { let G = {}; try { G = a.gold ? a.gold() : {}; } catch (e) {} for (const [d, n] of Object.entries(D[a.id])) if (n >= a.need && d <= day()) { const g = S.g[d] ||= {}, k = G[d] > 0 ? 1 : 0; g[a.id] = Math.max(num(g[a.id]), (rec(S, a.id, d) ? 2 : 1) + k); if (k) { S.k = obj(S.k); S.k[d] = { ...obj(S.k[d]), [a.id]: 1 }; } } }
    save(S); const t = day(); return { S, today: Object.fromEntries(APPS.map(a => [a.id, D[a.id][t] || 0])) };
  }
  const total = S => num(S.b) + Object.values(S.g).reduce((a, g) => a + Object.values(obj(g)).reduce((x, n) => x + num(n), 0), 0);
  return { APPS, GROUPS, rec, sync, save, total, day, KEY };
})();
