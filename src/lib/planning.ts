/**
 * Programme quotidien : moments de méditation et de lecture choisis par
 * l'utilisateur, et calcul des rappels à programmer. Aucun import natif ici,
 * pour pouvoir tester ce fichier hors du téléphone.
 */

/** Jours de la semaine au format de Date.getDay() : 0 = dimanche … 6 = samedi. */
export type Jour = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface Creneau {
  actif: boolean;
  heure: number;
  minute: number;
  jours: Jour[];
}

export interface Planning {
  meditation: Creneau;
  lecture: Creneau & { chapitres: number };
  /** Deuxième rappel deux heures plus tard si ce n'est pas encore fait. */
  relance: boolean;
}

export const TOUS_LES_JOURS: Jour[] = [0, 1, 2, 3, 4, 5, 6];
export const SEMAINE: Jour[] = [1, 2, 3, 4, 5];
export const WEEK_END: Jour[] = [0, 6];
/** Ordre d'affichage : lundi d'abord. */
export const ORDRE_JOURS: Jour[] = [1, 2, 3, 4, 5, 6, 0];
export const NOMS_JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
export const INITIALES_JOURS = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];

export const PLANNING_INITIAL: Planning = {
  meditation: { actif: false, heure: 6, minute: 30, jours: TOUS_LES_JOURS },
  lecture: { actif: false, heure: 20, minute: 0, jours: TOUS_LES_JOURS, chapitres: 1 },
  relance: true,
};

export type TypeRappel = 'meditation' | 'lecture';

export interface Faits {
  /** Clé du jour (AAAA-MM-JJ) auquel se rapportent les deux valeurs. */
  jour: string;
  meditation: boolean;
  lecture: boolean;
}

export interface RappelPrevu {
  type: TypeRappel;
  date: Date;
  relance: boolean;
  titre: string;
  corps: string;
  url: string;
}

const deux = (n: number) => String(n).padStart(2, '0');
export const heureTexte = (c: { heure: number; minute: number }) => `${deux(c.heure)}:${deux(c.minute)}`;
const cleJour = (d: Date) => `${d.getFullYear()}-${deux(d.getMonth() + 1)}-${deux(d.getDate())}`;

/** « Tous les jours », « Du lundi au vendredi », « Le week-end » ou « lun., mer., ven. ». */
export function joursTexte(jours: Jour[]): string {
  const s = [...new Set(jours)].sort();
  const egal = (a: Jour[]) => a.length === s.length && a.every((x) => s.includes(x));
  if (s.length === 0) return 'Aucun jour choisi';
  if (egal(TOUS_LES_JOURS)) return 'Tous les jours';
  if (egal(SEMAINE)) return 'Du lundi au vendredi';
  if (egal(WEEK_END)) return 'Le week-end';
  return ORDRE_JOURS.filter((j) => s.includes(j))
    .map((j) => NOMS_JOURS[j].slice(0, 3) + '.')
    .join(', ');
}

export const auMoinsUnRappel = (p: Planning) => (p.meditation.actif && p.meditation.jours.length > 0) || (p.lecture.actif && p.lecture.jours.length > 0);

/** Complète un programme lu dans le stockage (versions anciennes, champs manquants). */
export function normaliserPlanning(p?: Partial<Planning> | null, ancienRappel?: { actif: boolean; heure: number; minute: number }): Planning {
  const base: Planning = p
    ? {
        meditation: { ...PLANNING_INITIAL.meditation, ...p.meditation },
        lecture: { ...PLANNING_INITIAL.lecture, ...p.lecture },
        relance: p.relance ?? PLANNING_INITIAL.relance,
      }
    : PLANNING_INITIAL;
  // Avant la 2.0.9 il n'y avait qu'un seul rappel quotidien « lire et méditer » : on le garde comme rappel de méditation.
  if (!p && ancienRappel?.actif) {
    return { ...base, meditation: { actif: true, heure: ancienRappel.heure, minute: ancienRappel.minute ?? 0, jours: TOUS_LES_JOURS } };
  }
  return base;
}

