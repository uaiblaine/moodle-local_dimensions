import {React, createRoot, useCallback, useEffect, useMemo, useRef, useState} from './vendor.js';
import {ROOT, large, small} from './data.js';
import * as M from './model.js';
import {Btn, IB, Icon, Menu, Seg, Splitter, under} from './ui.jsx';
import {Tree} from './tree.jsx';
import {FlowMap} from './map.jsx';
import {Panel, UsageDialog} from './panel.jsx';
import {DeleteDialog, EditDialog, KeysDialog, LookDialog, MoveDialog, PickDialog} from './dialogs.jsx';

/** The guided starts: each opens the prototype in a state, and says what to try in it. */
const GUIDES = [
    ['no', 'Nó e painel', {view: 'both', cur: '2.1', open: ['2']}, ['Passe o mouse num cartão: três ações aparecem. Clique: a barra fica, com mais duas. Duplo clique: edita.',
        'No painel, clique em 38 Cursos: abre em janela, com busca. Agora selecione “Criação e modificação” e clique em 5 Cursos: abre ali mesmo.',
        'Arraste a divisa do painel, ou use Tab até ela e as setas. O botão » esconde o painel.']],
    ['arrastar', 'Arrastar na árvore', {view: 'tree', cur: '2.2', open: ['2', '3']}, ['Arraste “Orientação” para outra posição entre as irmãs.',
        'Arraste “Ensino” para cima de “Avaliação” e espere: o ramo fechado abre.', 'Arraste “Seleção de recursos” para fora de “Recursos digitais”: como há regra, ele pergunta antes.',
        'Pelo teclado: Alt com ↑ ou ↓, ou “Mover para…” no menu.']],
    ['ligar', 'Ligar competências', {view: 'map', cur: '2.1', open: ['2', '5'], link: 'rel'}, ['Arraste de um cartão a outro para relacionar os dois. Ou clique num e depois no outro.',
        'Solte no vazio: abre a busca, para achar quem não está no mapa.', 'Clique numa linha para desfazer a relação ou ir até as pontas.',
        'Troque para “Mudar de pai” e arraste o ponto cinza de uma filha até outro pai. Solte o ponto verde de um cartão no vazio: cria uma filha ali.']],
    ['arranjos', 'Arranjos do mapa', {view: 'map', cur: null, open: ['2', '4']}, ['No menu “Colunas”, embaixo do mapa, troque o arranjo: os cartões deslizam até o novo lugar.',
        'O “Quadro por domínio” mostra a estrutura inteira de uma vez. A “Rede de relações” mostra só quem se relaciona.',
        'Afaste o zoom: os cartões viram só o nome, e depois só a cor.', 'No ⋮ de um cartão, “Ver só este ramo”. E “Marcar por área”, na barra do mapa, ou Shift com arrastar, marca várias.']],
    ['regras', 'Simular regras', {view: 'map', cur: '2.1', open: ['2', '2.1'], lens: 'rules', top: '2'}, ['Marque ✓ nas filhas de “Seleção de recursos” e veja os pontos somarem.',
        'Marque só as duas que não são obrigatórias: faltam pontos. Marque a obrigatória e ela se conclui.', 'Concluída, ela conta para “Recursos digitais”. Marque as outras duas: ali o resultado é “recomendar”, que pede a revisão e não conclui sozinho.']],
    ['grande', 'Estrutura grande', {view: 'both', cur: 'd1.1.3', open: ['d1', 'd1.1'], big: true}, ['São 2.008 competências. Busque “7.4.2” e vá até ela.',
        'Abra ramos, afaste o zoom e veja o minimapa.', 'As relações com ramos fechados aparecem na lente Relações, presas ao cartão mais próximo.']],
];
const LENSES = [['none', 'Nenhuma', 'eyeoff'], ['usage', 'Uso em cursos', 'link'], ['rules', 'Regras', 'rule'], ['relations', 'Relações', 'rel']];
const wideNow = () => innerWidth >= 960;

