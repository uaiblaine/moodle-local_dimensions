<?php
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
 * Seeds the HUBUX demonstration of the hub's UX audit: one realistic framework, its uses and a reader.
 *
 * A development tool, never shipped, for a dev stack only:
 * docker exec -i m503b-webserver-1 php < seed_hubux.php
 *
 * Everything it creates carries the HUBUX prefix (framework idnumber, category idnumber, course and template short
 * names, user name), so that it can be found and deleted. The framework exists twice: at the system context for an
 * administrator, and in the HUBUX category, where a plain user is a reader. It refuses to run twice.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

define('CLI_SCRIPT', true);
require('/var/www/html/config.php');
require_once($CFG->libdir . '/clilib.php');
require_once($CFG->dirroot . '/course/lib.php');
require_once($CFG->dirroot . '/course/modlib.php');

use core_competency\api;
use core_competency\competency;
use core_competency\competency_framework;

\core\session\manager::set_user(get_admin());

if (competency_framework::record_exists_select($DB->sql_like('idnumber', '?'), ['HUBUX%'])) {
    cli_error('HUBUX is already there.');
}

$tree = [
    ['1', 'Envolvimento profissional', [
        ['1.1', 'Comunicação institucional', ['Usa canais oficiais com estudantes e famílias', 'Adapta a mensagem ao público']],
        ['1.2', 'Colaboração profissional', ['Compartilha materiais com a equipe', 'Participa de comunidades de prática']],
        ['1.3', 'Prática reflexiva', []],
        ['1.4', 'Desenvolvimento profissional contínuo em ambientes digitais de aprendizagem', ['Planeja a própria formação']],
    ]],
    ['2', 'Recursos digitais', [
        ['2.1', 'Seleção de recursos', [
            'Avalia a confiabilidade da fonte',
            'Verifica a licença de uso',
            'Considera a acessibilidade',
        ]],
        ['2.2', 'Criação e modificação', ['Produz materiais próprios', 'Remixa recursos abertos']],
        ['2.3', 'Gestão, proteção e compartilhamento', ['Protege dados pessoais dos estudantes']],
    ]],
    ['3', 'Ensino e aprendizagem', [
        ['3.1', 'Ensino', ['Planeja a mediação', 'Orquestra atividades síncronas e assíncronas']],
        ['3.2', 'Orientação', ['Acompanha o progresso individual']],
        ['3.3', 'Aprendizagem colaborativa', [
            'Propõe trabalho em grupo com papéis claros',
            'Avalia a contribuição de cada pessoa',
        ]],
        ['3.4', 'Aprendizagem autorregulada', []],
    ]],
    ['4', 'Avaliação', [
        ['4.1', 'Estratégias de avaliação', ['Combina avaliação formativa e somativa', 'Define critérios antes da atividade']],
        ['4.2', 'Análise de evidências', ['Lê relatórios de participação']],
        ['4.3', 'Feedback e planejamento', ['Dá devolutiva em até uma semana', 'Ajusta o plano a partir dos dados']],
    ]],
    ['5', 'Empoderamento dos estudantes', [
        ['5.1', 'Acessibilidade e inclusão', ['Oferece alternativas textuais']],
        ['5.2', 'Diferenciação e personalização', []],
    ]],
];

/**
 * Build one copy of the framework.
 *
 * @param context $context The context the framework belongs to.
 * @param string $idnumber The framework's idnumber.
 * @param array $tree The domains, each [number, name, competencies].
 * @return array The framework id, and the competency ids keyed by number.
 */
