/**
 * Construit les fichiers de texte biblique embarqués dans l'app.
 *
 * Usage :
 *   node scripts/construire-bible.mjs <id> <fichier-source>
 *
 * Sources acceptées :
 *  - JSON au format scrollmapper/bible_databases (books[].chapters[].verses[])
 *    https://github.com/scrollmapper/bible_databases (formats/json/<Module>.json)
 *  - module TypeScript de l'ancienne app (lignes `{ livre: `…`, chapitre: n, verset: n, texte: `…` }`)
 *
 * Sortie : assets/bible/<id>/<numéro du livre>.json, un tableau de chapitres,
 * chaque chapitre étant un tableau de versets (chaînes). Le livre 1 est la Genèse.
 *
 * Les Bibles catholiques (73 livres, ex. Crampon) sont ramenées aux 66 livres de l'app :
 * les livres deutérocanoniques et les ajouts grecs d'Esther (10:4-16:24) et de Daniel
 * (3:24-90, ch. 13-14) sont retirés, pour garder la même numérotation que les autres versions.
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

const DEUTEROCANONIQUES = new Set(['Tobit', 'Judith', 'I Maccabees', 'II Maccabees', 'Wisdom', 'Sirach', 'Baruch']);

const brut = fs.readFileSync(source, 'utf8');
/** @type {string[][][]} livres → chapitres → versets */
let livres = [];

if (source.endsWith('.json')) {
  const j = JSON.parse(brut);
  const catholique = j.books.length === 73;
  const vus = j.books.filter((b) => !(catholique && DEUTEROCANONIQUES.has(b.name)));
  livres = vus.map((b) => {
    let chapitres = b.chapters.map((c) => c.verses.map((v) => v.text));
    if (catholique && b.name === 'Esther') {
      // Texte hébreu seulement : chapitres 1 à 10:3.
      chapitres = chapitres.slice(0, 10);
      chapitres[9] = chapitres[9].slice(0, 3);
    }
    if (catholique && b.name === 'Daniel') {
      // Sans le cantique des trois jeunes gens (3:24-90) ni Suzanne et Bel (ch. 13-14).
      chapitres = chapitres.slice(0, 12);
      chapitres[2] = [...chapitres[2].slice(0, 23), ...chapitres[2].slice(90)];
    }
    return chapitres;
  });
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

/** Retire les notes d'édition, intertitres et marques de mise en page laissés dans certaines sources. */
const CORRECTIONS = {
  crampon: [
    [/\s*\*\*\*.*?\*\*\*/g, ''], // renvois vers les fragments grecs d'Esther
    [/\s*\(\*.*?\*\)/g, ''], // « (* La Vulgate ajoute… *) »
    [/\s*Ici finit le texte hébreu.*$/, ''],
    [/\s*Ce qui suit, je ne l'ai pas trouvé dans les livres hébreux\./, ''],
    [/\s*" Jusqu'ici nous avons lu Daniel.*$/, ''],
    [/\s*\(\d+ Vulgate\)/g, ''],
    [/\s*\[\d+\]/g, ''], // numéros de versets fusionnés (Luc 1:73-75)
    [/\s\d+b\s/g, ' '],
    [/[{}]/g, ''],
    // Intertitres collés à la fin d'un verset
    [/\s*III– DERNIERS ÉVÉNEMENTS DU SÉJOUR AU SINAÏ$/, ''],
    [/\s*DEUXIÈME PARTIE\. LE SCHISME\..*$/, ''],
    [/\s*PAROLES DES SAGES — 1-INTRODUCTION —$/, ''],
    [/\s*AUTRES PAROLES DES SAGES\.$/, ''],
    [/\s*PROVERBES DE SALOMON RECUEILLIS PAR LES GENS D'ÉZÉCHIAS\.$/, ''],
    [/\s*PAROLES DU ROI LAMUEL\.$/, ''],
    [/\s*LA FEMME FORTE\.$/, ''],
    [/\s*—$/, ''],
  ],
  pgr: [
    [/­/g, ''], // césures invisibles
    [/\s*\\csp\{/g, ''],
    [/\s*\\\s*/g, ' '],
    [/\{\[\}/g, '['],
    [/\{\]\}/g, ']'],
    [/\}$/g, ''],
    [/(De David\. En souvenir\. )>/, '$1'],
    [/^1(?=Manassé)/, ''],
    [/c\{ ?oe\}ur/g, 'cœur'],
    [/>$/, ''],
    [/^0ù/, 'Où'],
  ],
};

const corrections = CORRECTIONS[id] ?? [];
const nettoyer = (t) => {
  let s = t;
  for (const [re, par] of corrections) s = s.replace(re, par);
  return s.replace(/\s+/g, ' ').replace(/’/g, "'").trim();
};
const dossier = path.join('assets', 'bible', id);
fs.mkdirSync(dossier, { recursive: true });
livres.forEach((chapitres, i) => {
  const data = chapitres.map((vs) => vs.map(nettoyer));
  fs.writeFileSync(path.join(dossier, `${i + 1}.json`), JSON.stringify(data));
});
console.log(`${id} : ${livres.length} livres écrits dans ${dossier}`);
