# Convertit un fichier OSIS (ex. Darby révisée de editeurbpc.com) en assets/bible/<id>/<livre>.json.
# Les notes de bas de page sont retirées ; le texte biblique est gardé tel quel.
# Usage : python3 scripts/osis-vers-json.py <fichier.xml> assets/bible/<id>
import re, json, sys, os
src, out = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()
s = re.sub(r'<note\b.*?</note>', '', s, flags=re.S)
books = re.findall(r'<div type="book" osisID="([^"]+)".*?</div>', s, flags=re.S)
order = re.findall(r'<div type="book" osisID="([^"]+)"', s)
res = {b: {} for b in order}
for m in re.finditer(r'<verse sID="([^"]+)"[^>]*/>(.*?)<verse eID="\1"/>', s, flags=re.S):
    b, c, v = m.group(1).split('.')
    t = re.sub(r'<[^>]+>', ' ', m.group(2))
    t = re.sub(r'\s+', ' ', t).strip()
    res[b].setdefault(int(c), {})[int(v)] = t
os.makedirs(out, exist_ok=True)
for i, b in enumerate(order):
    chs = res[b]
    data = []
    for c in range(1, max(chs) + 1):
        vs = chs.get(c, {})
        data.append([vs.get(v, '') for v in range(1, max(vs) + 1)] if vs else [])
    json.dump(data, open(os.path.join(out, f'{i+1}.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(order), sum(len(v) for b in res.values() for c in b.values() for v in [c]))
