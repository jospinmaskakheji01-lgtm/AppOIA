import React from 'react';
import { Modal, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useApp } from '../store/AppProvider';
import { BoutonIcone, Texte } from './ui';

/** Feuille qui monte depuis le bas de l'écran. */
export function Feuille({ visible, onClose, titre, children }: { visible: boolean; onClose: () => void; titre: string; children: React.ReactNode }) {
  const { palette } = useApp();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.35)' }} onPress={onClose} />
      <View
        style={{
          backgroundColor: palette.surface,
          borderTopLeftRadius: 22,
          borderTopRightRadius: 22,
          paddingHorizontal: 18,
          paddingTop: 10,
          paddingBottom: insets.bottom + 18,
          maxHeight: '80%',
        }}
      >
        <View style={{ alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: palette.bordure, marginBottom: 8 }} />
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
          <Texte v="sousTitre">{titre}</Texte>
          <BoutonIcone nom="close" label="Fermer" onPress={onClose} />
        </View>
        <ScrollView contentContainerStyle={{ gap: 16, paddingBottom: 6 }}>{children}</ScrollView>
      </View>
    </Modal>
  );
}
