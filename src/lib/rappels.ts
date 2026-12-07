import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

/** Rappel quotidien local (aucun serveur). Retourne false si l'autorisation est refusée. */
export async function programmerRappel(heure: number, minute: number): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  const perm = await Notifications.requestPermissionsAsync();
  if (!perm.granted) return false;
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('rappels', {
      name: 'Rappels quotidiens',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  await Notifications.cancelAllScheduledNotificationsAsync();
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Ton moment avec Dieu',
      body: 'Le verset du jour et ta méditation t’attendent.',
    },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: heure, minute, channelId: 'rappels' },
  });
  return true;
}

export async function annulerRappel(): Promise<void> {
  if (Platform.OS === 'web') return;
  await Notifications.cancelAllScheduledNotificationsAsync();
}
