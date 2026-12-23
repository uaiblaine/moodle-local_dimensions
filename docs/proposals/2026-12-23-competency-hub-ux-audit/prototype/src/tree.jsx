import {React, useEffect, useRef, useState} from './vendor.js';
import {ROOT} from './data.js';
import {inside, plural} from './model.js';
import {Btn, IB, Icon} from './ui.jsx';

const ROW = 36;
/** What a pointer over the list means: between two rows, or inside one. */
const placeAt = (doc, rows, open, ids, y) => {
    const i = Math.max(0, Math.min(rows.length - 1, Math.floor(y / ROW)));
    const r = rows[i];
    const part = (y - i * ROW) / ROW;
    const bad = (parent) => ids.some((id) => inside(doc, id, parent));
    const n = doc.nodes[r.id];
    if (r.id === ROOT) {
        return {parent: ROOT, index: doc.nodes[ROOT].kids.length, into: ROOT, bad: false};
    }
    if (part > 0.28 && part < 0.72) {
        return {parent: r.id, index: n.kids.length, into: r.id, bad: bad(r.id)};
    }
    const after = part >= 0.72;
    if (after && open.has(r.id) && n.kids.length) {
        return {parent: r.id, index: 0, line: i + 1, depth: r.depth + 1, bad: bad(r.id)};
    }
    return {parent: n.parent, index: doc.nodes[n.parent].kids.indexOf(r.id) + (after ? 1 : 0), line: i + (after ? 1 : 0),
        depth: r.depth, bad: bad(n.parent)};
};
/** The place counted without the rows that move, which is how a person counts it. */
export const settle = (doc, ids, parent, index) => index - doc.nodes[parent].kids.slice(0, index).filter((k) => ids.includes(k)).length;

