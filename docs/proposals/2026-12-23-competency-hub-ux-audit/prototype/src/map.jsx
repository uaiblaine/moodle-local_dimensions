import {React, Background, BackgroundVariant, BaseEdge, ConnectionMode, EdgeToolbar, Handle, MiniMap, NodeToolbar, Position, ReactFlow,
    ReactFlowProvider, ViewportPortal, getSmoothStepPath, useCallback, useConnection, useContext, useEffect, useInternalNode, useMemo,
    useNodesInitialized, useNodesState, useReactFlow, useRef, useState, useUpdateNodeInternals, useViewport, createContext} from './vendor.js';
import {ROOT} from './data.js';
import {CARD, areRelated, arrange, inside, path, plural} from './model.js';
import {Btn, IB, Icon, Menu, Seg, under} from './ui.jsx';

const App = createContext(null);
const boxOf = (n) => ({x: n.internals.positionAbsolute.x, y: n.internals.positionAbsolute.y, w: n.measured.width ?? CARD.w, h: n.measured.height ?? CARD.h});
/** Where a line from this box's middle towards a point leaves the box. */
const edgeOf = (b, to) => {
    const cx = b.x + b.w / 2;
    const cy = b.y + b.h / 2;
    const dx = to.x - cx || 0.01;
    const dy = to.y - cy || 0.01;
    const k = Math.min(b.w / 2 / Math.abs(dx), b.h / 2 / Math.abs(dy));
    return {x: cx + dx * k, y: cy + dy * k};
};
const middle = (b) => ({x: b.x + b.w / 2, y: b.y + b.h / 2});
/**
 * The line of a relation. Two cards of one column (or of one row) are joined by an arc outside the column, so the
 * line never runs behind the cards between them; where a column follows, the arc stays in the gap before it. Any
 * other two are joined by a gentle curve, bent to one side.
 */
const relationPath = (a, b, tight) => {
    const [one, two] = a.y <= b.y ? [a, b] : [b, a];
    if (Math.abs(a.x - b.x) < 60 && Math.abs(a.y - b.y) > a.h) {
        const x = Math.max(one.x + one.w, two.x + two.w);
        const s = {x: one.x + one.w, y: one.y + one.h / 2 + 12};
        const t = {x: two.x + two.w, y: two.y + two.h / 2 - 12};
        const out = x + (tight ? 44 : 34 + Math.min(150, (t.y - s.y) * 0.22));
        return [`M${s.x} ${s.y}C${out} ${s.y} ${out} ${t.y} ${t.x} ${t.y}`, (s.x + 3 * out + 3 * out + t.x) / 8, (s.y + t.y) / 2];
    }
    if (Math.abs(a.y - b.y) < 40 && Math.abs(a.x - b.x) > a.w + 40) {
        const [l, k] = a.x <= b.x ? [a, b] : [b, a];
        const s = {x: l.x + l.w / 2 + 16, y: l.y + l.h};
        const t = {x: k.x + k.w / 2 - 16, y: k.y + k.h};
        const out = Math.max(s.y, t.y) + 30 + Math.min(120, (t.x - s.x) * 0.16);
        return [`M${s.x} ${s.y}C${s.x} ${out} ${t.x} ${out} ${t.x} ${t.y}`, (s.x + t.x) / 2, (s.y + 6 * out + t.y) / 8];
    }
    const s = edgeOf(a, middle(b));
    const t = edgeOf(b, middle(a));
    const d = Math.hypot(t.x - s.x, t.y - s.y);
    const bend = Math.min(60, d * 0.18);
    const nx = -(t.y - s.y) / (d || 1);
    const ny = (t.x - s.x) / (d || 1);
    const m = {x: (s.x + t.x) / 2 + nx * bend, y: (s.y + t.y) / 2 + ny * bend};
    return [`M${s.x} ${s.y}Q${m.x} ${m.y} ${t.x} ${t.y}`, (s.x + 2 * m.x + t.x) / 4, (s.y + 2 * m.y + t.y) / 4];
};

