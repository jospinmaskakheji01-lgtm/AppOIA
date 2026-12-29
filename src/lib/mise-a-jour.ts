// Vérification de mise à jour auprès du Google Play Store (API « In-App Updates » de Google).
// Le Play Store du téléphone dit s'il existe une version plus récente que celle installée.
// Sur une copie installée par APK (hors Play Store), Google répond « app not owned » (-10).
import Constants from 'expo-constants';
import { Platform } from 'react-native';

export type ResultatMaj =
  | { etat: 'a-jour'; version: string }
  | { etat: 'disponible'; codeStore: string | null }
  | { etat: 'telechargee' }
  | { etat: 'hors-store'; version: string }
  | { etat: 'hors-ligne'; version: string }
  | { etat: 'non-pris-en-charge'; version: string };

export const versionInstallee = () => Constants.expoConfig?.version ?? '2.0.0';

const DELAI_MS = 20000;

const avecDelai = <T,>(p: Promise<T>) =>
  Promise.race([p, new Promise<never>((_, rej) => setTimeout(() => rej(new Error('delai')), DELAI_MS))]);

async function enLigne() {
  try {
    const r = await avecDelai(fetch('https://clients3.google.com/generate_204', { method: 'GET', cache: 'no-store' }));
    return r.status === 204 || r.ok;
  } catch {
    return false;
  }
}

// Chargé à la demande : le module natif n'existe ni sur le web ni dans Expo Go.
const module = () => {
  try {
    return require('expo-in-app-updates') as typeof import('expo-in-app-updates');
  } catch {
    return null;
  }
};

export async function verifierMiseAJour(): Promise<ResultatMaj> {
  const version = versionInstallee();
  const m = Platform.OS === 'android' ? module() : null;
  if (!m) return { etat: 'non-pris-en-charge', version };
  // Le Play Store peut répondre depuis son cache hors ligne : on vérifie d'abord internet,
  // pour ne jamais dire « à jour » sans avoir réellement interrogé Google.
  if (!(await enLigne())) return { etat: 'hors-ligne', version };
  try {
    const info = await avecDelai(m.checkForUpdate());
    if (info.readyToInstall) return { etat: 'telechargee' };
    if (info.updateAvailable || info.updateInProgress) return { etat: 'disponible', codeStore: info.storeVersion ?? null };
    return { etat: 'a-jour', version };
  } catch (e) {
    const msg = String((e as Error)?.message ?? e);
    // -10 : ERROR_APP_NOT_OWNED, -9 : Play Store absent, -3 : API indisponible (copie hors Play Store).
    if (/-10\b|not owned|NOT_OWNED|-9\b|-3\b/i.test(msg)) return { etat: 'hors-store', version };
    return { etat: 'hors-ligne', version };
  }
}

/** Ouvre l'écran de mise à jour de Google Play (plein écran si possible). */
export async function installerMiseAJour(dejaTelechargee = false): Promise<boolean> {
  const m = module();
  if (!m) return false;
  if (dejaTelechargee) return m.completeUpdate();
  return m.startUpdate(true);
}

export function messageMaj(r: ResultatMaj): { titre: string; texte: string } {
  switch (r.etat) {
    case 'a-jour':
      return { titre: 'Tu es à jour', texte: `Tu as la dernière version disponible (version ${r.version}).` };
    case 'disponible':
      return { titre: 'Nouvelle version disponible', texte: 'Une nouvelle version de Lumière est disponible sur le Play Store.' };
    case 'telechargee':
      return { titre: 'Mise à jour prête', texte: 'La nouvelle version est téléchargée. Lumière va redémarrer pour l’installer.' };
    case 'hors-store':
      return {
        titre: 'Vérification impossible',
        texte: `Tu utilises la version ${r.version}, installée sans passer par le Play Store. Installe Lumière depuis le Play Store pour recevoir les mises à jour.`,
      };
    case 'hors-ligne':
      return {
        titre: 'Pas de connexion',
        texte: `Impossible de joindre le Play Store. Vérifie ta connexion internet puis réessaie. (Version installée : ${r.version})`,
      };
    default:
      return { titre: 'Mises à jour', texte: `Tu utilises la version ${r.version}. Les mises à jour se font depuis le store.` };
  }
}
