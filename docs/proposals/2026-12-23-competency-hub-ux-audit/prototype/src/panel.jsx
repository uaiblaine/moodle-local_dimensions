import {React, useMemo, useState} from './vendor.js';
import {KINDS, LIMIT, ROOT} from './data.js';
import {ratio, say as sayRatio, verdict} from './contrast.js';
import {OUTCOME, path, plural, relatedOf} from './model.js';
import {Btn, Dialog, IB, Icon} from './ui.jsx';

/** The lists of what uses a competency, for more than five of them: search, order and columns. */
export const UsageDialog = ({app, id, kind}) => {
    const n = app.doc.nodes[id];
    const [tab, setTab] = useState(kind);
    const [q, setQ] = useState('');
    const [down, setDown] = useState(false);
    const fold = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
    const list = useMemo(() => n.use[tab].filter((u) => fold(`${u.name} ${u.code}`).includes(fold(q)))
        .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR', {numeric: true}) * (down ? -1 : 1)), [tab, q, down]);
    const heads = {cursos: ['Curso', 'Nome curto', 'Inscritos'], atividades: ['Atividade', 'Curso', 'Tipo'], modelos: ['Modelo de plano', 'Situação', 'Competências']}[tab];
    const spec = KINDS.find(([k]) => k === tab);
    return (
        <Dialog wide title={`Onde “${n.name}” é usada`} onClose={app.close}>
            <div className="utabs" role="tablist">
                {KINDS.map(([k, label]) => (
                    <button type="button" key={k} role="tab" aria-selected={k === tab} className={k === tab ? 'on' : ''} onClick={() => { setTab(k); setQ(''); }}>
                        {label} <small className="num">{n.use[k].length}</small></button>
                ))}
            </div>
            <div className="ubar">
                <label className="find"><Icon n="search" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Buscar em ${plural(n.use[tab].length, spec[2], spec[3])}`} aria-label="Buscar" /></label>
                <span className="cap1 num" role="status">{q ? plural(list.length, 'encontrado', 'encontrados') : ''}</span>
            </div>
            <div className="uscroll" tabIndex={0} role="region" aria-label={spec[1]}>
                <table>
                    <thead><tr>
                        <th aria-sort={down ? 'descending' : 'ascending'}><button type="button" onClick={() => setDown(!down)}>{heads[0]}<Icon n={down ? 'down' : 'up'} s /></button></th>
                        <th>{heads[1]}</th><th className={tab === 'atividades' ? '' : 'r'}>{heads[2]}</th></tr></thead>
                    <tbody>{list.map((u) => (
                        <tr key={u.name + u.code}>
                            <td><button type="button" className="lk" onClick={() => app.say('No Moodle, abriria em outra aba.')}>{u.name}</button></td>
                            <td>{tab === 'modelos' ? <span className={`st ${u.code === 'Visível' ? 'ok' : ''}`}>{u.code}</span> : u.code}</td>
                            <td className={tab === 'atividades' ? '' : 'r num'}>{u.extra}</td>
                        </tr>
                    ))}</tbody>
                </table>
                {list.length ? null : <p className="none">Nada com “{q}”.</p>}
            </div>
        </Dialog>
    );
};

const Fold = ({title, value, children, app}) => {
    const on = app.folds.has(title);
    return (
        <>
            <button type="button" className="fold" aria-expanded={on} onClick={() => app.fold(title)}><Icon n={on ? 'down' : 'right'} s />{title}
                {on ? null : <span className="v">{value}</span>}</button>
            {on ? <div className="folded">{children}</div> : null}
        </>
    );
};
const Pairs = ({rows}) => <dl className="kv">{rows.map(([k, v]) => <React.Fragment key={k}><dt>{k}</dt><dd>{v}</dd></React.Fragment>)}</dl>;

const Uses = ({app, n}) => {
    const {inline, setInline} = app;
    const kind = inline?.id === n.id ? inline.kind : null;
    return (
        <>
            <div className="uses">
                {KINDS.map(([k, label]) => {
                    const c = n.use[k].length;
                    const big = c > LIMIT;
                    return (
                        <button type="button" key={k} disabled={!c} className={`${kind === k ? 'on' : ''} ${c ? '' : 'zero'}`}
                            aria-expanded={c && !big ? kind === k : undefined} aria-haspopup={big ? 'dialog' : undefined}
                            data-tip={big ? 'Abre em uma janela' : undefined}
                            onClick={() => (big ? app.usage(n.id, k) : setInline(kind === k ? null : {id: n.id, kind: k}))}>
                            <span><b className="num">{c}</b>{c ? <Icon n={big ? 'win' : kind === k ? 'up' : 'down'} s={!big} /> : null}</span><span>{label}</span>
                        </button>
                    );
                })}
            </div>
            {kind ? (
                <ul className="list under">
                    {n.use[kind].map((u) => (
                        <li key={u.name}><button type="button" className="lk" onClick={() => app.say('No Moodle, abriria em outra aba.')}>{u.name}</button>
                            <span className="m">{kind === 'atividades' ? '' : u.code}</span></li>
                    ))}
                </ul>
            ) : null}
        </>
    );
};

/** A competency's own pair of colours in a word: what the accessibility panel says of it. */
const contrastOf = (look) => { const r = ratio(look.bg, look.text); return r === null ? 'Cores do tema' : `${verdict(r)[1]}, ${sayRatio(r)}`; };

export const Panel = ({app, width, sheet}) => {
    const {doc, cur, picks, manage} = app;
    const box = (label, body) => <aside className="panel" aria-label={label} style={sheet ? undefined : {width}}>{body}</aside>;
    const top = (eye, extra) => (
        <div className="top"><span className="eye grow">{eye}</span>{extra}
            {sheet ? <IB n="x" label="Fechar" tip={false} onClick={() => app.setPanel(false)} /> : <IB n="hide" label="Ocultar o painel" className="tl" onClick={() => app.setPanel(false)} />}</div>
    );
    if (picks.size) {
        return box('Marcadas', (
            <><div className="ph">{top('Marcadas')}</div>
                <ul className="list picked">{[...picks].map((id) => (
                    <li key={id}><span className="sw" style={{background: doc.nodes[id].colour}} /><span className="grow"><b>{doc.nodes[id].name}</b><small>{doc.nodes[id].idn}</small></span>
                        <IB n="x" label={`Desmarcar ${doc.nodes[id].name}`} tip={false} onClick={() => app.pick(id)} /></li>
                ))}</ul></>
        ));
    }
    if (app.checker) {
        const list = app.unused;
        const groups = {};
        list.forEach((id) => { (groups[path(doc, id)[0] ?? id] ??= []).push(id); });
        return box('Verificador', (
            <><div className="ph"><div className="top"><span className="eye grow">Verificador</span><IB n="x" label="Fechar o verificador" className="tl" onClick={() => app.setChecker(false)} /></div>
                <h2>{plural(list.length, 'competência sem uso', 'competências sem uso')}</h2><p className="path">Nenhum curso, atividade ou modelo as usa.</p></div>
            {Object.entries(groups).slice(0, 12).map(([g, ids]) => (
                <div className="sec" key={g}><h3>{doc.nodes[g].name} · {ids.length}</h3><ul className="list">{ids.slice(0, 6).map((id) => (
                    <li key={id}><button type="button" className={`go ${cur === id ? 'on' : ''}`} onClick={() => app.reveal(id)}>{doc.nodes[id].name}<Icon n="right" s /></button></li>
                ))}</ul>{ids.length > 6 ? <p className="cap1">e mais {ids.length - 6}</p> : null}</div>
            ))}</>
        ));
    }
    const n = doc.nodes[cur ?? ROOT];
    if (n.id === ROOT) {
        const ruled = Object.values(doc.nodes).filter((x) => x.rule).length;
        const line = (c, text, run) => <button type="button" className="num-l" onClick={run}><b className="num">{c}</b>{text}<Icon n="right" s /></button>;
        return box(n.name, (
            <><div className="ph">{top(`Estrutura · ${n.idn}`)}<h2>{n.name}</h2><p className="path"><Icon n={app.fw.visible ? 'eye' : 'eyeoff'} />{app.fw.visible ? 'Visível' : 'Oculta'} · Sistema</p></div>
                {app.fw.desc ? <div className="sec"><h3>Descrição</h3><p>{app.fw.desc}</p></div> : null}
                <div className="sec"><h3>Situação</h3>
                    {line(app.unused.length.toLocaleString('pt-BR'), 'sem uso, no verificador', () => app.setChecker(true))}
                    {line(ruled, 'com regra, na lente Regras', () => app.setLens('rules'))}
                    {line(doc.rel.length, 'pares relacionados, na lente Relações', () => app.setLens('relations'))}</div>
                <Fold app={app} title="Níveis" value={app.fw.levels.slice(0, 3).join(', ')}><Pairs rows={app.fw.levels.map((t, i) => [`Nível ${i + 1}`, t])} /></Fold>
                <Fold app={app} title="Escala" value="Padrão, 2 níveis"><Pairs rows={[['Not yet competent', 'padrão'], ['Competent', 'proficiente']]} /></Fold></>
        ));
    }
    const rel = relatedOf(doc, n.id);
    const up = path(doc, n.id);
    const r = n.rule;
    const pts = r?.type === 'points' ? n.kids.reduce((s, k) => s + (r.points[k]?.[0] ?? 0), 0) : 0;
    const must = r?.type === 'points' ? n.kids.filter((k) => r.points[k]?.[1]).length : 0;
    const say = r?.type === 'points' ? `${n.kids.length} filhas valem até ${pts} pontos; ${plural(must, 'é obrigatória', 'são obrigatórias')}`
        : r ? '' : 'A avaliação é manual';
    return box(n.name, (
        <><div className="ph">{top(`${app.levelOf(n.id)} · ${n.idn}`, <IB n="aim" label="Mostrar na árvore e no mapa" className="tl" onClick={() => app.reveal(n.id)} />)}
            <h2>{n.name}</h2>
            <p className="path">{up.length ? up.map((p, i) => <React.Fragment key={p}>{i ? ' › ' : ''}{doc.nodes[p].name}</React.Fragment>) : 'Primeiro nível'}</p></div>
        {manage ? <Uses app={app} n={n} /> : null}
        <div className="sec"><h3>Como se conclui</h3>
            <p className="big">{r?.type === 'points' ? `Somar ${r.base} pontos nas filhas` : r ? 'Concluir todas as filhas' : 'Sem regra'}</p>{say ? <p className="sub">{say}</p> : null}{r ? <p className="sub">{OUTCOME[r.out][1]}</p> : null}</div>
        {n.desc ? <div className="sec"><h3>Descrição</h3><p>{n.desc}</p></div> : null}
        {rel.length ? <div className="sec"><h3>Relacionadas</h3><ul className="rels">{rel.map((id) => (
            <li key={id}><button type="button" className="lk" onClick={() => app.reveal(id)}>{doc.nodes[id].name}</button>
                {path(doc, id).length ? <span className="sub"> em {doc.nodes[path(doc, id)[0]].name}</span> : null}</li>
        ))}</ul></div> : null}
        {manage ? null : <div className="sec"><h3>Onde é usada</h3><p className="sub">Você não tem acesso ao uso desta competência.</p></div>}
        <Fold app={app} title="Escala" value="Padrão, 2 níveis"><Pairs rows={[['Not yet competent', 'padrão'], ['Competent', 'proficiente']]} /></Fold>
        <Fold app={app} title="Aparência" value={<><span className="chip" style={{background: n.colour}} />{contrastOf(n.look)}</>}><Pairs rows={[['Cor de fundo', n.look.bg ? <><span className="chip" style={{background: n.look.bg}} />{n.look.bg}</> : 'Do tema'], ['Cor do texto', n.look.text ? <><span className="chip line" style={{background: n.look.text}} />{n.look.text}</> : 'Do tema'], ['Contraste', contrastOf(n.look)],
            ['Tag 1', n.look.tag1 || 'Nenhuma'], ['Tag 2', n.look.tag2 || 'Nenhuma'], ['Rótulo', n.look.type || 'Nenhum']]} /></Fold>
        <Fold app={app} title="Política de validade" value="Técnica"><Pairs rows={[['Tipo', 'Técnica'], ['Alertas', '60 e 30 dias antes'], ['Ao vencer', 'Registrar']]} /></Fold></>
    ));
};
