import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import React, { useState } from 'react';
import { View } from 'react-native';

import { quand } from '../../components/activite';
import { useSynchro } from '../../components/synchro';
import { Bouton, Carte, Ecran, Groupe, Icone, Interrupteur, Ligne, Texte } from '../../components/ui';
import { supprimerSauvegarde } from '../../lib/drive';
import { googleConfigure, obtenirJeton, useConnexionGoogle } from '../../lib/google';
import { statistiques, useApp } from '../../store/AppProvider';

WebBrowser.maybeCompleteAuthSession();

const CONTENU: [React.ComponentProps<typeof Icone>['nom'], string][] = [
  ['create-outline', 'Notes'],
  ['color-fill-outline', 'Surlignages'],
  ['heart-outline', 'Versets favoris'],
  ['leaf-outline', 'Méditations (du jour et personnelles)'],
  ['time-outline', 'Historique d’activité, temps de lecture, séries de jours'],
  ['book-outline', 'Chapitres lus et progression dans la Bible'],
  ['bookmark-outline', 'Position de lecture'],
  ['settings-outline', 'Paramètres : version, taille, police, thème, langue, audio, programme et rappels'],
];

function BoutonReconnexion({ onFait }: { onFait: () => void }) {
  const { majSauvegarde } = useApp();
  const [erreur, setErreur] = useState<string | null>(null);
  const { pret, lancer } = useConnexionGoogle(() => {
    majSauvegarde({ active: true, erreur: undefined });
    onFait();
  }, setErreur);
  return (
    <View style={{ gap: 6 }}>
      <Bouton titre="Se reconnecter à Google" icone="logo-google" desactive={!pret} onPress={lancer} />
      {erreur && <Texte v="petit">{erreur}</Texte>}
    </View>
  );
}

export default function Sauvegarde() {
  const { d, palette, majSauvegarde } = useApp();
  const { enCours, synchroniser } = useSynchro();
  const [message, setMessage] = useState<string | null>(null);
  const s = d.sauvegarde;
  const google = d.utilisateur?.fournisseur === 'google';
  const stats = statistiques(d);

  const lancerSynchro = async () => {
    setMessage(null);
    const r = await synchroniser();
    setMessage(
      r === 'ok' ? 'Sauvegarde à jour.' : r === 'reconnexion' ? 'Ta session Google a expiré : reconnecte-toi.' : r === 'erreur' ? 'Échec de la sauvegarde. Vérifie ta connexion internet.' : null,
    );
  };

  const effacerDistant = async () => {
    const jeton = await obtenirJeton();
    if (!jeton) return setMessage('Reconnecte-toi à Google pour effacer la sauvegarde.');
    try {
      await supprimerSauvegarde(jeton);
      majSauvegarde({ active: false, derniere: undefined });
      setMessage('La sauvegarde a été effacée de ton Google Drive. Tes données restent sur ce téléphone.');
    } catch {
      setMessage('Impossible d’effacer la sauvegarde pour le moment.');
    }
  };

  return (
    <Ecran avecHaut={false}>
      <Carte>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Icone nom={s.active ? 'cloud-done' : 'cloud-offline-outline'} taille={32} couleur={s.active ? palette.primaire : palette.texteDoux} />
          <View style={{ flex: 1 }}>
            <Texte v="sousTitre">{s.active ? 'Sauvegarde activée' : 'Sauvegarde désactivée'}</Texte>
            <Texte v="doux">
              {!google
                ? 'Connecte-toi avec Google pour sauvegarder.'
                : s.erreur === 'reconnexion'
                  ? 'Ta session Google a expiré.'
                  : s.derniere
                    ? `Dernière sauvegarde ${quand(s.derniere)}${d.utilisateur?.email ? ` sur ${d.utilisateur.email}` : ''}`
                    : 'Pas encore de sauvegarde.'}
            </Texte>
          </View>
        </View>
        {google && s.active && s.erreur !== 'reconnexion' && (
          <Bouton titre={enCours ? 'Sauvegarde en cours…' : 'Sauvegarder maintenant'} icone="sync-outline" desactive={enCours} onPress={lancerSynchro} />
        )}
        {google && s.erreur === 'reconnexion' && googleConfigure && <BoutonReconnexion onFait={lancerSynchro} />}
        {!google && <Bouton titre="Se connecter avec Google" icone="logo-google" onPress={() => router.push('/profil/connexion')} />}
        {message && <Texte v="petit">{message}</Texte>}
      </Carte>

      {google && (
        <Groupe>
          <Ligne
            icone="sync-outline"
            titre="Sauvegarde automatique"
            sousTitre="Après chaque changement et à la fermeture de l’app"
            droite={<Interrupteur valeur={s.active} onChange={(v) => majSauvegarde({ active: v, erreur: undefined })} />}
          />
        </Groupe>
      )}

      <Groupe titre="Ce qui est sauvegardé">
        {CONTENU.map(([icone, texte]) => (
          <Ligne key={texte} icone={icone} titre={texte} />
        ))}
      </Groupe>
      <Texte v="petit">
        Actuellement : {stats.notes} notes, {stats.surlignages} surlignages, {stats.favoris} favoris, {stats.meditations} méditations, {stats.chapitres} chapitres lus, {d.activite.length} événements d’historique.
      </Texte>

      <Carte style={{ backgroundColor: palette.surface2 }}>
        <Texte v="section">Comment ça marche</Texte>
        <Texte v="doux">
          Le fichier de sauvegarde est rangé dans un dossier privé de ton Google Drive, réservé à cette application : il n’apparaît pas dans tes fichiers et l’application n’a accès à rien d’autre dans ton Drive. Sur un nouvel appareil, connecte-toi avec le même compte Google : ta sauvegarde est récupérée et fusionnée avec ce qui s’y trouve déjà.
        </Texte>
      </Carte>

      {google && s.derniere && <Bouton titre="Effacer la sauvegarde de mon Drive" variante="contour" icone="trash-outline" onPress={effacerDistant} />}
    </Ecran>
  );
}