const MESSAGES_MEDITATION = [
  'Ton moment avec Dieu t’attend : observe, interprète, applique.',
  'Prends quelques minutes pour méditer la Parole aujourd’hui.',
  'Un verset, une question, une prière : c’est l’heure de ta méditation.',
  'Arrête-toi un instant. Qu’est-ce que Dieu veut te dire aujourd’hui ?',
  '« Heureux l’homme qui trouve son plaisir dans la loi de l’Éternel et qui la médite jour et nuit. » (Psaume 1.2)',
  'Ta méditation du jour est prête. Observation, Interprétation, Application.',
  '« Ta parole est une lampe à mes pieds. » (Psaume 119.105) Viens méditer.',
];

const MESSAGES_RELANCE_MEDITATION = [
  'Tu n’as pas encore médité aujourd’hui. Il est encore temps, même cinq minutes.',
  'Petit rappel : ta méditation du jour t’attend toujours.',
];

function texteLecture(chapitres: number, passage: string | undefined, relance: boolean): string {
  const objectif = chapitres > 1 ? `${chapitres} chapitres` : '1 chapitre';
  if (relance) return `Ta lecture du jour n’est pas encore faite (${objectif}).${passage ? ` Reprends à ${passage}.` : ''}`;
  return `Au programme aujourd’hui : ${objectif}.${passage ? ` Reprends à ${passage}.` : ''}`;
}

/**
 * Rappels à programmer à partir de maintenant, jour par jour (une date précise
 * par rappel), pour pouvoir sauter ceux d'aujourd'hui quand c'est déjà fait.
 */
export function rappelsAProgrammer(
  p: Planning,
  faits: Faits,
  options: { maintenant?: Date; jours?: number; max?: number; passage?: string } = {},
): RappelPrevu[] {
  const maintenant = options.maintenant ?? new Date();
  const nbJours = options.jours ?? 28;
  const max = options.max ?? 150;
  const liste: RappelPrevu[] = [];

  for (let i = 0; i < nbJours; i++) {
    const jour = new Date(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate() + i);
    const cle = cleJour(jour);
    const jourSemaine = jour.getDay() as Jour;
    const indice = Math.floor(jour.getTime() / 86400000);

    (['meditation', 'lecture'] as TypeRappel[]).forEach((type) => {
      const c = p[type];
      if (!c.actif || !c.jours.includes(jourSemaine)) return;
      if (cle === faits.jour && faits[type]) return; // déjà fait aujourd'hui
      const heures: { date: Date; relance: boolean }[] = [{ date: new Date(jour.getFullYear(), jour.getMonth(), jour.getDate(), c.heure, c.minute), relance: false }];
      const minutesRelance = c.heure * 60 + c.minute + 120;
      if (p.relance && minutesRelance <= 22 * 60 + 30) {
        heures.push({ date: new Date(jour.getFullYear(), jour.getMonth(), jour.getDate(), 0, minutesRelance), relance: true });
      }
      heures.forEach(({ date, relance }) => {
        if (date.getTime() <= maintenant.getTime() + 5000) return;
        if (type === 'meditation') {
          const messages = relance ? MESSAGES_RELANCE_MEDITATION : MESSAGES_MEDITATION;
          liste.push({
            type,
            date,
            relance,
            titre: relance ? 'Ta méditation du jour' : 'C’est l’heure de méditer',
            corps: messages[indice % messages.length],
            url: '/mediter',
          });
        } else {
          liste.push({
            type,
            date,
            relance,
            titre: relance ? 'Ta lecture biblique du jour' : 'C’est l’heure de lire la Bible',
            corps: texteLecture(p.lecture.chapitres, options.passage, relance),
            url: '/bible',
          });
        }
      });
    });
  }
  return liste.sort((a, b) => a.date.getTime() - b.date.getTime()).slice(0, max);
}

/** Prochain rappel prévu pour un créneau, pour l'afficher (« demain à 06:30 »). */
export function prochainTexte(c: Creneau, fait: boolean, maintenant = new Date()): string | null {
  if (!c.actif || c.jours.length === 0) return null;
  for (let i = 0; i < 8; i++) {
    const jour = new Date(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate() + i, c.heure, c.minute);
    if (!c.jours.includes(jour.getDay() as Jour)) continue;
    if (i === 0 && (fait || jour <= maintenant)) continue;
    const quand = i === 0 ? 'aujourd’hui' : i === 1 ? 'demain' : NOMS_JOURS[jour.getDay()];
    return `Prochain rappel ${quand} à ${heureTexte(c)}`;
  }
  return null;
}
