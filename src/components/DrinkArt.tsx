import React from 'react';

export type DrinkKind = 'kulhad' | 'teacup' | 'beer' | 'wine' | 'vodka' | 'coffee' | 'espresso';
/** Everything is drawn in a box of 400 x 500, standing on y = 490, in the look of the picture library: painted, dark-brown outline, a small face. */
export const BOX = {w: 400, h: 500, foot: 490};
const INK = '#3a2214';

/** The solid body of each drink: the country's own outline turns into this shape. mouth: where steam leaves. */
export const BODY: Record<DrinkKind, {d: string; mouth?: [number, number, number]}> = {
  kulhad: {d: 'M78 130C78 96 322 96 322 130C318 172 306 206 306 262C306 340 288 420 268 474C264 492 136 492 132 474C112 420 94 340 94 262C94 206 82 172 78 130Z', mouth: [200, 128, 200]},
  teacup: {d: 'M58 236C58 206 306 206 306 236C306 318 276 388 228 416C226 428 238 434 246 442C246 454 118 454 118 442C126 434 138 428 136 416C88 388 58 318 58 236Z', mouth: [182, 232, 200]},
  beer: {d: 'M72 158C72 134 292 134 292 158L284 468C282 492 82 492 80 468Z'},
  wine: {d: 'M168 34C168 26 232 26 232 34L232 60C229 72 229 130 232 158C238 192 286 200 286 256L286 468C286 492 114 492 114 468L114 256C114 200 162 192 168 158C171 130 171 72 168 60Z'},
  vodka: {d: 'M160 84C160 76 240 76 240 84L240 150C242 176 294 176 294 214L288 466C288 492 112 492 112 466L106 214C106 176 158 176 160 150Z'},
  coffee: {d: 'M62 172C62 140 290 140 290 172L290 440C290 494 238 492 176 492C114 492 62 494 62 440Z', mouth: [176, 170, 190]},
  espresso: {d: 'M70 252C70 226 288 226 288 252C288 336 268 402 240 426C230 440 128 440 118 426C90 402 70 336 70 252Z', mouth: [179, 250, 170]},
};

