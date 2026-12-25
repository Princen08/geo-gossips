import React, {createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
import {AbsoluteFill, cancelRender, continueRender, delayRender, getRemotionEnvironment, staticFile, useCurrentFrame} from 'remotion';
import maplibregl, {type LayerSpecification, type Map as GLMap, type SourceSpecification} from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import {createMapElements, type Areas} from './mapLayers.ts';
import {cameraAt, ramp} from './motion.ts';
import {C, H, MAP_PADDING, W} from './theme.ts';
import {fontsReady} from './fonts.ts';
import type {Timeline} from './timeline.ts';
import type {LngLat, VideoConfig} from './types.ts';

type Projected = {x: number; y: number; visible: boolean};
const ProjectContext = createContext<(p: LngLat) => Projected>(() => ({x: 0, y: 0, visible: false}));
/** Screen position of a coordinate in the current frame, terrain height included. */
export const useProject = () => useContext(ProjectContext);

const AreasContext = createContext<Areas>({});
export const useAreas = () => useContext(AreasContext);
/** The finished map picture of this frame, for effects that move pieces of it. */
const CanvasContext = createContext<HTMLCanvasElement | null>(null);
export const useMapCanvas = () => useContext(CanvasContext);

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
  // A 4K picture needs imagery one level finer, or the ground is only enlarged.
  const tileSize = pixelRatio > 1 ? 128 : 256;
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
    world: {type: 'raster', tiles: tiles('basemap/world', 'jpg'), tileSize, maxzoom: 5},
    borders: {type: 'geojson', data: {type: 'Feature', properties: {}, geometry: borders}},
  };
  const layers: LayerSpecification[] = [{id: 'world', type: 'raster', source: 'world', paint: {'raster-fade-duration': 0}}];
  if (t.beats.some((b) => b.projection !== 'globe')) {
    // Many points and no simplifying, or the edge stays straight and cuts across the sheet while that bends.
    const corners = [[-180, -85.05], [180, -85.05], [180, 85.05], [-180, 85.05], [-180, -85.05]], n = 120;
    const edge = corners.slice(1).flatMap((b, i) => Array.from({length: n}, (_, k) => corners[i].map((a, d) => a + ((b[d] - a) * k) / n))).concat([corners[0]]);
    sources.sheet = {type: 'geojson', tolerance: 0, data: {type: 'Feature', properties: {}, geometry: {type: 'LineString', coordinates: edge}}};
    layers.push({id: 'sheet', type: 'line', source: 'sheet', paint: {'line-color': '#fff', 'line-width': 9}});
  }
  const esri = v.imagery === 'esri';
  if (!esri) for (const m of metas) {
    sources[`r-${m.id}`] = {type: 'raster', tiles: tiles(`basemap/regions/${m.id}`, 'webp'), tileSize, minzoom: m.minZoom, maxzoom: m.maxZoom, bounds: m.bounds};
    layers.push({id: `r-${m.id}`, type: 'raster', source: `r-${m.id}`, paint: {
      'raster-fade-duration': 0,
      // Sharper imagery melts in while the camera descends; there is no visible switch.
      'raster-opacity': ['interpolate', ['linear'], ['zoom'], m.minZoom - 0.9, 0, m.minZoom + 0.1, 1],
    }});
  }
  if (esri) {
    const fade = (from: number, to: number) => ({'raster-fade-duration': 0, 'raster-opacity': ['interpolate', ['linear'], ['zoom'], from, 0, to, 1] as never});
    // From level 12 Esri shows other photos, with clouds and seams in a wide view, and would replace the calm ones in one frame.
    // So wide views stay on level 11, and the fine photos melt in while the camera descends. Level 12 starts at map zoom 10.5 in Full HD and 9.5 in 4K.
    const from = pixelRatio > 1 ? 10.2 : 10.5, to = pixelRatio > 1 ? 10.9 : 11.2;
    sources.esri = {type: 'raster', tiles: [esriTiles], tileSize, minzoom: 6, maxzoom: 11};
    layers.push({id: 'esri', type: 'raster', source: 'esri', paint: fade(5.6, 6.8)});
    sources['esri-fine'] = {type: 'raster', tiles: [esriTiles], tileSize, minzoom: 12, maxzoom: 18};
    layers.push({id: 'esri-fine', type: 'raster', source: 'esri-fine', minzoom: from, paint: fade(from, to)});
  }
  const dem = metas.find((m) => m.demMaxZoom);
  if (dem) sources.dem = {type: 'raster-dem', tiles: tiles(`basemap/regions/${dem.id}/dem`, 'png'), tileSize: 256, encoding: 'terrarium', minzoom: dem.minZoom, maxzoom: dem.demMaxZoom, bounds: dem.demBounds};
  layers.push({id: 'borders', type: 'line', source: 'borders', paint: {'line-color': '#fff', 'line-width': 1.4, 'line-opacity': 0}});

  // The map redraws after every batch of tiles, and one 4K redraw takes seconds without a GPU: fetch all tiles of a frame in one batch, not 16 at a time.
  maplibregl.setMaxParallelImageRequests(1024);
  const map = new maplibregl.Map({
    container, interactive: false, attributionControl: false, fadeDuration: 0, pixelRatio, maxPitch: 80,
    canvasContextAttributes: {preserveDrawingBuffer: true, antialias: false},
    center: v.start.center, zoom: v.start.zoom,
    // One sheet of the world that may leave the frame, instead of an endless strip.
    renderWorldCopies: false, minZoom: -2, transformConstrain: (center, zoom) => ({center, zoom}),
    style: {
      version: 8, sources, layers,
      // Every frame sets final values itself; a transition would only blur them over wall-clock time.
      transition: {duration: 0, delay: 0}, projection: {type: t.beats[0]?.projection ?? 'mercator'},
      sky: {'atmosphere-blend': ['interpolate', ['linear'], ['zoom'], 2.6, 1, 3.6, 0]},
    },
  });
  map.on('error', (e) => cancelRender(e.error));
  await new Promise<void>((r) => map.once('load', () => r()));
  map.setPadding(MAP_PADDING);
  // While tiles arrive the map redraws after every batch, and without a GPU each drawing is slow. Only the complete one is wanted.
  const gate = {draw: true, painted: false}, painter = map.painter as unknown as {render(...a: unknown[]): void}, paint = painter.render.bind(painter);
  painter.render = (...a) => {
    if (gate.draw) { gate.painted = true; return paint(...a); }
    // Pictures (flags, ground names) only count as loaded once they are prepared; without this the map would wait for them for ever.
    const {tileManagers} = map.style as unknown as {tileManagers: Record<string, {used?: boolean; prepare(c: unknown): void}>};
    for (const m of Object.values(tileManagers)) if (m.used) m.prepare(map.painter.context);
  };
  const update = createMapElements(map, t.elements.map((e) => (e.to >= t.frames ? {...e, to: e.to + 2 * t.fps} : e)), areas, flags, t.fps, v.accent ?? C.focus);
  return {map, gate, update, areas, rasters: ['world', ...(esri ? ['esri', 'esri-fine'] : metas.map((m) => `r-${m.id}`))], demFrom: dem?.minZoom as number | undefined};
};

