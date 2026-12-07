import * as AppleAuthentication from 'expo-apple-authentication';
import * as Google from 'expo-auth-session/providers/google';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import React, { useEffect, useState } from 'react';
import { Platform, TextInput, View } from 'react-native';

import { Bouton, Carte, Ecran, Texte } from '../../components/ui';
import { useApp } from '../../store/AppProvider';

WebBrowser.maybeCompleteAuthSession();

interface ConfigGoogle {
  webClientId?: string;
  iosClientId?: string;
  androidClientId?: string;
}

const configGoogle = (Constants.expoConfig?.extra?.auth?.google ?? {}) as ConfigGoogle;
const idPlateforme = Platform.select({ ios: configGoogle.iosClientId, android: configGoogle.androidClientId, default: configGoogle.webClientId });
const googleConfigure = !!idPlateforme;

/** Le bouton Google n'est monté que si les identifiants OAuth sont renseignés dans app.json. */
function BoutonGoogle({ onErreur }: { onErreur: (m: string) => void }) {
  const { connecter } = useApp();
  const [requete, reponse, lancer] = Google.useAuthRequest({
    webClientId: configGoogle.webClientId,
    iosClientId: configGoogle.iosClientId,
    androidClientId: configGoogle.androidClientId,
    scopes: ['openid', 'profile', 'email'],
  });

  useEffect(() => {
    if (reponse?.type !== 'success') {
      if (reponse?.type === 'error') onErreur('La connexion Google a échoué. Réessaie.');
      return;
    }
    const jeton = reponse.authentication?.accessToken;
    if (!jeton) return;
    fetch('https://www.googleapis.com/userinfo/v2/me', { headers: { Authorization: `Bearer ${jeton}` } })
      .then((r) => r.json())
      .then((info: { name?: string; email?: string; picture?: string }) => {
        connecter({ nom: info.name ?? info.email ?? 'Utilisateur Google', email: info.email, photo: info.picture, fournisseur: 'google' });
        router.back();
      })
      .catch(() => onErreur('Impossible de récupérer ton profil Google.'));
  }, [reponse, connecter, onErreur]);

  return <Bouton titre="Continuer avec Google" icone="logo-google" desactive={!requete} onPress={() => lancer()} />;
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
        Connecte-toi pour retrouver ton nom sur ton profil. Tes notes, surlignages et méditations restent enregistrés sur ton téléphone, même sans compte.
      </Texte>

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
