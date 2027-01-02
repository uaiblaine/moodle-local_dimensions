// Builds the prototype into dist/: vendor.js (React), app.js (this folder's sources, not minified) and style.css.
// Run: npm i react@19.2.4 react-dom@19.2.4 esbuild@0.25.12 in a folder, then node build.mjs <that folder>.
import {createRequire} from 'node:module';
import {copyFileSync, readFileSync, writeFileSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const libs = resolve(process.argv[2] ?? '.');
const esbuild = createRequire(join(libs, 'x.js'))('esbuild');
const out = join(here, 'dist');
const before = join(here, '../../2026-12-23-competency-hub-ux-audit');
await esbuild.build({entryPoints: [join(here, 'src/vendor-entry.js')], nodePaths: [join(libs, 'node_modules')], outfile: join(out, 'vendor.js'), bundle: true, format: 'esm', minify: true,
    legalComments: 'eof', define: {'process.env.NODE_ENV': '"production"'}});
await esbuild.build({entryPoints: [join(here, 'src/app.jsx')], outfile: join(out, 'app.js'), bundle: true, format: 'esm', external: ['./vendor.js'], jsx: 'transform', charset: 'utf8'});
// The competencies hub's boards and prototype give the look; plans.css holds only what this tab adds.
writeFileSync(join(out, 'style.css'), ['canvas/project/hub.css', 'prototype/src/proto.css'].map((f) => readFileSync(join(before, f), 'utf8'))
    .concat(readFileSync(join(here, 'src/plans.css'), 'utf8')).join('\n'));
copyFileSync(join(here, 'src/index.html'), join(out, 'index.html'));
