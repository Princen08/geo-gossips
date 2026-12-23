/** Everything one video needs besides the voice: tiles, boundaries, flags. npm run setup-video -- <id> */
import {execFileSync} from 'node:child_process';
import path from 'node:path';
import {ROOT, getVideo} from './lib/util.ts';

const {id} = await getVideo();
for (const script of ['geo', 'basemap']) execFileSync(process.execPath, ['--import', 'tsx', path.join(ROOT, `scripts/${script}.ts`), id], {stdio: 'inherit', cwd: ROOT});
