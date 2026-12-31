import React, { useEffect, useState } from 'react';
import { Platform, View } from 'react-native';

import { faitsDuJour, SelecteurHeure, SelecteurJours } from '../components/planning';
import { Bouton, Carte, Ecran, Groupe, Icone, Interrupteur, Ligne, Puce, Texte } from '../components/ui';
import { auMoinsUnRappel, Creneau, Planning, prochainTexte, TypeRappel } from '../lib/planning';
import { autorisationAccordee, demanderAutorisation, ouvrirReglagesTelephone, rappelDEssai } from '../lib/rappels';
import { useApp } from '../store/AppProvider';

const SUGGESTIONS: Record<TypeRappel, [number, number][]> = {
  meditation: [[5, 30], [6, 0], [6, 30], [7, 0], [12, 0], [21, 0]],
  lecture: [[6, 0], [7, 0], [12, 30], [19, 0], [20, 0], [21, 30]],
};

export default function EcranPlanning() {
  const { d, palette, majReglages } = useApp();
  const p = d.reglages.planning;
  const faits = faitsDuJour(d);
  const [refus, setRefus] = useState(false);
  const [essai, setEssai] = useState<string | null>(null);

  useEffect(() => {
    if (auMoinsUnRappel(p)) autorisationAccordee().then((ok) => setRefus(!ok && Platform.OS !== 'web'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const maj = (q: Partial<Planning>) => majReglages({ planning: { ...p, ...q } });
  const majCreneau = (type: TypeRappel, c: Partial<Creneau> & { chapitres?: number }) => maj({ [type]: { ...p[type], ...c } } as Partial<Planning>);

  const activer = async (type: TypeRappel, actif: boolean) => {
    if (actif && Platform.OS !== 'web') {
      const ok = await demanderAutorisation();
      setRefus(!ok);
    }
    majCreneau(type, { actif });
  };

  const essayer = async (type: TypeRappel) => {
    const ok = await rappelDEssai(type);
    setEssai(ok ? 'Un rappel d’essai va arriver dans 5 secondes.' : Platform.OS === 'web' ? 'Les rappels marchent sur téléphone.' : 'Les notifications sont bloquées pour Lumière.');
    if (!ok && Platform.OS !== 'web') setRefus(true);
  };

  const bloc = (type: TypeRappel) => {
    const c = p[type];
    const med = type === 'meditation';
    const prochain = prochainTexte(c, faits[type]);
    return (
      <Carte>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: palette.surface2, alignItems: 'center', justifyContent: 'center' }}>
            <Icone nom={med ? 'leaf-outline' : 'book-outline'} couleur={palette.primaire} />
          </View>
          <View style={{ flex: 1 }}>
            <Texte v="sousTitre">{med ? 'Méditation' : 'Lecture biblique'}</Texte>
            <Texte v="doux">{med ? 'Un moment pour méditer avec la méthode OIA' : 'Ton temps de lecture de la Bible'}</Texte>
          </View>
          <Interrupteur valeur={c.actif} onChange={(v) => activer(type, v)} />
        </View>
        {c.actif && (
          <View style={{ gap: 14, marginTop: 4 }}>
            <Texte v="section">À quelle heure ?</Texte>
            <SelecteurHeure valeur={c} suggestions={SUGGESTIONS[type]} onChange={(heure, minute) => majCreneau(type, { heure, minute })} />
            <Texte v="section">Quels jours ?</Texte>
            <SelecteurJours jours={c.jours} onChange={(jours) => majCreneau(type, { jours })} />
            {!med && (
              <>
                <Texte v="section">Objectif par jour</Texte>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Puce key={n} titre={n > 1 ? `${n} chapitres` : '1 chapitre'} actif={p.lecture.chapitres === n} onPress={() => majCreneau('lecture', { chapitres: n })} />
                  ))}
                </View>
              </>
            )}
            {prochain && (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Icone nom="notifications-outline" taille={16} couleur={palette.primaire} />
                <Texte v="doux" style={{ flex: 1 }}>
                  {faits[type] ? 'Déjà fait aujourd’hui. ' : ''}
                  {prochain}
                </Texte>
              </View>
            )}
            <Bouton titre="Essayer ce rappel" variante="texte" icone="play-circle-outline" onPress={() => essayer(type)} style={{ alignSelf: 'flex-start' }} />
          </View>
        )}
      </Carte>
    );
  };

  return (
    <Ecran avecHaut={false}>
      <Texte v="doux">
        Choisis quand tu veux méditer et lire la Bible. Lumière te le rappellera à l’heure prévue, et ne te dérangera pas si c’est déjà fait ce jour-là.
      </Texte>

      {refus && (
        <Carte style={{ borderColor: palette.danger }}>
          <Texte style={{ color: palette.danger, fontWeight: '700' }}>Les notifications sont bloquées</Texte>
          <Texte v="doux">Pour recevoir tes rappels, autorise les notifications de Lumière dans les réglages du téléphone.</Texte>
          <Bouton titre="Ouvrir les réglages" variante="contour" icone="settings-outline" onPress={ouvrirReglagesTelephone} />
        </Carte>
      )}
      {Platform.OS === 'web' && <Texte v="petit">Les rappels fonctionnent dans l’application Android.</Texte>}

      {bloc('meditation')}
      {bloc('lecture')}

      <Groupe titre="Options">
        <Ligne
          icone="alarm-outline"
          titre="Me relancer si ce n’est pas fait"
          sousTitre="Un second rappel deux heures plus tard (jusqu’à 22h30)"
          droite={<Interrupteur valeur={p.relance} onChange={(relance) => maj({ relance })} />}
        />
      </Groupe>
      {essai && <Texte v="petit">{essai}</Texte>}
    </Ecran>
  );
}