/** 0 = flat sheet, 1 = globe. Between two beats with different shapes the sheet bends into a ball, or unrolls. */
export const roundness = (frame: number, t: Timeline) => {
  const i = Math.max(0, t.beats.findIndex((b) => frame < b.to)), at = (k: number) => (t.beats[k]?.projection === 'globe' ? 1 : 0), old = at(Math.max(0, i - 1));
  return old === at(i) ? old : old + (at(i) - old) * ramp(frame, t.beats[i].from, 1.6 * t.fps, 'glide');
};

type Flat = {point: {x: number; y: number}; signedDistanceFromCamera: number; isOccluded: boolean};
type Inner = {projectTileCoordinates(x: number, y: number, tile: unknown): Flat};
const WHOLE = {wrap: 0, key: '000', canonical: {x: 0, y: 0, z: 0, key: '000'}};
/** Where a place is on the picture. While the sheet bends, MapLibre itself only answers for the finished ball; this mixes both shapes as the shader does. */
const spot = (map: GLMap, p: LngLat, round: number): Projected => {
  // React asks once before the map has taken the shape of a new frame; that answer is replaced as soon as the map is ready.
  if (round <= 0 || round >= 1 || !('_mercatorTransform' in map.transform)) return {...map.project(p), visible: !map.transform.isLocationOccluded(new maplibregl.LngLat(...p))};
  const tr = map.transform as unknown as {_mercatorTransform: Inner; _verticalPerspectiveTransform: Inner; width: number; height: number};
  const m = maplibregl.MercatorCoordinate.fromLngLat(p), [a, b] = [tr._mercatorTransform, tr._verticalPerspectiveTransform].map((t) => t.projectTileCoordinates(m.x * 8192, m.y * 8192, WHOLE));
  const wa = a.signedDistanceFromCamera * (1 - round), wb = b.signedDistanceFromCamera * round, at = (k: 'x' | 'y') => (a.point[k] * wa + b.point[k] * wb) / (wa + wb);
  return {x: (at('x') * 0.5 + 0.5) * tr.width, y: (0.5 - at('y') * 0.5) * tr.height, visible: round < 0.5 || !b.isOccluded};
};

