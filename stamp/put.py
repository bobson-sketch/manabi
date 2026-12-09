"""ほかのリポジトリのアプリにも、スタンプを知らせる帯（stamp/core.js + stamp/hint.js）を入れる。

使い方: python3 stamp/put.py   （manabi のフォルダで。何回 動かしても同じ結果になる）
そのあと、それぞれのリポジトリでフォントを作り直す（帯の字を入れるため）。
"""
import os, re
HERE = os.path.dirname(os.path.abspath(__file__))
DEV = os.path.dirname(os.path.dirname(HERE))
A, B = "<script>/*MANABI-STAMP*/\n", "\n/*END-MANABI-STAMP*/</script>\n"
code = "{\n" + open(os.path.join(HERE, "core.js"), encoding="utf-8").read() + open(os.path.join(HERE, "hint.js"), encoding="utf-8").read() + "}"
for f in ["tokei-renshu/index.html", "keisan-renshu/index.html", "kanji-renshu/index.html", "moji-renshu/index.html", "fushigi-zukan/template.html"]:
    p = os.path.join(DEV, f); s = open(p, encoding="utf-8").read()
    s = re.sub(re.escape(A) + r".*?" + re.escape(B), "", s, flags=re.S)
    assert s.count("</body>") == 1, f
    s = s.replace("</body>", A + code + B + "</body>")
    open(p, "w", encoding="utf-8").write(s); print(f, "ok")
