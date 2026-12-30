import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.buniyaadsetu.app',
  appName: 'Buniyaad Setu',
  webDir: 'dist',
  server: {
    // Dev mode: load the live Vite dev server so the APK always shows
    // the latest UI without rebuilding. Remove `url` for a standalone
    // bundled build.
    url: 'http://192.168.1.21:3000',
    // http origin so the app can call the LAN API (http://<pc>:5000)
    // without mixed-content blocking in the Android WebView.
    androidScheme: 'http',
  },
};

export default config;
