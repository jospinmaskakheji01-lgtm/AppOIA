import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { ecrireSauvegarde, ErreurDrive, lireSauvegarde, trouverFichier } from '../lib/drive';
import { fusionner, versFichier } from '../lib/fusion';
import { obtenirJeton } from '../lib/google';
import { Donnees, useApp } from '../store/AppProvider';

export type ResultatSynchro = 'ok' | 'reconnexion' | 'erreur' | 'inactive';

interface CtxSynchro {
  enCours: boolean;
  synchroniser: () => Promise<ResultatSynchro>;
}

const SynchroContext = createContext<CtxSynchro>({ enCours: false, synchroniser: async () => 'inactive' });

export const useSynchro = () => useContext(SynchroContext);

const DELAI_AUTO = 20_000;

/** Empreinte des données synchronisées, pour éviter d'envoyer deux fois la même chose. */
const empreinte = (d: Donnees) => JSON.stringify({ ...versFichier(d), envoyeLe: 0 });

/**
 * Synchronise toute l'utilisation de l'app avec Google Drive :
 * au démarrage, 20 secondes après chaque changement, et quand l'app passe en arrière-plan.
 */
export function SynchroDrive({ children }: { children: React.ReactNode }) {
  const { d, pret, appliquerFusion, majSauvegarde } = useApp();
  const [enCours, setEnCours] = useState(false);
  const dRef = useRef(d);
  dRef.current = d;
  // Les fonctions du store changent à chaque rendu : on passe par une référence
  // pour que `synchroniser` reste stable (sinon chaque synchro en relancerait une).
  const actions = useRef({ appliquerFusion, majSauvegarde });
  actions.current = { appliquerFusion, majSauvegarde };
  const derniereEmpreinte = useRef<string | null>(null);
  const verrou = useRef(false);

  const synchroniser = useCallback(async (): Promise<ResultatSynchro> => {
    if (!dRef.current.sauvegarde.active) return 'inactive';
    if (verrou.current) return 'ok';
    verrou.current = true;
    setEnCours(true);
    try {
      let jeton = await obtenirJeton();
      if (!jeton) {
        actions.current.majSauvegarde({ erreur: 'reconnexion' });
        return 'reconnexion';
      }
      const executer = async (j: string) => {
        const id = await trouverFichier(j);
        const distant = id ? await lireSauvegarde(j, id) : null;
        const fusion = distant ? fusionner(dRef.current, distant.donnees) : dRef.current;
        if (distant) actions.current.appliquerFusion((local) => fusionner(local, distant.donnees));
        const e = empreinte(fusion);
        // On n'envoie que si la fusion apporte quelque chose de nouveau au fichier distant.
        const distantInchange = distant && empreinte({ ...fusion, ...distant.donnees }) === e;
        if (!distantInchange) await ecrireSauvegarde(j, versFichier(fusion), id);
        derniereEmpreinte.current = e;
      };
      try {
        await executer(jeton);
      } catch (err) {
        if (err instanceof ErreurDrive && err.statut === 401) {
          jeton = await obtenirJeton(true);
          if (!jeton) {
            actions.current.majSauvegarde({ erreur: 'reconnexion' });
            return 'reconnexion';
          }
          await executer(jeton);
        } else throw err;
      }
      actions.current.majSauvegarde({ derniere: Date.now(), erreur: undefined });
      return 'ok';
    } catch {
      actions.current.majSauvegarde({ erreur: 'reseau' });
      return 'erreur';
    } finally {
      verrou.current = false;
      setEnCours(false);
    }
  }, []);

  const active = pret && d.sauvegarde.active;

  // Au démarrage (ou à l'activation).
  useEffect(() => {
    if (active) synchroniser();
  }, [active, synchroniser]); // synchroniser est stable

  // Après chaque changement, avec un délai pour regrouper les modifications.
  useEffect(() => {
    if (!active || d.sauvegarde.erreur === 'reconnexion') return;
    if (derniereEmpreinte.current === empreinte(d)) return;
    const tm = setTimeout(synchroniser, DELAI_AUTO);
    return () => clearTimeout(tm);
  }, [d, active, synchroniser]);

  // Quand l'app passe en arrière-plan.
  useEffect(() => {
    const abo = AppState.addEventListener('change', (etat) => {
      if (etat === 'background' && dRef.current.sauvegarde.active && derniereEmpreinte.current !== empreinte(dRef.current)) synchroniser();
    });
    return () => abo.remove();
  }, [synchroniser]);

  return <SynchroContext.Provider value={{ enCours, synchroniser }}>{children}</SynchroContext.Provider>;
}
