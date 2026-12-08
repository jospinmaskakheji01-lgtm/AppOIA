import { router } from 'expo-router';
import React from 'react';
import { Pressable, Text, View } from 'react-native';

import { Carte, Ecran, Icone, Puce, Texte, TexteBiblique, Vide } from '../../components/ui';
import { quand } from '../../components/activite';
import { genererMeditation, migrerChamps, resumeMeditation } from '../../data/meditations';
import { VERSETS_DU_JOUR, versetDuJour } from '../../data/versets-du-jour';
import { formaterRef, hacher, texteRef } from '../../lib/bible';
import { jourCle, useApp } from '../../store/AppProvider';

const THEMES_RAPIDES = ['paix', 'force', 'pardon', 'amour', 'espérance', 'prière', 'joie', 'sagesse', 'confiance'];

export default function Mediter() {
  const { d, palette, t } = useApp();
  const vdj = versetDuJour();
  const version = d.reglages.version;
  const med = genererMeditation(vdj.ref, version);
  const faiteAujourdhui = d.meditations.some((m) => m.type === 'jour' && jourCle(new Date(m.date)) === jourCle());

  const ouvrir = (mode: 'jour' | 'generee' | 'perso', ref?: { livre: number; chapitre: number; verset: number; fin?: number }) =>
    router.push({
      pathname: '/meditation/editer',
      params: ref ? { mode, livre: ref.livre, chapitre: ref.chapitre, verset: ref.verset, fin: ref.fin ?? '' } : { mode },
    });

  // Un verset au hasard parmi la sélection, différent du verset du jour.
  const auHasard = () => {
    const i = hacher(String(Date.now())) % VERSETS_DU_JOUR.length;
    ouvrir('generee', VERSETS_DU_JOUR[i].ref);
  };

  return (
    <Ecran>
      <Texte v="titre">{t('mediter.titre')}</Texte>

      <Carte onPress={() => ouvrir('jour', vdj.ref)} style={{ borderColor: palette.accent, borderWidth: 1.5 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Icone nom="sunny-outline" couleur={palette.accent} />
          <Texte v="section" style={{ flex: 1 }}>{t('mediter.duJour')}</Texte>
          {faiteAujourdhui && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Icone nom="checkmark-circle" taille={16} couleur={palette.primaire} />
              <Texte v="petit" style={{ color: palette.primaire }}>Faite</Texte>
            </View>
          )}
        </View>
        <Texte v="sousTitre">{med.titre}</Texte>
        <TexteBiblique numberOfLines={3}>« {texteRef(vdj.ref, version)} »</TexteBiblique>
        <Texte v="doux">{formaterRef(vdj.ref)}</Texte>
        <Texte v="doux" numberOfLines={2}>{med.i_verite}</Texte>
        <Text style={{ color: palette.primaire, fontWeight: '700' }}>Commencer la méditation →</Text>
      </Carte>

      <Pressable
        onPress={() => router.push({ pathname: '/recherche', params: { but: 'mediter' } })}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, borderRadius: 14, backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.bordure }}
      >
        <Icone nom="search" couleur={palette.texteDoux} />
        <Texte v="doux">{t('mediter.chercher')}</Texte>
      </Pressable>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {THEMES_RAPIDES.map((th) => (
          <Puce key={th} titre={th} onPress={() => router.push({ pathname: '/recherche', params: { but: 'mediter', q: th } })} />
        ))}
      </View>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Carte style={{ flex: 1 }} onPress={auHasard}>
          <Icone nom="sparkles-outline" couleur={palette.primaire} taille={26} />
          <Texte v="sousTitre">{t('mediter.generee')}</Texte>
          <Texte v="doux">{t('mediter.genereeAide')}</Texte>
        </Carte>
        <Carte style={{ flex: 1 }} onPress={() => ouvrir('perso')}>
          <Icone nom="create-outline" couleur={palette.primaire} taille={26} />
          <Texte v="sousTitre">{t('mediter.perso')}</Texte>
          <Texte v="doux">{t('mediter.persoAide')}</Texte>
        </Carte>
      </View>

      <Texte v="section" style={{ marginTop: 6 }}>{t('mediter.mes')}</Texte>
      {d.meditations.length === 0 ? (
        <Carte>
          <Vide icone="leaf-outline" texte={t('mediter.aucune')} />
        </Carte>
      ) : (
        d.meditations.slice(0, 20).map((m) => (
          <Carte key={m.id} onPress={() => router.push({ pathname: '/meditation/editer', params: { id: m.id } })}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10 }}>
              <Texte style={{ fontWeight: '700', flex: 1 }} numberOfLines={1}>
                {m.champs.titre || 'Méditation sans titre'}
              </Texte>
              <Texte v="petit">{quand(m.date)}</Texte>
            </View>
            <Texte v="doux" numberOfLines={2}>
              {m.ref ? `${formaterRef(m.ref)} · ` : ''}
              {m.type === 'perso' ? 'Personnelle' : m.type === 'jour' ? 'Du jour' : 'Guidée'}
              {resumeMeditation(migrerChamps(m.champs)) ? ` · ${resumeMeditation(migrerChamps(m.champs))}` : ''}
            </Texte>
          </Carte>
        ))
      )}
    </Ecran>
  );
}
