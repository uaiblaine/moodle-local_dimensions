// The prototype's sample data: the HUBUX framework of the audit, and a generated one of 2,008 competencies.
export const ROOT = 'root';
export const LIMIT = 5;
export const KINDS = [['cursos', 'Cursos', 'curso', 'cursos'], ['atividades', 'Atividades', 'atividade', 'atividades'],
    ['modelos', 'Modelos', 'modelo de plano', 'modelos de plano']];
export const COLOURS = ['#0b5cad', '#1d7a46', '#8a4b00', '#7a1f8a', '#a3203a', '#00687a', '#5b5f00', '#4b3fae'];

export const LOOKS = {tag1: ['Obrigatória', 'Eletiva', 'Complementar'], tag2: ['Básico', 'Intermediário', 'Avançado'],
    type: ['Atividades', 'Aulas', 'Ciclos', 'Etapas', 'Módulos', 'Níveis', 'Períodos', 'Unidades']};
export const TAXONOMIES = ['Comportamento', 'Competência', 'Conceito', 'Domínio', 'Indicador', 'Nível', 'Resultado', 'Prática', 'Proficiência', 'Habilidade', 'Valor'];
export const NO_LOOK = {bg: '', text: '', tag1: '', tag2: '', type: ''};
export const FRAMEWORKS = [
    {key: 'small', name: 'Competências digitais docentes', idn: 'HUBUX', count: 43, visible: true, used: true},
    {key: 'large', name: 'S0LOAD: 2.008 competências', idn: 'S0LOAD', count: 2008, visible: true, used: true},
    {key: 'old', name: 'Competências digitais 2021', idn: 'HUBUX-2021', count: 12, visible: false, used: false},
].map((f) => ({desc: f.key === 'small' ? 'Referencial interno para docentes, revisto a cada ano.' : '', scale: 'Escala padrão de competência', levels: ['Domínio', 'Competência', 'Indicador', 'Indicador'], ...f}));

const TREE = [
    ['1', 'Envolvimento profissional', [
        ['1.1', 'Comunicação institucional', ['Usa canais oficiais com estudantes e famílias', 'Adapta a mensagem ao público']],
        ['1.2', 'Colaboração profissional', ['Compartilha materiais com a equipe', 'Participa de comunidades de prática']],
        ['1.3', 'Prática reflexiva', []],
        ['1.4', 'Desenvolvimento profissional contínuo', ['Planeja a própria formação']]]],
    ['2', 'Recursos digitais', [
        ['2.1', 'Seleção de recursos', ['Avalia a confiabilidade da fonte', 'Verifica a licença de uso', 'Considera a acessibilidade']],
        ['2.2', 'Criação e modificação', ['Produz materiais próprios', 'Remixa recursos abertos']],
        ['2.3', 'Gestão, proteção e compartilhamento', ['Protege dados pessoais dos estudantes']]]],
    ['3', 'Ensino e aprendizagem', [
        ['3.1', 'Ensino', ['Planeja a mediação', 'Orquestra atividades síncronas e assíncronas']],
        ['3.2', 'Orientação', ['Acompanha o progresso individual']],
        ['3.3', 'Aprendizagem colaborativa', ['Propõe trabalho em grupo com papéis claros', 'Avalia a contribuição de cada pessoa']],
        ['3.4', 'Aprendizagem autorregulada', []]]],
    ['4', 'Avaliação', [
        ['4.1', 'Estratégias de avaliação', ['Combina avaliação formativa e somativa', 'Define critérios antes da atividade']],
        ['4.2', 'Análise de evidências', ['Lê relatórios de participação']],
        ['4.3', 'Feedback e planejamento', ['Dá devolutiva em até uma semana', 'Ajusta o plano a partir dos dados']]]],
    ['5', 'Empoderamento dos estudantes', [
        ['5.1', 'Acessibilidade e inclusão', ['Oferece alternativas textuais']],
        ['5.2', 'Diferenciação e personalização', []]]],
];
const THEMES = ['Introdução à docência digital', 'Autoria de materiais abertos', 'Mediação em ambientes virtuais',
    'Avaliação formativa na prática', 'Acessibilidade em materiais didáticos', 'Proteção de dados na escola',
    'Metodologias ativas', 'Letramento digital', 'Direitos autorais e licenças', 'Curadoria de conteúdo'];
const PLANS = ['Trilha de ingresso docente', 'Autoria e curadoria', 'Avaliação para coordenadores', 'Formação de tutores',
    'Docência no ensino médio', 'Recomposição de aprendizagens', 'Educação inclusiva'];
const USES = {'1.1': [4, 2, 1], '1.2': [7, 3, 1], '2.1': [38, 12, 3], '2.2': [5, 2, 1], '2.3': [1, 1, 1], '3.1': [22, 6, 2],
    '3.3': [3, 0, 0], '4.1': [9, 4, 1], '4.2': [0, 0, 1], '4.3': [2, 2, 7], '5.1': [6, 5, 1], '2.1.1': [2, 1, 0], '2.1.2': [4, 2, 0],
    '2.1.3': [1, 1, 0]};
const LEVELS = ['Domínio', 'Competência', 'Indicador', 'Indicador'];

