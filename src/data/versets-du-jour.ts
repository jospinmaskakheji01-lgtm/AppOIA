/**
 * Sélection tournante des versets du jour. Le texte est lu dans la version
 * choisie par l'utilisateur ; ici on ne garde que la référence et un thème.
 * Le verset est choisi à partir de la date, donc identique pour tous ce jour-là.
 */
import { hacher, Ref } from '../lib/bible';

export interface VersetDuJour {
  ref: Ref;
  theme: string;
}

const v = (livre: number, chapitre: number, verset: number, theme: string, fin?: number): VersetDuJour => ({
  ref: { livre, chapitre, verset, fin },
  theme,
});

export const VERSETS_DU_JOUR: VersetDuJour[] = [
  v(25, 3, 22, 'Fidélité', 23),
  v(19, 23, 1, 'Confiance'),
  v(23, 41, 10, 'Courage'),
  v(40, 11, 28, 'Repos'),
  v(20, 3, 5, 'Direction', 6),
  v(50, 4, 6, 'Paix', 7),
  v(43, 3, 16, 'Amour'),
  v(45, 8, 28, 'Espérance'),
  v(19, 46, 1, 'Refuge'),
  v(24, 29, 11, 'Avenir'),
  v(6, 1, 9, 'Courage'),
  v(50, 4, 13, 'Force'),
  v(19, 119, 105, 'Parole'),
  v(40, 6, 33, 'Priorités'),
  v(45, 12, 2, 'Transformation'),
  v(48, 5, 22, 'Fruit de l’Esprit', 23),
  v(46, 13, 4, 'Amour', 7),
  v(58, 11, 1, 'Foi'),
  v(59, 1, 5, 'Sagesse'),
  v(62, 1, 9, 'Pardon'),
  v(19, 37, 5, 'Confiance'),
  v(23, 40, 31, 'Force'),
  v(43, 14, 27, 'Paix'),
  v(40, 5, 14, 'Témoignage', 16),
  v(19, 139, 23, 'Sincérité', 24),
  v(33, 6, 8, 'Justice'),
  v(60, 5, 7, 'Soucis'),
  v(51, 3, 23, 'Travail'),
  v(19, 121, 1, 'Secours', 2),
  v(43, 15, 5, 'Demeurer'),
  v(47, 12, 9, 'Grâce'),
  v(49, 2, 8, 'Grâce', 9),
  v(19, 34, 8, 'Bonté'),
  v(20, 16, 3, 'Projets'),
  v(36, 3, 17, 'Joie'),
  v(40, 28, 20, 'Présence'),
  v(58, 4, 16, 'Prière'),
  v(52, 5, 16, 'Prière', 18),
  v(19, 51, 10, 'Renouveau'),
  v(43, 8, 12, 'Lumière'),
  v(45, 15, 13, 'Espérance'),
  v(55, 1, 7, 'Courage'),
  v(19, 27, 1, 'Confiance'),
  v(42, 6, 31, 'Relations'),
  v(43, 13, 34, 'Amour', 35),
  v(5, 31, 8, 'Présence'),
  v(19, 91, 1, 'Refuge', 2),
  v(23, 26, 3, 'Paix'),
  v(40, 7, 7, 'Prière'),
  v(51, 3, 12, 'Caractère', 14),
  v(59, 1, 22, 'Obéissance'),
  v(50, 1, 6, 'Persévérance'),
  v(19, 103, 2, 'Reconnaissance', 3),
  v(21, 3, 1, 'Temps'),
  v(43, 10, 10, 'Vie'),
  v(66, 21, 4, 'Espérance'),
  v(45, 5, 8, 'Amour'),
  v(19, 16, 11, 'Joie'),
  v(20, 4, 23, 'Cœur'),
  v(23, 43, 2, 'Épreuves'),
];

export function jourDeLAnnee(d = new Date()): number {
  const debut = new Date(d.getFullYear(), 0, 0);
  return Math.floor((d.getTime() - debut.getTime()) / 86400000);
}

export function versetDuJour(d = new Date()): VersetDuJour {
  const cle = `${d.getFullYear()}-${jourDeLAnnee(d)}`;
  return VERSETS_DU_JOUR[hacher(cle) % VERSETS_DU_JOUR.length];
}
