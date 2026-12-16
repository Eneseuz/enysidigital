import { Color } from 'three';

/* Colours are converted to linear space by three's colour management. */
export const LIME = new Color('#C6FF00');
export const CHROME = new Color('#D3D8D9');
export const CHROME_DARK = new Color('#0E1312');
export const LIME_HDR = LIME.clone().multiplyScalar(2.4);
export const CHROME_HDR = CHROME.clone().multiplyScalar(1.3);
