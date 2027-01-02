import {React, useEffect, useRef} from './vendor.js';
import {COMPS, active, ended, isPast, num, plural, short} from './data.js';
import {Btn, IB, Icon, under} from './ui.jsx';

/** The templates in sight, in groups by context when the whole site is shown. */
export const listed = (app) => {
    return app.ts.filter((t) => (app.ctx === 'all' || t.ctx === app.ctx) && (t.visible || (app.showHidden && app.manage)) && app.has.every((c) => t.comps.includes(c)))
        .sort((a, b) => (app.sort === 'due' ? (a.due ?? 9e15) - (b.due ?? 9e15) : a.name.localeCompare(b.name, 'pt-BR')));
};
const Mark = ({app, t}) => {
    const n = app.checker ? app.findings.filter((f) => f.t === t.id).length : 0;
    return n ? <span className="mk warnmk num" title="Achados da verificação"><Icon n="warn" s />{n}</span> : null;
};
const Row = ({app, t}) => {
    const cur = app.cur === t.id;
    const pick = app.picks.has(t.id);
    const menu = (at) => app.setMenu({at, t: t.id});
    return (
        <div role="option" aria-selected={cur} tabIndex={app.stop === t.id ? 0 : -1} data-t={t.id}
            className={`tpl ${cur ? 'cur' : ''} ${pick ? 'pick' : ''} ${app.hover === t.id ? 'hov' : ''} ${app.menu?.t === t.id ? 'here' : ''}`}
            onClick={(e) => (e.metaKey || e.ctrlKey ? app.pick(t.id) : app.open(t.id))} onDoubleClick={() => app.manage && app.show({kind: 'edit', t: t.id})}
            onContextMenu={(e) => { e.preventDefault(); menu({x: e.clientX, y: e.clientY}); }}>
            {app.manage ? <label className="gut" onClick={(e) => e.stopPropagation()}><input type="checkbox" tabIndex={-1} checked={pick} onChange={() => app.pick(t.id)} aria-label={`Marcar ${t.name}`} />
                <span className={`box ${pick ? 'on' : ''}`}>{pick ? <Icon n="tick" s /> : null}</span></label> : null}
            <span className="sw" style={{background: t.look.bg}} />
            <span className="tx"><b>{t.name}</b>
                <small className="num">{t.visible ? null : <span className="off"><Icon n="eyeoff" s />Oculto</span>}
                    <span>{plural(t.comps.length, 'competência', 'competências')}</span>{active(t) ? <span>{num(active(t))} {active(t) === 1 ? 'ativo' : 'ativos'}</span> : null}
                    {ended(t) ? <span>encerrado {short(t.due)}</span> : isPast(t.due) ? <span className="late"><Icon n="clock" s />Venceu {short(t.due)}</span> : t.due ? <span>até {short(t.due).replace(` ${new Date(2027, 0).getFullYear()}`, '')}</span> : null}</small></span>
            <Mark app={app} t={t} />
            {app.manage ? <span className="rt">
                <IB n="pen" label="Editar" className="tb" tabIndex={-1} onClick={(e) => { e.stopPropagation(); app.show({kind: 'edit', t: t.id}); }} />
                <IB n="people" label="Pessoas" className="tb" tabIndex={-1} onClick={(e) => { e.stopPropagation(); app.open(t.id, 'people'); }} />
                <IB n="dots" label="Mais ações" className="tl tb" tabIndex={-1} aria-haspopup="menu" onClick={(e) => { e.stopPropagation(); menu(under(e)); }} /></span> : null}
        </div>
    );
};
export const List = ({app, width}) => {
    const rows = listed(app);
    const box = useRef(null);
    useEffect(() => { if (app.focus?.pane === 'list') { box.current?.querySelector(`[data-t="${app.focus.id}"]`)?.focus(); } }, [app.focus]);
    const groups = [];
    rows.forEach((t) => {
        const g = app.ctx === 'all' && app.sort !== 'due' ? t.ctx : '';
        const at = groups.find((x) => x[0] === g);
        if (at) { at[1].push(t); } else { groups.push([g, [t]]); }
    });
    groups.sort((a, b) => (a[0] === 'Sistema' ? -1 : b[0] === 'Sistema' ? 1 : a[0].localeCompare(b[0], 'pt-BR')));
    const order = groups.flatMap(([, x]) => x.map((t) => t.id));
    const onKeyDown = (e) => {
        const id = e.target.dataset?.t;
        if (!id) { return; }
        const i = order.indexOf(id);
        const to = {ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: order.length - 1}[e.key];
        if (to !== undefined && !e.altKey) { if (order[to]) { app.goRow(order[to]); } }
        else if (e.key === 'ArrowRight' || (e.key === 'Enter' && !e.altKey)) { app.open(id); app.goWork(); }
        else if (!app.manage && e.key !== '?') { return; }
        else if (e.key === 'Enter') { app.show({kind: 'edit', t: id}); }
        else if (e.key === ' ') { app.pick(id); }
        else if (e.key === 'Delete') { app.show({kind: 'delete', t: id}); }
        else if (e.key === 'ContextMenu' || (e.key === 'F10' && e.shiftKey)) { const b = e.target.getBoundingClientRect(); app.setMenu({at: {x: b.left + 40, y: b.bottom, top: b.top}, t: id}); }
        else { return; }
        e.preventDefault();
    };
    const hidden = !app.manage ? 0 : app.ts.filter((t) => !t.visible && (app.ctx === 'all' || t.ctx === app.ctx)).length;
    return (
        <section className={`tlist ${app.picks.size || app.several ? 'picking' : ''}`} style={width ? {width} : undefined} aria-label="Modelos">
            <div className="thead"><span className="grow num">{rows.length} {rows.length === 1 ? 'modelo' : 'modelos'}{!app.showHidden && hidden ? <small> · {hidden} {hidden === 1 ? 'oculto' : 'ocultos'}</small> : null}</span>
                {app.manage ? <Btn n="plus" kind="sm" onClick={() => app.show({kind: 'edit', t: null})}>Novo</Btn> : null}
                <IB n="opts" label="Opções da lista" className="tl" aria-haspopup="menu" onClick={(e) => app.setMenu({at: under(e), list: true})}><Icon n="down" s /></IB></div>
            {app.has.length ? <div className="chips">{app.has.map((c) => <span className="fchip" key={c}><span>{COMPS[c].name}</span><button type="button" aria-label={`Tirar o filtro ${COMPS[c].name}`} onClick={() => app.setHas(app.has.filter((x) => x !== c))}><Icon n="x" s /></button></span>)}</div> : null}
            <div className="trows" role="listbox" aria-label="Modelos de plano" ref={box} onKeyDown={onKeyDown}>
                {groups.map(([g, x]) => <div key={g} role="group" aria-label={g || 'Modelos'}>{g ? <p className="grp"><Icon n={g === 'Sistema' ? 'globe' : 'folder'} s />{g}<span className="num">{x.length}</span></p> : null}
                    {x.map((t) => <Row key={t.id} app={app} t={t} />)}</div>)}
                {rows.length ? null : <div className="none"><b>Nenhum modelo</b><p>{app.has.length ? `Nenhum modelo usa ${app.has.length > 1 ? 'todas essas competências' : 'essa competência'}` : 'Ainda não há modelos'}{app.ctx === 'all' ? '' : ' nesta categoria'}.</p>
                    {app.ctx === 'all' ? null : <Btn onClick={() => app.setCtx('all')}>Buscar em todo o site</Btn>}</div>}
            </div>
        </section>
    );
};
