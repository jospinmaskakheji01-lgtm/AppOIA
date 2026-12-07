import { useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { View } from 'react-native';

import { BoutonIcone, Carte, Ecran, Texte, TexteBiblique } from '../components/ui';
import { livreParId } from '../data/livres';
import { VERSIONS } from '../data/versions';
import { citation, copier } from '../lib/actions';
import { chapitre, formaterRef } from '../lib/bible';
import { useApp } from '../store/AppProvider';

export default function Comparer() {
  const { palette } = useApp();
  const p = useLocalSearchParams<{ livre: string; chapitre: string; verset: string }>();
  const livre = Number(p.livre);
  const ch = Number(p.chapitre);
  const [verset, setVerset] = useState(Number(p.verset));
  const max = chapitre('lsg', livre, ch).length;
  const ref = { livre, chapitre: ch, verset };

  return (
    <Ecran avecHaut={false}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <BoutonIcone label="Verset précédent" nom="chevron-back-circle-outline" taille={30} couleur={palette.primaire} onPress={() => setVerset(Math.max(1, verset - 1))} />
        <Texte v="sousTitre">{formaterRef(ref)}</Texte>
        <BoutonIcone label="Verset suivant" nom="chevron-forward-circle-outline" taille={30} couleur={palette.primaire} onPress={() => setVerset(Math.min(max, verset + 1))} />
      </View>
      {VERSIONS.map((v) => {
        const texte = v.disponible ? chapitre(v.id, livre, ch)[verset - 1] : undefined;
        return (
          <Carte key={v.id} style={!v.disponible ? { opacity: 0.55 } : undefined}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Texte v="section" style={{ color: palette.primaire }}>
                {v.abrev} · {v.nom} {v.annee}
              </Texte>
              {texte ? <BoutonIcone label="Copier" nom="copy-outline" taille={18} onPress={() => copier(citation([ref], v.id))} /> : null}
            </View>
            {v.disponible ? (
              texte ? (
                <TexteBiblique>{texte}</TexteBiblique>
              ) : (
                <Texte v="doux">Ce verset est numéroté autrement dans cette version ({livreParId(livre).nom}).</Texte>
              )
            ) : (
              <Texte v="doux">Version protégée : elle sera disponible lorsqu’une licence aura été obtenue auprès de l’éditeur.</Texte>
            )}
          </Carte>
        );
      })}
    </Ecran>
  );
}
