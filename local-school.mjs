import {writeFileSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {icon192,icon512} from './icon-assets.mjs';
const root=dirname(fileURLToPath(import.meta.url));
writeFileSync(join(root,'public','icon-192.png'),Buffer.from(icon192,'base64'));
writeFileSync(join(root,'public','icon-512.png'),Buffer.from(icon512,'base64'));
if(process.argv.includes('--demo'))throw Error('Run npm run demo for the synthetic demo.');
await import('./server.mjs');

