"""アプリを組み立てる。使い方: python3 build.py [アプリ名 …] [--no-fonts]

<app>/app.json・app.css・app.js と base.css・base.js・shell.html から 2 つを作る。
- <app>/index.html     子ども用（GitHub Pages）。外部ドメインの読み込みもリンクもない
- out/<app>.html       親用（claude.ai アーティファクト）。リポジトリには入れない
"""
import json, os, re, sys, urllib.parse, urllib.request
UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15"
APPS = ["romaji", "okane", "tashihiki", "bunshodai", "chizukigo", "dotchi", "robot", "todofuken", "kotoba", "jikan", "kokki", "shima", "stamp"]
RULE = "1 回まちがえるとヒントを出し、2 回まちがえると答えと考え方を出します。まちがえた問題は「にがて」にたまり、2 回続けて 1 回目で正解すると消えます。記録はこの端末のブラウザにだけ残ります。"
DEMO = 'if(!SB.total(R)){R.b=40;SB.save(R);draw()}$("stage").after(el("p",{style:"color:var(--on);font-weight:700;margin:0"},"これは見本です。ためしに開けられるように、スタンプを 40 こ入れてあります。"),card(el("h2",{},"見本：へんてこの 12 枚"),el("div",{className:"al"},WEIRD.map(s=>el("button",{on:()=>{view=s.id;draw();scrollTo({top:0})}},H("span","",art(s)),tx(s.t))))));'
rd = lambda p: open(p, encoding="utf-8").read()
GF = '<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link href="https://fonts.googleapis.com/css2?family=Zen+Maru+Gothic:wght@500;700;900&display=swap" rel="stylesheet">'
SW = 'if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});\nif("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});\ntry{if(sessionStorage.getItem("manabi")){const a=document.createElement("a");a.href="/manabi/";a.textContent="← まなびに もどる";a.style.cssText="display:flex;align-items:center;min-height:44px;padding:0 16px;background:#ffc94d;color:#3b2a06;font-weight:700;font-size:16px;text-decoration:none";document.body.prepend(a)}}catch(e){}'
swjs = lambda name, fonts="true", more="[]": rd("sw-common.js").replace("@NAME@", name).replace("@FONTS@", fonts).replace("MORE = []", "MORE = " + more)
def items(m):
    """どっちが すごい？ の数字。items.txt から画面用のデータと、親用の版にだけ付ける出典の一覧を作る"""
    sys.path.insert(0, "dotchi"); import items as I, html
    o, bad = I.load()
    if bad: sys.exit("\n".join(bad))
    n = lambda x: int(x) if x == int(x) else x
    def far(t, a, b):
        a, b = sorted((a, b), key=lambda v: v["lo"] + v["hi"]); lo, hi = b["lo"], a["hi"]
        return (1 + (lo - hi) / (10 + min(abs(lo), abs(hi))) if t == "T" else lo / hi) >= (1.4 if t == "Y" else 1.15)
    vs = {t: [x["v"][t] for x in o if t in x["v"]] for t in I.THEMES}; p = sum(far(t, v[i], v[j]) for t, v in vs.items() for i in range(len(v)) for j in range(i))
    m["note"] = [s.replace("{{n}}", str(len(o))).replace("{{v}}", str(sum(map(len, vs.values())))).replace("{{p}}", f"{p // 1000 * 1000:,}".replace(",", "") + " ") .replace("  ", " ") for s in m["note"]]
    data = "[\n" + ",\n".join(json.dumps([x["i"], x["e"], x["n"], {t: [n(v["lo"]), n(v["hi"])] + ([v["note"]] if v["note"] else []) for t, v in x["v"].items()}], ensure_ascii=False, separators=(",", ":")) for x in o) + "\n]"
    src = "".join(f'<li>{html.escape(I.RUBY.sub(chr(92) + "1", x["n"]))}: ' + "、".join(f'<a href="{html.escape(u)}">{html.escape(I.host(u))}</a>' for u in dict.fromkeys(v["src"] for v in x["v"].values())) + "</li>" for x in o)
    return data, f'<details class="src"><summary>数字の出典</summary><ol>{src}</ol></details>'
