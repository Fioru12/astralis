/**
 * Tipi d'appoggio per `npm run typecheck` (jsconfig.json). Non finisce nel sito.
 *
 * Gli elementi cercati con querySelector o arrivati da un evento sono generici:
 * qui si dichiarano le proprietà che il codice usa, senza conversioni ovunque.
 */
interface EventTarget {
  style?: any;
  dataset?: any;
  onclick?: any;
  value?: any;
  checked?: any;
  disabled?: any;
  title?: any;
  placeholder?: any;
  tagName?: any;
  isContentEditable?: any;
  width?: any;
  height?: any;
  offsetWidth?: any;
  offsetHeight?: any;
  matches?: any;
  closest?: any;
  click?: any;
  focus?: any;
  hidden?: any;
  tabIndex?: any;
  onchange?: any;
  select?: any;
  getAttribute?: any;
  getContext?: any;
}

interface Event {
  key?: any;
}

interface Window {
  openGalaxyModal?: () => void;
  webkitAudioContext?: typeof AudioContext;
  __solarStarted?: boolean;
  __astralisLangHook?: boolean;
  __pwaInstallPrompt?: Event;
}

interface Navigator {
  xr?: any;
  deviceMemory?: number;
}