const TreeEdge = ({id, source, target, data, markerEnd}) => {
    const a = useInternalNode(source);
    const b = useInternalNode(target);
    if (!a || !b) {
        return null;
    }
    const p = boxOf(a);
    const c = boxOf(b);
    const [d] = data.kind === 'down'
        ? getSmoothStepPath({sourceX: p.x + p.w / 2, sourceY: p.y + p.h, targetX: c.x + c.w / 2, targetY: c.y, sourcePosition: Position.Bottom, targetPosition: Position.Top, borderRadius: 8})
        : getSmoothStepPath({sourceX: p.x + p.w, sourceY: p.y + p.h / 2, targetX: c.x, targetY: c.y + c.h / 2, sourcePosition: Position.Right, targetPosition: Position.Left, borderRadius: 8});
    return <BaseEdge id={id} path={d} markerEnd={markerEnd} interactionWidth={data.link ? 20 : 0} />;
};
const RelationEdge = ({id, source, target, data}) => {
    const app = useContext(App);
    const a = useInternalNode(source);
    const b = useInternalNode(target);
    if (!a || !b) {
        return null;
    }
    const [d, x, y] = relationPath(boxOf(a), boxOf(b), data.tight);
    const on = app.edge === id;
    const [one, two] = data.pairs[0];
    const name = (k) => app.doc.nodes[k].name;
    return (
        <>
            <BaseEdge id={id} path={d} interactionWidth={24} />
            <EdgeToolbar edgeId={id} x={x} y={y} isVisible={on} className="tools rel" role="toolbar" aria-label="Relação"
                onKeyDown={(e) => { if (e.key === 'Escape') { app.setEdge(null); document.querySelector('.map.rf')?.focus(); e.stopPropagation(); } }}>
                {data.pairs.length > 1 ? <span className="say">{data.pairs.length} relações em ramos fechados</span> : (
                    <>
                        <button type="button" className="ib word" onClick={() => app.reveal(one)}>{name(one)}</button>
                        <Icon n="rel" s />
                        <button type="button" className="ib word" onClick={() => app.reveal(two)}>{name(two)}</button>
                    </>
                )}
                <span className="vsep" />
                {data.proxy ? <Btn onClick={() => app.openFor(data.pairs)}>Abrir os ramos</Btn>
                    : app.manage ? <Btn n="unlink" onClick={() => app.unrelate(one, two)}>Desfazer relação</Btn> : null}
            </EdgeToolbar>
        </>
    );
};
/** The line while a person drags a connector: from the card's edge to the pointer, or to the card it would join. */
const Line = ({fromNode, toNode, toX, toY, connectionStatus}) => {
    const s = edgeOf(boxOf(fromNode), {x: toX, y: toY});
    const t = toNode && toNode.id !== fromNode.id ? edgeOf(boxOf(toNode), middle(boxOf(fromNode))) : {x: toX, y: toY};
    return (
        <g className={`drawing ${connectionStatus ?? ''}`}>
            <path d={`M${s.x} ${s.y}L${t.x} ${t.y}`} />
            <circle cx={t.x} cy={t.y} r="5" />
        </g>
    );
};

