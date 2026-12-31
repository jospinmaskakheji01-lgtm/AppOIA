import { router } from 'expo-router';
import React, { useState } from 'react';
import { View } from 'react-native';

import { GraphiqueSemaine, LigneActivite, Stat } from '../../components/activite';
import { faitsDuJour } from '../../components/planning';
import { Bouton, BoutonIcone, Carte, Ecran, Icone, Texte, TexteBiblique, Vide } from '../../components/ui';
import { livreParId } from '../../data/livres';
import { versetDuJour } from '../../data/versets-du-jour';
import { versionParId } from '../../data/versions';
import { citation, copier, partager } from '../../lib/actions';
import { arreterLecture, lireTexte } from '../../lib/audio';
import { cleRef, formaterRef, texteRef } from '../../lib/bible';
import { auMoinsUnRappel, heureTexte, Jour, TypeRappel } from '../../lib/planning';
import { jourCle, statistiques, useApp } from '../../store/AppProvider';

export default function Accueil() {
  const { d, palette, t, basculerFavori, setPosition } = useApp();
  const [lecture, setLecture] = useState(false);
  const [copie, setCopie] = useState(false);
  const vdj = versetDuJour();
  const version = d.reglages.version;
  const texte = texteRef(vdj.ref, version);
  const refs = Array.from({ length: (vdj.ref.fin ?? vdj.ref.verset) - vdj.ref.verset + 1 }, (_, i) => ({ ...vdj.ref, verset: vdj.ref.verset + i, fin: undefined }));
  const favori = refs.every((r) => d.favoris[cleRef(r)]);
  const stats = statistiques(d);
  const heure = new Date().getHours();
  const prenom = d.utilisateur?.nom.split(' ')[0];
  const date = new Date().toLocaleDateString(d.reglages.langue === 'en' ? 'en-US' : 'fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  const pos = d.position;
  const planning = d.reglages.planning;
  const faits = faitsDuJour(d);
  const chapitresAujourdhui = d.jours[jourCle()]?.chapitres ?? 0;
  const aujourdhui = new Date().getDay() as Jour;
  const prevus = (['meditation', 'lecture'] as TypeRappel[]).filter((ty) => planning[ty].actif && planning[ty].jours.includes(aujourdhui));

  const ouvrir = (livre: number, chapitre: number, verset?: number) => {
    setPosition(livre, chapitre);
    router.navigate({ pathname: '/bible', params: verset ? { verset: String(verset) } : {} });
  };

  return (
    <Ecran>
      <View>
        <Texte v="doux" style={{ textTransform: 'capitalize' }}>{date}</Texte>
        <Texte v="titre">
          {heure < 18 ? t('accueil.bonjour') : t('accueil.bonsoir')}
          {prenom ? `, ${prenom}` : ''}
        </Texte>
      </View>

      <Carte style={{ backgroundColor: palette.primaire, borderColor: palette.primaire }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Texte v="section" style={{ color: palette.primaireTexte, opacity: 0.85 }}>
            {t('accueil.versetDuJour')} · {vdj.theme}
          </Texte>
          <BoutonIcone
            label="Favori"
            nom={favori ? 'heart' : 'heart-outline'}
            couleur={palette.primaireTexte}
            onPress={() => basculerFavori(refs)}
          />
        </View>
        <TexteBiblique style={{ color: palette.primaireTexte, fontSize: 21, lineHeight: 32 }}>« {texte} »</TexteBiblique>
        <Texte style={{ color: palette.primaireTexte, fontWeight: '700' }}>
          {formaterRef(vdj.ref)} · {versionParId(version).abrev}
        </Texte>
        <View style={{ flexDirection: 'row', gap: 4, marginTop: 4, flexWrap: 'wrap' }}>
          <BoutonIcone
            label={t('accueil.ecouter')}
            nom={lecture ? 'stop-circle-outline' : 'volume-high-outline'}
            couleur={palette.primaireTexte}
            onPress={() => {
              if (lecture) {
                arreterLecture();
                setLecture(false);
              } else {
                setLecture(true);
                lireTexte(`${formaterRef(vdj.ref)}. ${texte}`, d.reglages.vitesseAudio, () => setLecture(false), d.reglages.voixAudio);
              }
            }}
          />
          <BoutonIcone label={t('accueil.partager')} nom="share-social-outline" couleur={palette.primaireTexte} onPress={() => partager(citation(refs, version))} />
          <BoutonIcone
            label="Copier"
            nom={copie ? 'checkmark' : 'copy-outline'}
            couleur={palette.primaireTexte}
            onPress={async () => {
              await copier(citation(refs, version));
              setCopie(true);
              setTimeout(() => setCopie(false), 1500);
            }}
          />
          <BoutonIcone label="Lire le chapitre" nom="book-outline" couleur={palette.primaireTexte} onPress={() => ouvrir(vdj.ref.livre, vdj.ref.chapitre, vdj.ref.verset)} />
          <View style={{ flex: 1 }} />
          <Bouton
            titre={t('accueil.mediterVerset')}
            variante="inverse"
            icone="leaf-outline"
            style={{ paddingVertical: 8 }}
            onPress={() =>
              router.push({ pathname: '/meditation/editer', params: { mode: 'jour', livre: vdj.ref.livre, chapitre: vdj.ref.chapitre, verset: vdj.ref.verset, fin: vdj.ref.fin ?? '' } })
            }
          />
        </View>
      </Carte>

      {auMoinsUnRappel(planning) ? (
        <Carte>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Texte v="section">Mon programme du jour</Texte>
            <Bouton titre="Modifier" variante="texte" onPress={() => router.push('/planning')} />
          </View>
          {prevus.length === 0 ? (
            <Texte v="doux">Rien de prévu aujourd’hui. Tu peux quand même lire et méditer quand tu veux.</Texte>
          ) : (
            prevus.map((ty) => {
              const fait = faits[ty];
              const med = ty === 'meditation';
              return (
                <Carte
                  key={ty}
                  style={{ padding: 12, backgroundColor: palette.surface2 }}
                  onPress={() => (med ? router.navigate('/mediter') : ouvrir(pos.livre, pos.chapitre))}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    <Icone nom={fait ? 'checkmark-circle' : med ? 'leaf-outline' : 'book-outline'} couleur={fait ? palette.primaire : palette.texteDoux} taille={26} />
                    <View style={{ flex: 1 }}>
                      <Texte style={{ fontWeight: '700' }}>
                        {med ? 'Méditation' : 'Lecture'} · {heureTexte(planning[ty])}
                      </Texte>
                      <Texte v="doux">
                        {med
                          ? fait
                            ? 'Faite aujourd’hui'
                            : 'À faire'
                          : `${Math.min(chapitresAujourdhui, planning.lecture.chapitres)} / ${planning.lecture.chapitres} chapitre${planning.lecture.chapitres > 1 ? 's' : ''}${fait ? ' · objectif atteint' : ''}`}
                      </Texte>
                    </View>
                    {!fait && <Icone nom="chevron-forward" taille={18} couleur={palette.texteDoux} />}
                  </View>
                </Carte>
              );
            })
          )}
        </Carte>
      ) : (
        <Carte onPress={() => router.push('/planning')}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Icone nom="alarm-outline" couleur={palette.primaire} taille={28} />
            <View style={{ flex: 1 }}>
              <Texte v="sousTitre">Planifie tes moments avec Dieu</Texte>
              <Texte v="doux">Choisis l’heure de ta méditation et de ta lecture, et reçois un rappel.</Texte>
            </View>
            <Icone nom="chevron-forward" taille={18} couleur={palette.texteDoux} />
          </View>
        </Carte>
      )}

      <Carte onPress={() => ouvrir(pos.livre, pos.chapitre)}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ flex: 1 }}>
            <Texte v="section">{t('accueil.continuer')}</Texte>
            <Texte v="sousTitre" style={{ marginTop: 4 }}>
              {livreParId(pos.livre).nom} {pos.chapitre}
            </Texte>
            <Texte v="doux" numberOfLines={1}>
              {texteRef({ livre: pos.livre, chapitre: pos.chapitre, verset: 1 }, version)}
            </Texte>
          </View>
          <BoutonIcone label="Ouvrir" nom="arrow-forward-circle" taille={34} couleur={palette.primaire} onPress={() => ouvrir(pos.livre, pos.chapitre)} />
        </View>
      </Carte>

      <Texte v="section" style={{ marginTop: 6 }}>{t('accueil.historique')}</Texte>
      <Carte>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Stat icone="flame-outline" valeur={stats.serie} label={t('accueil.serie')} />
          <Stat icone="book-outline" valeur={stats.chapitres} label={t('accueil.chapitres')} />
          <Stat icone="leaf-outline" valeur={stats.meditations} label={t('accueil.meditations')} />
          <Stat icone="time-outline" valeur={stats.minutes} label="minutes" />
        </View>
        <Texte v="petit" style={{ marginTop: 6 }}>{t('accueil.semaine')}</Texte>
        <GraphiqueSemaine semaine={stats.semaine} />
      </Carte>

      <Carte>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Texte v="section">{t('accueil.recent')}</Texte>
          {d.activite.length > 0 && <Bouton titre="Tout voir" variante="texte" onPress={() => router.push('/profil/activite')} />}
        </View>
        {d.activite.length === 0 ? (
          <Vide icone="sparkles-outline" texte={t('accueil.aucuneActivite')} />
        ) : (
          d.activite.slice(0, 5).map((e, i) => <LigneActivite key={i} e={e} />)
        )}
      </Carte>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Carte style={{ flex: 1 }} onPress={() => router.navigate('/mediter')}>
          <Texte style={{ fontSize: 24 }}>🌿</Texte>
          <Texte v="sousTitre">{t('mediter.duJour')}</Texte>
          <Texte v="doux">5 minutes avec Dieu</Texte>
        </Carte>
        <Carte style={{ flex: 1 }} onPress={() => router.push('/recherche')}>
          <Texte style={{ fontSize: 24 }}>🔎</Texte>
          <Texte v="sousTitre">{t('bible.rechercher')}</Texte>
          <Texte v="doux">Un mot, un verset</Texte>
        </Carte>
      </View>
    </Ecran>
  );
}