export const MapStage: React.FC<{/** Pixels out of focus. */ soft?: number; video: VideoConfig; timeline: Timeline; esriTiles?: string; pixelRatio?: number; children: React.ReactNode}> = ({soft = 0, video, timeline, esriTiles, pixelRatio, children}) => {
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
    const {map, gate, update, rasters, demFrom} = stage;
    const pose = cameraAt(frame, video, timeline);
    if (demFrom !== undefined) {
      // 3D terrain is by far the most expensive layer, and invisible from high above.
      const lift = Math.min(1, Math.max(0, (pose.zoom - demFrom + 0.8) / 1.2));
      if (lift > 0 && !map.getTerrain()) map.setTerrain({source: 'dem', exaggeration: 0});
      if (lift === 0 && map.getTerrain()) map.setTerrain(null);
      if (map.terrain) map.terrain.exaggeration = (video.terrainExaggeration ?? 1.5) * lift;
    }
    const round = roundness(frame, timeline);
    const zoom = pose.zoom + round * Math.log2(Math.max(0.02, Math.cos((pose.center[1] * Math.PI) / 180))), bending = round > 0 && round < 1;
    // The half-bent shape has to be an expression: the plain list ['mercator', 'vertical-perspective', 0.5] is silently drawn as a finished ball.
    // And 'globe' is ignored while such an expression is set, so it goes through 'mercator'.
    if (round === 1 && typeof map.getProjection()?.type !== 'string') map.setProjection({type: 'mercator'});
    map.setProjection({type: round === 0 ? 'mercator' : round === 1 ? 'globe' : ['interpolate', ['linear'], ['zoom'], zoom - round * 4, 'mercator', zoom + (1 - round) * 4, 'vertical-perspective'] as never});
    if (bending) {
      // MapLibre only fetches the tiles of the finished ball's near side, but the open sheet still shows the others.
      // Close up that would be thousands, so there it is every tile within one picture height of the centre.
      const whole = {intersectsFrustum: () => 2, intersectsPlane: () => 2, distanceX: () => 0, distanceY: () => 0}, none = {...whole, intersectsFrustum: () => 0, intersectsPlane: () => 0};
      const mid = maplibregl.MercatorCoordinate.fromLngLat(pose.center), reach = zoom < 3.8 ? 2 : H / (512 * 2 ** Math.min(zoom, pose.zoom));
      const volume = (id: {x: number; y: number; z: number}) => {
        const n = 2 ** id.z, off = (m: number, i: number) => Math.max(0, i / n - m, m - (i + 1) / n);
        return Math.max(off(mid.x, id.x), off(mid.y, id.y)) <= reach ? whole : none;
      };
      const all = {allowVariableZoom: () => false, allowWorldCopies: () => false, getWrap: () => 0, distanceToTile2d: () => 0, getTileBoundingVolume: volume, prepareNextFrame: () => {}};
      (map.transform as unknown as {getCoveringTilesDetailsProvider(): unknown}).getCoveringTilesDetailsProvider = () => all;
    }
    // The air belongs to the finished ball only; round a half-open sheet it would hang there as a loose arc.
    if (timeline.beats.some((b) => b.projection !== 'globe')) map.setSky({'atmosphere-blend': Math.min(1, Math.max(0, 3.6 - zoom)) * Math.min(1, Math.max(0, (round - 0.85) / 0.15))});
    if (map.getLayer('sheet')) map.setPaintProperty('sheet', 'line-opacity', Math.max(0, 1 - 3 * round));
    // On the globe `zoom` sets the size of the planet, whatever the latitude, so flights towards a pole do not swell it.
    map.jumpTo({...pose, zoom});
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
    const mixIn = ramp(frame, timeline.beats[index].from, 40 * s, 'soft');
    const d = level(index - 1) + (level(index) - level(index - 1)) * mixIn;
    for (const id of rasters) {
      map.setPaintProperty(id, 'raster-brightness-max', (video.brightness ?? 1) * (1 - 0.42 * d));
      map.setPaintProperty(id, 'raster-brightness-min', id.startsWith('esri') ? 0.05 : 0);
      map.setPaintProperty(id, 'raster-saturation', (id.startsWith('esri') ? 0.06 : 0) - 0.78 * d);
      map.setPaintProperty(id, 'raster-contrast', 0.03 + 0.05 * d);
    }
    // Reference borders stay hidden during the opening glide, and close up, where they are coarser than the photo.
    map.setPaintProperty('borders', 'line-opacity', 0.26 * ramp(frame, 2.5 * timeline.fps, 40 * s, 'glide') * Math.min(1, Math.max(0, 10 - map.getZoom())));

    if (!rendering) {
      setSettled((p) => ({frame, tick: p.tick + 1}));
      return;
    }
    const handle = delayRender(`Map tiles for frame ${frame}`, {timeoutInMilliseconds: 170000});
    pending.current = handle;
    if (loading.current !== null) {
      continueRender(loading.current);
      loading.current = null;
    }
    // The map also says "idle" right after a skipped drawing. Its picture is then still that of an earlier frame, and effects that copy it would show old ground.
    const onIdle = () => {
      if (!gate.painted) return map.triggerRepaint();
      map.off('idle', onIdle);
      setSettled((p) => ({frame, tick: p.tick + 1}));
    };
    // Not "idle": the globe asks for redraws until a real drawing has measured its curvature.
    const onReady = () => {
      if (!map.style.loaded() || (map as unknown as {_sourcesDirty: boolean})._sourcesDirty) return map.triggerRepaint();
      map.off('render', onReady);
      gate.draw = true;
      map.on('idle', onIdle);
      map.triggerRepaint();
    };
    gate.draw = gate.painted = false;
    map.on('render', onReady);
    map.triggerRepaint();
    // Rarely the map never says "idle", which would stop a whole render: draw once more after 40 s. Not sooner, a 4K frame takes 7 s without a GPU.
    // Never clear tiles here: the frame would be taken without them, as a blurry flash.
    let waited = 0;
    const watchdog = setInterval(() => {
      waited += 40;
      const managers = (map.style as unknown as {tileManagers: Record<string, {loaded(): boolean}>}).tileManagers;
      const stuck = Object.entries(managers).filter(([, tiles]) => !tiles.loaded());
      console.log(`map waits ${waited} s at frame ${frame}: ${stuck.map(([id]) => id).join(', ') || 'no tiles missing'}`);
      map.triggerRepaint();
    }, 40000);
    return () => { clearInterval(watchdog); map.off('render', onReady); map.off('idle', onIdle); continueRender(handle); };
  }, [frame, stage, timeline, video, rendering]);

  // Labels were re-projected with the final terrain height; only now may the frame be captured.
  useLayoutEffect(() => {
    if (settled.frame === frame && pending.current !== null) {
      continueRender(pending.current);
      pending.current = null;
    }
  }, [settled, frame]);

  const round = roundness(frame, timeline);
  const project = useMemo(() => (p: LngLat): Projected => {
    if (!stage) return {x: 0, y: 0, visible: false};
    return spot(stage.map, p, round);
  }, [stage, settled, round]);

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
  if (stage && round < 1 && stage.map.getZoom() < 4.5) {
    const a = spot(stage.map, [0, 0], round), b = spot(stage.map, [45, 0], round), cell = Math.max(60, Math.hypot(b.x - a.x, b.y - a.y));
    const line = 'rgba(255,255,255,.13) 0 2px, transparent 2px';
    table = <div style={{opacity: 1 - round, position: 'absolute', left: a.x - 40 * cell, top: a.y - 40 * cell, width: 80 * cell, height: 80 * cell, transform: `rotate(${Math.atan2(b.y - a.y, b.x - a.x)}rad)`,
      background: `linear-gradient(90deg, ${line}), linear-gradient(${line}), #1d4c86`, backgroundSize: `${cell}px ${cell}px`}} />;
  }

  return (
    <AbsoluteFill style={{overflow: 'hidden', background: 'radial-gradient(120% 70% at 50% 35%, #0a1c30 0%, #040a12 70%)'}}>
      <AbsoluteFill style={{background: '#1d4c86', opacity: 1 - round}} />
      {table}
      <svg width={0} height={0} style={{position: 'absolute'}}><filter id="whip" x="0" y="0" width="1" height="1"><feGaussianBlur stdDeviation={`${blur[0]} ${blur[1]}`} edgeMode="duplicate" /></filter></svg>
      <div style={{width: W, height: H, position: 'absolute', filter: soft > 0.3 ? `blur(${soft}px) brightness(${1 - soft * 0.012})` : blur[0] + blur[1] > 1 ? 'url(#whip)' : undefined, transform: soft > 0.3 ? `scale(${1 + soft * 0.004})` : undefined}}>
        <div ref={box} style={{width: W, height: H, position: 'absolute'}} />
      </div>
      {stage ? <CanvasContext.Provider value={stage.map.getCanvas()}><AreasContext.Provider value={stage.areas}><ProjectContext.Provider value={project}>{children}</ProjectContext.Provider></AreasContext.Provider></CanvasContext.Provider> : null}
    </AbsoluteFill>
  );
};
