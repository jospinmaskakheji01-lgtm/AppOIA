import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useColorScheme } from 'react-native';

import { ChampsMeditation } from '../data/meditations';
import { VERSION_PAR_DEFAUT } from '../data/versions';
import { Cle, Langue, traduire } from '../i18n';
import { cleRef, Ref } from '../lib/bible';
import { normaliserPlanning, Planning, PLANNING_INITIAL } from '../lib/planning';
import { ChoixTheme, Palette, PALETTES } from '../theme/theme';

export interface Reglages {
  theme: ChoixTheme;
  langue: Langue;
  taille: number;
  police: string;
  version: string;
  interligne: number;
  numeros: boolean;
  vitesseAudio: number;
  /** Voix de lecture choisie (identifiant de la voix du téléphone), null = automatique. */
  voixAudio: string | null;
  /** Programme quotidien : heures et jours de méditation et de lecture, avec rappels. */
  planning: Planning;
}

export interface Note {
  id: string;
  ref: Ref;
  texte: string;
  date: number;
  maj: number;
}

export type TypeMeditation = 'jour' | 'generee' | 'perso';

export interface Meditation {
  id: string;
  type: TypeMeditation;
  ref?: Ref;
  champs: ChampsMeditation;
  date: number;
  maj?: number;
}

export type TypeEvenement = 'lecture' | 'meditation' | 'note' | 'surlignage' | 'favori' | 'ecoute';

export interface Evenement {
  type: TypeEvenement;
  date: number;
  ref?: Ref;
  detail?: string;
}

export interface JourActivite {
  secondes: number;
  chapitres: number;
  meditations: number;
}

export interface Utilisateur {
  nom: string;
  email?: string;
  photo?: string;
  fournisseur: 'google' | 'apple' | 'local';
}

export interface Donnees {
  reglages: Reglages;
  position: { livre: number; chapitre: number };
  surlignages: Record<string, { couleur: string; date: number }>;
  favoris: Record<string, number>;
  notes: Note[];
  meditations: Meditation[];
  activite: Evenement[];
  chapitresLus: Record<string, number>;
  jours: Record<string, JourActivite>;
  utilisateur: Utilisateur | null;
  premiereOuverture: number;
  /** Suppressions datées (« note:id », « med:id », « surl:cle », « fav:cle »), pour que la synchronisation ne fasse pas revenir un élément effacé. */
  supprimes: Record<string, number>;
  /** Date de la dernière modification des réglages et de la position de lecture. */
  majReglages: number;
  majPosition: number;
  /** État de la sauvegarde Google Drive (propre à l'appareil, jamais synchronisé). */
  sauvegarde: EtatSauvegarde;
}

export interface EtatSauvegarde {
  active: boolean;
  derniere?: number;
  erreur?: string;
}

const INITIAL: Donnees = {
  reglages: {
    theme: 'systeme',
    langue: 'fr',
    taille: 19,
    police: 'lora',
    version: VERSION_PAR_DEFAUT,
    interligne: 1.6,
    numeros: true,
    vitesseAudio: 1,
    voixAudio: null,
    planning: PLANNING_INITIAL,
  },
  position: { livre: 43, chapitre: 1 },
  surlignages: {},
  favoris: {},
  notes: [],
  meditations: [],
  activite: [],
  chapitresLus: {},
  jours: {},
  utilisateur: null,
  premiereOuverture: Date.now(),
  supprimes: {},
  majReglages: 0,
  majPosition: 0,
  sauvegarde: { active: false },
};

const CLE_STOCKAGE = 'appoia:donnees:v1';
const MAX_ACTIVITE = 400;

export const jourCle = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

interface Ctx {
  d: Donnees;
  pret: boolean;
  palette: Palette;
  t: (cle: Cle) => string;
  majReglages: (r: Partial<Reglages>) => void;
  setPosition: (livre: number, chapitre: number) => void;
  marquerChapitreLu: (livre: number, chapitre: number) => void;
  ajouterTempsLecture: (secondes: number) => void;
  surligner: (refs: Ref[], couleur: string | null) => void;
  basculerFavori: (refs: Ref[]) => void;
  enregistrerNote: (ref: Ref, texte: string, id?: string) => void;
  supprimerNote: (id: string) => void;
  enregistrerMeditation: (m: Omit<Meditation, 'id' | 'date'> & { id?: string }) => string;
  supprimerMeditation: (id: string) => void;
  journaliser: (e: Omit<Evenement, 'date'>) => void;
  connecter: (u: Utilisateur) => void;
  deconnecter: () => void;
  effacerTout: () => void;
  /** Remplace les données par le résultat d'une fusion avec la sauvegarde distante. */
  appliquerFusion: (f: (local: Donnees) => Donnees) => void;
  majSauvegarde: (e: Partial<EtatSauvegarde>) => void;
}

