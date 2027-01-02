import {React, useEffect, useState} from './vendor.js';
import {COMPS, CONTEXTS, FRAMEWORKS, TODAY, active, done, fold, allCourses, codeOf, isPast, long, num, plural} from './data.js';
import {AA, AAA, hex, ratio, say as sayRatio, suggest, verdict} from './contrast.js';
import {Btn, CourseLink, Dialog, Icon, Keys, Seg} from './ui.jsx';
import {shut} from './work.jsx';

/** What a write will do, right over the buttons: the one place a window says it. */
const Effect = ({tone = 'inf', icon = 'aim', children}) => <p className={`effect ${tone}`} role="status"><Icon n={icon} /><span>{children}</span></p>;
const Row = ({l, children, help}) => <div className="fr"><span className="l">{l}</span><div>{children}{help ? <p className="cap1">{help}</p> : null}</div></div>;
const day = (d) => (d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` : '');
const Contrast = ({look, put}) => {
    const r = ratio(look.bg, look.text);
    if (r === null) { return <section className="contrast"><div className="ct"><b>Contraste de acessibilidade</b></div><p className="cap1">Escolha as duas cores para medir.</p></section>; }
    const [tone, word, icon] = verdict(r);
    const tips = r >= AA ? [] : [['text', 'Trocar a cor do texto', look.bg], ['bg', 'Trocar a cor de fundo', look.text]].map(([k, l, o]) => [k, l, suggest(look[k], [o])]).filter((x) => x[2]);
    const bd = (n, min) => <div className={`cb ${r >= min ? 'ok' : 'da'}`}><Icon n={r >= min ? 'tick' : 'x'} /><span><b>{n}</b><small>mín. {sayRatio(min)}</small></span></div>;
    return <section className="contrast" aria-label="Contraste de acessibilidade"><div className="ct"><b>Contraste de acessibilidade</b><span className="st">WCAG 2.2</span></div>
        <div className="cr"><span><strong className="num">{sayRatio(r)}</strong><small>Razão de contraste</small></span><span className={`st ${tone}`}><Icon n={icon} s />{word}</span></div><div className="cbs">{bd('WCAG AA', AA)}{bd('WCAG AAA', AAA)}</div>
        {tips.length ? <div className="csug"><b>Sugestões para atingir {sayRatio(AA)}</b>{tips.map(([k, l, to]) => <div className="cs" key={k}><span className="chip big" style={{background: to.colour}} /><span className="grow">{l}<small className="num">{to.colour} · {sayRatio(to.worst)}</small></span><Btn kind="p" onClick={() => put(k, to.colour)}>Aplicar</Btn></div>)}</div> : null}</section>;
};
const Edit = ({app, t}) => {
    const blank = {name: '', idn: '', desc: '', visible: true, due: null, view: 'Panorama do plano', look: {bg: '#0b5cad', text: '#ffffff', tag1: '', tag2: '', type: ''}, comps: [], people: [], cohorts: [], enrol: {}, ctx: app.ctx === 'all' ? '' : app.ctx};
    const first = t ?? blank;
    const [f, setF] = useState(first);
    const [bad, setBad] = useState(false);
    // From a finding, the form opens at the field that mends it.
    useEffect(() => { const e = document.querySelector({due: 'dialog [aria-label="Prazo"]', idn: 'dialog [aria-label="Identificador"]', look: 'dialog [aria-label="Cor de fundo"]'}[app.dialog.at] ?? 'dialog .none-such'); e?.focus(); e?.scrollIntoView({block: 'center'}); }, []);
    const put = (k, v) => setF({...f, [k]: v});
    const look = (k, v) => setF({...f, look: {...f.look, [k]: v}});
    const n = t ? active(t) : 0;
    const moved = day(f.due) !== day(first.due);
    const past = moved && isPast(f.due);
    const [more, setMore] = useState(false);
    const same = JSON.stringify(f) === JSON.stringify(first);
    const near = moved && f.due && !past && f.due - TODAY < 7 * 864e5;
    const save = () => { if (!f.name.trim() || !f.ctx || past) { setBad(true); return; } app.save(f); };
    const named = t && n && (f.name !== first.name || f.desc !== first.desc) ? ' O nome e a descrição mudam neles também.' : '';
    const effect = !t || !n ? (f.visible || !t ? null : <Effect>Oculto, o modelo deixa de criar planos novos.</Effect>)
        : moved && f.due ? <Effect tone={near ? 'wa' : 'inf'} icon={near ? 'warn' : 'cal'}>{n === 1 ? 'O plano ativo passa' : `Os ${num(n)} planos ativos passam`} a vencer em {long(f.due)} e {n === 1 ? 'é concluído' : 'são concluídos'} nesse dia.{done(t) ? ` ${plural(done(t), 'plano já concluído não muda', 'planos já concluídos não mudam')}.` : ''}{named}</Effect>
            : moved ? <Effect icon="cal">Sem prazo, {n === 1 ? 'o plano ativo só termina' : `os ${num(n)} planos ativos só terminam`} quando alguém o{n === 1 ? '' : 's'} concluir.{named}</Effect>
                : !f.visible && first.visible ? <Effect icon="eyeoff">Novas pessoas da coorte deixam de receber o plano. {n === 1 ? 'O plano ativo continua.' : `Os ${num(n)} planos ativos continuam.`}{named}</Effect>
                    : f.name !== first.name || f.desc !== first.desc ? <Effect icon="pen">O nome e a descrição mudam também {n === 1 ? 'no plano ativo' : `nos ${num(n)} planos ativos`}.</Effect> : null;
    const colour = (k, l) => <div className="lf"><span className="l">{l}</span><span className="colour"><input type="color" aria-label={`${l}: abrir o seletor`} value={hex(f.look[k]) || '#ffffff'} onChange={(e) => look(k, e.target.value)} /><input className="in" aria-label={l} value={f.look[k]} onChange={(e) => look(k, e.target.value)} /></span></div>;
    return (
        <Dialog size="big" title={t ? `Editar “${t.name}”` : 'Novo modelo de plano'} onClose={() => app.leaveForm(same)} foot={<><Btn onClick={() => app.leaveForm(same)}>Cancelar</Btn><Btn kind="p" disabled={same} onClick={save}>{t ? 'Salvar mudanças' : 'Criar modelo'}</Btn></>}>
            <div className="b form"><div className="fsec nob"><h3>Geral</h3>
                {t ? <Row l="Onde fica"><p className="where">{t.ctx}</p></Row> : <Row l={<>Onde fica<em className="must" title="Obrigatório">*</em></>} help="Não dá para mudar depois."><select className="in" data-auto value={f.ctx} aria-invalid={bad && !f.ctx || undefined} onChange={(e) => put('ctx', e.target.value)}><option value="">Escolha</option>{CONTEXTS.slice(1).map(([k]) => <option key={k}>{k}</option>)}</select>{bad && !f.ctx ? <p className="bad">Escolha onde o modelo fica.</p> : null}</Row>}
                <Row l={<>Nome<em className="must" title="Obrigatório">*</em></>}><input className="in" data-auto={t ? true : undefined} value={f.name} aria-invalid={bad && !f.name.trim() || undefined} onChange={(e) => put('name', e.target.value)} />{bad && !f.name.trim() ? <p className="bad">Dê um nome ao modelo.</p> : null}</Row>
                <Row l="Descrição"><div className="rich"><div aria-hidden="true"><span>B</span><span><i>I</i></span><span>Lista</span><span>Link</span></div><textarea className="in" rows={3} aria-label="Descrição" value={f.desc} onChange={(e) => put('desc', e.target.value)} /></div></Row>
                <Row l="Prazo"><span className="two"><input className="in mid" type="date" aria-label="Prazo" aria-invalid={past || undefined} value={day(f.due)} onChange={(e) => put('due', e.target.value ? new Date(`${e.target.value}T12:00`) : null)} />{f.due ? <Btn onClick={() => put('due', null)}>Sem prazo</Btn> : null}</span>{past ? <p className="bad">Escolha uma data futura. O Moodle não aceita prazo que já passou.</p> : null}</Row>
                <Row l="Visível"><select className="in short" value={f.visible ? '1' : '0'} onChange={(e) => put('visible', e.target.value === '1')}><option value="1">Sim</option><option value="0">Não</option></select></Row>
                <Row l="Identificador"><input className="in mid" aria-label="Identificador" value={f.idn} onChange={(e) => put('idn', e.target.value)} /></Row></div>
            <div className="fsec"><h3>Comportamento</h3><Row l="Formato de exibição"><select className="in mid" value={f.view} onChange={(e) => put('view', e.target.value)}><option>Panorama do plano</option><option>Trilha da competência</option></select></Row>
                <button type="button" className="fold" aria-expanded={more} onClick={() => setMore(!more)}><Icon n={more ? 'down' : 'right'} s />Outras opções<span className="v">{more ? '' : '7, todas no padrão do site'}</span></button>
                {more ? ['Segunda linha de cada competência', 'Inscrições', 'Abrir direto quando há um só curso', 'Cartão bloqueado', 'Mostrar a data de liberação', 'Mostrar relacionadas', 'Link nas relacionadas'].map((l) => <Row key={l} l={l}><select className="in mid" aria-label={l}><option>Padrão do site</option></select></Row>) : null}</div>
            <div className="fsec" id="look"><h3>Aparência</h3><div className="lookgrid"><div className="lfs">{colour('bg', 'Cor de fundo')}{colour('text', 'Cor do texto')}{[['tag1', 'Tag 1'], ['tag2', 'Tag 2'], ['type', 'Rótulo das competências']].map(([k, l]) => <label className="fld" key={k}><span className="l">{l}</span><select className="in" value={f.look[k]} onChange={(e) => look(k, e.target.value)}><option value="">{k === 'type' ? 'Nenhum' : 'Nenhuma'}</option>{{tag1: ['Ingresso', 'Gestão', 'Saúde'], tag2: ['Início de carreira', 'Obrigatório'], type: ['Etapas', 'Indicadores', 'Módulos']}[k].map((o) => <option key={o}>{o}</option>)}</select></label>)}</div><Contrast look={f.look} put={look} /></div>
                <div className="imgs">{['Imagem de fundo', 'Imagem do cartão'].map((l) => <div className="fld" key={l}><span className="l">{l}</span><button type="button" className="drop1"><Icon n="upload" />Escolher ou soltar</button></div>)}</div></div></div>
            {effect}
        </Dialog>
    );
};
const Add = ({app, t}) => {
    const [fw, setFw] = useState(t.comps[0] ? COMPS[t.comps[0]].fw : 'ind');
    const [q, setQ] = useState('');
    const [set, setSet] = useState([]);
    const all = Object.values(COMPS).filter((c) => (q ? fold(`${c.name} ${c.idn}`).includes(fold(q)) : c.fw === fw));
    const groups = [...new Set(all.map((c) => `${c.fw}|${c.domain}`))];
    const n = active(t);
    return (
        <Dialog size="tall" title={`Adicionar competências a “${t.name}”`} onClose={app.close} foot={<><Btn onClick={app.close}>Cancelar</Btn><Btn kind="p" disabled={!set.length} onClick={() => app.addComps(t.id, set)}>{set.length ? `Adicionar ${set.length}` : 'Adicionar'}</Btn></>}>
            <div className="b"><div className="two"><label className="find grow"><Icon n="search" /><input data-auto value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar em todas as estruturas" aria-label="Buscar em todas as estruturas" /></label>
                <select className="in mid" aria-label="Estrutura" value={fw} disabled={!!q} onChange={(e) => setFw(e.target.value)}>{Object.entries(FRAMEWORKS).map(([k, v]) => <option key={k} value={k}>{v[0]}</option>)}</select></div>
            <div className="addl">{groups.map((g) => <div key={g}><p className="dom">{q ? `${FRAMEWORKS[g.split('|')[0]][0]} › ` : ''}{g.split('|')[1]}</p>{all.filter((c) => `${c.fw}|${c.domain}` === g).map((c) => { const has = t.comps.includes(c.id); return <label key={c.id} className={`addr ${has ? 'has' : ''}`}><input type="checkbox" disabled={has} checked={has || set.includes(c.id)} onChange={() => setSet(set.includes(c.id) ? set.filter((x) => x !== c.id) : [...set, c.id])} /><span className="sw" style={{background: c.colour}} /><span className="tx"><b>{c.name}</b><small>{c.idn}</small></span><span className="cap1">{has ? 'Já no modelo' : c.courses.length ? plural(c.courses.length, 'curso', 'cursos') : 'Sem curso'}</span></label>; })}</div>)}{all.length ? null : <p className="none">Nenhuma competência com “{q}”.</p>}</div></div>
            {set.length ? <Effect icon="plus">{set.length === 1 ? 'Entra' : 'Entram'} no fim da ordem{n ? ` e ${set.length === 1 ? 'aparece' : 'aparecem'} na hora ${n === 1 ? 'no plano ativo' : `nos ${num(n)} planos ativos`}` : ''}.</Effect> : null}
        </Dialog>
    );
};
/** The competencies hub's own window: what is linked, and what can be. Each change is saved as it is made. */
const Links = ({app, c}) => {
    const comp = COMPS[c];
    const [tab, setTab] = useState(comp.courses.length ? 'on' : 'add');
    const [q, setQ] = useState('');
    const [ask, setAsk] = useState(null);
    const [told, setTold] = useState('');
    const name = (k) => <span className="tx"><CourseLink name={k} onOpen={() => setTold(`No Moodle, “${k}” abriria em outra janela.`)} /><small>{codeOf(k)}</small></span>;
    const users = app.ts.filter((t) => t.comps.includes(c)).length;
    const hit = (k) => fold(k).includes(fold(q));
    const on = comp.courses.filter(hit);
    const free = allCourses().filter((k) => !comp.courses.includes(k) && hit(k));
    return <Dialog size="tall" title={`Cursos e atividades: ${comp.name}`} onClose={app.close} foot={<><span className="cap1 grow" role="status">{told || 'Cada mudança é gravada na hora.'}</span><Btn onClick={app.close}>Fechar</Btn></>}>
        <div className="utabs" role="tablist" aria-label="Cursos">{[['on', 'Vinculados', comp.courses.length], ['add', 'Vincular cursos']].map(([k, l, n]) => <button type="button" role="tab" key={k} aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => { setTab(k); setQ(''); }}>{l} {n === undefined ? null : <small className="num">{n}</small>}</button>)}</div>
        <div className="b"><label className="find"><Icon n="search" /><input data-auto value={q} onChange={(e) => setQ(e.target.value)} placeholder={tab === 'on' ? 'Buscar nos vinculados' : 'Buscar curso'} aria-label={tab === 'on' ? 'Buscar nos vinculados' : 'Buscar curso'} /></label>
            {tab === 'on' ? on.map((k) => <div className="lrow" key={k}>{ask === k ? <><span className="grow">Desvincular “{k}”?</span><Btn kind="sm" onClick={() => setAsk(null)}>Manter</Btn><Btn kind="sm d" onClick={() => { setAsk(null); app.setLink(c, k, false); }}>Desvincular</Btn></>
                : <>{name(k)}<Btn kind="sm" n="plus" aria-label={`Vincular uma atividade de ${k}`} onClick={() => setTold('Na janela do Hub, abre a lista de atividades do curso.')}>Atividade</Btn><select className="ctl sm" aria-label={`Ao concluir ${k}`}><option>Anexar evidência</option><option>Enviar para revisão</option><option>Concluir a competência</option><option>Não fazer nada</option></select><Btn kind="sm" n="x" aria-label={`Desvincular ${k}`} onClick={() => setAsk(k)} /></>}</div>)
                : free.map((k) => <div className="lrow" key={k}>{name(k)}<Btn kind="sm" n="plus" aria-label={`Vincular ${k}`} onClick={() => app.setLink(c, k, true)}>Vincular</Btn></div>)}
            {(tab === 'on' ? on : free).length ? null : <p className="none">{q ? `Nada com “${q}”.` : 'Nenhum curso vinculado.'}</p>}</div>
        {users > 1 ? <Effect icon="globe">O vínculo é da competência: vale nos {users} modelos que a usam.</Effect> : null}</Dialog>;
};
const Move = ({app, t, c}) => {
    const [to, setTo] = useState(t.comps.indexOf(c));
    return <Dialog title={`Mover “${COMPS[c].name}”`} onClose={app.close} foot={<><Btn onClick={app.close}>Cancelar</Btn><Btn kind="p" disabled={to === t.comps.indexOf(c)} onClick={() => { app.close(); app.moveComp(t.id, c, to); }}>Mover</Btn></>}><div className="b"><label className="fld"><span className="l">Posição</span><select className="in" data-auto value={to} onChange={(e) => setTo(+e.target.value)}>{t.comps.map((x, i) => <option key={x} value={i}>{i + 1}. {x === c ? 'Onde está agora' : COMPS[x].name}</option>)}</select></label></div></Dialog>;
};
const Ask = ({app, title, children, act, icon = 'trash', danger = true, run, loss}) => <Dialog title={title} onClose={app.close} foot={<><Btn onClick={app.close} data-auto>Cancelar</Btn><span className="grow" /><Btn kind={danger ? 'danger' : 'p'} n={icon} onClick={run}>{act}</Btn></>}><div className="b">{children}</div>{loss ? <Effect tone="wa" icon="warn">{loss}</Effect> : null}</Dialog>;
const Delete = ({app, t}) => {
    const a = active(t); const d = done(t); const n = a + d;
    const [how, setHow] = useState(null);
    if (!n) { return <Ask app={app} title={`Excluir “${t.name}”?`} act="Excluir modelo" run={() => app.remove(t.id, false)}><p>Ninguém tem um plano deste modelo. As competências continuam nas estruturas.</p></Ask>; }
    return <Ask app={app} title={`Excluir “${t.name}”?`} act={d || how === 'drop' ? `Excluir modelo e ${plural(n, 'plano', 'planos')}` : 'Excluir só o modelo'} run={() => app.remove(t.id, true)} loss={d ? `${plural(n, 'plano não volta', 'planos não voltam')}. ${d === 1 ? 'O concluído perde' : `Os ${num(d)} concluídos perdem`} também o registro da conclusão.` : how === 'drop' ? `${plural(n, 'plano não volta', 'planos não voltam')}.` : null}>
        {d ? <><p>{plural(n, 'pessoa tem', 'pessoas têm')} um plano deste modelo: {a ? `${plural(a, 'ativo', 'ativos')} e ` : ''}{plural(d, 'concluído', 'concluídos')}. <b>Todos são excluídos com ele</b>, e {t.cohorts.length === 1 ? 'a coorte deixa' : `as ${t.cohorts.length} coortes deixam`} de estar vinculada{t.cohorts.length === 1 ? '' : 's'}.</p><p className="sub">Não é possível manter os planos sem o modelo, porque há planos concluídos. As avaliações das competências continuam guardadas.</p><div className="alt"><Icon n="eyeoff" /><span><b>Prefere só parar de usar?</b><small>Ocultar mantém tudo e não cria planos novos.</small></span><Btn onClick={() => { app.close(); app.toggle(t.id); }}>Ocultar</Btn></div></>
            : <div className="ways" role="radiogroup" aria-label="O que fazer com os planos">{[['keep', 'Manter os planos', `${plural(a, 'plano continua', 'planos continuam')} com as pessoas, sem ligação com um modelo.`], ['drop', 'Excluir os planos também', 'As avaliações das competências continuam guardadas.']].map(([k, l, s]) => <label key={k} className={(how ?? 'keep') === k ? 'on' : ''}><input type="radio" name="how" checked={(how ?? 'keep') === k} onChange={() => setHow(k)} /><span><b>{l}</b><small>{s}</small></span></label>)}</div>}</Ask>;
};
const Roles = ({app, t, coh}) => {
    const c = t.cohorts.find((x) => x.name === coh);
    return <Dialog size="tall" title={`Papéis sobre “${coh}”`} onClose={app.close} foot={<Btn onClick={app.close}>Fechar</Btn>}><div className="b">
        <div className="addrole"><label className="fld grow"><span className="l">Pessoa</span><input className="in" data-auto placeholder="Buscar pessoa" /></label><label className="fld"><span className="l">Papel</span><select className="in"><option>Mentoria</option><option>Gestão de área</option></select></label><Btn kind="p" onClick={() => app.addRole(t.id, coh)}>Atribuir</Btn></div>
        {c.roles.length ? <table className="ptab"><thead><tr><th>Pessoa</th><th>Papel</th><th>Alcance</th><th><span className="vh">Ações</span></th></tr></thead><tbody>{c.roles.map(([n, r, w]) => <tr key={n}><td>{n}</td><td>{r}</td><td>{w ? <span className="st in"><i className="spin" />Aplicando</span> : `${c.members} de ${c.members} pessoas`}</td><td className="act"><Btn kind="sm" n="x" onClick={() => app.dropRole(t.id, coh, n)}>Tirar</Btn></td></tr>)}</tbody></table> : <p className="none">Ninguém tem papel sobre esta coorte.</p>}</div>
        <Effect icon="globe">O papel vale para a coorte em todo o site, não só neste modelo.</Effect></Dialog>;
};
const Enrolment = ({app, t}) => {
    const [how, setHow] = useState('cohort');
    const n = app.cpicks.size; const c = t.cohorts.find((x) => x.name === app.cohOf(t));
    if (!c) { return <Dialog title="Inscrever em cursos" onClose={app.close} foot={<Btn onClick={app.close}>Fechar</Btn>}><div className="b"><p>Vincule uma coorte ao modelo primeiro.</p></div></Dialog>; }
    return <Dialog title={`Inscrever “${c.name}” em ${plural(n, 'curso', 'cursos')}`} onClose={app.close} foot={<><Btn onClick={app.close}>Cancelar</Btn><Btn kind="p" onClick={() => app.enrolNow(t.id, how)}>Inscrever</Btn></>}><div className="b">
        <div className="ways" role="radiogroup" aria-label="Como inscrever">{[['cohort', 'Sincronização de coorte', 'Todas entram agora. Quem entrar na coorte depois entra também, e quem sair perde a inscrição, se for essa a regra do site.'], ['self', 'Autoinscrição', 'Só a coorte pode se inscrever, e cada pessoa decide quando.']].map(([k, l, s]) => <label key={k} className={how === k ? 'on' : ''}><input type="radio" name="how" checked={how === k} onChange={() => setHow(k)} /><span><b>{l}</b><small>{s}</small></span></label>)}</div>
        <label className="fld"><span className="l">Papel no curso</span><select className="in mid"><option>Estudante</option><option>Docente sem edição</option></select></label></div>
        <Effect icon="people">{how === 'cohort' ? `${plural(c.members, 'pessoa entra', 'pessoas entram')} em ${plural(n, 'curso', 'cursos')}, em segundo plano. Você pode fechar esta página.` : `${plural(n, 'curso passa', 'cursos passam')} a aceitar inscrição das ${c.members} pessoas da coorte.`}</Effect></Dialog>;
};
const Unenrol = ({app, t}) => {
    const coh = app.cohOf(t); const l = [...app.cpicks];
    const n = (k) => l.filter((c) => t.enrol[coh]?.[c]?.[k]).length;
    const ways = [['cohort', 'Sincronização de coorte'], ['self', 'Autoinscrição']].filter(([k]) => n(k));
    const [how, setHow] = useState(ways[0]?.[0]);
    return <Ask app={app} title={`Tirar a inscrição de “${coh}”?`} act={`Tirar de ${plural(n(how), 'curso', 'cursos')}`} icon="x" run={() => app.unenrol(t.id, how)} loss="Quem entrou por ela perde a inscrição, conforme a regra do método."><div className="ways" role="radiogroup" aria-label="Qual inscrição tirar">{ways.map(([k, w]) => <label key={k} className={how === k ? 'on' : ''}><input type="radio" name="how" checked={how === k} onChange={() => setHow(k)} /><span><b>{w}</b><small>Existe em {n(k)} dos {plural(l.length, 'curso marcado', 'cursos marcados')}</small></span></label>)}</div></Ask>;
};
const IMPORT = [['wait', 'Precisam de uma decisão', [['Mentoria de pares', 'GES-MENT', 'O prazo do arquivo já passou: 30 nov 2026', ['Deixar sem prazo', 'Avançar um ano: 30 nov 2027', 'Manter o daqui: 25 jan 2027'], '3 planos ativos mudam de prazo'], ['Alfabetização inicial', 'ALF-1', '4 das 5 competências existem aqui. Falta ALF-C4', ['Importar só as 4 que existem', 'Não importar'], '']]],
    ['up', 'Mudam modelos que já existem', [['Ingresso docente 2026', 'ING-2026', [['Prazo', '14 jun 2027', '30 jul 2027'], ['Competências', '9', '10, mais “Acessibilidade e inclusão”']], null, '7 planos ativos mudam; 2 concluídos não'], ['Educação inclusiva', 'INC-1', [['Cor de fundo', '#4b5bb0', '#34408a']], null, 'Nenhum plano muda']]],
    ['new', 'Novos', [['Tutoria online', 'TUT-1', '6 competências, todas encontradas aqui', null, ''], ['Educação ambiental', 'AMB-1', '5 competências, todas encontradas aqui', null, '']]], ['no', 'Não podem ser gravados', [['Nome repetido', 'GES-9', 'Duas linhas do arquivo usam o identificador GES-9. Corrija o arquivo', null, '']]], ['same', 'Iguais aos daqui', [['Pedagogia digital', 'DIG-1', 'Nada a mudar', null, '']]]];
const Import = ({app}) => {
    const [step, setStep] = useState(app.dialog.step ?? 'file');
    const [picks, setPicks] = useState({});
    const [off, setOff] = useState(() => new Set());
    const [open, setOpen] = useState(() => new Set(['wait', 'up', 'no']));
    if (step === 'file') {
        return <Dialog title="Importar modelos" onClose={app.close} foot={<><Btn onClick={app.close}>Cancelar</Btn><Btn kind="p" onClick={() => setStep('see')}>Ver o que muda</Btn></>}><div className="b"><button type="button" className="drop1" data-auto><Icon n="upload" />modelos-2027.csv<small>8 modelos</small></button><label className="fld"><span className="l">Onde ficam os modelos novos</span><select className="in"><option>Sistema</option><option>Formação docente / Ingresso</option></select></label><label className="opt"><input type="checkbox" /> Atualizar os modelos que já existem aqui</label><p className="cap1">Nada é gravado neste passo. Separador e codificação foram reconhecidos: ponto e vírgula, UTF-8. <button type="button" className="lk">Mudar</button></p></div></Dialog>;
    }
    const go = IMPORT.flatMap(([k, , l]) => (k === 'same' || k === 'no' ? [] : l.filter(([n]) => !off.has(n) && (k !== 'wait' || (picks[n] !== undefined && !(n === 'Alfabetização inicial' && picks[n] === 1)))).map((x) => x[0])));
    const left = 2 - Object.keys(picks).length;
    if (step === 'end') {
        return <Dialog size="tall" title="Importar modelos: resultado" onClose={app.close} foot={<Btn kind="p" data-auto onClick={app.close}>Fechar</Btn>}><div className="b"><p><b>{plural(go.length, 'modelo gravado', 'modelos gravados')}</b>, {8 - go.length} não.</p><table className="ptab"><tbody>{IMPORT.flatMap(([k, , l]) => l.map(([n]) => <tr key={n}><td>{n}</td><td>{go.includes(n) ? <span className="st ok"><Icon n="tick" s />{k === 'new' || n === 'Alfabetização inicial' ? 'Criado' : 'Atualizado'}</span> : <span className="cap1">{k === 'same' ? 'Já era igual' : k === 'no' ? 'Identificador repetido no arquivo' : 'Ficou de fora'}</span>}</td></tr>))}</tbody></table><p className="cap1">Protótipo: nada mudou de fato.</p></div></Dialog>;
    }
    return <Dialog size="big" title="Importar modelos: o que muda" onClose={app.close} foot={<><Btn onClick={() => setStep('file')}>Voltar</Btn><span className="grow" /><Btn onClick={app.close}>Cancelar</Btn><Btn kind="p" disabled={!go.length} onClick={() => setStep('end')}>Gravar {plural(go.length, 'modelo', 'modelos')}</Btn></>}>
        <div className="b imp">{IMPORT.map(([k, title, l]) => <section key={k}><button type="button" className="fold" aria-expanded={open.has(k)} onClick={() => { const s = new Set(open); if (s.has(k)) { s.delete(k); } else { s.add(k); } setOpen(s); }}><Icon n={open.has(k) ? 'down' : 'right'} s />{k === 'wait' ? <Icon n="warn" /> : null}{title}<span className="v num">{l.length}</span></button>
            {open.has(k) ? l.map(([n, idn, what, ways, eff]) => <div className={`imr ${k}`} key={n}>{k === 'same' || k === 'no' ? <span className="gut" /> : <input type="checkbox" aria-label={`Gravar ${n}`} disabled={k === 'wait' && picks[n] === undefined} checked={!off.has(n) && (k !== 'wait' || picks[n] !== undefined)} onChange={() => { const s = new Set(off); if (s.has(n)) { s.delete(n); } else { s.add(n); } setOff(s); }} />}
                <div className="grow"><b>{n}</b> <span className="cap1">{idn}</span>{typeof what === 'string' ? <p>{what}</p> : <ul className="diff">{what.map(([f, a, b]) => <li key={f}><span>{f}</span><s>{a}</s><Icon n="right" s /><b>{b}</b></li>)}</ul>}
                    {ways ? <div className="ways sm" role="radiogroup" aria-label={`O que fazer com ${n}`}>{ways.map((w, i) => <label key={w} className={picks[n] === i ? 'on' : ''}><input type="radio" name={n} checked={picks[n] === i} onChange={() => setPicks({...picks, [n]: i})} /><span>{w}</span></label>)}</div> : null}{eff ? <p className="cap1 eff"><Icon n="people" s />{eff}</p> : null}</div></div>) : null}</section>)}</div>
        <Effect icon={left ? 'warn' : 'tick'} tone={left ? 'wa' : 'inf'}>{left ? `${plural(left, 'modelo espera', 'modelos esperam')} sua decisão e ${left === 1 ? 'fica' : 'ficam'} de fora se você gravar agora.` : 'Nada foi gravado ainda.'}</Effect></Dialog>;
};
const Compare = ({app}) => {
    const ts = [...app.picks].slice(0, 4).map(app.get);
    const [only, setOnly] = useState(false);
    const all = [...new Set(ts.flatMap((t) => t.comps))].sort((a, b) => COMPS[a].idn.localeCompare(COMPS[b].idn, 'pt-BR', {numeric: true}));
    const shared = all.filter((c) => ts.every((t) => t.comps.includes(c)));
    const rows = only ? all.filter((c) => !shared.includes(c)) : all;
    return <Dialog size="big" title={`Comparar ${ts.length} modelos`} onClose={app.close} foot={<Btn onClick={app.close}>Fechar</Btn>}><div className="wbar tight"><Seg label="Mostrar" value={only} onChange={setOnly} options={[[false, `Todas ${all.length}`], [true, `Só as diferenças ${all.length - shared.length}`]]} /><span className="grow" /><span className="cap1">{plural(shared.length, 'competência em comum', 'competências em comum')}</span></div>
        <div className="cmp"><table className="ptab"><thead><tr><th>Competência</th>{ts.map((t) => <th key={t.id}><span className="sw" style={{background: t.look.bg}} />{t.name}</th>)}</tr></thead><tbody>{rows.map((c) => <tr key={c}><td>{COMPS[c].name}<small>{COMPS[c].idn}</small></td>{ts.map((t) => { const i = t.comps.indexOf(c); return <td key={t.id}>{i < 0 ? <span className="dash"><span aria-hidden="true">–</span><span className="vh">Não tem</span></span> : <span className="yes1 num"><Icon n="tick" s />{i + 1}ª</span>}</td>; })}</tr>)}</tbody></table></div></Dialog>;
};
const BulkDue = ({app}) => {
    const ts = [...app.picks].map(app.get); const n = ts.reduce((s, t) => s + active(t), 0); const old = ts.filter((t) => isPast(t.due)).length;
    const [d, setD] = useState('2027-12-10');
    return <Dialog title={`Mudar o prazo de ${plural(ts.length, 'modelo', 'modelos')}`} onClose={app.close} foot={<><Btn onClick={app.close}>Cancelar</Btn><Btn kind="p" onClick={() => app.bulkDue(new Date(`${d}T12:00`))}>Mudar prazo</Btn></>}><div className="b"><label className="fld"><span className="l">Novo prazo</span><input className="in mid" type="date" data-auto value={d} onChange={(e) => setD(e.target.value)} /></label></div><Effect icon="cal">{plural(n, 'plano ativo muda', 'planos ativos mudam')} de prazo. Os concluídos não mudam.{old ? ` ${plural(old, 'prazo antigo já venceu e não pode', 'prazos antigos já venceram e não podem')} ser restaurado${old === 1 ? '' : 's'}.` : ''}</Effect></Dialog>;
};
const KEYS = [['Na lista de modelos', [['↑ ↓', 'Ir de um a outro'], ['→ ou Enter', 'Abrir e ir às competências'], ['Espaço', 'Marcar'], ['Alt Enter', 'Editar'], ['Delete', 'Excluir, com pergunta']]], ['Nas competências', [['↑ ↓', 'Ir de uma a outra'], ['Alt ↑ ↓', 'Mudar de posição'], ['→', 'Abrir os cursos'], ['←', 'Voltar à lista'], ['Delete', 'Tirar do modelo']]],
    ['Em qualquer item', [['Shift F10', 'Abrir o menu'], ['Ctrl Z', 'Desfazer'], ['F8', 'Próximo achado da verificação'], ['?', 'Esta lista']]]];
const KeysWin = ({app}) => <Dialog size="tall" title="Atalhos de teclado" onClose={app.close} foot={<Btn onClick={app.close} data-auto>Fechar</Btn>}><div className="b keyl">{KEYS.map(([g, l]) => <section key={g}><h3>{g}</h3>{l.map(([k, w]) => <p key={k}><span>{w}</span><Keys k={k.split(' ')} /></p>)}</section>)}</div></Dialog>;
const Pick1 = ({app, t, kind}) => <Dialog title={kind === 'cohort' ? `Vincular coorte a “${t.name}”` : `Atribuir “${t.name}” a alguém`} onClose={app.close} foot={<><Btn onClick={app.close}>Cancelar</Btn><Btn kind="p" disabled={!!shut(t)} onClick={() => (kind === 'cohort' ? app.addCohort(t.id) : (app.close(), app.say('Plano atribuído. Neste protótipo, a lista não muda.')))}>{kind === 'cohort' ? 'Vincular' : 'Atribuir'}</Btn></>}><div className="b"><label className="fld"><span className="l">{kind === 'cohort' ? 'Coorte' : 'Pessoa'}</span><input className="in" data-auto defaultValue={kind === 'cohort' ? 'Equipe da biblioteca' : 'Valéria Pires'} /></label>{kind === 'cohort' ? <p className="cap1">12 pessoas, 3 já têm um plano deste modelo.</p> : null}</div>
    {shut(t) ? <Effect tone="wa" icon="warn">{shut(t)[0]}</Effect> : kind === 'cohort' ? <Effect icon="people">9 pessoas recebem um plano em alguns minutos. Quem entrar na coorte depois também recebe.</Effect> : null}</Dialog>;

/** Over a form with something typed: every way out but the button means "stay". */
export const Leaving = ({app}) => (app.leaving ? <Ask app={{close: () => app.setLeaving(false)}} title="Sair sem salvar?" act="Sair sem salvar" icon="x" run={() => { app.setLeaving(false); app.close(); }}><p>O que você mudou no modelo se perde.</p></Ask> : null);
export const Windows = ({app}) => {
    const d = app.dialog;
    if (!d) { return null; }
    const t = d.t ? app.get(d.t) : null;
    const p = t && d.p ? t.people.find((x) => x.id === d.p) : null;
    switch (d.kind) {
        case 'edit': return <Edit app={app} t={t} />;
        case 'add': return <Add app={app} t={t} />;
        case 'links': return <Links app={app} c={d.c} />;
        case 'move': return <Move app={app} t={t} c={d.c} />;
        case 'comp': return <Dialog title={`Editar “${COMPS[d.c].name}”`} onClose={app.close} foot={<><Btn onClick={app.close}>Cancelar</Btn><Btn kind="p" onClick={app.close}>Salvar mudanças</Btn></>}><div className="b"><p>Aqui abre o mesmo formulário da aba Competências, para quem pode editar a estrutura.</p></div><Effect icon="globe">A mudança vale em todos os modelos e cursos que usam a competência.</Effect></Dialog>;
        case 'delete': return <Delete app={app} t={t} />;
        case 'roles': return <Roles app={app} t={t} coh={d.coh} />;
        case 'enrol': return <Enrolment app={app} t={t} />;
        case 'import': return <Import app={app} />;
        case 'compare': return <Compare app={app} />;
        case 'due': return <BulkDue app={app} />;
        case 'keys': return <KeysWin app={app} />;
        case 'cohort': case 'person': return <Pick1 app={app} t={t} kind={d.kind} />;
        case 'unenrol': return <Unenrol app={app} t={t} />;
        case 'courses': return <Dialog title={`Cursos de “${COMPS[d.c].name}”`} onClose={app.close} foot={<Btn onClick={app.close} data-auto>Fechar</Btn>}><div className="b"><label className="find"><Icon n="search" /><input placeholder="Buscar curso" aria-label="Buscar curso" /></label><ul className="list">{COMPS[d.c].courses.map((k) => <li key={k}><CourseLink name={k} onOpen={() => undefined} /><span className="m">{codeOf(k)}</span></li>)}</ul></div></Dialog>;
        case 'unlink': return <Ask app={app} danger={false} icon="unlink" title={`Desvincular o plano de ${p.name}?`} act="Desvincular" run={() => app.dropPlan(t.id, p.id, 'Plano desvinculado.')} loss="Não há como vincular de novo."><p>{p.name.split(' ')[0]} fica com uma cópia do plano como está hoje. Mudanças no modelo deixam de chegar nela.</p></Ask>;
        case 'dropplan': return <Ask app={app} title={`Excluir o plano de ${p.name}?`} act="Excluir plano" run={() => app.dropPlan(t.id, p.id, 'Plano excluído.')} loss={p.done ? 'O registro da conclusão se perde e não volta.' : null}><p>As avaliações das competências continuam guardadas.</p>{p.from ? <p><b>O plano pode voltar sozinho</b>, porque {p.name.split(' ')[0]} está na coorte “{p.from}”. {p.done ? 'Para que não volte, tire a pessoa da coorte.' : 'Para que não volte, desvincule em vez de excluir.'}</p> : null}</Ask>;
        case 'uncohort': return <Ask app={app} danger={false} icon="unlink" title={`Desvincular a coorte “${d.coh}”?`} act="Desvincular coorte" run={() => app.dropCohort(t.id, d.coh)}><p>Os planos já criados continuam com as pessoas. Quem entrar na coorte depois não recebe mais este.</p><p>Se você a vincular de novo, quem teve o plano excluído volta a receber um.</p></Ask>;
        default: return null;
    }
};
