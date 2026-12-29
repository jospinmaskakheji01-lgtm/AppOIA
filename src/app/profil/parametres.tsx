import { router } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Platform, Pressable, Text, View } from 'react-native';

import { FeuilleVoix } from '../../components/choix-voix';
import { FeuilleAffichage, FeuilleVersions } from '../../components/reglages-lecture';
import { Bouton, Ecran, Groupe, Interrupteur, Ligne, Puce, Texte } from '../../components/ui';
import { versionParId } from '../../data/versions';
import { LANGUES } from '../../i18n';
import { annulerRappel, programmerRappel } from '../../lib/rappels';
import { useApp } from '../../store/AppProvider';
import { ChoixTheme, policeParId } from '../../theme/theme';

export default function Parametres() {
  const { d, palette, t, majReglages, effacerTout } = useApp();
  const r = d.reglages;
  const [affichage, setAffichage] = useState(false);
  const [versions, setVersions] = useState(false);
  const [voixOuverte, setVoixOuverte] = useState(false);
  const [info, setInfo] = useState<string | null>(null);
  const themes: ChoixTheme[] = ['systeme', 'clair', 'sombre', 'sepia'];

  const changerRappel = async (actif: boolean, heure = r.rappel.heure) => {
    if (actif) {
      const ok = await programmerRappel(heure, 0);
      if (!ok) {
        setInfo(Platform.OS === 'web' ? 'Les rappels sont disponibles sur téléphone.' : 'Autorise les notifications dans les réglages du téléphone.');
        majReglages({ rappel: { ...r.rappel, actif: false } });
        return;
      }
      setInfo(null);
    } else await annulerRappel();
    majReglages({ rappel: { actif, heure, minute: 0 } });
  };

  const confirmerEffacement = () => {
    if (Platform.OS === 'web') {
      effacerTout();
      return;
    }
    Alert.alert('Effacer mes données ?', 'Notes, surlignages, favoris, méditations et historique seront supprimés de cet appareil.', [
      { text: t('commun.annuler'), style: 'cancel' },
      { text: t('commun.supprimer'), style: 'destructive', onPress: effacerTout },
    ]);
  };

  return (
    <Ecran avecHaut={false}>
      <Texte v="section">{t('profil.theme')}</Texte>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        {themes.map((th) => {
          const couleurs: Record<ChoixTheme, [string, string]> = {
            systeme: ['#FFFFFF', '#1B2029'],
            clair: ['#FFFFFF', '#FFFFFF'],
            sombre: ['#1B2029', '#1B2029'],
            sepia: ['#FBF4E6', '#FBF4E6'],
          };
          const [a, b] = couleurs[th];
          const actif = r.theme === th;
          return (
            <Pressable key={th} onPress={() => majReglages({ theme: th })} style={{ flex: 1, alignItems: 'center', gap: 6 }}>
              <View style={{ width: '100%', height: 64, borderRadius: 14, overflow: 'hidden', flexDirection: 'row', borderWidth: actif ? 2.5 : 1, borderColor: actif ? palette.primaire : palette.bordure }}>
                <View style={{ flex: 1, backgroundColor: a }} />
                <View style={{ flex: 1, backgroundColor: b }} />
              </View>
              <Text style={{ color: actif ? palette.primaire : palette.texte, fontWeight: actif ? '700' : '400' }}>{t(`theme.${th}`)}</Text>
            </Pressable>
          );
        })}
      </View>

      <Texte v="section">{t('profil.langue')}</Texte>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {LANGUES.map((l) => (
          <Puce key={l.id} titre={l.nom} actif={r.langue === l.id} onPress={() => majReglages({ langue: l.id })} />
        ))}
      </View>
      <Texte v="petit">La langue change l’interface. Le texte biblique reste celui de la version choisie.</Texte>

      <Groupe titre="Lecture">
        <Ligne icone="library-outline" titre="Version par défaut" sousTitre={`${versionParId(r.version).nom} (${versionParId(r.version).abrev})`} onPress={() => setVersions(true)} />
        <Ligne icone="text-outline" titre="Taille et police" sousTitre={`${r.taille} pt · ${policeParId(r.police).nom}`} onPress={() => setAffichage(true)} />
        <Ligne
          icone="mic-outline"
          titre="Voix et vitesse de lecture"
          sousTitre={`Vitesse ${r.vitesseAudio}× · choisir une voix française`}
          onPress={() => setVoixOuverte(true)}
        />
      </Groupe>

      <Groupe titre="Rappel quotidien">
        <Ligne icone="notifications-outline" titre="Me rappeler de lire et méditer" droite={<Interrupteur valeur={r.rappel.actif} onChange={(v) => changerRappel(v)} />} />
        {r.rappel.actif && (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, padding: 14 }}>
            {[6, 7, 8, 12, 18, 21].map((h) => (
              <Puce key={h} titre={`${h}h00`} actif={r.rappel.heure === h} onPress={() => changerRappel(true, h)} />
            ))}
          </View>
        )}
      </Groupe>
      {info && <Texte v="petit" style={{ color: palette.danger }}>{info}</Texte>}

      <Groupe titre="Données">
        <Ligne icone="phone-portrait-outline" titre="Stockage" sousTitre="Tes données sont enregistrées sur cet appareil, sans connexion internet." />
        <Ligne icone="cloud-upload-outline" titre="Sauvegarde Google Drive" sousTitre={d.sauvegarde.active ? 'Activée' : 'Désactivée'} onPress={() => router.push('/profil/sauvegarde')} />
      </Groupe>
      <Bouton titre="Effacer toutes mes données" variante="contour" icone="trash-outline" onPress={confirmerEffacement} />

      <FeuilleAffichage visible={affichage} onClose={() => setAffichage(false)} />
      <FeuilleVersions visible={versions} onClose={() => setVersions(false)} />
      <FeuilleVoix visible={voixOuverte} onClose={() => setVoixOuverte(false)} />
    </Ecran>
  );
}
