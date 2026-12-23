/** Everything the picture library should hold. One list makes the single prompts, the sheets of six and the "still missing" report. */
type Kind = 'people' | 'side' | 'animal' | 'front';
export type Group = {title: string; kind: Kind; /** Pictures with green in them stand on pink, everything else on green. */ pink?: boolean; note?: string; items: Record<string, string>};

export const GROUPS: Group[] = [
  {title: 'Everyday people', kind: 'people', items: {man: 'young man, blue jacket, dark trousers', woman: 'young woman, long dark hair, red dress', grandpa: 'old man, white beard, brown coat, walking stick', grandma: 'old woman, grey bun, purple shawl', boy: 'boy, orange T-shirt, blue shorts', girl: 'girl, two braids, yellow dress'}},
  {title: 'One man, six feelings', kind: 'people', note: 'It is always the SAME young man in the same blue jacket; only pose and face change.', items: {'man-point': 'the young man in the blue jacket points to the right with one arm, mouth open, explaining', 'man-think': 'the young man in the blue jacket thinks, hand on his chin, looks up', 'man-shock': 'the young man in the blue jacket is shocked, both hands on his cheeks, mouth wide open', 'man-happy': 'the young man in the blue jacket cheers, both arms up, big smile', 'man-sad': 'the young man in the blue jacket is sad, head and shoulders down', 'man-angry': 'the young man in the blue jacket is angry, arms crossed, eyebrows down'}},
  {title: 'Jobs', kind: 'people', items: {sailor: 'sailor, white cap, blue striped shirt', soldier: 'soldier of the 1800s, plain red coat, black hat', farmer: 'farmer, straw hat, holding a hoe', fisherman: 'fisherman, yellow raincoat, fishing rod', scientist: 'scientist, white coat, glasses, clipboard', engineer: 'engineer, orange safety vest, white helmet, rolled plan'}},
  {title: 'More jobs', kind: 'people', items: {pilot: 'pilot, dark blue uniform, cap', astronaut: 'astronaut, white space suit, helmet with clear visor', diver: 'scuba diver, black suit, mask, air tank', doctor: 'doctor, white coat, stethoscope', police: 'police officer, plain dark blue uniform, cap', builder: 'builder, yellow helmet, holding a shovel'}},
  {title: 'People of the past', kind: 'people', items: {king: 'king, golden crown, purple robe', queen: 'queen, small crown, dark blue gown', explorer: 'explorer of the 1500s, feathered hat, telescope', pirate: 'pirate, eye patch, black hat without a symbol', trader: 'desert trader, turban, long beige robe, shoulder bag', villager: 'village elder, simple brown cloth, wooden staff'}},
  {title: 'Travellers and leaders', kind: 'people', items: {tourist: 'tourist, sun hat, camera, backpack', climber: 'mountain climber, red jacket, rope, ice axe', nomad: 'desert nomad, dark blue robe and head scarf', arctic: 'person in a thick fur parka with fur hood', politician: 'invented politician, dark suit, red tie, speaking', prisoner: 'prisoner, plain orange clothes, hands held in front'}},
  {title: 'Boats and ships', kind: 'side', items: {rowboat: 'small wooden rowing boat with oars', 'fishing-boat': 'small blue and white fishing boat', 'sailing-ship': 'old three-mast wooden sailing ship, white sails', 'cargo-ship': 'container ship with colourful containers', 'cruise-ship': 'white passenger ship with many windows', warship: 'grey navy ship'}},
  {title: 'More boats', kind: 'side', items: {'oil-tanker': 'long red and black oil tanker', ferry: 'white car ferry', yacht: 'white sailing yacht', canoe: 'narrow wooden canoe', raft: 'raft of tied logs with a small sail', icebreaker: 'red icebreaker ship with a strong bow'}},
  {title: 'Vehicles', kind: 'side', items: {plane: 'white passenger plane, flying level', helicopter: 'red helicopter', car: 'small red car', truck: 'yellow truck with a box', train: 'blue train engine with one wagon', submarine: 'dark grey submarine'}},
  {title: 'More vehicles', kind: 'side', items: {bus: 'orange bus', motorbike: 'red motorbike, no rider', bicycle: 'blue bicycle, no rider', tank: 'grey-brown military tank', excavator: 'yellow excavator with raised arm', rocket: 'white and red space rocket, standing upright'}},
  {title: 'Farm and desert animals', kind: 'animal', items: {camel: 'camel with one hump', cow: 'brown and white cow', sheep: 'white sheep', goat: 'light brown goat with horns', horse: 'brown horse', donkey: 'grey donkey'}},
  {title: 'Sea and ice animals', kind: 'animal', items: {shark: 'grey shark, mouth closed', whale: 'blue whale', dolphin: 'dolphin, jumping', octopus: 'orange octopus', penguin: 'penguin, standing', 'polar-bear': 'polar bear, walking'}},
  {title: 'Wild animals', kind: 'animal', items: {lion: 'lion with mane', tiger: 'tiger', elephant: 'grey elephant', wolf: 'grey wolf', eagle: 'eagle, wings spread, flying', monkey: 'brown monkey'}},
  {title: 'Green and small animals', kind: 'animal', pink: true, items: {snake: 'green snake, curled, head up', crocodile: 'green crocodile', turtle: 'green sea turtle', frog: 'green frog', parrot: 'green and red parrot', kangaroo: 'brown kangaroo'}},
  {title: 'Trees and plants', kind: 'front', pink: true, items: {tree: 'round leafy green tree', pine: 'tall green pine tree', 'palm-tree': 'palm tree with coconuts', cactus: 'tall green cactus', bush: 'small green bush', 'jungle-tree': 'giant jungle tree with hanging vines'}},
  {title: 'More nature', kind: 'front', pink: true, items: {'dead-tree': 'dry dead tree without leaves', wheat: 'bundle of golden wheat', flower: 'red flower with green leaves', grass: 'tuft of tall green grass', island: 'tiny round island, sand and one palm tree, no water', hill: 'green hill'}},
  {title: 'Land and weather', kind: 'front', items: {mountain: 'grey mountain with snow on top', volcano: 'volcano with glowing lava, no smoke', rock: 'big grey rock', iceberg: 'white and pale blue iceberg', cloud: 'fluffy white cloud', sun: 'warm yellow sun with short rays, no face'}},
  {title: 'Homes and buildings', kind: 'front', items: {house: 'small stone house, red roof', hut: 'round hut, straw roof', tent: 'beige desert tent', igloo: 'igloo of snow blocks', skyscraper: 'tall glass skyscraper', castle: 'stone castle with towers, no banners'}},
  {title: 'Places', kind: 'front', items: {lighthouse: 'white lighthouse, red stripes', factory: 'brick factory with two chimneys, no smoke', 'border-post': 'border gate with a red and white barrier and a small guard hut', dam: 'grey concrete dam', 'oil-rig': 'oil platform on tall legs, no water', well: 'stone water well with roof and bucket'}},
  {title: 'Food and goods', kind: 'front', items: {sack: 'full brown sack, tied, potatoes visible', crate: 'wooden crate', barrel: 'wooden barrel with iron rings', container: 'red shipping container, no writing', fish: 'silver fish, side view', bread: 'loaf of bread'}},
  {title: 'Treasure and resources', kind: 'front', items: {chest: 'open treasure chest full of gold', 'gold-bars': 'stack of gold bars, no writing', coins: 'pile of plain gold coins', diamond: 'large pale blue diamond', 'oil-drum': 'black oil drum with one dark drop', coal: 'pile of black coal'}},
  {title: 'Tools and signs', kind: 'front', items: {compass: 'old brass compass, plain dial without letters', telescope: 'old brass telescope', anchor: 'iron anchor', shovel: 'shovel with wooden handle', 'blank-sign': 'empty wooden sign on a post, nothing written', 'blank-flag': 'empty plain white flag on a pole, nothing on it'}},
  {title: 'Danger and science', kind: 'front', items: {bomb: 'round black cartoon bomb with fuse, not burning', skull: 'simple white skull', cage: 'empty iron cage', chain: 'heavy iron chain, a short piece', satellite: 'space satellite with blue solar panels', thermometer: 'large thermometer with red liquid, no numbers'}},
];

