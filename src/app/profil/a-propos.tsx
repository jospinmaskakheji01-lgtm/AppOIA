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
        <Texte v="petit">Textes du domaine public, issus du projet ouvert scrollmapper/bible_databases et de l’édition Segond 1910.</Texte>
      </Carte>
      <Carte>
        <Texte v="section">Méditations</Texte>
        <Texte>Les méditations suivent la méthode O.I.A simplifiée de l’École d’Apollos (Observation, Interprétation, Application, puis Priez et Obéissez). Les réponses préparées, prières et versets du jour ont été rédigés pour cette application.</Texte>
      </Carte>
      <Carte>
        <Texte v="section">Polices</Texte>
        <Texte>Lora, Merriweather et Nunito, sous licence SIL Open Font License.</Texte>
      </Carte>
    </Ecran>
  );
}
