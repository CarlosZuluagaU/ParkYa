import React, { useEffect, useMemo, useRef } from 'react';
import { StyleSheet } from 'react-native';
import { WebView, type WebViewHandle, type WebViewMessageEvent } from './WebView';

import type { Coordinates, Space } from '../types';
import { BASE_CSS, BASE_JS, LEAFLET_HEAD, num, priceLabel, statusColor } from './leaflet';

interface LeafletMapProps {
  spaces: Space[];
  initialRegion: { latitude: number; longitude: number; latitudeDelta: number; longitudeDelta: number };
  selectedId?: string | null;
  onMarkerPress?: (spaceId: string) => void;
  /** Punto azul con la ubicacion del usuario (null/undefined = no se dibuja). */
  userLocation?: Coordinates | null;
  style?: object;
}

// selectedId is intentionally excluded — selection is updated via injectJavaScript
function buildHtml(
  spaces: Space[],
  region: LeafletMapProps['initialRegion'],
  user: Coordinates | null,
): string {
  const markersJson = JSON.stringify(
    spaces.map((s) => ({
      id: s.id,
      lat: s.coordinates.latitude,
      lng: s.coordinates.longitude,
      label: priceLabel(s.pricePerHour),
      color: statusColor(s.status),
    })),
  );
  const userJson = user
    ? JSON.stringify({ lat: user.latitude, lng: user.longitude })
    : 'null';

  return `<!DOCTYPE html>
<html>
<head>
${LEAFLET_HEAD}
<style>${BASE_CSS}</style>
</head>
<body>
<div id="map"></div>
<script>
  ${BASE_JS}
  var map = L.map('map', { zoomControl: false }).setView(
    [${num(region.latitude)}, ${num(region.longitude)}],
    15
  );
  addTiles(map);

  var spaces = ${markersJson};
  var user = ${userJson};
  var markerEls = {};

  spaces.forEach(function(s) {
    var m = L.marker([s.lat, s.lng], { icon: priceIcon(s.label, s.color) })
      .addTo(map)
      .on('click', function() { post({ type: 'markerPress', id: s.id }); });
    markerEls[s.id] = m;
  });

  if (user) {
    L.marker([user.lat, user.lng], { icon: userIcon(), interactive: false, zIndexOffset: -1000 }).addTo(map);
  }

  // El WebView nace con altura 0 y luego crece: sin invalidateSize Leaflet
  // conserva el centro viejo y el mapa queda corrido. Mientras el usuario no
  // haya movido el mapa, se re-encuadran todos los parqueaderos, dejando libre
  // la zona de la barra de busqueda (arriba) y del panel de resultados (abajo).
  var userMoved = false;
  map.getContainer().addEventListener('touchstart', function() { userMoved = true; });

  function fitAll() {
    var h = map.getSize().y;
    if (h < 50) return;
    var pts = spaces.map(function(s) { return [s.lat, s.lng]; });
    if (user) {
      // Con ubicacion: se encuadra al usuario con los parqueaderos mas cercanos
      // (max. 6, a menos de 3 km). Si no hay ninguno cerca (p. ej. el emulador
      // reporta California por defecto) se encuadran todos, sin el usuario.
      var u = L.latLng(user.lat, user.lng);
      var nearest = pts
        .map(function(p) { return { p: p, d: u.distanceTo(p) }; })
        .filter(function(x) { return x.d < 3000; })
        .sort(function(a, b) { return a.d - b.d; })
        .slice(0, 6)
        .map(function(x) { return x.p; });
      if (nearest.length) pts = nearest.concat([[user.lat, user.lng]]);
    }
    if (!pts.length) return;
    map.fitBounds(L.latLngBounds(pts), {
      // Arriba: barra + filtros (~17%) + alto del pin, que se dibuja sobre su punto.
      paddingTopLeft: [24, Math.round(h * 0.17) + 48],
      paddingBottomRight: [24, Math.round(h * 0.5)],
      maxZoom: 16,
    });
  }

  fitAll();
  window.addEventListener('resize', function() {
    map.invalidateSize();
    if (!userMoved) fitAll();
  });

  document.addEventListener('message', function(e) {
    try {
      var msg = JSON.parse(e.data);
      if (msg.type === 'selectMarker') {
        Object.keys(markerEls).forEach(function(id) {
          var el = markerEls[id].getElement();
          if (!el) return;
          var div = el.querySelector('.park-marker');
          if (div) div.classList.toggle('selected', id === msg.id);
        });
      }
    } catch(err) {}
  });

  map.on('moveend', function() {
    var c = map.getCenter();
    var b = map.getBounds();
    post({
      type: 'regionChange',
      latitude: c.lat,
      longitude: c.lng,
      latitudeDelta: b.getNorth() - b.getSouth(),
      longitudeDelta: b.getEast() - b.getWest(),
    });
  });
</script>
</body>
</html>`;
}

export function LeafletMap({
  spaces,
  initialRegion,
  selectedId,
  onMarkerPress,
  userLocation,
  style,
}: LeafletMapProps) {
  const webViewRef = useRef<WebViewHandle>(null);

  // Redondeo (~10 m) para no recargar el WebView por variaciones minimas del GPS.
  const userLat = userLocation ? Math.round(userLocation.latitude * 1e4) / 1e4 : null;
  const userLng = userLocation ? Math.round(userLocation.longitude * 1e4) / 1e4 : null;

  // Rebuild HTML only when spaces, region or user location change, never on selectedId change
  const html = useMemo(
    () =>
      buildHtml(
        spaces,
        initialRegion,
        userLat != null && userLng != null ? { latitude: userLat, longitude: userLng } : null,
      ),
    [spaces, initialRegion, userLat, userLng],
  );

  // Push selection update into the live WebView without triggering a reload
  const selectJs = `document.dispatchEvent(new MessageEvent('message',{data:JSON.stringify({type:'selectMarker',id:${JSON.stringify(selectedId ?? null)}})}));true;`;
  useEffect(() => {
    webViewRef.current?.injectJavaScript(selectJs);
  }, [selectJs]);

  return (
    <WebView
      ref={webViewRef}
      style={[StyleSheet.absoluteFill, style]}
      source={{ html }}
      originWhitelist={['*']}
      javaScriptEnabled
      cacheEnabled
      androidLayerType="hardware"
      // Tras una recarga del HTML se vuelve a marcar el seleccionado.
      onLoadEnd={() => webViewRef.current?.injectJavaScript(selectJs)}
      onMessage={(e: WebViewMessageEvent) => {
        try {
          const msg = JSON.parse(e.nativeEvent.data);
          if (msg.type === 'markerPress' && onMarkerPress) {
            onMarkerPress(msg.id);
          }
        } catch {}
      }}
      scrollEnabled={false}
    />
  );
}
