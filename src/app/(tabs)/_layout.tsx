import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router/js-tabs';
import React from 'react';
import { Platform } from 'react-native';

import { useApp } from '../../store/AppProvider';

type Nom = React.ComponentProps<typeof Ionicons>['name'];

export default function TabsLayout() {
  const { palette, t } = useApp();
  const icone = (actif: Nom, inactif: Nom) =>
    function TabIcon({ color, focused, size }: { color: unknown; focused: boolean; size: number }) {
      return <Ionicons name={focused ? actif : inactif} color={(color as string) ?? undefined} size={size} />;
    };
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: palette.primaire,
        tabBarInactiveTintColor: palette.texteDoux,
        tabBarStyle: { backgroundColor: palette.surface, borderTopColor: palette.bordure, ...(Platform.OS === 'web' ? { height: 64, paddingBottom: 8 } : null) },
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
      }}
    >
      <Tabs.Screen name="index" options={{ title: t('tab.accueil'), tabBarIcon: icone('home', 'home-outline') }} />
      <Tabs.Screen name="bible" options={{ title: t('tab.bible'), tabBarIcon: icone('book', 'book-outline') }} />
      <Tabs.Screen name="mediter" options={{ title: t('tab.mediter'), tabBarIcon: icone('leaf', 'leaf-outline') }} />
      <Tabs.Screen name="profil" options={{ title: t('tab.profil'), tabBarIcon: icone('person-circle', 'person-circle-outline') }} />
    </Tabs>
  );
}
