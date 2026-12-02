import React, { useEffect, useMemo, useRef } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { WebView, type WebViewHandle, type WebViewMessageEvent } from './WebView';

import { useTheme } from '../theme';
import type { Coordinates } from '../types';
import { BASE_CSS, BASE_JS, LEAFLET_HEAD, num } from './leaflet';

export interface LocationPickerMapProps {
  /** Ubicacion actual del pin. Si cambia desde afuera (p. ej. "usar mi ubicacion") el mapa se centra ahi. */
  value: Coordinates;
  onChange: (c: Coordinates) => void;
  /** Punto azul con la ubicacion del usuario. */
  userLocation?: Coordinates | null;
  height?: number;
  /** Se llama al empezar/terminar de tocar el mapa (sirve para pausar el scroll del padre). */
  onInteractionChange?: (active: boolean) => void;
  style?: StyleProp<ViewStyle>;
}

const PIN_COLOR = '#2BA84A';

function buildHtml(initial: Coordinates): string {
  return `<!DOCTYPE html>
<html><head>${LEAFLET_HEAD}<style>${BASE_CSS}
  .pick-pin { position: absolute; left: 0; top: 0; transform: translate(-50%, -100%);
    display: flex; flex-direction: column; align-items: center; }
  .pick-head { width: 26px; height: 26px; border-radius: 50% 50% 50% 0; transform: rotate(-45deg);
    background: ${PIN_COLOR}; border: 3px solid white; box-shadow: 0 2px 6px rgba(0,0,0,0.35); }
  .pick-wrap { padding-bottom: 6px; }
</style></head>
<body><div id="map"></div>
<script>
  ${BASE_JS}
  var start = [${num(initial.latitude)}, ${num(initial.longitude)}];
  var map = L.map('map', { zoomControl: true, attributionControl: true }).setView(start, 17);
  addTiles(map);

  var pinIcon = L.divIcon({
    html: '<div class="pick-pin"><div class="pick-wrap"><div class="pick-head"></div></div></div>',
    className: '', iconSize: [0, 0], iconAnchor: [0, 0],
  });
  var pin = L.marker(start, { icon: pinIcon, draggable: true, autoPan: true }).addTo(map);
  var userMarker = null;

  function report(ll) { post({ type: 'pick', latitude: ll.lat, longitude: ll.lng }); }

  map.on('click', function(e) { pin.setLatLng(e.latlng); report(e.latlng); });
  pin.on('dragend', function() { report(pin.getLatLng()); });

  window.addEventListener('resize', function() {
    map.invalidateSize();
    map.setView(pin.getLatLng(), map.getZoom());
  });

  document.addEventListener('message', function(e) {
    try {
      var msg = JSON.parse(e.data);
      if (msg.type === 'setPin') {
        var ll = L.latLng(msg.latitude, msg.longitude);
        pin.setLatLng(ll);
        map.setView(ll, Math.max(map.getZoom(), 17));
      } else if (msg.type === 'setUser') {
        if (userMarker) { map.removeLayer(userMarker); userMarker = null; }
        if (msg.latitude != null) {
          userMarker = L.marker([msg.latitude, msg.longitude], { icon: userIcon(), interactive: false, zIndexOffset: -1000 }).addTo(map);
        }
      }
    } catch (err) {}
  });
  post({ type: 'ready' });
</script></body></html>`;
}

function send(ref: React.RefObject<WebViewHandle | null>, payload: object) {
  const data = JSON.stringify(JSON.stringify(payload));
  ref.current?.injectJavaScript(
    `document.dispatchEvent(new MessageEvent('message',{data:${data}}));true;`,
  );
}

const same = (a: Coordinates | null, b: Coordinates) =>
  !!a && Math.abs(a.latitude - b.latitude) < 1e-7 && Math.abs(a.longitude - b.longitude) < 1e-7;

/**
 * Mapa para elegir la ubicacion de un parqueadero: tocar el mapa mueve el pin,
 * y el pin tambien se puede arrastrar. Leaflet + OpenStreetMap (sin API key).
 */
export function LocationPickerMap({
  value,
  onChange,
  userLocation,
  height = 240,
  onInteractionChange,
  style,
}: LocationPickerMapProps) {
  const theme = useTheme();
  const ref = useRef<WebViewHandle>(null);
  const ready = useRef(false);
  // Ultima coordenada que vino del propio mapa: si `value` coincide no se re-centra.
  const lastFromMap = useRef<Coordinates | null>(null);

  // El HTML se arma una sola vez; los cambios posteriores se inyectan.
  const initial = useRef(value).current;
  const html = useMemo(() => buildHtml(initial), [initial]);

  useEffect(() => {
    if (!ready.current || same(lastFromMap.current, value)) return;
    send(ref, { type: 'setPin', latitude: value.latitude, longitude: value.longitude });
  }, [value]);

  useEffect(() => {
    if (!ready.current) return;
    send(ref, {
      type: 'setUser',
      latitude: userLocation?.latitude ?? null,
      longitude: userLocation?.longitude ?? null,
    });
  }, [userLocation]);

  return (
    <View
      style={[
        styles.wrap,
        {
          height,
          borderRadius: theme.radii.lg,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: theme.colors.border,
        },
        style,
      ]}
      onTouchStart={() => onInteractionChange?.(true)}
      onTouchEnd={() => onInteractionChange?.(false)}
      onTouchCancel={() => onInteractionChange?.(false)}
    >
      <WebView
        ref={ref}
        style={StyleSheet.absoluteFill}
        source={{ html }}
        originWhitelist={['*']}
        javaScriptEnabled
        cacheEnabled
        scrollEnabled={false}
        nestedScrollEnabled
        androidLayerType="hardware"
        onMessage={(e: WebViewMessageEvent) => {
          try {
            const msg = JSON.parse(e.nativeEvent.data);
            if (msg.type === 'ready') {
              ready.current = true;
              // Sincroniza lo que haya cambiado mientras el WebView cargaba.
              if (!same(initial, value)) {
                send(ref, { type: 'setPin', latitude: value.latitude, longitude: value.longitude });
              }
              if (userLocation) {
                send(ref, { type: 'setUser', ...userLocation });
              }
            } else if (msg.type === 'pick') {
              const c = { latitude: msg.latitude, longitude: msg.longitude };
              lastFromMap.current = c;
              onChange(c);
            }
          } catch {}
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: '100%', overflow: 'hidden' },
});
