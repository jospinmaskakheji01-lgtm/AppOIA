/**
 * Liens entrants dans l'app (Android, iOS).
 *
 * Après la connexion Google, le navigateur renvoie vers
 * `com.lumiere.meditationbiblique:/oauthredirect?code=…`. Ce lien est déjà lu
 * par la session d'authentification (expo-auth-session) : Expo Router ne doit
 * pas essayer de l'ouvrir comme un écran, sinon il affiche « Unmatched Route ».
 */
export function redirectSystemPath({ path, initial }: { path: string; initial: boolean }): string | null {
  try {
    if (path.includes('oauthredirect')) {
      // App déjà ouverte : on reste sur l'écran courant (null = pas de navigation).
      // Démarrage à froid : on ouvre l'accueil.
      return initial ? '/' : null;
    }
    return path;
  } catch {
    return '/';
  }
}