const Row = ({r, app, drag, onDown}) => {
    const {doc, open, cur, picks, kf, pane, manage, lens} = app;
    const n = doc.nodes[r.id];
    const root = r.id === ROOT;
    const isCur = cur === r.id;
    const picked = picks.has(r.id);
    const ref = useRef(null);
    useEffect(() => {
        if (kf === r.id && pane === 'tree') {
            ref.current?.scrollIntoView({block: 'nearest'});
            if (document.activeElement?.closest('[role=tree]') || app.wantFocus.current) {
                ref.current?.focus({preventScroll: true});
                app.wantFocus.current = false;
            }
        }
    }, [kf, pane]);
    // What the map or the search selects comes into view here too.
    useEffect(() => {
        if (isCur) {
            ref.current?.scrollIntoView({block: 'nearest'});
        }
    }, [isCur]);
    const cls = ['row', r.depth <= 1 ? 'l1' : '', isCur ? 'cur' : '', isCur && (pane === 'tree' || app.view === 'tree') ? 'here' : '', picked ? 'pick' : '', drag?.ids.includes(r.id) ? 'ghosted' : '',
        drag?.to && !drag.to.bad && (drag.to.into === r.id || (!drag.to.into && drag.to.parent === r.id)) ? 'into' : ''].join(' ');
    const tools = manage && !picks.size && !drag;
    return (
        <div ref={ref} className={cls} role="treeitem" aria-level={r.depth + 1} aria-expanded={n.kids.length && !root ? open.has(r.id) : undefined}
            aria-selected={manage && !root ? picked : isCur} aria-current={isCur || undefined} aria-label={`${n.name}, ${n.idn}`}
            tabIndex={kf === r.id ? 0 : -1} data-id={r.id} onFocus={() => app.focus(r.id, 'tree')}
            onPointerDown={(e) => onDown(e, r.id)} onClick={(e) => app.press(r.id, e, 'tree')} onDoubleClick={(e) => {
                if (!e.target.closest('button,label')) {
                    app.edit(r.id);
                }
            }}
            onContextMenu={(e) => { e.preventDefault(); app.menu(r.id, {x: e.clientX, y: e.clientY}); }}>
            {manage && !root ? (
                <label className="gut" onClick={(e) => e.stopPropagation()}>
                    <input type="checkbox" tabIndex={-1} checked={picked} aria-label={`Marcar ${n.name}`} onChange={() => app.pick(r.id)} />
                    <span className={`box ${picked ? 'on' : ''}`}>{picked ? <Icon n="tick" s /> : null}</span>
                </label>
            ) : <span className="gut" />}
            <span style={{flex: 'none', width: Math.max(0, r.depth - 1) * 16, marginRight: -6}} />
            {n.kids.length && !root ? (
                <button type="button" className="ch" tabIndex={-1} aria-label={`${open.has(r.id) ? 'Recolher' : 'Abrir'} ${n.name}`}
                    onClick={(e) => { e.stopPropagation(); app.toggle(r.id); }}><Icon n={open.has(r.id) ? 'down' : 'right'} s /></button>
            ) : <span className="ch">{root ? <Icon n="root" /> : null}</span>}
            {root ? null : <span className="sw" style={{background: n.colour}} />}
            <span className="n" title={n.name}>{n.name}</span>
            {app.showId ? <span className="id">{root ? '' : n.idn}</span> : null}
            <span className="grow" />
            {tools ? (
                <span className="rt">
                    {root ? <IB n="pen" label="Editar estrutura" tabIndex={-1} onClick={() => app.edit(r.id)} /> : app.view === 'tree' && isCur
                        ? <Btn n="pen" kind="p" tabIndex={-1} onClick={() => app.edit(r.id)}>Editar</Btn>
                        : <IB n="pen" label="Editar" tabIndex={-1} onClick={() => app.edit(r.id)} />}
                    <IB n="plus" label={root ? 'Adicionar domínio' : 'Adicionar filha'} tabIndex={-1} onClick={() => app.create(r.id)} />
                    <IB n="dots" label="Mais ações" tabIndex={-1} onClick={(e) => {
                        const b = e.currentTarget.getBoundingClientRect();
                        app.menu(r.id, {right: b.right, y: b.bottom + 6, top: b.top});
                    }} />
                </span>
            ) : null}
            {root ? null : (
                <span className="rm">
                    {n.rule && lens !== 'usage' ? <span className="mk"><Icon n="rule" /></span> : null}
                    <span className="c num">{app.line(r.id)?.tree ?? (n.kids.length || '')}</span>
                </span>
            )}
        </div>
    );
};

