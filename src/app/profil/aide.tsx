import * as Linking from 'expo-linking';
import React, { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Bouton, Carte, Ecran, Icone, Texte } from '../../components/ui';
import { LIEN_CONDITIONS, LIEN_CONFIDENTIALITE, LIEN_DEPOT } from '../../lib/actions';
import { useApp } from '../../store/AppProvider';

const QUESTIONS: [string, string][] = [
  ['Comment surligner un verset ?', 'Dans l’onglet Bible, touche un ou plusieurs versets. Une barre apparaît en bas : choisis une couleur. Touche le rond barré pour retirer le surlignage.'],
  ['Comment prendre une note ?', 'Touche un verset, puis « Note ». Tes notes se retrouvent dans Profil › Mes enregistrements.'],
  ['Comment écouter la Bible ?', 'Touche le casque en haut de l’onglet Bible. La lecture utilise la voix de ton téléphone. Tu peux mettre en pause, passer au verset suivant, changer la vitesse (bouton 1×) et changer de voix (bouton personnage), même pendant la lecture. Si aucune voix française n’est installée, ajoute-la dans les réglages de synthèse vocale du téléphone (Paramètres › Voix et vitesse de lecture).'],
  ['Comment changer de version ?', 'Touche l’abréviation (LSG) en haut de l’onglet Bible. La Louis Segond 1910, la Darby, la Martin, la Crampon, la Perret-Gentil-Rilliet, l’Ostervald 1867 et la Darby révisée sont incluses. Les versions modernes protégées seront ajoutées avec l’accord de leurs éditeurs.'],
  ['Comment comparer un verset ?', 'Touche un verset puis « Comparer » : le verset s’affiche dans toutes les versions disponibles.'],
  ['Comment rechercher un mot ?', 'Touche la loupe. Tu peux taper un mot (les accents ne comptent pas) ou une référence comme « Jean 3:16 ».'],
  ['Qu’est-ce que la méthode OIA ?', 'C’est la méthode O.I.A simplifiée de l’École d’Apollos. Médite d’abord le passage, puis réponds aux questions A (Observation : de qui parle le texte, un exemple, un ordre, une promesse, un avertissement ; Interprétation : ce qu’il révèle de Dieu, la vérité à retenir, d’autres passages) et aux questions B (Application : le plus beau verset, et ce dont Dieu t’invite à te repentir, à croire, à le louer, à lui demander). Termine en priant (prière, proclamations, verset à mémoriser) et en obéissant.'],
  ['Comment faire une méditation ?', 'Dans l’onglet Méditer, choisis la méditation du jour, cherche un verset, ou ouvre une méditation personnelle. Tu peux aussi toucher un verset dans la Bible puis « Méditer ». Les questions de la méthode O.I.A sont vides : tu y réponds toi-même.'],
  ['Mes données sont-elles sauvegardées ?', 'Oui, sur ton téléphone, même hors connexion. Si tu te connectes avec Google, tout est aussi sauvegardé dans ton Google Drive (notes, surlignages, favoris, méditations, historique, progression, paramètres). Sur un autre téléphone, connecte-toi avec le même compte : tout revient automatiquement.'],
];

export default function Aide() {
  const { palette } = useApp();
  const [ouvert, setOuvert] = useState<number | null>(0);
  return (
    <Ecran avecHaut={false}>
      {QUESTIONS.map(([q, r], i) => (
        <Carte key={i}>
          <Pressable onPress={() => setOuvert(ouvert === i ? null : i)} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Texte style={{ flex: 1, fontWeight: '600' }}>{q}</Texte>
            <Icone nom={ouvert === i ? 'chevron-up' : 'chevron-down'} couleur={palette.texteDoux} taille={18} />
          </Pressable>
          {ouvert === i && <Texte v="doux">{r}</Texte>}
        </Carte>
      ))}
      <View style={{ gap: 8, marginTop: 8 }}>
        <Texte v="doux">Une question, une idée ou un problème ?</Texte>
        <Bouton titre="Signaler un problème" icone="chatbubble-ellipses-outline" variante="contour" onPress={() => Linking.openURL(`${LIEN_DEPOT}/issues`)} />
        <Bouton titre="Politique de confidentialité" icone="shield-checkmark-outline" variante="contour" onPress={() => Linking.openURL(LIEN_CONFIDENTIALITE)} />
        <Bouton titre="Conditions d'utilisation" icone="document-text-outline" variante="contour" onPress={() => Linking.openURL(LIEN_CONDITIONS)} />
      </View>
    </Ecran>
  );
}