function hubux_framework(context $context, string $idnumber, array $tree): array {
    $source = competency_framework::get_records([], 'id', 'ASC', 0, 1);
    $source = reset($source);
    $framework = api::create_framework((object) [
        'shortname' => 'HUBUX Competências digitais docentes',
        'idnumber' => $idnumber,
        'description' => 'Demonstration of the hub UX audit of 2026-12-23. Safe to delete.',
        'descriptionformat' => FORMAT_HTML,
        'visible' => 1,
        'scaleid' => $source->get('scaleid'),
        'scaleconfiguration' => $source->get('scaleconfiguration'),
        'contextid' => $context->id,
        'taxonomies' => 'domain,competency,indicator,indicator',
    ]);
    $frameworkid = (int) $framework->get('id');
    $ids = [];
    $add = function (string $number, string $name, int $parentid) use ($frameworkid, $idnumber, &$ids): int {
        $record = api::create_competency((object) [
            'shortname' => $name,
            'idnumber' => "{$idnumber}-{$number}",
            'description' => "<p>{$name}: descrição de demonstração, com o que se espera da pessoa e como se observa.</p>",
            'descriptionformat' => FORMAT_HTML,
            'competencyframeworkid' => $frameworkid,
            'parentid' => $parentid,
        ]);
        return $ids[$number] = (int) $record->get('id');
    };
    foreach ($tree as [$number, $name, $children]) {
        $domainid = $add($number, $name, 0);
        foreach ($children as [$childnumber, $childname, $indicators]) {
            $childid = $add($childnumber, $childname, $domainid);
            foreach ($indicators as $n => $indicator) {
                $add($childnumber . '.' . ($n + 1), $indicator, $childid);
            }
        }
    }

    // Creating a child resets its parent's rule, so the rules go on last.
    $rule = function (string $number, string $type, ?array $points = null) use (&$ids): void {
        $competency = new competency($ids[$number]);
        $competency->set('ruletype', $type);
        $competency->set('ruleoutcome', competency::OUTCOME_COMPLETE);
        if ($points !== null) {
            $rows = [];
            foreach ($points['children'] as $child => [$value, $required]) {
                $rows[] = ['id' => $ids[$child], 'points' => $value, 'required' => $required];
            }
            $competency->set('ruleconfig', json_encode(['base' => ['points' => $points['base']], 'competencies' => $rows]));
        }
        api::update_competency($competency->to_record());
    };
    $rule('1.1', 'core_competency\\competency_rule_all');
    $rule('2', 'core_competency\\competency_rule_all');
    $rule('4.1', 'core_competency\\competency_rule_all');
    $rule('2.1', 'core_competency\\competency_rule_points', ['base' => 5, 'children' => [
        '2.1.1' => [3, 1], '2.1.2' => [2, 0], '2.1.3' => [2, 0],
    ]]);
    foreach ([['1.2', '3.3'], ['2.3', '5.1'], ['3.2', '4.2'], ['3.3', '4.3'], ['2.1', '5.1']] as [$a, $b]) {
        api::add_related_competency($ids[$a], $ids[$b]);
    }

    $colours = ['1' => '#0b5cad', '2' => '#1d7a46', '3' => '#8a4b00', '4' => '#7a1f8a', '5' => '#a3203a'];
    $writer = \core\di::get(\local_dimensions\local\appearance_writer::class);
    foreach ($ids as $number => $id) {
        $domain = explode('.', (string) $number)[0];
        if (substr_count((string) $number, '.') > 1 || in_array((string) $number, ['1.3', '3.4', '5.2'], true)) {
            continue;
        }
        $writer->save((object) [
            'id' => $id,
            'customfield_local_dimensions_custombgcolor' => $colours[$domain],
            'customfield_local_dimensions_customtextcolor' => '#ffffff',
            'customfield_local_dimensions_tag1' => ((int) $domain % 3) + 1,
            'customfield_local_dimensions_type' => substr_count((string) $number, '.') === 0 ? 5 : 8,
        ]);
    }
    return [$frameworkid, $ids];
}

