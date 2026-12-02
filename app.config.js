// Expo CLI ya carga `.env`; dotenv queda como respaldo para herramientas externas.
require('dotenv').config({ quiet: true });
const fs = require('fs');
const path = require('path');

// Firebase (push en Android). Se descarga de la consola de Firebase; ver
// `supabase/README.md`. Sin el archivo la app compila igual, sin push.
const GOOGLE_SERVICES = './google-services.json';
const hasGoogleServices = fs.existsSync(path.join(__dirname, GOOGLE_SERVICES));

/**
 * Extiende app.json (que llega como `config`). La API key de Google Maps solo se
 * usa en development/production builds: en Expo Go la app usa Leaflet + OSM.
 * @param {{ config: import('expo/config').ExpoConfig }} ctx
 * @returns {import('expo/config').ExpoConfig}
 */
module.exports = ({ config }) => {
  // `eas init` escribe el projectId en app.json; EAS_PROJECT_ID permite fijarlo sin editarlo.
  const projectId = process.env.EAS_PROJECT_ID || config.extra?.eas?.projectId;

  return {
    ...config,
    android: {
      ...config.android,
      ...(hasGoogleServices ? { googleServicesFile: GOOGLE_SERVICES } : {}),
    },
    extra: {
      ...config.extra,
      ...(projectId ? { eas: { ...config.extra?.eas, projectId } } : {}),
    },
    plugins: [
      ...(config.plugins ?? []),
      'expo-status-bar',
      [
        'react-native-maps',
        {
          androidGoogleMapsApiKey: process.env.GOOGLE_MAPS_API_KEY ?? '',
        },
      ],
      [
        'expo-notifications',
        {
          icon: './assets/android-icon-monochrome.png',
          color: '#2BA84A',
        },
      ],
    ],
  };
};
