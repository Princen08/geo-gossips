import React, {createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
import {AbsoluteFill, cancelRender, continueRender, delayRender, getRemotionEnvironment, staticFile, useCurrentFrame} from 'remotion';
import maplibregl, {type LayerSpecification, type Map as GLMap, type SourceSpecification} from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import {createMapElements, type Areas} from './mapLayers.ts';
import {cameraAt, ramp} from './motion.ts';
import {C, H, MAP_PADDING, W} from './theme.ts';
import {fontsReady} from './fonts.ts';
import {Paper} from '../components/Atmosphere.tsx';
import type {Timeline} from './timeline.ts';
import type {LngLat, VideoConfig} from './types.ts';

type Projected = {x: number; y: number; visible: boolean};
const ProjectContext = createContext<(p: LngLat) => Projected>(() => ({x: 0, y: 0, visible: false}));
/** Screen position of a coordinate in the current frame, terrain height included. */
export const useProject = () => useContext(ProjectContext);

const AreasContext = createContext<Areas>({});
export const useAreas = () => useContext(AreasContext);

const json = async (file: string) => {
  const res = await fetch(staticFile(file));
  if (!res.ok) throw new Error(`Missing public/${file}. Run: npm run setup-video -- <video-id>`);
  return res.json();
};
/** Streamed while rendering and never written to disk: Esri's terms do not allow harvesting tiles. */
const ESRI_TILES = 'https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
/** MapLibre replaces {z}/{x}/{y} itself, so the template must stay unencoded. */
const tiles = (dir: string, ext: string) => [`${window.location.origin}${staticFile(dir)}/{z}/{x}/{y}.${ext}`];

const load = async (container: HTMLElement, v: VideoConfig, t: Timeline, esriTiles = ESRI_TILES, pixelRatio = 1) => {
  await fontsReady;
  const [areas, borders, metas] = await Promise.all([
    json(`geo/${v.id}/areas.json`) as Promise<Areas>,
    json(`geo/${v.id}/borders.json`),
    Promise.all((v.regions ?? []).map(async (r) => ({...r, ...(await json(`basemap/regions/${r.id}/meta.json`))}))),
  ]);
  const flags: Record<string, HTMLImageElement> = {};
  for (const {el} of t.elements) if (el.type === 'flag') {
    const img = new Image();
    img.src = staticFile(`flags/${el.iso2.toLowerCase()}.svg`);
    await img.decode();
    flags[el.iso2.toLowerCase()] = img;
  }

  const sources: Record<string, SourceSpecification> = {
    world: {type: 'raster', tiles: tiles('basemap/world', 'jpg'), tileSize: 256, maxzoom: 5},
    borders: {type: 'geojson', data: {type: 'Feature', properties: {}, geometry: borders}},
  };
  const layers: LayerSpecification[] = [{id: 'world', type: 'raster', source: 'world', paint: {'raster-fade-duration': 0}}];
  if (v.projection !== 'globe') {
    sources.sheet = {type: 'geojson', data: {type: 'Feature', properties: {}, geometry: {type: 'Polygon', coordinates: [[[-180, -85.05], [180, -85.05], [180, 85.05], [-180, 85.05], [-180, -85.05]]]}}};
    layers.push({id: 'sheet', type: 'line', source: 'sheet', paint: {'line-color': '#fff', 'line-width': 9}});
  }
  const esri = v.imagery === 'esri';
  if (!esri) for (const m of metas) {
    sources[`r-${m.id}`] = {type: 'raster', tiles: tiles(`basemap/regions/${m.id}`, 'webp'), tileSize: 256, minzoom: m.minZoom, maxzoom: m.maxZoom, bounds: m.bounds};
    layers.push({id: `r-${m.id}`, type: 'raster', source: `r-${m.id}`, paint: {
      'raster-fade-duration': 0,
      // Sharper imagery melts in while the camera descends; there is no visible switch.
      'raster-opacity': ['interpolate', ['linear'], ['zoom'], m.minZoom - 0.9, 0, m.minZoom + 0.1, 1],
    }});
  }
  if (esri) {
    sources.esri = {type: 'raster', tiles: [esriTiles], tileSize: 256, minzoom: 6, maxzoom: 18};
    layers.push({id: 'esri', type: 'raster', source: 'esri', paint: {'raster-fade-duration': 0, 'raster-opacity': ['interpolate', ['linear'], ['zoom'], 5.6, 0, 6.8, 1]}});
  }
  const dem = metas.find((m) => m.demMaxZoom);
  if (dem) sources.dem = {type: 'raster-dem', tiles: tiles(`basemap/regions/${dem.id}/dem`, 'png'), tileSize: 256, encoding: 'terrarium', minzoom: dem.minZoom, maxzoom: dem.demMaxZoom, bounds: dem.demBounds};
  layers.push({id: 'borders', type: 'line', source: 'borders', paint: {'line-color': '#fff', 'line-width': 1.4, 'line-opacity': 0}});

  const map = new maplibregl.Map({
    container, interactive: false, attributionControl: false, fadeDuration: 0, pixelRatio, maxPitch: 80,
    canvasContextAttributes: {preserveDrawingBuffer: true, antialias: false},
    center: v.start.center, zoom: v.start.zoom,
    // One sheet of the world that may leave the frame, instead of an endless strip.
    renderWorldCopies: false, minZoom: 0, transformConstrain: (center, zoom) => ({center, zoom}),
    style: {
      version: 8, sources, layers,
      // Every frame sets final values itself; a transition would only blur them over wall-clock time.
      transition: {duration: 0, delay: 0}, projection: {type: v.projection ?? 'mercator'},
      sky: {'atmosphere-blend': ['interpolate', ['linear'], ['zoom'], 2.6, 1, 3.6, 0]},
    },
  });
  map.on('error', (e) => cancelRender(e.error));
  const vintage = t.beats.some((b) => b.grade === 'vintage') ? await json(`geo/${v.id}/vintage.json`) : null;
  await new Promise<void>((r) => map.once('load', () => r()));
  if (vintage) {
    const line = (id: string, source: string, color: string, width: number, blur: number) =>
      map.addLayer({id, type: 'line', source, layout: {'line-cap': 'round', 'line-join': 'round'}, paint: {'line-color': color, 'line-width': width, 'line-blur': blur, 'line-opacity': 0}});
    for (const k of ['land', 'coast', 'rivers']) map.addSource(`v-${k}`, {type: 'geojson', tolerance: 0.2, data: {type: 'Feature', properties: {}, geometry: vintage[k]}});
    map.addLayer({id: 'v-sea', type: 'background', paint: {'background-color': '#b3bfa6', 'background-opacity': 0}});
    line('v-shore', 'v-coast', '#5d7468', 34, 26);
    // A little of the grey satellite relief shines through, like hand-drawn hills.
    map.addLayer({id: 'v-land', type: 'fill', source: 'v-land', paint: {'fill-color': '#ead6a6', 'fill-opacity': 0, 'fill-antialias': false}});
    line('v-river', 'v-rivers', '#5f7680', 3, 0.6);
    line('v-coast', 'v-coast', '#4b2f17', 3, 0.5);
  }
  map.setPadding(MAP_PADDING);
  const update = createMapElements(map, t.elements, areas, flags, t.fps, v.accent ?? C.focus);
  return {map, update, areas, vintage: !!vintage, rasters: ['world', ...(esri ? ['esri'] : metas.map((m) => `r-${m.id}`))], demFrom: dem?.minZoom as number | undefined};
};

/** How much of the picture is old paper, 0 to 1. The satellite melts into it at the start of the beat, and back. */
export const paperAt = (frame: number, t: Timeline) => {
  const i = Math.max(0, t.beats.findIndex((b) => frame < b.to)), on = (k: number) => (t.beats[k]?.grade === 'vintage' ? 1 : 0);
  return on(i - 1) + (on(i) - on(i - 1)) * ramp(frame, t.beats[i].from, 0.75 * t.fps, 'glide');
};

export const MapStage: React.FC<{video: VideoConfig; timeline: Timeline; esriTiles?: string; pixelRatio?: number; children: React.ReactNode}> = ({video, timeline, esriTiles, pixelRatio, children}) => {
  const frame = useCurrentFrame();
  const box = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<Awaited<ReturnType<typeof load>> | null>(null);
  const [settled, setSettled] = useState({frame: -1, tick: 0});
  const pending = useRef<number | null>(null);
  const loading = useRef<number | null>(null);
  const rendering = getRemotionEnvironment().isRendering;

  useEffect(() => {
    const handle = delayRender('Loading map', {timeoutInMilliseconds: 120000});
    let map: GLMap | undefined, dead = false;
    load(box.current!, video, timeline, esriTiles, pixelRatio).then((s) => {
      map = s.map;
      if (dead) return s.map.remove();
      loading.current = handle; // released by the first applied frame, never before it
      setStage(s);
    }, cancelRender);
    return () => { dead = true; map?.remove(); continueRender(handle); };
  }, [video, timeline, esriTiles, pixelRatio]);

  useLayoutEffect(() => {
    if (!stage) return;
    const {map, update, rasters, demFrom} = stage;
    const pose = cameraAt(frame, video, timeline);
    if (demFrom !== undefined) {
      // 3D terrain is by far the most expensive layer, and invisible from high above.
      const lift = Math.min(1, Math.max(0, (pose.zoom - demFrom + 0.8) / 1.2));
      if (lift > 0 && !map.getTerrain()) map.setTerrain({source: 'dem', exaggeration: 0});
      if (lift === 0 && map.getTerrain()) map.setTerrain(null);
      if (map.terrain) map.terrain.exaggeration = (video.terrainExaggeration ?? 1.5) * lift;
    }
    map.jumpTo(pose);
    // MapLibre would choose this frame's tiles with the ground height of the frame before, which leaves holes at
    // the horizon while the camera moves. So the height is set first.
    if (map.terrain) {
      const z = map.transform.tileZoom, tr = map.transform as unknown as {setMinElevationForCurrentTile(v: number): void; setElevation(v: number): void};
      tr.setMinElevationForCurrentTile(map.terrain.getMinTileElevationForLngLatZoom(map.transform.center, z));
      tr.setElevation(map.terrain.getElevationForLngLatZoom(map.transform.center, z));
    }
    update(frame);

    const s = timeline.fps / 60;
    const index = Math.max(0, timeline.beats.findIndex((b) => frame < b.to));
    const level = (i: number) => (timeline.beats[i]?.grade === 'data' ? 1 : 0);
    const mixIn = ramp(frame, timeline.beats[index].from, 22 * s, 'glide');
    const d = Math.max(level(index - 1) + (level(index) - level(index - 1)) * mixIn, paperAt(frame, timeline));
    if (stage.vintage) {
      const o = paperAt(frame, timeline);
      for (const [id, prop, max] of [['v-sea', 'background-opacity', 0.93], ['v-shore', 'line-opacity', 0.55], ['v-land', 'fill-opacity', 0.8], ['v-river', 'line-opacity', 0.85], ['v-coast', 'line-opacity', 0.9]] as const) map.setPaintProperty(id, prop, max * o);
    }
    for (const id of rasters) {
      map.setPaintProperty(id, 'raster-brightness-max', (video.brightness ?? 1) * (1 - 0.42 * d));
      map.setPaintProperty(id, 'raster-brightness-min', id === 'esri' ? 0.05 : 0);
      map.setPaintProperty(id, 'raster-saturation', (id === 'esri' ? 0.06 : 0) - 0.78 * d);
      map.setPaintProperty(id, 'raster-contrast', 0.03 + 0.05 * d);
    }
    // Reference borders stay hidden during the opening glide.
    map.setPaintProperty('borders', 'line-opacity', 0.26 * ramp(frame, 2.5 * timeline.fps, 40 * s, 'glide') * (1 - paperAt(frame, timeline)));

    if (!rendering) {
      setSettled((p) => ({frame, tick: p.tick + 1}));
      return;
    }
    const handle = delayRender(`Map tiles for frame ${frame}`, {timeoutInMilliseconds: 60000});
    pending.current = handle;
    if (loading.current !== null) {
      continueRender(loading.current);
      loading.current = null;
    }
    const onIdle = () => setSettled((p) => ({frame, tick: p.tick + 1}));
    map.once('idle', onIdle);
    map.triggerRepaint();
    return () => { map.off('idle', onIdle); continueRender(handle); };
  }, [frame, stage, timeline, video, rendering]);

  // Labels were re-projected with the final terrain height; only now may the frame be captured.
  useLayoutEffect(() => {
    if (settled.frame === frame && pending.current !== null) {
      continueRender(pending.current);
      pending.current = null;
    }
  }, [settled, frame]);

  const project = useMemo(() => (p: LngLat): Projected => {
    if (!stage) return {x: 0, y: 0, visible: false};
    const {x, y} = stage.map.project(p);
    return {x, y, visible: !stage.map.transform.isLocationOccluded(new maplibregl.LngLat(...p))};
  }, [stage, settled]);

  // Directional blur for whip-pans: how far the old centre travels across the screen in 1/60 s.
  let blur = [0, 0];
  if (stage && frame > 0) {
    const old = stage.map.project(cameraAt(frame - 1, video, timeline).center);
    const now = stage.map.project(stage.map.getCenter());
    const v = [old.x - now.x, old.y - now.y].map((d) => (Math.abs(d) * timeline.fps) / 60);
    if (Math.hypot(...v) > 60) blur = v.map((d) => Math.min(26, d * 0.11));
  }

  // The table under the sheet: navy with a faint graticule that moves with the map.
  let table: React.ReactNode = null;
  if (stage && video.projection !== 'globe' && stage.map.getZoom() < 4.5) {
    const a = stage.map.project([0, 0]), b = stage.map.project([45, 0]), cell = Math.max(60, Math.hypot(b.x - a.x, b.y - a.y));
    const line = 'rgba(255,255,255,.13) 0 2px, transparent 2px';
    table = <div style={{position: 'absolute', left: a.x - 40 * cell, top: a.y - 40 * cell, width: 80 * cell, height: 80 * cell, transform: `rotate(${Math.atan2(b.y - a.y, b.x - a.x)}rad)`,
      background: `linear-gradient(90deg, ${line}), linear-gradient(${line}), #1d4c86`, backgroundSize: `${cell}px ${cell}px`}} />;
  }

  return (
    <AbsoluteFill style={{overflow: 'hidden', background: video.projection === 'globe' ? 'radial-gradient(120% 70% at 50% 35%, #0a1c30 0%, #040a12 70%)' : '#1d4c86'}}>
      {table}
      <svg width={0} height={0} style={{position: 'absolute'}}><filter id="whip" x="0" y="0" width="1" height="1"><feGaussianBlur stdDeviation={`${blur[0]} ${blur[1]}`} edgeMode="duplicate" /></filter></svg>
      <div style={{width: W, height: H, position: 'absolute', filter: blur[0] + blur[1] > 1 ? 'url(#whip)' : undefined}}>
        <div ref={box} style={{width: W, height: H, position: 'absolute'}} />
      </div>
      {stage?.vintage ? <Paper level={paperAt(frame, timeline)} /> : null}
      {stage ? <AreasContext.Provider value={stage.areas}><ProjectContext.Provider value={project}>{children}</ProjectContext.Provider></AreasContext.Provider> : null}
    </AbsoluteFill>
  );
};
