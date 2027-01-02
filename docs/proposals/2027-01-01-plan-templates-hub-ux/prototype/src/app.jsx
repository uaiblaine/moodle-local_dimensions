import {React, createRoot, useEffect, useMemo, useRef, useState} from './vendor.js';
import {COMPS, CONTEXTS, active, done, fold, isPast, num, plural, resetLinks, templates} from './data.js';
import {ratio} from './contrast.js';
import {Btn, IB, Icon, Menu, Splitter, under} from './ui.jsx';
import {List, listed} from './list.jsx';
import {Work} from './work.jsx';
import {Panel} from './panel.jsx';
import {Leaving, Windows} from './windows.jsx';

/** The guided starts: each opens the prototype in a state, and says what to try in it. */
const GUIDES = [
    ['achar', 'Encontrar', {cur: 't1'}, ['A lista mostra todo o site. Digite “avalia” na busca: vêm modelos e competências.', 'Escolha a competência “Estratégias de avaliação”: a lista fica só com os modelos que a usam.', 'Troque o contexto para “Gestão”, na barra, ou ordene por prazo nas opções da lista.']],
    ['competencias', 'Competências', {cur: 't1', sel: 'a3'}, ['Passe o mouse numa competência e use “Tirar do modelo”. O aviso diz o efeito e traz o Desfazer, que a devolve ao mesmo lugar.', 'Arraste uma linha, ou use Alt com ↑ e ↓, para mudar a ordem.', 'Clique em “Sem curso”, ou use o botão direito e “Vincular cursos e atividades…”.']],
    ['prazo', 'Editar e prazo', {cur: 't7', dialog: {kind: 'edit', t: 't7'}}, ['Mude o prazo: a linha sobre os botões diz quantos planos mudam e que eles se concluem nesse dia.', 'Nas cores, aplique uma sugestão até o contraste passar.', 'Feche sem salvar: ele pergunta antes.']],
    ['pessoas', 'Pessoas', {cur: 't1', tab: 'people'}, ['Coortes em cima, pessoas embaixo. Clique em “Mentoria” para ver os papéis sobre a coorte.', 'No ⋮ de uma pessoa, escolha Excluir: a pergunta avisa que o plano pode voltar pela coorte.', 'Abra “Primeiros 90 dias”: o prazo venceu, e a tela diz por que não dá para atribuir. “Bem-estar da equipe” tem 2.140 pessoas e seis coortes.']],
    ['inscricoes', 'Inscrições', {cur: 't1', tab: 'enrol'}, ['Cada curso aparece uma vez, com os dois métodos lado a lado. Ligue e desligue na linha.', 'Marque três cursos e use “Inscrever…”. O andamento aparece na própria linha.']],
    ['verificar', 'Verificar', {cur: 't11', checker: true, kind: 'due'}, ['Abra “Competência sem curso” e clique em “Vincular”: a janela abre ali mesmo, e o achado some quando há um curso.', 'Clique no nome de um achado: ele leva ao lugar. Os outros tipos também têm o seu atalho.', 'F8 vai ao próximo.']],
    ['varios', 'Vários', {cur: 't3', picks: ['t3', 't4', 't1']}, ['Três modelos estão marcados. “Comparar” mostra o que têm em comum; “Mudar prazo…” soma os planos afetados.']],
    ['importar', 'Importar', {cur: 't4', dialog: {kind: 'import', step: 'see'}}, ['Decida o prazo que já passou: o modelo entra na conta.', 'Abra e feche os grupos; desmarque uma linha.']],
    ['excluir', 'Excluir', {cur: 't1', dialog: {kind: 'delete', t: 't1'}}, ['Com planos concluídos, o Moodle não permite manter os planos. A pergunta diz isso e oferece ocultar.', 'Compare com “Mentoria de pares” e com “Liderança escolar”, pelo menu de cada um.']],
    ['leitor', 'Só leitura', {cur: 't1', reader: true}, ['Quem só consulta vê a lista, as competências e o painel, sem ação nenhuma.']],
];
const useWide = () => { const [w, set] = useState(innerWidth); useEffect(() => { const f = () => set(innerWidth); addEventListener('resize', f); return () => removeEventListener('resize', f); }, []); return w; };

