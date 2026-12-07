# まなび

年長〜小学 3 年生向けの学習アプリ 5 つ。GitHub Pages で配信する。

| フォルダ | 内容 | 記録のキー |
|---|---|---|
| `romaji/` | ローマ字（よむ・つくる・キーボード・手書き） | `romaji-rec-v1` |
| `okane/` | おかね（かぞえる・はらう・くらべる・おつり） | `okane-rec-v1` |
| `tashihiki/` | 1 年生のたし算・ひき算 | `tashihiki-rec-v1` |
| `bunshodai/` | 3 年生の文章題 | `bunshodai-rec-v1` |
| `chizukigo/` | 地図記号と方位 | `chizukigo-rec-v1` |

- 記録は端末のブラウザ（localStorage）に保存する。1 つ前の状態の控えを `<キー>.bak` に持つ
- 外部ドメインの読み込みもリンクもない。フォント（Zen Maru Gothic、SIL Open Font License）は使う字だけを同梱
- 共通の部分は `base.css` `base.js` `shell.html`。出題・ヒント・にがて・記録・読み上げはここを直せば 5 つに効く
- 直したら `python3 build.py`（1 つだけなら `python3 build.py romaji`）。文言に新しい字を足していなければ `--no-fonts` で速く済む

地図記号の名前・意味・由来は、国土地理院「地図記号一覧」をもとに作成した。ローマ字のつづりは、令和 7 年内閣告示第 4 号「ローマ字のつづり方」による。