type Mood = 'happy' | 'posh' | 'cool' | 'calm' | 'awake' | 'crazy' | 'merry';
/** blink: 0 open, 1 shut. */
const Face: React.FC<{x: number; y: number; s?: number; mood: Mood; t: number; act: number; dark?: string}> = ({x, y, s = 1, mood, t, act, dark = INK}) => {
  const blink = Math.max(0, 1 - Math.abs(((t + 0.7) % 2.6) - 0.09) / 0.09);
  const eye = (cx: number, r = 1) => <g transform={`translate(${cx} 0) scale(1 ${1 - 0.9 * blink})`}><ellipse rx={12 * r} ry={16 * r} fill={dark} /><circle cx={4} cy={-6} r={4.6 * r} fill="#fff" /><circle cx={-4} cy={6} r={2.2 * r} fill="#fff" opacity={0.8} /></g>;
  const shut = (cx: number) => <path d={`M${cx - 16} -2Q${cx} 13 ${cx + 16} -2`} fill="none" stroke={dark} strokeWidth={7} strokeLinecap="round" />;
  const cheeks = <g fill="#ff7a5c" opacity={0.5}><ellipse cx={-62} cy={24} rx={15} ry={9} /><ellipse cx={62} cy={24} rx={15} ry={9} /></g>;
  const smile = (w = 22, d = 18) => <path d={`M${-w} 26Q0 ${26 + d} ${w} 26`} fill="none" stroke={dark} strokeWidth={7} strokeLinecap="round" />;
  const grin = <g><path d="M-26 22Q0 27 26 22Q22 56 0 56Q-22 56 -26 22Z" fill="#7c1d1d" stroke={dark} strokeWidth={6} strokeLinejoin="round" /><path d="M-13 47Q0 38 13 47Q8 53 0 53Q-8 53 -13 47Z" fill="#ff7d7d" /></g>;
  const body = {
    happy: <>{eye(-36)}{eye(36)}{cheeks}{grin}</>,
    merry: <>{shutUp(-36, dark)}{shutUp(36, dark)}{cheeks}{grin}</>,
    calm: <>{shut(-36)}{shut(36)}{cheeks}{smile()}</>,
    posh: <>{act > 0.5 ? shut(-36) : eye(-36)}{act > 0.5 ? shut(36) : eye(36)}{cheeks}
      {/* Monocle and moustache */}
      <circle cx={36} cy={0} r={27} fill="#dff3ff" fillOpacity={0.25} stroke="#c9962b" strokeWidth={6} /><path d="M58 16Q76 44 66 78" fill="none" stroke="#c9962b" strokeWidth={4} />
      <path d="M0 26C-12 16 -34 18 -48 36C-34 36 -18 42 0 34C18 42 34 36 48 36C34 18 12 16 0 26Z" fill="#5a3a22" stroke={dark} strokeWidth={5} strokeLinejoin="round" /></>,
    cool: <>{eye(-34)}{eye(34)}
      <g transform={`translate(0 ${-150 * (1 - act)})`} opacity={Math.min(1, act * 5)}><path d="M-70 -20L70 -20L66 6C62 26 14 26 10 -4L-10 -4C-14 26 -62 26 -66 6Z" fill="#15181d" stroke="#000" strokeWidth={5} strokeLinejoin="round" /><path d="M-54 -12L-34 -12L-48 10ZM26 -12L46 -12L32 10Z" fill="#fff" opacity={0.35} /></g>
      <path d="M-20 34Q4 48 26 28" fill="none" stroke={dark} strokeWidth={7} strokeLinecap="round" /></>,
    awake: <>{[-42, 42].map((cx) => <g key={cx}><circle cx={cx} r={24 + 13 * act} fill="#fff" stroke={dark} strokeWidth={6} />
      <g stroke="#e4574b" strokeWidth={2.6} opacity={act} fill="none"><path d={`M${cx - 33} -6l12 4l4 -4M${cx - 31} 11l11 -2M${cx + 33} -5l-11 5M${cx + 31} 12l-11 -4l-3 3`} /></g>
      <circle cx={cx + 3 * Math.sin(t * 9) * act} cy={2 * Math.cos(t * 7) * act} r={13 - 3 * act} fill={dark} /><circle cx={cx + 5} cy={-5} r={4} fill="#fff" /></g>)}
      <ellipse cx={0} cy={48} rx={12 + 5 * act} ry={8 + 12 * act} fill="#7c1d1d" stroke={dark} strokeWidth={6} /></>,
    crazy: <>{[-40, 40].map((cx, i) => <g key={cx}><circle cx={cx} r={i ? 32 : 26} fill="#fff" stroke={dark} strokeWidth={6} /><circle cx={cx + 9 * act * Math.sin(t * 31 + i * 2)} cy={8 * act * Math.cos(t * 27 + i)} r={i ? 8 : 10} fill={dark} /></g>)}
      <g><rect x={-38} y={38} width={76} height={27} rx={9} fill="#fff" stroke={dark} strokeWidth={6} /><path d="M-19 39V64M0 39V64M19 39V64M-36 51H36" stroke={dark} strokeWidth={3.6} /></g></>,
  }[mood];
  return <g transform={`translate(${x} ${y}) scale(${s})`}>{body}</g>;
};
const shutUp = (cx: number, dark: string) => <path d={`M${cx - 15} 6Q${cx} -14 ${cx + 15} 6`} fill="none" stroke={dark} strokeWidth={7} strokeLinecap="round" />;

