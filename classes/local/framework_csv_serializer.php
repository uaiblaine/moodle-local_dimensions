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
 * CSV serialization/parsing for competency frameworks (+ the plugin custom fields).
 *
 * The column contract is a superset of core admin/tool/lpimportcsv: the same 14
 * columns in the same order (so files interchange with the core tool, which
 * reads them positionally and ignores trailing columns), plus cf_* columns for
 * the plugin's competency custom fields. On parse the 14 core fields are read by
 * position (the core tool's header row is localised) and the cf_* fields by
 * header name (a plain core CSV imports with empty custom fields).
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_dimensions\local;

use core_competency\api;
use core_competency\competency;
use local_dimensions\helper;

/**
 * Serialize a competency framework tree to CSV and parse it back.
 *
 * @package    local_dimensions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class framework_csv_serializer {
    /** @var string[] The 14 core columns, in the fixed order the core tool uses. */
    const array CORE_HEADERS = [
        'parentidnumber', 'idnumber', 'shortname', 'description', 'descriptionformat',
        'scalevalues', 'scaleconfiguration', 'ruletype', 'ruleoutcome', 'ruleconfig',
        'relatedidnumbers', 'exportid', 'isframework', 'taxonomies',
    ];

    /**
     * The plugin custom-field columns, in export order. cf_customscss is emitted only
     * when the custom SCSS feature is enabled (kept last so the array_diff in headers()
     * drops it cleanly). Keep in step with {@see helper::export_competency_customfields()}.
     *
     * @var string[]
     */
    const array CF_HEADERS = [
        'cf_bgcolor', 'cf_textcolor', 'cf_tag1', 'cf_tag2', 'cf_type',
        'cf_enrollmentfilter', 'cf_singlecourseredirect', 'cf_lockedcardmode', 'cf_showlockeddate',
        'cf_customscss',
    ];

    /**
     * The full header row for an export.
     *
     * @param bool $includescss Whether to emit the cf_customscss column.
     * @return string[]
     */
    public static function headers(bool $includescss): array {
        $cf = self::CF_HEADERS;
        if (!$includescss) {
            $cf = array_values(array_diff($cf, ['cf_customscss']));
        }
        return array_merge(self::CORE_HEADERS, $cf);
    }

    /**
     * Serialize one framework and its whole competency tree to CSV.
     *
     * @param int $frameworkid Framework id.
     * @param bool $includescss Whether to emit the cf_customscss column.
     * @return array{filename: string, content: string}
     */
    public static function export_framework(int $frameworkid, bool $includescss): array {
        $framework = api::read_framework($frameworkid);
        $cfheaders = self::headers($includescss);
        $cftokens = array_slice($cfheaders, count(self::CORE_HEADERS));
        $blankcf = array_fill(0, count($cftokens), '');

        $rows = [$cfheaders];

        // Framework row: isframework = 1, empty parent/rule/related/exportid, blank CFs.
        $scale = $framework->get_scale();
        $rows[] = array_merge([
            '',
            (string) $framework->get('idnumber'),
            (string) $framework->get('shortname'),
            (string) $framework->get('description'),
            (string) $framework->get('descriptionformat'),
            $scale ? $scale->compact_items() : '',
            (string) $framework->get('scaleconfiguration'),
            '', '', '', '', '',
            '1',
            implode(',', $framework->get('taxonomies')),
        ], $blankcf);

        // Competency rows, indexed by id so a parent resolves to its idnumber.
        $competencies = api::list_competencies(['competencyframeworkid' => $frameworkid]);
        $idtoidnumber = [];
        foreach ($competencies as $competency) {
            $idtoidnumber[(int) $competency->get('id')] = (string) $competency->get('idnumber');
        }

        foreach ($competencies as $competency) {
            $parentid = (int) $competency->get('parentid');
            $hasownscale = $competency->get('scaleid') !== null && (int) $competency->get('scaleid') > 0;
            $ruleconfig = $competency->get('ruleconfig');
            $row = [
                $parentid && isset($idtoidnumber[$parentid]) ? $idtoidnumber[$parentid] : '',
                (string) $competency->get('idnumber'),
                (string) $competency->get('shortname'),
                (string) $competency->get('description'),
                (string) $competency->get('descriptionformat'),
                $hasownscale ? self::scale_values($competency) : '',
                $hasownscale ? (string) $competency->get('scaleconfiguration') : '',
                (string) $competency->get('ruletype'),
                (string) (int) $competency->get('ruleoutcome'),
                $ruleconfig === null ? 'null' : (string) $ruleconfig,
                self::related_idnumbers($competency, $idtoidnumber),
                (string) (int) $competency->get('id'),
                '',
                '',
            ];
            $cf = helper::export_competency_customfields((int) $competency->get('id'));
            foreach ($cftokens as $token) {
                $row[] = (string) ($cf[$token] ?? '');
            }
            $rows[] = $row;
        }

        $content = '';
        foreach ($rows as $row) {
            $content .= self::encode_row($row) . "\n";
        }

        $name = \clean_param($framework->get('shortname') . '-' . $framework->get('idnumber'), PARAM_FILE);
        return [
            'filename' => ($name !== '' ? $name : 'framework') . '.csv',
            'content' => $content,
        ];
    }

    /**
     * Encode one row as an RFC 4180 CSV line (every field quoted, internal quotes doubled).
     *
     * Built in memory rather than via csv_export_writer, whose fixed per-user temp path
     * ("csvimport/<userid>/Moodle-data-export.csv") is unlinked twice, raising a PHP warning,
     * when two exports run in the same request. The formula neutralisation that writer applies
     * is therefore applied here through csv_formula::escape(); parse() undoes it.
     *
     * @param array $row Cell values.
     * @return string
     */
    private static function encode_row(array $row): string {
        return implode(',', array_map(static function ($cell): string {
            return '"' . str_replace('"', '""', csv_formula::escape((string) $cell)) . '"';
        }, $row));
    }

    /**
     * Compact scale-item string for a competency's own scale.
     *
     * @param competency $competency Competency.
     * @return string
     */
    private static function scale_values(competency $competency): string {
        $scale = \grade_scale::fetch(['id' => (int) $competency->get('scaleid')]);
        if (!$scale) {
            return '';
        }
        $scale->load_items();
        return $scale->compact_items();
    }

    /**
     * Comma-joined related-competency idnumbers (literal commas escaped as %2C), matching core.
     *
     * @param competency $competency Competency.
     * @param array $idtoidnumber Map of competency id => idnumber.
     * @return string
     */
    private static function related_idnumbers(competency $competency, array $idtoidnumber): string {
        $related = $competency->get_related_competencies();
        $idnumbers = [];
        foreach ($related as $rel) {
            $relid = (int) $rel->get('id');
            $idnumber = $idtoidnumber[$relid] ?? (string) $rel->get('idnumber');
            $idnumbers[] = str_replace(',', '%2C', $idnumber);
        }
        return implode(',', $idnumbers);
    }

    /**
     * Parse CSV text into a framework record and a flat map of competency records.
     *
     * The 14 core fields are read by position; the cf_* fields by header name (so a
     * plain core CSV, which lacks them, still parses with empty custom fields).
     *
     * @param string $text Raw CSV text.
     * @param string $encoding Character encoding.
     * @param string $delimiter Delimiter name (comma, semicolon, tab, …).
     * @return array{framework: \stdClass|null, competencies: array<string, \stdClass>, error: string,
     *     noidnumber: string[], repeated: string[]} The last two name the rows competencies has no place for: those
     *     without an ID number, by their number in the file and short name, and the ID numbers of more than one row.
     */
    public static function parse(string $text, string $encoding = 'utf-8', string $delimiter = 'comma'): array {
        global $CFG;
        require_once($CFG->libdir . '/csvlib.class.php');

        $iid = \csv_import_reader::get_new_iid('local_dimensions_framework');
        $reader = new \csv_import_reader($iid, 'local_dimensions_framework');
        if (!$reader->load_csv_content($text, $encoding, $delimiter) || !$reader->init()) {
            $error = $reader->get_error();
            $reader->cleanup();
            return [
                'framework' => null,
                'competencies' => [],
                'error' => $error ?: get_string('csvemptyfile', 'error'),
                'noidnumber' => [],
                'repeated' => [],
            ];
        }

        $columns = $reader->get_columns();
        // Map cf_* header token => column index (core fields are read positionally 0-13).
        $cfindex = [];
        foreach ((array) $columns as $index => $name) {
            $token = trim((string) $name);
            if (strpos($token, 'cf_') === 0) {
                $cfindex[$token] = $index;
            }
        }

        $framework = null;
        $competencies = [];
        $noidnumber = [];
        $repeated = [];
        // The header is the file's first row.
        $rownumber = 1;
        while ($row = $reader->next()) {
            $rownumber++;
            /* Formula neutralisation is undone on the way in: the writers of this format apply
               it (encode_row() here, and core's csv_export_writer from Moodle 4.5.8 for a
               tool_lpimportcsv file), so a guarding apostrophe is never part of the value. */
            $get = static function (int $index) use ($row): string {
                return isset($row[$index]) ? csv_formula::unescape((string) $row[$index]) : '';
            };
            $cf = [];
            foreach ($cfindex as $token => $index) {
                $cf[$token] = $get($index);
            }

            $isframework = trim($get(12));
            if ($isframework !== '' && $isframework !== '0') {
                // The isframework column (position 12) is truthy → this is the framework row.
                $framework = (object) [
                    'rownumber' => $rownumber,
                    'idnumber' => shorten_text(clean_param($get(1), PARAM_TEXT), 100),
                    'shortname' => shorten_text(clean_param($get(2), PARAM_TEXT), 100),
                    'description' => clean_param($get(3), PARAM_RAW),
                    'descriptionformat' => template_csv_serializer::parse_format($get(4)),
                    'scalevalues' => self::clean_scale_values($get(5)),
                    'scaleconfiguration' => $get(6),
                    'taxonomies' => clean_param($get(13), PARAM_TEXT),
                    'children' => [],
                ];
            } else {
                if (trim(implode('', $row)) === '') {
                    // A line of separators alone, as spreadsheets leave below the data.
                    continue;
                }
                $idnumber = shorten_text(clean_param($get(1), PARAM_TEXT), 100);
                $shortname = shorten_text(clean_param($get(2), PARAM_TEXT), 100);
                if ($idnumber === '') {
                    $noidnumber[] = $rownumber . ($shortname === '' ? '' : ' (' . $shortname . ')');
                    continue;
                }
                if (isset($competencies[$idnumber])) {
                    $repeated[$idnumber] = $idnumber;
                }
                $competencies[$idnumber] = (object) [
                    'parentidnumber' => clean_param($get(0), PARAM_TEXT),
                    'idnumber' => $idnumber,
                    'shortname' => $shortname,
                    'description' => clean_param($get(3), PARAM_RAW),
                    'descriptionformat' => template_csv_serializer::parse_format($get(4)),
                    'scalevalues' => self::clean_scale_values($get(5)),
                    'scaleconfiguration' => $get(6),
                    'ruletype' => clean_param($get(7), PARAM_RAW),
                    'ruleoutcome' => clean_param($get(8), PARAM_INT),
                    'ruleconfig' => $get(9),
                    'relatedidnumbers' => $get(10),
                    'exportid' => clean_param($get(11), PARAM_RAW),
                    'cf' => $cf,
                    'children' => [],
                ];
            }
        }
        $reader->close();
        $reader->cleanup();

        return [
            'framework' => $framework,
            'competencies' => $competencies,
            'error' => '',
            'noidnumber' => $noidnumber,
            'repeated' => array_values($repeated),
        ];
    }

    /**
     * Clean a compact scale-item string as PARAM_TEXT, the type core's scale form gives its field.
     *
     * Core's scale list (grade/edit/scale/index.php) prints site scale items unescaped, so every
     * item is reduced to plain text here, before the importer looks for an existing scale to reuse.
     *
     * @param string $values Comma-separated scale items from the CSV.
     * @return string The cleaned items, empty ones dropped, re-joined with a comma.
     */
    private static function clean_scale_values(string $values): string {
        $items = [];
        foreach (explode(',', $values) as $item) {
            $item = trim(clean_param($item, PARAM_TEXT));
            if ($item !== '') {
                $items[] = $item;
            }
        }
        return implode(',', $items);
    }
}
