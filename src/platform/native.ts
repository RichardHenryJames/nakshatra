import { App } from '@capacitor/app';
import { Capacitor, registerPlugin, SystemBars, SystemBarsStyle } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Share } from '@capacitor/share';

export const isNative = Capacitor.isNativePlatform();

/** Where links people share should point: the website, also from inside the Android app. */
export const shareOrigin = () => (isNative ? __SITE_URL__ : location.origin);

/** The foot of a shared picture: it names the site only once it has its own short domain. */
export function shareFooter(text: string): string {
  const { host } = new URL(shareOrigin());
  return /localhost|azurestaticapps\.net/.test(host) ? text : `${text} · ${host}`;
}

export async function shareText(title: string, text: string): Promise<'shared' | 'copied' | 'failed'> {
  try {
    if (isNative) {
      await Share.share({ title, text });
      return 'shared';
    }
    if (typeof navigator.share === 'function') {
      await navigator.share({ title, text });
      return 'shared';
    }
    await navigator.clipboard.writeText(text);
    return 'copied';
  } catch (error) {
    // Closing the share sheet is not a failure.
    return /abort|cancel/i.test(String(error)) ? 'shared' : 'failed';
  }
}

export function initBackButton(): () => void {
  if (!isNative) return () => {};
  const listener = App.addListener('backButton', ({ canGoBack }) => {
    const dialog = document.querySelector<HTMLDialogElement>('dialog[open]');
    if (dialog) {
      // Like Escape: the dialog handles it (and animates out), or else it simply closes.
      if (dialog.dispatchEvent(new Event('cancel', { cancelable: true }))) dialog.close();
    } else if (location.hash === '' || location.hash === '#/') {
      void App.minimizeApp();
    } else if (canGoBack) {
      history.back();
    } else {
      location.replace('#/');
    }
  });
  return () => void listener.then((l) => l.remove());
}

const WindowTheme = registerPlugin<{ set(options: { dark: boolean }): Promise<void> }>('WindowTheme');

export function setSystemBars(dark: boolean): void {
  if (!isNative) return;
  // The window theme goes first: setStyle then paints behind the bars in that theme's colour.
  void WindowTheme.set({ dark })
    .catch(() => {})
    .then(() => SystemBars.setStyle({ style: dark ? SystemBarsStyle.Dark : SystemBarsStyle.Light }))
    .catch(() => {});
}

export async function requestReminderPermission(): Promise<boolean> {
  if (!isNative) return false;
  const current = await LocalNotifications.checkPermissions();
  if (current.display === 'granted') return true;
  return (await LocalNotifications.requestPermissions()).display === 'granted';
}

export async function notificationsAllowed(): Promise<boolean> {
  return !isNative || (await LocalNotifications.checkPermissions()).display === 'granted';
}

/** Runs when a reminder is tapped, including a tap that started the app. */
export function onReminderOpened(open: (route: '/' | '/rashifal') => void): () => void {
  if (!isNative) return () => {};
  const listener = LocalNotifications.addListener('localNotificationActionPerformed',
    ({ notification }) => open(notification.extra?.route === '/rashifal' ? '/rashifal' : '/'));
  return () => void listener.then((l) => l.remove());
}

export interface Reminder {
  id: number;
  at: Date;
  title: string;
  body: string;
  /** Shown when the notification is expanded. */
  details?: string;
}

const CHANNEL = 'daily-guidance';
export const OCCASION_ID = 2000;

export async function replaceReminders(reminders: Reminder[], channelName: string, kind: 'daily' | 'occasion' = 'daily'): Promise<void> {
  if (!isNative) return;
  const { notifications } = await LocalNotifications.getPending();
  const replacing = notifications.filter(({ id }) => kind === 'daily' ? id >= 1000 && id < OCCASION_ID : id >= OCCASION_ID);
  if (replacing.length) await LocalNotifications.cancel({ notifications: replacing });
  if (!reminders.length || (await LocalNotifications.checkPermissions()).display !== 'granted') return;
  const channelId = kind === 'daily' ? CHANNEL : 'occasion-reminders';
  await LocalNotifications.createChannel({ id: channelId, name: channelName, importance: 3 });
  await LocalNotifications.schedule({
    notifications: reminders.map((r) => ({
      id: r.id,
      title: r.title,
      body: r.body,
      largeBody: r.details,
      channelId,
      ...(kind === 'occasion' && { extra: { route: '/rashifal' } }),
      schedule: { at: r.at, allowWhileIdle: true },
      // Inexact is fine for a morning note and avoids the special exact-alarm permission.
      isExactNotification: false,
    })),
  });
}
