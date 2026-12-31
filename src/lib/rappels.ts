import * as Notifications from 'expo-notifications';
import { Linking, Platform } from 'react-native';

import { auMoinsUnRappel, Faits, Planning, rappelsAProgrammer } from './planning';

/** Rappels locaux (aucun serveur) : méditation et lecture, selon le programme choisi. */

const CANAL = 'rappels';

if (Platform.OS !== 'web') {
  // Application ouverte : afficher quand même le rappel, sans son.
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
  });
}

async function preparerCanal() {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CANAL, {
    name: 'Rappels de méditation et de lecture',
    importance: Notifications.AndroidImportance.HIGH,
  });
}

/** Demande l'autorisation (affiche la fenêtre du téléphone si besoin). */
export async function demanderAutorisation(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  const deja = await Notifications.getPermissionsAsync();
  if (deja.granted) return true;
  const perm = await Notifications.requestPermissionsAsync();
  return perm.granted;
}

/** Vérifie l'autorisation sans rien demander. */
export async function autorisationAccordee(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  return (await Notifications.getPermissionsAsync()).granted;
}

export const ouvrirReglagesTelephone = () => Linking.openSettings().catch(() => {});

/** Remplace tous les rappels programmés par ceux du programme actuel. */
export async function reprogrammer(p: Planning, faits: Faits, passage?: string): Promise<number> {
  if (Platform.OS === 'web') return 0;
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!auMoinsUnRappel(p) || !(await autorisationAccordee())) return 0;
  await preparerCanal();
  // iOS n'accepte que 64 rappels en attente.
  const liste = rappelsAProgrammer(p, faits, { passage, max: Platform.OS === 'ios' ? 60 : 150 });
  for (const r of liste) {
    await Notifications.scheduleNotificationAsync({
      content: { title: r.titre, body: r.corps, data: { url: r.url, type: r.type } },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: r.date, channelId: CANAL },
    });
  }
  return liste.length;
}

/** Rappel d'essai dans quelques secondes, pour vérifier que tout marche. */
export async function rappelDEssai(type: 'meditation' | 'lecture'): Promise<boolean> {
  if (!(await demanderAutorisation())) return false;
  await preparerCanal();
  await Notifications.scheduleNotificationAsync({
    content: {
      title: type === 'meditation' ? 'C’est l’heure de méditer' : 'C’est l’heure de lire la Bible',
      body: 'Ceci est un rappel d’essai. Tes vrais rappels arriveront aux heures choisies.',
      data: { url: type === 'meditation' ? '/mediter' : '/bible', type },
    },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 5, channelId: CANAL },
  });
  return true;
}
