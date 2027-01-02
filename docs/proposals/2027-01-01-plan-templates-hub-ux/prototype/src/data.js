// Sample data: invented templates, people and courses. Nothing here comes from a site.
export const TODAY = new Date(2027, 0, 4);
const FW = {ind: ['Padrões de ingresso docente', 'PID'], val: ['Valores e conduta profissional', 'VAL'], dig: ['Competências digitais docentes', 'CDD'], sau: ['Padrões clínicos', 'CLI'], op: ['Operação segura', 'OPS']};
export const FRAMEWORKS = FW;
// id: [name, ID number, framework, domain, colour, courses, activities, description]
const C = {
    a1: ['Conhece políticas e rotinas da escola', 'PID-1.1', 'ind', 'Escola e comunidade', '#1d7a46', ['Boas-vindas à escola', 'Políticas da escola'], 3, 'Conhece as políticas de conduta, avaliação e proteção, e sabe a quem recorrer.'],
    a2: ['Constrói relações de trabalho', 'PID-1.2', 'ind', 'Escola e comunidade', '#1d7a46', ['Boas-vindas à escola', 'Trabalho em equipe'], 2, 'Trabalha com colegas, coordenação e equipe de apoio.'],
    a3: ['Conduz a turma com consistência', 'PID-2.1', 'ind', 'Sala de aula', '#0b5cad', ['Gestão de sala de aula'], 4, 'Combina regras claras com rotinas que a turma reconhece.'],
    a4: ['Planeja aulas eficazes', 'PID-2.2', 'ind', 'Sala de aula', '#0b5cad', ['Planejamento de aulas'], 5, 'Define o que se espera aprender e escolhe atividades que levam até lá.'],
    a5: ['Trabalha com as famílias', 'PID-1.3', 'ind', 'Escola e comunidade', '#1d7a46', ['Trabalho em equipe', 'Conversas com famílias'], 1, 'Mantém contato claro e respeitoso com as famílias.'],
    a6: ['Reflete sobre a prática', 'PID-3.1', 'ind', 'Desenvolvimento', '#8a4b00', ['Observação de aulas'], 2, 'Usa a observação e o retorno para ajustar a própria prática.'],
    a7: ['Define metas profissionais', 'PID-3.2', 'ind', 'Desenvolvimento', '#8a4b00', [], 0, 'Combina metas com a mentoria e revisa a cada etapa.'],
    v1: ['Mantém limites profissionais', 'VAL-1', 'val', 'Conduta', '#7a1f8a', ['Políticas da escola'], 1, 'Reconhece e respeita os limites da relação com estudantes.'],
    v2: ['Trata cada estudante com dignidade', 'VAL-2', 'val', 'Conduta', '#7a1f8a', ['Gestão de sala de aula'], 1, 'Age com respeito e sem discriminação.'],
    d1: ['Seleção de recursos digitais', 'CDD-2.1', 'dig', 'Recursos digitais', '#00717f', ['Recursos abertos', 'Planejamento de aulas', 'Curadoria digital', 'Direitos autorais', 'Bibliotecas escolares', 'Vídeo na sala de aula', 'Oficina de recursos'], 3, 'Escolhe recursos adequados ao objetivo e ao grupo.'],
    d2: ['Criação e modificação', 'CDD-2.2', 'dig', 'Recursos digitais', '#00717f', ['Recursos abertos'], 2, 'Cria e adapta recursos respeitando licenças.'],
    d3: ['Estratégias de avaliação', 'CDD-4.1', 'dig', 'Avaliação', '#a3203a', ['Avaliação formativa'], 4, 'Combina formas de avaliar ao longo do percurso.'],
    d4: ['Retorno e planejamento', 'CDD-4.3', 'dig', 'Avaliação', '#a3203a', ['Avaliação formativa', 'Observação de aulas'], 2, 'Dá retorno que a pessoa consegue usar.'],
    d5: ['Acessibilidade e inclusão', 'CDD-5.1', 'dig', 'Estudantes', '#4b5bb0', [], 0, 'Garante que todos possam participar.'],
    s1: ['Higienização e segurança', 'CLI-1', 'sau', 'Cuidado', '#0b5cad', ['Segurança do paciente'], 2, ''],
    s2: ['Comunicação com a equipe', 'CLI-2', 'sau', 'Cuidado', '#0b5cad', ['Segurança do paciente'], 1, ''],
    s3: ['Administração de medicamentos', 'CLI-3', 'sau', 'Cuidado', '#0b5cad', [], 0, ''],
    o1: ['Equipamento de proteção', 'OPS-1', 'op', 'Segurança', '#8a4b00', [], 0, ''], o2: ['Bloqueio de energia', 'OPS-2', 'op', 'Segurança', '#8a4b00', [], 0, ''], o3: ['Trabalho em altura', 'OPS-3', 'op', 'Segurança', '#8a4b00', [], 0, ''],
};
export const COMPS = Object.fromEntries(Object.entries(C).map(([id, [name, idn, fw, domain, colour, courses, acts, desc]]) => [id, {id, name, idn, fw, domain, colour, courses, acts, desc}]));
/** Courses a competency may still be linked to, beside those of the others. */
const MORE = ['Metas e portfólio, turma A', 'Metas e portfólio, turma B', 'Acessibilidade na prática', 'Equipamentos de proteção', 'Trabalho seguro', 'Farmacologia básica'];
export const allCourses = () => [...new Set([...Object.values(COMPS).flatMap((c) => c.courses), ...MORE])].sort((a, b) => a.localeCompare(b, 'pt-BR'));
/** Another guided start begins from the links as they were. */
export const resetLinks = () => Object.entries(C).forEach(([id, c]) => { COMPS[id].courses = c[5]; });
/** A course's short name: the initials of its words and a number of its own. */
export const codeOf = (k) => { const w = fold(k).toUpperCase().replace(/[^A-Z ]/g, '').split(' ').filter((x) => x.length > 2 || /^[AB]$/.test(x)); return `${w.length > 1 ? w.map((x) => x[0]).join('') : w[0].slice(0, 3)}-${100 + [...k].reduce((n, c) => (n * 7 + c.charCodeAt(0)) % 900, 0)}`; };
const NAMES = ['Ana Beatriz Lopes', 'Bruno Carvalho', 'Carla Menezes', 'Diego Farias', 'Elisa Prado', 'Fábio Nunes', 'Gabriela Souza', 'Henrique Dias', 'Iara Monteiro', 'João Pedro Reis', 'Karina Alves', 'Lucas Teixeira',
    'Marina Costa', 'Nelson Braga', 'Olívia Ramos', 'Paulo Serra', 'Queila Matos', 'Rafael Lima', 'Sofia Azevedo', 'Tiago Rocha', 'Úrsula Pinto'];
