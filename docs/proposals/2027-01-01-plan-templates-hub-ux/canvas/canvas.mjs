// Writes the canvas's files from the pictures: one artboard for each board of boards.mjs, in rows by subject.
// Run: node canvas.mjs <out folder> <ids.txt: "name id" a line, the uploaded pictures' ids>
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {BOARDS} from './boards.mjs';
const [out, list] = process.argv.slice(2);
const ids = Object.fromEntries(readFileSync(list, 'utf8').trim().split('\n').map((l) => l.split(' ')));
const ROWS = [['A tela principal, e o modelo que age', ['01-main', '02-actions', '03-competency', '03b-competency-menu', '03c-link-courses', '03d-linked-courses', '04-structure', '05-search', 'A-options-main']],
    ['Editar e adicionar, com o efeito dito antes', ['06-edit', '07-edit-look', '07b-new', '08-add', '09-undo']],
    ['Pessoas, papéis e inscrições', ['10-people', '10b-many-people', '10c-shut', '11-roles', '12-drop-plan', 'B-options-people']],
    ['Cursos e inscrições', ['13-enrol', '14-enrol-window', '14b-unenrol']],
    ['Verificar, vários, importar, excluir', ['15-check', '16-several', '17-compare', '18-import', '18b-import-end', '19-delete']],
    ['Estados, leitor, categoria, escuro, 1024', ['20-empty', '21-loading', '22-error', '23-reader', '24-category', '25-dark', '26-1024']],
    ['Celular', ['27-phone-list', '28-phone-template', '33-phone-menu', '29-phone-sheet', '30-phone-people', '34-phone-person', '31-phone-enrol', '35-phone-several', '32-phone-dark']]];
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const boards = {}; const order = []; const notes = {};
let y = 0; let n = 0;
mkdirSync(join(out, 'project'), {recursive: true});
ROWS.forEach(([head, names], r) => {
    let x = 0;
    notes[`t${r}`] = {x: 0, y: y - 240, text: head, kind: 'title1', maxW: 3000};
    names.forEach((name) => {
        const {w, h, title} = BOARDS[name];
        const file = name === '01-main' ? 'Main.dc.html' : `b${name.replace(/[^\w-]/g, '')}.dc.html`;
        n += 1;
        boards[file] = {x, y, w, h, title: `${n} · ${title}`};
        order.push(file);
        x += w + 80;
        writeFileSync(join(out, 'project', file), `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<title>${esc(title)}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<style>
body{margin:0}
a{color:#0b5cad}a:hover{color:#0a2f5c}
</style>
</helmet>
<div style="width: ${w}px; height: ${h}px; background: #f8f9fa">
<img src="/_blob/${ids[name]}" alt="${esc(title)}" style="display: block; width: ${w}px; height: ${h}px">
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":${w},"height":${h}}}'>
class Component extends DCLogic {
renderVals() { return {}; }
}
</script>
</body>
</html>
`);
    });
    y += Math.max(...names.map((name) => BOARDS[name].h)) + 380;
});
writeFileSync(join(out, 'project/canvas.json'), JSON.stringify({v: 3, createdOnFiles: {v: 1, at: new Date().toISOString().slice(0, 19) + 'Z'}, title: 'Hub: planos de aprendizagem, pranchas do estudo', launch: {view: 'canvas'}, pages: [], boards, order, notes, designSystems: []}, null, 1));
console.log(`${n} artboards; missing: ${Object.keys(BOARDS).filter((b) => !ROWS.some(([, l]) => l.includes(b))).join(', ') || 'none'}; without id: ${order.length - Object.keys(ids).length}`);
