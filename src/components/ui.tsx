import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import {
  Pressable,
  ScrollView,
  ScrollViewProps,
  StyleProp,
  StyleSheet,
  Switch,
  Text,
  TextProps,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useApp } from '../store/AppProvider';
import { policeParId } from '../theme/theme';

export type NomIcone = React.ComponentProps<typeof Ionicons>['name'];

export function Icone({ nom, taille = 22, couleur }: { nom: NomIcone; taille?: number; couleur?: string }) {
  const { palette } = useApp();
  return <Ionicons name={nom} size={taille} color={couleur ?? palette.texte} />;
}

export function Ecran({
  children,
  style,
  avecHaut = true,
  ...rest
}: ScrollViewProps & { avecHaut?: boolean; children: React.ReactNode }) {
  const { palette } = useApp();
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: palette.fond }}
      contentContainerStyle={[{ padding: 18, paddingTop: avecHaut ? insets.top + 12 : 12, paddingBottom: 40, gap: 14 }, style]}
      keyboardShouldPersistTaps="handled"
      {...rest}
    >
      {children}
    </ScrollView>
  );
}

type Variante = 'titre' | 'sousTitre' | 'corps' | 'doux' | 'petit' | 'section';

export function Texte({ v = 'corps', style, ...rest }: TextProps & { v?: Variante }) {
  const { palette } = useApp();
  const s: Record<Variante, TextStyle> = {
    titre: { fontSize: 28, fontWeight: '700', color: palette.texte, letterSpacing: -0.3 },
    sousTitre: { fontSize: 18, fontWeight: '600', color: palette.texte },
    corps: { fontSize: 16, color: palette.texte, lineHeight: 23 },
    doux: { fontSize: 14, color: palette.texteDoux, lineHeight: 20 },
    petit: { fontSize: 12, color: palette.texteDoux },
    section: { fontSize: 13, fontWeight: '700', color: palette.texteDoux, textTransform: 'uppercase', letterSpacing: 0.8 },
  };
  return <Text style={[s[v], style]} {...rest} />;
}

/** Texte biblique, dans la police et la taille choisies par l'utilisateur. */
export function TexteBiblique({ style, gras, ...rest }: TextProps & { gras?: boolean }) {
  const { palette, d } = useApp();
  const p = policeParId(d.reglages.police);
  const taille = d.reglages.taille;
  return (
    <Text
      style={[
        {
          color: palette.texte,
          fontSize: taille,
          lineHeight: taille * d.reglages.interligne,
          fontFamily: gras ? p.familleGras ?? p.famille : p.famille,
          fontWeight: gras && !p.familleGras ? '700' : undefined,
        },
        style,
      ]}
      {...rest}
    />
  );
}

export function Carte({ children, style, onPress }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void }) {
  const { palette } = useApp();
  const base = [styles.carte, { backgroundColor: palette.surface, borderColor: palette.bordure }, style];
  if (onPress)
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [base, pressed && { opacity: 0.85 }]}>
        {children}
      </Pressable>
    );
  return <View style={base}>{children}</View>;
}

export function Bouton({
  titre,
  onPress,
  icone,
  variante = 'plein',
  style,
  desactive,
}: {
  titre: string;
  onPress: () => void;
  icone?: NomIcone;
  variante?: 'plein' | 'contour' | 'texte' | 'inverse';
  style?: StyleProp<ViewStyle>;
  desactive?: boolean;
}) {
  const { palette } = useApp();
  const plein = variante === 'plein';
  const couleur = plein ? palette.primaireTexte : palette.primaire;
  const fondInverse = variante === 'inverse' ? { backgroundColor: palette.primaireTexte } : undefined;
  return (
    <Pressable
      onPress={onPress}
      disabled={desactive}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.bouton,
        plein && { backgroundColor: palette.primaire },
        fondInverse,
        variante === 'contour' && { borderWidth: 1.5, borderColor: palette.primaire },
        variante === 'texte' && { paddingHorizontal: 6 },
        (pressed || desactive) && { opacity: 0.6 },
        style,
      ]}
    >
      {icone && <Ionicons name={icone} size={18} color={couleur} />}
      <Text style={{ color: couleur, fontWeight: '600', fontSize: 15 }}>{titre}</Text>
    </Pressable>
  );
}

