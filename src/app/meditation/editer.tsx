import { router, Stack, useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Text, TextInput, View } from 'react-native';

import { Bouton, BoutonIcone, Carte, Ecran, Texte, TexteBiblique } from '../../components/ui';
import { CHAMPS, ChampsMeditation, genererMeditation, meditationVide } from '../../data/meditations';
import { versionParId } from '../../data/versions';
import { partager } from '../../lib/actions';
import { arreterLecture, lireTexte } from '../../lib/audio';
import { analyserRef, formaterRef, Ref, texteRef } from '../../lib/bible';
import { TypeMeditation, useApp } from '../../store/AppProvider';

export default function EditerMeditation() {
  const { d, palette, enregistrerMeditation, supprimerMeditation, setPosition, t } = useApp();
  const p = useLocalSearchParams<{ mode?: TypeMeditation; id?: string; livre?: string; chapitre?: string; verset?: string; fin?: string }>();
  const existante = p.id ? d.meditations.find((m) => m.id === p.id) : undefined;
  const mode: TypeMeditation = existante?.type ?? p.mode ?? 'generee';
  const version = d.reglages.version;

  const refInitiale: Ref | undefined = existante?.ref ?? (p.livre ? { livre: Number(p.livre), chapitre: Number(p.chapitre), verset: Number(p.verset), fin: p.fin ? Number(p.fin) : undefined } : undefined);
  const [ref, setRef] = useState<Ref | undefined>(refInitiale);
  const [saisieRef, setSaisieRef] = useState(refInitiale ? formaterRef(refInitiale) : '');
  const [champs, setChamps] = useState<ChampsMeditation>(
    () => existante?.champs ?? (mode !== 'perso' && refInitiale ? genererMeditation(refInitiale, version) : meditationVide()),
  );
  const [id, setId] = useState<string | undefined>(existante?.id);
  const [enregistre, setEnregistre] = useState(false);
  const [lecture, setLecture] = useState(false);

  const texte = useMemo(() => (ref ? texteRef(ref, version) : ''), [ref, version]);
  const titreEcran = mode === 'jour' ? t('mediter.duJour') : mode === 'perso' ? t('mediter.perso') : t('mediter.generee');
  const rempli = Object.values(champs).some((v) => v.trim());

  const changerRef = (s: string) => {
    setSaisieRef(s);
    const r = analyserRef(s);
    setRef(r ?? undefined);
  };

  const enTexte = () =>
    [
      champs.titre,
      ref ? `« ${texte} » — ${formaterRef(ref)} (${versionParId(version).abrev})` : '',
      ...CHAMPS.map((c) => (champs[c.cle].trim() ? `${c.label} : ${champs[c.cle].trim()}` : '')),
    ]
      .filter(Boolean)
      .join('\n\n');

  const sauver = () => {
    const nouvel = enregistrerMeditation({ id, type: mode, ref, champs: { ...champs, titre: champs.titre.trim() || (ref ? formaterRef(ref) : 'Ma méditation') } });
    setId(nouvel);
    setEnregistre(true);
    setTimeout(() => setEnregistre(false), 1800);
  };

  return (
    <Ecran avecHaut={false}>
      <Stack.Screen
        options={{
          title: titreEcran,
          headerRight: () => (
            <View style={{ flexDirection: 'row' }}>
              <BoutonIcone
                label="Écouter"
                nom={lecture ? 'stop-circle-outline' : 'volume-high-outline'}
                couleur={palette.primaire}
                onPress={() => {
                  if (lecture) {
                    arreterLecture();
                    setLecture(false);
                  } else {
                    setLecture(true);
                    lireTexte(enTexte(), d.reglages.vitesseAudio, () => setLecture(false));
                  }
                }}
              />
              <BoutonIcone label="Partager" nom="share-social-outline" couleur={palette.primaire} onPress={() => partager(enTexte())} />
            </View>
          ),
        }}
      />

      {mode === 'perso' ? (
        <View style={{ gap: 6 }}>
          <Texte v="section">Passage</Texte>
          <TextInput
            value={saisieRef}
            onChangeText={changerRef}
            placeholder="Référence, ex. Psaume 23:1 (facultatif)"
            placeholderTextColor={palette.texteDoux}
            style={champStyle(palette)}
          />
        </View>
      ) : null}

      {ref && (
        <Carte style={{ backgroundColor: palette.surface2 }}>
          <Texte v="section" style={{ color: palette.primaire }}>
            {formaterRef(ref)} · {versionParId(version).abrev}
          </Texte>
          <TexteBiblique>« {texte} »</TexteBiblique>
          <Bouton
            titre="Lire le chapitre"
            variante="texte"
            icone="book-outline"
            style={{ alignSelf: 'flex-start', paddingVertical: 4 }}
            onPress={() => {
              setPosition(ref.livre, ref.chapitre);
              router.navigate({ pathname: '/bible', params: { verset: String(ref.verset) } });
            }}
          />
        </Carte>
      )}

      {mode !== 'perso' && (
        <Texte v="doux">
          Tous les champs ont été préparés à partir du verset. Lis-les lentement, puis modifie-les librement pour qu’ils deviennent ta propre prière.
        </Texte>
      )}

      <View style={{ gap: 6 }}>
        <Texte v="section">Titre</Texte>
        <TextInput value={champs.titre} onChangeText={(v) => setChamps({ ...champs, titre: v })} placeholder="Donne un titre à ta méditation" placeholderTextColor={palette.texteDoux} style={champStyle(palette)} />
      </View>

      <Texte v="section" style={{ marginTop: 6 }}>Méthode OIA</Texte>
      {CHAMPS.map((c) => (
        <View key={c.cle} style={{ gap: 6 }}>
          {!c.oia && c.cle === 'priere' && <Texte v="section" style={{ marginTop: 10 }}>Pour prolonger</Texte>}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            {c.oia ? (
              <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: palette.primaire, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ color: palette.primaireTexte, fontWeight: '800', fontSize: 13 }}>{c.label[0]}</Text>
              </View>
            ) : null}
            <Texte v="sousTitre">{c.label}</Texte>
          </View>
          <Texte v="petit">{c.aide}</Texte>
          <TextInput
            multiline
            value={champs[c.cle]}
            onChangeText={(v) => setChamps({ ...champs, [c.cle]: v })}
            placeholder="Écris ici…"
            placeholderTextColor={palette.texteDoux}
            textAlignVertical="top"
            style={[champStyle(palette), { minHeight: c.oia ? 110 : 80, lineHeight: 23 }]}
          />
        </View>
      ))}

      <View style={{ flexDirection: 'row', gap: 10, marginTop: 6 }}>
        {id && (
          <Bouton
            titre={t('commun.supprimer')}
            variante="contour"
            icone="trash-outline"
            onPress={() => {
              supprimerMeditation(id);
              router.back();
            }}
          />
        )}
        <Bouton titre={enregistre ? 'Enregistrée ✓' : t('commun.enregistrer')} icone="bookmark-outline" style={{ flex: 1 }} desactive={!rempli} onPress={sauver} />
      </View>
    </Ecran>
  );
}

const champStyle = (palette: ReturnType<typeof useApp>['palette']) => ({
  backgroundColor: palette.surface,
  color: palette.texte,
  borderRadius: 14,
  padding: 14,
  fontSize: 16,
  borderWidth: 1,
  borderColor: palette.bordure,
});
