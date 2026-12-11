/**
 * Construit les fichiers de texte biblique embarqués dans l'app.
 *
 * Usage :
 *   node scripts/construire-bible.mjs <id> <fichier-source>
 *
 * Sources acceptées :
 *  - JSON au format scrollmapper/bible_databases (books[].chapters[].verses[])
 *  - module TypeScript de l'ancienne app (lignes `{ livre: `…`, chapitre: n, verset: n, texte: `…` }`)
 *
 * Sortie : assets/bible/<id>/<numéro du livre>.json, un tableau de chapitres,
 * chaque chapitre étant un tableau de versets (chaînes). Le livre 1 est la Genèse.
 *
 * N'importer que des traductions du domaine public.
 */
import fs from 'node:fs';
import path from 'node:path';

const [id, source] = process.argv.slice(2);
if (!id || !source) {
  console.error('Usage : node scripts/construire-bible.mjs <id> <fichier-source>');
  process.exit(1);
}

const brut = fs.readFileSync(source, 'utf8');
/** @type {string[][][]} livres → chapitres → versets */
let livres = [];

if (source.endsWith('.json')) {
  const j = JSON.parse(brut);
  livres = j.books.map((b) => b.chapters.map((c) => c.verses.map((v) => v.text)));
} else {
  const re = /\{ livre: `([^`]*)`, chapitre: (\d+), verset: (\d+), texte: `([^`]*)` \}/g;
  let m;
  let courant = null;
  while ((m = re.exec(brut))) {
    const [, livre, ch, , texte] = m;
    if (livre !== courant) {
      livres.push([]);
      courant = livre;
    }
    const l = livres[livres.length - 1];
    const c = Number(ch) - 1;
    (l[c] ??= []).push(texte);
  }
}

if (livres.length !== 66) {
  console.error(`Attendu 66 livres, trouvé ${livres.length}`);
  process.exit(1);
}

const nettoyer = (t) => t.replace(/\s+/g, ' ').replace(/’/g, "'").trim();
const dossier = path.join('assets', 'bible', id);
fs.mkdirSync(dossier, { recursive: true });
livres.forEach((chapitres, i) => {
  const data = chapitres.map((vs) => vs.map(nettoyer));
  fs.writeFileSync(path.join(dossier, `${i + 1}.json`), JSON.stringify(data));
});
console.log(`${id} : ${livres.length} livres écrits dans ${dossier}`);
