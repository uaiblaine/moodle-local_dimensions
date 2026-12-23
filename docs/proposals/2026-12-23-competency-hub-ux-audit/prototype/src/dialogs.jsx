import {React, useMemo, useState} from './vendor.js';
import {ROOT} from './data.js';
import {LookFields, lookPatch, startLook} from './look.jsx';
import {inside, path, plural, rulesLost, subtree} from './model.js';
import {Btn, Dialog, Icon} from './ui.jsx';

/** Where a competency may live: every other one outside its own branch, with the depth to indent it by. */
const places = (doc, ids) => {
    const out = [[ROOT, 'Sem pai (primeiro nível)', 0]];
    const walk = (id, d) => doc.nodes[id].kids.forEach((k) => {
        if (!ids.some((m) => inside(doc, m, k))) {
            out.push([k, doc.nodes[k].name, d]);
            walk(k, d + 1);
        }
    });
    walk(ROOT, 1);
    return out;
};
const Section = ({title, children}) => {
    const [open, setOpen] = useState(true);
    return <section className="fsec"><h3><button type="button" aria-expanded={open} onClick={() => setOpen(!open)}><span className="fch"><Icon n={open ? 'down' : 'right'} s /></span>{title}</button></h3>{open ? children : null}</section>;
};
const Drop = ({app, label}) => (
    <div className="fr"><span className="l">{label}</span><button type="button" className="drop1" onClick={() => app.say('No plugin, é o envio de arquivos do Moodle.')}><Icon n="upload" />Arraste uma imagem ou escolha um arquivo<small>.gif .jpg .png .svg .webp</small></button></div>
);
const INHERIT = 'Usar configuração global (padrão)';
/** The plugin's whole form, in its own order: the data, how it behaves for the learner, how it looks. */
export const EditDialog = ({app, id, parent}) => {
    const {doc} = app;
    const n = id ? doc.nodes[id] : null;
    const [v, setV] = useState({parent: n ? n.parent : parent, name: n?.name ?? '', idn: n?.idn ?? '', desc: n?.desc ?? ''});
    const [look, setLook] = useState(() => startLook(n ? n.look : {...doc.nodes[parent].look, tag1: '', tag2: ''}));
    const set = (k) => (e) => setV({...v, [k]: e.target.value});
    const options = useMemo(() => places(doc, id ? [id] : []), []);
    const lost = n ? rulesLost(doc, [id], v.parent) : [];
    const save = (e) => {
        e.preventDefault();
        if (v.name.trim() && v.idn.trim()) {
            app.save(id, v.parent, {name: v.name.trim(), idn: v.idn.trim(), desc: v.desc}, lookPatch(look));
        }
    };
    const line = (label, control, must) => <label className="fr"><span className="l">{label}{must ? <i className="must" title="Obrigatório">*</i> : null}</span>{control}</label>;
    const behave = [['Inscrições', ['Exibir todos os cursos vinculados', 'Exibir apenas cursos inscritos', 'Exibir apenas cursos com inscrições ativas']],
        ['Ir direto ao curso quando houver uma só inscrição ativa', ['Sim', 'Não, sempre exibir a trilha']], ['Cartão bloqueado', ['Conteúdo bloqueado', 'Saiba mais']], ['Data de disponibilidade', ['Exibir', 'Ocultar']]];
    return (
        <Dialog size="big" title={n ? 'Editar competência' : 'Adicionar competência'} onClose={app.close}
            foot={<><Btn onClick={app.close}>Cancelar</Btn><Btn kind="p" onClick={save}>{n ? 'Salvar mudanças' : 'Adicionar'}</Btn></>}>
            <form className="b form" onSubmit={save}>
                {line('Pai', <select className="in" value={v.parent} onChange={set('parent')}>{options.map(([k, name, d]) => <option key={k} value={k}>{'\u2003'.repeat(d)}{name}</option>)}</select>)}
                {lost.length ? <div className="note"><Icon n="warn" /><span>{lost.length > 1 ? 'As regras de ' : 'A regra de '}<b>{lost.map((k) => doc.nodes[k].name).join(' e ')}</b>{lost.length > 1 ? ' serão apagadas' : ' será apagada'} ao salvar, porque a lista de filhas muda.</span></div> : null}
                {line('Nome', <input className="in" data-auto required maxLength={100} value={v.name} onChange={set('name')} />, true)}
                {line('Número de identificação', <input className="in mid" required maxLength={100} value={v.idn} onChange={set('idn')} />, true)}
                {line('Descrição', <textarea className="in" rows={3} value={v.desc} onChange={set('desc')} />)}
                <div className="fr"><label className="l" htmlFor="escale">Escala</label><span className="two"><select id="escale" className="in"><option>Herdar da estrutura (padrão)</option><option>Escala de quatro níveis</option></select><Btn n="scale" onClick={() => app.say('No plugin, abre a configuração da escala.')}>Configurar a escala…</Btn></span></div>
                <Section title="Comportamento"><p className="cap1">O que ficar em “{INHERIT}” segue o plano e depois o site.</p>
                    {behave.map(([label, opts]) => <React.Fragment key={label}>{line(label, <select className="in"><option>{INHERIT}</option>{opts.map((o) => <option key={o}>{o}</option>)}</select>)}</React.Fragment>)}</Section>
                <Section title="Aparência"><LookFields nodes={[{id: 'x', name: v.name, look: {}}]} choices={look} setChoices={setLook} /><Drop app={app} label="Imagem de fundo" /><Drop app={app} label="Imagem do cartão" /></Section>
                <button type="submit" hidden />
            </form>
        </Dialog>
    );
};

