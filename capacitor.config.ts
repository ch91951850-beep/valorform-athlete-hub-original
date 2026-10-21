import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.valorform.app',
  appName: 'Valorform',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
};

export default config;
