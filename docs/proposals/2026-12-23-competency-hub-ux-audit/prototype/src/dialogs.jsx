import {React, useMemo, useState} from './vendor.js';
import {COLOURS, ROOT} from './data.js';
import {inside, path, plural, rulesLost, subtree} from './model.js';
import {Btn, Dialog, Icon} from './ui.jsx';

export const EditDialog = ({app, id, parent}) => {
    const n = id ? app.doc.nodes[id] : null;
    const up = n ? n.parent : parent;
    const [v, setV] = useState({name: n?.name ?? '', idn: n?.idn ?? '', desc: n?.desc ?? ''});
    const set = (k) => (e) => setV({...v, [k]: e.target.value});
    const save = (e) => {
        e.preventDefault();
        if (v.name.trim()) {
            app.save(id, parent, {...v, name: v.name.trim(), idn: v.idn.trim() || 'sem código'});
        }
    };
    const level = up === ROOT ? 'domínio' : `filha de “${app.doc.nodes[up].name}”`;
    return (
        <Dialog title={n ? 'Editar competência' : `Adicionar ${level}`} onClose={app.close}
            foot={<><Btn onClick={app.close}>Cancelar</Btn><Btn kind="p" onClick={save}>Salvar</Btn></>}>
            <form className="b" onSubmit={save}>
                <label className="fld"><span className="l">Nome</span><input className="in" autoFocus required value={v.name} onChange={set('name')} /></label>
                <label className="fld"><span className="l">Identificador</span><input className="in" value={v.idn} onChange={set('idn')} /></label>
                <label className="fld"><span className="l">Descrição</span><textarea className="in" rows={3} value={v.desc} onChange={set('desc')} /></label>
                <button type="submit" hidden />
            </form>
        </Dialog>
    );
};

export const MoveDialog = ({app, ids, parent, index, asked}) => {
    const {doc} = app;
    const [to, setTo] = useState(parent);
    const [at, setAt] = useState(index);
    const options = useMemo(() => {
        const out = [[ROOT, 'Primeiro nível', 0]];
        const walk = (id, d) => doc.nodes[id].kids.forEach((k) => {
            if (!ids.some((m) => inside(doc, m, k))) {
                out.push([k, doc.nodes[k].name, d]);
                walk(k, d + 1);
            }
        });
        walk(ROOT, 1);
        return out;
    }, []);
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
export const LookDialog = ({app, ids}) => {
    const [c, setC] = useState(app.doc.nodes[ids[0]].colour);
    return (
        <Dialog title={`Aparência de ${plural(ids.length, 'competência', 'competências')}`} onClose={app.close}
            foot={<><Btn onClick={app.close}>Cancelar</Btn><Btn kind="p" onClick={() => app.lookNow(ids, c)}>Aplicar</Btn></>}>
            <div className="b"><div className="sws" role="radiogroup" aria-label="Cor">{COLOURS.map((x) => (
                <button type="button" key={x} role="radio" aria-checked={x === c} aria-label={x} style={{background: x}} onClick={() => setC(x)}>{x === c ? <Icon n="tick" /> : null}</button>
            ))}</div></div>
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
            <div className="b"><label className="find"><Icon n="search" /><input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nome ou identificador" aria-label="Buscar competência" /></label>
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
            ['No modo Ligar: primeira, depois a segunda', ['Enter']]].map(([t, k]) => <li key={t}>{t}<span className="m">{k.map((x) => <kbd key={x}>{x}</kbd>)}</span></li>)}</ul>
    </Dialog>
);
