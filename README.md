# まなび

年長〜小学 3 年生向けの学習アプリ 8 つと、スタンプちょう。GitHub Pages で配信する。

| フォルダ | 内容 | 記録のキー |
|---|---|---|
| `romaji/` | ローマ字（よむ・つくる・キーボード・手書き） | `romaji-rec-v1` |
| `okane/` | おかね（かぞえる・はらう・くらべる・おつり） | `okane-rec-v1` |
| `tashihiki/` | 1 年生のたし算・ひき算 | `tashihiki-rec-v1` |
| `bunshodai/` | 3 年生の文章題 | `bunshodai-rec-v1` |
| `chizukigo/` | 地図記号と方位 | `chizukigo-rec-v1` |
| `dotchi/` | どっちが すごい？（大きさ・重さ・速さなどの 2 択クイズ） | `dotchi-rec-v1` |
| `robot/` | ロボット めいろ（カードを並べて動かすプログラミングのパズル） | `robot-rec-v1` |
| `todofuken/` | 都道府県めぐり（地図・形・県庁・名物・となりの県をたどる旅） | `todofuken-rec-v1` |
| `kotoba/` | ことばあそび（なぞなぞ・しりとり迷路・ならべかえ・暗号・さかさことば・なかまはずれ） | `kotoba-rec-v1` |
| `stamp/` | スタンプちょう（各アプリで遊ぶとたまり、絵が完成する） | `manabi-stamp-v1` |

- 記録は端末のブラウザ（localStorage）に保存する。1 つ前の状態の控えを `<キー>.bak` に持つ
- 外部ドメインの読み込みもリンクもない。フォント（Zen Maru Gothic、SIL Open Font License）は使う字だけを同梱
- 共通の部分は `base.css` `base.js` `shell.html`。出題・ヒント・にがて・記録・読み上げはここを直せば 5 つに効く
- 直したら `python3 build.py`（1 つだけなら `python3 build.py romaji`）。文言に新しい字を足していなければ `--no-fonts` で速く済む

`dotchi/` の数字は `dotchi/items.txt` にある。1 件ごとに出典と、出典ページの文に合う正規表現を付けている。番号（`a01` など）は子どもの記録のキーなので、公開したら変えない。

`robot/` は `core.js` が動きと解き方の計算、`gen.js` が面を作る道具、`stages.txt` が決まった 144 面。面の番号は子どもの記録のキーなので、公開したら作り直さない。足すときは後ろに足す。

`stamp/core.js` は、ほかのリポジトリの分も含む 13 個のアプリの記録を読んで、スタンプを数える。読むだけで書きかえない。アプリを足したら `APPS` に足す。入り口の `index.html` にも `build.py` が同じものを入れる。

`todofuken/` の地図は、国土地理院「地球地図日本」の行政界を `mkmap.py` で加工したもの。手がかりは `pref.txt` にあり、1 件ごとに出典と、出典の文に合う正規表現を付けている。

`kotoba/` のことばは `words.txt`、なぞなぞは `nazo.txt`、さかさことばは `saka.txt` にある。`python3 -B kotoba/kotoba.py` で、読みの重なりや回文の誤りを調べられる。出題者の絵は `mon.js`。

地図記号の名前・意味・由来は、国土地理院「地図記号一覧」をもとに作成した。ローマ字のつづりは、令和 7 年内閣告示第 4 号「ローマ字のつづり方」による。
