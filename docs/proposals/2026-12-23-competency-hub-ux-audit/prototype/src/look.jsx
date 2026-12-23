import {React, useMemo, useState} from './vendor.js';
import {LOOKS} from './data.js';
import {plural} from './model.js';
import {AA, AAA, hex, ratio, say, suggest, verdict} from './contrast.js';
import {Btn, Dialog, IB, Icon} from './ui.jsx';

const LABELS = {bg: 'Cor de fundo', text: 'Cor do texto', tag1: 'Tag 1', tag2: 'Tag 2', type: 'Rótulo das competências'};
const FIELDS = ['bg', 'text', 'tag1', 'tag2', 'type'];
/** What a competency ends up with: its own value where the field is left as it is. */
const after = (look, choices, k) => ({keep: look[k], clear: '', set: k === 'bg' || k === 'text' ? hex(choices[k].value) : choices[k].value})[choices[k].mode];
export const startLook = (look) => Object.fromEntries(FIELDS.map((k) => [k, look ? {mode: 'set', value: look[k]} : {mode: 'keep', value: ''}]));
/** Only what was changed: a field left as it is is not in the patch. */
export const lookPatch = (choices) => Object.fromEntries(FIELDS.filter((k) => choices[k].mode !== 'keep')
    .map((k) => [k, choices[k].mode === 'clear' ? '' : k === 'bg' || k === 'text' ? hex(choices[k].value) : choices[k].value]));

