import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {homeRedirect} from './navigation.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
export function buildOrientation(){
 // Legacy callers may refresh this alias, but cannot overwrite the current course home.
 fs.writeFileSync(path.join(root,'start-here.html'),homeRedirect('index.html'));
}
