"""国土地理院「地球地図日本」の都道府県界から、画面用の地図 map.json を作る。使い方: python3 -I mkmap.py <japan.topojson>

元データ: https://github.com/dataofjapan/land の japan.topojson（地球地図日本を変換したもの）
- 境界は県どうしで共有されている。共有したまま間引くので、すき間も重なりもできない
- 小さな島と、遠くの島（小笠原・奄美より南・先島など）は、形が分かる範囲で省く。沖縄は左上の枠に移す
- 隣り合う県も、共有している境界から求める。海だけで接するものは隣としない
"""
import json, math, os, sys
D = json.load(open(sys.argv[1])); sx, sy = D['transform']['scale']; tx, ty = D['transform']['translate']
arcs = []
for a in D['arcs']:
    x = y = 0; p = []
    for dx, dy in a: x += dx; y += dy; p.append((x * sx + tx, y * sy + ty))
    arcs.append(p)
K = math.cos(math.radians(36))
proj = lambda p: (p[0] * K * 100, -math.degrees(math.log(math.tan(math.pi / 4 + math.radians(p[1]) / 2))) * 100 * K)
def rings(g): return [r for poly in (g['arcs'] if g['type'] == 'MultiPolygon' else [g['arcs']]) for r in poly[:1]]
get = lambda i: arcs[i] if i >= 0 else arcs[~i][::-1]
def line(r):
    out = []
    for i in r: out += get(i)[1 if out else 0:]
    return out
area = lambda p: abs(sum(p[i][0] * p[i - 1][1] - p[i - 1][0] * p[i][1] for i in range(len(p)))) / 2
# ダグラス・ポイカー法で、弧ごとに間引く
def thin(p, e):
    if len(p) < 3: return p
    if p[0] == p[-1]:
        m = max(range(len(p)), key=lambda i: (p[i][0] - p[0][0]) ** 2 + (p[i][1] - p[0][1]) ** 2)
        return thin(p[:m + 1], e)[:-1] + thin(p[m:], e) if 0 < m < len(p) - 1 else p
    (x0, y0), (x1, y1) = p[0], p[-1]; L = math.hypot(x1 - x0, y1 - y0) or 1e-9
    d, m = max((abs((x1 - x0) * (y0 - y) - (x0 - x) * (y1 - y0)) / L, i) for i, (x, y) in enumerate(p[1:-1], 1))
    return thin(p[:m + 1], e)[:-1] + thin(p[m:], e) if d > e else [p[0], p[-1]]
G = {g['properties']['id']: g for g in D['objects']['japan']['geometries']}; assert sorted(G) == list(range(1, 48))
use = {}
for i, g in G.items():
    for r in rings(g):
        for a in r: use.setdefault(a if a >= 0 else ~a, set()).add(i)
near = {i: set() for i in G}
for a, s in use.items():
    if len(s) == 2: x, y = s; near[x].add(y); near[y].add(x)
P = [[proj(q) for q in a] for a in arcs]; E = 1.0; T = [thin(a, E) for a in P]
def sh(r, src):
    out = []
    for i in r: q = src[i] if i >= 0 else src[~i][::-1]; out += q[1 if out else 0:]
    return out
res = {}
for i, g in G.items():
    rs = [(area(sh(r, P)), r) for r in rings(g)]; big = max(a for a, _ in rs); keep = []
    for a, r in rs:
        c = line(r); lon = sum(q[0] for q in c) / len(c); lat = sum(q[1] for q in c) / len(c)
        if i == 13 and lat < 34.5: continue            # 伊豆諸島・小笠原
        if i == 46 and lat < 29.9: continue            # 奄美・トカラ
        if i == 47 and (lon < 127 or lon > 128.6 or lat > 27.2): continue  # 先島・大東
        if a < max(14, big * .004) and a != big: continue
        q = sh(r, T)
        if len(q) >= 4: keep.append(q)
    res[i] = keep
# 沖縄は左上へ
o = [p for r in res[47] for p in r]; h = [p for i in res if i != 47 for r in res[i] for p in r]
x0, y0 = min(p[0] for p in h), min(p[1] for p in h); ox, oy = min(p[0] for p in o), min(p[1] for p in o); S = 1.5
res[47] = [[((p[0] - ox) * S + x0 + 70, (p[1] - oy) * S + y0 + 330) for p in r] for r in res[47]]
f = lambda v: format(round(v, 1), 'g')
X = [p for i in res for r in res[i] for p in r]; mx, my = min(p[0] for p in X) - 10, min(p[1] for p in X) - 10
out = {}
for i in sorted(res):
    d = ''
    for r in res[i]:
        q = [(round(a - mx, 1), round(b - my, 1)) for a, b in r]; px, py = q[0]; d += f'M{f(px)} {f(py)}'
        for a, b in q[1:-1]: d += f'l{f(a - px)} {f(b - py)}'; px, py = a, b
        d += 'z'
    Q = [(a - mx, b - my) for r in res[i] for a, b in r]; bx = [min(q[0] for q in Q), min(q[1] for q in Q), max(q[0] for q in Q), max(q[1] for q in Q)]
    # 名札を置く場所: いちばん大きい島の中で、ふちから最も遠い点
    m = [(a - mx, b - my) for a, b in max(res[i], key=area)]; ins = lambda x, y: sum((m[k][1] > y) != (m[k - 1][1] > y) and x < (m[k - 1][0] - m[k][0]) * (y - m[k][1]) / (m[k - 1][1] - m[k][1]) + m[k][0] for k in range(len(m))) % 2
    def dist(x, y):
        b = 1e9
        for k in range(len(m)):
            (ax, ay), (cx, cy) = m[k - 1], m[k]; L = (cx - ax) ** 2 + (cy - ay) ** 2; t = max(0, min(1, ((x - ax) * (cx - ax) + (y - ay) * (cy - ay)) / L)) if L else 0; b = min(b, math.hypot(x - ax - t * (cx - ax), y - ay - t * (cy - ay)))
        return b
    u = [min(q[0] for q in m), min(q[1] for q in m), max(q[0] for q in m), max(q[1] for q in m)]; best = max(((dist(x, y), x, y) for x, y in ((u[0] + (u[2] - u[0]) * a / 30, u[1] + (u[3] - u[1]) * b / 30) for a in range(1, 30) for b in range(1, 30)) if ins(x, y)), default=(0, sum(u[::2]) / 2, sum(u[1::2]) / 2))
    out[i] = dict(d=d, b=[round(v) for v in bx], c=[round(best[1]), round(best[2])], n=sorted(near[i]))
W = max(v['b'][2] for v in out.values()) + 10; H = max(v['b'][3] for v in out.values()) + 10
json.dump(dict(w=W, h=H, p=out), open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'map.json'), 'w'), separators=(',', ':'))
print(W, H, sum(len(v['d']) for v in out.values()), '字'); print({i: v['n'] for i, v in out.items()})
