import {React, useEffect, useLayoutEffect, useRef, useState} from './vendor.js';
import {TAXONOMIES} from './data.js';
import {plural} from './model.js';
import {Btn, Dialog, IB, Icon} from './ui.jsx';

const fold = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
/**
 * The list that changes framework, and where each one is edited, hidden or shown without leaving. Arrows walk the
 * rows and, sideways, a row's own buttons; Alt+Enter edits and Shift+F10 opens the menu, as on a competency.
 */
export const FrameworkPicker = ({app, at, onClose}) => {
    const box = useRef(null);
    const [q, setQ] = useState('');
    const [left, setLeft] = useState(at.x);
    const {fws, showHidden, manage} = app;
    const hidden = fws.filter((f) => !f.visible).length;
    const list = fws.filter((f) => (f.visible || f.key === app.fw.key || (manage && showHidden)) && fold(`${f.name} ${f.idn}`).includes(fold(q)));
    useLayoutEffect(() => setLeft(Math.max(8, Math.min(at.x, innerWidth - box.current.offsetWidth - 8))), []);
    useEffect(() => {
        const away = (e) => { if (!box.current?.contains(e.target) && !e.target.closest('.menu,dialog,.toasts')) { onClose(false); } };
        addEventListener('pointerdown', away, true);
        return () => removeEventListener('pointerdown', away, true);
    }, []);
    const onKeyDown = (e) => {
        e.stopPropagation();
        const row = e.target.closest('.fwrow');
        const rows = [...box.current.querySelectorAll('.fwrow > .pick1')];
        const i = rows.indexOf(row?.querySelector('.pick1'));
        const f = row ? list[i] : null;
        if (e.key === 'Escape') { onClose(true);
        } else if (e.key === 'ArrowDown') { rows[Math.min(rows.length - 1, i + 1)]?.focus();
        } else if (e.key === 'ArrowUp') { if (i > 0) { rows[i - 1].focus(); } else { box.current.querySelector('input').focus(); }
        } else if (row && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
            const all = [...row.querySelectorAll('button')];
            all[Math.max(0, Math.min(all.length - 1, all.indexOf(e.target) + (e.key === 'ArrowRight' ? 1 : -1)))].focus();
        } else if (f && manage && e.altKey && e.key === 'Enter') { app.editFw(f.key);
        } else if (f && manage && ((e.shiftKey && e.key === 'F10') || e.key === 'ContextMenu')) {
            const b = row.getBoundingClientRect();
            app.fwMenu(f.key, {right: b.right, y: b.bottom + 4, top: b.top});
        } else { return; }
        e.preventDefault();
    };
    return (
        <div className="menu fwp" role="dialog" aria-label="Estruturas" ref={box} style={{position: 'fixed', left, top: at.y}} onKeyDown={onKeyDown}>
            <label className="find"><Icon n="search" /><input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar estrutura" aria-label="Buscar estrutura" /></label>
            <ul>{list.map((f) => (
                <li className={`fwrow ${f.visible ? '' : 'off'} ${f.key === app.fw.key ? 'on' : ''}`} key={f.key} onContextMenu={(e) => { e.preventDefault(); if (manage) { app.fwMenu(f.key, {x: e.clientX, y: e.clientY}); } }}>
                    <button type="button" className="pick1" aria-current={f.key === app.fw.key || undefined} onClick={() => { onClose(true); app.openFw(f.key); }}>
                        <span className="tk">{f.key === app.fw.key ? <Icon n="tick" /> : null}</span><span className="fn"><b>{f.name}</b><small className="num">{f.idn} · {plural(app.countOf(f), 'competência', 'competências')}</small></span>
                        {f.visible ? null : <span className="st"><Icon n="eyeoff" s />Oculta</span>}</button>
                    {manage ? <span className="rt2"><IB n="pen" label="Editar estrutura" className="tl" tabIndex={-1} onClick={() => app.editFw(f.key)} />
                        <IB n={f.visible ? 'eyeoff' : 'eye'} label={f.visible ? 'Ocultar estrutura' : 'Mostrar estrutura'} className="tl" tabIndex={-1} onClick={() => app.showFw(f.key, !f.visible)} />
                        <IB n="dots" label="Mais ações" className="tl" tabIndex={-1} onClick={(e) => { const b = e.currentTarget.getBoundingClientRect(); app.fwMenu(f.key, {right: b.right, y: b.bottom + 6, top: b.top}); }} /></span> : null}
                </li>
            ))}{list.length ? null : <li className="none">Nenhuma estrutura com esse nome.</li>}</ul>
            {manage ? (
                <div className="fwfoot">
                    {hidden ? <label className="mi"><input type="checkbox" checked={showHidden} onChange={(e) => app.setShowHidden(e.target.checked)} /><span className={`box ${showHidden ? 'on' : ''}`}>{showHidden ? <Icon n="tick" s /> : null}</span>Mostrar estruturas ocultas<span className="h num">{hidden}</span></label> : null}
                    <button type="button" className="mi" onClick={() => { onClose(false); app.editFw(null); }}><Icon n="plus" />Nova estrutura…</button>
                    <button type="button" className="mi" onClick={() => app.say('No plugin, abre a importação de CSV que já existe.')}><Icon n="upload" />Importar CSV…</button>
                    <button type="button" className="mi" onClick={() => app.say('No plugin, abre a página de escalas do Moodle.')}><Icon n="scale" />Gerenciar escalas<Icon n="ext" s /></button></div>
            ) : null}
        </div>
    );
};

