import * as AppleAuthentication from 'expo-apple-authentication';
import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import React, { useEffect, useState } from 'react';
import { Platform, TextInput, View } from 'react-native';

import { Bouton, Carte, Ecran, Icone, Texte } from '../../components/ui';
import { googleConfigure, useConnexionGoogle } from '../../lib/google';
import { useApp } from '../../store/AppProvider';

WebBrowser.maybeCompleteAuthSession();

/** Le bouton Google n'est monté que si les identifiants OAuth sont renseignés dans app.json. */
function BoutonGoogle({ onErreur }: { onErreur: (m: string) => void }) {
  const { connecter, majSauvegarde } = useApp();
  const { pret, lancer } = useConnexionGoogle((p) => {
    connecter({ ...p, fournisseur: 'google' });
    // La sauvegarde Drive démarre aussitôt : si une sauvegarde existe déjà
    // (autre appareil), elle est fusionnée avec les données de cet appareil.
    majSauvegarde({ active: true, erreur: undefined });
    router.back();
  }, onErreur);
  return <Bouton titre="Continuer avec Google" icone="logo-google" desactive={!pret} onPress={lancer} />;
}

export default function Connexion() {
  const { palette, connecter } = useApp();
  const [nom, setNom] = useState('');
  const [erreur, setErreur] = useState<string | null>(null);
  const [apple, setApple] = useState(false);

  useEffect(() => {
    if (Platform.OS === 'ios') AppleAuthentication.isAvailableAsync().then(setApple).catch(() => {});
  }, []);

  const connexionApple = async () => {
    try {
      const c = await AppleAuthentication.signInAsync({
        requestedScopes: [AppleAuthentication.AppleAuthenticationScope.FULL_NAME, AppleAuthentication.AppleAuthenticationScope.EMAIL],
      });
      const n = [c.fullName?.givenName, c.fullName?.familyName].filter(Boolean).join(' ');
      connecter({ nom: n || 'Utilisateur Apple', email: c.email ?? undefined, fournisseur: 'apple' });
      router.back();
    } catch {
      // annulé
    }
  };

  return (
    <Ecran avecHaut={false}>
      <Texte v="titre">Bienvenue</Texte>
      <Texte v="doux">
        Connecte-toi pour sauvegarder ton parcours et le retrouver sur tous tes appareils. Sans compte, tout reste enregistré sur ce téléphone.
      </Texte>

      <Carte style={{ backgroundColor: palette.surface2 }}>
        <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
          <Icone nom="cloud-done-outline" couleur={palette.primaire} />
          <Texte style={{ flex: 1, fontWeight: '600' }}>Avec Google, tout est sauvegardé dans ton Google Drive</Texte>
        </View>
        <Texte v="doux">
          Notes, surlignages, favoris, méditations, historique, progression et paramètres sont copiés dans un dossier privé de ton Drive, invisible et réservé à l’application. Sur un autre téléphone, connecte-toi avec le même compte : tout revient automatiquement.
        </Texte>
      </Carte>

      <View style={{ gap: 10 }}>
        {googleConfigure ? (
          <BoutonGoogle onErreur={setErreur} />
        ) : (
          <Bouton titre="Continuer avec Google" icone="logo-google" desactive onPress={() => {}} />
        )}
        {apple && <Bouton titre="Continuer avec Apple" icone="logo-apple" variante="contour" onPress={connexionApple} />}
        {!googleConfigure && (
          <Texte v="petit">
            La connexion Google sera active dès que les identifiants OAuth de l’application auront été ajoutés (voir le README).
          </Texte>
        )}
        {erreur && <Texte v="petit" style={{ color: palette.danger }}>{erreur}</Texte>}
      </View>

      <Carte>
        <Texte v="sousTitre">Ou crée un profil sur cet appareil</Texte>
        <TextInput
          value={nom}
          onChangeText={setNom}
          placeholder="Ton prénom"
          placeholderTextColor={palette.texteDoux}
          style={{ backgroundColor: palette.fond, color: palette.texte, borderRadius: 12, padding: 12, fontSize: 16, borderWidth: 1, borderColor: palette.bordure }}
        />
        <Bouton
          titre="Créer mon profil"
          variante="contour"
          desactive={!nom.trim()}
          onPress={() => {
            connecter({ nom: nom.trim(), fournisseur: 'local' });
            router.back();
          }}
        />
      </Carte>
    </Ecran>
  );
}
