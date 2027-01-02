// Opens the prototype in each board's state and keeps its picture (png/) and, with --html, its markup for the canvas.
// Run: node shoot.mjs [--html] [name...]; it needs moodle-dev's bin/lib/shots/cdp.mjs and Google Chrome.
import {launch, sleep} from '/Users/uaiblaine/dev/moodle-dev/bin/lib/shots/cdp.mjs';
import {createServer} from 'node:http';
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {dirname, extname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {BOARDS} from './boards.mjs';
const here = dirname(fileURLToPath(import.meta.url));
const dist = join(here, '../prototype/dist');
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css'};
const server = createServer((q, r) => { const path = new URL(q.url, 'http://x').pathname.replace(/\/$/, '/index.html'); const f = path === '/options.html' ? join(here, 'options.html') : join(dist, path); if (!existsSync(f)) { r.writeHead(404).end(); return; } r.writeHead(200, {'content-type': TYPES[extname(f)]}).end(readFileSync(f)); }).listen(0, '127.0.0.1');
await new Promise((ok) => server.once('listening', ok));
const args = process.argv.slice(2);
const only = args.filter((a) => a[0] !== '-');
mkdirSync(join(here, 'png'), {recursive: true});
const browser = await launch();
const errors = [];
let last = Promise.resolve();
export const frame = async(f, name) => {
    const page = await browser.newPage();
    await page.viewport(f.w, f.h);
    await page.goto(`http://127.0.0.1:${server.address().port}/${f.page ?? `?board=1${f.dark ? '&dark=1' : ''}&s=${encodeURIComponent(JSON.stringify(f.s ?? {}))}`}`);
    await page.until('document.querySelector(".plans")', 8000);
    await page.eval('document.fonts.ready.then(() => true)');
    for (const step of f.do ?? []) { await page.eval(step); await sleep(120); }
    await sleep(200);
    page.errors.forEach((e) => errors.push(`${name}: ${String(e).slice(0, 300)}`));
    // One picture at a time, of the page in front: with several at once Chrome now and then repeats a strip of the page.
    const turn = last;
    let done;
    last = new Promise((ok) => { done = ok; });
    await turn;
    try {
        await page.send('Page.bringToFront');
        await sleep(120);
        writeFileSync(join(here, `png/${name}.png`), await page.shot());
    } finally { done(); }
    const over = await page.eval(`[...document.querySelectorAll('.plans *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.right > innerWidth + 1 && !e.closest('.utabs,.trows'); }).length`);
    if (over) { errors.push(`${name}: ${over} elements past the right edge`); }
    await page.close();
};
const jobs = Object.entries(BOARDS).filter(([n]) => !only.length || only.includes(n));
for (let i = 0; i < jobs.length; i += 6) { await Promise.all(jobs.slice(i, i + 6).map(([n, f]) => frame(f, n).catch((e) => errors.push(`${n}: ${String(e).slice(0, 300)}`)))); }
await browser.close(); server.close();
console.log(`${jobs.length} boards`); errors.forEach((e) => console.log(e)); process.exit(0);
