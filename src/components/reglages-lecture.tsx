import React from 'react';
import { Pressable, Text, View } from 'react-native';

import { VERSIONS } from '../data/versions';
import { useApp } from '../store/AppProvider';
import { ChoixTheme, POLICES } from '../theme/theme';
import { Feuille } from './feuille';
import { BoutonIcone, Icone, Interrupteur, Puce, Texte } from './ui';

export function FeuilleAffichage({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { d, majReglages, palette, t } = useApp();
  const r = d.reglages;
  const themes: ChoixTheme[] = ['systeme', 'clair', 'sombre', 'sepia'];
  return (
    <Feuille visible={visible} onClose={onClose} titre={t('bible.affichage')}>
      <View style={{ gap: 8 }}>
        <Texte v="section">{t('bible.taille')}</Texte>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <BoutonIcone label="Plus petit" nom="remove-circle-outline" taille={30} couleur={palette.primaire} onPress={() => majReglages({ taille: Math.max(13, r.taille - 1) })} />
          <View style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: palette.surface2 }}>
            <View style={{ width: `${((r.taille - 13) / (32 - 13)) * 100}%`, height: 6, borderRadius: 3, backgroundColor: palette.primaire }} />
          </View>
          <BoutonIcone label="Plus grand" nom="add-circle-outline" taille={30} couleur={palette.primaire} onPress={() => majReglages({ taille: Math.min(32, r.taille + 1) })} />
          <Texte style={{ width: 28, textAlign: 'right' }}>{r.taille}</Texte>
        </View>
      </View>
      <View style={{ gap: 8 }}>
        <Texte v="section">{t('bible.police')}</Texte>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {POLICES.map((p) => (
            <Pressable
              key={p.id}
              onPress={() => majReglages({ police: p.id })}
              style={{
                paddingHorizontal: 14,
                paddingVertical: 10,
                borderRadius: 12,
                borderWidth: 1.5,
                borderColor: r.police === p.id ? palette.primaire : palette.bordure,
                backgroundColor: palette.surface,
              }}
            >
              <Text style={{ fontFamily: p.famille, fontSize: 17, color: palette.texte }}>Aa · {p.nom}</Text>
            </Pressable>
          ))}
        </View>
      </View>
      <View style={{ gap: 8 }}>
        <Texte v="section">Interligne</Texte>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {[
            [1.35, 'Serré'],
            [1.6, 'Normal'],
            [1.9, 'Aéré'],
          ].map(([v, l]) => (
            <Puce key={String(v)} titre={String(l)} actif={r.interligne === v} onPress={() => majReglages({ interligne: Number(v) })} />
          ))}
        </View>
      </View>
      <View style={{ gap: 8 }}>
        <Texte v="section">{t('profil.theme')}</Texte>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          {themes.map((th) => (
            <Puce key={th} titre={t(`theme.${th}`)} actif={r.theme === th} onPress={() => majReglages({ theme: th })} />
          ))}
        </View>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Texte>Numéros de versets</Texte>
        <Interrupteur valeur={r.numeros} onChange={(v) => majReglages({ numeros: v })} />
      </View>
    </Feuille>
  );
}

export function FeuilleVersions({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { d, majReglages, palette, t } = useApp();
  return (
    <Feuille visible={visible} onClose={onClose} titre={t('bible.version')}>
      {VERSIONS.map((v) => {
        const actif = d.reglages.version === v.id;
        return (
          <Pressable
            key={v.id}
            disabled={!v.disponible}
            onPress={() => {
              majReglages({ version: v.id });
              onClose();
            }}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
              padding: 12,
              borderRadius: 14,
              borderWidth: 1.5,
              borderColor: actif ? palette.primaire : palette.bordure,
              opacity: v.disponible ? 1 : 0.55,
            }}
          >
            <View style={{ width: 48, height: 48, borderRadius: 12, backgroundColor: palette.surface2, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontWeight: '800', color: palette.primaire }}>{v.abrev}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Texte style={{ fontWeight: '600' }}>
                {v.nom} ({v.annee})
              </Texte>
              <Texte v="petit">{v.disponible ? v.description : `${t('bible.licence')} · ${v.description}`}</Texte>
            </View>
            {actif ? <Icone nom="checkmark-circle" couleur={palette.primaire} /> : !v.disponible ? <Icone nom="lock-closed-outline" couleur={palette.texteDoux} /> : null}
          </Pressable>
        );
      })}
    </Feuille>
  );
}
