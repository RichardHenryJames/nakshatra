import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  // The package name cannot change after the first Play Store upload.
  appId: 'app.nakshatra.jyotish',
  appName: 'Nakshatra',
  webDir: 'dist',
  backgroundColor: '#020207',
  plugins: {
    SystemBars: { insetsHandling: 'css', initialViewportFitValueHint: 'cover', style: 'DEFAULT' },
    LocalNotifications: { smallIcon: 'ic_stat_nakshatra', iconColor: '#E29C2C' },
  },
};

export default config;
