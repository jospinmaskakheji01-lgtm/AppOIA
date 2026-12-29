import * as Speech from 'expo-speech';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Linking, Platform } from 'react-native';

/**
 * Lecture audio de la Bible par la synthèse vocale du téléphone.
 * Les versets sont lus un par un, pour pouvoir surligner le verset en cours,
 * reprendre là où l'on s'est arrêté, changer de vitesse ou de voix en cours de lecture.
 *
 * Langue : sur Android, expo-speech construit la langue avec Locale.Builder().setLanguage(),
 * qui n'accepte qu'un code de langue seul (« fr »). Un code régional comme « fr-FR » est refusé
 * et la lecture retombe sur la langue du téléphone (souvent l'anglais). On passe donc « fr »,
 * et en plus une voix française précise quand le téléphone en a une.
 */
const LANGUE = 'fr';

export interface VoixFr {
  id: string;
  nom: string;
  detail: string;
  enLigne: boolean;
}

const REGIONS: Record<string, string> = {
  FR: 'France',
  CA: 'Canada',
  BE: 'Belgique',
  CH: 'Suisse',
  LU: 'Luxembourg',
  CD: 'RD Congo',
  CI: 'Côte d’Ivoire',
  SN: 'Sénégal',
  CM: 'Cameroun',
};

const estFrancaise = (v: Speech.Voice) => /^fr([-_]|$)/i.test(v.language) || /^fra?([-_]|$)/i.test(v.language);

function trierEtNommer(voix: Speech.Voice[]): VoixFr[] {
  const fr = voix.filter(estFrancaise);
  const region = (v: Speech.Voice) => (v.language.split(/[-_]/)[1] ?? '').toUpperCase();
  const enLigne = (v: Speech.Voice) => /network|online|en ligne/i.test(v.identifier + ' ' + v.name);
  // France d'abord, puis les voix hors ligne (elles marchent sans internet), puis les meilleures.
  fr.sort(
    (a, b) =>
      Number(region(b) === 'FR') - Number(region(a) === 'FR') ||
      Number(enLigne(a)) - Number(enLigne(b)) ||
      Number(b.quality === Speech.VoiceQuality.Enhanced) - Number(a.quality === Speech.VoiceQuality.Enhanced) ||
      a.identifier.localeCompare(b.identifier),
  );
  return fr.map((v, i) => {
    const r = region(v);
    const morceaux = [REGIONS[r] ?? (r || 'Français')];
    morceaux.push(enLigne(v) ? 'avec internet' : 'hors ligne');
    if (v.quality === Speech.VoiceQuality.Enhanced) morceaux.push('haute qualité');
    // Sur iOS les voix ont un prénom (Thomas, Amélie…) ; sur Android ce sont des codes techniques.
    const prenom = Platform.OS === 'ios' && v.name && !/[-_.]/.test(v.name) ? v.name : null;
    return { id: v.identifier, nom: prenom ?? `Voix ${i + 1}`, detail: morceaux.join(' · '), enLigne: enLigne(v) };
  });
}

let cache: VoixFr[] | null = null;

/** Liste des voix françaises installées sur le téléphone. */
export async function voixFrancaises(): Promise<VoixFr[]> {
  if (cache && cache.length) return cache;
  let liste: Speech.Voice[] = [];
  // Sur Android, le moteur vocal met parfois une seconde à démarrer : on réessaie.
  for (let essai = 0; essai < 4 && !liste.length; essai++) {
    try {
      liste = await Speech.getAvailableVoicesAsync();
    } catch {
      liste = [];
    }
    if (!liste.length) await new Promise((r) => setTimeout(r, 700));
  }
  cache = trierEtNommer(liste);
  return cache;
}

export function useVoixFrancaises() {
  const [voix, setVoix] = useState<VoixFr[] | null>(cache);
  const charger = useCallback(() => {
    cache = null;
    setVoix(null);
    voixFrancaises().then(setVoix);
  }, []);
  useEffect(() => {
    if (!cache) voixFrancaises().then(setVoix);
  }, []);
  return { voix, recharger: charger };
}

