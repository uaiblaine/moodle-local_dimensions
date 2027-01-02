import {React} from './vendor.js';
import {COMPS, FRAMEWORKS, active, done, ended, isPast, long, num, plural} from './data.js';
import {ratio, say as sayRatio, verdict} from './contrast.js';
import {Btn, IB, Icon} from './ui.jsx';

const Fold = ({app, title, value, children}) => {
    const on = app.folds.has(title);
    return <><button type="button" className="fold" aria-expanded={on} onClick={() => app.fold(title)}><Icon n={on ? 'down' : 'right'} s />{title}{on ? null : <span className="v">{value}</span>}</button>{on ? <div className="folded">{children}</div> : null}</>;
};
const Pairs = ({rows}) => <dl className="kv">{rows.map(([k, v]) => <React.Fragment key={k}><dt>{k}</dt><dd>{v}</dd></React.Fragment>)}</dl>;
const Use = ({n, label, icon, on, run}) => <button type="button" className={`${on ? 'on' : ''} ${n ? '' : 'zero'}`} disabled={!n} onClick={run}><span><b className="num">{num(n)}</b>{n ? <Icon n={icon} s={icon !== 'win'} /> : null}</span><span>{label}</span></button>;
/** What the due date will do, or did: core completes every active plan at its due date. */
export const dueWords = (t) => {
    const n = active(t);
    if (!t.due) { return 'Os planos ficam ativos até alguém os concluir.'; }
    if (isPast(t.due)) { return n ? `${plural(n, 'plano será concluído', 'planos serão concluídos')} na próxima rotina do site.` : 'Os planos que estavam ativos foram concluídos nessa data.'; }
    return n ? `Nesse dia, ${n === 1 ? 'o plano ativo é concluído' : `os ${num(n)} planos ativos são concluídos`} automaticamente, com a avaliação que tiverem.` : 'Nesse dia, os planos ativos são concluídos automaticamente.';
};
export const KINDS = {due: ['Prazo vencido com coorte', 'Quem entra na coorte já não recebe o plano.', 'Se o ciclo acabou, desvincule a coorte.'],
    empty: ['Sem competências', 'O plano de quem o receber abre vazio.', ''], hidden: ['Oculto com coorte vinculada', 'Um modelo oculto não cria planos para a coorte.', 'Mostre o modelo ou desvincule a coorte.'],
    course: ['Competência sem curso', 'Nenhum curso está vinculado a ela, e ela não se completa por uma regra.', ''],
    colour: ['Cores difíceis de ler', 'O texto sobre a cor de fundo fica abaixo de 4,5:1.', ''], idn: ['Sem identificador', 'A importação por CSV só o reconhece pelo nome.', '']};
/** What mends each kind, in a word: it opens where the mending is done, and is the same window as the menu's. */
const MEND = {due: ['Mudar prazo', (app, f) => app.show({kind: 'edit', t: f.t, at: 'due'})], empty: ['Adicionar', (app, f) => app.show({kind: 'add', t: f.t})], hidden: ['Ver', (app, f) => app.open(f.t, 'people')],
    course: ['Vincular', (app, f) => app.link(f.c, f.t)], colour: ['Ajustar', (app, f) => app.show({kind: 'edit', t: f.t, at: 'look'})], idn: ['Editar', (app, f) => app.show({kind: 'edit', t: f.t, at: 'idn'})]};
const contrastOf = (look) => { const r = ratio(look.bg, look.text); return r === null ? 'Cores do tema' : `${verdict(r)[1]}, ${sayRatio(r)}`; };