export function BoutonIcone({ nom, onPress, couleur, taille = 22, label }: { nom: NomIcone; onPress: () => void; couleur?: string; taille?: number; label: string }) {
  return (
    <Pressable onPress={onPress} accessibilityLabel={label} hitSlop={8} style={({ pressed }) => [{ padding: 6 }, pressed && { opacity: 0.5 }]}>
      <Icone nom={nom} taille={taille} couleur={couleur} />
    </Pressable>
  );
}

export function Puce({ titre, actif, onPress, couleur }: { titre: string; actif?: boolean; onPress: () => void; couleur?: string }) {
  const { palette } = useApp();
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.puce,
        { borderColor: actif ? palette.primaire : palette.bordure, backgroundColor: actif ? palette.primaire : couleur ?? palette.surface },
      ]}
    >
      <Text style={{ color: actif ? palette.primaireTexte : palette.texte, fontWeight: '600', fontSize: 14 }}>{titre}</Text>
    </Pressable>
  );
}

export function Ligne({
  icone,
  titre,
  sousTitre,
  onPress,
  droite,
  danger,
}: {
  icone?: NomIcone;
  titre: string;
  sousTitre?: string;
  onPress?: () => void;
  droite?: React.ReactNode;
  danger?: boolean;
}) {
  const { palette } = useApp();
  return (
    <Pressable onPress={onPress} disabled={!onPress} style={({ pressed }) => [styles.ligne, pressed && { backgroundColor: palette.surface2 }]}>
      {icone && (
        <View style={[styles.ligneIcone, { backgroundColor: palette.surface2 }]}>
          <Ionicons name={icone} size={19} color={danger ? palette.danger : palette.primaire} />
        </View>
      )}
      <View style={{ flex: 1 }}>
        <Text style={{ color: danger ? palette.danger : palette.texte, fontSize: 16 }}>{titre}</Text>
        {sousTitre ? <Text style={{ color: palette.texteDoux, fontSize: 13, marginTop: 2 }}>{sousTitre}</Text> : null}
      </View>
      {droite ?? (onPress ? <Ionicons name="chevron-forward" size={18} color={palette.texteDoux} /> : null)}
    </Pressable>
  );
}

export function Groupe({ titre, children }: { titre?: string; children: React.ReactNode }) {
  const { palette } = useApp();
  const items = React.Children.toArray(children).filter(Boolean);
  return (
    <View style={{ gap: 8 }}>
      {titre ? <Texte v="section" style={{ marginLeft: 4 }}>{titre}</Texte> : null}
      <View style={[styles.groupe, { backgroundColor: palette.surface, borderColor: palette.bordure }]}>
        {items.map((c, i) => (
          <View key={i} style={i > 0 ? { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: palette.bordure } : undefined}>
            {c}
          </View>
        ))}
      </View>
    </View>
  );
}

export function Interrupteur({ valeur, onChange }: { valeur: boolean; onChange: (v: boolean) => void }) {
  const { palette } = useApp();
  return <Switch value={valeur} onValueChange={onChange} trackColor={{ true: palette.primaire, false: palette.bordure }} thumbColor="#fff" />;
}

export function Vide({ icone, texte }: { icone: NomIcone; texte: string }) {
  const { palette } = useApp();
  return (
    <View style={{ alignItems: 'center', padding: 28, gap: 10 }}>
      <Ionicons name={icone} size={36} color={palette.texteDoux} />
      <Texte v="doux" style={{ textAlign: 'center' }}>
        {texte}
      </Texte>
    </View>
  );
}

const styles = StyleSheet.create({
  carte: { borderRadius: 18, padding: 16, borderWidth: StyleSheet.hairlineWidth, gap: 10 },
  bouton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 12, paddingHorizontal: 16, borderRadius: 14 },
  puce: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  ligne: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 14 },
  ligneIcone: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  groupe: { borderRadius: 16, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
});
