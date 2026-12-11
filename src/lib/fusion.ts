/**
 * Fusion de deux copies des données (cet appareil et la sauvegarde Google Drive).
 *
 * Règles :
 *  - notes, méditations, surlignages, favoris : union ; pour un même élément,
 *    la version la plus récente gagne ; un élément supprimé après sa dernière
 *    modification reste supprimé (voir `supprimes`).
 *  - historique d'activité : union sans doublons, du plus récent au plus ancien.
 *  - statistiques par jour et chapitres lus : on garde la valeur la plus haute.
 *  - réglages et position de lecture : la copie modifiée le plus récemment gagne.
 *  - profil et état de la sauvegarde : ceux de cet appareil.
 */
import type { Donnees, Evenement, JourActivite } from '../store/AppProvider';

/** Partie des données envoyée dans le fichier de sauvegarde. */
export type DonneesSauvegardees = Omit<Donnees, 'sauvegarde'>;

export const VERSION_FORMAT = 1;

export interface FichierSauvegarde {
  format: number;
  app: 'appoia';
  envoyeLe: number;
  donnees: DonneesSauvegardees;
}

const MAX_ACTIVITE = 400;

function fusionnerParId<T extends { id: string }>(a: T[], b: T[], date: (x: T) => number, prefixe: string, sup: Record<string, number>): T[] {
  const m = new Map<string, T>();
  [...a, ...b].forEach((x) => {
    const deja = m.get(x.id);
    if (!deja || date(x) > date(deja)) m.set(x.id, x);
  });
  return [...m.values()].filter((x) => !(sup[`${prefixe}:${x.id}`] >= date(x))).sort((x, y) => date(y) - date(x));
}

function fusionnerCles<V>(a: Record<string, V>, b: Record<string, V>, date: (v: V) => number, prefixe: string, sup: Record<string, number>): Record<string, V> {
  const r: Record<string, V> = {};
  for (const src of [a, b]) {
    for (const [k, v] of Object.entries(src)) {
      if (!r[k] || date(v) > date(r[k])) r[k] = v;
    }
  }
  for (const k of Object.keys(r)) if (sup[`${prefixe}:${k}`] >= date(r[k])) delete r[k];
  return r;
}

function fusionnerMax(a: Record<string, number>, b: Record<string, number>): Record<string, number> {
  const r = { ...a };
  for (const [k, v] of Object.entries(b)) r[k] = Math.max(r[k] ?? 0, v);
  return r;
}

function fusionnerJours(a: Record<string, JourActivite>, b: Record<string, JourActivite>): Record<string, JourActivite> {
  const r = { ...a };
  for (const [k, j] of Object.entries(b)) {
    const x = r[k];
    r[k] = x
      ? { secondes: Math.max(x.secondes, j.secondes), chapitres: Math.max(x.chapitres, j.chapitres), meditations: Math.max(x.meditations, j.meditations) }
      : j;
  }
  return r;
}

const cleEvenement = (e: Evenement) => `${e.type}|${e.date}|${e.ref ? `${e.ref.livre}.${e.ref.chapitre}.${e.ref.verset}` : ''}`;

function fusionnerActivite(a: Evenement[], b: Evenement[]): Evenement[] {
  const m = new Map<string, Evenement>();
  [...a, ...b].forEach((e) => m.set(cleEvenement(e), e));
  return [...m.values()].sort((x, y) => y.date - x.date).slice(0, MAX_ACTIVITE);
}

export function fusionner(local: Donnees, distant: Partial<DonneesSauvegardees>): Donnees {
  const sup = fusionnerMax(local.supprimes ?? {}, distant.supprimes ?? {});
  const reglagesDistants = (distant.majReglages ?? 0) > (local.majReglages ?? 0);
  const positionDistante = (distant.majPosition ?? 0) > (local.majPosition ?? 0);
  return {
    ...local,
    reglages: reglagesDistants && distant.reglages ? { ...local.reglages, ...distant.reglages } : local.reglages,
    majReglages: Math.max(local.majReglages ?? 0, distant.majReglages ?? 0),
    position: positionDistante && distant.position ? distant.position : local.position,
    majPosition: Math.max(local.majPosition ?? 0, distant.majPosition ?? 0),
    notes: fusionnerParId(local.notes, distant.notes ?? [], (n) => n.maj, 'note', sup),
    meditations: fusionnerParId(local.meditations, distant.meditations ?? [], (m) => m.maj ?? m.date, 'med', sup),
    surlignages: fusionnerCles(local.surlignages, distant.surlignages ?? {}, (s) => s.date, 'surl', sup),
    favoris: fusionnerCles(local.favoris, distant.favoris ?? {}, (d) => d, 'fav', sup),
    activite: fusionnerActivite(local.activite, distant.activite ?? []),
    chapitresLus: fusionnerMax(local.chapitresLus, distant.chapitresLus ?? {}),
    jours: fusionnerJours(local.jours, distant.jours ?? {}),
    premiereOuverture: Math.min(local.premiereOuverture, distant.premiereOuverture ?? local.premiereOuverture),
    supprimes: sup,
  };
}

export function versFichier(d: Donnees): FichierSauvegarde {
  const { sauvegarde: _ignore, ...donnees } = d;
  return { format: VERSION_FORMAT, app: 'appoia', envoyeLe: Date.now(), donnees };
}
