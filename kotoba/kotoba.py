"""words.txt と nazo.txt と saka.txt を読み、書き方のまちがいを調べる。build.py から使う。単独でも python3 kotoba.py で調べられる"""
import os, re, sys
H = os.path.dirname(os.path.abspath(__file__)); rd = lambda f: open(os.path.join(H, f), encoding='utf-8').read().split('\n')
hira = lambda s: ''.join(chr(ord(c) - 0x60) if 'ァ' <= c <= 'ヶ' else c for c in s)
def saka(k): return [l[2:] for l in rd('saka.txt') if l.startswith(k + ' ')]
REV, PAL, SEN = saka('r'), saka('p'), saka('s')
def load():
    bad, W, seen = [], [], {}
    for l in rd('words.txt'):
        if not l or l[0] == '#': continue
        k, r = l.split(': ')
        for x in r.split(' '):
            w, e = x.split('='); h = hira(w)
            if h in seen: bad.append(f'同じ読み {w} {seen[h]}')
            if any(e == y[1] for y in W): bad.append(f'同じ絵 {w} {e}')
            if re.search(r'[^ぁ-ゖァ-ヶー]', w): bad.append(f'かな以外 {w}')
            seen[h] = w; W.append([w, e, k])
    N, qs = [], set()
    for l in rd('nazo.txt'):
        if not l or l[0] == '#': continue
        f = l.split('|')
        if len(f) != 6 or f[0] not in 'eh' or f[1] in qs or len(set(f[2:5])) != 3: bad.append('なぞなぞ ' + l[:30]); continue
        # 「○○」が かくれて いる の答えに、本当に入っているか。ほかの選択肢には入っていないか
        m = re.match(r'「(.+?)」が かくれて', f[1])
        if m and (m.group(1) not in hira(f[2]) or any(m.group(1) in hira(x) for x in f[3:5])): bad.append('かくれていない ' + f[1])
        qs.add(f[1]); N.append(f)
    R = [x.split(':') for x in REV]
    bad += [f'さかさでない {a}' for a, _, b, _ in R if a[::-1] != b] + [f'回文でない {p}' for p in PAL if hira(p) != hira(p)[::-1]] + [f'回文でない {s}' for s in SEN if s.split(':')[0] != s.split(':')[0][::-1]]
    pal = {hira(p) for p in PAL}; np = [w for w, _, _ in W if hira(w) == hira(w)[::-1] and hira(w) not in pal]
    if np: bad.append(f'一覧にない回文 {np}')
    return dict(w=W, n=N, r=R, p=PAL, s=[s.split(':') for s in SEN]), bad
if __name__ == '__main__':
    d, b = load(); print(len(d['w']), '語', len(d['n']), '問', {k: sum(x[0] == k for x in d['n']) for k in 'eh'}, 'さかさ', len(d['r']), '回文', len(d['p']), len(d['s'])); print('\n'.join(b) or 'まちがいなし')
    nx = {}; big = str.maketrans('ゃゅょっぁぃぅぇぉ', 'やゆよつあいうえお'); ws = [hira(w) for w, _, _ in d['w']]
    for w in ws: nx.setdefault(w[0], []).append(w)
    end = [w[-1].translate(big) for w in ws]; print('しりとりで つづくことば', sum(e in nx for e in end), '行き止まり', sorted({e for e in end if e not in nx})); sys.exit(bool(b))
