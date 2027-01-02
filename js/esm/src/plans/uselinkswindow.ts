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
 * The window "Link courses and activities" on the Learning plans tab: what its links need of this tab (hubv2/uselinks.ts).
 *
 * What is linked is the competency's and not the template's, so nothing here writes the template. Once something was written it is
 * read again all the same: the numbers of the rows, what is open under them and the panel all come from that. The first write
 * ends the offer to undo the last thing done, and what goes wrong after the window closed is told in the tab's message.
 *
 * @module     local_dimensions/plans/uselinkswindow
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useRef} from 'react';
import {notifyError} from '../hubv2/amd';
import {fill} from '../hubv2/strings';
import type {Labels} from '../hubv2/strings';
import {useLinks} from '../hubv2/uselinks';
import type {Links, LinksHost} from '../hubv2/uselinks';
import {NONE} from './store';
import type {TemplateCompetency} from './types';
import type {Courses} from './usecourses';
import type {Notices} from './usenotice';
import type {Plans} from './useplans';

/** What the hook works with. */
export type LinksWindowHost = {
    labels: Labels,
    plans: Pick<Plans, 'now' | 'readTemplate'>,
    notice: Pick<Notices, 'end' | 'tell'>,
    courses: Pick<Courses, 'forget'>,
};

/** The links, and what opens the window of one competency's. */
export type LinksOf = Links & {show: (competency: TemplateCompetency) => void};

/**
 * The links of the tab.
 *
 * @param {object} host What the hook works with.
 * @returns {object} They.
 */
export const useLinksWindow = ({labels, plans, notice, courses}: LinksWindowHost): LinksOf => {
    const host = useRef<LinksHost | null>(null);
    /**
     * Read the open template again, whichever it is by now, and the courses that are shown in it.
     *
     * @returns {Promise<void>}
     */
    const reread = async(): Promise<void> => {
        const {id} = plans.now().detail;
        courses.forget();
        if (id !== NONE) {
            await plans.readTemplate(id).catch(notifyError);
        }
    };
    host.current = {
        reread,
        /**
         * Say that the competency is not there.
         *
         * @param {number} id Its id.
         * @param {string} name What it was called.
         * @returns {void}
         */
        gone: (id, name) => {
            notice.tell({text: fill(labels.hubplans_notin, name)});
            reread().catch(notifyError);
        },
    };
    const links = useLinks(labels, {
        /**
         * What was done before cannot be undone from here any more.
         *
         * @returns {number} The number of the write.
         */
        wrote: () => notice.end(),
        /**
         * Tell what went wrong.
         *
         * @param {object} words The words.
         * @returns {number} The message's number.
         */
        tell: ({text}) => notice.tell({text, failed: true}),
    }, host);
    return {
        ...links,
        /**
         * Open the window: on what can be linked where nothing is.
         *
         * @param {object} competency Whose.
         * @returns {void}
         */
        show: (competency) => links.ask(competency, !competency.structurehidden, competency.coursecount === 0 ? 'add' : 'linked'),
    };
};
