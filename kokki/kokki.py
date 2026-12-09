# せかいの こっき の データを読み、まちがいを探す。python3 -B kokki/kokki.py で数を出す
import re, os, collections
HERE = os.path.dirname(os.path.abspath(__file__))
KANA = r"[ぁ-ゖァ-ヶー・]+"
def load():
    k, s, x, bad = [], [], [], []
    for n, l in enumerate(open(os.path.join(HERE, "kuni.txt"), encoding="utf-8").read().split("\n"), 1):
        if not l.strip() or l[0] == "#": continue
        if l[:2] == "= ": s.append(l[2:].split()); continue
        if l[:2] == "x ": x.append(l[2:].split()); continue
        m = re.fullmatch(r"([A-Z]{2}) (" + KANA + r") ([AEFNSOX]) ([abc]) (!?[HTSBAPXMW]*|-|\.) (\d+) \|(.*)", l)
        if not m: bad.append(f"{n} 行の形がちがう: {l}"); continue
        c, nm, z, lv, tg, st, f = m.groups(); f = f.strip()
        if tg == "": bad.append(f"{n} もようが空: {c}")
        if int(st) and "H" not in tg: bad.append(f"{n} ほしの数があるのに H がない: {c}")
        if f and not re.fullmatch(r"[ぁ-ゖァ-ヶー・「」、。 0-9A-Z]+", f): bad.append(f"{n} はなしに 使えない字: {c} {f}")
        k.append([c, nm, z, lv, tg, int(st), f])
    cs = [a[0] for a in k]
    for c, v in collections.Counter(cs).items():
        if v > 1: bad.append(f"コードが 2 回: {c}")
    for c, v in collections.Counter(a[1] for a in k).items():
        if v > 1: bad.append(f"なまえが 2 回: {c}")
    if len(k) != 197: bad.append(f"国の数が 197 でない: {len(k)}")
    for g in s + x:
        for c in g:
            if c not in cs: bad.append(f"組に ない コード: {c}")
        if len(set(g)) != len(g) or len(g) < 2: bad.append(f"組の形: {g}")
    for g in s:
        for a, b in x:
            if a in g and b in g: bad.append(f"見分けられない 2 つが 同じ組: {g}")
    for t in "HTSBAPXMW":
        if len([a for a in k if t in a[4]]) < 2: bad.append(f"もよう {t} の答えが 2 つより 少ない")
    return dict(k=k, s=s, x=x), bad
if __name__ == "__main__":
    o, bad = load(); print("\n".join(bad) or "まちがい なし")
    k = o["k"]; print(len(k), "か国", dict(collections.Counter(a[2] for a in k)), "段階", dict(collections.Counter(a[3] for a in k)))
    print("はなし", sum(1 for a in k if a[6]), "そっくり", len(o["s"]), "組", sum(map(len, o["s"])), "問", "かぞえる", sum(1 for a in k if a[5]))
    print("ただの しま", sum(1 for a in k if a[4] == "-"), "もよう", {t: len([a for a in k if t in a[4]]) for t in "HTSBAPXMW"})
