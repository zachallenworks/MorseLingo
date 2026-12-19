import type { CapacitorConfig } from '@capacitor/cli';

/**
 * MorseLingo is a static site (no build step), so Capacitor wraps the repo
 * root directly. Run `npm install`, then `npm run cap:android` /
 * `npm run cap:ios`, then open the native project to sign and build.
 * See docs/DEPLOYMENT.md.
 */
const config: CapacitorConfig = {
  appId: 'com.morselingo.app',
  appName: 'MorseLingo',
  webDir: '.',
  backgroundColor: '#faf7f2',
  server: {
    androidScheme: 'https',
  },
};

export default config;
