import { router } from 'expo-router';
import React, { useState } from 'react';
import { View } from 'react-native';

import { quand } from '../../components/activite';
import { Carte, Ecran, Puce, Texte, TexteBiblique, Vide } from '../../components/ui';
import { formaterRef, Ref, refDepuisCle, texteRef } from '../../lib/bible';
import { useApp } from '../../store/AppProvider';
import { couleurSurlignage } from '../../theme/theme';

type Onglet = 'notes' | 'surlignages' | 'favoris' | 'meditations';

export default function Enregistrements() {
  const { d, palette, setPosition } = useApp();
  const [onglet, setOnglet] = useState<Onglet>('notes');
  const version = d.reglages.version;

  const ouvrir = (r: Ref) => {
    setPosition(r.livre, r.chapitre);
    router.navigate({ pathname: '/bible', params: { verset: String(r.verset) } });
  };

  const surlignages = Object.entries(d.surlignages).sort((a, b) => b[1].date - a[1].date);
  const favoris = Object.entries(d.favoris).sort((a, b) => b[1] - a[1]);

  return (
    <Ecran avecHaut={false}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <Puce titre={`Notes (${d.notes.length})`} actif={onglet === 'notes'} onPress={() => setOnglet('notes')} />
        <Puce titre={`Surlignages (${surlignages.length})`} actif={onglet === 'surlignages'} onPress={() => setOnglet('surlignages')} />
        <Puce titre={`Favoris (${favoris.length})`} actif={onglet === 'favoris'} onPress={() => setOnglet('favoris')} />
        <Puce titre={`Méditations (${d.meditations.length})`} actif={onglet === 'meditations'} onPress={() => setOnglet('meditations')} />
      </View>

      {onglet === 'notes' &&
        (d.notes.length === 0 ? (
          <Vide icone="create-outline" texte="Touche un verset dans la Bible puis « Note » pour écrire ta première note." />
        ) : (
          d.notes.map((n) => (
            <Carte key={n.id} onPress={() => router.push({ pathname: '/note', params: { livre: n.ref.livre, chapitre: n.ref.chapitre, verset: n.ref.verset, id: n.id } })}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Texte style={{ fontWeight: '700', color: palette.primaire }}>{formaterRef(n.ref)}</Texte>
                <Texte v="petit">{quand(n.maj)}</Texte>
              </View>
              <Texte>{n.texte}</Texte>
            </Carte>
          ))
        ))}

      {onglet === 'surlignages' &&
        (surlignages.length === 0 ? (
          <Vide icone="color-fill-outline" texte="Touche un verset puis choisis une couleur pour le surligner." />
        ) : (
          surlignages.map(([cle, s]) => {
            const r = refDepuisCle(cle);
            return (
              <Carte key={cle} onPress={() => ouvrir(r)}>
                <Texte style={{ fontWeight: '700', color: palette.primaire }}>{formaterRef(r)}</Texte>
                <TexteBiblique style={{ backgroundColor: couleurSurlignage(s.couleur, palette) }}>{texteRef(r, version)}</TexteBiblique>
              </Carte>
            );
          })
        ))}

      {onglet === 'favoris' &&
        (favoris.length === 0 ? (
          <Vide icone="heart-outline" texte="Ajoute des versets à tes favoris avec le cœur." />
        ) : (
          favoris.map(([cle]) => {
            const r = refDepuisCle(cle);
            return (
              <Carte key={cle} onPress={() => ouvrir(r)}>
                <Texte style={{ fontWeight: '700', color: palette.primaire }}>♥ {formaterRef(r)}</Texte>
                <TexteBiblique>{texteRef(r, version)}</TexteBiblique>
              </Carte>
            );
          })
        ))}

      {onglet === 'meditations' &&
        (d.meditations.length === 0 ? (
          <Vide icone="leaf-outline" texte="Tes méditations enregistrées apparaîtront ici." />
        ) : (
          d.meditations.map((m) => (
            <Carte key={m.id} onPress={() => router.push({ pathname: '/meditation/editer', params: { id: m.id } })}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Texte style={{ fontWeight: '700' }}>{m.champs.titre}</Texte>
                <Texte v="petit">{quand(m.date)}</Texte>
              </View>
              {m.ref && <Texte v="doux">{formaterRef(m.ref)}</Texte>}
            </Carte>
          ))
        ))}
    </Ecran>
  );
}
