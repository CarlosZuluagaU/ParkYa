import type { ComponentType, RefAttributes } from 'react';
import RNWebView, { type WebViewMessageEvent, type WebViewProps } from 'react-native-webview';

/**
 * react-native-webview 14 publica sus tipos como `class WebView<P = undefined>`,
 * que con @types/react 19.3 deja `ref` y los callbacks sin tipar (props `never`).
 * Este alias reexpone el mismo componente con tipos que si funcionan.
 */
export type WebViewHandle = Pick<RNWebView, 'injectJavaScript' | 'postMessage' | 'reload'>;

export const WebView = RNWebView as unknown as ComponentType<
  WebViewProps & RefAttributes<WebViewHandle>
>;

export type { WebViewMessageEvent };
