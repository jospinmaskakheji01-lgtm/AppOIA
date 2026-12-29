import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FeuilleVoix } from '../../components/choix-voix';
import { FeuilleAffichage, FeuilleVersions } from '../../components/reglages-lecture';
import { Bouton, BoutonIcone, Icone, Texte, TexteBiblique } from '../../components/ui';
import { LIVRES, livreParId } from '../../data/livres';
import { versionParId } from '../../data/versions';
import { citation, copier, partager } from '../../lib/actions';
import { useLecteurAudio } from '../../lib/audio';
import { chapitre as lireChapitre, cleRef, Ref } from '../../lib/bible';
import { useApp } from '../../store/AppProvider';
import { couleurSurlignage, SURLIGNAGES } from '../../theme/theme';

export default function Bible() {
  const app = useApp();
  const { d, palette, t, setPosition, marquerChapitreLu, ajouterTempsLecture, surligner, basculerFavori, journaliser } = app;
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ verset?: string }>();
  const { livre, chapitre } = d.position;
  const version = d.reglages.version;
  const l = livreParId(livre);
  const versets = useMemo(() => lireChapitre(version, livre, chapitre), [version, livre, chapitre]);
  const [selection, setSelection] = useState<number[]>([]);
  const [affichage, setAffichage] = useState(false);
  const [versions, setVersions] = useState(false);
  const [voixOuverte, setVoixOuverte] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [eclair, setEclair] = useState<number | null>(null);
  const liste = useRef<FlatList<string>>(null);

  const audio = useLecteurAudio(versets, d.reglages.vitesseAudio, d.reglages.voixAudio, () => allerA(1));

  // Défilement vers un verset demandé (depuis l'accueil, la recherche…).
  useEffect(() => {
    const v = Number(params.verset);
    if (v && v <= versets.length) {
      setEclair(v - 1);
      setTimeout(() => liste.current?.scrollToIndex({ index: v - 1, animated: true, viewPosition: 0.2 }), 350);
      const tm = setTimeout(() => setEclair(null), 2600);
      router.setParams({ verset: undefined });
      return () => clearTimeout(tm);
    }
  }, [params.verset, versets.length]);

  // Un chapitre est compté comme lu après 20 secondes à l'écran.
  useEffect(() => {
    setSelection([]);
    liste.current?.scrollToOffset({ offset: 0, animated: false });
    const tm = setTimeout(() => marquerChapitreLu(livre, chapitre), 20000);
    return () => clearTimeout(tm);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [livre, chapitre]);

  // Temps de lecture : on compte le temps passé sur l'onglet Bible.
  useFocusEffect(
    useCallback(() => {
      const debut = Date.now();
      return () => {
        const s = Math.round((Date.now() - debut) / 1000);
        if (s > 5) ajouterTempsLecture(Math.min(s, 3600));
        audio.arreter();
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []),
  );

  const flash = (m: string) => {
    setMessage(m);
    setTimeout(() => setMessage(null), 1800);
  };

  function allerA(delta: number) {
    let lv = livre;
    let ch = chapitre + delta;
    if (ch < 1) {
      if (lv === 1) return;
      lv -= 1;
      ch = livreParId(lv).chapitres;
    } else if (ch > l.chapitres) {
      if (lv === LIVRES.length) return;
      lv += 1;
      ch = 1;
    }
    setPosition(lv, ch);
  }

  const refsSel: Ref[] = selection.map((i) => ({ livre, chapitre, verset: i + 1 }));
  const basculer = (i: number) => setSelection((s) => (s.includes(i) ? s.filter((x) => x !== i) : [...s, i].sort((a, b) => a - b)));
  const tousFavoris = refsSel.length > 0 && refsSel.every((r) => d.favoris[cleRef(r)]);
  const notesParVerset = useMemo(() => {
    const s = new Set<number>();
    d.notes.forEach((n) => n.ref.livre === livre && n.ref.chapitre === chapitre && s.add(n.ref.verset));
    return s;
  }, [d.notes, livre, chapitre]);

  const rendreVerset = ({ item, index }: { item: string; index: number }) => {
    const ref = { livre, chapitre, verset: index + 1 };
    const cle = cleRef(ref);
    const s = d.surlignages[cle];
    const sel = selection.includes(index);
    const enLecture = audio.courant === index;
    return (
      <Pressable
        onPress={() => basculer(index)}
        onLongPress={() => basculer(index)}
        style={{
          paddingVertical: 4,
          paddingHorizontal: 6,
          marginHorizontal: -6,
          borderRadius: 8,
          backgroundColor: enLecture ? palette.surface2 : eclair === index ? palette.accent + '33' : undefined,
        }}
      >
        <TexteBiblique
          style={{
            backgroundColor: s ? couleurSurlignage(s.couleur, palette) : undefined,
            textDecorationLine: sel ? 'underline' : 'none',
            textDecorationStyle: 'dotted',
            textDecorationColor: palette.primaire,
          }}
        >
          {d.reglages.numeros && (
            <Text style={{ fontSize: d.reglages.taille * 0.62, color: palette.accent, fontWeight: '700' }}>{index + 1}  </Text>
          )}
          {item}
          {d.favoris[cle] ? <Text style={{ color: palette.danger, fontSize: d.reglages.taille * 0.7 }}>  ♥</Text> : null}
          {notesParVerset.has(index + 1) ? <Text style={{ fontSize: d.reglages.taille * 0.7 }}>  📝</Text> : null}
        </TexteBiblique>
      </Pressable>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: palette.fond }}>
      {/* En-tête */}
      <View style={{ paddingTop: insets.top + 6, paddingHorizontal: 12, paddingBottom: 8, flexDirection: 'row', alignItems: 'center', gap: 6, borderBottomWidth: 0.5, borderBottomColor: palette.bordure, backgroundColor: palette.fond }}>
        <Pressable onPress={() => router.push('/livres')} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 6, paddingHorizontal: 10, borderRadius: 12, backgroundColor: palette.surface2 }}>
          <Text style={{ color: palette.texte, fontWeight: '700', fontSize: 16 }} numberOfLines={1}>
            {l.nom} {chapitre}
          </Text>
          <Icone nom="chevron-down" taille={16} couleur={palette.texteDoux} />
        </Pressable>
        <Pressable onPress={() => setVersions(true)} style={{ paddingVertical: 6, paddingHorizontal: 10, borderRadius: 12, borderWidth: 1, borderColor: palette.bordure }}>
          <Text style={{ color: palette.primaire, fontWeight: '800' }}>{versionParId(version).abrev}</Text>
        </Pressable>
        <View style={{ flex: 1 }} />
        <BoutonIcone label="Rechercher" nom="search" onPress={() => router.push('/recherche')} />
        <BoutonIcone
          label="Écouter"
          nom={audio.etat === 'arret' ? 'headset-outline' : 'headset'}
          couleur={audio.etat === 'arret' ? undefined : palette.primaire}
          onPress={() => {
            if (audio.etat === 'arret') {
              audio.lire(selection[0] ?? 0);
              journaliser({ type: 'ecoute', ref: { livre, chapitre, verset: 1 } });
            } else audio.arreter();
          }}
        />
        <BoutonIcone label="Affichage" nom="text" onPress={() => setAffichage(true)} />
      </View>

      <FlatList
        ref={liste}
        data={versets}
        keyExtractor={(_, i) => String(i)}
        renderItem={rendreVerset}
        extraData={[selection, d.surlignages, d.favoris, d.reglages, audio.courant, eclair, notesParVerset]}
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 200 }}
        onScrollToIndexFailed={(e) => setTimeout(() => liste.current?.scrollToIndex({ index: e.index, animated: true }), 300)}
        ListHeaderComponent={
          <View style={{ marginBottom: 14 }}>
            <Texte v="doux">{l.nom}</Texte>
            <TexteBiblique gras style={{ fontSize: d.reglages.taille * 1.6, lineHeight: d.reglages.taille * 2 }}>
              {l.chapitres > 1 ? `${t('bible.chapitre')} ${chapitre}` : l.nom}
            </TexteBiblique>
          </View>
        }
        ListFooterComponent={
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 24 }}>
            <Bouton titre="Précédent" icone="chevron-back" variante="contour" onPress={() => allerA(-1)} desactive={livre === 1 && chapitre === 1} />
            <Bouton titre="Suivant" icone="chevron-forward" variante="plein" onPress={() => allerA(1)} desactive={livre === 66 && chapitre === l.chapitres} />
          </View>
        }
      />

      {/* Lecteur audio */}
      {audio.etat !== 'arret' && selection.length === 0 && (
        <View style={[barre(palette), { bottom: 12 }]}>
          <Icone nom="headset" couleur={palette.primaire} />
          <View style={{ flex: 1 }}>
            <Texte style={{ fontWeight: '600' }}>
              {l.nom} {chapitre}
            </Texte>
            <Texte v="petit">Verset {(audio.courant ?? 0) + 1} / {versets.length}</Texte>
          </View>
          <BoutonIcone label="Précédent" nom="play-skip-back" onPress={audio.precedent} />
          <BoutonIcone label={audio.etat === 'lecture' ? 'Pause' : 'Lecture'} nom={audio.etat === 'lecture' ? 'pause-circle' : 'play-circle'} taille={36} couleur={palette.primaire} onPress={audio.etat === 'lecture' ? audio.pause : audio.reprendre} />
          <BoutonIcone label="Suivant" nom="play-skip-forward" onPress={audio.suivant} />
          <Pressable
            accessibilityLabel="Changer la vitesse"
            onPress={() => {
              const vitesses = [0.75, 1, 1.25, 1.5];
              const i = vitesses.indexOf(d.reglages.vitesseAudio);
              app.majReglages({ vitesseAudio: vitesses[(i + 1) % vitesses.length] });
            }}
            style={{ paddingHorizontal: 6 }}
          >
            <Text style={{ color: palette.primaire, fontWeight: '700' }}>{d.reglages.vitesseAudio}×</Text>
          </Pressable>
          <BoutonIcone label="Changer de voix" nom="person-circle-outline" couleur={palette.primaire} onPress={() => setVoixOuverte(true)} />
          <BoutonIcone label="Arrêter" nom="close" onPress={audio.arreter} />
        </View>
      )}

      {/* Barre d'actions sur la sélection */}
      {selection.length > 0 && (
        <View style={[barre(palette), { bottom: 12, flexDirection: 'column', alignItems: 'stretch', gap: 10 }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Texte style={{ fontWeight: '700', flex: 1 }}>
              {l.nom} {chapitre}:{selection.map((i) => i + 1).join(', ')}
            </Texte>
            <BoutonIcone label="Fermer" nom="close" onPress={() => setSelection([])} />
          </View>
          <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
            {SURLIGNAGES.map((c) => (
              <Pressable
                key={c.id}
                accessibilityLabel={`Surligner en ${c.id}`}
                onPress={() => {
                  surligner(refsSel, c.id);
                  setSelection([]);
                }}
                style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: palette.sombre ? c.sombre : c.clair, borderWidth: 1, borderColor: palette.bordure }}
              />
            ))}
            <Pressable accessibilityLabel="Retirer le surlignage" onPress={() => surligner(refsSel, null)} style={{ width: 30, height: 30, borderRadius: 15, borderWidth: 1, borderColor: palette.bordure, alignItems: 'center', justifyContent: 'center' }}>
              <Icone nom="ban-outline" taille={16} couleur={palette.texteDoux} />
            </Pressable>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Action icone={tousFavoris ? 'heart' : 'heart-outline'} label="Favori" onPress={() => basculerFavori(refsSel)} />
            <Action icone="create-outline" label="Note" onPress={() => router.push({ pathname: '/note', params: { livre, chapitre, verset: refsSel[0].verset } })} />
            <Action
              icone="copy-outline"
              label="Copier"
              onPress={async () => {
                await copier(citation(refsSel, version));
                flash('Copié dans le presse-papiers');
                setSelection([]);
              }}
            />
            <Action icone="share-social-outline" label="Partager" onPress={() => partager(citation(refsSel, version))} />
            <Action icone="git-compare-outline" label="Comparer" onPress={() => router.push({ pathname: '/comparer', params: { livre, chapitre, verset: refsSel[0].verset } })} />
            <Action
              icone="volume-high-outline"
              label="Écouter"
              onPress={() => {
                audio.lire(selection[0]);
                setSelection([]);
              }}
            />
            <Action
              icone="leaf-outline"
              label="Méditer"
              onPress={() =>
                router.push({
                  pathname: '/meditation/editer',
                  params: { mode: 'perso', livre, chapitre, verset: refsSel[0].verset, fin: refsSel.length > 1 ? refsSel[refsSel.length - 1].verset : '' },
                })
              }
            />
          </View>
        </View>
      )}

      {message && (
        <View style={{ position: 'absolute', top: insets.top + 64, alignSelf: 'center', backgroundColor: palette.texte, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20 }}>
          <Text style={{ color: palette.fond, fontWeight: '600' }}>{message}</Text>
        </View>
      )}

      <FeuilleAffichage visible={affichage} onClose={() => setAffichage(false)} />
      <FeuilleVersions visible={versions} onClose={() => setVersions(false)} />
      <FeuilleVoix visible={voixOuverte} onClose={() => setVoixOuverte(false)} pendantLecture={audio.etat !== 'arret'} />
    </View>
  );
}

function Action({ icone, label, onPress }: { icone: React.ComponentProps<typeof Icone>['nom']; label: string; onPress: () => void }) {
  const { palette } = useApp();
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [{ alignItems: 'center', gap: 4, minWidth: 40 }, pressed && { opacity: 0.5 }]}>
      <Icone nom={icone} couleur={palette.primaire} />
      <Text style={{ fontSize: 11, color: palette.texte }}>{label}</Text>
    </Pressable>
  );
}

const barre = (palette: ReturnType<typeof useApp>['palette']) =>
  ({
    position: 'absolute',
    left: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: 14,
    borderRadius: 20,
    backgroundColor: palette.surface,
    borderWidth: 0.5,
    borderColor: palette.bordure,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  }) as const;