/** Voix à utiliser : celle choisie si elle existe encore, sinon la première voix française. */
async function voixEffective(choisie: string | null | undefined): Promise<string | undefined> {
  const liste = await voixFrancaises();
  if (choisie && liste.some((v) => v.id === choisie)) return choisie;
  return liste[0]?.id;
}

function options(vitesse: number, voix: string | undefined, extra: Speech.SpeechOptions = {}): Speech.SpeechOptions {
  return { language: LANGUE, rate: vitesse, ...(voix ? { voice: voix } : {}), ...extra };
}

/** Ouvre les réglages de synthèse vocale du téléphone (pour installer une voix française). */
export function ouvrirReglagesVoix() {
  if (Platform.OS === 'android') {
    Linking.sendIntent('com.android.settings.TTS_SETTINGS').catch(() => Linking.openSettings());
  } else {
    Linking.openSettings();
  }
}

export function useLecteurAudio(versets: string[], vitesse: number, voix: string | null | undefined, onFin?: () => void) {
  const [etat, setEtat] = useState<'arret' | 'lecture' | 'pause'>('arret');
  const [courant, setCourant] = useState<number | null>(null);
  const jeton = useRef(0);
  const indexRef = useRef(0);
  const etatRef = useRef(etat);
  // Les réglages sont lus au moment de chaque verset : un changement s'applique tout de suite,
  // même au milieu d'un chapitre (avant, la vitesse restait celle du début de la lecture).
  const reglages = useRef({ versets, vitesse, voix, onFin });
  useEffect(() => {
    etatRef.current = etat;
    reglages.current = { versets, vitesse, voix, onFin };
  });

  const lireDepuis = useCallback(async function lire(i: number) {
    const monJeton = ++jeton.current;
    Speech.stop();
    const { versets: vs, vitesse: vit, voix: vx } = reglages.current;
    if (i >= vs.length) {
      setEtat('arret');
      setCourant(null);
      reglages.current.onFin?.();
      return;
    }
    indexRef.current = i;
    setCourant(i);
    setEtat('lecture');
    const id = await voixEffective(vx);
    if (jeton.current !== monJeton) return;
    Speech.speak(
      vs[i],
      options(vit, id, {
        onDone: () => {
          if (jeton.current === monJeton) lire(i + 1);
        },
        onError: () => {
          if (jeton.current === monJeton) {
            setEtat('arret');
            setCourant(null);
          }
        },
      }),
    );
  }, []);

  const arreter = useCallback(() => {
    jeton.current++;
    Speech.stop();
    setEtat('arret');
    setCourant(null);
  }, []);

  const pause = useCallback(() => {
    // La pause native n'existe pas partout : on s'arrête et on reprendra au verset courant.
    jeton.current++;
    Speech.stop();
    setEtat('pause');
  }, []);

  const reprendre = useCallback(() => lireDepuis(indexRef.current), [lireDepuis]);

  // Vitesse ou voix changée pendant la lecture : on relit le verset en cours avec le nouveau réglage.
  useEffect(() => {
    if (etatRef.current === 'lecture') lireDepuis(indexRef.current);
  }, [vitesse, voix, lireDepuis]);

  // On arrête la lecture si le chapitre change ou si l'écran se démonte.
  useEffect(() => arreter, [versets, arreter]);

  return {
    etat,
    courant,
    lire: (depuis = 0) => lireDepuis(depuis),
    pause,
    reprendre,
    arreter,
    suivant: () => lireDepuis(Math.min(indexRef.current + 1, versets.length)),
    precedent: () => lireDepuis(Math.max(indexRef.current - 1, 0)),
  };
}

/** Lecture ponctuelle d'un texte (verset du jour, méditation). */
export async function lireTexte(texte: string, vitesse = 1, onDone?: () => void, voix?: string | null) {
  Speech.stop();
  const id = await voixEffective(voix);
  Speech.speak(texte, options(vitesse, id, { onDone, onStopped: onDone }));
}

/** Petit essai d'une voix, pour l'écouter avant de la choisir. */
export async function essayerVoix(id: string, vitesse = 1) {
  Speech.stop();
  Speech.speak('Au commencement, Dieu créa les cieux et la terre.', options(vitesse, id));
}

export const arreterLecture = () => Speech.stop();
