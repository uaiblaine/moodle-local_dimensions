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
 * Tests of the commands of the plans tab: for whom each is, when it is off, and by which key.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {actionState, keyCommand, menuItems, optionItems, rowTools, takesUndo, templateItem} from '../../src/plans/commands';
import type {PlanItem} from '../../src/plans/commands';
import type {TemplateDetail} from '../../src/plans/types';
import {LABELS} from './workspace';

jest.mock('../../src/hubv2/amd', () => jest.requireActual('./server').amd);

const template = (facts: object = {}): PlanItem =>
    ({kind: 'template', visible: true, canmanage: true, canread: true, ...facts} as PlanItem);
const competency = (facts: object = {}): PlanItem =>
    ({kind: 'competency', canmanage: true, canedit: true, at: 1, count: 3, inplan: true, putback: true, courses: 'all',
        ...facts} as PlanItem);
// A menu in a line: `|` is a separator, `~` an item that is off.
const menu = (item: PlanItem): string => menuItems(LABELS, item)
    .map(({id, separator, disabled}) => `${separator ? '| ' : ''}${disabled ? '~' : ''}${id}`).join(' ');

describe('the menu of a template', () => {
    it.each([
        ['who manages it', {}, 'edit addcompetencies people courses | hide duplicate export | delete'],
        ['who manages a hidden one', {visible: false}, 'edit addcompetencies people courses | show duplicate export | delete'],
        ['who manages it and may not read it', {canread: false}, 'edit addcompetencies people courses | hide duplicate | delete'],
        ['who reads it', {canmanage: false}, 'export'],
        ['who reads it, before it was opened', {canmanage: false, canread: undefined}, 'export'],
        ['who reads a hidden one', {canmanage: false, visible: false}, 'export'],
    ])('for %s', (who, facts, items) => {
        expect(menu(template(facts))).toBe(items);
    });

    it('reads the right to export from the template that is open, and from no other', () => {
        const open = {template: {id: 1, canread: false}} as TemplateDetail;
        expect(templateItem({id: 1, visible: true, canmanage: true}, open)).toMatchObject({canread: false});
        expect(templateItem({id: 2, visible: true, canmanage: true}, open)).toMatchObject({canread: undefined});
    });
});

describe('the menu of a competency', () => {
    it.each([
        ['who manages both', {}, 'moveup movedown moveto | links editcompetency using | remove'],
        ['the first', {at: 0}, '~moveup movedown moveto | links editcompetency using | remove'],
        ['the last', {at: 2}, 'moveup ~movedown moveto | links editcompetency using | remove'],
        ['the only one', {at: 0, count: 1}, '~moveup ~movedown ~moveto | links editcompetency using | remove'],
        ['who manages the template alone', {canedit: false}, 'moveup movedown moveto | links using | remove'],
        ['who manages the competency alone', {canmanage: false}, 'links editcompetency using'],
        ['who reads', {canmanage: false, canedit: false}, 'links using'],
        ['who manages some courses', {canmanage: false, canedit: false, courses: 'some'}, 'links using'],
        ['who is told of no course', {courses: 'none'}, 'moveup movedown moveto | editcompetency using | remove'],
        ['who manages both, by structure', {inplan: false}, '~moveup ~movedown moveto | links editcompetency using | remove'],
    ])('for %s', (who, facts, items) => {
        expect(menu(competency(facts))).toBe(items);
    });
});

it('says of a removal that it asks where it could not be undone, and there alone', () => {
    const removal = (facts: object): object | undefined => menuItems(LABELS, competency(facts)).find(({id}) => id === 'remove');
    expect(removal({})).toMatchObject({label: LABELS.hubplans_removenow, danger: undefined});
    expect(removal({putback: false})).toMatchObject({label: LABELS.hubplans_remove, danger: true});
    expect(rowTools(competency({putback: false})).actions.map(({spec}) => spec.label))
        .toEqual(['hubplans_movetoposition', 'hubplans_remove']);
});

it('offers in a toolbar nothing that the menu lacks or has off', () => {
    const items = [
        template(), template({canmanage: false}), competency(), competency({count: 1, at: 0}), competency({canmanage: false}),
    ];
    const tools = items.map((item) => rowTools(item).actions
        .map(({spec, state}) => `${state === 'disabled' ? '~' : ''}${spec.id}`));
    expect(tools).toEqual([['edit', 'people'], [], ['moveto', 'remove'], ['~moveto', 'remove'], []]);
    items.forEach((item, index) => tools[index].forEach((tool) => expect(menu(item).split(' ')).toContain(tool)));
});

it('offers nothing of a template on a competency, nor the other way', () => {
    expect(actionState('delete', competency())).toBe('hidden');
    expect(actionState('remove', template())).toBe('hidden');
});

