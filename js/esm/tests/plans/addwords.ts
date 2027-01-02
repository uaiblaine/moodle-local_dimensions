// This file is part of Moodle - http://moodle.org/
//
// Moodle is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// Moodle is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with Moodle.  If not, see <http://www.gnu.org/licenses/>.

/**
 * The words of the window that adds competencies, for its tests: the language file's where it has them, and those of the window's
 * own until the tab hands them. One that is in neither list throws.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import type {Labels} from '../../src/hubv2/strings';
import {KEYS, OTHER} from '../../src/plans/strings';

/** The window's own, in English and in Portuguese. */
export const WORDS: Record<string, [string, string]> = {
    'hubplans_add_already': ['Already in this template', 'Já está neste modelo'],
    'hubplans_add_chosen': ['{$a} chosen', '{$a} escolhidas'],
    'hubplans_add_chosen_one': ['1 chosen', '1 escolhida'],
    'hubplans_add_effect': ['They go last in the order.', 'Entram no fim da ordem.'],
    'hubplans_add_effect_plans': ['They go last in the order, and appear at once in the {$a} active plans.',
        'Entram no fim da ordem e aparecem na hora nos {$a} planos ativos.'],
    'hubplans_add_effect_plans_one': ['They go last in the order, and appear at once in the active plan.',
        'Entram no fim da ordem e aparecem na hora no plano ativo.'],
    'hubplans_add_every': ['Every structure', 'Todas as estruturas'],
    'hubplans_add_find': ['Search in every structure', 'Buscar em todas as estruturas'],
    'hubplans_add_go': ['Add {$a}', 'Adicionar {$a}'],
    'hubplans_add_gone': ['It is not here any more', 'Não está mais aqui'],
    'hubplans_add_hidden': ['Its structure is hidden', 'A estrutura dela está oculta'],
    'hubplans_add_most': ['At most {$a} at a time', 'No máximo {$a} por vez'],
    'hubplans_add_nostructure': ['There is no structure this template can take competencies from.',
        'Não há estrutura de onde este modelo possa tirar competências.'],
    'hubplans_add_refused': ['Nothing was added.', 'Nada foi adicionado.'],
    'hubplans_add_structure': ['Structure', 'Estrutura'],
    'hubplans_add_title': ['Add competencies to “{$a}”', 'Adicionar competências a “{$a}”'],
    'hubplans_add_tostructures': ['Go to the structures', 'Ir para as estruturas'],
    'hubplans_add_unknown': ['It is not known what was added.', 'Não se sabe o que entrou.'],
    'hubplans_add_unread': ['The structures could not be read.', 'Não foi possível ler as estruturas.'],
    'hubplans_added': ['{$a} competencies were added.', '{$a} competências entraram.'],
    'hubplans_added_one': ['1 competency was added.', '1 competência entrou.'],
    'hubplans_added_some': ['{$a->added} added, {$a->not} not.', '{$a->added} entraram, {$a->not} não.'],
    'hubplans_coursecount': ['{$a} courses', '{$a} cursos'],
    'hubplans_coursecount_one': ['1 course', '1 curso'],
    'hubplans_nocourse': ['No course', 'Sem curso'],
    'hubplans_nocourse_yours': ['No course you manage', 'Nenhum curso que você gerencia'],
    'core:add': ['Add', 'Adicionar'],
    'core:cancel': ['Cancel', 'Cancelar'],
};

/** What the language files have and the tab does not hand yet. */
export const TO_HAND = ['hubv2_branch_failed', 'hubv2_bulk_unselect', 'hubv2_empty_title', 'hubv2_form_discard',
    'hubv2_form_keepwaiting', 'hubv2_form_leave', 'hubv2_form_leave_button', 'hubv2_form_leave_title', 'hubv2_form_unsaved',
    'hubv2_form_unsaved_title'];

const source = readFileSync(join(__dirname, '../../../../lang/en/local_dimensions.php'), 'utf8');

/**
 * A string of the English language file.
 *
 * @param {string} key Its key.
 * @returns {string} Its words.
 */
const english = (key: string): string => {
    const [, words] = new RegExp(`^\\$string\\['${key}'\\] = '((?:[^'\\\\]|\\\\.)*)';`, 'm').exec(source) ?? [];
    if (words === undefined) {
        throw new Error(`No string ${key}`);
    }
    return words.replace(/\\'/g, '\'');
};

/** The labels. A `_one` that is not there is none, as fillCount() asks. */
export const WINDOW_LABELS: Labels = new Proxy({} as Labels, {
    get: (target, name) => {
        const key = String(name);
        if (WORDS[key]) {
            return WORDS[key][0];
        }
        if (key.endsWith('_one') && !KEYS.includes(key)) {
            return undefined;
        }
        if (OTHER.some(([component, one]) => key === `${component}:${one}`)) {
            return key.split(':')[1];
        }
        if (!KEYS.includes(key) && !TO_HAND.includes(key)) {
            throw new Error(`No string ${key}`);
        }
        return english(key);
    },
});
