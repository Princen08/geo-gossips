import type {VideoConfig} from '../core/types.ts';
import {birTawil} from './bir-tawil.ts';
import {dahalaKhagrabari} from './dahala-khagrabari.ts';
import {styleDemo} from './style-demo.ts';
import {gallery} from './gallery.ts';
import {lonar} from './lonar.ts';

// npm run new -- <id> adds entries here.
export const videos: VideoConfig[] = [lonar, gallery, styleDemo, birTawil, dahalaKhagrabari];
