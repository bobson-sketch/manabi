"""items.txt を読み、書き方のまちがいを調べる。build.py から使う。単独でも python3 items.py で調べられる"""
import os, re, sys
KAN = r'[一-鿿々〆]'
RUBY = re.compile(rf'({KAN}+)\[([ぁ-ゖー]+)\]')
KINDS = dict(a='りくの どうぶつ', o='水の 生きもの', b='とりと 虫', d='きょうりゅう', v='のりもの', t='たてもの', n='しぜん', x='うちゅう', g='人と もの')
THEMES = 'LWHSYTDP'
BASE = dict(sd='https://animals.sandiegozoo.org/animals/', fi='https://www.fisheries.noaa.gov/species/', dd='https://www.nhm.ac.uk/discover/dino-directory/', sn='https://science.nasa.gov/', gw='https://www.guinnessworldrecords.com/world-records/',
  ng='https://kids.nationalgeographic.com/animals/', aa='https://www.antarctica.gov.au/about-antarctica/animals/', tb='https://tabi-mag.jp/', ls='https://www.livescience.com/', gs='https://maps.gsi.go.jp/3d/mountain/mountain.html',
  gl='https://www.gsi.go.jp/kankyochiri/koshouchousa-list.html', jr='https://www.data.jma.go.jp/stats/etrn/view/rankall.php', mx='https://www.mext.go.jp/content/20250213-mxt_chousa01-000040132_1.pdf', pc='https://pubchem.ncbi.nlm.nih.gov/')
HOST = {'sandiegozoo': 'サンディエゴ動物園', 'fisheries.noaa': 'アメリカ海洋漁業局（NOAA）', 'oceanservice.noaa': 'アメリカ海洋大気庁（NOAA）', 'nhm.ac.uk': 'ロンドン自然史博物館', 'nasa.gov': 'NASA', 'guinness': 'ギネス世界記録', 'nationalgeographic': 'ナショナル ジオグラフィック キッズ',
  'antarctica.gov.au': 'オーストラリア南極局', 'tabi-mag': 'ニッポン旅マガジン', 'livescience': 'Live Science', 'gsi.go.jp': '国土地理院', 'jma.go.jp': '気象庁', 'mext.go.jp': '文部科学省 学校保健統計', 'pubchem': 'PubChem', 'nippon.com': 'nippon.com', 'oceana.org': 'Oceana', 'ifaw.org': 'IFAW',
  'rurubu': 'るるぶKids', 'hugkum': 'HugKum', 'jr-central': 'JR東海', 'trafficnews': '乗りものニュース', 'cnn.co.jp': 'CNN', 'yokohama': '横浜市', 'bestcarweb': 'ベストカー', 'nazology': 'ナゾロジー', 'jamstec': 'JAMSTEC', 'fukuokatower': '福岡タワー', 'livedoor': 'ライブドアニュース', 'tokyotower': '東京タワー', 'nps.gov': 'アメリカ国立公園局',
  'todaiji': '東大寺', 'kotoku-in': '高徳院', 'ana.co.jp': 'ANA', 'toji.or.jp': '東寺', 'taiyounotou': '太陽の塔', 'jrhokkaido': 'JR北海道', 'weather.gov': 'アメリカ国立気象局', 'usgs.gov': 'アメリカ地質調査所', 'nifs': '核融合科学研究所', 'terumo': 'テルモ体温研究所'}
def url(k):
    a, _, b = k.partition(':')
    if a == 'dd': b += '.html'
    if a == 'pc': b = 'compound/Water' if b == 'Water' else 'element/' + b
    return BASE[a] + b if a in BASE else k
def host(u):
    n = [v for h, v in HOST.items() if h in u]; assert n, '出典の名前がない: ' + u; return n[0]
kana = lambda t: RUBY.sub(r'\2', t)
def load(path=os.path.join(os.path.dirname(os.path.abspath(__file__)), 'items.txt')):
    out, bad, ids, names = [], [], set(), set()
    for i, l in enumerate(open(path, encoding='utf-8'), 1):
        l = l.rstrip('\n')
        if not l or l[0] == '#': continue
        if l[0] == '@':
            _, id, k, e, n = l.split(' ', 4)
            if id in ids or id[0] != k or k not in KINDS or n in names: bad.append(f'{i}: 番号・種類・名前がおかしい {l}')
            ids.add(id); names.add(n); out.append(dict(i=id, k=k, e=e, n=n, v={})); t = n
        else:
            m = re.fullmatch(r'([LWHSYTDP]) (-?[\d.]+)(?:-([\d.]+))? (\S+) ~ (.*?)(?: # (.*))?', l)
            if not m or not out: bad.append(f'{i}: 書き方 {l}'); continue
            th, a, b, src, ev, t = m.groups(); a = float(a); b = float(b) if b else a; t = t or ''
            if th in out[-1]['v'] or b < a: bad.append(f'{i}: 数字 {l}')
            out[-1]['v'][th] = dict(lo=a, hi=b, src=url(src), raw=src, ev=ev, note=t); host(url(src))
        z = RUBY.sub('', t)
        if re.search(KAN, z) or '[' in z: bad.append(f'{i}: 読みがない漢字 {t}')
    for x in out:
        if not x['v']: bad.append(x['i'] + ': 数字がない')
    return out, bad
if __name__ == '__main__':
    o, b = load(); print(len(o), 'こ', {t: sum(t in x['v'] for x in o) for t in THEMES}); print('\n'.join(b) or '書き方のまちがいなし'); sys.exit(bool(b))
