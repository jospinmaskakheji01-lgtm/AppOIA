# Construit assets/bible/<id>/<livre>.json à partir des pages de la Bible Ostervald 1867
# transcrites et relues sur Wikisource (Livre:Ostervald - La Sainte Bible, 1867.djvu).
# Texte du domaine public ; transcription Wikisource sous licence CC BY-SA 4.0.
# Usage : python3 scripts/wikisource-ostervald.py <dossier des pages pNNNN.txt> assets/bible/<id>
import json, os, re, sys, unicodedata

src, out = sys.argv[1], sys.argv[2]
pages = sorted(f for f in os.listdir(src) if re.fullmatch(r'p\d{4}\.txt', f))
texte = []
for f in pages:
    t = open(os.path.join(src, f), encoding='utf-8').read()
    t = re.sub(r'<noinclude>.*?</noinclude>', '', t, flags=re.S)
    texte.append(t.strip())
t = '\n'.join(texte)

t = re.sub(r'<section[^>]*/>', '\n', t)
t = re.sub(r'<br\s*/?>|<nowiki\s*/>|<references\s*/>', '\n', t)
t = re.sub(r'\{\{tiret\|[^}]*\}\}', '', t)
t = re.sub(r'\{\{tiret2\|([^|}]*)\|([^}]*)\}\}', lambda m: m.group(1).rstrip('-') + m.group(2) if not m.group(1).endswith('-') else m.group(1) + m.group(2), t)
t = re.sub(r'\{\{corr\|[^|}]*\|([^}]*)\}\}', r'\1', t, flags=re.I)
t = unicodedata.normalize('NFC', t)
t = re.sub(r'\{\{centré\|.*?\}\}\s*\}?\}?', '\n', t, flags=re.I | re.S)
t = re.sub(r'\{\{(?:-|taille[^}]*)\}\}', '\n', t)
t = re.sub(r"'{2,}", '', t)

livres, chap = [], None
lignes = t.split('\n')
for ligne in lignes:
    ligne = ligne.strip()
    if not ligne:
        continue
    m = re.match(r'\{\{[cCpP](?:hapitre|saume) Ostervald\|(\d+)\|', ligne)
    if m:
        n = int(m.group(1))
        if n == 1:
            livres.append([])
        livres[-1].append([])
        chap = livres[-1][-1]
        continue
    if chap is None:
        continue
    m = re.match(r'(\d+)\s+(.*)$', ligne)
    if m and int(m.group(1)) == 1 and len(chap) > 1:
        # Livre d'un seul chapitre (Abdias, Philémon, 2-3 Jean, Jude) : pas de modèle de chapitre.
        livres.append([[m.group(2)]])
        chap = livres[-1][-1]
    elif m and int(m.group(1)) == len(chap) + 1:
        chap.append(m.group(2))
    elif chap:
        chap[-1] += ' ' + ligne
    else:
        chap.append(ligne)  # texte avant le verset 1 (titre de psaume…)

for i, l in enumerate(livres):
    print(i + 1, len(l), file=sys.stderr)
if len(livres) != 66:
    sys.exit(f'Attendu 66 livres, trouvé {len(livres)}')
# Fin de livre : souscriptions des épîtres (« Écrite de Rome… ») et titre du livre suivant, ajoutés par l'édition.
FIN = re.compile(r"\s+(?:Écrite (?:de |d['’]|à ).*|La (?:première |seconde )?épître (?:aux?|à) .*|(?:[A-ZÉÈÊËÀÂÔÎÏÙÛÇ'’,.-]+\s+){2,}[A-ZÉÈÊËÀÂÔÎÏÙÛÇ'’,.-]+)$")
for l in livres:
    l[-1][-1] = FIN.sub('', l[-1][-1])

os.makedirs(out, exist_ok=True)
for i, l in enumerate(livres):
    data = [[re.sub(r'\s+', ' ', v).replace('’', "'").strip() for v in c] for c in l]
    json.dump(data, open(os.path.join(out, f'{i+1}.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print(f'{len(livres)} livres, {sum(len(v) for l in livres for c in l for v in [c])} versets')