export const FrameworkDialog = ({app, fwkey}) => {
    const f = app.fws.find((x) => x.key === fwkey);
    const [v, setV] = useState(() => ({name: '', idn: '', desc: '', scale: 'Escala padrão de competência', visible: true, levels: ['Domínio', 'Competência', 'Indicador', 'Indicador'], ...f}));
    const set = (k) => (e) => setV({...v, [k]: e.target.value});
    const save = (e) => { e.preventDefault(); if (v.name.trim() && v.idn.trim()) { app.saveFw(fwkey, {...v, name: v.name.trim(), idn: v.idn.trim()}); } };
    const line = (label, control, must) => <label className="fr"><span className="l">{label}{must ? <i className="must" title="Obrigatório">*</i> : null}</span>{control}</label>;
    return (
        <Dialog size="big" title={f ? 'Editar estrutura' : 'Nova estrutura'} onClose={app.close} foot={<><Btn onClick={app.close}>Cancelar</Btn><Btn kind="p" onClick={save}>{f ? 'Salvar mudanças' : 'Criar'}</Btn></>}>
            <form className="b form" onSubmit={save}>
                {line('Nome', <input className="in" data-auto required maxLength={100} value={v.name} onChange={set('name')} />, true)}
                {line('Número de identificação', <input className="in mid" required maxLength={100} value={v.idn} onChange={set('idn')} />, true)}
                {line('Descrição', <textarea className="in" rows={3} value={v.desc} onChange={set('desc')} />)}
                <div className="fr"><label className="l" htmlFor="fwscale">Escala</label><span className="two"><select id="fwscale" className="in" value={v.scale} onChange={set('scale')}><option>Escala padrão de competência</option><option>Escala de quatro níveis</option></select>
                    <Btn n="scale" onClick={() => app.say('No plugin, abre a configuração da escala.')}>Configurar a escala…</Btn></span></div>
                <div className="fr"><label className="l" htmlFor="fwvis">Visível</label><span><select id="fwvis" className="in short" value={v.visible ? 1 : 0} onChange={(e) => setV({...v, visible: e.target.value === '1'})}><option value={1}>Sim</option><option value={0}>Não</option></select>
                    {v.visible ? null : <p className="cap1">Oculta, suas competências não podem ser vinculadas a cursos.</p>}</span></div>
                <fieldset className="fs"><legend>Nomes dos níveis</legend>{v.levels.map((t, i) => <React.Fragment key={i}>{line(`Nível ${i + 1}`, <select className="in mid" value={t} onChange={(e) => setV({...v, levels: v.levels.map((x, j) => (j === i ? e.target.value : x))})}>{TAXONOMIES.map((x) => <option key={x}>{x}</option>)}</select>)}</React.Fragment>)}</fieldset>
                <button type="submit" hidden />
            </form>
        </Dialog>
    );
};
export const FrameworkDelete = ({app, fwkey}) => {
    const f = app.fws.find((x) => x.key === fwkey);
    const n = app.countOf(f);
    return f.used ? (
        <Dialog title={`Excluir “${f.name}”`} onClose={app.close} foot={<Btn onClick={app.close}>Fechar</Btn>}><div className="b"><p>Esta estrutura não pode ser excluída: uma ou mais competências dela estão em uso.</p>
            <p>Para tirá-la da frente, oculte.</p>{f.visible ? <p><Btn n="eyeoff" onClick={() => { app.close(); app.showFw(fwkey, false); }}>Ocultar estrutura</Btn></p> : null}</div></Dialog>
    ) : (
        <Dialog title={`Excluir “${f.name}”`} onClose={app.close} foot={<><Btn onClick={app.close}>Cancelar</Btn><Btn n="trash" kind="danger" onClick={() => app.dropFw(fwkey)}>Excluir a estrutura</Btn></>}>
            <div className="b"><p>Vão junto {plural(n, 'competência', 'competências')}. Não pode ser desfeito.</p></div></Dialog>
    );
};