const AppContext = createContext<Ctx | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [d, setD] = useState<Donnees>(INITIAL);
  const [pret, setPret] = useState(false);
  const schema = useColorScheme();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(CLE_STOCKAGE)
      .then((brut) => {
        if (brut) {
          const lu = JSON.parse(brut) as Partial<Donnees>;
          const reglages = { ...INITIAL.reglages, ...lu.reglages } as Reglages & { rappel?: { actif: boolean; heure: number; minute: number } };
          reglages.planning = normaliserPlanning(lu.reglages?.planning, reglages.rappel);
          delete reglages.rappel;
          setD({ ...INITIAL, ...lu, reglages, sauvegarde: { ...INITIAL.sauvegarde, ...lu.sauvegarde } });
        }
      })
      .catch(() => {})
      .finally(() => setPret(true));
  }, []);

  useEffect(() => {
    if (!pret) return;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      AsyncStorage.setItem(CLE_STOCKAGE, JSON.stringify(d)).catch(() => {});
    }, 400);
  }, [d, pret]);

  const maj = useCallback((f: (x: Donnees) => Donnees) => setD(f), []);

  const ajouterEvenement = (x: Donnees, e: Omit<Evenement, 'date'>): Evenement[] =>
    [{ ...e, date: Date.now() }, ...x.activite].slice(0, MAX_ACTIVITE);

  const majJour = (x: Donnees, f: (j: JourActivite) => JourActivite) => {
    const k = jourCle();
    const j = x.jours[k] ?? { secondes: 0, chapitres: 0, meditations: 0 };
    return { ...x.jours, [k]: f(j) };
  };

  const valeur = useMemo<Ctx>(() => {
    const nomTheme = d.reglages.theme === 'systeme' ? (schema === 'dark' ? 'sombre' : 'clair') : d.reglages.theme;
    return {
      d,
      pret,
      palette: PALETTES[nomTheme],
      t: (cle) => traduire(d.reglages.langue, cle),
      majReglages: (r) => maj((x) => ({ ...x, reglages: { ...x.reglages, ...r }, majReglages: Date.now() })),
      setPosition: (livre, chapitre) => maj((x) => ({ ...x, position: { livre, chapitre }, majPosition: Date.now() })),
      marquerChapitreLu: (livre, chapitre) =>
        maj((x) => {
          const k = `${livre}.${chapitre}`;
          const dejaAujourdhui = x.activite.some(
            (e) => e.type === 'lecture' && e.ref?.livre === livre && e.ref?.chapitre === chapitre && jourCle(new Date(e.date)) === jourCle(),
          );
          if (dejaAujourdhui) return x;
          return {
            ...x,
            chapitresLus: { ...x.chapitresLus, [k]: Date.now() },
            jours: majJour(x, (j) => ({ ...j, chapitres: j.chapitres + 1 })),
            activite: ajouterEvenement(x, { type: 'lecture', ref: { livre, chapitre, verset: 1 } }),
          };
        }),
      ajouterTempsLecture: (s) => maj((x) => ({ ...x, jours: majJour(x, (j) => ({ ...j, secondes: j.secondes + s })) })),
      surligner: (refs, couleur) =>
        maj((x) => {
          const s = { ...x.surlignages };
          const sup = { ...x.supprimes };
          refs.forEach((r) => {
            if (couleur) s[cleRef(r)] = { couleur, date: Date.now() };
            else if (s[cleRef(r)]) {
              delete s[cleRef(r)];
              sup[`surl:${cleRef(r)}`] = Date.now();
            }
          });
          return {
            ...x,
            surlignages: s,
            supprimes: sup,
            activite: couleur ? ajouterEvenement(x, { type: 'surlignage', ref: refs[0], detail: couleur }) : x.activite,
          };
        }),
      basculerFavori: (refs) =>
        maj((x) => {
          const f = { ...x.favoris };
          const sup = { ...x.supprimes };
          const tous = refs.every((r) => f[cleRef(r)]);
          refs.forEach((r) => {
            if (tous) {
              delete f[cleRef(r)];
              sup[`fav:${cleRef(r)}`] = Date.now();
            } else f[cleRef(r)] = Date.now();
          });
          return { ...x, favoris: f, supprimes: sup, activite: tous ? x.activite : ajouterEvenement(x, { type: 'favori', ref: refs[0] }) };
        }),
      enregistrerNote: (ref, texte, id) =>
        maj((x) => {
          if (id && x.notes.some((n) => n.id === id)) {
            return { ...x, notes: x.notes.map((n) => (n.id === id ? { ...n, texte, maj: Date.now() } : n)) };
          }
          const n: Note = { id: uid(), ref, texte, date: Date.now(), maj: Date.now() };
          return { ...x, notes: [n, ...x.notes], activite: ajouterEvenement(x, { type: 'note', ref }) };
        }),
      supprimerNote: (id) => maj((x) => ({ ...x, notes: x.notes.filter((n) => n.id !== id), supprimes: { ...x.supprimes, [`note:${id}`]: Date.now() } })),
      enregistrerMeditation: (m) => {
        const id = m.id ?? uid();
        maj((x) => {
          if (m.id && x.meditations.some((y) => y.id === m.id)) {
            return { ...x, meditations: x.meditations.map((y) => (y.id === m.id ? { ...y, ...m, id, maj: Date.now() } : y)) };
          }
          return {
            ...x,
            meditations: [{ ...m, id, date: Date.now(), maj: Date.now() }, ...x.meditations],
            jours: majJour(x, (j) => ({ ...j, meditations: j.meditations + 1 })),
            activite: ajouterEvenement(x, { type: 'meditation', ref: m.ref, detail: m.champs.titre }),
          };
        });
        return id;
      },
      supprimerMeditation: (id) => maj((x) => ({ ...x, meditations: x.meditations.filter((m) => m.id !== id), supprimes: { ...x.supprimes, [`med:${id}`]: Date.now() } })),
      journaliser: (e) => maj((x) => ({ ...x, activite: ajouterEvenement(x, e) })),
      connecter: (u) => maj((x) => ({ ...x, utilisateur: u })),
      deconnecter: () => maj((x) => ({ ...x, utilisateur: null, sauvegarde: { active: false } })),
      effacerTout: () => maj(() => ({ ...INITIAL, premiereOuverture: Date.now() })),
      appliquerFusion: (f) => maj(f),
      majSauvegarde: (e) => maj((x) => ({ ...x, sauvegarde: { ...x.sauvegarde, ...e } })),
    };
  }, [d, pret, schema, maj]);

  return <AppContext.Provider value={valeur}>{children}</AppContext.Provider>;
}

