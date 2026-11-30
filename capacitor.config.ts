import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.visibyl.visplay',
  appName: 'VisPlay',
  webDir: 'dist',
  // Keep the native app connected to the same production platform and API.
  // The website remains the source of truth; this wrapper does not create a second database.
  server: {
    url: 'https://visplayapp20.vercel.app',
    cleartext: false,
    androidScheme: 'https',
  },
  android: {
    allowMixedContent: false,
  },
};

export default config;
