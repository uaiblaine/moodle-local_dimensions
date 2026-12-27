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
 * A structure with no competency: what to start with, for whoever may, and how. It stands in the tree under the structure's row,
 * and on the map alone under its card, where the tree's root and the panel stay as they are.
 *
 * The import makes a structure or updates the one with the file's ID number, and never fills "this one": it is offered in its own
 * words, beside the way that does.
 *
 * @module     local_dimensions/hubv2/EmptyStructure
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useMemo, useRef} from 'react';
import type {ReactNode} from 'react';
import {levelTerm} from './columns';
import {fill} from './strings';
import type {Labels} from './strings';
import type {Framework} from './types';

/** What can be done about it, each null for whoever may not. */
export type EmptyStructureProps = {
    labels: Labels,
    // What the structure calls its first level.
    term: string,
    onAdd: (() => void) | null,
    onImport: (() => void) | null,
};

/**
 * The words and the ways.
 *
 * @param {object} props The props.
 * @returns {ReactNode} Them.
 */
const EmptyStructure = ({labels, term, onAdd, onImport}: EmptyStructureProps): ReactNode => (
    <div className="local-dimensions-hubv2-oempty" data-region="structure-empty">
        <span className="local-dimensions-hubv2-oempty-icon" aria-hidden="true"><i className="fa fa-folder-tree" /></span>
        <p className="local-dimensions-hubv2-oempty-title">{labels.hubv2_empty_title}</p>
        {onAdd ? (
            <>
                <p className="local-dimensions-hubv2-oempty-text">{fill(labels.hubv2_empty_start, term)}</p>
                <button type="button" className="btn btn-primary" onClick={onAdd}>
                    <i className="fa fa-plus me-1" aria-hidden="true" />{labels.managecompetencies_addcompetency}
                </button>
            </>
        ) : null}
        {onAdd && onImport ? (
            <button type="button" className="btn btn-link btn-sm local-dimensions-hubv2-emptyimport" onClick={onImport}>
                {labels.hubv2_structures_import}
            </button>
        ) : null}
    </div>
);

/** What the hook needs of the workspace. */
export type EmptinessHost = {
    labels: Labels,
    framework: Framework,
    count: number,
    // Whether a new parent is being picked, and nothing else.
    placing: boolean,
    // Whether the person may import where the structures are listed, and whether the tree is drawn.
    canimport: boolean,
    intree: boolean,
    // Run one of the two actions of the registry, by the last drawing's function.
    run: (action: 'addtop' | 'fwimport') => void,
};

/**
 * Where the words stand: in the tree while it is drawn, else on the map.
 *
 * @param {object} host What it needs.
 * @returns {object} What each pane draws, null for nothing.
 */
export const useEmptiness = (host: EmptinessHost): {tree: ReactNode, map: ReactNode} => {
    const {labels, framework, count, placing, canimport, intree} = host;
    const latest = useRef(host);
    latest.current = host;
    const {taxonomies, taxonomyfallback, canmanage} = framework;
    return useMemo(() => {
        const words = count > 0 ? null : (
            <EmptyStructure
                labels={labels}
                term={levelTerm(taxonomies, taxonomyfallback, 1)}
                onAdd={canmanage && !placing ? () => latest.current.run('addtop') : null}
                onImport={canimport ? () => latest.current.run('fwimport') : null}
            />
        );
        return intree ? {tree: words, map: null} : {tree: null, map: words};
    }, [labels, taxonomies, taxonomyfallback, canmanage, count, placing, canimport, intree]);
};

export default EmptyStructure;
