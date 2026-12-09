"""pref.txt を読み、書き方のまちがいを調べる。build.py から使う。単独でも python3 pref.py で調べられる"""
import os, re, sys
H = os.path.dirname(os.path.abspath(__file__)); KAN = r'[一-鿿々〆]'; RUBY = re.compile(rf'({KAN}+)\[([ぁ-ゖー]+)\]')
SRC = dict(c='農林水産省「見てみよう！日本各地の郷土料理」', m='農林水産省「都道府県の農林水産業の概要（令和7年版）」', a='るるぶKids「47都道府県の特徴」', b='るるぶKids「47都道府県の特徴」')
plain = lambda t: RUBY.sub(r'\1', t).replace(' ', ''); kana = lambda t: RUBY.sub(r'\2', t)
def load(path=os.path.join(H, 'pref.txt')):
    out, bad, seen = [], [], set()
    for i, l in enumerate(open(path, encoding='utf-8'), 1):
        l = l.rstrip('\n')
        if not l or l[0] == '#': continue
        if l[0] == '@': _, n, name, cap = l.split(' '); out.append(dict(i=int(n), n=name, c=cap, q=[])); ts = [name, cap]
        else:
            m = re.fullmatch(r'([RSMKT]) (.+?) ~ ([cmabk]) (.+)', l)
            if not m: bad.append(f'{i}: 書き方 {l}'); continue
            k, t, s, ev = m.groups(); ts = [t]; out[-1]['q'].append(dict(k=k, t=t, s=s, ev=ev))
            if (k, plain(t)) in seen: bad.append(f'{i}: 同じ手がかり {t}')
            seen.add((k, plain(t)))
        for t in ts:
            z = RUBY.sub('', t)
            if re.search(r'[一-鿿々〆]', z) or '[' in z: bad.append(f'{i}: 読みがない漢字 {t}')
    if [p['i'] for p in out] != list(range(1, 48)): bad.append('番号がそろっていない')
    return out, bad
if __name__ == '__main__':
    o, b = load(); print(len(o), '都道府県', sum(len(p['q']) for p in o), 'の手がかり', '少ない県', [(plain(p['n']), len(p['q'])) for p in o if len(p['q']) < 5]); print('\n'.join(b) or '書き方のまちがいなし'); sys.exit(bool(b))
