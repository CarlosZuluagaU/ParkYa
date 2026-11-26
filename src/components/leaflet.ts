import type { SpaceStatus } from '../types';

/**
 * Piezas compartidas por los mapas basados en WebView + Leaflet + OpenStreetMap
 * (LeafletMap, MiniMap y LocationPickerMap). No requieren API key y funcionan
 * en Expo Go.
 */

export function statusColor(status: SpaceStatus): string {
  switch (status) {
    case 'available': return '#2BA84A';
    case 'reserved':  return '#F59E0B';
    case 'occupied':  return '#EF4444';
    default:          return '#9CA3AF';
  }
}

export const LEAFLET_HEAD = `
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>`;

export const BASE_CSS = `
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body, #map { width: 100%; height: 100%; }
  .park-marker {
    display: flex; align-items: center; justify-content: center;
    padding: 5px 10px; border-radius: 999px; border: 2px solid white;
    font-family: -apple-system, sans-serif; font-size: 13px; font-weight: 700;
    color: white; white-space: nowrap; box-shadow: 0 2px 6px rgba(0,0,0,0.25);
    cursor: pointer; transition: transform 0.15s;
  }
  .park-marker.selected {
    transform: scale(1.15); box-shadow: 0 3px 10px rgba(0,0,0,0.4);
  }
  /* La punta del pin queda exactamente sobre la coordenada */
  .marker-wrap {
    position: absolute; left: 0; top: 0; transform: translate(-50%, -100%);
    display: flex; flex-direction: column; align-items: center;
  }
  .marker-pointer {
    width: 0; height: 0;
    border-left: 5px solid transparent; border-right: 5px solid transparent;
    border-top-width: 7px; border-top-style: solid;
    margin-top: -1px;
  }
  .user-dot {
    width: 16px; height: 16px; border-radius: 50%;
    background: #2563EB; border: 3px solid white;
    box-shadow: 0 0 0 6px rgba(37,99,235,0.25);
    transform: translate(-50%, -50%);
  }`;

/** JS (dentro del HTML) que define `addTiles(map)`, `priceIcon(...)` y `userIcon()`. */
export const BASE_JS = `
  function addTiles(map) {
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap'
    }).addTo(map);
  }
  function priceIcon(label, color) {
    var html = '<div class="marker-wrap">'
      + '<div class="park-marker" style="background:' + color + '">' + label + '</div>'
      + '<div class="marker-pointer" style="border-top-color:' + color + '"></div>'
      + '</div>';
    return L.divIcon({ html: html, className: '', iconSize: [0, 0], iconAnchor: [0, 0] });
  }
  function userIcon() {
    return L.divIcon({ html: '<div class="user-dot"></div>', className: '', iconSize: [0, 0], iconAnchor: [0, 0] });
  }
  function post(obj) {
    if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(JSON.stringify(obj));
  }`;

/** "$4.500" con separador de miles colombiano, calculado en RN (no depende del WebView). */
export function priceLabel(price?: number): string {
  if (price == null) return '';
  return '$' + Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/** Numero seguro para interpolar en el HTML (evita NaN/undefined en el JS). */
export function num(n: number): string {
  return Number.isFinite(n) ? String(n) : '0';
}
