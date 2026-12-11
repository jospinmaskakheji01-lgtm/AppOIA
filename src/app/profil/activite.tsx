import React from 'react';
import { View } from 'react-native';

import { GraphiqueSemaine, LigneActivite, Stat } from '../../components/activite';
import { Carte, Ecran, Texte, Vide } from '../../components/ui';
import { LIVRES } from '../../data/livres';
import { statistiques, useApp } from '../../store/AppProvider';

export default function Activite() {
  const { d, palette } = useApp();
  const s = statistiques(d);
  const totalChapitres = LIVRES.reduce((a, l) => a + l.chapitres, 0);
  const progression = s.chapitres / totalChapitres;
  const parTestament = (t: 'AT' | 'NT') => {
    const livres = LIVRES.filter((l) => l.testament === t);
    const total = livres.reduce((a, l) => a + l.chapitres, 0);
    const lus = Object.keys(d.chapitresLus).filter((k) => livres.some((l) => k.startsWith(`${l.id}.`))).length;
    return { lus, total };
  };
  const at = parTestament('AT');
  const nt = parTestament('NT');

  return (
    <Ecran avecHaut={false}>
      <Carte>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Stat icone="flame-outline" valeur={s.serie} label="jours de suite" />
          <Stat icone="calendar-outline" valeur={s.joursActifs} label="jours actifs" />
          <Stat icone="time-outline" valeur={s.minutes} label="minutes" />
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Stat icone="book-outline" valeur={s.chapitres} label="chapitres lus" />
          <Stat icone="leaf-outline" valeur={s.meditations} label="méditations" />
          <Stat icone="create-outline" valeur={s.notes} label="notes" />
        </View>
      </Carte>

      <Carte>
        <Texte v="section">Les 7 derniers jours</Texte>
        <GraphiqueSemaine semaine={s.semaine} />
      </Carte>

      <Carte>
        <Texte v="section">Progression dans la Bible</Texte>
        {[
          ['Toute la Bible', s.chapitres, totalChapitres, progression],
          ['Ancien Testament', at.lus, at.total, at.lus / at.total],
          ['Nouveau Testament', nt.lus, nt.total, nt.lus / nt.total],
        ].map(([nom, lus, total, p]) => (
          <View key={String(nom)} style={{ gap: 6 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Texte>{nom}</Texte>
              <Texte v="doux">
                {lus} / {total} ch. · {Math.round(Number(p) * 1000) / 10} %
              </Texte>
            </View>
            <View style={{ height: 8, borderRadius: 4, backgroundColor: palette.surface2 }}>
              <View style={{ height: 8, borderRadius: 4, width: `${Math.max(Number(p) * 100, 1)}%`, backgroundColor: palette.primaire }} />
            </View>
          </View>
        ))}
      </Carte>

      <Carte>
        <Texte v="section">Historique</Texte>
        {d.activite.length === 0 ? <Vide icone="time-outline" texte="Aucune activité pour l’instant." /> : d.activite.slice(0, 100).map((e, i) => <LigneActivite key={i} e={e} />)}
      </Carte>
    </Ecran>
  );
}
