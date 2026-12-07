import * as Speech from 'expo-speech';
import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Lecture audio de la Bible par la synthèse vocale du téléphone.
 * Les versets sont lus un par un, pour pouvoir surligner le verset en cours,
 * reprendre là où l'on s'est arrêté et changer de vitesse.
 */
export function useLecteurAudio(versets: string[], vitesse: number, onFin?: () => void) {
  const [etat, setEtat] = useState<'arret' | 'lecture' | 'pause'>('arret');
  const [courant, setCourant] = useState<number | null>(null);
  const jeton = useRef(0);
  const indexRef = useRef(0);

  const lireDepuis = useCallback(
    (i: number) => {
      const monJeton = ++jeton.current;
      Speech.stop();
      if (i >= versets.length) {
        setEtat('arret');
        setCourant(null);
        onFin?.();
        return;
      }
      indexRef.current = i;
      setCourant(i);
      setEtat('lecture');
      Speech.speak(versets[i], {
        language: 'fr-FR',
        rate: vitesse,
        onDone: () => {
          if (jeton.current === monJeton) lireDepuis(i + 1);
        },
        onError: () => {
          if (jeton.current === monJeton) {
            setEtat('arret');
            setCourant(null);
          }
        },
      });
    },
    [versets, vitesse, onFin],
  );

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
export function lireTexte(texte: string, vitesse = 1, onDone?: () => void) {
  Speech.stop();
  Speech.speak(texte, { language: 'fr-FR', rate: vitesse, onDone, onStopped: onDone });
}

export const arreterLecture = () => Speech.stop();
