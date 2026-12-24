/**
 * Server push for festival and update alerts, sent from the Firebase console. Android builds include it only
 * when android/app/google-services.json is present; without that file Firebase would crash on first use.
 */
import { Capacitor } from '@capacitor/core';
import { PushNotifications } from '@capacitor/push-notifications';

export const pushAvailable = __PUSH__ && Capacitor.getPlatform() === 'android';

/** Also the channel Android uses for console messages (AndroidManifest.xml). */
const CHANNEL = 'announcements';
/** Screens a message may open, given as its "route" field. */
const ROUTES = ['kundli', 'match', 'ask', 'sky', 'panchang', 'muhurat', 'tarot', 'numerology', 'settings'];

export async function enablePush(channelName: string): Promise<void> {
  if (!pushAvailable) return;
  await PushNotifications.createChannel({ id: CHANNEL, name: channelName, importance: 3 });
  if ((await PushNotifications.checkPermissions()).receive === 'granted') await PushNotifications.register();
}

/** Deletes the device token, so nothing more is sent to this phone. */
export async function disablePush(): Promise<void> {
  if (pushAvailable) await PushNotifications.unregister();
}

export function onPushOpened(open: (route: string) => void): () => void {
  if (!pushAvailable) return () => {};
  const listener = PushNotifications.addListener('pushNotificationActionPerformed', ({ notification }) => {
    const route = String(notification.data?.route ?? '');
    open(ROUTES.includes(route) ? route : '');
  });
  return () => void listener.then((l) => l.remove());
}
