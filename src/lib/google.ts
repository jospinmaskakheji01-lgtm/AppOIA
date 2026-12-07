import AsyncStorage from '@react-native-async-storage/async-storage';
import { refreshAsync, TokenResponse } from 'expo-auth-session';
import * as Google from 'expo-auth-session/providers/google';
import Constants from 'expo-constants';
import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';

import { SCOPE_DRIVE } from './drive';

interface ConfigGoogle {
  webClientId?: string;
  iosClientId?: string;
  androidClientId?: string;
}

export const configGoogle = (Constants.expoConfig?.extra?.auth?.google ?? {}) as ConfigGoogle;
const idClient = Platform.select({ ios: configGoogle.iosClientId, android: configGoogle.androidClientId, default: configGoogle.webClientId });
/** true si les identifiants OAuth de la plateforme sont renseignés dans app.json. */
export const googleConfigure = !!idClient;

export const SCOPES_GOOGLE = ['openid', 'profile', 'email', SCOPE_DRIVE];

/** Jetons Google, gardés sur l'appareil seulement (jamais dans la sauvegarde). */
interface Jetons {
  acces: string;
  rafraichissement?: string;
  expire: number;
}

const CLE_JETONS = 'appoia:google:jetons';

export async function enregistrerJetons(t: { accessToken: string; refreshToken?: string; expiresIn?: number }) {
  const ancien = await lireJetons();
  const j: Jetons = {
    acces: t.accessToken,
    rafraichissement: t.refreshToken ?? ancien?.rafraichissement,
    expire: Date.now() + (t.expiresIn ?? 3600) * 1000,
  };
  await AsyncStorage.setItem(CLE_JETONS, JSON.stringify(j));
}

async function lireJetons(): Promise<Jetons | null> {
  const brut = await AsyncStorage.getItem(CLE_JETONS);
  return brut ? (JSON.parse(brut) as Jetons) : null;
}

export async function oublierJetons() {
  await AsyncStorage.removeItem(CLE_JETONS);
}

/**
 * Retourne un jeton d'accès valide, en le renouvelant si possible.
 * Retourne null s'il faut que l'utilisateur se reconnecte (cas du web, où Google
 * ne donne pas de jeton de renouvellement).
 */
export async function obtenirJeton(forcerRenouvellement = false): Promise<string | null> {
  const j = await lireJetons();
  if (!j) return null;
  if (!forcerRenouvellement && j.expire - Date.now() > 60_000) return j.acces;
  if (!j.rafraichissement || !idClient) return null;
  try {
    const r: TokenResponse = await refreshAsync({ clientId: idClient, refreshToken: j.rafraichissement }, Google.discovery);
    await enregistrerJetons({ accessToken: r.accessToken, refreshToken: r.refreshToken, expiresIn: r.expiresIn });
    return r.accessToken;
  } catch {
    return null;
  }
}

export interface ProfilGoogle {
  nom: string;
  email?: string;
  photo?: string;
}

/**
 * Connexion Google (profil + accès au dossier caché de Drive pour la sauvegarde).
 * À n'utiliser que si `googleConfigure` est vrai : le fournisseur exige un identifiant client.
 */
export function useConnexionGoogle(onSucces: (p: ProfilGoogle) => void, onErreur: (m: string) => void) {
  const [requete, reponse, lancer] = Google.useAuthRequest({
    webClientId: configGoogle.webClientId,
    iosClientId: configGoogle.iosClientId,
    androidClientId: configGoogle.androidClientId,
    scopes: SCOPES_GOOGLE,
    // Demande un jeton de renouvellement sur Android et iOS.
    extraParams: { access_type: 'offline' },
  });
  const rappels = useRef({ onSucces, onErreur });
  rappels.current = { onSucces, onErreur };

  useEffect(() => {
    if (!reponse) return;
    if (reponse.type === 'error') {
      rappels.current.onErreur('La connexion Google a échoué. Réessaie.');
      return;
    }
    if (reponse.type !== 'success') return;
    const auth = reponse.authentication;
    if (!auth?.accessToken) return;
    (async () => {
      try {
        await enregistrerJetons({ accessToken: auth.accessToken, refreshToken: auth.refreshToken, expiresIn: auth.expiresIn });
        const r = await fetch('https://www.googleapis.com/userinfo/v2/me', { headers: { Authorization: `Bearer ${auth.accessToken}` } });
        const info = (await r.json()) as { name?: string; email?: string; picture?: string };
        rappels.current.onSucces({ nom: info.name ?? info.email ?? 'Utilisateur Google', email: info.email, photo: info.picture });
      } catch {
        rappels.current.onErreur('Impossible de récupérer ton profil Google.');
      }
    })();
  }, [reponse]);

  return { pret: !!requete, lancer: () => lancer() };
}