describe('a key', () => {
    it.each([
        ['Enter', {}, 'select', 'select'], [' ', {}, 'select', 'select'],
        ['ArrowRight', {}, 'into', 'courses'], ['ArrowLeft', {}, null, 'back'], ['Escape', {}, null, 'out'],
        ['Enter', {altKey: true}, 'edit', 'editcompetency'], ['Delete', {}, 'delete', 'remove'],
        ['F10', {shiftKey: true}, 'menu', 'menu'], ['ContextMenu', {}, 'menu', 'menu'],
        ['z', {ctrlKey: true}, 'undo', 'undo'], ['z', {metaKey: true}, 'undo', 'undo'], ['Z', {ctrlKey: true}, 'undo', 'undo'],
        ['?', {shiftKey: true}, 'keys', 'keys'], ['?', {}, 'keys', 'keys'],
        ['ArrowUp', {altKey: true}, null, 'moveup'], ['ArrowDown', {altKey: true}, null, 'movedown'],
        // Not heard: to rename, to do again, and what walks.
        ['F2', {}, null, null],
        ['z', {ctrlKey: true, shiftKey: true}, null, null], ['z', {}, null, null], ['ArrowDown', {}, null, null],
        ['Delete', {shiftKey: true}, null, null], ['k', {ctrlKey: true}, null, null],
    ])('%s with %j is %s in the list and %s in the competencies', (key, held, list, competencies) => {
        expect(keyCommand({key, ...held}, 'list', false)).toBe(list);
        expect(keyCommand({key, ...held}, 'competencies', false)).toBe(competencies);
    });

    it.each([
        ['Enter', {}, 'follow'], [' ', {}, 'follow'], ['ArrowLeft', {}, 'back'], ['Escape', {}, 'out'],
        ['z', {ctrlKey: true}, 'undo'], ['?', {}, 'keys'],
        // What is done to a competency is not done from a course of it, and a link has the browser's menu.
        ['Delete', {}, null], ['ArrowUp', {altKey: true}, null], ['Enter', {altKey: true}, null], ['F10', {shiftKey: true}, null],
        ['ArrowRight', {}, null], ['ArrowDown', {}, null],
    ])('%s with %j is %s on a course', (key, held, command) => {
        expect(keyCommand({key, ...held}, 'courses', false)).toBe(command);
    });

    it('turns its side arrows with the page', () => {
        expect(keyCommand({key: 'ArrowLeft'}, 'list', true)).toBe('into');
        expect(keyCommand({key: 'ArrowRight'}, 'list', true)).toBeNull();
        expect(keyCommand({key: 'ArrowRight'}, 'competencies', true)).toBe('back');
        expect(keyCommand({key: 'ArrowLeft'}, 'competencies', true)).toBe('courses');
        expect(keyCommand({key: 'ArrowRight'}, 'courses', true)).toBe('back');
    });

    it('does its work once while it is held down, and still walks', () => {
        expect(keyCommand({key: 'Enter', repeat: true}, 'list', false)).toBe('held');
        expect(keyCommand({key: 'Delete', repeat: true}, 'list', false)).toBe('held');
        expect(keyCommand({key: 'ArrowDown', repeat: true}, 'list', false)).toBeNull();
    });

    it('goes on moving a competency for as long as it is held', () => {
        expect(keyCommand({key: 'ArrowDown', altKey: true, repeat: true}, 'competencies', false)).toBe('movedown');
        expect(keyCommand({key: 'ArrowUp', altKey: true, repeat: true}, 'competencies', false)).toBe('moveup');
        expect(keyCommand({key: 'Delete', repeat: true}, 'competencies', false)).toBe('held');
    });

    it('undoes nothing from a text field, nor under a window', () => {
        document.body.innerHTML = '<input><div></div>';
        expect(takesUndo(document.querySelector('div'), false)).toBe(true);
        expect(takesUndo(document.querySelector('input'), false)).toBe(false);
        expect(takesUndo(document.querySelector('div'), true)).toBe(false);
    });
});

describe('the options of the list', () => {
    const facts = {sort: 'due' as const, withhidden: false, hidden: 4, cancreate: true, total: 9};
    const ids = (more: object): string[] => optionItems(LABELS, {...facts, ...more}).map(({id}) => id);

    it('has the order in force, and the number of the hidden ones', () => {
        const items = optionItems(LABELS, facts);
        expect(items.filter(({checked}) => checked).map(({id}) => id)).toEqual(['sortdue']);
        expect(items.find(({id}) => id === 'showhidden')).toMatchObject({hint: '4', checkbox: true, checked: false});
    });

    it('tells a reader of no hidden one and lets them import nothing', () => {
        expect(ids({})).toEqual(['sortname', 'sortdue', 'showhidden', 'import', 'exportlist']);
        expect(ids({cancreate: false, hidden: 0})).toEqual(['sortname', 'sortdue', 'exportlist']);
        expect(ids({hidden: 0, total: 0})).toEqual(['sortname', 'sortdue', 'showhidden', 'import']);
    });
});
