// Builds the prototype: vendor.js (the libraries), app.js (this folder's sources, not minified) and style.css.
// Run from a folder that has the libraries: npm i @xyflow/react@13.1.0 react@19.2.4 react-dom@19.2.4 esbuild@0.25.12
//   node <this file> <that folder>
import {createRequire} from 'node:module';
import {copyFileSync, readFileSync, writeFileSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const libs = resolve(process.argv[2] ?? '.');
const esbuild = createRequire(join(libs, 'x.js'))('esbuild');
const out = join(here, 'dist');
await esbuild.build({entryPoints: [join(here, 'src/vendor-entry.js')], nodePaths: [join(libs, 'node_modules')], outfile: join(out, 'vendor.js'), bundle: true, format: 'esm', minify: true,
    legalComments: 'eof', define: {'process.env.NODE_ENV': '"production"'}});
await esbuild.build({entryPoints: [join(here, 'src/app.jsx')], outfile: join(out, 'app.js'), bundle: true, format: 'esm', external: ['./vendor.js'], jsx: 'transform', charset: 'utf8'});
const base = readFileSync(join(libs, 'node_modules/@xyflow/react/dist/base.css'), 'utf8');
writeFileSync(join(out, 'style.css'), `${readFileSync(join(here, '../canvas/project/hub.css'), 'utf8')}\n${base}\n${readFileSync(join(here, 'src/proto.css'), 'utf8')}`);
copyFileSync(join(here, 'src/index.html'), join(out, 'index.html'));
