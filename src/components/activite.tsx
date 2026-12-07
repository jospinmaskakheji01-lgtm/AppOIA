import React from 'react';
import { View } from 'react-native';

import { formaterRef } from '../lib/bible';
import { Evenement, useApp } from '../store/AppProvider';
import { Icone, NomIcone, Texte } from './ui';

const ICONES: Record<Evenement['type'], NomIcone> = {
  lecture: 'book-outline',
  meditation: 'leaf-outline',
  note: 'create-outline',
  surlignage: 'color-fill-outline',
  favori: 'heart-outline',
  ecoute: 'headset-outline',
};

export function libelleEvenement(e: Evenement): string {
  const ref = e.ref ? formaterRef(e.ref) : '';
  switch (e.type) {
    case 'lecture':
      return e.ref ? `Lecture de ${formaterRef(e.ref).replace(/:\d+$/, '')}` : 'Lecture';
    case 'meditation':
      return `Méditation${e.detail ? ` : ${e.detail}` : ''}${ref ? ` (${ref})` : ''}`;
    case 'note':
      return `Note sur ${ref}`;
    case 'surlignage':
      return `Surlignage de ${ref}`;
    case 'favori':
      return `${ref} ajouté aux favoris`;
    case 'ecoute':
      return `Écoute de ${ref.replace(/:\d+$/, '')}`;
  }
}

export function quand(date: number): string {
  const diff = Date.now() - date;
  const min = Math.round(diff / 60000);
  if (min < 1) return 'à l’instant';
  if (min < 60) return `il y a ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `il y a ${h} h`;
  const j = Math.round(h / 24);
  if (j === 1) return 'hier';
  if (j < 7) return `il y a ${j} jours`;
  return new Date(date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
}

export function LigneActivite({ e }: { e: Evenement }) {
  const { palette } = useApp();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 }}>
      <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: palette.surface2, alignItems: 'center', justifyContent: 'center' }}>
        <Icone nom={ICONES[e.type]} taille={16} couleur={palette.primaire} />
      </View>
      <Texte style={{ flex: 1 }} numberOfLines={1}>
        {libelleEvenement(e)}
      </Texte>
      <Texte v="petit">{quand(e.date)}</Texte>
    </View>
  );
}

const JOURS = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];

export function GraphiqueSemaine({ semaine }: { semaine: { date: Date; minutes: number; chapitres: number; meditations: number }[] }) {
  const { palette } = useApp();
  const valeur = (j: (typeof semaine)[number]) => j.minutes + j.chapitres * 3 + j.meditations * 5;
  const max = Math.max(1, ...semaine.map(valeur));
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: 92, paddingTop: 6 }}>
      {semaine.map((j, i) => {
        const v = valeur(j);
        const aujourdHui = i === semaine.length - 1;
        return (
          <View key={i} style={{ alignItems: 'center', gap: 6, flex: 1 }}>
            <View
              style={{
                width: 18,
                height: Math.max(6, (v / max) * 64),
                borderRadius: 6,
                backgroundColor: v > 0 ? (aujourdHui ? palette.accent : palette.primaire) : palette.surface2,
              }}
            />
            <Texte v="petit" style={aujourdHui ? { color: palette.texte, fontWeight: '700' } : undefined}>
              {JOURS[j.date.getDay()]}
            </Texte>
          </View>
        );
      })}
    </View>
  );
}

export function Stat({ valeur, label, icone }: { valeur: number | string; label: string; icone: NomIcone }) {
  const { palette } = useApp();
  return (
    <View style={{ flex: 1, alignItems: 'flex-start', gap: 4 }}>
      <Icone nom={icone} taille={18} couleur={palette.accent} />
      <Texte style={{ fontSize: 22, fontWeight: '700' }}>{valeur}</Texte>
      <Texte v="petit">{label}</Texte>
    </View>
  );
}
