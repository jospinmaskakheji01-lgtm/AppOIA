/** Les 66 livres de la Bible (canon protestant), dans l'ordre. Le nombre de chapitres suit la Segond 1910. */

export type Genre = 'loi' | 'histoire' | 'poesie' | 'prophetes' | 'evangiles' | 'epitres' | 'apocalypse';

export interface Livre {
  id: number;
  nom: string;
  abrev: string;
  testament: 'AT' | 'NT';
  genre: Genre;
  chapitres: number;
}

export const LIVRES: Livre[] = [
  { id: 1, nom: "Genèse", abrev: "Gn", testament: 'AT', genre: 'loi', chapitres: 50 },
  { id: 2, nom: "Exode", abrev: "Ex", testament: 'AT', genre: 'loi', chapitres: 40 },
  { id: 3, nom: "Lévitique", abrev: "Lv", testament: 'AT', genre: 'loi', chapitres: 27 },
  { id: 4, nom: "Nombres", abrev: "Nb", testament: 'AT', genre: 'loi', chapitres: 36 },
  { id: 5, nom: "Deutéronome", abrev: "Dt", testament: 'AT', genre: 'loi', chapitres: 34 },
  { id: 6, nom: "Josué", abrev: "Jos", testament: 'AT', genre: 'histoire', chapitres: 24 },
  { id: 7, nom: "Juges", abrev: "Jg", testament: 'AT', genre: 'histoire', chapitres: 21 },
  { id: 8, nom: "Ruth", abrev: "Rt", testament: 'AT', genre: 'histoire', chapitres: 4 },
  { id: 9, nom: "1 Samuel", abrev: "1S", testament: 'AT', genre: 'histoire', chapitres: 31 },
  { id: 10, nom: "2 Samuel", abrev: "2S", testament: 'AT', genre: 'histoire', chapitres: 24 },
  { id: 11, nom: "1 Rois", abrev: "1R", testament: 'AT', genre: 'histoire', chapitres: 22 },
  { id: 12, nom: "2 Rois", abrev: "2R", testament: 'AT', genre: 'histoire', chapitres: 25 },
  { id: 13, nom: "1 Chroniques", abrev: "1Ch", testament: 'AT', genre: 'histoire', chapitres: 29 },
  { id: 14, nom: "2 Chroniques", abrev: "2Ch", testament: 'AT', genre: 'histoire', chapitres: 36 },
  { id: 15, nom: "Esdras", abrev: "Esd", testament: 'AT', genre: 'histoire', chapitres: 10 },
  { id: 16, nom: "Néhémie", abrev: "Né", testament: 'AT', genre: 'histoire', chapitres: 13 },
  { id: 17, nom: "Esther", abrev: "Est", testament: 'AT', genre: 'histoire', chapitres: 10 },
  { id: 18, nom: "Job", abrev: "Jb", testament: 'AT', genre: 'poesie', chapitres: 42 },
  { id: 19, nom: "Psaumes", abrev: "Ps", testament: 'AT', genre: 'poesie', chapitres: 150 },
  { id: 20, nom: "Proverbes", abrev: "Pr", testament: 'AT', genre: 'poesie', chapitres: 31 },
  { id: 21, nom: "Ecclésiaste", abrev: "Ec", testament: 'AT', genre: 'poesie', chapitres: 12 },
  { id: 22, nom: "Cantique des cantiques", abrev: "Ct", testament: 'AT', genre: 'poesie', chapitres: 8 },
  { id: 23, nom: "Ésaïe", abrev: "És", testament: 'AT', genre: 'prophetes', chapitres: 66 },
  { id: 24, nom: "Jérémie", abrev: "Jr", testament: 'AT', genre: 'prophetes', chapitres: 52 },
  { id: 25, nom: "Lamentations", abrev: "Lm", testament: 'AT', genre: 'prophetes', chapitres: 5 },
  { id: 26, nom: "Ézéchiel", abrev: "Éz", testament: 'AT', genre: 'prophetes', chapitres: 48 },
  { id: 27, nom: "Daniel", abrev: "Dn", testament: 'AT', genre: 'prophetes', chapitres: 12 },
  { id: 28, nom: "Osée", abrev: "Os", testament: 'AT', genre: 'prophetes', chapitres: 14 },
  { id: 29, nom: "Joël", abrev: "Jl", testament: 'AT', genre: 'prophetes', chapitres: 3 },
  { id: 30, nom: "Amos", abrev: "Am", testament: 'AT', genre: 'prophetes', chapitres: 9 },
  { id: 31, nom: "Abdias", abrev: "Ab", testament: 'AT', genre: 'prophetes', chapitres: 1 },
  { id: 32, nom: "Jonas", abrev: "Jon", testament: 'AT', genre: 'prophetes', chapitres: 4 },
  { id: 33, nom: "Michée", abrev: "Mi", testament: 'AT', genre: 'prophetes', chapitres: 7 },
  { id: 34, nom: "Nahum", abrev: "Na", testament: 'AT', genre: 'prophetes', chapitres: 3 },
  { id: 35, nom: "Habacuc", abrev: "Ha", testament: 'AT', genre: 'prophetes', chapitres: 3 },
  { id: 36, nom: "Sophonie", abrev: "So", testament: 'AT', genre: 'prophetes', chapitres: 3 },
  { id: 37, nom: "Aggée", abrev: "Ag", testament: 'AT', genre: 'prophetes', chapitres: 2 },
  { id: 38, nom: "Zacharie", abrev: "Za", testament: 'AT', genre: 'prophetes', chapitres: 14 },
  { id: 39, nom: "Malachie", abrev: "Ml", testament: 'AT', genre: 'prophetes', chapitres: 4 },
  { id: 40, nom: "Matthieu", abrev: "Mt", testament: 'NT', genre: 'evangiles', chapitres: 28 },
  { id: 41, nom: "Marc", abrev: "Mc", testament: 'NT', genre: 'evangiles', chapitres: 16 },
  { id: 42, nom: "Luc", abrev: "Lc", testament: 'NT', genre: 'evangiles', chapitres: 24 },
  { id: 43, nom: "Jean", abrev: "Jn", testament: 'NT', genre: 'evangiles', chapitres: 21 },
  { id: 44, nom: "Actes", abrev: "Ac", testament: 'NT', genre: 'histoire', chapitres: 28 },
  { id: 45, nom: "Romains", abrev: "Rm", testament: 'NT', genre: 'epitres', chapitres: 16 },
  { id: 46, nom: "1 Corinthiens", abrev: "1Co", testament: 'NT', genre: 'epitres', chapitres: 16 },
  { id: 47, nom: "2 Corinthiens", abrev: "2Co", testament: 'NT', genre: 'epitres', chapitres: 13 },
  { id: 48, nom: "Galates", abrev: "Ga", testament: 'NT', genre: 'epitres', chapitres: 6 },
  { id: 49, nom: "Éphésiens", abrev: "Ép", testament: 'NT', genre: 'epitres', chapitres: 6 },
  { id: 50, nom: "Philippiens", abrev: "Ph", testament: 'NT', genre: 'epitres', chapitres: 4 },
  { id: 51, nom: "Colossiens", abrev: "Col", testament: 'NT', genre: 'epitres', chapitres: 4 },
  { id: 52, nom: "1 Thessaloniciens", abrev: "1Th", testament: 'NT', genre: 'epitres', chapitres: 5 },
  { id: 53, nom: "2 Thessaloniciens", abrev: "2Th", testament: 'NT', genre: 'epitres', chapitres: 3 },
  { id: 54, nom: "1 Timothée", abrev: "1Tm", testament: 'NT', genre: 'epitres', chapitres: 6 },
  { id: 55, nom: "2 Timothée", abrev: "2Tm", testament: 'NT', genre: 'epitres', chapitres: 4 },
  { id: 56, nom: "Tite", abrev: "Tt", testament: 'NT', genre: 'epitres', chapitres: 3 },
  { id: 57, nom: "Philémon", abrev: "Phm", testament: 'NT', genre: 'epitres', chapitres: 1 },
  { id: 58, nom: "Hébreux", abrev: "Hé", testament: 'NT', genre: 'epitres', chapitres: 13 },
  { id: 59, nom: "Jacques", abrev: "Jc", testament: 'NT', genre: 'epitres', chapitres: 5 },
  { id: 60, nom: "1 Pierre", abrev: "1P", testament: 'NT', genre: 'epitres', chapitres: 5 },
  { id: 61, nom: "2 Pierre", abrev: "2P", testament: 'NT', genre: 'epitres', chapitres: 3 },
  { id: 62, nom: "1 Jean", abrev: "1Jn", testament: 'NT', genre: 'epitres', chapitres: 5 },
  { id: 63, nom: "2 Jean", abrev: "2Jn", testament: 'NT', genre: 'epitres', chapitres: 1 },
  { id: 64, nom: "3 Jean", abrev: "3Jn", testament: 'NT', genre: 'epitres', chapitres: 1 },
  { id: 65, nom: "Jude", abrev: "Jude", testament: 'NT', genre: 'epitres', chapitres: 1 },
  { id: 66, nom: "Apocalypse", abrev: "Ap", testament: 'NT', genre: 'apocalypse', chapitres: 22 },
];

export const livreParId = (id: number): Livre => LIVRES[id - 1];
