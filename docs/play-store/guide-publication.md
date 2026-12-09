# Publier Lumière sur le Play Store : guide pas à pas

Ce guide suit l'ordre des écrans de la Play Console. Les textes à copier sont dans [fiche.md](fiche.md) et la politique de confidentialité dans [../confidentialite.html](../confidentialite.html).

> **À savoir avant de commencer.** Un compte développeur **personnel** créé après novembre 2023 doit faire un **test fermé avec au moins 12 testeurs pendant 14 jours d'affilée** avant de pouvoir demander l'accès à la production. Compte donc environ 3 semaines entre le premier envoi et la publication publique. ([aide Google](https://support.google.com/googleplay/android-developer/answer/14151465?hl=fr))

## Étape 1 : la clé d'importation dans GitHub (une seule fois)

Le Play Store exige que chaque fichier envoyé soit signé avec la même « clé d'importation ». Google garde de son côté la clé finale de l'app (Play App Signing) ; si la clé d'importation est perdue, Google peut la remplacer.

1. Ouvre le dépôt AppOIA sur GitHub > **Settings** > **Secrets and variables** > **Actions** > **New repository secret**.
2. Crée deux secrets :
   - `LUMIERE_UPLOAD_KEYSTORE_BASE64` : le fichier de la clé, encodé en base64 ;
   - `LUMIERE_UPLOAD_KEYSTORE_PASSWORD` : son mot de passe.
3. Garde une copie du fichier de la clé (`.jks`) et du mot de passe en lieu sûr (clé USB, gestionnaire de mots de passe).

## Étape 2 : construire l'AAB

1. GitHub > onglet **Actions** > **AAB Play Store** > **Run workflow** (choisir la branche à publier).
2. Il se lance aussi tout seul quand `app.json` change (nouvelle version). Après 15 à 25 minutes, ouvre l'exécution terminée et télécharge l'artefact `Lumiere-<version>-code<n>.aab` (c'est un .zip qui contient l'AAB).
3. À chaque nouvel envoi au Play Store, le `versionCode` de `app.json` doit augmenter (1, 2, 3…). Demande-le simplement à Claude.

## Étape 3 : créer l'app dans la Play Console

[play.google.com/console](https://play.google.com/console) > **Créer une application** :
- Nom : `Lumière : Bible et méditation` ; langue par défaut : Français (France) ;
- Application ; Gratuite ; coche les déclarations.

## Étape 4 : « Configurer votre application » (tableau de bord)

| Rubrique | Réponse |
| --- | --- |
| Politique de confidentialité | `https://jospinmaskakheji01-lgtm.github.io/AppOIA/confidentialite.html` |
| Accès à l'application | Toutes les fonctionnalités sont disponibles sans restriction (la connexion Google est facultative). |
| Annonces | Non, l'app ne contient pas d'annonces. |
| Classification du contenu | Catégorie « Référence, actualités ou éducation » (ou « Toutes les autres catégories »). Réponds **Non** à violence, sexualité, langage grossier, substances, jeux d'argent. Interactions utilisateurs : **Non** (pas de chat ni de partage entre utilisateurs dans l'app). Partage de position : Non. Achats numériques : Non. Résultat attendu : PEGI 3 / Tout public. |
| Public cible | 13 ans et plus (choisir des tranches incluant des moins de 13 ans impose la politique « Familles »). Attrait pour les enfants : Non. |
| Applications d'actualités | Non. |
| Applications de santé | Aucune case. |
| Services financiers, jeux d'argent, gouvernement | Non. |
| Sécurité des données | Voir l'étape 5. |
| Catégorie et coordonnées | Livres et références ; ton e-mail de contact. |
| Fiche Play Store | Textes de `fiche.md`, icône `icone-512.png`, image `presentation-1024x500.png`, captures (étape 6). |

## Étape 5 : Sécurité des données

- **Votre application collecte-t-elle ou partage-t-elle des types de données requis ?** → **Oui** (à cause de la connexion Google facultative).
- **Toutes les données sont-elles chiffrées en transit ?** → Oui.
- **Moyen de demander la suppression des données ?** → Oui : dans l'app (Profil > Paramètres > Effacer toutes mes données, et Profil > Sauvegarde > Effacer la sauvegarde de mon Drive). Si on te demande une URL : la page de confidentialité (section « Suppression de vos données »).
- **Création de compte :** la connexion Google sert seulement à afficher le profil et à la sauvegarde dans le Drive de l'utilisateur ; aucun compte n'est créé sur un serveur.

Types de données à cocher :

| Type | Collectée | Partagée | Facultative | Finalités |
| --- | --- | --- | --- | --- |
| Infos personnelles > Nom | Oui | Non | Oui | Fonctionnalités de l'app, Gestion du compte |
| Infos personnelles > Adresse e-mail | Oui | Non | Oui | Fonctionnalités de l'app, Gestion du compte |
| Photos et vidéos > Photos (photo de profil Google) | Oui | Non | Oui | Fonctionnalités de l'app |
| Activité dans les applications > Autres contenus générés par l'utilisateur (notes, méditations, surlignages) | Oui | Non | Oui | Fonctionnalités de l'app (sauvegarde) |
| Activité dans les applications > Interactions avec l'application (progression, série de jours) | Oui | Non | Oui | Fonctionnalités de l'app (sauvegarde) |

Pour chacun : traitement **non éphémère**, collecte **facultative** (l'utilisateur peut utiliser l'app sans se connecter).

## Étape 6 : captures d'écran

Il en faut au moins 2 (8 au plus), idéalement 4 à 6 : Accueil (verset du jour), lecture de la Bible, lecture audio, méditation O.I.A, journal des méditations, progression. Le plus simple : installe le dernier APK, ouvre chaque écran en thème clair, et fais une capture avec le téléphone (touche marche + volume bas). Évite les barres de notification trop chargées.

## Étape 7 : test fermé (obligatoire pour un compte personnel)

1. **Tester et publier** > **Tests** > **Test fermé** > **Créer un canal** (ou utiliser « Alpha »).
2. **Testeurs** : crée une liste d'adresses Gmail (au moins 12 personnes, par exemple des frères et sœurs de l'église) ou un groupe Google.
3. **Créer une version** : accepte **Play App Signing** (signature par Google), envoie l'AAB, nom de version `2.0.4`, notes de version en français.
4. Envoie la version en examen. Une fois validée, partage le lien d'inscription aux testeurs : ils doivent rester inscrits **14 jours** sans interruption et ouvrir l'app.
5. Après 14 jours : tableau de bord > **Demander l'accès à la production**, puis crée une version en **Production** avec le même AAB (ou un nouveau avec `versionCode` augmenté).

## Étape 8 : garder la connexion Google fonctionnelle

Les versions installées depuis le Play Store sont signées par la clé de Google, pas par la clé de débogage des APK de test.

1. Play Console > **Tester et publier** > **Configuration** > **Intégrité de l'application** > **Signature d'application** : copie l'**empreinte SHA-1 de la clé de signature d'application**.
2. [Google Cloud Console](https://console.cloud.google.com/apis/credentials?project=lumiere-517108) > **Identifiants** : crée un nouvel **ID client OAuth** de type **Android**, nom du package `com.lumiere.meditationbiblique`, avec cette empreinte SHA-1. Envoie l'ID client obtenu à Claude pour qu'il le mette dans l'app si la connexion échoue avec l'ID actuel.
3. **Écran de consentement OAuth** (Google Auth Platform > Audience) : passe l'état de publication de **Test** à **En production**. En mode Test, seuls les testeurs déclarés peuvent se connecter et la connexion expire au bout de 7 jours. Les autorisations demandées (profil, e-mail, `drive.appdata`) ne sont pas « sensibles » : pas de validation lourde par Google.
4. Teste la connexion Google et la sauvegarde avec la version du test fermé avant la production.
