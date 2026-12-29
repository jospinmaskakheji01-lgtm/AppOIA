import React from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';

import { essayerVoix, ouvrirReglagesVoix, useVoixFrancaises } from '../lib/audio';
import { useApp } from '../store/AppProvider';
import { Feuille } from './feuille';
import { Bouton, BoutonIcone, Icone, Puce, Texte } from './ui';

export const VITESSES = [0.5, 0.75, 1, 1.25, 1.5, 2];

/**
 * Feuille « Voix et vitesse » : choisir parmi les voix françaises du téléphone
 * et régler la vitesse. Utilisable pendant la lecture : le changement s'entend tout de suite.
 * `pendantLecture` : on n'essaie pas la voix à part (la lecture en cours la fait déjà entendre).
 */
export function FeuilleVoix({ visible, onClose, pendantLecture }: { visible: boolean; onClose: () => void; pendantLecture?: boolean }) {
  const { d, majReglages, palette } = useApp();
  const { voix, recharger } = useVoixFrancaises();
  const r = d.reglages;
  const choisie = voix?.find((v) => v.id === r.voixAudio)?.id ?? voix?.[0]?.id;

  return (
    <Feuille visible={visible} onClose={onClose} titre="Voix et vitesse de lecture">
      <View style={{ gap: 8 }}>
        <Texte v="section">Vitesse</Texte>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {VITESSES.map((v) => (
            <Puce key={v} titre={`${v}×`} actif={r.vitesseAudio === v} onPress={() => majReglages({ vitesseAudio: v })} />
          ))}
        </View>
      </View>

      <View style={{ gap: 8 }}>
        <Texte v="section">Voix française</Texte>
        {voix === null ? (
          <ActivityIndicator color={palette.primaire} />
        ) : voix.length === 0 ? (
          <View style={{ gap: 10 }}>
            <Texte>
              Aucune voix française n’est installée sur ce téléphone. Ouvre les réglages de synthèse vocale, choisis « Synthèse vocale Google », puis installe la langue Français.
            </Texte>
            <Bouton titre="Ouvrir les réglages de voix" icone="settings-outline" variante="plein" onPress={ouvrirReglagesVoix} />
            <Bouton titre="J’ai installé une voix, actualiser" icone="refresh" variante="contour" onPress={recharger} />
          </View>
        ) : (
          voix.map((v) => {
            const actif = v.id === choisie;
            return (
              <Pressable
                key={v.id}
                onPress={() => {
                  majReglages({ voixAudio: v.id });
                  if (!pendantLecture) essayerVoix(v.id, r.vitesseAudio);
                }}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                  padding: 12,
                  borderRadius: 14,
                  borderWidth: 1.5,
                  borderColor: actif ? palette.primaire : palette.bordure,
                }}
              >
                <Icone nom={actif ? 'radio-button-on' : 'radio-button-off'} couleur={actif ? palette.primaire : palette.texteDoux} />
                <View style={{ flex: 1 }}>
                  <Texte style={{ fontWeight: '600' }}>{v.nom}</Texte>
                  <Texte v="petit">{v.detail}</Texte>
                </View>
                {!pendantLecture && <BoutonIcone label="Écouter cette voix" nom="play-circle-outline" couleur={palette.primaire} onPress={() => essayerVoix(v.id, r.vitesseAudio)} />}
              </Pressable>
            );
          })
        )}
        {voix && voix.length > 0 && (
          <Texte v="petit">
            Les voix « avec internet » ont besoin d’une connexion. Pour avoir d’autres voix, installe-les dans les réglages de synthèse vocale du téléphone.
          </Texte>
        )}
        {voix && voix.length > 0 && <Bouton titre="Plus de voix (réglages du téléphone)" icone="settings-outline" variante="contour" onPress={ouvrirReglagesVoix} />}
      </View>
    </Feuille>
  );
}