const Frame = ({data}) => <div className="frame" style={{borderColor: data.colour}} />;
const Comp = ({id, data}) => {
    const app = useContext(App);
    const [over, setOver] = useState(false);
    const n = app.doc.nodes[id];
    const c = useConnection((s) => (s.inProgress ? `${s.fromNode.id}\n${s.toNode?.id ?? ''}\n${s.isValid}\n${s.fromHandle.id}` : ''));
    if (!n) {
        return null;
    }
    const [from, to, valid, handle] = c ? c.split('\n') : [app.from, null, null, 'in'];
    const root = id === ROOT;
    const cur = app.cur === id;
    const picked = app.picks.has(id);
    const line = app.line(id);
    const {link} = app;
    // From a child's side the other card is the parent; from a parent's side it is the child.
    const refused = link && from && from !== id ? (link === 'parent' && handle === 'in' ? app.why(id, from) : app.why(from, id)) : '';
    const tied = link === 'rel' && from && from !== id && areRelated(app.doc, from, id);
    const target = to === id && from !== id;
    const cls = ['card', cur ? 'cur' : '', picked ? 'pick' : '', data.compact ? 'compact' : '', line?.cls ?? '', root ? 'root' : '', n.parent === ROOT ? 'dom' : '',
        from === id ? 'from' : '', target ? (valid === 'true' ? 'yes' : 'no') : '', link && from && refused && !tied ? 'off' : '',
        app.dim && !app.dim.has(id) ? 'dim' : '', app.kf === id && app.pane === 'map' ? 'foc' : ''].join(' ');
    // The pinned toolbar is where the person is: on the card, or on the tree's row, never on both.
    const pinned = cur && (app.pane === 'map' || app.view === 'map');
    const bar = app.manage && !link && !app.picks.size && (over || pinned);
    const kids = n.kids.length && !root && app.kind !== 'net' && app.kind !== 'board';
    return (
        <div className={cls} onMouseEnter={() => setOver(true)} onMouseLeave={() => setOver(false)}>
            <NodeToolbar isVisible={!!bar} position={Position.Top} align="start" offset={-6} className="tools" role="toolbar" aria-label={`Ações de ${n.name}`}>
                {pinned ? <Btn n="pen" kind="p" tabIndex={-1} onClick={() => app.edit(id)}>Editar</Btn>
                    : <IB n="pen" label="Editar" tabIndex={-1} onClick={() => app.edit(id)} />}
                <IB n="plus" label={root ? 'Adicionar domínio' : 'Adicionar filha'} tabIndex={-1} onClick={() => app.create(id)} />
                {pinned && !root && app.wide ? <IB n="link" label="Vincular cursos e atividades" tabIndex={-1} onClick={() => app.later('Vincular cursos e atividades')} /> : null}
                {pinned && !root && app.wide ? <IB n="rule" label="Definir regra" tabIndex={-1} onClick={() => app.later('Definir regra')} /> : null}
                <span className="vsep" />
                <IB n="dots" label="Mais ações" tabIndex={-1} onClick={(e) => app.menu(id, under(e))} />
            </NodeToolbar>
            {app.manage && !root && !link ? (
                <label className="gut" onClick={(e) => e.stopPropagation()} onDoubleClick={(e) => e.stopPropagation()}>
                    <input type="checkbox" tabIndex={-1} checked={picked} aria-label={`Marcar ${n.name}`} onChange={() => app.pick(id)} />
                    <span className={`box ${picked ? 'on' : ''}`}>{picked ? <Icon n="tick" s /> : null}</span>
                </label>
            ) : null}
            <Handle type="target" id="in" position={app.kind === 'down' ? Position.Top : Position.Left} isConnectable={link === 'parent'} className={`port in ${link === 'parent' && !root ? 'show' : ''}`} />
            <Handle type="source" id="out" position={app.kind === 'down' ? Position.Bottom : Position.Right} isConnectable={link === 'parent'} className={`port out ${link === 'parent' ? 'show' : ''}`} />
            {link === 'rel' && !root ? <Handle type="source" id="rel" position={Position.Right} className="whole"><i /><i /></Handle> : null}
            {link === 'parent' ? <Handle type="source" id="drop" position={Position.Right} className="whole drop" isConnectableStart={false} /> : null}
            {root ? <span className="bd" style={{background: 'var(--fill)'}} /> : <span className="bd" style={{background: n.colour}} />}
            <span className="tx"><b>{n.name}</b>
                {data.compact && !line ? null : <span>{line ? line.map : root ? plural(app.size, 'competência', 'competências') : <>{n.idn}
                    {n.rule ? <Icon n="rule" s /> : null}{app.related.has(id) ? <Icon n="rel" s /> : null}</>}</span>}
                {line?.bar !== undefined ? <span className="pg"><i style={{width: `${line.bar * 100}%`}} /></span> : null}
            </span>
            {target && refused ? <span className="tip bad" style={{bottom: -34, left: 0}}>{refused}</span> : null}
            {line?.sim ? (
                <button type="button" className={`sim ${line.on ? 'on' : ''}`} aria-pressed={line.on} tabIndex={-1} onDoubleClick={(e) => e.stopPropagation()}
                    data-tip={line.on ? 'Desmarcar' : 'Marcar como proficiente'} aria-label={`Proficiente em ${n.name}`}
                    onClick={(e) => { e.stopPropagation(); app.mark(id); }}><Icon n="tick" /></button>
            ) : null}
            {kids ? (
                <button type="button" className="op num" tabIndex={-1} aria-expanded={app.open.has(id)} onDoubleClick={(e) => e.stopPropagation()}
                    aria-label={`${app.open.has(id) ? 'Recolher' : 'Abrir'} ${plural(n.kids.length, 'filha', 'filhas')}`}
                    onClick={(e) => { e.stopPropagation(); app.toggle(id); }}>{n.kids.length}
                    <Icon n={app.kind === 'columns' ? (app.open.has(id) ? 'left' : 'right') : app.open.has(id) ? 'up' : 'down'} s /></button>
            ) : null}
        </div>
    );
};
const NODES = {comp: Comp, frame: Frame};
const EDGES = {tree: TreeEdge, rel: RelationEdge};
/** Nothing glides for a person who asked for less motion, nor on a page nobody sees (its frames do not run). */
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.hidden;
const fit = (near, link) => ({minZoom: near ? 0.86 : 0.12, padding: {top: link ? '104px' : '64px', right: '84px', bottom: '76px', left: '32px'}, maxZoom: 1, duration: calm() ? 0 : 350});
export const KINDS_OF_MAP = [['columns', 'Colunas'], ['down', 'De cima para baixo'], ['board', 'Quadro por domínio'], ['net', 'Rede de relações']];

