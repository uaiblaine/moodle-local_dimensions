import {React, useEffect, useRef, useState} from './vendor.js';
import {COMPS, COURSES, FRAMEWORKS, active, coursesOf, done, ended, fold, isPast, num, plural} from './data.js';
import {Btn, CourseLink, IB, Icon, Seg, under} from './ui.jsx';

/** One competency of the plan: its place, its name, the courses it has. */
const Comp = ({app, t, id, i, many, drag}) => {
    const c = COMPS[id];
    const cur = app.sel === id;
    const open = app.opened === id;
    const bad = app.checker && !c.courses.length;
    const n = c.courses.length;
    return (
        <li>
            <div role="option" aria-selected={cur} tabIndex={(app.sel ?? t.comps[0]) === id ? 0 : -1} data-c={id} draggable={drag && app.manage}
                className={`comp ${cur ? 'cur' : ''} ${app.hover === id ? 'hov' : ''} ${app.menu?.c === id ? 'here' : ''} ${app.over === id ? 'over' : ''}`}
                onClick={() => app.setSel(id)} onDoubleClick={() => app.manage && app.show({kind: 'comp', t: t.id, c: id})}
                onContextMenu={(e) => { if (app.manage) { e.preventDefault(); app.setSel(id); app.setMenu({at: {x: e.clientX, y: e.clientY}, t: t.id, c: id}); } }}
                onDragStart={(e) => { e.dataTransfer.setData('text', id); e.dataTransfer.effectAllowed = 'move'; }}
                onDragOver={(e) => { e.preventDefault(); if (app.over !== id) { app.setOver(id); } }} onDragLeave={() => app.setOver(null)}
                onDrop={(e) => { e.preventDefault(); app.setOver(null); app.moveComp(t.id, e.dataTransfer.getData('text'), i); }}>
                <span className="pos num">{drag && app.manage ? <Icon n="grip" /> : null}<span>{i + 1}</span></span>
                <span className="sw" style={{background: c.colour}} />
                <span className="tx"><b>{c.name}</b><small>{c.idn}{many && c.fw !== many ? ` · ${FRAMEWORKS[c.fw][0]}` : ''}</small></span>
                {app.manage ? <span className="rt">
                    <IB n="updown" label="Mudar de posição…" tabIndex={-1} onClick={(e) => { e.stopPropagation(); app.show({kind: 'move', t: t.id, c: id}); }} />
                    <IB n="x" label="Tirar do modelo" tabIndex={-1} onClick={(e) => { e.stopPropagation(); app.dropComp(t.id, id); }} />
                    <IB n="dots" label="Mais ações" className="tl" tabIndex={-1} aria-haspopup="menu" onClick={(e) => { e.stopPropagation(); app.setSel(id); app.setMenu({at: under(e), t: t.id, c: id}); }} /></span> : null}
                {n ? <button type="button" tabIndex={-1} className={`cc num ${open ? 'on' : ''}`} aria-expanded={n > 5 ? undefined : open} aria-haspopup={n > 5 ? 'dialog' : undefined} onClick={(e) => { e.stopPropagation(); app.courses(id); }}>{plural(n, 'curso', 'cursos')}<Icon n={n > 5 ? 'win' : open ? 'up' : 'down'} s /></button>
                    : app.manage ? <button type="button" tabIndex={-1} className={`cc none fix ${bad ? 'bad' : ''}`} aria-haspopup="dialog" aria-label={`Sem curso. Vincular cursos a ${c.name}`} data-tip="Vincular cursos e atividades" onClick={(e) => { e.stopPropagation(); app.link(id, t.id); }}><Icon n="warn" s />Sem curso<Icon n="win" /></button>
                        : <span className="cc none"><Icon n="warn" s />Sem curso</span>}
            </div>
            {open ? <ul className="ccl">{c.courses.map((k) => <li key={k}><CourseLink name={k} onOpen={() => app.say(`No Moodle, “${k}” abriria em outra janela.`)} /></li>)}</ul> : null}
        </li>
    );
};
const Comps = ({app, t}) => {
    const box = useRef(null);
    useEffect(() => { if (app.focus?.pane === 'comps') { box.current?.querySelector(`[data-c="${app.focus.id}"]`)?.focus(); } }, [app.focus]);
    const fws = [...new Set(t.comps.map((c) => COMPS[c].fw))];
    // The structure most of them come from goes unsaid; only the others name theirs.
    const main = [...fws].sort((a, b) => t.comps.filter((c) => COMPS[c].fw === b).length - t.comps.filter((c) => COMPS[c].fw === a).length)[0];
    const plan = app.group === 'plan' || fws.length === 0;
    const shown = plan ? t.comps : [...t.comps].sort((a, b) => COMPS[a].idn.localeCompare(COMPS[b].idn, 'pt-BR', {numeric: true}));
    const onKeyDown = (e) => {
        const id = e.target.dataset?.c;
        if (!id) { return; }
        const i = shown.indexOf(id);
        const at = t.comps.indexOf(id);
        const to = {ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: shown.length - 1}[e.key];
        if (to !== undefined && !e.altKey) { if (shown[to]) { app.setSel(shown[to]); app.setFocus({pane: 'comps', id: shown[to]}); } }
        else if (e.altKey && /^Arrow(Up|Down)$/.test(e.key) && app.manage && plan) { app.moveComp(t.id, id, at + (e.key === 'ArrowUp' ? -1 : 1)); app.setFocus({pane: 'comps', id}); }
        else if (e.key === 'ArrowLeft') { app.goRow(t.id, true); }
        else if (e.key === 'ArrowRight') { if (COMPS[id].courses.length) { app.courses(id); } else if (app.manage) { app.link(id, t.id); } }
        else if (e.key === 'Delete' && app.manage) { app.dropComp(t.id, id); }
        else if ((e.key === 'ContextMenu' || (e.key === 'F10' && e.shiftKey)) && app.manage) { const b = e.target.getBoundingClientRect(); app.setMenu({at: {x: b.left + 60, y: b.bottom, top: b.top}, t: t.id, c: id}); }
        else { return; }
        e.preventDefault();
    };
    if (!t.comps.length) {
        return <div className="empty"><Icon n="book" /><b>Este modelo ainda não tem competências</b><p>Sem elas, o plano de quem o receber abre vazio.</p>{app.manage ? <Btn n="plus" kind="p" onClick={() => app.show({kind: 'add', t: t.id})}>Adicionar competências</Btn> : null}</div>;
    }
    const draw = (ids) => <ol className="comps">{ids.map((c) => <Comp key={c} app={app} t={t} id={c} i={t.comps.indexOf(c)} many={plan && fws.length > 1 ? main : ''} drag={plan} />)}</ol>;
    const domains = [...new Set(shown.map((c) => `${COMPS[c].fw}|${COMPS[c].domain}`))];
    return (
        <><div className="wbar">{fws.length ? <Seg label="Ordem das competências" value={app.group} onChange={app.setGroup} options={[['plan', 'Ordem do plano'], ['fw', 'Por estrutura']]} /> : null}
            <span className="grow" />{app.manage ? <Btn n="plus" onClick={() => app.show({kind: 'add', t: t.id})}>Adicionar</Btn> : null}</div>
        <div className="wscroll" role="listbox" aria-label={`Competências de ${t.name}`} ref={box} onKeyDown={onKeyDown}>
            {plan ? draw(shown) : fws.sort((a, b) => FRAMEWORKS[a][0].localeCompare(FRAMEWORKS[b][0])).map((f) => <section key={f} className="fwsec"><h3>{FRAMEWORKS[f][0]}<span className="num">{shown.filter((c) => COMPS[c].fw === f).length}</span></h3>
                {domains.filter((d) => d.startsWith(`${f}|`)).map((d) => <div key={d}><p className="dom">{d.split('|')[1]}</p>{draw(shown.filter((c) => `${COMPS[c].fw}|${COMPS[c].domain}` === d))}</div>)}</section>)}
            {plan ? null : <p className="cap1 foot">O número é o lugar no plano. Para mudar a ordem, volte a “Ordem do plano”.</p>}
        </div></>
    );
};
/** Why nobody can receive this template now, and the way out; null when they can. */
export const shut = (t) => (!t.visible ? ['O modelo está oculto, e o Moodle não cria planos de um modelo oculto.', 'Mostrar o modelo'] : isPast(t.due) ? ['O prazo já venceu. Um plano criado agora seria concluído na próxima rotina.', 'Mudar o prazo…'] : null);
const Cohort = ({app, t, c}) => (
    <div className={`cohrow ${app.hover === c.name ? 'hov' : ''}`}><Icon n="people" /><span className="tx"><b>{c.name}</b>
        <small>{c.sync ? <span><i className="spin" />Sincronizando</span> : <span>{plural(c.members, 'pessoa', 'pessoas')}{c.missing && !shut(t) ? '' : c.missing ? `, ${c.missing} sem plano` : ', todas com plano'}</span>}{c.missing && !shut(t) ? <span className="late">{c.missing} sem plano</span> : null}</small></span>
        {app.manage ? <><span className="rt"><IB n="sync" label="Sincronizar agora" onClick={() => app.syncCohort(t.id, c.name)} /></span>
            <button type="button" className="cc" onClick={() => app.show({kind: 'roles', t: t.id, coh: c.name})}>{c.roles.length ? `${c.roles[0][1]}: ${c.roles.map((r) => r[0].split(' ')[0]).join(', ')}` : 'Dar um papel'}</button>
            <IB n="dots" label={`Ações de ${c.name}`} className="tl" aria-haspopup="menu" onClick={(e) => app.setMenu({at: under(e), t: t.id, coh: c.name})} /></> : c.roles.length ? <span className="cap1">{c.roles[0][1]}: {c.roles.map((r) => r[0].split(' ')[0]).join(', ')}</span> : null}</div>
);
const People = ({app, t}) => {
    const [q, setQ] = useState('');
    const [all, setAll] = useState(false);
    const show = app.status;
    const rows = t.people.filter((p) => (show === 'all' || (show === 'done') === p.done) && fold(p.name).includes(fold(q)));
    const no = shut(t);
    const total = show === 'all' ? active(t) + done(t) : show === 'done' ? done(t) : active(t);
    const few = t.cohorts.length > 5 && !all ? t.cohorts.slice(0, 3) : t.cohorts;
    return (
        <div className="wscroll pp">
            {no && app.manage ? <p className="shut"><Icon n={t.visible ? 'clock' : 'eyeoff'} /><span>{no[0]}</span><Btn kind="sm" onClick={() => (t.visible ? app.show({kind: 'edit', t: t.id}) : app.toggle(t.id))}>{no[1]}</Btn></p> : null}
            <section className="coh" aria-label="Coortes"><div className="sh"><h3>Coortes <small className="num">{t.cohorts.length || ''}</small></h3><span className="grow" />{app.manage ? <Btn n="plus" onClick={() => app.show({kind: 'cohort', t: t.id})}>Vincular coorte</Btn> : null}</div>
                {t.cohorts.length ? few.map((c) => <Cohort key={c.name} app={app} t={t} c={c} />) : <p className="cap1">Nenhuma coorte vinculada. Com uma, cada pessoa que entrar nela recebe o plano sozinha.</p>}
                {few.length < t.cohorts.length ? <button type="button" className="lk more" onClick={() => setAll(true)}>Ver as {t.cohorts.length} coortes</button> : null}</section>
            <div className="sh"><h3>Planos das pessoas</h3><span className="grow" />{app.manage ? <Btn n="plus" disabled={!!no} title={no ? no[0] : undefined} onClick={() => app.show({kind: 'person', t: t.id})}>Atribuir a alguém</Btn> : null}</div>
            <div className="wbar tight"><Seg label="Situação" value={show} onChange={app.setStatus} options={[['all', `Todos ${num(active(t) + done(t))}`], ['active', `Ativos ${num(active(t))}`], ['done', `Concluídos ${num(done(t))}`]]} />
                <label className="find"><Icon n="search" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar pessoa" aria-label="Buscar pessoa" /></label>
                {t.cohorts.length > 1 ? <select className="ctl sm" aria-label="Coorte"><option>Todas as coortes</option>{t.cohorts.map((c) => <option key={c.name}>{c.name}</option>)}<option>Em nenhuma coorte vinculada</option><option>Planos desvinculados</option></select> : null}</div>
            {rows.length ? <><table className="ptab"><thead><tr><th>Pessoa</th><th>Plano</th><th>Coorte</th><th><span className="vh">Ações</span></th></tr></thead>
                <tbody>{rows.map((p) => (
                    <tr key={p.id} className={app.hover === p.id ? 'hov' : ''} onContextMenu={(e) => { if (app.manage) { e.preventDefault(); app.setMenu({at: {x: e.clientX, y: e.clientY}, t: t.id, p: p.id}); } }}><td><button type="button" className="lk" onClick={() => app.say('No Moodle, abriria o plano desta pessoa em outra aba.')}>{p.name}</button><small>{p.mail}</small></td>
                        <td>{p.done ? <span className="st ok"><Icon n="tick" s />Concluído</span> : <span className="st">Ativo</span>}</td><td className="by">{p.from || 'Em nenhuma vinculada'}</td>
                        <td className="act">{app.manage ? <IB n="dots" label={`Ações de ${p.name}`} className="tl" aria-haspopup="menu" onClick={(e) => app.setMenu({at: under(e), t: t.id, p: p.id})} /> : null}</td></tr>
                ))}</tbody></table>{total > rows.length && !q ? <p className="cap1 more num">{rows.length} de {num(total)}. Os próximos vêm ao rolar.</p> : null}</> : <p className="none">{t.people.length ? 'Ninguém com esse filtro.' : 'Ninguém tem um plano deste modelo ainda.'}</p>}
        </div>
    );
};
const Cell = ({v, onToggle, reads, role}) => {
    if (v === 'run') { return <span className="st inf"><i className="spin" />Aplicando</span>; }
    if (!v) { return <span className="dash">Não há</span>; }
    const on = v === 'on';
    return <span className="cell">{reads ? <span>{on ? 'Ativa' : 'Pausada'}</span> : <button type="button" role="switch" aria-checked={on} className={`sw1 ${on ? 'on' : ''}`} onClick={onToggle}><i />{on ? 'Ativa' : 'Pausada'}</button>}<small>{role}</small></span>;
};
const Enrol = ({app, t}) => {
    const [q, setQ] = useState('');
    const coh = app.cohOf(t);
    const rows = coursesOf(t).filter((r) => fold(r.name + r.serves.map((c) => COMPS[c].name).join()).includes(fold(q)));
    const set = app.cpicks;
    const may = rows.filter((r) => !COURSES[r.name]?.locked).map((r) => r.name);
    if (!coursesOf(t).length) {
        return <div className="empty"><Icon n="link" /><b>Nenhum curso para inscrever</b><p>As competências deste modelo não têm curso. {app.manage ? ' Vincule cursos a elas e volte aqui.' : ''}</p>{app.manage && t.comps.length ? <Btn onClick={() => app.setTab('comps')}>Ver as competências</Btn> : null}</div>;
    }
    const mine = t.enrol[coh] ?? {};
    const has = [...set].some((c) => mine[c]?.cohort || mine[c]?.self);
    const box = (on, label, run, off) => <label className="gut"><input type="checkbox" aria-label={label} checked={on} disabled={off} onChange={run} /><span className={`box ${on ? 'on' : ''} ${off ? 'no' : ''}`}>{on ? <Icon n="tick" s /> : null}</span></label>;
    const whole = may.length > 0 && may.every((c) => set.has(c));
    return (
        <><div className="wbar">{t.cohorts.length ? <label className="cohsel"><span>Coorte</span><select className="ctl sm" value={coh} onChange={(e) => app.setCoh(e.target.value)}>{t.cohorts.map((c) => <option key={c.name}>{c.name}</option>)}</select></label> : app.manage ? <Btn n="plus" onClick={() => app.show({kind: 'cohort', t: t.id})}>Vincular coorte</Btn> : null}<span className="grow" />
            <label className="find"><Icon n="search" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar curso ou competência" aria-label="Buscar curso ou competência" /></label></div>
        <div className={`wscroll ${set.size ? 'room' : ''}`}><table className="ptab etab"><thead><tr>{app.manage ? <th className="bx">{box(whole, 'Marcar todos os cursos', () => app.setCpicks(new Set(whole ? [] : may)))}</th> : null}<th>Curso</th><th>Sincronização de coorte</th><th>Autoinscrição</th></tr></thead>
            <tbody>{rows.map((r) => {
                const e = mine[r.name] ?? {};
                const {hidden, locked} = COURSES[r.name] ?? {};
                const flip = (k) => () => app.setEnrol(t.id, [r.name], k, e[k] === 'on' ? 'off' : 'on');
                return <tr key={r.name}>{app.manage ? <td className="bx">{box(set.has(r.name), `Marcar ${r.name}`, () => app.cpick(r.name), locked)}</td> : null}
                    <td><CourseLink name={r.name} onOpen={() => app.say(`No Moodle, “${r.name}” abriria em outra janela.`)} />{hidden ? <span className="st hid"><Icon n="eyeoff" s />Oculto</span> : null}<small>{locked ? 'Você não configura inscrições neste curso' : `${COMPS[r.serves[0]].name}${r.serves.length > 1 ? ` e mais ${r.serves.length - 1}` : ''}`}</small></td>
                    <td data-l="Sincronização de coorte"><Cell reads={!app.manage || locked} v={e.cohort} role="Estudante" onToggle={flip('cohort')} /></td><td data-l="Autoinscrição"><Cell reads={!app.manage || locked} v={e.self} role="Estudante" onToggle={flip('self')} /></td></tr>;
            })}</tbody></table>{rows.length ? <p className="cap1 more num">{plural(rows.length, 'curso ligado', 'cursos ligados')} às {t.comps.length} competências</p> : <p className="none">Nenhum curso com “{q}”.</p>}</div>
        {set.size ? <div className="dock"><strong className="num">{plural(set.size, 'curso marcado', 'cursos marcados')}</strong><Btn kind="p" n="plus" onClick={() => app.show({kind: 'enrol', t: t.id})}>Inscrever…</Btn>{has ? <Btn kind="d" n="x" onClick={() => app.show({kind: 'unenrol', t: t.id})}>Tirar inscrição…</Btn> : null}<Btn onClick={() => app.setCpicks(new Set())}>Limpar</Btn></div> : null}</>
    );
};
export const TABS = (t) => [['comps', 'Competências', t.comps.length], ['people', 'Pessoas', active(t) + done(t)], ['enrol', 'Cursos e inscrições', coursesOf(t).length]];
export const Work = ({app, t, back}) => {
    const box = useRef(null);
    useEffect(() => { if (app.focus?.pane === 'work') { (box.current.querySelector('[role=option][tabindex="0"]') ?? box.current.querySelector('[role=tab][tabindex="0"]'))?.focus(); } }, [app.focus]);
    return (
    <section className="work" aria-label={t.name} ref={box}>
        <header className="whead">{back ? <IB n="back" label="Voltar aos modelos" tip={false} className="bk" onClick={back} /> : null}
            <span className="sw" style={{background: t.look.bg}} /><h2>{t.name}</h2>{t.visible ? null : <span className="st"><Icon n="eyeoff" s />Oculto</span>}{ended(t) ? <span className="st">Encerrado</span> : isPast(t.due) ? <span className="st wa"><Icon n="clock" s />Prazo vencido</span> : null}<span className="grow" />
            {app.manage && !app.narrow ? <Btn n="pen" kind="sm" onClick={() => app.show({kind: 'edit', t: t.id})}>Editar</Btn> : null}<IB n="dots" label="Ações do modelo" tip={false} aria-haspopup="menu" onClick={(e) => app.setMenu({at: under(e), t: t.id, head: true})} />
            {app.narrow || app.panel ? null : <IB n="show" label="Mostrar o painel" className="tl tb" onClick={() => app.setPanel(true)} />}</header>
        <div className="utabs" role="tablist" aria-label="Partes do modelo">{TABS(t).map(([k, label, n]) => <button type="button" key={k} role="tab" aria-selected={app.tab === k} tabIndex={app.tab === k ? 0 : -1} className={app.tab === k ? 'on' : ''} onClick={() => app.setTab(k)}
            onKeyDown={(e) => { const d = {ArrowRight: 1, ArrowLeft: -1}[e.key]; if (d) { const all = TABS(t).map((x) => x[0]); app.setTab(all[(all.indexOf(k) + d + 3) % 3]); e.currentTarget.parentElement.children[(all.indexOf(k) + d + 3) % 3].focus(); } }}>{label} <small className="num">{num(n)}</small></button>)}</div>
        {app.tab === 'people' ? <People app={app} t={t} key={t.id} /> : app.tab === 'enrol' ? <Enrol app={app} t={t} /> : <Comps app={app} t={t} />}
    </section>
    );
};
