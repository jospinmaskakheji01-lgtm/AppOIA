/**
 * Versions de la Bible proposées dans l'app.
 *
 * Seules des traductions du domaine public, ou sous licence libre autorisant la
 * diffusion gratuite (Darby révisée, CC BY-NC-ND), sont embarquées. Les versions
 * modernes (Segond 21, NEG, Parole de Vie, Semeur…) sont protégées : elles
 * apparaissent dans le sélecteur comme « licence requise » et pourront être
 * ajoutées dès qu'un accord avec l'éditeur sera obtenu.
 */

export interface VersionBible {
  id: string;
  abrev: string;
  nom: string;
  annee: string;
  description: string;
  /** true si le texte est embarqué dans l'app. */
  disponible: boolean;
}

export const VERSIONS: VersionBible[] = [
  {
    id: 'lsg',
    abrev: 'LSG',
    nom: 'Louis Segond',
    annee: '1910',
    description: 'La traduction protestante de référence en français. Domaine public.',
    disponible: true,
  },
  {
    id: 'darby',
    abrev: 'DBY',
    nom: 'John Nelson Darby',
    annee: '1885',
    description: 'Traduction très littérale, proche des textes originaux. Domaine public.',
    disponible: true,
  },
  {
    id: 'martin',
    abrev: 'MAR',
    nom: 'David Martin',
    annee: '1744',
    description: 'Révision classique de la Bible de Genève. Domaine public.',
    disponible: true,
  },
  {
    id: 'crampon',
    abrev: 'CRA',
    nom: 'Augustin Crampon',
    annee: '1923',
    description: 'La grande traduction catholique, révisée en 1923. Domaine public. Livres deutérocanoniques non inclus.',
    disponible: true,
  },
  {
    id: 'pgr',
    abrev: 'PGR',
    nom: 'Perret-Gentil et Rilliet',
    annee: '1847-1858',
    description: 'Ancien Testament de Perret-Gentil, Nouveau Testament de Rilliet. Traduction genevoise. Domaine public.',
    disponible: true,
  },
  {
    id: 'ost',
    abrev: 'OST',
    nom: 'Ostervald',
    annee: '1867',
    description: 'Révision Ostervald de la Bible de Genève, édition de 1867. Domaine public ; transcription Wikisource (CC BY-SA 4.0).',
    disponible: true,
  },
  {
    id: 'dbr',
    abrev: 'DBR',
    nom: 'Darby révisée',
    annee: '2026',
    description: '© Bibles et Publications Chrétiennes (editeurbpc.com), licence CC BY-NC-ND. Texte reproduit sans modification, notes non incluses.',
    disponible: true,
  },
  {
    id: 's21',
    abrev: 'S21',
    nom: 'Segond 21',
    annee: '2007',
    description: 'Texte protégé (Société Biblique de Genève). Nécessite une licence.',
    disponible: false,
  },
  {
    id: 'pdv',
    abrev: 'PDV',
    nom: 'Parole de Vie',
    annee: '2000',
    description: 'Texte protégé (Alliance biblique). Nécessite une licence.',
    disponible: false,
  },
  {
    id: 'bds',
    abrev: 'BDS',
    nom: 'Bible du Semeur',
    annee: '2015',
    description: 'Texte protégé (Biblica). Nécessite une licence.',
    disponible: false,
  },
];

export const VERSION_PAR_DEFAUT = 'lsg';

export const versionParId = (id: string): VersionBible =>
  VERSIONS.find((v) => v.id === id) ?? VERSIONS[0];

export const VERSIONS_DISPONIBLES = VERSIONS.filter((v) => v.disponible);