const Colour = ({k, choice, bulk, onChange}) => {
    const bad = choice.mode === 'set' && choice.value && !hex(choice.value);
    const box = choice.mode === 'set' ? (
        <span className="colour">
            <input type="color" aria-label={`${LABELS[k]}: abrir o seletor de cores`} value={hex(choice.value) || '#ffffff'} onChange={(e) => onChange({mode: 'set', value: e.target.value})} />
            <input className="in" type="text" aria-label={`${LABELS[k]} em hexadecimal`} aria-invalid={bad || undefined} placeholder="#0f6cbf" value={choice.value} onChange={(e) => onChange({mode: 'set', value: e.target.value})} />
            {bulk || !choice.value ? null : <IB n="x" label={`Tirar a ${LABELS[k].toLowerCase()}`} onClick={() => onChange({mode: 'set', value: ''})} />}
        </span>
    ) : null;
    return (
        <div className="lf">
            {bulk ? (
                <label className="fld"><span className="l">{LABELS[k]}</span>
                    <select className="in" value={choice.mode} onChange={(e) => onChange({mode: e.target.value, value: choice.value || (k === 'bg' ? '#0b5cad' : '#ffffff')})}>
                        <option value="keep">Deixar como está</option><option value="set">Definir uma cor</option><option value="clear">Limpar</option></select></label>
            ) : <span className="l">{LABELS[k]}</span>}
            {box}
            {bad ? <p className="bad">Use uma cor como #0f6cbf.</p> : null}
        </div>
    );
};
const Pick = ({k, choice, bulk, onChange}) => (
    <label className="fld"><span className="l">{LABELS[k]}</span>
        <select className="in" value={choice.mode === 'set' ? `=${choice.value}` : choice.mode} onChange={(e) => onChange(e.target.value[0] === '=' ? {mode: 'set', value: e.target.value.slice(1)} : {mode: e.target.value, value: ''})}>
            {bulk ? <><option value="keep">Deixar como está</option><option value="clear">Limpar</option></> : <option value="=">{k === 'type' ? 'Nenhum' : 'Nenhuma'}</option>}
            {LOOKS[k].map((o) => <option key={o} value={`=${o}`}>{o}</option>)}</select></label>
);

/**
 * The accessibility panel. For one competency it measures its pair; for many, each one's pair as it would be saved,
 * which is what a colour changed alone needs: it meets a different second colour in each of them.
 */
export const Contrast = ({pairs, choices, onApply}) => {
    const both = pairs.map((p) => ({...p, r: ratio(p.bg, p.text)})).filter((p) => p.r !== null).sort((a, b) => a.r - b.r);
    const many = pairs.length > 1;
    const head = <div className="ct"><b>Contraste de acessibilidade</b><span className="st">WCAG 2.2</span></div>;
    if (!both.length) {
        return <section className="contrast" aria-label="Contraste de acessibilidade">{head}<p className="cap1">{many ? 'Nenhuma das marcadas tem as duas cores.' : 'Escolha as duas cores para medir.'}</p></section>;
    }
    const low = both[0];
    const [tone, word, icon] = verdict(low.r);
    const count = (min) => both.filter((p) => p.r >= min).length;
    const badge = (name, min) => {
        const n = count(min);
        return <div className={`cb ${n === both.length ? 'ok' : 'da'}`}><Icon n={n === both.length ? 'tick' : 'x'} /><span><b>{name}</b><small>{many ? `${n} de ${both.length} passam` : `mín. ${say(min)}`}</small></span></div>;
    };
    const tips = low.r >= AA ? [] : [['text', 'Trocar a cor do texto', 'bg'], ['bg', 'Trocar a cor de fundo', 'text']]
        .filter(([k]) => choices[k].mode === 'set' && hex(choices[k].value))
        .map(([k, label, other]) => ({k, label, to: suggest(choices[k].value, both.map((p) => p[other]))})).filter((t) => t.to);
    const free = ['text', 'bg'].some((k) => choices[k].mode === 'set');
    return (
        <section className="contrast" aria-label="Contraste de acessibilidade">
            {head}
            <div className="cr" aria-live="polite"><span><strong className="num">{say(low.r)}</strong><small>{many ? `A menor das ${both.length}: ${low.name}` : 'Razão de contraste'}</small></span>
                <span className={`st ${tone}`}><Icon n={icon} s />{word}</span></div>
            <div className="cbs">{badge('WCAG AA', AA)}{badge('WCAG AAA', AAA)}</div>
            {many ? (
                <ul className="cl" aria-label="Como fica cada uma">{both.map((p) => (
                    <li key={p.id}><span className="cprev" style={{background: p.bg, color: p.text}}>{p.name}</span><span className={`num ${p.r < AA ? 'low' : ''}`}>{p.r < AA ? <Icon n="warn" s /> : null}{say(p.r)}</span></li>
                ))}</ul>
            ) : null}
            {tips.length ? (
                <div className="csug"><b>Sugestões para {many ? 'todas atingirem' : 'atingir'} {say(AA)}</b>{tips.map((t) => (
                    <div className="cs" key={t.k}><span className="chip big" style={{background: t.to.colour}} /><span className="grow">{t.label}<small className="num">{t.to.colour} · {say(t.to.worst)}</small></span>
                        <Btn kind="p" aria-label={`Aplicar: ${t.label}, ${t.to.colour}`} onClick={() => onApply(t.k, t.to.colour)}>Aplicar</Btn></div>
                ))}</div>
            ) : low.r < AA ? <p className="cap1">{free ? 'Nenhum tom dessa cor serve para todas. Mude também a outra, ou marque menos competências.' : 'Defina uma das cores para receber sugestões.'}</p> : null}
        </section>
    );
};

/** The fields of the form's appearance section, with the panel beside them: one competency, or many at once. */
export const LookFields = ({nodes, choices, setChoices}) => {
    const bulk = nodes.length > 1;
    const put = (k) => (c) => setChoices({...choices, [k]: c});
    const pairs = nodes.map((n) => ({id: n.id, name: n.name || 'Nova competência', bg: after(n.look, choices, 'bg'), text: after(n.look, choices, 'text')}));
    return (
        <div className="lookgrid">
            <div className="lfs">
                <Colour k="bg" choice={choices.bg} bulk={bulk} onChange={put('bg')} /><Colour k="text" choice={choices.text} bulk={bulk} onChange={put('text')} />
                <Pick k="tag1" choice={choices.tag1} bulk={bulk} onChange={put('tag1')} /><Pick k="tag2" choice={choices.tag2} bulk={bulk} onChange={put('tag2')} />
                <Pick k="type" choice={choices.type} bulk={bulk} onChange={put('type')} />
            </div>
            <Contrast pairs={pairs} choices={choices} onApply={(k, v) => put(k)({mode: 'set', value: v})} />
        </div>
    );
};

export const LookDialog = ({app, ids}) => {
    const nodes = ids.map((id) => app.doc.nodes[id]);
    const bulk = nodes.length > 1;
    const first = useMemo(() => startLook(bulk ? null : nodes[0].look), []);
    const [choices, setChoices] = useState(first);
    const bad = ['bg', 'text'].some((k) => choices[k].mode === 'set' && choices[k].value && !hex(choices[k].value));
    const same = JSON.stringify(choices) === JSON.stringify(first);
    return (
        <Dialog size="look" title={bulk ? `Definir aparência de ${nodes.length} competências` : `Aparência de “${nodes[0].name}”`} onClose={app.close}
            foot={<><Btn onClick={app.close}>Cancelar</Btn><Btn kind="p" disabled={bad || same} onClick={() => app.lookNow(ids, lookPatch(choices))}>{bulk ? `Aplicar às ${nodes.length}` : 'Salvar'}</Btn></>}>
            <div className="b">
                {bulk ? <p className="cap1">Um campo deixado como está mantém o valor de cada competência.</p> : null}
                <LookFields nodes={nodes} choices={choices} setChoices={setChoices} />
                <p className="cap1">{bulk ? 'As imagens são de cada competência e ficam no formulário completo.' : <>As imagens de fundo e do cartão ficam no formulário completo. <button type="button" className="lk" onClick={() => app.edit(ids[0])}>Abrir o formulário</button></>}</p>
            </div>
        </Dialog>
    );
};
