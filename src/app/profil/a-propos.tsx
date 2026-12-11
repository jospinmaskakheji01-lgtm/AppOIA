import Constants from 'expo-constants';
import React from 'react';

import { Carte, Ecran, Texte } from '../../components/ui';
import { VERSIONS_DISPONIBLES } from '../../data/versions';

export default function APropos() {
  const version = Constants.expoConfig?.version ?? '2.0.0';
  return (
    <Ecran avecHaut={false}>
      <Carte>
        <Texte v="titre">{Constants.expoConfig?.name ?? 'Lumière'}</Texte>
        <Texte v="doux">Version {version}</Texte>
        <Texte>
          Une application pour lire la Bible, l’écouter et méditer chaque jour. Elle fonctionne entièrement hors connexion et ne collecte aucune donnée personnelle.
        </Texte>
      </Carte>
      <Carte>
        <Texte v="section">Textes bibliques</Texte>
        {VERSIONS_DISPONIBLES.map((v) => (
          <Texte key={v.id}>
            • {v.nom} ({v.annee}) : {v.description}
          </Texte>
        ))}
        <Texte v="petit">Sources : Segond 1910 ; projet ouvert scrollmapper/bible_databases (Darby, Martin, Crampon, Perret-Gentil-Rilliet) ; Wikisource pour l’Ostervald 1867 (transcription sous licence CC BY-SA 4.0) ; Darby révisée © Bibles et Publications Chrétiennes, editeurbpc.com, sous licence CC BY-NC-ND 4.0, reproduite sans modification ni usage commercial.</Texte>
      </Carte>
      <Carte>
        <Texte v="section">Méditations</Texte>
        <Texte>Les méditations suivent la méthode O.I.A simplifiée de l’École d’Apollos (Observation, Interprétation, Application, puis Priez et Obéissez). La sélection des versets du jour a été faite pour cette application.</Texte>
      </Carte>
      <Carte>
        <Texte v="section">Polices</Texte>
        <Texte>Lora, Merriweather et Nunito, sous licence SIL Open Font License.</Texte>
      </Carte>
    </Ecran>
  );
}