/** Mini flag on a cocktail stick. */
const Stick: React.FC<{x: number; y: number; flag: string; t: number; lean?: number; w?: number; h?: number}> = ({x, y, flag, t, lean = 10, w = 96, h = 64}) => (
  <g transform={`translate(${x} ${y}) rotate(${lean + 2 * Math.sin(t * 3)})`}>
    <path d={`M0 0V${-h - 62}`} stroke={INK} strokeWidth={13} strokeLinecap="round" /><path d={`M0 0V${-h - 62}`} stroke="#e8c48c" strokeWidth={5.5} strokeLinecap="round" />
    <image href={flag} x={2} y={-h - 60} width={w} height={h} preserveAspectRatio="none" /><rect x={2} y={-h - 60} width={w} height={h} fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
  </g>
);
/** Shine down the left side, shade down the right: makes a flat shape round. */
const Round: React.FC<{id: string; d: string; shine?: number; shade?: number}> = ({id, d, shine = 0.42, shade = 0.38}) => <>
  <linearGradient id={`${id}-r`} x1="0" x2="1"><stop offset="0" stopColor="#2a0f00" stopOpacity={shade * 0.55} /><stop offset="0.17" stopColor="#fff" stopOpacity={shine} /><stop offset="0.34" stopColor="#fff" stopOpacity={0} /><stop offset="0.66" stopColor="#2a0f00" stopOpacity={0} /><stop offset="1" stopColor="#2a0f00" stopOpacity={shade} /></linearGradient>
  <path d={d} fill={`url(#${id}-r)`} />