const uses = (key) => {
    const [courses, activities, plans] = USES[key] || [0, 0, 0];
    return {
        cursos: Array.from({length: courses}, (_, i) => ({
            name: THEMES[i % THEMES.length] + (i < THEMES.length ? '' : `, turma ${Math.floor(i / THEMES.length) + 1}`),
            code: `FORM-${String(101 + i)}`, extra: 24 + ((i * 17) % 90)})),
        atividades: Array.from({length: activities}, (_, i) => ({
            name: ['Fórum de abertura', 'Análise de caso', 'Questionário final', 'Produção em grupo'][i % 4] + ` ${Math.floor(i / 4) + 1}`,
            code: THEMES[(i * 3) % THEMES.length], extra: ['Fórum', 'Tarefa', 'Questionário', 'Tarefa'][i % 4]})),
        modelos: Array.from({length: plans}, (_, i) => ({name: PLANS[i], code: i % 3 === 2 ? 'Oculto' : 'Visível', extra: 4 + i})),
    };
};
const make = (nodes, id, name, idn, parent, depth, colour) => {
    nodes[id] = {id, name, idn, parent, kids: [], colour, level: LEVELS[depth - 1] || 'Indicador', rule: null, use: uses(id), look: {...NO_LOOK, bg: colour, text: '#ffffff', type: depth < 3 ? 'Unidades' : ''},
        desc: `O que se espera da pessoa em “${name}”, e como isso se observa.`};
    nodes[parent].kids.push(id);
};
export const rootOf = (name, idn) => ({[ROOT]: {look: NO_LOOK, id: ROOT, name, idn, parent: null, kids: [], level: 'Estrutura', use: uses(''), rule: null, desc: ''}});

export const small = () => {
    const nodes = rootOf('Competências digitais docentes', 'HUBUX');
    TREE.forEach(([d, dname, comps], i) => {
        make(nodes, d, dname, `HUBUX-${d}`, ROOT, 1, COLOURS[i]);
        comps.forEach(([c, cname, inds]) => {
            make(nodes, c, cname, `HUBUX-${c}`, d, 2, COLOURS[i]);
            inds.forEach((name, n) => make(nodes, `${c}.${n + 1}`, name, `HUBUX-${c}.${n + 1}`, c, 3, COLOURS[i]));
        });
    });
    nodes['1.1'].rule = {type: 'all', out: 'evidence'};
    nodes['2'].rule = {type: 'all', out: 'recommend'};
    nodes['4.1'].rule = {type: 'all', out: 'complete'};
    nodes['2.1'].rule = {type: 'points', out: 'complete', base: 5, points: {'2.1.1': [3, true], '2.1.2': [2, false], '2.1.3': [2, false]}};
    // Some colours a person would find hard to read, for the contrast panel to measure.
    [['3.2', '#c98a2b', '#ffffff'], ['4.3', '#b97fd0', '#ffffff'], ['3.3', '#4fae86', '#ffffff']].forEach(([id, bg, text]) => { nodes[id].look = {...nodes[id].look, bg, text}; nodes[id].colour = bg; });
    return {nodes, rel: [['1.2', '3.3'], ['2.3', '5.1'], ['3.2', '4.2'], ['3.3', '4.3'], ['2.1', '5.1']], next: 1};
};
/** A framework of years ago, hidden. */
export const old = () => {
    const nodes = rootOf('Competências digitais 2021', 'HUBUX-2021');
    [['1', 'Letramento digital', ['Busca e avaliação', 'Comunicação', 'Segurança']], ['2', 'Criação de conteúdo', ['Texto e imagem', 'Vídeo', 'Direitos autorais']], ['3', 'Resolução de problemas', ['Suporte básico', 'Aprender com tecnologia', 'Ensinar colegas']]].forEach(([d, name, kids], i) => {
        make(nodes, `o${d}`, name, `DIG21-${d}`, ROOT, 1, COLOURS[i + 4]);
        kids.forEach((k, n) => make(nodes, `o${d}.${n + 1}`, k, `DIG21-${d}.${n + 1}`, `o${d}`, 2, COLOURS[i + 4]));
    });
    return {nodes, rel: [], next: 1};
};
export const large = () => {
    const nodes = rootOf('S0LOAD: 2.008 competências', 'S0LOAD');
    for (let d = 1; d <= 8; d++) {
        make(nodes, `d${d}`, `Domínio ${d}`, `S0-${d}`, ROOT, 1, COLOURS[d - 1]);
        for (let c = 1; c <= 10; c++) {
            make(nodes, `d${d}.${c}`, `Competência ${d}.${c}`, `S0-${d}.${c}`, `d${d}`, 2, COLOURS[d - 1]);
            for (let i = 1; i <= 24; i++) {
                make(nodes, `d${d}.${c}.${i}`, `Indicador ${d}.${c}.${i}`, `S0-${d}.${c}.${i}`, `d${d}.${c}`, 3, COLOURS[d - 1]);
            }
        }
    }
    const rel = Array.from({length: 40}, (_, n) => [`d${1 + (n % 8)}.${1 + (n % 10)}`, `d${8 - ((n * 3) % 8)}.${10 - (n % 10)}`])
        .filter(([a, b]) => a !== b);
    return {nodes, rel, next: 1};
};
