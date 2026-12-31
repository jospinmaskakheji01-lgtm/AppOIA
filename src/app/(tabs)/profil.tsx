import { Image } from 'expo-image';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Text, View } from 'react-native';

import { quand, Stat } from '../../components/activite';
import { Bouton, Carte, Ecran, Groupe, Ligne, Texte } from '../../components/ui';
import { LANGUES } from '../../i18n';
import { useSynchro } from '../../components/synchro';
import { LIEN_APP, partager } from '../../lib/actions';
import { oublierJetons } from '../../lib/google';
import { installerMiseAJour, messageMaj, verifierMiseAJour, versionInstallee } from '../../lib/mise-a-jour';
import { statistiques, useApp } from '../../store/AppProvider';

const pluriel = (n: number, mot: string) => `${n} ${mot}${n > 1 ? 's' : ''}`;

export default function Profil() {
  const { d, palette, t, deconnecter } = useApp();
  const { synchroniser } = useSynchro();
  const u = d.utilisateur;
  const stats = statistiques(d);
  const [maj, setMaj] = useState<string | null>(null);
  const version = versionInstallee();
  const [recherche, setRecherche] = useState(false);

  const verifierMaj = async () => {
    if (recherche) return;
    setRecherche(true);
    setMaj('Recherche en cours sur le Play Store…');
    const r = await verifierMiseAJour();
    setRecherche(false);
    const { titre, texte } = messageMaj(r);
    setMaj(texte);
    if (r.etat === 'disponible' || r.etat === 'telechargee') {
      Alert.alert(titre, texte, [
        { text: 'Plus tard', style: 'cancel' },
        {
          text: r.etat === 'telechargee' ? 'Redémarrer' : 'Mettre à jour',
          onPress: () =>
            installerMiseAJour(r.etat === 'telechargee').catch(() =>
              Alert.alert('Mise à jour', 'Le Play Store n’a pas pu lancer la mise à jour. Ouvre Lumière dans le Play Store et touche « Mettre à jour ».'),
            ),
        },
      ]);
    } else Alert.alert(titre, texte);
  };

  const initiales = (u?.nom ?? '?')
    .split(' ')
    .map((x) => x[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <Ecran>
      <Texte v="titre">{t('profil.titre')}</Texte>

      <Carte>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          {u?.photo ? (
            <Image source={{ uri: u.photo }} style={{ width: 60, height: 60, borderRadius: 30 }} />
          ) : (
            <View style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: palette.primaire, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: palette.primaireTexte, fontSize: 22, fontWeight: '800' }}>{u ? initiales : '🙂'}</Text>
            </View>
          )}
          <View style={{ flex: 1 }}>
            <Texte v="sousTitre">{u?.nom ?? t('profil.invite')}</Texte>
            <Texte v="doux">{u ? u.email ?? (u.fournisseur === 'local' ? 'Profil sur cet appareil' : '') : 'Connecte-toi pour sauvegarder tes données'}</Texte>
          </View>
        </View>
        {!u && <Bouton titre={t('profil.connexion')} icone="log-in-outline" onPress={() => router.push('/profil/connexion')} />}
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
          <Stat icone="flame-outline" valeur={stats.serie} label={t('accueil.serie')} />
          <Stat icone="calendar-outline" valeur={stats.joursActifs} label="jours actifs" />
          <Stat icone="book-outline" valeur={stats.chapitres} label={t('accueil.chapitres')} />
        </View>
      </Carte>

      <Groupe titre="Mon espace">
        <Ligne icone="pulse-outline" titre={t('profil.activite')} sousTitre={`${stats.minutes} min de lecture · ${pluriel(stats.meditations, 'méditation')}`} onPress={() => router.push('/profil/activite')} />
        <Ligne icone="alarm-outline" titre="Programme et rappels" sousTitre="Planifier méditation et lecture" onPress={() => router.push('/planning')} />
        <Ligne
          icone="cloud-upload-outline"
          titre="Sauvegarde Google Drive"
          sousTitre={
            d.sauvegarde.active
              ? d.sauvegarde.erreur === 'reconnexion'
                ? 'Reconnexion à Google nécessaire'
                : d.sauvegarde.derniere
                  ? `Dernière sauvegarde ${quand(d.sauvegarde.derniere)}`
                  : 'Activée'
              : 'Désactivée'
          }
          onPress={() => router.push('/profil/sauvegarde')}
        />
        <Ligne
          icone="bookmark-outline"
          titre={t('profil.enregistrements')}
          sousTitre={`${pluriel(stats.notes, 'note')} · ${pluriel(stats.surlignages, 'surlignage')} · ${pluriel(stats.favoris, 'favori')}`}
          onPress={() => router.push('/profil/enregistrements')}
        />
      </Groupe>

      <Groupe titre="Application">
        <Ligne icone="settings-outline" titre={t('profil.parametres')} onPress={() => router.push('/profil/parametres')} />
        <Ligne icone="language-outline" titre={t('profil.langue')} sousTitre={LANGUES.find((l) => l.id === d.reglages.langue)?.nom} onPress={() => router.push('/profil/parametres')} />
        <Ligne icone="contrast-outline" titre={t('profil.theme')} sousTitre={t(`theme.${d.reglages.theme}`)} onPress={() => router.push('/profil/parametres')} />
        <Ligne icone="cloud-download-outline" titre={t('profil.majs')} sousTitre={maj ?? `Version ${version}`} onPress={verifierMaj} />
        <Ligne
          icone="share-social-outline"
          titre={t('profil.partager')}
          onPress={() => partager(`Je lis la Bible et je médite chaque jour avec cette application. Rejoins-moi ! ${LIEN_APP}`)}
        />
      </Groupe>

      <Groupe titre="Assistance">
        <Ligne icone="help-circle-outline" titre={t('profil.aide')} onPress={() => router.push('/profil/aide')} />
        <Ligne icone="information-circle-outline" titre={t('profil.apropos')} onPress={() => router.push('/profil/a-propos')} />
      </Groupe>

      {u && (
        <Groupe>
          <Ligne
            icone="log-out-outline"
            titre={t('profil.deconnexion')}
            danger
            onPress={async () => {
              // Dernière sauvegarde avant de partir, puis on oublie les jetons Google.
              if (d.sauvegarde.active) await synchroniser();
              await oublierJetons();
              deconnecter();
            }}
          />
        </Groupe>
      )}
    </Ecran>
  );
}
