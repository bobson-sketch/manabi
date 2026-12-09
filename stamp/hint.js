// ---------- アプリの中で スタンプを知らせる（GitHub Pages の子ども用だけ） ----------
/* SB（stamp/core.js）のあとに置く。いま開いているアプリを道から見つけ、上に細い帯を出す
   帯: 「あと 3もんで スタンプ 1こ」（おすすめなら 2こ）→ 目標に届いたら「スタンプ ゲット！ きょうは 2こ」
   届いた その場では、上に「スタンプ ゲット！」を 3 秒出す。記録は読むだけ（スタンプを渡すのは SB.sync） */
(() => { try {
  const me = SB.APPS.find(a => location.pathname.startsWith(new URL(a.href, location.origin + '/manabi/').pathname)); if (!me) return;
  let d = ''; const p = (k, x, y) => d += (k ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
  for (let k = 0; k <= 60; k++) { const t = k / 60 * 13.2 - 1.6, r = 2 + k / 60 * 17; p(k, 50 + r * Math.cos(t), 50 + r * Math.sin(t)); }
  for (let k = 0; k <= 120; k++) { const t = k / 120 * 6.283 + 1.2; p(k, 50 + 33 * Math.cos(t) + 8 * Math.cos(8 * t), 50 + 33 * Math.sin(t) + 8 * Math.sin(8 * t)); }
  const hana = s => `<svg viewBox="0 0 100 100" aria-hidden="true" style="width:${s}px;height:${s}px;flex:none;background:#fff;border-radius:50%"><path d="${d}" fill="none" stroke="#e2362a" stroke-width="6" stroke-linecap="round"/></svg>`;
  const st = document.createElement('style');
  st.textContent = '#mst{display:flex;align-items:center;gap:8px;min-height:40px;padding:4px 14px;background:#ffe08a;color:#3b2a06;font-weight:700;font-size:16px;line-height:1.35}#mst small{display:block;font-size:13px;font-weight:700;opacity:.85}#mst.got{background:#ffd0c8}'
    + '#mtoast{position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:9999;display:flex;align-items:center;gap:12px;padding:12px 22px;border-radius:20px;background:#e8503f;color:#fff;font-weight:900;font-size:24px;line-height:1.3;box-shadow:0 6px 20px rgba(0,0,0,.3);pointer-events:none;animation:mtoast 3.2s both}#mtoast small{display:block;font-size:16px;font-weight:700}'
    + '@keyframes mtoast{0%{opacity:0;transform:translate(-50%,-20px) scale(.8)}10%,85%{opacity:1;transform:translate(-50%,0) scale(1)}100%{opacity:0;transform:translate(-50%,-10px)}}';
  document.head.appendChild(st);
  const bar = document.createElement('div'); bar.id = 'mst'; bar.setAttribute('role', 'status');
  const put = () => { const b = document.body.firstElementChild; if (b && b.tagName === 'A' && b.getAttribute('href') === '/manabi/') b.after(bar); else document.body.prepend(bar); };
  const look = () => { const t = SB.day(), n = (me.read() || {})[t] || 0, g = me.gold ? (me.gold() || {})[t] > 0 : false, S = JSON.parse(localStorage.getItem(SB.KEY) || 'null') || {}, os = !!(S.r && S.r.d === t && S.r.a === me.id); return { n, g, os, got: n >= me.need, k: (os ? 2 : 1) + (g ? 1 : 0) }; };
  let was = null;
  const paint = () => {
    const v = look(), key = JSON.stringify(v); if (key === (was && was.key)) return;
    if (was && v.got && !was.got) { try { SB.sync(); } catch (e) {} toast('スタンプ ゲット！', v.os ? 'おすすめだから 2こ！' : 'スタンプちょうで つかえるよ'); }
    else if (was && v.got && v.g && !was.g) { try { SB.sync(); } catch (e) {} toast('きんの ハンコ！', 'スタンプ ＋1こ'); }
    was = { ...v, key }; bar.className = v.got ? 'got' : '';
    bar.innerHTML = hana(28) + (v.got
      ? `<span>スタンプ ゲット！ きょうは ${v.k}こ${v.g ? ' 🥇' : ''}${!v.g && me.gold ? '<small>ていねいに やると、きんの ハンコで ＋1こ</small>' : ''}</span>`
      : `<span>${v.os ? 'おすすめ！ ' : ''}あと ${me.need - v.n}${me.unit}で スタンプ ${v.os ? 2 : 1}こ</span>`);
  };
  const toast = (a, b) => { const o = document.getElementById('mtoast'); if (o) o.remove(); const e = document.createElement('div'); e.id = 'mtoast'; e.setAttribute('aria-hidden', 'true'); e.innerHTML = hana(44) + `<span>${a}<small>${b}</small></span>`; document.body.appendChild(e); setTimeout(() => e.remove(), 3300); };
  try { SB.sync(); } catch (e) {} put(); paint(); setInterval(() => { try { paint(); } catch (e) {} }, 1200);
} catch (e) {} })();