const Zoom = ({app, mini, setMini, area, setArea}) => {
    const {zoom} = useViewport();
    const rf = useReactFlow();
    const [menu, setMenu] = useState(null);
    const kind = KINDS_OF_MAP.find(([k]) => k === app.kind)[1];
    return (
        <div className="cap zoom" role="toolbar" aria-label="Mapa">
            <IB n="minus" label="Reduzir" onClick={() => rf.zoomOut({duration: calm() ? 0 : 150})} />
            <button type="button" className="ib num pct" data-tip="Voltar a 100%" aria-label="Voltar a 100%" onClick={() => rf.zoomTo(1, {duration: calm() ? 0 : 200})}>{Math.round(zoom * 100)}%</button>
            <IB n="plus" label="Ampliar" onClick={() => rf.zoomIn({duration: calm() ? 0 : 150})} />
            <span className="vsep" />
            <IB n="aim" label="Enquadrar tudo" onClick={() => rf.fitView(fit(false, app.link || app.legend))} />
            <IB n="mini" label="Minimapa" on={mini} aria-pressed={mini} onClick={() => setMini(!mini)} />
            {app.manage && !app.link ? <IB n="area" label="Marcar por área" on={area} aria-pressed={area} onClick={() => setArea(!area)} /> : null}
            <span className="vsep" />
            <IB n="layout" label="Arranjo do mapa" title="Arranjo do mapa" tip={false} aria-haspopup="menu" onClick={(e) => setMenu(under(e))}><span className="word-w">{kind}</span><Icon n="down" s /></IB>
            {app.manage ? <IB n="ligar" label="Relacionar competências" title="Relacionar competências" tip={false} on={!!app.link} aria-pressed={!!app.link} onClick={() => app.setLink(app.link ? null : 'rel')}><span className="word-w">Relacionar</span></IB> : null}
            {menu ? <Menu at={menu} label="Arranjo do mapa" onClose={() => setMenu(null)} items={[
                ...KINDS_OF_MAP.map(([k, text]) => ({text, icon: {columns: 'tree', down: 'map', board: 'both', net: 'rel'}[k], checked: app.kind === k, run: () => app.setKind(k)})),
                null, {text: 'Expandir tudo', icon: 'expand', run: () => app.openAll(true)}, {text: 'Recolher tudo', icon: 'collapse', run: () => app.openAll(false)}]} /> : null}
        </div>
    );
};

