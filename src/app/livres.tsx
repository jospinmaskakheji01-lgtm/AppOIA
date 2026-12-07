import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import { Puce, Texte } from '../components/ui';
import { LIVRES } from '../data/livres';
import { analyserRef } from '../lib/bible';
import { useApp } from '../store/AppProvider';

export default function Livres() {
  const { d, palette, t, setPosition } = useApp();
  const [testament, setTestament] = useState<'AT' | 'NT'>(d.position.livre >= 40 ? 'NT' : 'AT');
  const [ouvert, setOuvert] = useState<number | null>(d.position.livre);
  const [saisie, setSaisie] = useState('');
  const [erreur, setErreur] = useState(false);

  const aller = (livre: number, chapitre: number, verset?: number) => {
    setPosition(livre, chapitre);
    router.dismissTo({ pathname: '/bible', params: verset && verset > 1 ? { verset: String(verset) } : {} });
  };

  const valider = () => {
    const r = analyserRef(saisie);
    if (!r) return setErreur(true);
    aller(r.livre, r.chapitre, r.verset);
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: palette.fond }} contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
      <TextInput
        value={saisie}
        onChangeText={(s) => {
          setSaisie(s);
          setErreur(false);
        }}
        onSubmitEditing={valider}
        placeholder="Aller à… (ex. Jean 3:16, Ps 23)"
        placeholderTextColor={palette.texteDoux}
        returnKeyType="go"
        style={{ backgroundColor: palette.surface, color: palette.texte, borderRadius: 14, padding: 14, fontSize: 16, borderWidth: 1, borderColor: erreur ? palette.danger : palette.bordure }}
      />
      {erreur && <Texte v="petit" style={{ color: palette.danger }}>Référence introuvable. Essaie par exemple « Romains 8:28 ».</Texte>}
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Puce titre={t('bible.at')} actif={testament === 'AT'} onPress={() => setTestament('AT')} />
        <Puce titre={t('bible.nt')} actif={testament === 'NT'} onPress={() => setTestament('NT')} />
      </View>
      <View style={{ backgroundColor: palette.surface, borderRadius: 16, borderWidth: 0.5, borderColor: palette.bordure, overflow: 'hidden' }}>
        {LIVRES.filter((l) => l.testament === testament).map((l, i) => (
          <View key={l.id} style={i > 0 ? { borderTopWidth: 0.5, borderTopColor: palette.bordure } : undefined}>
            <Pressable
              onPress={() => (l.chapitres === 1 ? aller(l.id, 1) : setOuvert(ouvert === l.id ? null : l.id))}
              style={{ flexDirection: 'row', justifyContent: 'space-between', padding: 14 }}
            >
              <Text style={{ color: d.position.livre === l.id ? palette.primaire : palette.texte, fontSize: 16, fontWeight: d.position.livre === l.id ? '700' : '400' }}>{l.nom}</Text>
              <Texte v="petit">{l.chapitres} ch.</Texte>
            </Pressable>
            {ouvert === l.id && l.chapitres > 1 && (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: 14, paddingBottom: 14 }}>
                {Array.from({ length: l.chapitres }, (_, c) => {
                  const actuel = d.position.livre === l.id && d.position.chapitre === c + 1;
                  const lu = d.chapitresLus[`${l.id}.${c + 1}`];
                  return (
                    <Pressable
                      key={c}
                      onPress={() => aller(l.id, c + 1)}
                      style={{
                        width: 46,
                        height: 42,
                        borderRadius: 10,
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: actuel ? palette.primaire : lu ? palette.surface2 : palette.fond,
                        borderWidth: 1,
                        borderColor: actuel ? palette.primaire : palette.bordure,
                      }}
                    >
                      <Text style={{ color: actuel ? palette.primaireTexte : palette.texte, fontWeight: '600' }}>{c + 1}</Text>
                    </Pressable>
                  );
                })}
              </View>
            )}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}