const App = () => {
    const [guide, setGuide] = useState(() => GUIDES.find(([k]) => k === location.hash.slice(1))?.[0] ?? 'no');
    const start = GUIDES.find(([k]) => k === guide)[2];
    const [run, setRun] = useState(0);
    const [set, setSet] = useState(start.big ? 'large' : 'small');
    const [doc, setDoc] = useState(() => (start.big ? large() : small()));
    const [view, setViewRaw] = useState(start.view);
    const [open, setOpen] = useState(() => new Set(start.open));
    const [cur, setCur] = useState(start.cur);
    const [from, setFrom] = useState(null);
    const [picks, setPicks] = useState(() => new Set());
    const [kf, setKf] = useState(start.cur ?? ROOT);
    const [pane, setPane] = useState('map');
    const [lens, setLensRaw] = useState(start.lens ?? 'none');
    const [link, setLinkRaw] = useState(start.link ?? null);
    const [kind, setKind] = useState('columns');
    const [top, setTopRaw] = useState(start.top ?? ROOT);
    const [edge, setEdge] = useState(null);
    const [done, setDone] = useState(() => new Set());
    const [checker, setChecker] = useState(false);
    const [panel, setPanel] = useState(true);
    const [pw, setPw] = useState(() => (innerWidth < 1320 ? 320 : 360));
    const [tw, setTw] = useState(() => (innerWidth < 1320 ? 290 : 360));
    const [folds, setFolds] = useState(() => new Set());
    const [inline, setInline] = useState(null);
    const [modal, setModal] = useState(null);
    const [menu, setMenu] = useState(null);
    const [toast, setToast] = useState(null);
    const [q, setQ] = useState('');
    const [tips, setTips] = useState(wideNow);
    const [manage, setManage] = useState(true);
    const [wide, setWide] = useState(wideNow);
    const [dark, setDark] = useState(false);
    const past = useRef([]);
    const go = useRef(() => null);
    const hold = useRef(() => null);
    const see = useRef(() => null);
    const wantFocus = useRef(false);
    const back = useRef(null);
    const clock = useRef(0);

    const begin = useCallback((key) => {
        const s = GUIDES.find(([k]) => k === key)[2];
        setGuide(key); setSet(s.big ? 'large' : 'small'); setDoc(s.big ? large() : small()); setViewRaw(s.view); setOpen(new Set(s.open)); setCur(s.cur);
        setKf(s.cur ?? ROOT); setPane('map'); setPicks(new Set()); setLensRaw(s.lens ?? 'none'); setLinkRaw(s.link ?? null); setKind('columns'); setTopRaw(s.top ?? ROOT); setEdge(null);
        setDone(new Set()); setChecker(false); setPanel(wideNow()); setInline(null); setModal(null); setMenu(null); setToast(null); setFrom(null); setQ(''); setTips(wideNow()); setManage(true);
        past.current = []; setRun((r) => r + 1);
        history.replaceState(null, '', `#${key}`);
    }, []);
    useEffect(() => {
        const size = () => setWide(wideNow());
        const hash = () => { const k = location.hash.slice(1); if (GUIDES.some(([g]) => g === k)) { begin(k); } };
        addEventListener('resize', size); addEventListener('hashchange', hash);
        if (!wideNow()) { setPanel(false); }
        return () => { removeEventListener('resize', size); removeEventListener('hashchange', hash); };
    }, []);

    const say = (text, undo) => {
        clearTimeout(clock.current);
        setToast({text, undo});
        clock.current = setTimeout(() => setToast(null), undo ? 9000 : 4000);
    };
    const commit = (next, text) => {
        past.current.push(doc);
        setDoc(next);
        if (text) { say(text, true); }
    };
    const undo = () => {
        const was = past.current.pop();
        if (was) {
            setDoc(was); setToast(null); setEdge(null);
            setCur((c) => (c && was.nodes[c] ? c : null)); setKf((k) => (was.nodes[k] ? k : ROOT));
            setPicks((p) => new Set([...p].filter((x) => was.nodes[x])));
        }
    };

    const size = M.total(doc);
    const rows = useMemo(() => M.rowsOf(doc, open, top), [doc, open, top]);
    const treeRows = useMemo(() => (top === ROOT ? rows : M.rowsOf(doc, open)), [rows, doc, open, top]);
    const mapRows = useMemo(() => {
        if (kind !== 'board') { return rows; }
        // The board is for seeing everything: it opens the branches itself, up to a readable number.
        const all = M.rowsOf(doc, new Set(Object.keys(doc.nodes)), top);
        return all.length <= 260 ? all : rows;
    }, [kind, rows, doc, top]);
    const related = useMemo(() => new Set(doc.rel.flat()), [doc.rel]);
    const unused = useMemo(() => (checker || (cur ?? ROOT) === ROOT ? Object.values(doc.nodes).filter((n) => n.id !== ROOT && !n.use.cursos.length && !n.use.atividades.length && !n.use.modelos.length).map((n) => n.id) : []), [doc, checker, cur]);
    const way = useMemo(() => new Set(cur && cur !== ROOT ? [cur, ...M.path(doc, cur), ROOT] : []), [doc, cur]);
    const dim = useMemo(() => {
        if (lens !== 'relations' || link) { return null; }
        return new Set([...related, ...[...related].flatMap((id) => M.path(doc, id)), ROOT]);
    }, [lens, link, related, doc]);

    const reveal = (id, then = true) => {
        setOpen((o) => new Set([...o, ...M.path(doc, id)]));
        if (top !== ROOT && !M.inside(doc, top, id)) { setTopRaw(ROOT); }
        setCur(id); setKf(id); setEdge(null);
        if (then) { go.current(id); }
    };
    const toggle = (id, only) => {
        hold.current(id);
        setOpen((o) => { const n = new Set(o); if (n.has(id) && !only) { n.delete(id); } else { n.add(id); } return n; });
    };
    /** Why two competencies may not be linked in the mode in force; empty when they may. */
    const why = (a, b) => {
        if (!a || !b) { return ''; }
        if (link === 'parent') {
            if (b === ROOT) { return 'A estrutura não tem pai'; }
            if (M.inside(doc, b, a)) { return a === b ? 'Não pode ser pai de si mesma' : 'Criaria um círculo'; }
            return doc.nodes[b].parent === a ? 'Já é filha dela' : '';
        }
        if (a === ROOT || b === ROOT) { return 'Só competências se relacionam'; }
        if (a === b) { return 'Não se relaciona consigo'; }
        return M.areRelated(doc, a, b) ? 'Já relacionadas' : '';
    };
    const moveNow = (ids, parent, index) => {
        setModal(null);
        const p = doc.nodes[parent];
        const place = Math.min(index, p.kids.filter((k) => !ids.includes(k)).length) + 1;
        commit(M.move(doc, ids, parent, index), `${ids.length > 1 ? `${ids.length} movidas` : 'Movida'} para ${parent === ROOT ? 'o primeiro nível' : p.name}, posição ${place}`);
        setOpen((o) => new Set([...o, ...(parent === ROOT ? [] : [parent, ...M.path(doc, parent)])]));
        if (ids.length === 1) { setCur(ids[0]); setKf(ids[0]); }
    };
    const move = (ids, parent, index) => {
        const p = doc.nodes[parent];
        if (ids.length === 1 && doc.nodes[ids[0]].parent === parent && p.kids.indexOf(ids[0]) === index) { return; }
        if (M.rulesLost(doc, ids, parent).length) { setModal({is: 'move', ids, parent, index, asked: true}); } else { moveNow(ids, parent, index); }
    };
    const connect = (a, b) => {
        setFrom(null);
        if (link === 'rel' && M.areRelated(doc, a, b)) {
            // Pressing two that are related already leads to their line, the keyboard's way to undo a relation.
            setEdge(a < b ? `r:${a}|${b}` : `r:${b}|${a}`); say('Já são relacionadas'); see.current(a, b);
            setTimeout(() => document.querySelector('.tools.rel .btn')?.focus(), 80);
            return;
        }
        const no = why(a, b);
        if (no) { say(no); return; }
        if (link === 'parent') { move([b], a, doc.nodes[a].kids.length); return; }
        commit(M.relate(doc, a, b), `${doc.nodes[a].name} e ${doc.nodes[b].name} agora são relacionadas`);
        setOpen((o) => new Set([...o, ...M.path(doc, b)]));
    };
    const pick = (id) => { setPicks((p) => { const n = new Set(p); if (!n.delete(id)) { n.add(id); } return n; }); setChecker(false); };
    const press = (id, e, where) => {
        setPane(where); setKf(id); setEdge(null);
        if (link && where === 'map') {
            if (!from) { if (link === 'rel' && id === ROOT) { return; } setFrom(id); } else if (from === id) { setFrom(null); } else if (link === 'parent') { connect(id, from); } else { connect(from, id); }
            return;
        }
        if (manage && (e?.metaKey || e?.ctrlKey) && id !== ROOT) { pick(id); return; }
        setCur(id === ROOT ? null : id);
        if (where === 'tree') { go.current(id); }
    };
    const edit = (id) => (!manage ? null : id === ROOT ? say('No plugin, abre o formulário da estrutura.') : setModal({is: 'edit', id}));
    const order = (id, by) => {
        const n = doc.nodes[id];
        const i = doc.nodes[n.parent].kids.indexOf(id) + by;
        if (i >= 0 && i < doc.nodes[n.parent].kids.length) { commit(M.move(doc, [id], n.parent, i), `Agora na posição ${i + 1}`); }
    };
    const openMenu = (id, at) => {
        const n = doc.nodes[id];
        if (!picks.size) { setCur(id === ROOT ? null : id); }
        setKf(id);
        back.current = document.activeElement;
        const kids = n.parent ? doc.nodes[n.parent].kids : [];
        const i = kids.indexOf(id);
        const only = {text: top === id ? 'Ver a estrutura inteira' : 'Ver só este ramo', icon: 'focus', off: !n.kids.length, run: () => { setTopRaw(top === id ? ROOT : id); setOpen((o) => new Set([...o, id])); if (view === 'tree') { setViewRaw(wide ? 'both' : 'map'); } }};
        setMenu({at, label: `Ações de ${n.name}`, items: id === ROOT ? [{text: 'Editar estrutura…', icon: 'pen', run: () => edit(ROOT)}, {text: 'Adicionar domínio', icon: 'plus', run: () => setModal({is: 'edit', parent: ROOT})},
            null, {text: 'Duplicar', icon: 'copy', run: () => say('No plugin, duplica a estrutura.')}, {text: 'Exportar CSV', icon: 'download', run: () => say('No plugin, baixa o arquivo.')}]
            : manage ? [{text: 'Editar…', icon: 'pen', keys: ['Alt', 'Enter'], run: () => edit(id)}, {text: 'Adicionar filha', icon: 'plus', run: () => setModal({is: 'edit', parent: id})}, null,
                {text: 'Mover para…', icon: 'move', run: () => setModal({is: 'move', ids: [id], parent: n.parent, index: i})},
                {text: 'Mover para cima', icon: 'up', keys: ['Alt', '↑'], off: i < 1, run: () => order(id, -1)}, {text: 'Mover para baixo', icon: 'down', keys: ['Alt', '↓'], off: i === kids.length - 1, run: () => order(id, 1)}, null,
                {text: 'Definir regra…', icon: 'rule', run: () => later('Definir regra')}, {text: 'Vincular cursos e atividades…', icon: 'link', run: () => later('Vincular cursos e atividades')},
                {text: 'Relacionar no mapa', icon: 'ligar', run: () => { if (view === 'tree') { setViewRaw(wide ? 'both' : 'map'); } setLinkRaw('rel'); setFrom(id); setPane('map'); go.current(id); }}, only, null,
                {text: 'Excluir…', icon: 'trash', keys: ['Del'], danger: true, run: () => setModal({is: 'delete', ids: [id]})}] : [only]});
    };
    const later = (what) => say(`“${what}” abre o diálogo que o plugin já tem.`);
    const keys = (e, where) => {
        const {key} = e;
        const mod = e.metaKey || e.ctrlKey;
        if (e.target.closest?.('.tools,.cap,.linkbar,.only,.op,.sim')) { return; }
        const list = where === 'tree' ? treeRows : mapRows;
        const n = doc.nodes[kf] ?? doc.nodes[ROOT];
        const i = list.findIndex((r) => r.id === kf);
        const to = (id) => { if (id) { setKf(id); setPane(where); if (where === 'tree') { wantFocus.current = true; } else { go.current(id); } e.preventDefault(); } };
        const kids = n.parent ? doc.nodes[n.parent].kids : [];
        const at = kids.indexOf(kf);
        if (e.altKey && (key === 'ArrowUp' || key === 'ArrowDown') && manage && kf !== ROOT) { order(kf, key === 'ArrowUp' ? -1 : 1); e.preventDefault(); return; }
        if (e.altKey && key === 'Enter') { edit(kf); e.preventDefault(); return; }
        if (mod || e.altKey) { return; }
        if ((key === 'F10' && e.shiftKey) || key === 'ContextMenu') {
            const el = document.querySelector(where === 'tree' ? `[data-id="${kf}"]` : `.react-flow__node[data-id="${kf}"]`);
            const b = el?.getBoundingClientRect();
            if (b) { openMenu(kf, {x: b.left + 40, y: b.bottom + 4, top: b.top}); }
            e.preventDefault();
        } else if (key === 'Enter') { press(kf, null, where); e.preventDefault();
        } else if (key === ' ' && manage && !link && kf !== ROOT) { pick(kf); e.preventDefault();
        } else if (key === 'Delete' && manage && kf !== ROOT) { setModal({is: 'delete', ids: [kf]});
        } else if (key === 'Escape') { if (from) { setFrom(null); } else if (link) { setLinkRaw(null); } else if (picks.size) { setPicks(new Set()); } setEdge(null);
        } else if (key === 'Home') { to(list[0].id); } else if (key === 'End') { to(list[list.length - 1].id);
        } else if (key === 'ArrowDown') { to(where === 'tree' ? list[i + 1]?.id : kids[at + 1]);
        } else if (key === 'ArrowUp') { to(where === 'tree' ? list[i - 1]?.id : kids[at - 1]);
        } else if (key === 'ArrowRight') { if (n.kids.length && !open.has(kf) && kf !== ROOT) { toggle(kf); e.preventDefault(); } else { to(n.kids[0]); }
        } else if (key === 'ArrowLeft') { if (open.has(kf) && kf !== ROOT) { toggle(kf); e.preventDefault(); } else { to(n.parent); } }
    };
    useEffect(() => {
        const k = (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !e.shiftKey && !e.target.closest('input,textarea,dialog')) { undo(); e.preventDefault(); } };
        addEventListener('keydown', k);
        return () => removeEventListener('keydown', k);
    });

    /** What a lens writes on a competency, in the tree and on its card. */
    const line = (id) => {
        const n = doc.nodes[id];
        if (id === ROOT || lens === 'none' || (link && lens !== 'rules')) { return null; }
        if (lens === 'usage') {
            const c = n.use.cursos.length;
            const t = M.plural(c, 'curso', 'cursos');
            return {map: t, tree: t, cls: c === 0 ? 'u0' : c < 3 ? 'u1' : c < 10 ? 'u2' : 'u3'};
        }
        if (lens === 'relations') { const c = M.relatedOf(doc, id).length; return c ? {map: M.plural(c, 'relação', 'relações'), tree: c} : {map: n.idn, tree: ''}; }
        const s = M.ruleState(doc, id, done);
        const p = doc.nodes[n.parent]?.rule;
        const pts = p?.type === 'points' ? p.points[id] : null;
        const met = M.isDone(doc, id, done);
        const part = s ? (s.met ? `${s.text}: ${M.OUTCOME[n.rule.out][0]}` : s.text) : pts ? `${pts[0]} pontos${pts[1] ? ', obrigatória' : ''}` : p ? 'Conta para a regra' : n.idn;
        return {map: part, tree: s ? s.text : '', bar: s ? Math.min(1, s.have / s.need) : undefined, cls: met ? 'met' : s?.met ? 'hit' : p || s ? '' : 'quiet', sim: !!p && n.rule?.out !== 'complete', on: done.has(id)};
    };
    const setLens = (v) => { setLensRaw(v); setChecker(false); if (v !== 'none' && view === 'tree' && wide) { setViewRaw('both'); } if (v === 'rules') { setOpen((o) => new Set([...o, ...Object.values(doc.nodes).filter((n) => n.rule).flatMap((n) => [n.id, ...M.path(doc, n.id)])])); } };
    const setView = (v) => { setViewRaw(v); if (v === 'tree') { setLinkRaw(null); } };
    const all = (yes) => {
        if (!yes) { setOpen(new Set()); setKf(ROOT); return; }
        const ids = Object.keys(doc.nodes).filter((k) => doc.nodes[k].kids.length && M.inside(doc, top, k));
        if (ids.length > 60) { setOpen(new Set(doc.nodes[ROOT].kids)); say('Estrutura grande: abri só o primeiro nível.'); } else { setOpen(new Set(ids)); }
    };
    const latest = useRef(null);
    latest.current = {doc, rows: treeRows, open};
    const legend = lens === 'usage' ? <div className="cap legend"><b>Uso em cursos</b>{[['u0', 'nenhum'], ['u1', '1 a 2'], ['u2', '3 a 9'], ['u3', '10 ou mais']].map(([c, t]) => <span key={c}><i className={c} />{t}</span>)}</div>
        : lens === 'rules' ? <div className="cap legend"><b>Simulação</b><span>Marque as filhas e veja a regra somar. Nada é gravado.</span><Btn onClick={() => setDone(new Set())}>Limpar</Btn></div> : null;
    const app = {doc, rows: mapRows, open, cur, picks, kf, pane, manage, lens, link, kind, top, edge, done: lens === 'rules' ? done : null, from, view, size, related, way, dim, folds, inline, checker, unused, legend, hold, go, see, wide, wantFocus, showId: view === 'tree' || tw > 440, set: `${set}${run}`,
        get: () => latest.current, focus: (id, where) => { setKf(id); setPane(where); }, press, pick, pickMany: (ids) => setPicks((p) => new Set([...p, ...ids])), toggle, edit, create: (id) => setModal({is: 'edit', parent: id}), menu: openMenu, move, connect, why, say, later,
        unrelate: (a, b) => { commit(M.unrelate(doc, a, b), 'Relação desfeita'); setEdge(null); setTimeout(() => { if (document.activeElement === document.body) { document.querySelector('.map.rf')?.focus(); } }, 60); }, reveal, line, doneOf: (id) => M.isDone(doc, id, done), mark: (id) => setDone((d) => { const n = new Set(d); if (!n.delete(id)) { n.add(id); } return n; }),
        setEdge, setFrom, setLink: (v) => { setLinkRaw(v); setFrom(null); setPicks(new Set()); setEdge(null); if (v && (kind === 'board' || (v === 'parent' && kind === 'net'))) { setKind('columns'); } }, setKind: (k) => { setKind(k); if (link === 'parent' && k !== 'columns' && k !== 'down') { setLinkRaw(null); } }, setTop: setTopRaw, openAll: all, setPanel, setChecker, setLens,
        openFor: (pairs) => { setOpen((o) => new Set([...o, ...pairs.flat().flatMap((x) => M.path(doc, x))])); setEdge(null); }, setInline, usage: (id, k) => setModal({is: 'usage', id, kind: k}), close: () => setModal(null), keys,
        fold: (t) => setFolds((f) => { const n = new Set(f); if (!n.delete(t)) { n.add(t); } return n; }),
        dropped: (id, handle, at) => { if (link === 'rel') { setModal({is: 'pick', from: id}); } else if (handle === 'out') { setModal({is: 'edit', parent: id}); } },
        save: (id, parent, v) => { setModal(null); if (id) { commit(M.change(doc, [id], v), 'Competência salva'); } else { const [next, made] = M.add(doc, parent, null, v); commit(next, `${v.name} adicionada`); setOpen((o) => new Set([...o, parent, ...M.path(doc, parent)])); setCur(made); setKf(made); go.current(made); } },
        moveNow, removeNow: (ids) => { setModal(null); commit(M.remove(doc, ids), `${M.plural(ids.length, 'competência excluída', 'competências excluídas')}`); setPicks(new Set()); setCur(null); setKf(ROOT); },
        lookNow: (ids, c) => { setModal(null); commit(M.change(doc, ids, {colour: c}), 'Aparência definida'); }};

    const hits = q.trim().length > 1 ? Object.values(doc.nodes).filter((n) => n.id !== ROOT && `${n.name} ${n.idn}`.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().includes(q.trim().normalize('NFD').replace(/\p{M}/gu, '').toLowerCase())) : null;
    const v = !wide && view === 'both' ? 'map' : view;
    const text = GUIDES.find(([k]) => k === guide);
    return (
        <div className={`hb proto ${dark ? 'dark' : ''}`}>
            <div className="guide"><b>Protótipo<small>nada é gravado</small></b>
                <nav aria-label="Roteiros">{GUIDES.map(([k, t]) => <a key={k} href={`#${k}`} className={k === guide ? 'on' : ''} aria-current={k === guide ? 'page' : undefined} onClick={(e) => { e.preventDefault(); begin(k); }}>{t}</a>)}</nav>
                <button type="button" aria-expanded={tips} onClick={() => setTips(!tips)}><Icon n="play" /><span className="wd">O que experimentar</span></button>
                <button type="button" aria-pressed={dark} onClick={() => setDark(!dark)}><Icon n="lens" /><span className="wd">{dark ? 'Modo claro' : 'Modo escuro'}</span></button>
                <button type="button" onClick={() => begin(guide)}><Icon n="redo" /><span className="wd">Recomeçar</span></button></div>
            {tips ? <section className="try" aria-label="O que experimentar"><ol>{text[3].map((t) => <li key={t}>{t}</li>)}</ol><IB n="x" label="Fechar" tip={false} onClick={() => setTips(false)} /></section> : null}
            <main className="ws">
                <div className="bar">
                    <button type="button" className="ctl fw" aria-haspopup="menu" onClick={(e) => setMenu({at: under(e), label: 'Estrutura', items: [{text: 'Competências digitais docentes', hint: 'HUBUX · 43', checked: set === 'small', run: () => begin('no')}, {text: 'S0LOAD: 2.008 competências', hint: 'S0LOAD', checked: set === 'large', run: () => begin('grande')}, null, {text: 'Nova estrutura…', icon: 'plus', run: () => say('No plugin, abre o formulário.')}, {text: 'Importar CSV…', icon: 'upload', run: () => say('No plugin, abre a importação.')}]})}>
                        <b>{doc.nodes[ROOT].name}</b><span className="m num">{size.toLocaleString('pt-BR')}</span><Icon n="down" s /></button>
                    <div className="find wrap"><Icon n="search" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar competência" aria-label="Buscar competência"
                        onKeyDown={(e) => { if (e.key === 'Escape') { setQ(''); } else if (e.key === 'Enter' && hits?.length) { reveal(hits[0].id); setQ(''); } }} />
                    {hits ? <div className="menu found"><p className="mh num">{M.plural(hits.length, 'resultado', 'resultados')}</p>{hits.slice(0, 8).map((n) => <button type="button" className="mi" key={n.id} onClick={() => { reveal(n.id); setQ(''); }}><span className="sw" style={{background: n.colour}} />{n.name}<span className="h">{n.idn}</span></button>)}</div> : null}</div>
                    <Seg label="Visão" value={v} onChange={setView} options={[['tree', 'Árvore', 'tree'], ['map', 'Mapa', 'map'], ...(wide ? [['both', 'Ambas', 'both']] : [])]} />
                    <div className="cap tools2">
                        <IB n="lens" label="Lente" tip={false} on={lens !== 'none'} aria-haspopup="menu" onClick={(e) => setMenu({at: under(e), label: 'Lente', items: LENSES.map(([k, t, i]) => ({text: t, icon: i, checked: k === lens, run: () => setLens(k)}))})}><span className="wd">{lens === 'none' ? 'Lente' : LENSES.find(([k]) => k === lens)[1]}</span><Icon n="down" s /></IB>
                        <IB n="check" label="Verificar" tip={false} on={checker} aria-pressed={checker} onClick={() => { setChecker(!checker); setPanel(true); setPicks(new Set()); }}><span className="wd">Verificar</span></IB>
                        <span className="vsep" />
                        <IB n={manage ? 'pen' : 'eye'} label={manage ? 'Ver como leitor' : 'Voltar a gerir'} className="tb" onClick={() => { setManage(!manage); setPicks(new Set()); setLinkRaw(null); }} />
                        <IB n="help" label="Atalhos de teclado" className="tb tl" onClick={() => setModal({is: 'keys'})} />
                    </div>
                </div>
                <div className="panes">
                    {v !== 'map' ? <Tree app={{...app, rows: treeRows}} width={v === 'both' ? tw : 0} /> : null}
                    {v === 'both' ? <Splitter label="Largura da árvore" side="start" value={tw} min={260} max={560} onChange={setTw} /> : null}
                    {v !== 'tree' ? <FlowMap key={run} app={app} /> : null}
                    {wide && panel ? <Splitter label="Largura do painel" side="end" value={pw} min={280} max={640} onChange={setPw} onToggle={() => setPanel(false)} /> : null}
                    {wide && panel ? <Panel app={app} width={pw} /> : null}
                    {wide && !panel ? <div className="rail"><IB n="show" label="Mostrar o painel" className="tl" onClick={() => setPanel(true)} /></div> : null}
                    {!wide && !panel && (cur || picks.size) ? <button type="button" className="peek" onClick={() => setPanel(true)}><span><small>{picks.size ? 'Marcadas' : doc.nodes[cur].idn}</small><b>{picks.size ? picks.size : doc.nodes[cur].name}</b></span><Icon n="up" /></button> : null}
                    {!wide && panel ? <div className="over"><Panel app={app} sheet /></div> : null}
                    {picks.size ? (
                        <div className="dock" style={{right: wide ? (panel ? pw + 13 : 57) : 12}} role="region" aria-label="Ações em lote"><strong className="num" aria-live="polite">{M.plural(picks.size, 'marcada', 'marcadas')}</strong>
                            <Btn n="pal" kind="p" onClick={() => setModal({is: 'look', ids: [...picks]})}>Definir aparência…</Btn><Btn n="move" onClick={() => setModal({is: 'move', ids: [...picks].filter((x) => ![...picks].some((p) => p !== x && M.inside(doc, p, x))), parent: ROOT, index: 1e6})}>Mover para…</Btn>
                            <Btn onClick={() => setPicks(new Set())}>Limpar seleção</Btn><Btn n="trash" kind="d" onClick={() => setModal({is: 'delete', ids: [...picks]})}>Excluir…</Btn></div>
                    ) : null}
                </div>
            </main>
            {menu ? <Menu {...menu} onClose={(focus) => { setMenu(null); if (focus) { back.current?.focus?.({preventScroll: true}); back.current = null; } }} /> : null}
            {modal?.is === 'edit' ? <EditDialog app={app} {...modal} /> : modal?.is === 'move' ? <MoveDialog app={app} {...modal} /> : modal?.is === 'delete' ? <DeleteDialog app={app} {...modal} />
                : modal?.is === 'usage' ? <UsageDialog app={app} {...modal} /> : modal?.is === 'look' ? <LookDialog app={app} {...modal} /> : modal?.is === 'pick' ? <PickDialog app={app} {...modal} /> : modal?.is === 'keys' ? <KeysDialog app={app} /> : null}
            <div className="toasts" role="status">{toast ? <div className="toast"><span>{toast.text}</span>{toast.undo ? <button type="button" onClick={undo}>Desfazer</button> : null}</div> : null}</div>
        </div>
    );
};
createRoot(document.getElementById('app')).render(<App />);
