# Lumière : lecture biblique et méditation quotidienne

Application mobile (Android, iOS et web) pour lire la Bible, l'écouter et méditer chaque jour. Elle fonctionne entièrement hors connexion.

Construite avec Expo SDK 58, React Native, TypeScript et Expo Router.

## Les quatre onglets

| Onglet | Contenu |
| --- | --- |
| **Accueil** | Verset du jour (écouter, partager, copier, favori, méditer), reprise de la lecture, historique : série de jours, chapitres lus, méditations, minutes, graphique de la semaine, activité récente. |
| **Bible** | Lecture par livre et chapitre, version LSG par défaut et changement de version, lecture audio (synthèse vocale du téléphone, pause, verset suivant, vitesse), taille du texte, police, interligne, thème, surlignage en 5 couleurs, favoris, notes, copier, partager, comparer un verset dans toutes les versions, recherche par mot ou par référence. |
| **Méditer** | Méditation du jour, recherche d'un verset à méditer (mot ou référence, thèmes rapides), méditation guidée (tous les champs préremplis à partir du verset, modifiables), méditation personnelle (champs vides), liste de mes méditations. |
| **Profil** | Connexion (Google, Apple sur iPhone, ou profil local), mon activité et progression dans la Bible, mes enregistrements (notes, surlignages, favoris, méditations), partager l'application, à propos, aide, paramètres (thème, langue, lecture, rappel quotidien, effacement des données), vérifier les mises à jour, se déconnecter. |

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

Darby et Martin proviennent du projet ouvert [scrollmapper/bible_databases](https://github.com/scrollmapper/bible_databases). Pour regénérer ou ajouter une version du domaine public :

```bash
node scripts/construire-bible.mjs <id> <fichier-source.json>
```

puis ajouter la version dans `src/data/versions.ts` et ses fichiers dans `src/data/textes.ts`.

Les versions modernes (Segond 21, Parole de Vie, Semeur…) sont protégées par le droit d'auteur. Elles apparaissent dans le sélecteur avec un cadenas et ne doivent être ajoutées qu'avec une licence de l'éditeur.

## Connexion Google : ce qu'il faut fournir

Le bouton « Continuer avec Google » est prêt mais reste désactivé tant que les identifiants OAuth ne sont pas renseignés dans `app.json` :

```json
"extra": { "auth": { "google": { "webClientId": "…", "iosClientId": "…", "androidClientId": "…" } } }
```

1. Créer un projet sur [Google Cloud Console](https://console.cloud.google.com/), configurer l'écran de consentement OAuth.
2. Créer un identifiant client OAuth pour chaque plateforme : Web, iOS (bundle `com.lumiere.meditationbiblique`), Android (package `com.lumiere.meditationbiblique` et empreinte SHA-1 du certificat de signature, visible avec `eas credentials`).
3. Copier les trois identifiants dans `app.json`.

La connexion Apple n'a besoin que d'un compte Apple Developer. Les notes, surlignages et méditations sont stockés sur l'appareil ; la synchronisation entre appareils demandera un service en ligne (par exemple Firebase ou Supabase).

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
