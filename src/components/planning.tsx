import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { AppState, Platform, Pressable, Text, View } from 'react-native';

import { livreParId } from '../data/livres';
import { Creneau, Faits, heureTexte, INITIALES_JOURS, Jour, NOMS_JOURS, ORDRE_JOURS, SEMAINE, TOUS_LES_JOURS, WEEK_END } from '../lib/planning';
import { reprogrammer } from '../lib/rappels';
import { Donnees, jourCle, useApp } from '../store/AppProvider';
import { BoutonIcone, Puce, Texte } from './ui';

/** Ce qui a déjà été fait aujourd'hui (méditation, objectif de lecture atteint). */
export function faitsDuJour(d: Donnees): Faits {
  const jour = jourCle();
  const j = d.jours[jour];
  return {
    jour,
    meditation: (j?.meditations ?? 0) > 0,
    lecture: (j?.chapitres ?? 0) >= d.reglages.planning.lecture.chapitres,
  };
}

/**
 * Tient les rappels du téléphone à jour : à chaque changement du programme,
 * dès qu'une méditation ou la lecture du jour est faite (le rappel du jour
 * saute), et au retour dans l'application.
 */
export function RappelsPlanifies() {
  const { d, pret } = useApp();
  const [reveil, setReveil] = useState(0);
  const faits = faitsDuJour(d);
  const pos = d.position;
  const passage = `${livreParId(pos.livre).nom} ${pos.chapitre}`;
  const cle = JSON.stringify([d.reglages.planning, faits, passage, reveil]);

  useEffect(() => {
    if (Platform.OS === 'web') return;
    const s = AppState.addEventListener('change', (etat) => {
      if (etat === 'active') setReveil((n) => n + 1);
    });
    return () => s.remove();
  }, []);

  useEffect(() => {
    if (!pret || Platform.OS === 'web') return;
    const t = setTimeout(() => {
      reprogrammer(d.reglages.planning, faits, passage).catch(() => {});
    }, 1500);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cle, pret]);

  return null;
}

/** Toucher un rappel ouvre l'écran correspondant (méditation ou Bible). */
export function OuvertureRappel() {
  return Platform.OS === 'web' ? null : <OuvertureRappelNatif />;
}

function OuvertureRappelNatif() {
  const reponse = Notifications.useLastNotificationResponse();
  const traitee = useRef<string | null>(null);
  useEffect(() => {
    if (!reponse || reponse.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) return;
    const id = reponse.notification.request.identifier;
    if (traitee.current === id) return;
    traitee.current = id;
    const url = reponse.notification.request.content.data?.url;
    if (url === '/mediter' || url === '/bible') {
      setTimeout(() => router.navigate(url), 300);
    }
    Notifications.clearLastNotificationResponseAsync().catch(() => {});
  }, [reponse]);
  return null;
}

/** Choix de l'heure : heures et minutes avec − / +, et quelques heures habituelles. */
export function SelecteurHeure({ valeur, onChange, suggestions }: { valeur: { heure: number; minute: number }; onChange: (h: number, m: number) => void; suggestions: [number, number][] }) {
  const { palette } = useApp();
  const changer = (dh: number, dm: number) => {
    let total = valeur.heure * 60 + valeur.minute + dh * 60 + dm;
    total = ((total % 1440) + 1440) % 1440;
    onChange(Math.floor(total / 60), total % 60);
  };
  const bloc = (v: number, moins: () => void, plus: () => void, label: string) => (
    <View style={{ alignItems: 'center' }}>
      <BoutonIcone nom="chevron-up" label={`Augmenter les ${label}`} onPress={plus} couleur={palette.primaire} taille={26} />
      <Text style={{ fontSize: 40, fontWeight: '700', color: palette.texte, fontVariant: ['tabular-nums'], minWidth: 64, textAlign: 'center' }}>{String(v).padStart(2, '0')}</Text>
      <BoutonIcone nom="chevron-down" label={`Diminuer les ${label}`} onPress={moins} couleur={palette.primaire} taille={26} />
    </View>
  );
  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
        {bloc(valeur.heure, () => changer(-1, 0), () => changer(1, 0), 'heures')}
        <Text style={{ fontSize: 40, fontWeight: '700', color: palette.texte }}>:</Text>
        {bloc(valeur.minute, () => changer(0, -5), () => changer(0, 5), 'minutes')}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
        {suggestions.map(([h, m]) => (
          <Puce key={`${h}:${m}`} titre={heureTexte({ heure: h, minute: m })} actif={valeur.heure === h && valeur.minute === m} onPress={() => onChange(h, m)} />
        ))}
      </View>
    </View>
  );
}

/** Choix des jours de la semaine. */
export function SelecteurJours({ jours, onChange }: { jours: Jour[]; onChange: (j: Jour[]) => void }) {
  const { palette } = useApp();
  const basculer = (j: Jour) => onChange(jours.includes(j) ? jours.filter((x) => x !== j) : [...jours, j].sort() as Jour[]);
  const egal = (a: Jour[]) => a.length === jours.length && a.every((x) => jours.includes(x));
  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        {ORDRE_JOURS.map((j) => {
          const actif = jours.includes(j);
          return (
            <Pressable
              key={j}
              onPress={() => basculer(j)}
              accessibilityLabel={NOMS_JOURS[j]}
              accessibilityState={{ selected: actif }}
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                alignItems: 'center',
                justifyContent: 'center',
                borderWidth: 1,
                borderColor: actif ? palette.primaire : palette.bordure,
                backgroundColor: actif ? palette.primaire : palette.surface,
              }}
            >
              <Text style={{ color: actif ? palette.primaireTexte : palette.texte, fontWeight: '700' }}>{INITIALES_JOURS[j]}</Text>
            </Pressable>
          );
        })}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <Puce titre="Tous les jours" actif={egal(TOUS_LES_JOURS)} onPress={() => onChange(TOUS_LES_JOURS)} />
        <Puce titre="Lun. à ven." actif={egal(SEMAINE)} onPress={() => onChange(SEMAINE)} />
        <Puce titre="Week-end" actif={egal(WEEK_END)} onPress={() => onChange(WEEK_END)} />
      </View>
      {jours.length === 0 && <Texte v="petit" style={{ color: palette.danger }}>Choisis au moins un jour.</Texte>}
    </View>
  );
}

export type { Creneau };
