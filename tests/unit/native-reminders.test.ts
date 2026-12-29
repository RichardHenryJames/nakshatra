import { Capacitor } from '@capacitor/core';
import { expect, it, vi } from 'vitest';

const notifications = vi.hoisted(() => ({
  getPending: vi.fn(),
  cancel: vi.fn(),
  checkPermissions: vi.fn(),
  createChannel: vi.fn(),
  schedule: vi.fn(),
}));
vi.mock('@capacitor/local-notifications', () => ({ LocalNotifications: notifications }));

it('replaces only the selected occasion alarms and keeps existing daily alarms on Android', async () => {
  const platform = vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(true);
  const { replaceReminders } = await import('../../src/platform/native');
  platform.mockRestore();
  notifications.getPending.mockResolvedValue({ notifications: [{ id: 1001 }, { id: 2000 }, { id: 2001 }] });
  notifications.checkPermissions.mockResolvedValue({ display: 'granted' });
  await replaceReminders([{ id: 2000, at: new Date('2027-01-03T02:30:00Z'), title: 'Ekadashi', body: 'Today' }], 'Events', 'occasion');
  expect(notifications.cancel).toHaveBeenCalledWith({ notifications: [{ id: 2000 }, { id: 2001 }] });
  expect(notifications.schedule).toHaveBeenCalledWith({
    notifications: [expect.objectContaining({ id: 2000, extra: { route: '/rashifal' }, isExactNotification: false })],
  });
  notifications.cancel.mockClear();
  await replaceReminders([], 'Daily');
  expect(notifications.cancel).toHaveBeenCalledWith({ notifications: [{ id: 1001 }] });
});
