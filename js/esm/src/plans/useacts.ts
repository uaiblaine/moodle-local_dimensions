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
 * What each action of commands.ts does: to a template, wherever it was asked for, and to a competency of the open one. Whether it
 * is offered was asked there; the server asks again.
 *
 * @module     local_dimensions/plans/useacts
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useMemo, useRef} from 'react';
import {notifyError} from '../hubv2/amd';
import type {CompetencyAction, TemplateAction} from './commands';
import {drawnDetail} from './store';
import type {TemplateCompetency, TemplateDetail, TemplateRow} from './types';
import type {Exports} from './useexport';
import type {Plans} from './useplans';
import type {Named} from './usevisibility';
import type {Windows} from './usewindows';
import type {Writes} from './usewrites';

/** What the hook works with. */
export type ActsHost = {
    plans: Plans,
    windows: Windows,
    exports: Exports,
    writes: Writes,
    setVisible: (template: Named, visible: boolean) => void,
    // The list is filtered by a competency now: a narrow page shows it.
    onFilter: () => void,
};

/** What a template is acted on by. */
export type Acted = Pick<TemplateRow, 'id' | 'shortname' | 'idnumber' | 'contextid'>;

/** What does it. The same on every draw. */
export type Acts = {
    template: (action: TemplateAction, template: Acted) => void,
    competency: (action: CompetencyAction, id: number) => void,
};

/**
 * What does it.
 *
 * @param {Function} at What it works with, as of now.
 * @returns {object} It.
 */
const createActs = (at: () => ActsHost): Acts => {
    /**
     * Open the window of a template's people, on one of its tabs.
     *
     * @param {number} id The template.
     * @param {string} tab The tab.
     * @returns {void}
     */
    const people = (id: number, tab: 'cohorts' | 'enrol'): void => {
        const {windows} = at();
        windows.withTemplate(id, ({template, links}) => {
            windows.open(`people ${id}`, (page) => page.manageParticipants({
                templateid: id, templatename: template.shortname, contextid: template.contextid, tab,
                // Whoever manages the template manages its enrolment methods.
                rights: {...links, canmanageenrol: template.canmanage},
            })).catch(notifyError);
        });
    };

    /**
     * Ask for a competency's new place, and move it there, unless another template is open by then.
     *
     * @param {object} detail The open template.
     * @param {number} competencyid The competency.
     * @returns {Promise<void>}
     */
    const moveTo = async({template, competencies}: TemplateDetail, competencyid: number): Promise<void> => {
        const {windows, plans, writes} = at();
        const items = competencies.map(({id, shortname: name}) => ({id, name}));
        const other = await windows.open(`position ${competencyid}`, (page) => page.askPosition({items, competencyid}));
        if (other !== null && plans.now().detail.id === template.id) {
            writes.moveTo(competencyid, other);
        }
    };

    /**
     * Do something to a competency of the open template.
     *
     * @param {string} action What.
     * @param {object} detail The template.
     * @param {object} competency The competency.
     * @returns {void}
     */
    const act = (action: CompetencyAction, detail: TemplateDetail, competency: TemplateCompetency): void => {
        const {plans, windows, writes, onFilter} = at();
        const {id: competencyid, shortname: name, frameworkid} = competency;
        const templateid = detail.template.id;
        switch (action) {
            case 'moveup':
            case 'movedown':
                writes.moveBy(competencyid, action === 'moveup' ? -1 : 1);
                return;
            case 'moveto':
                moveTo(detail, competencyid).catch(notifyError);
                return;
            case 'editcompetency':
                windows.open(`competency ${competencyid}`, (page) =>
                    page.openCompetency({templateid, competencyid, frameworkid})).catch(notifyError);
                return;
            case 'using':
                plans.filterBy({id: competencyid, name});
                onFilter();
                return;
            case 'remove':
                windows.open(`remove ${competencyid}`, (page) =>
                    page.removeCompetency({templateid, competencyid, name})).catch(notifyError);
        }
    };

    return {
        /**
         * Do something to a template.
         *
         * @param {string} action What.
         * @param {object} template The template.
         * @returns {void}
         */
        template: (action, template) => {
            const {plans, windows, exports, writes, setVisible} = at();
            const {id, shortname: name} = template;
            switch (action) {
                case 'edit': {
                    const token = plans.token();
                    windows.open(`edit ${id}`, (page) => page.openTemplate({templateid: id, token})).catch(notifyError);
                    return;
                }
                case 'addcompetencies':
                    windows.withTemplate(id, ({template: {contextid}, competencies}) => {
                        windows.open(`add ${id}`, (page) => page.addCompetencies({templateid: id, contextid,
                            excludeids: competencies.map((one) => one.id)})).catch(notifyError);
                    });
                    return;
                case 'people':
                case 'courses':
                    people(id, action === 'people' ? 'cohorts' : 'enrol');
                    return;
                case 'hide':
                case 'show':
                    setVisible({id, name}, action === 'show');
                    return;
                case 'duplicate':
                    writes.duplicate(id);
                    return;
                case 'export':
                    exports.one(template);
                    return;
                case 'delete':
                    windows.open(`delete ${id}`, (page) => page.deleteTemplate({templateid: id, name})).catch(notifyError);
            }
        },
        /**
         * Do something to a competency of the open template. One that went meanwhile is none any more.
         *
         * @param {string} action What.
         * @param {number} id The competency.
         * @returns {void}
         */
        competency: (action, id) => {
            const drawn = drawnDetail(at().plans.now());
            const competency = drawn?.detail.competencies.find((one) => one.id === id);
            if (drawn && !drawn.waiting && competency) {
                act(action, drawn.detail, competency);
            }
        },
    };
};

/**
 * What the actions do.
 *
 * @param {object} host What the hook works with.
 * @returns {object} It.
 */
export const useActs = (host: ActsHost): Acts => {
    const latest = useRef(host);
    latest.current = host;
    return useMemo(() => createActs(() => latest.current), []);
};