const STYLE = 'cute chibi cartoon, soft hand-painted 2D illustration, clean dark-brown outline of even thickness, gentle cel shading with light from the top left, warm muted natural colours, simple readable shapes that work at small size, high detail, sharp edges';
const KIND: Record<Kind, string> = {
  people: 'big round head, small body (about 2.5 heads tall), small black oval eyes, tiny nose, simple mouth. Full body with feet visible, standing, turned slightly to the right.',
  side: 'exact side view, front pointing to the RIGHT, slightly rounded toy-like proportions. No water, waves, ground, smoke or people.',
  animal: 'side view facing RIGHT, big head, small black oval eyes, friendly, full body visible. No ground or water.',
  front: 'seen from the front, slightly rounded toy-like proportions, whole object visible. No ground around it.',
};
const back = (g: Group) => (g.pink ? 'pure magenta background (#FF00FF)' : 'pure green background (#00FF00)');
const edge = (g: Group) => `the dark-brown outline is the outermost line and touches the ${g.pink ? 'pink' : 'green'} background directly. NO white border, NO white outline, NO sticker or die-cut edge, no glow. Gaps inside a figure (between legs, under arms, between ropes or wheel spokes) also show the plain ${g.pink ? 'pink' : 'green'} background, never white.`;
const no = (g: Group, many: boolean) => `DO NOT ADD: a white border, text, letters, numbers, logos, flags, frames, shadows or glow on the background, extra objects, a checkerboard, or any ${g.pink ? 'pink or magenta' : 'green'} in the ${many ? 'figures' : 'picture'}.${g.kind === 'people' ? ' Invented people only, nobody real or famous.' : ''}`;
export const single = (g: Group, name: string) => `Create one cartoon figure: ${g.items[name]}.

STYLE: ${STYLE}.
VIEW: ${KIND[g.kind]}${g.note ? ` ${g.note}` : ''}
PICTURE: square, 1024 x 1024 or larger, one figure in the middle, fills about 80% of the height or width, nothing cut off, on a plain solid ${back(g)}.
EDGE: ${edge(g)}
${no(g, false)}`;
export const sheet = (g: Group) => { const names = Object.keys(g.items); return `Create ONE picture: a sheet with exactly ${names.length} separate cartoon figures, 3 columns and 2 rows, landscape format, highest resolution, on a plain solid ${back(g)}. Wide gaps between them: nothing touches or overlaps, nothing is cut off, all about the same size.

STYLE, the same for every figure: ${STYLE}.
VIEW: ${KIND[g.kind]}${g.note ? ` ${g.note}` : ''}

THE ${names.length} FIGURES, left to right, top row first:
${names.map((n, i) => `${i + 1}. ${g.items[n]}`).join('\n')}

EDGE: ${edge(g)}
${no(g, true)}`; };
export const allNames = GROUPS.flatMap((g) => Object.keys(g.items));
