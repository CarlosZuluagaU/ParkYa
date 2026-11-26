// Expo CLI ya carga `.env`; dotenv queda como respaldo para herramientas externas.
require('dotenv').config({ quiet: true });

/**
 * Extiende app.json (que llega como `config`). La API key de Google Maps solo se
 * usa en development/production builds: en Expo Go la app usa Leaflet + OSM.
 * @param {{ config: import('expo/config').ExpoConfig }} ctx
 * @returns {import('expo/config').ExpoConfig}
 */
module.exports = ({ config }) => ({
  ...config,
  plugins: [
    ...(config.plugins ?? []),
    [
      'react-native-maps',
      {
        androidGoogleMapsApiKey: process.env.GOOGLE_MAPS_API_KEY ?? '',
      },
    ],
  ],
});