const people = (active, done, cohort) => {
    const n = active + done;
    const ends = new Set(Array.from({length: done}, (x, k) => Math.floor((k + 0.6) * (n / done))));
    return NAMES.slice(0, n).map((name, i) => ({id: `p${i}`, name, mail: `${fold(name.split(' ')[0])}@exemplo.org`, done: ends.has(i), from: cohort && i !== 5 ? cohort : ''}));
};
const T = (id, name, idn, ctx, bg, due, comps, active, done, cohort, more = {}) => ({id, name, idn, ctx, due: due ? new Date(...due) : null, comps, visible: true,
    look: {bg, text: '#ffffff', tag1: '', tag2: '', type: ''}, view: 'Panorama do plano', desc: '', people: people(active, done, cohort), cohorts: cohort ? [{name: cohort, members: active + done, roles: more.roles ?? []}] : [], enrol: {}, ...more});
/** What a course is, for whoever looks at its enrolments: its category, hidden or not, and whether this person may configure it. */
export const COURSES = {'Conversas com famílias': {hidden: true}, 'Observação de aulas': {locked: true}};
export const CONTEXTS = [['all', 'Todo o site'], ['Sistema', 'Sistema'], ['Formação docente / Ingresso', 'Ingresso'], ['Formação docente / Gestão', 'Gestão'], ['Saúde / Enfermagem', 'Enfermagem']];
export const templates = () => [
    T('t1', 'Ingresso docente 2026', 'ING-2026', 'Formação docente / Ingresso', '#5b2a86', [2027, 5, 14], ['a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7', 'v1', 'v2'], 7, 2, 'Novos docentes 2026', {desc: 'Os dois primeiros anos como docente: os padrões a alcançar, os cursos que ajudam e a revisão da mentoria em cada etapa.',
        look: {bg: '#5b2a86', text: '#ffffff', tag1: 'Ingresso', tag2: 'Início de carreira', type: 'Etapas'}, roles: [['Rita Moura', 'Mentoria'], ['Nádia Rahal', 'Mentoria']],
        cohorts: [{name: 'Novos docentes 2026', members: 8, roles: [['Rita Moura', 'Mentoria'], ['Nádia Rahal', 'Mentoria']]}, {name: 'Docentes substitutos', members: 12, missing: 12, roles: []}],
        enrol: {'Novos docentes 2026': {'Boas-vindas à escola': {cohort: 'on'}, 'Políticas da escola': {cohort: 'on'}, 'Gestão de sala de aula': {cohort: 'on', self: 'on'}, 'Trabalho em equipe': {cohort: 'off'}, 'Observação de aulas': {self: 'on'}}}}),
    T('t2', 'Primeiros 90 dias', 'ING-90', 'Formação docente / Ingresso', '#00717f', [2026, 10, 16], ['a1', 'a2', 'v1', 'v2', 'a7'], 0, 9, 'Novos docentes 2026', {view: 'Trilha da competência', desc: 'O que toda pessoa nova precisa conhecer até o fim do primeiro trimestre.'}),
    T('t3', 'Coordenação pedagógica', 'GES-COORD', 'Formação docente / Gestão', '#0b5cad', [2027, 7, 13], ['a2', 'a6', 'd3', 'd4', 'v1'], 6, 1, 'Coordenação 2027', {desc: 'Para quem assume a coordenação de uma área.'}),
    T('t4', 'Mentoria de pares', 'GES-MENT', 'Formação docente / Gestão', '#8a4b00', [2027, 0, 25], ['a2', 'a6', 'a7', 'd4'], 3, 1, '', {}),
    T('t5', 'Liderança escolar', '', 'Formação docente / Gestão', '#1d2125', [2027, 4, 15], ['a2', 'a6', 'v1'], 0, 0, 'Coordenação 2027', {visible: false}),
    T('t6', 'Avaliação da aprendizagem', 'AVA-1', 'Sistema', '#a3203a', [2027, 3, 15], ['d3', 'd4', 'a4'], 6, 0, 'Grupo de avaliação', {}),
    T('t7', 'Bem-estar da equipe', 'BEM-1', 'Sistema', '#f2c94c', [2027, 0, 15], ['a2', 'v1', 'a6'], 17, 4, 'Toda a equipe', {more: {active: 2095, done: 24}, cohorts: [{name: 'Toda a equipe', members: 2112, roles: []}, {name: 'Docentes substitutos', members: 12, missing: 3, roles: [['Rita Moura', 'Mentoria']]}, {name: 'Equipe de apoio', members: 64, roles: [], sync: true}, {name: 'Coordenação 2027', members: 7, roles: []}, {name: 'Estagiários', members: 31, roles: []}, {name: 'Visitantes de intercâmbio', members: 9, roles: []}], look: {bg: '#f2c94c', text: '#ffffff', tag1: '', tag2: '', type: ''}}),
    T('t8', 'Educação inclusiva', 'INC-1', 'Sistema', '#4b5bb0', [2027, 2, 6], ['d5', 'v2', 'a5', 'a3'], 5, 1, 'Referências de inclusão', {}),
    T('t9', 'Pedagogia digital', 'DIG-1', 'Sistema', '#00717f', [2027, 1, 14], ['d1', 'd2', 'd3', 'd4', 'd5'], 5, 1, 'Multiplicadores digitais', {}),
    T('t10', 'Segurança e proteção 2026', 'SEG-26', 'Sistema', '#7a1f8a', [2026, 10, 6], ['v1', 'v2', 'a1'], 0, 21, 'Toda a equipe', {}),
    T('t11', 'Prontidão do operador', 'OPE-1', 'Sistema', '#8a4b00', null, ['o1', 'o2', 'o3'], 12, 0, '', {}),
    T('t12', 'Alfabetização (rascunho)', '', 'Sistema', '#0b5cad', null, [], 0, 0, '', {visible: false}),
    T('t13', 'Percurso clínico: 3º período', 'ENF-3', 'Saúde / Enfermagem', '#0b5cad', [2027, 4, 26], ['s1', 's2', 's3'], 15, 0, 'Enfermagem, turma 2025.1', {}),
    T('t14', 'Estágio supervisionado: 4º período', 'ENF-4', 'Saúde / Enfermagem', '#1d7a46', [2027, 4, 25], ['s1', 's2'], 1, 0, '', {}),
];
const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const LONG = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
export const short = (d) => (d ? `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}` : 'Sem prazo');
export const long = (d) => (d ? `${d.getDate()} de ${LONG[d.getMonth()]} de ${d.getFullYear()}` : 'Sem prazo');
export const isPast = (d) => !!d && d < TODAY;
export const plural = (n, one, many) => `${n.toLocaleString('pt-BR')} ${n === 1 ? one : many}`;
export function fold(s) { return s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase(); }
export const active = (t) => t.people.filter((p) => !p.done).length + (t.more?.active ?? 0);
export const done = (t) => t.people.filter((p) => p.done).length + (t.more?.done ?? 0);
/** A cycle that ended: its date passed, nobody has an active plan and no cohort brings anybody. */
export const ended = (t) => isPast(t.due) && !active(t);
export const num = (n) => n.toLocaleString('pt-BR');
/** The courses of a template's competencies, each with the competencies it serves. */
export const coursesOf = (t) => {
    const all = new Map();
    t.comps.forEach((c) => COMPS[c].courses.forEach((k) => all.set(k, [...(all.get(k) ?? []), c])));
    return [...all].map(([name, serves]) => ({name, serves}));
};