export const Panel = ({app, width, sheet}) => {
    const box = (label, body) => <aside className="panel" aria-label={label} style={sheet ? undefined : {width}}>{body}</aside>;
    const top = (eye, extra) => <div className="top"><span className="eye grow">{eye}</span>{extra}{sheet ? <IB n="x" label="Fechar" tip={false} onClick={() => app.setSheet(false)} /> : <IB n="hide" label="Ocultar o painel" className="tl" onClick={() => app.setPanel(false)} />}</div>;
    if (app.picks.size) {
        return box('Marcados', <><div className="ph">{top('Marcados')}<h2>{plural(app.picks.size, 'modelo marcado', 'modelos marcados')}</h2></div><ul className="list picked">{[...app.picks].map((id) => { const t = app.get(id); return <li key={id}><span className="sw" style={{background: t.look.bg}} /><span className="grow"><b>{t.name}</b><small>{plural(active(t), 'plano ativo', 'planos ativos')}</small></span><IB n="x" label={`Desmarcar ${t.name}`} tip={false} onClick={() => app.pick(id)} /></li>; })}</ul></>);
    }
    if (app.checker) {
        const kinds = Object.keys(KINDS).map((k) => [k, app.findings.filter((f) => f.k === k)]);
        return box('Verificação', <><div className="ph"><div className="top"><span className="eye grow">Verificação dos modelos</span><IB n="x" label="Fechar a verificação" className="tl" onClick={() => app.setChecker(false)} /></div><h2>{plural(app.findings.length, 'achado', 'achados')}</h2><p className="path">{app.ctx === 'all' ? 'Em todo o site' : app.ctx}</p></div>
            {kinds.filter(([, l]) => l.length).map(([k, l]) => { const on = app.kind === k; return <div key={k}><button type="button" className="fold" aria-expanded={on} onClick={() => app.setKind(on ? null : k)}><Icon n={on ? 'down' : 'right'} s /><Icon n="warn" />{KINDS[k][0]}<span className="v num">{l.length}</span></button>
                {on ? <div className="folded"><p>{KINDS[k][1]} <span className="sub">{KINDS[k][2]}</span></p><ul className="list">{l.map((f) => <li key={f.c ?? f.t}><button type="button" className={`go ${(f.c ? app.sel === f.c : app.cur === f.t) ? 'on' : ''}`} onClick={() => app.goFinding(f)}><span><b>{f.c ? COMPS[f.c].name : app.get(f.t).name}</b>{f.c ? <small>{f.all.length > 1 ? `em ${f.all.length} modelos` : app.get(f.t).name}</small> : null}</span></button><Btn kind="sm" aria-label={`${MEND[k][0]}: ${f.c ? COMPS[f.c].name : app.get(f.t).name}`} onClick={() => { app.goFinding(f, true); MEND[k][1](app, f); }}>{MEND[k][0]}</Btn></li>)}</ul></div> : null}</div>; })}
            <p className="cap1 nofind">Nada encontrado em: {kinds.filter(([, l]) => !l.length).map(([k]) => KINDS[k][0].toLowerCase()).join(', ')}.</p></>);
    }
    const t = app.get(app.cur);
    if (!t) { return box('Detalhes', <div className="ph">{top('Detalhes')}<p className="path">Escolha um modelo para ver o que ele é.</p></div>); }
    const c = app.sel && app.tab === 'comps' ? COMPS[app.sel] : null;
    if (c) {
        const others = app.ts.filter((x) => x.id !== t.id && x.comps.includes(c.id) && x.visible);
        const list = app.inline === 'models' ? others.map((x) => [x.name, () => app.open(x.id)]) : null;
        const flip = (k) => () => app.setInline(app.inline === k ? null : k);
        return box(c.name, <><div className="ph">{top(`Competência ${t.comps.indexOf(c.id) + 1} de ${t.comps.length} · ${c.idn}`, <IB n="ext" label="Abrir na aba Competências" className="tl" onClick={() => app.leave(c.id)} />)}<h2>{c.name}</h2><p className="path">{FRAMEWORKS[c.fw][0]} › {c.domain}</p></div>
            <div className="uses"><Use n={c.acts} label={c.acts === 1 ? 'Atividade' : 'Atividades'} icon="down" run={() => app.say('Abriria a lista de atividades aqui embaixo.')} /><Use n={others.length} label={others.length === 1 ? 'Outro modelo' : 'Outros modelos'} icon={app.inline === 'models' ? 'up' : 'down'} on={app.inline === 'models'} run={flip('models')} /></div>
            {list?.length ? <ul className="list under">{list.map(([n, run]) => <li key={n}><button type="button" className="lk" onClick={run}>{n}</button></li>)}</ul> : null}
            {c.courses.length ? null : <div className="sec"><h3>Cursos</h3><p className="big late">Nenhum curso vinculado</p><p className="sub">A pessoa não encontra por onde começar.</p></div>}
            {c.desc ? <div className="sec"><h3>Descrição</h3><p>{c.desc}</p></div> : null}
            {app.manage ? <div className="sec"><h3>Se sair deste modelo</h3><p>{active(t) ? `Ela sai na hora ${active(t) === 1 ? 'do plano ativo' : `dos ${num(active(t))} planos ativos`}.` : 'Nenhum plano ativo muda.'}{done(t) ? ` ${done(t) === 1 ? 'O plano concluído continua com ela.' : `Os ${num(done(t))} planos concluídos continuam com ela.`}` : ''}</p><p className="sub">As avaliações ficam guardadas e voltam com ela.</p></div> : null}</>);
    }
    const co = t.cohorts.length;
    return box(t.name, <><div className="ph">{top('Sobre o modelo')}<p className="path lead"><Icon n={t.ctx === 'Sistema' ? 'globe' : 'folder'} />{t.ctx}{t.idn ? <span className="num">· {t.idn}</span> : null}</p></div>
        {app.tab === 'people' ? null : app.usage ? <div className="uses"><Use n={active(t)} label="Planos ativos" icon="right" run={() => app.people('active')} /><Use n={done(t)} label="Concluídos" icon="right" run={() => app.people('done')} /><Use n={co} label={co === 1 ? 'Coorte' : 'Coortes'} icon="right" run={() => app.people('all')} /></div> : <div className="sec"><h3>Quem usa</h3><p className="sub">Você não tem acesso aos planos deste modelo.</p></div>}
        <div className="sec"><h3>Prazo</h3><p className={`big ${isPast(t.due) && !ended(t) ? 'late' : ''}`}>{ended(t) ? `Encerrado em ${long(t.due)}` : isPast(t.due) ? `Venceu em ${long(t.due)}` : long(t.due)}</p><p className="sub">{dueWords(t)}</p></div>
        {t.visible ? null : <div className="sec"><h3>Visibilidade</h3><p className="big">Oculto</p><p className="sub">Não cria planos novos. Os que existem continuam com as pessoas.</p></div>}
        {t.desc ? <div className="sec"><h3>Descrição</h3><p>{t.desc}</p></div> : null}
        <div className="sec"><h3>Como a pessoa vê</h3><p className="big">{t.view}</p>{t.look.type ? <p className="sub">As competências se chamam “{t.look.type}”</p> : null}</div>
        <Fold app={app} title="Aparência" value={<><span className="chip" style={{background: t.look.bg}} />{contrastOf(t.look)}</>}><div className="lookprev" style={{background: t.look.bg, color: t.look.text}}><b>{t.name}</b><span>{plural(t.comps.length, t.look.type ? 'etapa' : 'competência', t.look.type ? 'etapas' : 'competências')}</span></div><Pairs rows={[['Fundo', t.look.bg], ['Texto', t.look.text], ['Contraste', contrastOf(t.look)]]} /></Fold>
        <Fold app={app} title="Tags" value={[t.look.tag1, t.look.tag2].filter(Boolean).join(', ') || 'Nenhuma'}><Pairs rows={[['Tag 1', t.look.tag1 || 'Nenhuma'], ['Tag 2', t.look.tag2 || 'Nenhuma']]} /></Fold>
        <Fold app={app} title="Comportamento" value="Padrão do site"><Pairs rows={[['Inscrições', 'Padrão do site'], ['Curso único', 'Abre direto'], ['Cartão bloqueado', 'Padrão do site']]} /></Fold></>);
};
