// Pure rules of the prototype: what is drawn, where, and what a change does. No React here.
import {ROOT} from './data.js';

export const plural = (n, one, many) => `${n.toLocaleString('pt-BR')} ${n === 1 ? one : many}`;
export const total = (doc) => Object.keys(doc.nodes).length - 1;
export const path = (doc, id) => {
    const out = [];
    for (let p = doc.nodes[id]?.parent; p && p !== ROOT; p = doc.nodes[p].parent) {
        out.unshift(p);
    }
    return out;
};
export const inside = (doc, id, maybe) => maybe === id || path(doc, maybe).includes(id);
export const subtree = (doc, id) => [id, ...doc.nodes[id].kids.flatMap((k) => subtree(doc, k))];
/** The rows in reading order: the root first, then every open branch; `top` shows one branch alone. */
export const rowsOf = (doc, open, top = ROOT) => {
    const out = [{id: top, depth: 0}];
    const walk = (id, depth) => doc.nodes[id].kids.forEach((k) => {
        out.push({id: k, depth});
        if (open.has(k)) {
            walk(k, depth + 1);
        }
    });
    if (top === ROOT || open.has(top)) {
        walk(top, 1);
    }
    return out;
};
export const pairKey = (a, b) => (a < b ? `${a}|${b}` : `${b}|${a}`);
export const relatedOf = (doc, id) => doc.rel.filter((p) => p.includes(id)).map((p) => (p[0] === id ? p[1] : p[0]));
export const areRelated = (doc, a, b) => doc.rel.some((p) => p.includes(a) && p.includes(b));

const put = (doc, changes) => ({...doc, nodes: {...doc.nodes, ...changes}});
/** The parents whose rule a move would erase, as core does for the parent left and the one joined. */
export const rulesLost = (doc, ids, parent) => [...new Set(ids.flatMap((id) => {
    const from = doc.nodes[id].parent;
    return from === parent ? [] : [from, parent];
}))].filter((id) => doc.nodes[id].rule);
/** Move competencies under a parent, at a place counted without the moved ones. */
export const move = (doc, ids, parent, index) => {
    const lost = rulesLost(doc, ids, parent);
    const next = {...doc.nodes};
    ids.forEach((id) => {
        const from = next[id].parent;
        next[from] = {...next[from], kids: next[from].kids.filter((k) => k !== id)};
    });
    const kids = [...next[parent].kids];
    kids.splice(Math.max(0, Math.min(index, kids.length)), 0, ...ids);
    next[parent] = {...next[parent], kids};
    ids.forEach((id) => {
        next[id] = {...next[id], parent};
    });
    lost.forEach((id) => {
        next[id] = {...next[id], rule: null};
    });
    return {...doc, nodes: next};
};
export const change = (doc, ids, patch) => put(doc, Object.fromEntries(ids.map((id) => [id, {...doc.nodes[id], ...patch}])));
/** An appearance laid over each competency's own: a field not in the patch stays as each one has it. */
export const relook = (doc, ids, patch) => put(doc, Object.fromEntries(ids.map((id) => {
    const look = {...doc.nodes[id].look, ...patch};
    return [id, {...doc.nodes[id], look, colour: look.bg || '#8f959e'}];
})));
export const add = (doc, parent, index, data) => {
    const id = `n${doc.next}`;
    const p = doc.nodes[parent];
    const kids = [...p.kids];
    kids.splice(index ?? kids.length, 0, id);
    const node = {id, parent, kids: [], colour: p.colour || '#5b5f00', level: p.id === ROOT ? 'Domínio' : 'Competência', rule: null,
        use: {cursos: [], atividades: [], modelos: []}, desc: '', look: {bg: '', text: '', tag1: '', tag2: '', type: ''}, ...data};
    return [{...put(doc, {[id]: node, [parent]: {...p, kids}}), next: doc.next + 1}, id];
};
export const remove = (doc, ids) => {
    const gone = new Set(ids.flatMap((id) => subtree(doc, id)));
    const nodes = {};
    Object.values(doc.nodes).forEach((n) => {
        if (!gone.has(n.id)) {
            nodes[n.id] = n.kids.some((k) => gone.has(k)) ? {...n, kids: n.kids.filter((k) => !gone.has(k))} : n;
        }
    });
    return {...doc, nodes, rel: doc.rel.filter((p) => !p.some((x) => gone.has(x)))};
};
export const relate = (doc, a, b) => ({...doc, rel: [...doc.rel, [a, b]]});
export const unrelate = (doc, a, b) => ({...doc, rel: doc.rel.filter((p) => !(p.includes(a) && p.includes(b)))});