def build(a, fonts):
    m = json.loads(rd(f"{a}/app.json")); color = m["color"]; js = rd("base.js") + rd(f"{a}/app.js"); src = ""
    if a == "dotchi": data, src = items(m); assert js.count("/*ITEMS*/[]") == 1; js = rd("dotchi/pics.js") + js.replace("/*ITEMS*/[]", data)
    if a == "robot":
        w = [[l[2:] for l in rd("robot/stages.txt").split("\n") if l[:2] == f"{k} "] for k in range(1, 7)]; assert all(len(x) == 24 for x in w) and js.count("/*STAGES*/[]") == 1
        js = js.replace("// ---------- ロボット めいろ ----------", rd("robot/core.js") + "// ---------- ロボット めいろ ----------", 1).replace("/*STAGES*/[]", json.dumps(w, separators=(",", ":"))); m["note"] = [s.replace("{{n}}", str(sum(map(len, w)))) for s in m["note"]]
    if a == "todofuken":
        sys.path.insert(0, "todofuken"); import pref as F; o, bad = F.load()
        if bad: sys.exit("\n".join(bad))
        mp = json.loads(rd("todofuken/map.json")); D = [[x["n"], x["c"], mp["p"][str(x["i"])]["d"], mp["p"][str(x["i"])]["b"], mp["p"][str(x["i"])]["c"], mp["p"][str(x["i"])]["n"], [[q["k"], q["t"]] for q in x["q"]]] for x in o]
        assert js.count("/*PREF*/[]") == 1; js = js.replace("/*PREF*/[]", "[\n" + ",\n".join(json.dumps(d, ensure_ascii=False, separators=(",", ":")) for d in D) + "\n]"); m["note"] = [s.replace("{{n}}", str(sum(len(x["q"]) for x in o))) for s in m["note"]]
    if a == "shima": js = rd("base.js") + rd("shima/app.js").replace("/*FRIENDS*/\n", rd("shima/friends.js"), 1).replace("/*REQUESTS*/\n", rd("shima/requests.js"), 1); assert "const FR = " in js and "const MORE = " in js
    if a == "kotoba":
        sys.path.insert(0, "kotoba"); import kotoba as C; o, bad = C.load()
        if bad: sys.exit("\n".join(bad))
        assert js.count("/*DATA*/{}") == 1; js = rd("base.js") + rd("kotoba/mon.js") + rd("kotoba/app.js").replace("/*DATA*/{}", "{\n" + ",\n".join(f'"{k}":' + json.dumps(v, ensure_ascii=False, separators=(",", ":")) for k, v in o.items()) + "\n}")
        m["note"] = [s.replace("{{n}}", str(len(o["n"]))).replace("{{w}}", str(len(o["w"]))) for s in m["note"]]
    if a == "kokki":
        sys.path.insert(0, "kokki"); import kokki as K; o, bad = K.load()
        if bad: sys.exit("\n".join(bad))
        assert js.count("/*DATA*/{}") == 1; js = js.replace("/*DATA*/{}", "{\n" + ",\n".join(f'"{k}":' + json.dumps(v, ensure_ascii=False, separators=(",", ":")) for k, v in o.items()) + "\n}"); k = o["k"]
        m["note"] = [s.replace("{{n}}", str(len(k))).replace("{{a}}", str(sum(x[3] == "a" for x in k))).replace("{{b}}", str(sum(x[3] <= "b" for x in k))).replace("{{f}}", str(sum(bool(x[6]) for x in k))).replace("{{x}}", str(sum(x[2] == "X" for x in k))) for s in m["note"]]
    if a == "stamp":
        # 絵は「どっちが すごい？」とロボットのものを使い、名前もそこから取る
        sys.path.insert(0, "dotchi"); import items as I
        r = rd("robot/app.js"); sc = rd("stamp/scenes.js"); ks = set(re.findall(r"A\('(\w+)'", sc)); nm = {x["i"]: I.kana(x["n"]) for x in I.load()[0] if x["i"] in ks}; assert len(nm) == len(ks), ks - set(nm)
        bots = r[r.index("const BOT = "):r.index("\n\n// ---------- 絵")] + "\n" + r[r.index("const P0 = "):r.index("const STAR = ")]
        js = rd("base.js") + rd("stamp/core.js") + rd("dotchi/pics.js") + bots + "const NAMES = " + json.dumps(nm, ensure_ascii=False, separators=(",", ":")) + ";\n" + sc + rd("stamp/weird.js") + rd("stamp/app.js"); m["note"] = [s.replace("{{n}}", str(sc.count("{ id: 's") + rd("stamp/weird.js").count("{ id: 'w"))) for s in m["note"]]
    head = f'<meta name="apple-mobile-web-app-title" content="{m["short"]}">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="theme-color" content="{color}">\n<link rel="manifest" href="manifest.webmanifest">\n<link rel="apple-touch-icon" href="icon-180.png">\n<link rel="icon" href="icon-192.png">\n<link rel="stylesheet" href="fonts/fonts.css">'
    def make(h, sw, more=""):
        s = rd("shell.html")
        for k, v in dict(title=m["title"], head=h, css=rd(f"{a}/app.css") + rd("base.css") + rd(f"{a}/app.css").split("/*AFTER*/")[-1], topextra=m.get("topextra", ""), extra=m.get("extra", ""), note="".join(f"<p>{p}</p>\n" for p in m["note"]) + more, rule=m.get("rule", RULE), js=js, sw=sw).items():
            s = s.replace("{{" + k + "}}", v)
        assert "{{" not in s, re.findall(r"\{\{\w+", s); return s
    os.makedirs("out", exist_ok=True); open(f"out/{a}.html", "w", encoding="utf-8").write(make((f'<meta name="claude:search" content="{m["search"]}">\n' if "search" in m else "") + GF, DEMO if a == "stamp" else "", src))
    # 子ども用にだけ、アプリの中で スタンプを知らせる帯を付ける（スタンプちょう自身は除く）
    page = make(head, SW + ("" if a == "stamp" else "\n{\n" + rd("stamp/core.js") + rd("stamp/hint.js") + "}")); assert not re.search(r'https?://(?!www\.w3\.org)', page), a
    open(f"{a}/index.html", "w", encoding="utf-8").write(page); open(f"{a}/sw.js", "w", encoding="utf-8").write(swjs("manabi-" + a))
    ic = lambda n, s, p: dict(src=n, sizes=f"{s}x{s}", type="image/png", purpose=p)
    json.dump(dict(name=m["title"], short_name=m["short"], id="./", lang="ja", start_url="./", scope="./", display="standalone", background_color=color, theme_color=color, icons=[ic("icon-192.png", 192, "any"), ic("icon-512.png", 512, "any"), ic("icon-maskable-192.png", 192, "maskable"), ic("icon-maskable-512.png", 512, "maskable")]), open(f"{a}/manifest.webmanifest", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    if fonts:
        emoji = lambda c: ord(c) >= 0x1F000 or 0x2300 <= ord(c) <= 0x2BFF or c in "‍️"
        chars = "".join(sorted(set(c for c in page if ord(c) > 126 and not emoji(c)) | set(map(chr, range(32, 127))) | set("āīūēōĀĪŪĒŌ")))
        os.makedirs(f"{a}/fonts", exist_ok=True); out = []
        for n, p in enumerate(chars[i:i + 400] for i in range(0, len(chars), 400)):
            css = urllib.request.urlopen(urllib.request.Request("https://fonts.googleapis.com/css2?family=Zen+Maru+Gothic:wght@500;700;900&display=swap&text=" + urllib.parse.quote(p), headers={"User-Agent": UA})).read().decode()
            for b in re.findall(r"@font-face\s*{(.*?)}", css, re.S):
                w = re.search(r"font-weight:\s*(\d+)", b).group(1); u = re.search(r"url\((https://fonts\.gstatic\.com/[^)]+)\)", b).group(1)
                d = urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": UA})).read(); assert d[:4] == b"wOF2"
                f = f"ZenMaruGothic-{w}-{n}.woff2"; open(f"{a}/fonts/{f}", "wb").write(d)
                out.append(f'@font-face{{font-family:"Zen Maru Gothic";font-style:normal;font-weight:{w};font-display:swap;src:url({f}) format("woff2");unicode-range:{",".join(f"U+{ord(c):X}" for c in p)}}}')
        assert out and len(out) % 3 == 0; open(f"{a}/fonts/fonts.css", "w").write("\n".join(out) + "\n")
    print(a, len(page), "字")
if __name__ == "__main__":
    # 入り口。絵はほかのリポジトリの分も保存する
    # 入り口と「今週のようす」（おうちの方へ）に、スタンプの数え方（SB）を入れる
    for f in ["index.html", "week/index.html"]:
        t = rd(f); A, B = "/*STAMP*/\n", "/*END*/"; assert t.count(A) == 1 and t.count(B) == 1, f
        open(f, "w", encoding="utf-8").write(t[:t.index(A) + len(A)] + rd("stamp/core.js") + t[t.index(B):])
    open("week/sw.js", "w", encoding="utf-8").write(swjs("manabi-week", "false"))
    icons = re.findall(r'<img src="([^"]+)"', rd("index.html"))
    open("sw.js", "w", encoding="utf-8").write(swjs("manabi-top", "false", json.dumps(icons)))
    for a in [x for x in sys.argv[1:] if x[0] != "-"] or APPS: build(a, "--no-fonts" not in sys.argv)
