import {greenland} from './greenland.ts';
import type {VideoConfig} from '../core/types.ts';
import {oldNames} from './old-names.ts';
import {africaRift} from './africa-rift.ts';
import {majuli} from './majuli.ts';
import {birTawil} from './bir-tawil.ts';
import {styleDemo} from './style-demo.ts';
import {gallery} from './gallery.ts';
import {lonar} from './lonar.ts';
import {oldEmpires} from './old-empires.ts';
import {smallCountries} from './small-countries.ts';
import {singaporeLand} from './singapore-land.ts';
import {techniques} from './techniques.ts';
import {nationalFlowers} from './national-flowers.ts';

// npm run new -- <id> adds entries here.
export const videos: VideoConfig[] = [lonar, gallery, techniques, styleDemo, birTawil, majuli, africaRift, oldEmpires, smallCountries, singaporeLand, oldNames, greenland, nationalFlowers];