</>;
const Handle: React.FC<{d: string; color: string; width?: number}> = ({d, color, width = 26}) => <g fill="none" strokeLinecap="round"><path d={d} stroke={INK} strokeWidth={width + 17} /><path d={d} stroke={color} strokeWidth={width} /><path d={d} stroke="#fff" strokeOpacity={0.35} strokeWidth={width * 0.28} transform="translate(-2 -5)" /></g>;
/** Liquid seen from above in the mouth of a cup. It leans against every tilt of the cup. */
const Top: React.FC<{cx: number; cy: number; rx: number; ry: number; color: string; light: string; inner: string; t: number; swirl?: string}> = ({cx, cy, rx, ry, color, light, inner, t, swirl}) => (
  <g>
    <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={inner} stroke={INK} strokeWidth={8} />
    <ellipse cx={cx} cy={cy + 6} rx={rx - 13} ry={ry - 9} fill={color} transform={`rotate(${1.6 * Math.sin(t * 3.1)} ${cx} ${cy})`} />
    <g fill="none" stroke={light} strokeLinecap="round" transform={`rotate(${1.6 * Math.sin(t * 3.1)} ${cx} ${cy})`}>
      <path d={`M${cx - rx * 0.66} ${cy + 6}Q${cx - rx * 0.3} ${cy - ry * 0.3} ${cx + rx * 0.16} ${cy - ry * 0.12}`} strokeWidth={6} opacity={0.85} />
      <path d={`M${cx + rx * 0.62} ${cy + 7}Q${cx + rx * 0.3} ${cy + ry * 0.62} ${cx - rx * 0.12} ${cy + ry * 0.5}`} strokeWidth={5} opacity={0.6} />
      {swirl ? <ellipse cx={cx + 4} cy={cy + 6} rx={rx * 0.24} ry={ry * 0.22} stroke={swirl} strokeWidth={5} /> : null}
    </g>
  </g>
);
const foam = (list: [number, number, number][], id: string) => <g>
  {list.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r + 7} fill={INK} />)}
  {list.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#ecd9b0" />)}
  {list.map(([x, y, r], i) => <circle key={`${id}${i}`} cx={x - r * 0.1} cy={y - r * 0.14} r={r * 0.86} fill="#fffaf0" />)}
</g>;

/** t: seconds, for everything that moves by itself. act: 0-1, the special thing this drink does on its word. */
export const DrinkArt: React.FC<{kind: DrinkKind; id: string; t: number; act: number; flag: string}> = ({kind, id, t, act, flag}) => {
  const d = BODY[kind].d, clip = <clipPath id={`${id}-b`}><path d={d} /></clipPath>;
  const edge = <path d={d} fill="none" stroke={INK} strokeWidth={9} strokeLinejoin="round" />;
  const inside = (kids: React.ReactNode) => <g clipPath={`url(#${id}-b)`}>{kids}</g>;
  const grad = (n: string, stops: [number, string][], vertical = false) => <linearGradient id={`${id}-${n}`} x1="0" x2={vertical ? '0' : '1'} y1="0" y2={vertical ? '1' : '0'}>{stops.map(([o, c]) => <stop key={o} offset={o} stopColor={c} />)}</linearGradient>;
  switch (kind) {
    case 'kulhad': return <g>
      <defs>{clip}{grad('clay', [[0, '#9a4a22'], [0.2, '#dd8a52'], [0.55, '#c9713c'], [1, '#8a3f1c']])}</defs>
      <path d={d} fill={`url(#${id}-clay)`} />
      {inside(<>
        {[196, 208, 402, 414, 426, 448, 460].map((y, i) => <path key={y} d={`M60 ${y}Q200 ${y + 32} 340 ${y}`} fill="none" stroke={i % 2 ? '#f0ab78' : '#7a3515'} strokeOpacity={0.45} strokeWidth={4} />)}
        {/* White hand-painted band */}
        {Array.from({length: 11}, (_, i) => { const x = 84 + i * 23.2, y = 388 + 16 * (1 - ((x - 200) / 118) ** 2); return <circle key={i} cx={x} cy={y - 14} r={5} fill="#fff3df" opacity={0.92} />; })}
        {Array.from({length: 9}, (_, i) => { const x = 88 + i * 28, y = 218 + 20 * (1 - ((x - 200) / 120) ** 2); return <path key={i} d={`M${x - 10} ${y + 8}L${x} ${y - 9}L${x + 10} ${y + 8}Z`} fill="none" stroke="#fff3df" strokeWidth={4.5} strokeLinejoin="round" opacity={0.92} />; })}
        <Round id={id} d={d} shine={0.22} />
      </>)}
      {edge}
      <Top cx={200} cy={130} rx={122} ry={32} color="#c98442" light="#f2c78e" inner="#8a3f1c" t={t} swirl="#f6d9ac" />
      <Face x={200} y={296} s={1.12} mood="happy" t={t} act={act} />
    </g>;
    case 'teacup': return <g>
      <defs>{clip}{grad('por', [[0, '#d9dfe8'], [0.25, '#ffffff'], [0.65, '#f4f2ee'], [1, '#c3c6cf']])}</defs>
      <ellipse cx={186} cy={452} rx={182} ry={34} fill="#e9ebf0" stroke={INK} strokeWidth={9} /><ellipse cx={186} cy={446} rx={150} ry={21} fill="#fff" stroke="#d2a23a" strokeWidth={6} />
      <Handle d="M294 268C372 246 376 356 272 356" color="#f4f2ee" width={20} />
      <path d={d} fill={`url(#${id}-por)`} />
      {inside(<>
        <path d="M50 262Q182 300 314 262" fill="none" stroke="#d2a23a" strokeWidth={9} /><path d="M50 278Q182 316 314 278" fill="none" stroke="#1f3f8f" strokeWidth={6} />
        <path d="M100 404Q182 432 264 404" fill="none" stroke="#d2a23a" strokeWidth={8} />
        <Round id={id} d={d} shine={0.3} shade={0.24} />
      </>)}
      {edge}
      <Top cx={182} cy={236} rx={124} ry={29} color="#b5652a" light="#e9a566" inner="#fff" t={t} />
      <path d="M96 240C80 258 84 292 80 318" fill="none" stroke="#fff" strokeWidth={6} /><path d="M96 240C80 258 84 292 80 318" fill="none" stroke={INK} strokeWidth={2.5} />
      <g transform={`rotate(${4 * Math.sin(t * 2.4)} 80 316)`}><image href={flag} x={24} y={316} width={104} height={62} preserveAspectRatio="none" /><rect x={24} y={316} width={104} height={62} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" /></g>
      <g transform="translate(262 176) rotate(14)"><path d="M-54 30L-62 -26L-30 0L0 -42L30 0L62 -26L54 30Z" fill="#f3bd36" stroke={INK} strokeWidth={8} strokeLinejoin="round" /><path d="M-50 14H50" stroke="#c9882a" strokeWidth={8} />{[[-62, -28, '#d8303a'], [0, -46, '#2f63c9'], [62, -28, '#d8303a']].map(([x, y, c]) => <circle key={x} cx={x} cy={y as number} r={9} fill={c as string} stroke={INK} strokeWidth={5} />)}</g>
      <Face x={196} y={336} s={0.86} mood="posh" t={t} act={act} />
    </g>;
    case 'beer': return <g>
      <defs>{clip}{grad('beer', [[0, '#d98a10'], [0.3, '#ffc637'], [0.65, '#f7ab1c'], [1, '#c47608']])}</defs>
      <Handle d="M288 216C390 206 392 400 284 392" color="#ffe3a0" width={28} />
      <path d={d} fill={`url(#${id}-beer)`} />
      {inside(<>
        {[118, 246].map((x) => <path key={x} d={`M${x} 180V470`} stroke="#fff" strokeOpacity={0.28} strokeWidth={20} strokeLinecap="round" />)}
        {Array.from({length: 16}, (_, i) => { const p = (t * (0.32 + (i % 5) * 0.06) + i * 0.37) % 1; return <circle key={i} cx={96 + ((i * 61) % 176) + 4 * Math.sin(t * 3 + i)} cy={474 - 300 * p} r={4 + (i % 3) * 2} fill="#fff6d5" opacity={0.75} />; })}
        <Round id={id} d={d} shine={0.35} shade={0.3} />
      </>)}
      {edge}
      {foam([[84, 170, 30], [122, 206 + 6 * Math.sin(t * 2), 24], [250, 188, 30], [284, 172, 26], [84, 138, 34], [132, 118, 42], [190, 106, 48], [246, 122, 42], [286, 142, 30], [176, 150, 46], [224, 154, 42], [128, 154, 40], [256, 160, 34]], id)}
      <Stick x={236} y={96} flag={flag} t={t} />
      <Face x={182} y={302} s={1.1} mood="merry" t={t} act={act} />
    </g>;
    case 'wine': return <g transform={`rotate(${-7 * act} 200 490)`}>
      <defs>{clip}{grad('glass', [[0, '#1d0a12'], [0.25, '#8a1f38'], [0.6, '#5a1024'], [1, '#22080f']])}
        <linearGradient id={`${id}-g`} gradientUnits="userSpaceOnUse" x1={-160 + 720 * act} x2={-60 + 720 * act} y1="0" y2="60"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset="0.5" stopColor="#fff" stopOpacity="0.75" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient></defs>
      <path d={d} fill={`url(#${id}-glass)`} />
      {inside(<>
        <path d="M150 26H250V112Q200 124 150 112Z" fill="#c9962b" /><path d="M150 96Q200 108 250 96" stroke="#8a6212" strokeWidth={6} fill="none" />
        <path d="M108 268Q200 290 292 268V438Q200 460 108 438Z" fill="#fbf1dc" stroke={INK} strokeWidth={6} />
        <image href={flag} x={156} y={394} width={88} height={48} preserveAspectRatio="none" /><rect x={156} y={394} width={88} height={48} fill="none" stroke={INK} strokeWidth={5} />
        <Round id={id} d={d} shine={0.38} shade={0.4} />
        <rect x={0} y={0} width={400} height={500} fill={`url(#${id}-g)`} />
      </>)}
      {edge}
      {/* Beret */}
      <g transform="translate(200 34) rotate(-10)"><path d="M-78 6C-92 -34 -28 -58 16 -52C70 -46 96 -18 80 6C40 22 -40 22 -78 6Z" fill="#cf2636" stroke={INK} strokeWidth={9} strokeLinejoin="round" /><path d="M-52 -14C-30 -38 10 -40 34 -34" fill="none" stroke="#ff7480" strokeWidth={8} strokeLinecap="round" /><path d="M8 -52Q8 -66 18 -70" stroke={INK} strokeWidth={10} strokeLinecap="round" fill="none" /></g>
      <Face x={200} y={322} s={0.98} mood="cool" t={t} act={act} />
    </g>;
    case 'vodka': return <g>
      <defs>{clip}{grad('ice', [[0, '#8fc4e2'], [0.25, '#f1fbff'], [0.6, '#c6e6f5'], [1, '#7fb4d4']])}</defs>
      <path d={d} fill={`url(#${id}-ice)`} />
      {inside(<>
        <path d="M100 232Q200 254 300 232V500H100Z" fill="#ffffff" opacity={0.5} />
        {/* Frost creeping up from the foot */}
        {Array.from({length: 9}, (_, i) => <path key={i} d={`M${110 + i * 23} 500l${-10 + (i % 3) * 8} -${34 + ((i * 29) % 40)}l14 26z`} fill="#fff" opacity={0.85} />)}
        <path d="M100 382Q200 402 300 382V446Q200 466 100 446Z" fill="#fff" />
        <image href={flag} x={146} y={386} width={108} height={66} preserveAspectRatio="none" /><rect x={146} y={386} width={108} height={66} fill="none" stroke={INK} strokeWidth={6} />
        <Round id={id} d={d} shine={0.5} shade={0.2} />
      </>)}
      {edge}
      {/* Fur hat */}
      <g transform={`translate(200 78) rotate(${2 * Math.sin(t * 1.8)})`}><path d="M-76 -4C-96 34 -92 86 -74 98C-52 100 -48 40 -46 8ZM76 -4C96 34 92 86 74 98C52 100 48 40 46 8Z" fill="#7b4a2a" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
        <path d="M-66 -4C-70 -66 -36 -78 0 -78C36 -78 70 -66 66 -4Z" fill="#8f5933" stroke={INK} strokeWidth={9} /><path d="M-84 14C-98 -18 -84 -44 -62 -42C-44 -54 44 -54 62 -42C84 -44 98 -18 84 14C44 28 -44 28 -84 14Z" fill="#b57a4b" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
        <path d="M-58 -26q8 14 16 0M-20 -34q8 14 16 0M22 -32q8 14 16 0M-40 0q8 12 16 0M4 -6q8 12 16 0M42 -4q8 12 16 0" fill="none" stroke="#7b4a2a" strokeWidth={5} strokeLinecap="round" /></g>
      <Face x={200} y={296} s={1.04} mood="calm" t={t} act={act} />
    </g>;
    case 'coffee': return <g>
      <defs>{clip}{grad('mug', [[0, '#12733a'], [0.24, '#2fb765'], [0.6, '#1f9a4e'], [1, '#0d5c2d']])}</defs>
      <Handle d="M284 226C388 214 386 400 280 392" color="#1f9a4e" width={30} />
      <path d={d} fill={`url(#${id}-mug)`} />
      {inside(<><path d="M50 408Q176 440 302 408V444Q176 476 50 444Z" fill="#ffd12e" /><Round id={id} d={d} shine={0.24} /></>)}
      {edge}
      <Top cx={176} cy={174} rx={114} ry={31} color="#4a2611" light="#a8703e" inner="#e8f4ea" t={t} />
      <Stick x={262} y={176} flag={flag} t={t} lean={14} w={104} h={73} />
      <Face x={176} y={298} s={1.1} mood="awake" t={t} act={act} />
    </g>;
    case 'espresso': return <g>
      <defs>{clip}{grad('cup', [[0, '#d5d8de'], [0.25, '#ffffff'], [0.65, '#f6f3ee'], [1, '#bfc2ca']])}</defs>
      <ellipse cx={182} cy={446} rx={176} ry={36} fill="#e9ebf0" stroke={INK} strokeWidth={9} /><ellipse cx={182} cy={440} rx={140} ry={21} fill="#fff" stroke="#c9ccd4" strokeWidth={5} />
      <Handle d="M280 280C346 262 348 354 264 352" color="#f4f2ee" width={20} />
      <path d={d} fill={`url(#${id}-cup)`} />
      {inside(<>
        <path d="M100 400Q182 424 260 400" fill="none" stroke="#c9962b" strokeWidth={8} />
        <Round id={id} d={d} shine={0.3} shade={0.24} />
      </>)}
      {edge}
      <Top cx={179} cy={252} rx={109} ry={27} color="#3a1b0b" light="#d08b45" inner="#fff" t={t} swirl="#d08b45" />
      <Stick x={250} y={252} flag={flag} t={t} lean={14} />
      <Face x={179} y={322} s={0.94} mood="crazy" t={t} act={act} />
    </g>;
  }
};
