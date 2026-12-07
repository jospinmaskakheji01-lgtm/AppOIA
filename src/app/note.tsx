import { router, Stack, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { TextInput, View } from 'react-native';

import { Bouton, Carte, Ecran, Texte, TexteBiblique } from '../components/ui';
import { formaterRef, texteRef } from '../lib/bible';
import { useApp } from '../store/AppProvider';

export default function NoteEcran() {
  const { d, palette, enregistrerNote, supprimerNote, t } = useApp();
  const p = useLocalSearchParams<{ livre: string; chapitre: string; verset: string; id?: string }>();
  const ref = { livre: Number(p.livre), chapitre: Number(p.chapitre), verset: Number(p.verset) };
  const existante = p.id
    ? d.notes.find((n) => n.id === p.id)
    : d.notes.find((n) => n.ref.livre === ref.livre && n.ref.chapitre === ref.chapitre && n.ref.verset === ref.verset);
  const [texte, setTexte] = useState(existante?.texte ?? '');

  return (
    <Ecran avecHaut={false}>
      <Stack.Screen options={{ title: `Note · ${formaterRef(ref)}` }} />
      <Carte>
        <Texte v="section">{formaterRef(ref)}</Texte>
        <TexteBiblique>{texteRef(ref, d.reglages.version)}</TexteBiblique>
      </Carte>
      <TextInput
        autoFocus
        multiline
        value={texte}
        onChangeText={setTexte}
        placeholder="Ce que ce verset me dit, une question, une prière…"
        placeholderTextColor={palette.texteDoux}
        textAlignVertical="top"
        style={{ minHeight: 180, backgroundColor: palette.surface, color: palette.texte, borderRadius: 16, padding: 14, fontSize: 16, lineHeight: 23, borderWidth: 1, borderColor: palette.bordure }}
      />
      <View style={{ flexDirection: 'row', gap: 10 }}>
        {existante && (
          <Bouton
            titre={t('commun.supprimer')}
            variante="contour"
            icone="trash-outline"
            onPress={() => {
              supprimerNote(existante.id);
              router.back();
            }}
          />
        )}
        <Bouton
          titre={t('commun.enregistrer')}
          icone="checkmark"
          style={{ flex: 1 }}
          desactive={!texte.trim()}
          onPress={() => {
            enregistrerNote(existante?.ref ?? ref, texte.trim(), existante?.id);
            router.back();
          }}
        />
      </View>
    </Ecran>
  );
}