export const MoveDialog = ({app, ids, parent, index, asked}) => {
    const {doc} = app;
    const [to, setTo] = useState(parent);
    const [at, setAt] = useState(index);
    const options = useMemo(() => places(doc, ids), []);
    const rest = doc.nodes[to].kids.filter((k) => !ids.includes(k));
    const place = Math.min(at, rest.length);
    const lost = rulesLost(doc, ids, to);
    const title = ids.length > 1 ? `Mover ${ids.length} competências` : `Mover “${doc.nodes[ids[0]].name}”`;
    return (
        <Dialog title={title} onClose={app.close}
            foot={<><Btn onClick={app.close}>Cancelar</Btn><Btn kind="p" onClick={() => app.moveNow(ids, to, place)}>Mover</Btn></>}>
            <div className="b">
                {asked ? <p>Soltar aqui muda uma regra. Confira antes de mover.</p> : null}
                <label className="fld"><span className="l">Dentro de</span>
                    <select className="in" value={to} onChange={(e) => { setTo(e.target.value); setAt(1e6); }}>
                        {options.map(([id, name, d]) => <option key={id} value={id}>{'\u2003'.repeat(d)}{name}</option>)}</select></label>
                <label className="fld"><span className="l">Posição</span>
                    <select className="in" value={place} onChange={(e) => setAt(+e.target.value)}>
                        {[...rest, null].map((_, i) => <option key={i} value={i}>{i + 1}{i ? `: depois de ${doc.nodes[rest[i - 1]].name}` : ': no começo'}</option>)}</select></label>
                {lost.length ? <div className="note"><Icon n="warn" /><span>{lost.length > 1 ? 'As regras de ' : 'A regra de '}<b>{lost.map((id) => doc.nodes[id].name).join(' e ')}</b>
                    {lost.length > 1 ? ' serão apagadas' : ' será apagada'}, porque a lista de filhas muda.</span></div> : null}
            </div>
        </Dialog>
    );
};

export const DeleteDialog = ({app, ids}) => {
    const {doc} = app;
    const all = new Set(ids.flatMap((id) => subtree(doc, id)));
    const used = [...all].filter((id) => doc.nodes[id].use.cursos.length).length;
    return (
        <Dialog title={ids.length > 1 ? `Excluir ${ids.length} competências` : `Excluir “${doc.nodes[ids[0]].name}”`} onClose={app.close}
            foot={<><Btn onClick={app.close}>Cancelar</Btn><Btn n="trash" kind="danger" onClick={() => app.removeNow(ids)}>Excluir {plural(all.size, 'competência', 'competências')}</Btn></>}>
            <div className="b"><p>{all.size > ids.length ? `Vão junto ${plural(all.size - ids.length, 'filha', 'filhas')}. ` : ''}{used ? `${plural(used, 'delas é usada', 'delas são usadas')} em cursos.` : 'Nenhum curso as usa.'}</p></div>
        </Dialog>
    );
};
/** Asked where a connector is dropped on nothing: whom to relate to, among those the map does not show too. */
export const PickDialog = ({app, from}) => {
    const {doc} = app;
    const [q, setQ] = useState('');
    const fold = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
    const hits = Object.values(doc.nodes).filter((n) => n.id !== ROOT && !app.why(from, n.id) && fold(`${n.name} ${n.idn}`).includes(fold(q))).slice(0, 8);
    return (
        <Dialog title={`Relacionar “${doc.nodes[from].name}” com…`} onClose={app.close}>
            <div className="b"><label className="find"><Icon n="search" /><input data-auto value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nome ou identificador" aria-label="Buscar competência" /></label>
                <ul className="hits">{hits.map((n) => (
                    <li key={n.id}><button type="button" className="mi" onClick={() => { app.close(); app.connect(from, n.id); }}><span className="sw" style={{background: n.colour}} />{n.name}
                        <span className="h">{n.idn} · {path(doc, n.id).length ? doc.nodes[path(doc, n.id)[0]].name : 'Primeiro nível'}</span></button></li>
                ))}</ul></div>
        </Dialog>
    );
};
export const KeysDialog = ({app}) => (
    <Dialog title="Atalhos de teclado" onClose={app.close}>
        <ul className="list b">{[['Andar na árvore ou no mapa', ['↑', '↓', '←', '→']], ['Selecionar', ['Enter']], ['Editar', ['Alt', 'Enter']], ['Menu completo', ['Shift', 'F10']],
            ['Marcar para lote', ['Espaço']], ['Mudar a ordem', ['Alt', '↑ ↓']], ['Excluir', ['Del']], ['Desfazer', ['Ctrl', 'Z']], ['Marcar várias no mapa', ['Shift', 'arrastar']],
            ['No modo Relacionar: primeira, depois a segunda', ['Enter']]].map(([t, k]) => <li key={t}>{t}<span className="m">{k.map((x) => <kbd key={x}>{x}</kbd>)}</span></li>)}</ul>
    </Dialog>
);