$category = core_course_category::create(['name' => 'HUBUX', 'idnumber' => 'HUBUX', 'parent' => 0]);
[$frameworkid, $ids] = hubux_framework(context_system::instance(), 'HUBUX', $tree);
[$catframeworkid, $catids] = hubux_framework(context_coursecat::instance($category->id), 'HUBUXCAT', $tree);

$names = ['Introdução à docência digital', 'Autoria de materiais abertos', 'Mediação em ambientes virtuais',
    'Avaliação formativa na prática', 'Acessibilidade em materiais didáticos', 'Proteção de dados na escola'];
$courses = [];
foreach ($names as $n => $name) {
    $course = create_course((object) [
        'fullname' => 'HUBUX ' . $name,
        'shortname' => 'HUBUX-C' . ($n + 1),
        'category' => $category->id,
        'format' => 'topics',
        'numsections' => 1,
    ]);
    $module = create_module((object) [
        'modulename' => 'page', 'module' => $DB->get_field('modules', 'id', ['name' => 'page']),
        'course' => $course->id, 'section' => 1, 'visible' => 1, 'visibleoncoursepage' => 1,
        'name' => "HUBUX Atividade {$name}", 'intro' => '', 'introformat' => FORMAT_HTML,
        'content' => '<p>Demo</p>', 'contentformat' => FORMAT_HTML, 'display' => 5,
        'printintro' => 0, 'printlastmodified' => 0, 'cmidnumber' => '', 'groupmode' => 0, 'groupingid' => 0,
        'introeditor' => ['text' => '', 'format' => FORMAT_HTML, 'itemid' => 0],
        'page' => ['text' => '<p>Demo</p>', 'format' => FORMAT_HTML, 'itemid' => 0],
    ]);
    $courses[] = [(int) $course->id, (int) $module->coursemodule];
}
$links = ['1.1' => [0], '1.2' => [0, 2], '2.1' => [0, 1, 4, 5], '2.2' => [1, 4], '2.3' => [5], '3.1' => [2, 0],
    '3.3' => [2], '4.1' => [3], '4.3' => [3, 2], '5.1' => [4, 1, 0], '2.1.1' => [1], '2.1.2' => [1, 5], '2.1.3' => [4]];
foreach ([$ids, $catids] as $set) {
    foreach ($links as $number => $positions) {
        foreach ($positions as $n => $position) {
            [$courseid, $cmid] = $courses[$position];
            api::add_competency_to_course($courseid, $set[$number]);
            if ($n < 2) {
                api::add_competency_to_course_module($cmid, $set[$number]);
            }
        }
    }
}
$templates = [
    'HUBUX Trilha de ingresso docente' => ['1.1', '1.2', '2.1', '3.1'],
    'HUBUX Autoria e curadoria' => ['2.1', '2.2', '2.3', '5.1'],
    'HUBUX Avaliação para coordenadores' => ['4.1', '4.2', '4.3', '2.1'],
];
foreach ($templates as $name => $numbers) {
    $template = api::create_template((object) [
        'shortname' => $name, 'description' => '', 'descriptionformat' => FORMAT_HTML,
        'contextid' => context_system::instance()->id, 'visible' => 1, 'duedate' => 0,
    ]);
    foreach ($numbers as $number) {
        api::add_competency_to_template($template->get('id'), $ids[$number]);
    }
}

$userid = \core\user::create_user((object) [
    'username' => 'hubux_reader', 'firstname' => 'Leitora', 'lastname' => 'HUBUX', 'email' => 'hubux_reader@example.com',
    'auth' => 'manual', 'confirmed' => 1, 'mnethostid' => $CFG->mnet_localhost_id, 'lang' => 'pt_br',
    'password' => generate_password(20) . 'aA1!',
]);

cli_writeln("HUBUX: framework {$frameworkid} (system), {$catframeworkid} (category {$category->id}, context "
    . context_coursecat::instance($category->id)->id . "), " . count($ids) . " competencies each, "
    . count($courses) . " courses, " . count($templates) . " templates, reader {$userid}.");
