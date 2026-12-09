// 決まった面を作る。使い方: jsc core.js gen.js > stages.txt（jsc は JavaScriptCore.framework の Helpers にある）
// いちど公開した stages.txt は作り直さない。面の番号が子どもの記録のキーになっている。足すときは後ろに足す
const N = 24, PAR = { 1: [2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 14, 15], 2: [2, 3, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 14, 15, 16, 17], 3: [3, 4, 5, 6, 7, 7, 8, 8, 9, 9, 10, 11, 11, 12, 12, 13, 13, 14, 15, 16, 17, 18, 19, 20], 4: [2, 2, 3, 3, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 6, 7, 7, 7, 7, 8, 8, 8, 9, 9], 5: [6, 6, 6, 6, 6, 7, 7, 7, 7, 7, 7, 8, 8, 8, 8, 8, 8, 9, 9, 9, 9, 10, 10, 10], 6: [1, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4] };
for (let k = 1; k <= 6; k++) {
  const r = MZ.seeded('robot-stage-' + k), out = [], seen = new Set(), ans = {}; let tries = 0;
  for (let i = 0; i < N; i++) {
    const want = PAR[k][i], hard = i / (N - 1); let g = null;
    if (k === 6 && !i) g = { k: 6, d: 1, w: 5, wall: 0, c: '##########S...G##########', par: 1, lim: 2 };
    if (k === 4 && !i) g = { k: 4, d: 1, w: 6, wall: 0, c: '############S....G##################', par: 2, lim: 3 };
    for (let t = 0; !g && t < 60000; t++) { tries++; const a = MZ.make(r, k, Math.min(1, Math.max(0, hard + r() * .3 - .15))); if (!a || a.par !== want) continue; const sh = a.c + a.d; if (seen.has(sh)) continue; const s = MZ.solve(a), key = JSON.stringify([s.prog, s.fn]); if (k === 4 && i >= 6 && !s.prog.some(c => c.b && c.b.length > 1)) continue; if (k === 5 && (s.prog.filter(c => c === 'A').length < 2 || (i < 4 && s.prog.some(c => c === 'F')))) continue; if ((ans[key] || 0) >= (k === 6 ? 2 : 1)) continue; ans[key] = (ans[key] || 0) + 1; g = a; }
    if (!g) throw new Error(`作れない ${k}-${i + 1}`); seen.add(g.c + g.d); out.push(g); print(k + ' ' + MZ.pack(g));
  }
}
