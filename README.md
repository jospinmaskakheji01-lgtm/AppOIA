# Lumière : lecture biblique et méditation quotidienne

Application mobile (Android, iOS et web) pour lire la Bible, l'écouter et méditer chaque jour. Elle fonctionne entièrement hors connexion.

Construite avec Expo SDK 58, React Native, TypeScript et Expo Router.

## Les quatre onglets

| Onglet | Contenu |
| --- | --- |
| **Accueil** | Verset du jour (écouter, partager, copier, favori, méditer), reprise de la lecture, historique : série de jours, chapitres lus, méditations, minutes, graphique de la semaine, activité récente. |
| **Bible** | Lecture par livre et chapitre, version LSG par défaut et changement de version, lecture audio (synthèse vocale du téléphone, pause, verset suivant, vitesse), taille du texte, police, interligne, thème, surlignage en 5 couleurs, favoris, notes, copier, partager, comparer un verset dans toutes les versions, recherche par mot ou par référence. |
| **Méditer** | Méditation du jour, recherche d'un verset à méditer (mot ou référence, thèmes rapides), méditation guidée (tous les champs préremplis à partir du verset, modifiables), méditation personnelle (champs vides), liste de mes méditations. |
| **Profil** | Connexion (Google, Apple sur iPhone, ou profil local), sauvegarde Google Drive de toute l'utilisation, mon activité et progression dans la Bible, mes enregistrements (notes, surlignages, favoris, méditations), partager l'application, à propos, aide, paramètres (thème, langue, lecture, rappel quotidien, effacement des données), vérifier les mises à jour, se déconnecter. |

## Démarrer

```bash
npm install
npx expo start          # puis « a » pour Android, « i » pour iOS, « w » pour le web
npx tsc --noEmit        # vérification des types
```

Certaines fonctions (Apple Sign-In, notifications) demandent une version de développement plutôt qu'Expo Go : `npx eas-cli@latest build --profile development`.

## Textes bibliques

Seules des traductions du **domaine public** sont embarquées, dans `assets/bible/<version>/<livre>.json` (tableau de chapitres, chaque chapitre étant un tableau de versets) :

- `lsg` : Louis Segond 1910 (version par défaut)
- `darby` : J. N. Darby 1885
- `martin` : David Martin 1744
- `crampon` : Augustin Crampon 1923 (66 livres : sans les deutérocanoniques ni les ajouts grecs d'Esther et de Daniel)
- `pgr` : Perret-Gentil (Ancien Testament, 1847) et Rilliet (Nouveau Testament, 1858)
- `ost` : Ostervald 1867, transcription relue de [Wikisource](https://fr.wikisource.org/wiki/Bible_Ostervald_1867) (texte du domaine public, transcription CC BY-SA 4.0), via `scripts/wikisource-ostervald.py`
- `dbr` : Darby révisée, © [Bibles et Publications Chrétiennes](https://editeurbpc.com/telechargements), **CC BY-NC-ND 4.0** : reproduite sans modification (notes retirées), dans une app gratuite sans publicité, via `scripts/osis-vers-json.py`. Ne pas la garder si l'app devient payante ou affiche de la publicité.

Darby, Martin, Crampon et Perret-Gentil-Rilliet proviennent du projet ouvert [scrollmapper/bible_databases](https://github.com/scrollmapper/bible_databases). Pour regénérer ou ajouter une version du domaine public :

```bash
node scripts/construire-bible.mjs <id> <fichier-source.json>
```

puis ajouter la version dans `src/data/versions.ts` et ses fichiers dans `src/data/textes.ts`.

Les versions modernes (Segond 21, Parole de Vie, Semeur…) sont protégées par le droit d'auteur. Elles apparaissent dans le sélecteur avec un cadenas et ne doivent être ajoutées qu'avec une licence de l'éditeur.

## Connexion Google et sauvegarde dans Google Drive

Quand la personne se connecte avec Google, **toute son utilisation de l'app** est sauvegardée dans son Google Drive : notes, surlignages, favoris, méditations, historique d'activité, temps de lecture, séries de jours, chapitres lus, position de lecture et paramètres (version, taille, police, thème, langue, audio, rappel).

- Le fichier `appoia-sauvegarde.json` est rangé dans le **dossier caché propre à l'application** (`appDataFolder`, autorisation `drive.appdata`) : il n'apparaît pas dans les fichiers de la personne et l'app n'a accès à rien d'autre dans son Drive.
- Aucun serveur : l'app parle directement à l'API Google Drive (`src/lib/drive.ts`).
- Synchronisation automatique : à l'ouverture, 20 secondes après chaque changement, au passage en arrière-plan et avant la déconnexion (`src/components/synchro.tsx`). Un bouton « Sauvegarder maintenant » est dans Profil › Sauvegarde Google Drive.
- Sur un autre appareil, il suffit de se connecter avec le même compte : la sauvegarde est récupérée et **fusionnée** avec les données locales (`src/lib/fusion.ts`) : la version la plus récente d'une note ou d'une méditation gagne, une suppression reste une suppression, les statistiques gardent la valeur la plus haute, les réglages les plus récents l'emportent. Tests : `npm test`.
- Sur Android et iOS, un jeton de renouvellement permet de sauvegarder sans se reconnecter. Sur le web, Google n'en fournit pas : l'app demande de se reconnecter quand la session expire (environ une heure).

### Ce qu'il faut fournir

Le bouton « Continuer avec Google » est prêt mais reste désactivé tant que les identifiants OAuth ne sont pas renseignés dans `app.json` :

```json
"extra": { "auth": { "google": { "webClientId": "…", "iosClientId": "…", "androidClientId": "…" } } }
```

1. Créer un projet sur [Google Cloud Console](https://console.cloud.google.com/).
2. Activer l'**API Google Drive** (APIs et services › Bibliothèque › Google Drive API).
3. Configurer l'**écran de consentement OAuth** et y ajouter les autorisations `openid`, `email`, `profile` et `https://www.googleapis.com/auth/drive.appdata`. Tant que l'app est en mode « Test », ajouter les adresses Gmail des testeurs.
4. Créer un identifiant client OAuth pour chaque plateforme :
   - **Android** : package `com.lumiere.meditationbiblique` et empreinte SHA-1 du certificat de signature (pour un APK de test, celle de la clé de débogage ; avec EAS : `npx eas-cli@latest credentials`).
   - **iOS** : bundle `com.lumiere.meditationbiblique`.
   - **Web** : origine et URI de redirection de l'app web.
5. Copier les trois identifiants dans `app.json`, puis reconstruire l'app.

La connexion Apple n'a besoin que d'un compte Apple Developer (elle ne donne pas accès à Google Drive : la sauvegarde passe par Google).

## Organisation du code

```
src/app/              écrans (Expo Router)
  (tabs)/             Accueil, Bible, Méditer, Profil
  profil/             connexion, activité, enregistrements, paramètres, aide, à propos
  meditation/editer   méditation du jour, guidée ou personnelle
  livres, recherche, comparer, note
src/components/       composants d'interface
src/data/             livres, versions, versets du jour, générateur de méditations
src/lib/              accès au texte biblique, audio, partage, rappels
src/store/            état de l'app, enregistré sur l'appareil
src/i18n/             traductions de l'interface (français, anglais)
src/theme/            thèmes clair, sombre, sépia ; polices
```

L'ancienne application « Lumière » v1.5.0 reste consultable dans l'historique git, au commit `7ca7b01`.