const Canvas = ({app}) => {
    const {doc, rows, kind, link, cur, lens} = app;
    const rf = useReactFlow();
    const refresh = useUpdateNodeInternals();
    const [nodes, setNodes, onNodesChange] = useNodesState([]);
    const [mini, setMini] = useState(false);
    const [area, setArea] = useState(false);
    const box = area && app.manage && !link;
    const wrap = useRef(null);
    // A narrow map keeps its toolbar on one line: the two words go, the icons and their names stay.
    useEffect(() => {
        const look = new ResizeObserver(([e]) => { e.target.dataset.slim = e.contentRect.width < 500 ? '1' : ''; });
        look.observe(wrap.current);
        return () => look.disconnect();
    }, []);
    const plan = useMemo(() => arrange(kind, doc, rows), [kind, doc, rows]);
    const from = useRef({});
    const hold = useRef(null);
    const first = useRef(true);

    // Cards glide to their new places, with the edges on them; a card that appears starts where its parent is.
    useEffect(() => {
        const still = calm() || first.current || Object.keys(plan.at).length > 220;
        const start = from.current;
        const ids = Object.keys(plan.at);
        const origin = (id) => start[id] ?? start[doc.nodes[id].parent] ?? plan.at[id];
        const begin = Object.fromEntries(ids.map((id) => [id, origin(id)]));
        // Opening or closing a branch keeps that card under the pointer: the view moves by what the card moved.
        const anchor = hold.current;
        hold.current = null;
        const dx = anchor && start[anchor] && plan.at[anchor] ? plan.at[anchor].x - start[anchor].x : 0;
        const dy = anchor && start[anchor] && plan.at[anchor] ? plan.at[anchor].y - start[anchor].y : 0;
        const view = rf.getViewport();
        const draw = (t) => {
            const k = 1 - (1 - t) ** 3;
            const at = {};
            ids.forEach((id) => {
                at[id] = {x: begin[id].x + (plan.at[id].x - begin[id].x) * k, y: begin[id].y + (plan.at[id].y - begin[id].y) * k};
            });
            from.current = at;
            setNodes((old) => {
                const was = new Map(old.map((o) => [o.id, o]));
                return [...plan.frames.map((f) => ({id: f.id, type: 'frame', position: {x: f.x, y: f.y}, width: f.w, height: f.h, data: {colour: f.colour},
                    selectable: false, draggable: false, connectable: false, focusable: false, zIndex: -1, measured: was.get(f.id)?.measured})),
                ...ids.map((id) => ({id, type: 'comp', position: at[id], width: plan.at[id].w, height: plan.at[id].h, data: {compact: plan.at[id].compact},
                    measured: was.get(id)?.measured, ariaLabel: `${doc.nodes[id].name}, ${doc.nodes[id].idn}`, selectable: id !== ROOT,
                    // From afar the names of the first levels stay readable over their children.
                    zIndex: id === ROOT ? 3 : doc.nodes[id].parent === ROOT ? 2 : 1}))];
            });
            if (dx || dy) {
                rf.setViewport({x: view.x - dx * k * view.zoom, y: view.y - dy * k * view.zoom, zoom: view.zoom});
            }
        };
        if (still) {
            draw(1);
            if (ids.length) {
                first.current = false;
            }
            return undefined;
        }
        let raf;
        const t0 = performance.now();
        const tick = (now) => {
            const t = Math.min(1, (now - t0) / 320);
            draw(t);
            if (t < 1) {
                raf = requestAnimationFrame(tick);
            }
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [plan]);
    // The connectors come and go with the mode, so the library measures them again.
    useEffect(() => { requestAnimationFrame(() => refresh(Object.keys(plan.at))); }, [link, kind, plan]);
    app.hold.current = (id) => { hold.current = id; };
    const busy = useRef(0);
    const begun = useRef(null);
    const ready = useNodesInitialized();
    useEffect(() => {
        if (!ready) {
            return;
        }
        clearTimeout(busy.current);
        const near = begun.current !== app.set;
        begun.current = app.set;
        busy.current = setTimeout(() => {
            const at = plan.at[app.cur];
            // Beside the tree, or when it is big, the drawing opens on what is selected; alone and small, it opens whole.
            if (near && at && (app.view === 'both' || Object.keys(plan.at).length > 25 || innerWidth < 960)) {
                rf.setCenter(at.x + at.w / 2 - 70, at.y + at.h / 2 + 40, {zoom: 0.92, duration: 0});
            } else if (near && app.link) {
                // Linking starts where names and codes can be read; what does not fit is reached by panning, or by the drag itself.
                const all = rf.getNodesBounds(Object.keys(plan.at));
                const {clientWidth: w, clientHeight: h} = wrap.current;
                const zoom = Math.min(1, Math.max(0.7, Math.min((w - 116) / all.width, (h - 200) / all.height)));
                rf.setViewport({x: Math.max(24, (w - all.width * zoom) / 2) - all.x * zoom, y: 104 + 38 * zoom - all.y * zoom, zoom}, {duration: 0});
            } else {
                rf.fitView(fit(false, app.link || app.legend));
            }
        }, near ? 0 : 380);
    }, [kind, app.top, app.set, ready]);
    app.go.current = (id) => {
        setTimeout(() => {
            const p = rf.getNode(id);
            if (p) {
                rf.setCenter(p.position.x + (p.width ?? CARD.w) / 2, p.position.y + 36, {zoom: Math.max(0.8, rf.getZoom()), duration: calm() ? 0 : 350});
            }
        }, 420);
    };

    // After the arrows' own move of the view, which waits for a branch to open.
    app.see.current = (a, b) => setTimeout(() => rf.fitView({...fit(false, true), minZoom: 0.5, nodes: [{id: a}, {id: b}]}), 440);

    const drawn = useMemo(() => new Set(Object.keys(plan.at)), [plan]);
    const all = lens === 'relations' || link === 'rel' || kind === 'net';
    const edges = useMemo(() => {
        const out = [];
        if (kind === 'columns' || kind === 'down') {
            rows.forEach((r) => {
                const parent = doc.nodes[r.id].parent;
                if (parent && drawn.has(parent) && drawn.has(r.id)) {
                    const way = app.way.has(r.id) && app.way.has(parent);
                    out.push({id: `t:${r.id}`, source: parent, target: r.id, sourceHandle: 'out', targetHandle: 'in', type: 'tree', data: {kind, link: link === 'parent'},
                        className: `te ${way ? 'way' : ''} ${app.done && app.doneOf(r.id) ? 'done' : ''}`, reconnectable: false, selectable: false, focusable: false});
                }
            });
        }
        // A relation is never lost to a closed branch: it is drawn to the nearest card that is on the map.
        const near = (id) => (drawn.has(id) ? id : [...path(doc, id)].reverse().find((p) => drawn.has(p)) ?? null);
        const groups = {};
        /** Whether a card of the next column stands beside the stretch between two cards. */
        const blocked = (x, y) => {
            const [a, b] = [plan.at[x], plan.at[y]];
            const edge = Math.max(a.x + a.w, b.x + b.w);
            return Object.values(plan.at).some((p) => p.x > edge && p.x < edge + 200 && p.y + p.h > Math.min(a.y, b.y) && p.y < Math.max(a.y + a.h, b.y + b.h));
        };
        doc.rel.filter((p) => all || p.includes(cur)).forEach(([a, b]) => {
            const x = near(a);
            const y = near(b);
            if (!x || !y || x === y) {
                return;
            }
            const key = x < y ? `r:${x}|${y}` : `r:${y}|${x}`;
            (groups[key] ??= {source: x, target: y, pairs: [], proxy: false}).pairs.push([a, b]);
            groups[key].proxy ||= x !== a || y !== b;
        });
        Object.entries(groups).forEach(([id, g]) => out.push({id, source: g.source, target: g.target, sourceHandle: 'out', targetHandle: 'in', type: 'rel',
            data: {pairs: g.pairs, proxy: g.proxy, tight: blocked(g.source, g.target)}, className: `re ${g.proxy ? 'proxy' : ''} ${app.edge === id ? 'on' : ''}`, zIndex: app.edge === id ? 20 : 0,
            reconnectable: false, ariaLabel: `Relação entre ${g.pairs.map((p) => p.map((k) => doc.nodes[k].name).join(' e ')).join('; ')}`}));
        return out;
    }, [doc, rows, drawn, kind, link, cur, all, app.edge, app.way, app.done]);

    const far = useCallback((_, v) => {
        const el = wrap.current;
        if (el) {
            el.dataset.far = v.zoom < 0.34 ? '2' : v.zoom < 0.62 ? '1' : '0';
        }
    }, []);
    const heads = kind === 'columns' ? [...new Set(rows.map((r) => r.depth))].filter((d) => d > 0) : [];
    const top = Math.min(...Object.values(plan.at).map((p) => p.y));
    const base = app.top === ROOT ? 0 : path(doc, app.top).length + 1;
    const {levels} = app.fw;
    // While a connector is dragged, a closed branch opens under it.
    const hoverId = useConnection((s) => (s.inProgress && s.toNode && s.toNode.id !== s.fromNode.id ? s.toNode.id : null));
    useEffect(() => {
        if (hoverId && doc.nodes[hoverId]?.kids.length && !app.open.has(hoverId) && hoverId !== ROOT) {
            const t = setTimeout(() => app.toggle(hoverId, true), 900);
            return () => clearTimeout(t);
        }
        return undefined;
    }, [hoverId]);

    return (
        <div className={`map rf ${box ? 'area' : ''} ${link ? `linking ${link}` : ''} ${app.picks.size ? 'picking' : ''}`} ref={wrap} data-far="0" tabIndex={0} role="application"
            aria-label={`Mapa de ${doc.nodes[ROOT].name}`} onKeyDown={(e) => app.keys(e, 'map')} onFocus={(e) => (e.target === wrap.current ? app.focus(app.kf, 'map') : null)}>
            <ReactFlow nodes={nodes} edges={edges} nodeTypes={NODES} edgeTypes={EDGES} onNodesChange={onNodesChange}
                nodesDraggable={false} nodesFocusable={false} edgesFocusable={false} elevateEdgesOnSelect={false} disableKeyboardA11y
                connectionMode={ConnectionMode.Loose} connectOnClick={false} connectionRadius={36} connectionLineComponent={Line} connectionDragThreshold={4}
                isValidConnection={(c) => !app.why(c.source, c.target)}
                onConnect={(c) => app.connect(c.source, c.target)}
                onConnectStart={() => app.setFrom(null)}
                onConnectEnd={(e, s) => {
                    if (!s.isValid && s.fromNode) {
                        const p = e.changedTouches?.[0] ?? e;
                        if (s.toNode && s.toNode.id !== s.fromNode.id) {
                            const [a, b] = link === 'parent' && s.fromHandle.id === 'in' ? [s.toNode.id, s.fromNode.id] : [s.fromNode.id, s.toNode.id];
                            app.say(app.why(a, b));
                        } else if (!s.toNode) {
                            app.dropped(s.fromNode.id, s.fromHandle.id, {x: p.clientX, y: p.clientY});
                        }
                    }
                }}
                selectionKeyCode={app.manage && !link ? 'Shift' : null} multiSelectionKeyCode={null} deleteKeyCode={null}
                selectionOnDrag={box} panOnDrag={box ? [1, 2] : true} selectionMode="partial"
                onSelectionEnd={() => {
                    const ids = rf.getNodes().filter((n) => n.selected && n.type === 'comp').map((n) => n.id);
                    if (ids.length) {
                        app.pickMany(ids);
                    }
                    setNodes((o) => o.map((n) => (n.selected ? {...n, selected: false} : n)));
                }}
                onNodeClick={(e, n) => (n.type === 'comp' ? app.press(n.id, e, 'map') : null)}
                onNodeDoubleClick={(e, n) => (n.type === 'comp' && !link ? app.edit(n.id) : null)}
                onNodeContextMenu={(e, n) => { e.preventDefault(); if (n.type === 'comp') { app.menu(n.id, {x: e.clientX, y: e.clientY}); } }}
                onEdgeClick={(e, ed) => (ed.type === 'rel' ? app.setEdge(ed.id) : null)}
                onPaneClick={() => { app.setEdge(null); app.setFrom(null); }}
                onMove={far} zoomOnDoubleClick={false} panOnScroll minZoom={0.12} maxZoom={1.5} onlyRenderVisibleElements={rows.length > 220}
                fitView fitViewOptions={{...fit(app.view === 'both', app.link), duration: 0}} proOptions={{hideAttribution: false}}>
                <Background variant={BackgroundVariant.Dots} gap={18} size={1} color="var(--line)" />
                {heads.length ? <ViewportPortal>{heads.map((d) => (
                    <span key={d} className="col" style={{position: 'absolute', transform: `translate(${d * 316}px,${top - 38}px)`}}>Nível {base + d} · {levels[base + d - 1] ?? 'Indicador'}</span>
                ))}</ViewportPortal> : null}
                {mini ? <MiniMap pannable zoomable width={180} height={120} nodeColor={(n) => (n.type === 'frame' ? 'transparent' : doc.nodes[n.id]?.colour ?? 'var(--fill)')} ariaLabel="Minimapa" /> : null}
            </ReactFlow>
            {link ? (
                <div className="linkbar">
                    <Seg label="O que fazer" value={link} onChange={app.setLink} options={[['rel', 'Relacionar', 'rel'], ['parent', 'Mudar de pai', 'map']]} />
                    <span className="say">{app.from ? <>{link === 'rel' ? 'Agora clique com quem relacionar ' : 'Agora clique no novo pai de '}<b>{doc.nodes[app.from].name}</b></>
                        : link === 'rel' ? 'Arraste de um cartão a outro, ou clique nos dois' : 'Arraste o ponto cinza da filha até o novo pai, ou clique na filha e depois no pai'}</span>
                    <Btn onClick={() => app.setLink(null)}>Pronto</Btn>
                </div>
            ) : null}
            {app.top !== ROOT ? <div className="only"><Icon n="focus" />Só {doc.nodes[app.top].name}<IB n="x" label="Ver a estrutura inteira" onClick={() => app.setTop(ROOT)} /></div> : null}
            {app.legend}
            <Zoom app={app} mini={mini} setMini={setMini} area={area} setArea={setArea} />
        </div>
    );
};
export const FlowMap = ({app}) => <App.Provider value={app}><ReactFlowProvider><Canvas app={app} /></ReactFlowProvider></App.Provider>;