export function useApp(): Ctx {
  const c = useContext(AppContext);
  if (!c) throw new Error('useApp doit être utilisé dans AppProvider');
  return c;
}

/** Statistiques dérivées pour l'accueil et le profil. */
export function statistiques(d: Donnees) {
  const aujourdHui = new Date();
  let serie = 0;
  for (let i = 0; i < 3650; i++) {
    const jour = new Date(aujourdHui);
    jour.setDate(jour.getDate() - i);
    const j = d.jours[jourCle(jour)];
    const actif = j && (j.chapitres > 0 || j.meditations > 0 || j.secondes >= 60);
    if (actif) serie++;
    else if (i > 0) break;
  }
  const semaine = Array.from({ length: 7 }, (_, i) => {
    const jour = new Date(aujourdHui);
    jour.setDate(jour.getDate() - (6 - i));
    const j = d.jours[jourCle(jour)];
    return { date: jour, minutes: Math.round((j?.secondes ?? 0) / 60), chapitres: j?.chapitres ?? 0, meditations: j?.meditations ?? 0 };
  });
  const totalSecondes = Object.values(d.jours).reduce((a, j) => a + j.secondes, 0);
  const joursActifs = Object.values(d.jours).filter((j) => j.chapitres > 0 || j.meditations > 0 || j.secondes >= 60).length;
  return {
    serie,
    semaine,
    chapitres: Object.keys(d.chapitresLus).length,
    meditations: d.meditations.length,
    minutes: Math.round(totalSecondes / 60),
    joursActifs,
    notes: d.notes.length,
    surlignages: Object.keys(d.surlignages).length,
    favoris: Object.keys(d.favoris).length,
  };
}
