import type {LngLat} from './types.ts';

/**
 * Antarctica in its own projection (EPSG:3031, polar stereographic) on the ordinary flat map: a place gets the coordinates at which
 * MapLibre draws it on Esri's Antarctic_Imagery tiles. Shapes, flags and angles are true; scale differs by a few percent.
 * Everything in a beat with `world: 'polar'` is written as polar(lng, lat). Straight up is 0 degrees east.
 */
const A = 6378137, E = 0.0818191908426215, rad = Math.PI / 180;
/** Size and corner of Esri's tile grid, in metres. */
const SPAN = 238810.81335399998 * 256, X0 = -33699550.99203, Y0 = 33699551.01703;
const t = (lat: number) => { const s = Math.sin(-lat * rad); return Math.tan(Math.PI / 4 + (lat * rad) / 2) / ((1 - E * s) / (1 + E * s)) ** (E / 2); };
const MC = Math.cos(71 * rad) / Math.sqrt(1 - (E * Math.sin(71 * rad)) ** 2), K = (A * MC) / t(-71);
export const polarMetres = (lng: number, lat: number): [number, number] => { const r = lat <= -89.9999 ? 0 : K * t(lat); return [r * Math.sin(lng * rad), r * Math.cos(lng * rad)]; };
export const fromMetres = (x: number, y: number): LngLat => [((x - X0) / SPAN) * 360 - 180, Math.atan(Math.sinh(Math.PI * (1 - (2 * (Y0 - y)) / SPAN))) / rad];
export const polar = (lng: number, lat: number): LngLat => fromMetres(...polarMetres(lng, lat));
export const POLE = polar(0, -90);
/** Imagery ends at this distance from the pole. */
export const RIM = 4.45e6;
