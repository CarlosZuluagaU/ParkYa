import React, { useRef } from 'react';
import { StyleSheet } from 'react-native';
import WebView from 'react-native-webview';

import type { Space } from '../types';

interface LeafletMapProps {
  spaces: Space[];
  initialRegion: { latitude: number; longitude: number; latitudeDelta: number; longitudeDelta: number };
  selectedId?: string | null;
  onMarkerPress?: (spaceId: string) => void;
  showsUserLocation?: boolean;
  style?: object;
}

function statusColor(status: Space['status']): string {
  switch (status) {
    case 'available': return '#2BA84A';
    case 'reserved':  return '#F59E0B';
    case 'occupied':  return '#EF4444';
    default:          return '#9CA3AF';
  }
}

function buildHtml(
  spaces: Space[],
  region: LeafletMapProps['initialRegion'],
  selectedId: string | null | undefined,
): string {
  const markersJson = JSON.stringify(
    spaces.map((s) => ({
      id: s.id,
      lat: s.coordinates.latitude,
      lng: s.coordinates.longitude,
      price: s.pricePerHour,
      status: s.status,
      color: statusColor(s.status),
      selected: s.id === selectedId,
    })),
  );

  return `<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body, #map { width: 100%; height: 100%; }
  .park-marker {
    display: flex; align-items: center; justify-content: center;
    padding: 5px 10px; border-radius: 999px; border: 2px solid white;
    font-family: -apple-system, sans-serif; font-size: 13px; font-weight: 700;
    color: white; white-space: nowrap; box-shadow: 0 2px 6px rgba(0,0,0,0.25);
    cursor: pointer;
  }
  .park-marker.selected {
    transform: scale(1.15); box-shadow: 0 3px 10px rgba(0,0,0,0.4);
  }
  .marker-wrap { display: flex; flex-direction: column; align-items: center; }
  .marker-pointer {
    width: 0; height: 0;
    border-left: 5px solid transparent; border-right: 5px solid transparent;
    border-top-width: 7px; border-top-style: solid;
    margin-top: -1px;
  }
</style>
</head>
<body>
<div id="map"></div>
<script>
  var map = L.map('map', { zoomControl: false }).setView(
    [${region.latitude}, ${region.longitude}],
    15
  );
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '© OpenStreetMap'
  }).addTo(map);

  var spaces = ${markersJson};

  spaces.forEach(function(s) {
    var price = '$' + s.price.toLocaleString('es-CO');
    var html = '<div class="marker-wrap">'
      + '<div class="park-marker' + (s.selected ? ' selected' : '') + '" style="background:' + s.color + '">' + price + '</div>'
      + '<div class="marker-pointer" style="border-top-color:' + s.color + '"></div>'
      + '</div>';

    var icon = L.divIcon({ html: html, className: '', iconAnchor: [0, 0] });
    L.marker([s.lat, s.lng], { icon: icon })
      .addTo(map)
      .on('click', function() {
        window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'markerPress', id: s.id }));
      });
  });

  map.on('moveend', function() {
    var c = map.getCenter();
    var b = map.getBounds();
    window.ReactNativeWebView.postMessage(JSON.stringify({
      type: 'regionChange',
      latitude: c.lat,
      longitude: c.lng,
      latitudeDelta: b.getNorth() - b.getSouth(),
      longitudeDelta: b.getEast() - b.getWest(),
    }));
  });
</script>
</body>
</html>`;
}

export function LeafletMap({ spaces, initialRegion, selectedId, onMarkerPress, style }: LeafletMapProps) {
  const webViewRef = useRef<WebView>(null);

  const html = buildHtml(spaces, initialRegion, selectedId);

  return (
    <WebView
      ref={webViewRef}
      style={[StyleSheet.absoluteFill, style]}
      source={{ html }}
      originWhitelist={['*']}
      javaScriptEnabled
      onMessage={(e) => {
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