/** What a rule says so far, given the competencies marked as proficient in the simulation. */
export const ruleState = (doc, id, done) => {
    const n = doc.nodes[id];
    if (!n.rule || !n.kids.length) {
        return null;
    }
    const ok = (k) => isDone(doc, k, done);
    if (n.rule.type === 'all') {
        const have = n.kids.filter(ok).length;
        return {have, need: n.kids.length, met: have === n.kids.length, text: `${have} de ${n.kids.length} filhas`};
    }
    const pts = (k) => n.rule.points[k] || [0, false];
    const have = n.kids.filter(ok).reduce((s, k) => s + pts(k)[0], 0);
    const missing = n.kids.some((k) => pts(k)[1] && !ok(k));
    return {have, need: n.rule.base, met: have >= n.rule.base && !missing,
        text: `${have} de ${n.rule.base} pontos${have >= n.rule.base && missing ? ', falta a obrigatória' : ''}`};
};
/** What core does once a rule is met: only `complete` makes the competency proficient, and so counts one level up. */
export const OUTCOME = {complete: ['conclui', 'Ao cumprir, conclui a competência'], recommend: ['vai para revisão', 'Ao cumprir, recomenda a revisão; não conclui sozinha'],
    evidence: ['anexa evidência', 'Ao cumprir, só anexa uma evidência; não conclui sozinha']};
export const isDone = (doc, id, done) => done.has(id) || (doc.nodes[id].rule?.out === 'complete' && !!ruleState(doc, id, done)?.met);

export const CARD = {w: 232, h: 72};
const tidy = (rows, doc, step, gap) => {
    const shown = new Set(rows.map((r) => r.id));
    const at = {};
    let cursor = 0;
    const place = (id, depth) => {
        const kids = doc.nodes[id].kids.filter((k) => shown.has(k));
        if (!kids.length) {
            at[id] = [depth, cursor];
            cursor += step;
            return;
        }
        kids.forEach((k) => {
            place(k, depth + 1);
            if (depth === 0 && doc.nodes[k].kids.some((g) => shown.has(g))) {
                cursor += gap;
            }
        });
        at[id] = [depth, (at[kids[0]][1] + at[kids[kids.length - 1]][1]) / 2];
    };
    place(rows[0].id, 0);
    return at;
};
/** Related competencies near each other: a small, fixed number of steps from a fixed start, so it never jitters. */
const network = (doc, ids) => {
    const p = {};
    ids.forEach((id, i) => {
        const a = (i / ids.length) * Math.PI * 2;
        p[id] = [Math.cos(a) * 420, Math.sin(a) * 300];
    });
    const links = doc.rel.filter(([a, b]) => p[a] && p[b]);
    for (let step = 0; step < 260; step++) {
        const cool = 1 - step / 260;
        links.forEach(([a, b]) => {
            const dx = p[b][0] - p[a][0];
            const dy = p[b][1] - p[a][1];
            const d = Math.hypot(dx, dy) || 1;
            const f = ((d - 330) / d) * 0.08 * cool;
            p[a][0] += dx * f; p[a][1] += dy * f; p[b][0] -= dx * f; p[b][1] -= dy * f;
        });
        for (let i = 0; i < ids.length; i++) {
            for (let j = i + 1; j < ids.length; j++) {
                const a = p[ids[i]];
                const b = p[ids[j]];
                const ox = 292 - Math.abs(b[0] - a[0]);
                const oy = 118 - Math.abs(b[1] - a[1]);
                if (ox > 0 && oy > 0) {
                    const axis = ox / 292 < oy / 118 ? 0 : 1;
                    const push = (axis ? oy : ox) / 2 * (b[axis] >= a[axis] ? 1 : -1);
                    a[axis] -= push; b[axis] += push;
                }
            }
        }
    }
    return p;
};
/** Where each drawn card goes: `{id: {x, y, w, h, compact}}`, and the frames behind them. */
export const arrange = (kind, doc, rows) => {
    const at = {};
    const frames = [];
    if (kind === 'columns') {
        Object.entries(tidy(rows, doc, 104, 36)).forEach(([id, [d, c]]) => { at[id] = {x: d * 316, y: c}; });
    } else if (kind === 'down') {
        Object.entries(tidy(rows, doc, CARD.w + 20, 28)).forEach(([id, [d, c]]) => { at[id] = {x: c, y: d * 148}; });
    } else if (kind === 'board') {
        const top = rows[0].id;
        const columns = doc.nodes[top].kids;
        at[top] = {x: 0, y: -108};
        columns.forEach((col, i) => {
            const x = i * 296;
            let y = 0;
            at[col] = {x, y};
            y += CARD.h + 14;
            const list = rows.filter((r) => r.id !== col && inside(doc, col, r.id));
            const base = rows.find((r) => r.id === col).depth;
            list.forEach((r) => {
                const indent = (r.depth - base - 1) * 18;
                at[r.id] = {x: x + indent, y, w: CARD.w - indent, h: 40, compact: true};
                y += 46;
            });
            frames.push({id: `f:${col}`, x: x - 14, y: -14, w: CARD.w + 28, h: y + 20, colour: doc.nodes[col].colour});
        });
    } else {
        const ids = [...new Set(doc.rel.flat())];
        Object.entries(network(doc, ids)).forEach(([id, [x, y]]) => { at[id] = {x, y}; });
    }
    Object.values(at).forEach((p) => { p.w ??= CARD.w; p.h ??= CARD.h; });
    return {at, frames};
};
