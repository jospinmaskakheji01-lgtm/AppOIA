import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { FlatList, Pressable, Text, TextInput, View } from 'react-native';

import { Puce, Texte, Vide } from '../components/ui';
import { versionParId } from '../data/versions';
import { analyserRef, formaterRef, normaliser, rechercher, Resultat, texteRef } from '../lib/bible';
import { useApp } from '../store/AppProvider';

/** Met en gras les occurrences du mot cherché. */
function Surligne({ texte, mot, couleur, style }: { texte: string; mot: string; couleur: string; style: object }) {
  const n = normaliser(texte);
  const q = normaliser(mot.trim());
  const morceaux: { t: string; m: boolean }[] = [];
  let i = 0;
  while (q && i < texte.length) {
    const j = n.indexOf(q, i);
    if (j < 0) break;
    if (j > i) morceaux.push({ t: texte.slice(i, j), m: false });
    morceaux.push({ t: texte.slice(j, j + q.length), m: true });
    i = j + q.length;
  }
  morceaux.push({ t: texte.slice(i), m: false });
  return (
    <Text style={style}>
      {morceaux.map((p, k) => (
        <Text key={k} style={p.m ? { fontWeight: '800', color: couleur } : undefined}>
          {p.t}
        </Text>
      ))}
    </Text>
  );
}

export default function Recherche() {
  const { d, palette, setPosition } = useApp();
  const params = useLocalSearchParams<{ q?: string; but?: string; mode?: string }>();
  const pourMediter = params.but === 'mediter';
  const [q, setQ] = useState(params.q ?? '');
  const [testament, setTestament] = useState<'AT' | 'NT' | undefined>();
  const [res, setRes] = useState<{ resultats: Resultat[]; total: number } | null>(null);
  const [progres, setProgres] = useState<number | null>(null);
  const jeton = useRef(0);
  const version = d.reglages.version;
  const ref = analyserRef(q);

  useEffect(() => {
    const requete = q.trim();
    if (requete.length < 3) {
      setRes(null);
      return;
    }
    const mon = ++jeton.current;
    const tm = setTimeout(async () => {
      setProgres(0);
      const r = await rechercher(requete, version, { testament, onProgres: (p) => mon === jeton.current && setProgres(p), annule: () => mon !== jeton.current });
      if (mon === jeton.current) {
        setRes(r);
        setProgres(null);
      }
    }, 350);
    return () => clearTimeout(tm);
  }, [q, testament, version]);

  const ouvrir = (r: Resultat['ref']) => {
    if (pourMediter) {
      router.push({ pathname: '/meditation/editer', params: { mode: params.mode === 'perso' ? 'perso' : 'generee', livre: r.livre, chapitre: r.chapitre, verset: r.verset, fin: r.fin ?? '' } });
      return;
    }
    setPosition(r.livre, r.chapitre);
    router.navigate({ pathname: '/bible', params: { verset: String(r.verset) } });
  };

  return (
    <View style={{ flex: 1, backgroundColor: palette.fond }}>
      <View style={{ padding: 16, gap: 10 }}>
        <TextInput
          autoFocus
          value={q}
          onChangeText={setQ}
          placeholder={pourMediter ? 'Un mot (paix, force…) ou une référence' : 'Rechercher un mot ou une référence'}
          placeholderTextColor={palette.texteDoux}
          returnKeyType="search"
          style={{ backgroundColor: palette.surface, color: palette.texte, borderRadius: 14, padding: 14, fontSize: 16, borderWidth: 1, borderColor: palette.bordure }}
        />
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
          <Puce titre="Toute la Bible" actif={!testament} onPress={() => setTestament(undefined)} />
          <Puce titre="AT" actif={testament === 'AT'} onPress={() => setTestament('AT')} />
          <Puce titre="NT" actif={testament === 'NT'} onPress={() => setTestament('NT')} />
          <View style={{ flex: 1 }} />
          <Texte v="petit">{versionParId(version).abrev}</Texte>
        </View>
        {progres !== null && (
          <View style={{ height: 3, backgroundColor: palette.surface2, borderRadius: 2 }}>
            <View style={{ height: 3, width: `${progres * 100}%`, backgroundColor: palette.primaire, borderRadius: 2 }} />
          </View>
        )}
      </View>
      <FlatList
        data={res?.resultats ?? []}
        keyExtractor={(r) => `${r.ref.livre}.${r.ref.chapitre}.${r.ref.verset}`}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 40, gap: 8 }}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View style={{ gap: 8 }}>
            {ref && (
              <Pressable onPress={() => ouvrir(ref)} style={{ padding: 14, borderRadius: 14, backgroundColor: palette.primaire, gap: 4 }}>
                <Text style={{ color: palette.primaireTexte, fontWeight: '700' }}>{pourMediter ? 'Méditer' : 'Aller à'} {formaterRef(ref)}</Text>
                <Text style={{ color: palette.primaireTexte, opacity: 0.9 }} numberOfLines={2}>
                  {texteRef(ref, version)}
                </Text>
              </Pressable>
            )}
            {res && (
              <Texte v="petit">
                {res.total} résultat{res.total > 1 ? 's' : ''}
                {res.total > res.resultats.length ? ` (les ${res.resultats.length} premiers affichés)` : ''}
              </Texte>
            )}
          </View>
        }
        ListEmptyComponent={
          res && res.total === 0 && !ref ? <Vide icone="search-outline" texte={`Aucun verset ne contient « ${q.trim()} ».`} /> : !res && !ref ? <Vide icone="search-outline" texte="Tape au moins 3 lettres. La recherche ignore les accents et les majuscules." /> : undefined
        }
        renderItem={({ item }) => (
          <Pressable onPress={() => ouvrir(item.ref)} style={{ padding: 14, borderRadius: 14, backgroundColor: palette.surface, borderWidth: 0.5, borderColor: palette.bordure, gap: 4 }}>
            <Text style={{ color: palette.primaire, fontWeight: '700' }}>{formaterRef(item.ref)}</Text>
            <Surligne texte={item.texte} mot={q} couleur={palette.accent} style={{ color: palette.texte, fontSize: 15, lineHeight: 22 }} />
          </Pressable>
        )}
      />
    </View>
  );
}