const App = ({guide, go}) => {
    const par = new URLSearchParams(location.search);
    const s0 = {...GUIDES.find(([k]) => k === guide)[2], ...JSON.parse(par.get('s') ?? '{}')};
    const w = useWide();
    const narrow = w < 760;
    const [ts, setTs] = useState(() => (s0.stage ? [] : templates()));
    const [rev, setRev] = useState(() => { resetLinks(); return 0; });
    const [cur, setCur] = useState(s0.cur);
    const [stop, setStop] = useState(s0.cur);
    const [tab, setTab] = useState(s0.tab ?? 'comps');
    const [sel, setSel] = useState(s0.sel ?? null);
    const [opened, setOpened] = useState(s0.opened ?? null);
    const [inline, setInline] = useState(null);
    const [q, setQ] = useState(s0.q ?? '');
    const [has, setHas] = useState(s0.has ?? []);
    const [ctx, setCtx] = useState(s0.ctx ?? 'all');
    const [sort, setSort] = useState('name');
    const [showHidden, setShowHidden] = useState(s0.hidden ?? false);
    const [group, setGroup] = useState(s0.group ?? 'plan');
    const [status, setStatus] = useState('all');
    const [picks, setPicks] = useState(() => new Set(s0.picks));
    const [cpicks, setCpicks] = useState(() => new Set(s0.cpicks));
    const [checker, setCheckerRaw] = useState(!!s0.checker);
    const [kind, setKind] = useState(s0.kind ?? 'course');
    const [panel, setPanel] = useState(s0.panel ?? w >= 1180);
    const [sheet, setSheet] = useState(!!s0.sheet);
    const [level, setLevel] = useState(s0.level ?? 'list');
    const [lw, setLw] = useState(w < 1180 ? 316 : 348);
    const [pw, setPw] = useState(348);
    const [folds, setFolds] = useState(() => new Set(s0.folds));
    const [dialog, setDialog] = useState(s0.dialog ?? null);
    const [leaving, setLeaving] = useState(false);
    const [menu, setMenu] = useState(null);
    const [toast, setToast] = useState(s0.toast ?? null);
    const [over, setOver] = useState(null);
    const [focus, setFocus] = useState(null);
    const [several, setSeveral] = useState(!!s0.several);
    const [coh, setCoh] = useState(null);
    const [cq, setCq] = useState('');
    const [full, setFull] = useState(false);
    const [dark, setDark] = useState(par.has('dark'));
    const [results, setResults] = useState(!!s0.q);
    const last = useRef(null);
    const timer = useRef(0);
    const manage = !s0.reader;
    const board = par.has('board');

    const get = (id) => ts.find((t) => t.id === id);
    const t = get(cur);
    const say = (text, undo) => { clearTimeout(timer.current); last.current = undo ?? null; setToast({text, undo: !!undo}); timer.current = setTimeout(() => setToast(null), 20000); };
    const patch = (id, f) => setTs((all) => all.map((x) => (x.id === id ? {...x, ...f(x)} : x)));
    const withUndo = (text, next) => { const before = ts; next(); say(text, () => setTs(before)); };
    const undo = () => { last.current?.(); last.current = null; setToast({text: 'Desfeito.'}); clearTimeout(timer.current); timer.current = setTimeout(() => setToast(null), 4000); };
    const close = () => setDialog(null);
    // A competency with no course is one finding, however many templates use it.
    const findings = useMemo(() => {
        const l = ts.filter((x) => ctx === 'all' || x.ctx === ctx);
        const bare = [...new Set(l.filter((x) => x.visible).flatMap((x) => x.comps.filter((c) => !COMPS[c].courses.length)))];
        return [...l.filter((x) => x.visible && isPast(x.due) && x.cohorts.length).map((x) => ({k: 'due', t: x.id})), ...l.filter((x) => !x.comps.length).map((x) => ({k: 'empty', t: x.id})), ...l.filter((x) => !x.visible && x.cohorts.length).map((x) => ({k: 'hidden', t: x.id})),
            ...bare.map((c) => { const all = l.filter((x) => x.visible && x.comps.includes(c)).map((x) => x.id); return {k: 'course', c, t: all.includes(cur) ? cur : all[0], all}; }), ...l.filter((x) => (ratio(x.look.bg, x.look.text) ?? 9) < 4.5).map((x) => ({k: 'colour', t: x.id})), ...l.filter((x) => !x.idn).map((x) => ({k: 'idn', t: x.id}))];
    }, [ts, ctx, cur, rev]);
    const act = (n, one, many) => (n ? ` ${n === 1 ? one : many.replace('#', n)}` : '');
    const app = {
        ts, get, cur, stop, tab, setTab: (k) => { setTab(k); setCpicks(new Set()); }, sel, setSel: (c) => { setSel(c); setInline(null); }, opened, setOpened, inline, setInline, q, has, setHas, ctx, setCtx, sort, showHidden, group, setGroup, status, setStatus, picks, cpicks, setCpicks,
        checker, kind, setKind, findings, panel, setPanel, setSheet, folds, dialog, menu, over, setOver, focus, setFocus, manage, usage: true, narrow, hover: s0.hover, say, close, leaving, setLeaving, setMenu,
        several, cohOf: (x) => (x.cohorts.some((c) => c.name === coh) ? coh : x.cohorts[0]?.name), setCoh: (c) => { setCoh(c); setCpicks(new Set()); },
        courses: (c) => (COMPS[c].courses.length > 5 ? setDialog({kind: 'courses', c}) : setOpened(opened === c ? null : c)),
        syncCohort: (id, c) => { patch(id, (x) => ({cohorts: x.cohorts.map((y) => (y.name === c ? {...y, sync: true} : y))})); setTimeout(() => setTs((l) => l.map((x) => (x.id === id ? {...x, cohorts: x.cohorts.map((y) => (y.name === c ? {...y, sync: false, missing: 0} : y))} : x))), 2500); },
        setChecker: (v) => { setCheckerRaw(v); if (v) { if (narrow) { setSheet(true); } else { setPanel(true); } } },
        fold: (k) => setFolds((f) => { const n = new Set(f); if (n.has(k)) { n.delete(k); } else { n.add(k); } return n; }),
        show: (d) => { setMenu(null); setDialog(d); },
        open: (id, k) => { setCur(id); setStop(id); setSel(null); setOpened(null); setInline(null); setCpicks(new Set()); if (k) { setTab(k); } setLevel('work'); },
        goRow: (id, back) => { setStop(id); setFocus({pane: 'list', id}); if (back) { setLevel('list'); } },
        goWork: () => setFocus({pane: 'work'}),
        people: (k) => { setStatus(k); setTab('people'); setSheet(false); setLevel('work'); },
        pick: (id) => setPicks((p) => { const n = new Set(p); if (n.has(id)) { n.delete(id); } else { n.add(id); } return n; }),
        cpick: (k) => setCpicks((p) => { const n = new Set(p); if (n.has(k)) { n.delete(k); } else { n.add(k); } return n; }),
        link: (c, x) => app.show({kind: 'links', c, t: x}),
        setLink: (c, k, on) => { const l = COMPS[c].courses; COMPS[c].courses = on ? [...l, k] : l.filter((y) => y !== k); setRev(rev + 1); },
        leave: (c) => say(`Abriria a aba Competências em “${COMPS[c]?.name ?? ''}”, com “Voltar a ${t.name}” na barra.`),
        leaveForm: (same) => (same ? close() : setLeaving(true)),
        goFinding: (f, stay) => { setCur(f.t); setStop(f.t); if (f.c) { setTab('comps'); setSel(f.c); setFocus({pane: 'comps', id: f.c}); } else { setSel(null); setFocus({pane: 'list', id: f.t}); } if (!get(f.t).visible) { setShowHidden(true); } if (narrow && !stay) { setSheet(false); setLevel(f.c ? 'work' : 'list'); } },
        save: (f) => { close(); if (f.id) { const was = get(f.id).due; const back = !isPast(was) || String(was) === String(f.due); if (back) { withUndo(`“${f.name}” salvo.`, () => patch(f.id, () => f)); } else { patch(f.id, () => f); say(`“${f.name}” salvo. O prazo anterior já venceu e não pode ser restaurado.`); } } else { const id = `n${Date.now()}`; withUndo(`“${f.name}” criado. Agora, adicione as competências.`, () => setTs([...ts, {...f, id}])); setCur(id); setStop(id); setTab('comps'); setSel(null); } },
        moveComp: (id, c, to) => { const x = get(id); const at = x.comps.indexOf(c); if (at < 0 || to < 0 || to >= x.comps.length || to === at) { return; } withUndo(`“${COMPS[c].name}” agora é a ${to + 1}ª.`, () => patch(id, () => { const l = x.comps.filter((y) => y !== c); l.splice(to, 0, c); return {comps: l}; })); setSel(c); },
        dropComp: (id, c) => { const x = get(id); const i = x.comps.indexOf(c); const next = x.comps[i + 1] ?? x.comps[i - 1] ?? null; withUndo(`“${COMPS[c].name}” saiu do modelo${act(active(x), 'e do plano ativo', `e de ${num(active(x))} planos ativos`)}.`, () => patch(id, () => ({comps: x.comps.filter((y) => y !== c)}))); setSel(next); setFocus({pane: 'comps', id: next}); },
        addComps: (id, l) => { const x = get(id); close(); withUndo(`${plural(l.length, 'competência adicionada', 'competências adicionadas')}.`, () => patch(id, () => ({comps: [...x.comps, ...l]}))); setSel(l[0]); },
        toggle: (id) => { const x = get(id); withUndo(x.visible ? `“${x.name}” oculto. Não cria planos novos.` : `“${x.name}” visível de novo.`, () => patch(id, () => ({visible: !x.visible}))); if (x.visible) { setShowHidden(true); } },
        copy: (id) => { const x = get(id); const n = `n${Date.now()}`; withUndo(`Cópia criada, sem pessoas e sem coortes.${isPast(x.due) ? ' O prazo vencido não foi copiado.' : ''}`, () => setTs([...ts, {...x, id: n, name: `${x.name} (cópia)`, idn: '', due: isPast(x.due) ? null : x.due, people: [], cohorts: [], enrol: {}}])); setCur(n); setStop(n); setSel(null); },
        remove: (id) => { const x = get(id); close(); setTs(ts.filter((y) => y.id !== id)); const n = listed({...app, ts: ts.filter((y) => y.id !== id)})[0]?.id ?? null; setCur(n); setStop(n); setFocus({pane: 'list', id: n}); setLevel('list'); say(`“${x.name}” excluído.`); },
        dropPlan: (id, p, text) => { close(); patch(id, (x) => ({people: x.people.filter((y) => y.id !== p)})); say(text); },
        dropCohort: (id, c) => { close(); patch(id, (x) => ({cohorts: x.cohorts.filter((y) => y.name !== c)})); say('Coorte desvinculada. Os planos continuam.'); },
        addCohort: (id) => { close(); patch(id, (x) => ({cohorts: [...x.cohorts, {name: 'Equipe da biblioteca', members: 12, missing: 9, roles: [], sync: true}]})); say('Coorte vinculada. Os planos que faltam estão sendo criados.'); setTimeout(() => setTs((l) => l.map((x) => (x.id === id ? {...x, cohorts: x.cohorts.map((y) => ({...y, sync: y.name === 'Equipe da biblioteca' ? false : y.sync, missing: y.name === 'Equipe da biblioteca' ? 0 : y.missing}))} : x))), 3000); },
        addRole: (id, c) => patch(id, (x) => ({cohorts: x.cohorts.map((y) => (y.name === c ? {...y, roles: [...y.roles, [`Valéria Pires ${y.roles.length > 2 ? y.roles.length : ''}`.trim(), 'Mentoria', 1]]} : y))})),
        dropRole: (id, c, n) => patch(id, (x) => ({cohorts: x.cohorts.map((y) => (y.name === c ? {...y, roles: y.roles.filter((r) => r[0] !== n)} : y))})),
        setEnrol: (id, l, k, v, on = app.cohOf(get(id))) => patch(id, (x) => ({enrol: {...x.enrol, [on]: {...x.enrol[on], ...Object.fromEntries(l.map((c) => [c, {...x.enrol[on]?.[c], [k]: v}]))}}})),
        enrolNow: (id, k) => { const l = [...cpicks]; close(); app.setEnrol(id, l, k, 'run'); setCpicks(new Set()); say(`Inscrição pedida em ${plural(l.length, 'curso', 'cursos')}. O andamento aparece em cada linha.`); const on = app.cohOf(get(id)); l.forEach((c, i) => setTimeout(() => app.setEnrol(id, [c], k, 'on', on), 1800 + i * 900)); },
        unenrol: (id, k) => { const on = app.cohOf(get(id)); const l = [...cpicks].filter((c) => get(id).enrol[on]?.[c]?.[k]); close(); app.setEnrol(id, l, k, undefined, on); setCpicks(new Set()); say(`Inscrição retirada de ${plural(l.length, 'curso', 'cursos')}.`); },
        bulkDue: (d) => { close(); const next = () => setTs(ts.map((x) => (picks.has(x.id) ? {...x, due: d} : x))); const text = `Prazo mudado em ${plural(picks.size, 'modelo', 'modelos')}.`; if ([...picks].some((id) => isPast(get(id).due))) { next(); say(text); } else { withUndo(text, next); } },
    };
    useEffect(() => {
        const key = (e) => {
            const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && e.target.type !== 'checkbox';
            if (document.querySelector('dialog[open]')) { return; }
            if (e.key === 'F8') { e.preventDefault(); app.setChecker(true); const i = findings.findIndex((f) => f.t === cur && (!f.c || f.c === sel)); const f = findings[(i + 1) % findings.length]; if (f) { setKind(f.k); app.goFinding(f); } }
            else if (!typing && (e.ctrlKey || e.metaKey) && e.key === 'z' && last.current) { e.preventDefault(); undo(); }
            else if (!typing && e.key === '?') { app.show({kind: 'keys'}); }
            else if (e.key === 'Escape') { if (sheet) { setSheet(false); } else if (picks.size) { setPicks(new Set()); } else if (full) { setFull(false); } }
        };
        addEventListener('keydown', key);
        return () => removeEventListener('keydown', key);
    });
    const tplMenu = (x) => (!manage ? [{icon: 'download', text: 'Exportar em CSV', run: () => say('O arquivo seria baixado.')}] : [
        {icon: 'pen', text: 'Editar…', keys: ['Alt', 'Enter'], run: () => app.show({kind: 'edit', t: x.id})}, {icon: 'plus', text: 'Adicionar competências…', run: () => { app.open(x.id, 'comps'); app.show({kind: 'add', t: x.id}); }}, {icon: 'people', text: 'Pessoas e coortes', run: () => app.open(x.id, 'people')}, {icon: 'link', text: 'Cursos e inscrições', run: () => app.open(x.id, 'enrol')}, null,
        {icon: x.visible ? 'eyeoff' : 'eye', text: x.visible ? 'Ocultar' : 'Mostrar', run: () => app.toggle(x.id)}, {icon: 'copy', text: 'Duplicar', run: () => app.copy(x.id)}, {icon: 'download', text: 'Exportar em CSV', run: () => say('O arquivo seria baixado.')}, null, {icon: 'trash', text: 'Excluir…', danger: true, keys: ['Delete'], run: () => app.show({kind: 'delete', t: x.id})}]);
    const compMenu = (x, c) => { const i = x.comps.indexOf(c); const plan = group === 'plan'; return [
        {icon: 'up', text: 'Subir', off: !i || !plan, keys: ['Alt', '↑'], run: () => app.moveComp(x.id, c, i - 1)}, {icon: 'down', text: 'Descer', off: i === x.comps.length - 1 || !plan, keys: ['Alt', '↓'], run: () => app.moveComp(x.id, c, i + 1)}, {icon: 'updown', text: 'Mudar de posição…', run: () => app.show({kind: 'move', t: x.id, c})}, null,
        {icon: 'link', text: 'Vincular cursos e atividades…', run: () => app.link(c, x.id)}, {icon: 'pen', text: 'Editar a competência…', run: () => app.show({kind: 'comp', t: x.id, c})}, {icon: 'ext', text: 'Abrir na aba Competências', run: () => app.leave(c)}, {icon: 'filter', text: 'Filtrar os modelos que a usam', run: () => { setHas([c]); setLevel('list'); }}, null, {icon: 'x', text: 'Tirar do modelo', keys: ['Delete'], run: () => app.dropComp(x.id, c)}]; };
    const items = menu && !menu.ctx ? (menu.list ? ['Ordenar', {text: 'Por nome', checked: sort === 'name', run: () => setSort('name')}, {text: 'Por prazo', checked: sort === 'due', run: () => setSort('due')}, null, ...(manage ? [{icon: showHidden ? 'eyeoff' : 'eye', text: showHidden ? 'Não mostrar ocultos' : 'Mostrar ocultos', run: () => setShowHidden(!showHidden)}, {icon: 'check', text: several ? 'Parar de marcar' : 'Marcar vários', run: () => { setSeveral(!several); setPicks(new Set()); }}] : []),
        ...(manage ? [null, {icon: 'upload', text: 'Importar modelos…', run: () => app.show({kind: 'import'})}, {icon: 'download', text: 'Exportar os listados', run: () => say('O arquivo seria baixado.')}] : [null, {icon: 'download', text: 'Exportar os listados', run: () => say('O arquivo seria baixado.')}])]
        : menu.bar ? [...(manage ? [{icon: 'check', text: `Verificar (${findings.length})`, run: () => app.setChecker(true)}] : []), {icon: 'redo', text: 'Atualizar', run: () => say('Lido de novo.')}, {icon: 'help', text: 'Atalhos de teclado', run: () => app.show({kind: 'keys'})}]
                : menu.coh ? [{icon: 'sync', text: 'Sincronizar agora', run: () => say('Sincronização pedida.')}, {icon: 'role', text: 'Papéis sobre a coorte…', run: () => app.show({kind: 'roles', t: menu.t, coh: menu.coh})}, {icon: 'ext', text: 'Abrir a coorte no Moodle', run: () => say('Abriria em outra aba.')}, null, {icon: 'unlink', text: 'Desvincular do modelo…', run: () => app.show({kind: 'uncohort', t: menu.t, coh: menu.coh})}]
                    : menu.p ? [{icon: 'ext', text: 'Abrir o plano', run: () => say('Abriria em outra aba.')}, ...(get(menu.t).people.find((x) => x.id === menu.p).done ? [] : [{icon: 'unlink', text: 'Desvincular do modelo…', run: () => app.show({kind: 'unlink', t: menu.t, p: menu.p})}]), {icon: 'trash', text: 'Excluir o plano…', danger: true, run: () => app.show({kind: 'dropplan', t: menu.t, p: menu.p})}]
                    : menu.c ? compMenu(get(menu.t), menu.c) : tplMenu(get(menu.t))) : null;
    const fq = fold(q);
    const near = ts.filter((x) => !s0.locked || x.ctx === ctx);
    const dim = fq && manage && !showHidden ? near.filter((x) => !x.visible && fold(`${x.name} ${x.idn}`).includes(fq)).length : 0;
    const hitT = fq ? near.filter((x) => (x.visible || (showHidden && manage)) && fold(`${x.name} ${x.idn}`).includes(fq)) : [];
    const hitC = fq ? Object.values(COMPS).filter((c) => fold(`${c.name} ${c.idn}`).includes(fq) && near.some((x) => x.comps.includes(c.id))) : [];
    const ctxName = CONTEXTS.find(([k]) => k === ctx)[1];
    const bar = (
        <div className="bar pbar">
            {s0.locked ? <span className="ctl fixed"><Icon n="folder" />Ingresso</span> : <button type="button" className="ctl" aria-label={`Contexto: ${ctxName}`} aria-haspopup="menu" onClick={(e) => setMenu({at: under(e), ctx: true})}><Icon n={ctx === 'all' ? 'root' : ctx === 'Sistema' ? 'globe' : 'folder'} />{narrow && ctx === 'all' ? null : <span className="cn">{ctxName}</span>}<Icon n="down" s /></button>}
            <div className="wrap"><label className="find"><Icon n="search" /><input value={q} placeholder={narrow ? 'Buscar' : 'Buscar modelo ou competência'} aria-label="Buscar modelo ou competência" onFocus={() => setResults(true)} onBlur={() => setTimeout(() => (board ? 0 : setResults(false)), 150)} onChange={(e) => { setQ(e.target.value); setResults(true); }} onKeyDown={(e) => { if (e.key === 'Escape') { setQ(''); e.stopPropagation(); } }} />{q ? <IB n="x" label="Limpar" tip={false} onClick={() => setQ('')} /> : null}</label>
                {results && fq ? <div className="menu found" role="listbox" aria-label="Resultados">{hitT.length ? <p className="mh">Modelos</p> : null}{hitT.slice(0, 8).map((x) => <button type="button" className="mi" key={x.id} onMouseDown={() => { app.open(x.id); setQ(''); }}><span className="sw" style={{background: x.look.bg}} />{x.name}<span className="h">{x.idn}</span></button>)}
                    {hitC.length ? <p className="mh">Competências: mostrar os modelos que as usam</p> : null}{hitC.slice(0, 5).map((c) => <button type="button" className="mi" key={c.id} onMouseDown={() => { setHas([...new Set([...has, c.id])]); setQ(''); setLevel('list'); }}><span className="sw" style={{background: c.colour}} />{c.name}<span className="h num">{plural(near.filter((x) => x.visible && x.comps.includes(c.id)).length, 'modelo', 'modelos')}</span></button>)}{hitT.length > 8 || hitC.length > 5 ? <p className="mh">Há mais: {hitT.length} modelos e {hitC.length} competências. Continue digitando.</p> : null}{hitT.length + hitC.length + dim ? null : <p className="none">Nada com “{q}”.</p>}{dim ? <button type="button" className="mi" onMouseDown={() => { setShowHidden(true); setResults(true); }}><Icon n="eyeoff" />{plural(dim, 'modelo oculto', 'modelos ocultos')} com “{q}”<span className="h">Mostrar</span></button> : null}</div> : null}</div>
            {narrow ? <IB n="dots" label="Mais" tip={false} aria-haspopup="menu" onClick={(e) => setMenu({at: under(e), bar: true})} /> : <div className="cap">{manage && !s0.stage ? <><button type="button" className={`ib ${checker ? 'on' : ''}`} aria-pressed={checker} onClick={() => app.setChecker(!checker)}><Icon n="check" />Verificar<span className="cnt num">{findings.length}</span></button><span className="vsep" /></> : null}<IB n="redo" label="Atualizar" className="tb" onClick={() => say('Lido de novo.')} /><IB n="help" label="Atalhos de teclado" className="tb" onClick={() => app.show({kind: 'keys'})} /><IB n={full ? 'exit' : 'full'} label={full ? 'Sair da tela cheia' : 'Expandir a área de trabalho'} className="tb tl" onClick={() => setFull(!full)} /></div>}
        </div>
    );
    const state = s0.stage;
    const skeleton = <><div className="tlist" style={narrow ? undefined : {width: lw}} aria-busy="true"><div className="thead"><span className="sk" style={{width: 90, height: 14}} /></div>{[180, 140, 210, 160, 190, 150, 170].map((x, i) => <div className="tpl" key={i}><span className="sk" style={{width: 4, height: 30}} /><span className="tx"><span className="sk" style={{width: x, height: 13}} /><span className="sk" style={{width: x * 0.6, height: 11, marginTop: 7}} /></span></div>)}</div>{narrow ? null : <><div className="split" /><div className="work"><header className="whead"><span className="sk" style={{width: 260, height: 20}} /></header><div className="utabs">{[104, 76, 150].map((x) => <span className="sk" key={x} style={{width: x, height: 14, margin: '14px 12px'}} />)}</div>{[300, 250, 330, 280, 240].map((x, i) => <div className="comp" key={i}><span className="sk" style={{width: 24, height: 14}} /><span className="sk" style={{width: x, height: 13}} /></div>)}</div><div className="split" /><div className="panel" style={{width: pw, padding: 20}}><span className="sk" style={{width: 190, height: 14}} /><span className="sk" style={{height: 60, margin: '18px 0'}} /><span className="sk" style={{width: 220, height: 14}} /></div></>}</>;
    const list = <List app={app} width={narrow ? 0 : lw} />;
    const dock = picks.size ? <div className="dock wide"><strong className="num">{plural(picks.size, 'modelo marcado', 'modelos marcados')}</strong><Btn kind="p" n="cal" onClick={() => app.show({kind: 'due'})}>Mudar prazo…</Btn><Btn n="compare" disabled={picks.size < 2 || picks.size > 4} onClick={() => app.show({kind: 'compare'})}>Comparar</Btn><Btn n="eyeoff" onClick={() => { withUndo(`${plural(picks.size, 'modelo oculto', 'modelos ocultos')}.`, () => setTs(ts.map((x) => (picks.has(x.id) ? {...x, visible: false} : x)))); setShowHidden(true); }}>Ocultar</Btn><Btn n="download" onClick={() => say('O arquivo seria baixado.')}>Exportar</Btn><Btn onClick={() => setPicks(new Set())}>Limpar</Btn></div> : null;
    const note = (b) => <div className="empty big">{b}</div>;
    const panes = state === 'loading' ? skeleton : state === 'error' ? note(<><Icon n="warn" /><b>Não foi possível ler os modelos</b><p>A conexão caiu ou o site demorou a responder. Nada se perdeu.</p><Btn n="redo" kind="p">Tentar de novo</Btn><button type="button" className="lk">Abrir a página de modelos do Moodle</button></>)
        : state === 'empty' ? note(<><Icon n="book" /><b>Nenhum modelo de plano ainda</b><p>Um modelo reúne competências e vira um plano para cada pessoa que o receber.</p><span className="two"><Btn n="plus" kind="p" onClick={() => app.show({kind: 'edit', t: null})}>Novo modelo</Btn><Btn n="upload" onClick={() => app.show({kind: 'import'})}>Importar de CSV</Btn></span></>)
            : narrow ? <>{level === 'work' && t ? <Work app={app} t={t} back={() => { setLevel('list'); setFocus({pane: 'list', id: cur}); }} /> : list}{level === 'work' && t && !sheet ? <div className="peek"><button type="button" className="pk" onClick={() => setSheet(true)}><span className="tx"><b>{sel && tab === 'comps' ? COMPS[sel].name : 'Sobre este modelo'}</b><small>{sel && tab === 'comps' ? COMPS[sel].idn : `${plural(active(t), 'plano ativo', 'planos ativos')} · ${t.due ? (isPast(t.due) ? 'prazo vencido' : 'com prazo') : 'sem prazo'}`}</small></span><Icon n="up" /></button>{manage && sel && tab === 'comps' ? <><IB n="x" label="Tirar do modelo" tip={false} onClick={() => app.dropComp(cur, sel)} /><IB n="dots" label="Ações da competência" tip={false} aria-haspopup="menu" onClick={(e) => setMenu({at: under(e), t: cur, c: sel})} /></> : null}</div> : null}
                {level === 'list' ? dock : null}{sheet ? <><div className="veil" onClick={() => setSheet(false)} /><div className="sheet psheet"><Panel app={app} sheet /></div></> : null}</>
                : <>{list}<Splitter label="Largura da lista" side="start" value={lw} min={260} max={560} onChange={setLw} />{t ? <Work app={app} t={t} /> : <section className="work"><div className="empty"><b>Escolha um modelo</b></div></section>}{panel ? <><Splitter label="Largura do painel" side="end" value={pw} min={300} max={560} onChange={setPw} onToggle={() => setPanel(false)} /><Panel app={app} width={pw} /></> : null}{dock}</>;
    const g = GUIDES.find(([k]) => k === guide);
    return (
        <div className={`hb proto plans ${dark ? 'dark' : ''} ${narrow ? 'nar' : ''} ${board ? 'bd0' : ''}`}>
            {board ? null : <div className="guide"><b>Protótipo<small>dados fictícios</small></b><nav aria-label="Inícios guiados">{GUIDES.map(([k, l]) => <a key={k} href={`#${k}`} className={k === guide ? 'on' : ''} onClick={(e) => { e.preventDefault(); go(k); }}>{l}</a>)}</nav><button type="button" onClick={() => setDark(!dark)}>{dark ? 'Claro' : 'Escuro'}</button></div>}
            {board || narrow ? null : <div className="tips"><ol>{g[3].map((x) => <li key={x}>{x}</li>)}</ol></div>}
            {full ? null : <><nav className="nav" aria-label="Site"><b>Campus</b>{narrow ? null : <><span>Painel</span><span>{manage ? 'Administração do site' : 'Meus cursos'}</span></>}<span className="grow" /><span className="av">{manage ? 'AU' : 'RM'}</span></nav>
                <header className="head"><h1>Central de competências</h1><nav className="tabs" aria-label="Seções"><a href="#c" onClick={(e) => e.preventDefault()}>Competências</a><a className="on" href="#p" aria-current="page" onClick={(e) => e.preventDefault()}>Planos de aprendizagem</a></nav></header></>}
            <main className="ws">{narrow && level === 'work' ? null : bar}<div className="panes">{panes}{toast ? <div className="toast ptoast" role="status"><span>{toast.text}</span>{toast.undo ? <button type="button" onClick={undo}>Desfazer</button> : null}<button type="button" className="tx0" aria-label="Fechar o aviso" onClick={() => setToast(null)}><Icon n="x" s /></button></div> : null}</div></main>
            {menu?.ctx ? <><div className="ctxveil" onPointerDown={() => setMenu(null)} /><div className="menu ctxl" role="dialog" aria-label="Contexto" style={{position: 'fixed', left: menu.at.x, top: menu.at.y}} onKeyDown={(e) => { if (e.key === 'Escape') { setMenu(null); } }}><label className="find"><Icon n="search" /><input autoFocus value={cq} placeholder="Buscar categoria" aria-label="Buscar categoria" onChange={(e) => setCq(e.target.value)} /></label>
                {CONTEXTS.filter(([k, l]) => fold(k === 'all' ? l : k).includes(fold(cq))).map(([k, l]) => <button type="button" key={k} className="mi" aria-pressed={ctx === k} style={ctx === k ? {fontWeight: 600} : undefined} onClick={() => { setCtx(k); setCq(''); setMenu(null); }}><Icon n={k === 'all' ? 'root' : k === 'Sistema' ? 'globe' : 'folder'} />{k === 'all' ? l : k}<span className="h num">{ts.filter((x) => (k === 'all' || x.ctx === k) && x.visible).length}</span>{ctx === k ? <Icon n="tick" /> : null}</button>)}</div></> : null}
            {items ? <Menu at={menu.at} items={items} label="Ações" onClose={(back) => { const m = menu; setMenu(null); if (back && (m.c || m.t) && !m.coh && !m.p) { setFocus({pane: m.c ? 'comps' : 'list', id: m.c ?? m.t}); } }} /> : null}
            <Windows app={app} /><Leaving app={app} />
        </div>
    );
};
/** Another guided start draws everything anew; the page is never loaded again. */
const Root = () => {
    const [at, setAt] = useState(() => [GUIDES.find(([k]) => k === location.hash.slice(1))?.[0] ?? 'achar', 0]);
    return <App key={at[1]} guide={at[0]} go={(k) => { try { location.hash = k; } catch { /* A frame may refuse it. */ } setAt([k, at[1] + 1]); }} />;
};
createRoot(document.getElementById('app')).render(<Root />);
