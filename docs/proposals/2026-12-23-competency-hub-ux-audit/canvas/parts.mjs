// Writes parts.json: pieces of the boards drawn by the prototype's own components, so that the two never differ.
// Run: node parts.mjs <the folder with the libraries, as for ../prototype/build.mjs>
import {createRequire} from 'node:module';
import {writeFileSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const libs = resolve(process.argv[2] ?? '.');
const src = join(here, '../prototype/src');
const esbuild = createRequire(join(libs, 'x.js'))('esbuild');
const out = join(libs, 'parts.bundle.mjs');
await esbuild.build({stdin: {resolveDir: src, loader: 'jsx', contents: `
import React from 'react';
import {renderToStaticMarkup as html} from 'react-dom/server';
import {FRAMEWORKS, small} from './data.js';
import {Contrast, LookFields, startLook} from './look.jsx';
import {EditDialog} from './dialogs.jsx';
import {FrameworkDialog, FrameworkPicker} from './framework.jsx';
const doc = small();
const none = () => null;
const app = new Proxy({doc, fws: FRAMEWORKS, fw: FRAMEWORKS[0], showHidden: true, manage: true, countOf: (f) => f.count}, {get: (o, k) => o[k] ?? none});
const picked = ['3.2', '3.3', '4.3'].map((k) => doc.nodes[k]);
const white = {...startLook(null), text: {mode: 'set', value: '#ffffff'}};
const one = startLook(doc.nodes['2.1'].look);
export const parts = {
    bulk: html(<LookFields nodes={picked} choices={white} setChoices={none} />),
    single: html(<LookFields nodes={[doc.nodes['2.1']]} choices={one} setChoices={none} />),
    fail: html(<Contrast pairs={[{id: 'x', name: 'x', bg: '#c98a2b', text: '#ffffff'}]} choices={{...one, bg: {mode: 'set', value: '#c98a2b'}, text: {mode: 'set', value: '#ffffff'}}} onApply={none} />),
    edit: html(<EditDialog app={app} id="2.1" />), framework: html(<FrameworkDialog app={app} fwkey="small" />), picker: html(<FrameworkPicker app={app} at={{x: 0, y: 0}} onClose={none} />)};
`}, outfile: out, bundle: true, format: 'esm', platform: 'node', nodePaths: [join(libs, 'node_modules')], external: ['react', 'react-dom'],
    plugins: [{name: 'vendor', setup: (b) => b.onResolve({filter: /^\.\/vendor\.js$/}, () => ({path: join(src, 'vendor-entry.js')}))}], logLevel: 'error'});
globalThis.innerWidth = 1440;
const {parts} = await import(pathToFileURL(out));
// A dialog and a fixed box are drawn in place on a board.
const still = (s) => s.replace(/<(\/?)dialog/g, '<$1div').replace(/class="modal \w*"/, 'class="dlg live"').replace(/position:fixed;?/, 'position:relative;').replace(/ autofocus=""/gi, '');
writeFileSync(join(here, 'parts.json'), JSON.stringify(Object.fromEntries(Object.entries(parts).map(([k, v]) => [k, still(v)])), null, 1));
console.log(Object.entries(parts).map(([k, v]) => `${k} ${v.length}`).join(', '));
