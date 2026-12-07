import { LIVRES, livreParId } from '../data/livres';
import { DonneesLivre, TEXTES } from '../data/textes';
import { VERSION_PAR_DEFAUT } from '../data/versions';

/** Référence d'un verset ou d'une plage de versets dans un même chapitre. */
export interface Ref {
  livre: number;
  chapitre: number;
  verset: number;
  fin?: number;
}

const cache = new Map<string, DonneesLivre>();

export function chargerLivre(version: string, livre: number): DonneesLivre {
  const cle = `${version}:${livre}`;
  let d = cache.get(cle);
  if (!d) {
    const source = TEXTES[version] ?? TEXTES[VERSION_PAR_DEFAUT];
    d = source[livre]();
    cache.set(cle, d);
  }
  return d;
}

export function chapitre(version: string, livre: number, ch: number): string[] {
  return chargerLivre(version, livre)[ch - 1] ?? [];
}

export function texteRef(ref: Ref, version = VERSION_PAR_DEFAUT): string {
  const vs = chapitre(version, ref.livre, ref.chapitre);
  const fin = ref.fin ?? ref.verset;
  return vs.slice(ref.verset - 1, fin).join(' ');
}

export function cleRef(r: Ref): string {
  return `${r.livre}.${r.chapitre}.${r.verset}`;
}

export function refDepuisCle(cle: string): Ref {
  const [livre, chapitre, verset] = cle.split('.').map(Number);
  return { livre, chapitre, verset };
}

export function formaterRef(r: Ref, court = false): string {
  const l = livreParId(r.livre);
  const nom = court ? l.abrev : l.nom;
  if (l.chapitres === 1 && !court) return `${nom} ${r.verset}${r.fin && r.fin !== r.verset ? '-' + r.fin : ''}`;
  return `${nom} ${r.chapitre}:${r.verset}${r.fin && r.fin !== r.verset ? '-' + r.fin : ''}`;
}

/** Normalise une chaîne pour la recherche : minuscules, sans accents. */
export function normaliser(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[’']/g, "'");
}

/**
 * Lit une référence tapée par l'utilisateur : « Jean 3:16 », « jn 3 16 »,
 * « 1 Co 13:4-7 », « Psaume 23 ». Retourne null si rien ne correspond.
 */
export function analyserRef(saisie: string): Ref | null {
  const s = normaliser(saisie.trim()).replace(/\s+/g, ' ');
  const m = s.match(/^([1-3]?\s?[a-z][a-z .]*?)\s*(\d+)?(?:[\s:.,]+(\d+))?(?:\s*-\s*(\d+))?$/);
  if (!m) return null;
  const nom = m[1].replace(/\s+/g, '').replace(/\.$/, '');
  const livre =
    LIVRES.find((l) => normaliser(l.abrev).replace(/\s/g, '') === nom) ??
    LIVRES.find((l) => normaliser(l.nom).replace(/\s/g, '') === nom) ??
    LIVRES.find((l) => normaliser(l.nom).replace(/\s/g, '').startsWith(nom) && nom.length >= 2) ??
    (nom === 'psaume' ? LIVRES[18] : undefined);
  if (!livre) return null;
  let ch = m[2] ? Number(m[2]) : 1;
  let v = m[3] ? Number(m[3]) : 1;
  if (livre.chapitres === 1 && m[2] && !m[3]) {
    v = ch;
    ch = 1;
  }
  if (ch < 1 || ch > livre.chapitres) return null;
  const nb = chapitre(VERSION_PAR_DEFAUT, livre.id, ch).length;
  if (v < 1 || v > nb) return null;
  const fin = m[4] ? Math.min(Number(m[4]), nb) : undefined;
  return { livre: livre.id, chapitre: ch, verset: v, fin: fin && fin > v ? fin : undefined };
}

export interface Resultat {
  ref: Ref;
  texte: string;
}

/**
 * Recherche d'un mot ou d'une expression dans toute la Bible (ou un testament).
 * Le travail est découpé livre par livre pour laisser respirer l'interface.
 */
export async function rechercher(
  requete: string,
  version: string,
  options: { testament?: 'AT' | 'NT'; max?: number; onProgres?: (p: number) => void; annule?: () => boolean } = {},
): Promise<{ resultats: Resultat[]; total: number }> {
  const q = normaliser(requete.trim());
  const resultats: Resultat[] = [];
  let total = 0;
  if (q.length < 2) return { resultats, total };
  const max = options.max ?? 300;
  const livres = LIVRES.filter((l) => !options.testament || l.testament === options.testament);
  for (let i = 0; i < livres.length; i++) {
    if (options.annule?.()) break;
    const l = livres[i];
    const data = chargerLivre(version, l.id);
    data.forEach((vs, ci) =>
      vs.forEach((t, vi) => {
        if (normaliser(t).includes(q)) {
          total++;
          if (resultats.length < max) resultats.push({ ref: { livre: l.id, chapitre: ci + 1, verset: vi + 1 }, texte: t });
        }
      }),
    );
    options.onProgres?.((i + 1) / livres.length);
    if (i % 6 === 5) await new Promise((r) => setTimeout(r, 0));
  }
  return { resultats, total };
}

/** Petit hachage déterministe, pour choisir un contenu à partir d'une date ou d'une référence. */
export function hacher(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
