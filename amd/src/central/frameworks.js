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
 * The file and the copy of a competency framework ("structure").
 *
 * The Competencies tab's workspace runs them (js/esm/src/hubv2/usestructures.tsx, through amd.ts). What it does to a framework
 * besides, the import included, it does in windows of its own.
 *
 * @module     local_dimensions/central/frameworks
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import Ajax from 'core/ajax';
import {getString} from 'core/str';
import {add as addToast} from 'local_dimensions/central/toast';
import {triggerDownload} from 'local_dimensions/central/download';

/**
 * Fetch a framework's CSV from the web service and download it, then say so.
 *
 * @param {Number} frameworkid The framework.
 * @return {Promise<void>}
 */
export const exportFramework = async(frameworkid) => {
    const result = await Ajax.call([{
        methodname: 'local_dimensions_export_framework',
        args: {frameworkid: Number(frameworkid)},
    }])[0];
    triggerDownload(result.filename, result.content);
    addToast(await getString('central_frameworks_export_done', 'local_dimensions'), {type: 'success'});
};

/**
 * Duplicate a framework through core's service.
 *
 * @param {Number} id The framework id.
 * @return {Promise<Object>} The copy, as core's service describes it.
 */
export const duplicate = (id) =>
    Ajax.call([{methodname: 'core_competency_duplicate_competency_framework', args: {id: Number(id)}}])[0];