export const Tree = ({app, width}) => {
    const {doc, rows, open, picks} = app;
    const list = useRef(null);
    const [drag, setDrag] = useState(null);
    const live = useRef(null);
    const onDown = (e, id) => {
        if (e.button || !app.manage || id === ROOT || e.pointerType === 'touch' || e.target.closest('button,label')) {
            return;
        }
        const from = [e.clientX, e.clientY];
        const ids = picks.has(id) ? rows.map((r) => r.id).filter((x) => picks.has(x) && ![...picks].some((p) => p !== x && inside(app.get().doc, p, x))) : [id];
        let wait = null;
        let waiting = null;
        let last = e;
        const step = () => {
            const {doc: d, rows: rs, open: op} = app.get();
            const b = list.current.getBoundingClientRect();
            const inx = last.clientX > b.left - 20 && last.clientX < b.right + 20;
            const to = inx ? placeAt(d, rs, op, ids, last.clientY - b.top + list.current.scrollTop) : null;
            const key = to?.into;
            if (key !== waiting) {
                clearTimeout(wait);
                waiting = key;
                if (key && key !== ROOT && !to.bad && !op.has(key) && d.nodes[key].kids.length) {
                    wait = setTimeout(() => { app.toggle(key); setTimeout(step, 60); }, 600);
                }
            }
            live.current = {ids, to, x: last.clientX, y: last.clientY};
            setDrag(live.current);
        };
        const scroll = setInterval(() => {
            if (live.current && list.current) {
                const b = list.current.getBoundingClientRect();
                const v = last.clientY < b.top + 32 ? -10 : last.clientY > b.bottom - 32 ? 10 : 0;
                if (v) {
                    list.current.scrollTop += v;
                    step();
                }
            }
        }, 30);
        const mv = (m) => {
            last = m;
            if (!live.current && Math.hypot(m.clientX - from[0], m.clientY - from[1]) < 5) {
                return;
            }
            step();
        };
        const end = (drop) => {
            removeEventListener('pointermove', mv);
            removeEventListener('pointerup', up);
            removeEventListener('keydown', esc, true);
            clearInterval(scroll);
            clearTimeout(wait);
            const d = live.current;
            live.current = null;
            setDrag(null);
            if (d) {
                // The press that ends a drag must not also select the row under it.
                const eat = (c) => c.stopPropagation();
                addEventListener('click', eat, true);
                setTimeout(() => removeEventListener('click', eat, true), 0);
                if (drop && d.to && !d.to.bad) {
                    app.move(ids, d.to.parent, settle(app.get().doc, ids, d.to.parent, d.to.index));
                }
            }
        };
        const up = () => end(true);
        const esc = (k) => {
            if (k.key === 'Escape') {
                k.stopPropagation();
                end(false);
            }
        };
        addEventListener('pointermove', mv);
        addEventListener('pointerup', up);
        addEventListener('keydown', esc, true);
    };
    let tip = null;
    if (drag?.to) {
        const p = doc.nodes[drag.to.parent];
        const left = p.kids.filter((k) => !drag.ids.includes(k)).length;
        const at = settle(doc, drag.ids, drag.to.parent, drag.to.index) + 1;
        tip = drag.to.bad ? 'Não cabe dentro dela mesma'
            : drag.to.into && drag.to.into !== ROOT ? `Filha de ${p.name}, no fim`
                : `${p.id === ROOT ? 'No primeiro nível' : `Em ${p.name}`}, posição ${at} de ${left + drag.ids.length}`;
    }
    return (
        <div className="tree" style={width ? {width} : {flex: '1 1 auto'}}>
            <div className="thead">
                <span className="grow num">{plural(app.size, 'competência', 'competências')}</span>
                <IB n="expand" label="Expandir tudo" onClick={() => app.openAll(true)} />
                <IB n="collapse" label="Recolher tudo" onClick={() => app.openAll(false)} />
            </div>
            <div className={`rows ${drag ? 'dragging' : ''} ${picks.size ? 'picking' : ''}`} role="tree" aria-label="Competências"
                aria-multiselectable={app.manage || undefined} ref={list} onKeyDown={(e) => app.keys(e, 'tree')}>
                {rows.map((r) => <Row key={r.id} r={r} app={app} drag={drag} onDown={onDown} />)}
                {drag?.to && drag.to.line !== undefined && !drag.to.bad
                    ? <div className="drop" style={{position: 'absolute', left: 0, right: 0, top: drag.to.line * ROW, '--x': `${24 + drag.to.depth * 16}px`}} /> : null}
            </div>
            {drag ? (
                <div className="dragged" style={{left: drag.x + 14, top: drag.y + 10}}>
                    <div className="row"><span className="sw" style={{background: doc.nodes[drag.ids[0]].colour}} />
                        <b className="n">{drag.ids.length > 1 ? `${drag.ids.length} competências` : doc.nodes[drag.ids[0]].name}</b>
                        {drag.ids.length === 1 && doc.nodes[drag.ids[0]].kids.length
                            ? <span className="c">+ {plural(doc.nodes[drag.ids[0]].kids.length, 'filha', 'filhas')}</span> : null}</div>
                    {tip ? <span className={`tip ${drag.to.bad ? 'bad' : ''}`} style={{position: 'static'}}>{tip}</span> : null}
                </div>
            ) : null}
        </div>
    );
};
