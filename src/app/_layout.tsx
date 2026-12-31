import { Lora_400Regular, Lora_700Bold } from '@expo-google-fonts/lora';
import { Merriweather_400Regular, Merriweather_700Bold } from '@expo-google-fonts/merriweather';
import { Nunito_400Regular, Nunito_700Bold } from '@expo-google-fonts/nunito';
import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { OuvertureRappel, RappelsPlanifies } from '../components/planning';
import { SynchroDrive } from '../components/synchro';
import { AppProvider, useApp } from '../store/AppProvider';

function Navigation() {
  const { palette, pret } = useApp();
  const base = palette.sombre ? DarkTheme : DefaultTheme;
  if (!pret) return null;
  return (
    <ThemeProvider
      value={{
        ...base,
        colors: {
          ...base.colors,
          background: palette.fond,
          card: palette.surface,
          text: palette.texte,
          border: palette.bordure,
          primary: palette.primaire,
        },
      }}
    >
      <StatusBar style={palette.sombre ? 'light' : 'dark'} />
      <RappelsPlanifies />
      <OuvertureRappel />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: palette.fond },
          headerTintColor: palette.primaire,
          headerTitleStyle: { color: palette.texte },
          headerShadowVisible: false,
          headerBackTitle: 'Retour',
          contentStyle: { backgroundColor: palette.fond },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="livres" options={{ title: 'Choisir un passage', presentation: 'modal' }} />
        <Stack.Screen name="recherche" options={{ title: 'Recherche' }} />
        <Stack.Screen name="comparer" options={{ title: 'Comparer les versions' }} />
        <Stack.Screen name="note" options={{ title: 'Note', presentation: 'modal' }} />
        <Stack.Screen name="meditation/editer" options={{ title: 'Méditation' }} />
        <Stack.Screen name="planning" options={{ title: 'Mon programme quotidien' }} />
        <Stack.Screen name="profil/connexion" options={{ title: 'Connexion', presentation: 'modal' }} />
        <Stack.Screen name="profil/activite" options={{ title: 'Mon activité' }} />
        <Stack.Screen name="profil/enregistrements" options={{ title: 'Mes enregistrements' }} />
        <Stack.Screen name="profil/parametres" options={{ title: 'Paramètres' }} />
        <Stack.Screen name="profil/sauvegarde" options={{ title: 'Sauvegarde Google Drive' }} />
        <Stack.Screen name="profil/aide" options={{ title: 'Aide' }} />
        <Stack.Screen name="profil/a-propos" options={{ title: 'À propos' }} />
      </Stack>
    </ThemeProvider>
  );
}

export default function RootLayout() {
  const [polices] = useFonts({
    Lora_400Regular,
    Lora_700Bold,
    Merriweather_400Regular,
    Merriweather_700Bold,
    Nunito_400Regular,
    Nunito_700Bold,
  });
  if (!polices) return null;
  return (
    <SafeAreaProvider>
      <AppProvider>
        <SynchroDrive>
          <Navigation />
        </SynchroDrive>
      </AppProvider>
    </SafeAreaProvider>
  );
}
