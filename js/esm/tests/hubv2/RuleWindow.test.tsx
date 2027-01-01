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
 * Tests for the window of a competency's rule with what drives it (userule.ts), over a small server: what is written and over what,
 * what is told of each end, in the window or where the person went on to, and what the Undo writes back.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, fireEvent, render, screen, within} from '@testing-library/react';
import {useRef} from 'react';
import type {ReactNode} from 'react';
import {PATIENCE} from '../../src/hubv2/formphase';
import {NO_RULE, POINTS, isSameRule} from '../../src/hubv2/rulefacts';
import type {RuleConfig} from '../../src/hubv2/rulefacts';
import RuleWindow from '../../src/hubv2/RuleWindow';
import {KEYS} from '../../src/hubv2/strings';
import type {Labels} from '../../src/hubv2/strings';
import type {Moves} from '../../src/hubv2/usemoves';
import {useRule} from '../../src/hubv2/userule';
import type {RuleHost, Rules} from '../../src/hubv2/userule';
import {ALL, LOST, pointsRule, ruleServer} from './fakerule';
import type {RuleServer} from './fakerule';

jest.mock('../../src/hubv2/amd', () => ({load: jest.fn(), notifyError: jest.fn(() => Promise.resolve())}));
jest.mock('../../src/hubv2/pending', () => ({track: (name: string, promise: Promise<unknown>) => promise}));

let server: RuleServer;
jest.mock('../../src/hubv2/repository', () => ({
    childrenOf: () => server.childrenOf(),
    updateRule: (id: number, config: RuleConfig) => server.updateRule(id, config),
}));

const NAME = 'A & B <b>';
const labels = {
    ...Object.fromEntries(KEYS.map((key) => [key, key])),
    'hubv2_rule_title': 'Rule of {$a}', 'hubv2_rule_which': 'Rule', 'hubv2_rule_then': 'When it is met',
    'hubv2_rule_needed': 'Points needed', 'hubv2_rule_new': 'New', 'managecompetencies_norule': 'No rule',
    'hubv2_rule_fault_needed': 'ONE OR MORE', 'hubv2_rule_fault_points': 'NONE OR MORE',
    'hubv2_rule_fault_short': 'GIVE {$a->gives}, NEED {$a->needed}', 'hubv2_rule_sum': '{$a->gives} OF {$a->needed}',
    'hubv2_sim_rulereal': 'FOR EVERYBODY',
    'hubv2_rule_erases': 'ERASES THE RULE', 'hubv2_rule_erasespoints': 'ERASES THE POINTS', 'hubv2_rule_none': 'DOES NOTHING',
    'hubv2_rule_notproficient': '{$a} COMPLETES NOTHING', 'hubv2_rule_later': 'LATER', 'hubv2_rule_unread': 'UNREAD',
    'central_rule_nochildren': 'NO CHILDREN', 'hubv2_rule_changed': 'CHANGED', 'hubv2_rule_left': 'LEFT: {$a}',
    'hubv2_rule_saved': '{$a} SAVED', 'hubv2_rule_undone': '{$a} UNDONE', 'hubv2_rule_notundone': '{$a} LEFT AS IT IS',
    'hubv2_rule_unknown': '{$a} UNKNOWN', 'hubv2_rule_unsaved': 'NOT READ, NOT SAVED', 'hubv2_rule_notsaved': '{$a} NOT SAVED.',
    'hubv2_rule_notsaved_changed': '{$a} NOT SAVED, CHANGED', 'hubv2_rule_notputback': '{$a} NOT PUT BACK.',
    'hubv2_rule_changed_kept': 'KEPT', 'hubv2_rule_changed_had': 'SAVED ALREADY', 'hubv2_rule_changed_taken': 'NOW {$a}',
    'hubv2_rule_changed_over': 'REPLACES {$a}', 'hubv2_rule_came': 'CAME: {$a}', 'hubv2_rule_came_points': 'NO POINTS: {$a}',
    'hubv2_rule_notundone_children': '{$a} HAS OTHER CHILDREN', 'hubv2_bulk_more': 'and {$a} more',
    'core:yes': 'Yes', 'core:no': 'No',
    'hubv2_unread': 'RELOAD', 'hubv2_insights_retry': 'Try again', 'hubv2_form_saving': 'SAVING', 'hubv2_form_ready': 'READY',
    'hubv2_form_loading': 'LOADING', 'hubv2_form_unanswered': 'UNANSWERED', 'hubv2_form_unsaved_title': 'Unsaved?',
    'hubv2_form_discard': 'Discard', 'hubv2_form_leave_title': 'Stop waiting?', 'hubv2_form_leave_button': 'Close anyway',
    'core:cancel': 'Cancel', 'core:savechanges': 'Save changes', 'core:closebuttontitle': 'Close', 'core:required': 'Required',
    'tool_lp:points': 'Points', 'tool_lp:pointsgivenfor': 'Points of {$a}', 'tool_lp:aisrequired': '{$a} is required',
    'tool_lp:competencyoutcome_none': 'None', 'tool_lp:competencyoutcome_evidence': 'Evidence',
    'tool_lp:competencyoutcome_recommend': 'Recommend', 'tool_lp:competencyoutcome_complete': 'Complete',
} as unknown as Labels;
const MODULES = [{type: ALL, name: 'All'}, {type: POINTS, name: 'Points'}];
const SCALE = [{id: 1, name: 'Not yet', isdefault: false, proficient: false}, {id: 2, name: 'Done', isdefault: true,
    proficient: true}];
const FIVE = pointsRule(5, [[14, 3, 1], [15, 2, 0], [16, 2, 0]]);
const HOUSE: RuleConfig = {ruletype: 'local_house\\competency_rule_house', ruleoutcome: 1, ruleconfig: '{"x":1}'};
const REFUSAL = {errorcode: 'nopermissions', message: 'You may not.'};

const moves = {whenQuiet: jest.fn(() => Promise.resolve()), wrote: jest.fn(), notify: jest.fn(), tell: jest.fn()};
const host = {put: jest.fn(), seen: jest.fn(), reread: jest.fn(() => Promise.resolve()), gone: jest.fn(), back: jest.fn()};
let rules: Rules;
let drawn: ReturnType<typeof render>;

/** What happens once a window was left, and what is told of it. */
type Late = [string, () => void, string];

/** What somebody asks for, and what happens meanwhile. */
type Already = [string, () => void, () => void];

/** A stored rule, what is changed of it, what happens meanwhile, what the fields show then and what is sent. */
type Offered = [string, RuleConfig, () => void, () => void, (string | undefined)[], RuleConfig];

/** What an Undo meets, what is told of it, and how many writes there were with the save's. */
type Kept = [string, () => void, string[], number];

/**
 * The page: a row that has the focus, and the window.
 *
 * @param {object} props The structure's scale, and whether a rule is simulated.
 * @returns {ReactNode} It.
 */
const Page = ({scale = SCALE, simulating}: {scale?: typeof SCALE, simulating?: boolean}): ReactNode => {
    const lent = useRef<RuleHost | null>(host);
    rules = useRule(labels, 9, moves as unknown as Moves, lent);
    return (
        <>
            <button type="button">Row</button>
            {rules.layer ? (
                <RuleWindow key={rules.layer.serial} labels={labels} name={rules.layer.name} modules={MODULES} scale={scale}
                    simulating={simulating} onRead={rules.read} onSave={rules.save} onClose={rules.close} onLostFocus={jest.fn()} />
            ) : null}
        </>
    );
};

/**
 * Let everything that was answered be drawn.
 *
 * @returns {Promise} Resolves then.
 */
const settle = async(): Promise<void> => {
    for (let turn = 0; turn < 3; turn++) {
        await act(async() => {
            for (let step = 0; step < 20; step++) {
                await Promise.resolve();
            }
        });
    }
};

/**
 * Open the window over what the server has.
 *
 * @returns {Promise} Resolves once it is drawn.
 */
const open = async(): Promise<void> => {
    act(() => rules.ask({...server.state.node, shortname: NAME}));
    await settle();
};

/**
 * Press a button of the last dialogue opened.
 *
 * @param {string} name The button.
 * @returns {Promise} Resolves once what it led to is drawn.
 */
const press = async(name: string): Promise<void> => {
    const dialogues = screen.getAllByRole('dialog', {hidden: true});
    fireEvent.click(within(dialogues[dialogues.length - 1]).getByRole('button', {name}));
    await settle();
};

/**
 * Type in a field.
 *
 * @param {string} name Its name.
 * @param {string} value The text.
 * @returns {void}
 */
const type = (name: string, value: string): void => {
    fireEvent.change(screen.getByRole('textbox', {name}), {target: {value}});
};

/**
 * Choose in a select.
 *
 * @param {string} name Its name.
 * @param {string} label The choice.
 * @returns {void}
 */
const choose = (name: string, label: string): void => {
    const field = screen.getByRole<HTMLSelectElement>('combobox', {name});
    const option = [...field.options].find((one) => one.text === label);
    fireEvent.change(field, {target: {value: option?.value}});
};

/**
 * What each child's row holds.
 *
 * @returns {Array} The name, with the label of a new one, the points and whether it is required.
 */
const rows = (): unknown[] => screen.queryAllByRole('rowheader').map((header) => {
    const row = header.parentElement as HTMLElement;
    return [header.textContent, within(row).getByRole<HTMLInputElement>('textbox').value,
        within(row).getByRole<HTMLInputElement>('checkbox').checked];
});

/**
 * What the fields over the table show: what a select shows is the browser's to say when its value is not offered.
 *
 * @returns {Array} The rule, what it does and the points needed, undefined for a field that is not there.
 */
const shown = (): (string | undefined)[] => [
    ...['Rule', 'When it is met'].map((name) =>
        screen.queryByRole<HTMLSelectElement>('combobox', {name})?.selectedOptions[0]?.text),
    screen.queryByRole<HTMLInputElement>('textbox', {name: 'Points needed'})?.value,
];

/**
 * Whether "Save changes" has something to do.
 *
 * @returns {boolean} Whether it has.
 */
const cansave = (): boolean => screen.getByRole('button', {name: 'Save changes'}).getAttribute('aria-disabled') !== 'true';

/**
 * What the window says of itself; core's toasts have a line of their own in it.
 *
 * @returns {string|null} The words.
 */
const said = (): string | null | undefined =>
    document.querySelector('.local-dimensions-hubv2-dialog-foot [role="status"]')?.textContent;

/**
 * What the message told of what went wrong.
 *
 * @returns {Array} The words.
 */
const told = (): string[] => moves.tell.mock.calls.map(([words]) => words.text);

beforeEach(() => {
    server = ruleServer();
    [...Object.values(moves), ...Object.values(host)].forEach((mock) => mock.mockClear());
    drawn = render(<Page />);
    screen.getByRole('button', {name: 'Row'}).focus();
});
afterEach(() => jest.useRealTimers());

describe('the window', () => {
    it('is there from the press on, with nothing to save, and shows the rule the server has', async() => {
        let answer: () => void = () => undefined;
        server.state.reading = new Promise((resolve) => {
            answer = resolve;
        });
        await open();
        expect(screen.getByRole('dialog', {name: `Rule of ${NAME}`})).toContainElement(document.activeElement as HTMLElement);
        expect([said(), cansave(), rows()]).toEqual(['LOADING', false, []]);
        act(() => rules.ask(server.state.node));
        expect(screen.getAllByRole('dialog')).toHaveLength(1);
        answer();
        await settle();
        expect(rows()).toEqual([['Judges', '3', true], ['Checks', '2', false], ['Considers', '2', false]]);
        expect(['Rule', 'When it is met'].map((name) =>
            screen.getByRole<HTMLSelectElement>('combobox', {name}).selectedOptions[0].text)).toEqual(['Points', 'Complete']);
        expect([said(), cansave()]).toEqual(['READY', false]);
        expect(screen.getByRole('textbox', {name: 'Points needed'})).toHaveAccessibleDescription('7 OF 5');
        await press('Save changes');
        expect([server.reads(), server.sent]).toEqual([1, []]);
    });

    it('hands on what it read, before anything is saved, and nothing where there is nothing to hand on', async() => {
        await open();
        expect([host.seen.mock.calls.map(([node]) => node.id), host.put.mock.calls]).toEqual([[server.state.node.id], []]);
        await press('Cancel');
        host.seen.mockClear();
        server.state.unread = new Error('Lost');
        await open();
        expect(host.seen).not.toHaveBeenCalled();
    });

    it('says while a rule is simulated that what it saves is no simulation, with what that takes away', async() => {
        await open();
        const save = (): HTMLElement => screen.getByRole('button', {name: 'Save changes'});
        expect([save().getAttribute('aria-describedby'), screen.queryByText(/FOR EVERYBODY/)]).toEqual([null, null]);
        drawn.rerender(<Page simulating />);
        expect(save()).toHaveAccessibleDescription('FOR EVERYBODY');
        choose('Rule', 'No rule');
        expect(save()).toHaveAccessibleDescription('FOR EVERYBODY ERASES THE RULE');
        // It is not a simulation that is saved.
        await press('Save changes');
        expect(server.state.rule).toMatchObject({ruletype: null});
    });

    it('offers to read again what could not be read', async() => {
        server.state.unread = LOST;
        await open();
        expect([said(), cansave(), screen.queryByRole('combobox')]).toEqual(['UNREAD', false, null]);
        server.state.unread = null;
        await press('Try again');
        expect(rows()).toHaveLength(3);
        // So is a structure that may not be read any more: nothing is said to be gone.
        await press('Cancel');
        server.state.readable = false;
        await open();
        expect([said(), host.gone.mock.calls]).toEqual(['UNREAD', []]);
    });

    it('has no rule to offer to a competency that lost its children, but none', async() => {
        server.state.children = [];
        await open();
        const which = screen.getByRole<HTMLSelectElement>('combobox', {name: 'Rule'});
        expect([[...which.options].map((option) => option.text), screen.queryByRole('table'), cansave()])
            .toEqual([['No rule', 'Points'], null, false]);
        expect(screen.getByRole('dialog')).toHaveTextContent('NO CHILDREN');
        choose('Rule', 'No rule');
        expect(cansave()).toBe(true);
        await press('Save changes');
        expect(server.sent).toEqual([[5, NO_RULE]]);
    });

    it('starts a new rule with completing, keeps what was typed for another, and says what completing gives', async() => {
        server.state.rule = NO_RULE;
        await open();
        expect(screen.queryByRole('combobox', {name: 'When it is met'})).toBeNull();
        choose('Rule', 'Points');
        const then = screen.getByRole<HTMLSelectElement>('combobox', {name: 'When it is met'});
        expect([then.selectedOptions[0].text, [...then.options].map((option) => option.text)])
            .toEqual(['Complete', ['Evidence', 'Recommend', 'Complete']]);
        type('Points of Judges', '4');
        choose('Rule', 'All');
        expect(screen.queryByRole('table')).toBeNull();
        choose('Rule', 'Points');
        expect(rows()[0]).toEqual(['Judges', '4', false]);
        expect(screen.getByRole('dialog')).not.toHaveTextContent('COMPLETES NOTHING');
    });

    it('warns of a default value that is not proficient, for a rule that completes alone', async() => {
        server.state.node = {...server.state.node, scalevalues: [{...SCALE[0], isdefault: true}, {...SCALE[1], isdefault: false}]};
        await open();
        expect(screen.getByRole('dialog')).toHaveTextContent('Not yet COMPLETES NOTHING');
        choose('When it is met', 'Recommend');
        expect(screen.getByRole('dialog')).not.toHaveTextContent('COMPLETES NOTHING');
    });

    it('offers the outcome "None" only where it is stored, and says that it does nothing', async() => {
        server.state.rule = {...FIVE, ruleoutcome: 0};
        await open();
        const then = screen.getByRole<HTMLSelectElement>('combobox', {name: 'When it is met'});
        expect([then.selectedOptions[0].text, cansave()]).toEqual(['None', false]);
        expect(screen.getByRole('dialog')).toHaveTextContent('DOES NOTHING');
    });

    it('keeps another plugin\'s rule by its own name', async() => {
        server.state.rule = HOUSE;
        server.state.node = {...server.state.node, rulelabel: 'House rule'};
        await open();
        expect(screen.getByRole<HTMLSelectElement>('combobox', {name: 'Rule'}).selectedOptions[0].text).toBe('House rule');
        choose('When it is met', 'Complete');
        await press('Save changes');
        expect(server.sent).toEqual([[5, {...HOUSE, ruleoutcome: 2}]]);
    });

    it('says over its buttons what saving takes away', async() => {
        await open();
        const dialogue = screen.getByRole('dialog');
        expect(dialogue).not.toHaveTextContent('ERASES');
        choose('Rule', 'All');
        expect(dialogue.querySelector('.local-dimensions-hubv2-dialog-loss')).toHaveTextContent('ERASES THE POINTS');
        choose('Rule', 'No rule');
        expect(dialogue.querySelector('.local-dimensions-hubv2-dialog-loss')).toHaveTextContent('ERASES THE RULE');
    });

    it('says a warning that a choice brings in its one line, each time and not as it opens, tied to its control', async() => {
        server.state.node = {...server.state.node, scalevalues: [{...SCALE[0], isdefault: true}, {...SCALE[1], isdefault: false}]};
        await open();
        const save = screen.getByRole('button', {name: 'Save changes'});
        /** The select that says what the rule does; it goes with the rule. */
        const then = (): HTMLElement => screen.getByRole('combobox', {name: 'When it is met'});
        expect([said(), save.getAttribute('aria-describedby')]).toEqual(['READY', null]);
        expect(then()).toHaveAccessibleDescription('Not yet COMPLETES NOTHING');
        const heard = [['When it is met', 'Evidence'], ['When it is met', 'Complete'], ['Rule', 'All'], ['Rule', 'Points'],
            ['Rule', 'All'], ['Rule', 'No rule']].map(([field, label]) => {
            choose(field, label);
            return said();
        });
        expect(heard).toEqual(['', 'Not yet COMPLETES NOTHING', 'ERASES THE POINTS', '', 'ERASES THE POINTS', 'ERASES THE RULE']);
        expect(save).toHaveAccessibleDescription('ERASES THE RULE');
        choose('Rule', 'Points');
        choose('When it is met', 'Evidence');
        expect([then().getAttribute('aria-describedby'), save.getAttribute('aria-describedby')]).toEqual([null, null]);
        // What is typed brings no warning, and takes none away.
        choose('Rule', 'All');
        choose('Rule', 'Points');
        type('Points of Judges', '4');
        expect(said()).toBe('');
    });
});

describe('a mistake', () => {
    it('is told on each field at the press, the focus goes to the first, and the words go as it is mended', async() => {
        await open();
        type('Points of Judges', '2-');
        type('Points of Considers', '1,5');
        const fields = ['Judges', 'Checks', 'Considers'].map((name) => screen.getByRole('textbox', {name: `Points of ${name}`}));
        expect(fields.map((field) => field.getAttribute('aria-invalid'))).toEqual([null, null, null]);
        await press('Save changes');
        expect(fields.map((field) => field.getAttribute('aria-invalid'))).toEqual(['true', null, 'true']);
        expect([document.activeElement, server.reads(), server.sent]).toEqual([fields[0], 1, []]);
        expect(fields[0]).toHaveAccessibleDescription('NONE OR MORE');
        type('Points of Judges', '3');
        expect(fields.map((field) => field.getAttribute('aria-invalid'))).toEqual([null, null, 'true']);
        await press('Save changes');
        expect(document.activeElement).toBe(fields[2]);
        // The points needed stand first.
        type('Points needed', '0');
        await press('Save changes');
        expect(document.activeElement).toBe(screen.getByRole('textbox', {name: 'Points needed'}));
        expect(document.activeElement).toHaveAccessibleDescription('ONE OR MORE');
    });

    it('is also a sum that does not reach what is needed, in sight in the footer as it is typed', async() => {
        await open();
        type('Points needed', '8');
        const sum = document.querySelector('[data-region="rule-sum"]');
        expect([sum?.textContent, sum?.classList.contains('local-dimensions-hubv2-rulesum--short')]).toEqual(['7 OF 8', true]);
        expect(said()).toBe('READY');
        fireEvent.blur(screen.getByRole('textbox', {name: 'Points needed'}));
        expect(said()).toBe('7 OF 8');
        await press('Save changes');
        expect([document.activeElement?.getAttribute('aria-invalid'), server.sent]).toEqual(['true', []]);
        expect(document.activeElement).toHaveAccessibleDescription('GIVE 7, NEED 8');
        type('Points of Checks', '3');
        expect([document.activeElement?.getAttribute('aria-invalid'),
            sum?.classList.contains('local-dimensions-hubv2-rulesum--short')]).toEqual([null, false]);
    });
});

describe('a save', () => {
    it('sends the id and the three fields alone, over what it read again, and then gives the focus back', async() => {
        await open();
        type('Points of Checks', '4');
        const page: unknown[] = [];
        moves.notify.mockImplementationOnce(() => page.push([screen.queryByRole('dialog'), document.activeElement?.textContent]));
        await press('Save changes');
        expect(server.sent).toEqual([[5, pointsRule(5, [[14, 3, 1], [15, 4, 0], [16, 2, 0]])]]);
        expect([server.reads(), moves.whenQuiet.mock.calls.length]).toEqual([2, 1]);
        expect(moves.wrote).toHaveBeenCalledTimes(1);
        expect(page).toEqual([[null, 'Row']]);
        expect([moves.notify.mock.calls[0][0], host.reread.mock.calls, told()])
            .toEqual([{text: `${NAME} SAVED`, said: `${NAME} SAVED`, failed: false}, [[5]], []]);
        moves.notify.mock.calls[0][1].back();
        expect(host.back).toHaveBeenCalledWith(5);
    });

    it('writes nothing when a child came or went meanwhile, and shows it before the next press writes', async() => {
        await open();
        type('Points of Judges', '4');
        server.add(17, 'Cites');
        server.remove(15);
        await press('Save changes');
        expect([server.sent, moves.wrote.mock.calls]).toEqual([[], []]);
        expect(rows()).toEqual([['Judges', '4', true], ['Considers', '2', false], ['CitesNew', '0', false]]);
        expect(document.activeElement).toHaveTextContent(/^CHANGED KEPTNO POINTS: CitesLEFT: Checks$/);
        expect(screen.getByRole('textbox', {name: 'Points of Cites'})).toHaveAccessibleDescription('New');
        expect(host.put.mock.calls).toEqual([[expect.objectContaining(NO_RULE)]]);
        expect(cansave()).toBe(true);
        type('Points of Cites', 'x');
        await press('Save changes');
        expect(screen.getByRole('textbox', {name: 'Points of Cites'})).toHaveAccessibleDescription('NONE OR MORE New');
        type('Points of Cites', '1');
        await press('Save changes');
        expect(server.sent).toEqual([[5, pointsRule(5, [[14, 4, 1], [16, 2, 0], [17, 1, 0]])]]);
        // Core had emptied the rule, so there is none to go back to.
        expect(moves.notify.mock.calls[0][1].undo).toBeNull();
    });

    it('writes no first rule either over children that are others, where the rule says nothing of it', async() => {
        server.state.rule = NO_RULE;
        await open();
        choose('Rule', 'Points');
        type('Points of Judges', '4');
        server.add(17, 'Cites');
        await press('Save changes');
        expect([server.sent, rows()[3]]).toEqual([[], ['CitesNew', '0', false]]);
        expect(document.activeElement).toHaveTextContent('CHANGED');
    });

    it('writes nothing over a rule that is another by then', async() => {
        await open();
        type('Points of Judges', '4');
        server.state.rule = {ruletype: ALL, ruleoutcome: 1, ruleconfig: null};
        await press('Save changes');
        expect([server.sent, rows()[0]]).toEqual([[], ['Judges', '4', true]]);
        expect(document.activeElement).toHaveTextContent(/^CHANGED KEPTNOW When it is met: EvidenceREPLACES Rule: All$/);
        await press('Save changes');
        expect(server.sent).toEqual([[5, pointsRule(5, [[14, 4, 1], [15, 2, 0], [16, 2, 0]], 1)]]);
    });

    it('keeps what was changed alone, and shows in every other field what somebody stored meanwhile', async() => {
        const theirs: [number, number, number][] = [[14, 1, 0], [15, 1, 0], [16, 4, 1]];
        await open();
        choose('When it is met', 'Evidence');
        server.state.rule = pointsRule(3, theirs);
        await press('Save changes');
        expect([server.sent, rows()]).toEqual([[], [['Judges', '1', false], ['Checks', '1', false], ['Considers', '4', true]]]);
        expect(shown()).toEqual(['Points', 'Evidence', '3']);
        // Five are named, and the rest counted.
        expect(document.activeElement).toHaveTextContent(new RegExp('^CHANGED KEPTNOW Points needed: 3; Points of Judges: 1; '
            + 'Points of Checks: 1; Points of Considers: 4; Judges is required: No; and 1 more$'));
        await press('Save changes');
        expect(server.sent).toEqual([[5, pointsRule(3, theirs, 1)]]);
    });

    it('names what is stored in a field both changed, where what was typed stays', async() => {
        await open();
        type('Points needed', '6');
        type('Points of Judges', '4');
        server.state.rule = pointsRule(3, [[14, 1, 1], [15, 2, 0], [16, 2, 0]]);
        await press('Save changes');
        expect([shown()[2], rows()[0]]).toEqual(['6', ['Judges', '4', true]]);
        expect(document.activeElement).toHaveTextContent(/^CHANGED KEPTREPLACES Points needed: 3; Points of Judges: 1$/);
    });

    it.each<Already>([
        ['no rule, which core left of it when a child came', () => choose('Rule', 'No rule'), () => server.add(17, 'Cites')],
        ['the same points', () => type('Points needed', '6'), () => {
            server.state.rule = pointsRule(6, [[14, 3, 1], [15, 2, 0], [16, 2, 0]]);
        }],
        ['the same rule without points, over other children', () => choose('Rule', 'All'), () => {
            server.add(17, 'Cites');
            server.state.rule = {ruletype: ALL, ruleoutcome: 2, ruleconfig: null};
        }],
    ])('ends as saved when what it asks is there by then, and writes nothing: %s', async(name, change, meanwhile) => {
        await open();
        change();
        meanwhile();
        await press('Save changes');
        expect([screen.queryByRole('dialog'), server.sent, moves.wrote.mock.calls, host.reread.mock.calls])
            .toEqual([null, [], [], [[5]]]);
        // It wrote nothing, so there is nothing of its own to take back.
        expect([moves.notify.mock.calls[0][0].text, moves.notify.mock.calls[0][1].undo]).toEqual([`${NAME} SAVED`, null]);
    });

    it('says that nothing is left to save when what was changed is stored with other things', async() => {
        await open();
        choose('When it is met', 'Evidence');
        server.state.rule = pointsRule(3, [[14, 3, 1], [15, 2, 0], [16, 2, 0]], 1);
        await press('Save changes');
        expect(document.activeElement).toHaveTextContent(/^CHANGED SAVED ALREADYNOW Points needed: 3$/);
        expect(cansave()).toBe(false);
        await press('Cancel');
        expect([screen.queryByRole('dialog'), server.sent]).toEqual([null, []]);
    });

    it.each<Offered>([
        ['an outcome of none that somebody mended', {...FIVE, ruleoutcome: 0}, () => type('Points of Judges', '4'), () => {
            server.state.rule = FIVE;
        }, ['Points', 'Complete', '5'], pointsRule(5, [[14, 4, 1], [15, 2, 0], [16, 2, 0]])],
        ['an outcome of none whose rule core emptied', {...FIVE, ruleoutcome: 0}, () => type('Points of Judges', '4'),
            () => server.remove(16), ['Points', 'None', '5'], pointsRule(5, [[14, 4, 1], [15, 2, 0]], 0)],
        ['another plugin\'s rule that core emptied', HOUSE, () => choose('When it is met', 'Complete'), () => server.remove(16),
            ['House rule', 'Complete', undefined], {...HOUSE, ruleoutcome: 2}],
    ])('sends what its fields show: %s', async(name, stored, change, meanwhile, fields, sent) => {
        server.state.rule = stored;
        server.state.node = {...server.state.node, rulelabel: 'House rule'};
        await open();
        change();
        meanwhile();
        server.state.node = {...server.state.node, rulelabel: ''};
        await press('Save changes');
        expect([server.sent, shown()]).toEqual([[], fields]);
        await press('Save changes');
        expect(server.sent).toEqual([[5, sent]]);
    });

    it('has none left to choose once every child went, and does not say that what was typed was kept', async() => {
        await open();
        type('Points of Judges', '4');
        [14, 15, 16].forEach((id) => server.remove(id));
        await press('Save changes');
        expect([shown(), cansave()]).toEqual([['No rule', undefined, undefined], false]);
        expect(document.activeElement).toHaveTextContent(/^CHANGEDLEFT: Judges, Checks, ConsidersNOW Rule: No rule$/);
    });

    it('keeps what was typed after a refusal, and says it in the server\'s words', async() => {
        await open();
        type('Points of Judges', '4');
        server.state.refusal = REFUSAL;
        await press('Save changes');
        expect([screen.getByRole('alert').textContent, rows()[0], cansave()])
            .toEqual(['You may not.', ['Judges', '4', true], true]);
        server.state.refusal = null;
        server.state.unread = REFUSAL;
        await press('Save changes');
        expect([screen.getByRole('alert').textContent, server.sent.length]).toEqual(['You may not.', 1]);
        expect([told(), moves.notify.mock.calls]).toEqual([[], []]);
    });

    it('writes nothing over what it could not read again, and says nothing is gone', async() => {
        await open();
        type('Points of Judges', '4');
        server.state.unread = LOST;
        await press('Save changes');
        server.state.unread = null;
        server.state.readable = false;
        await press('Save changes');
        expect([screen.getByRole('alert').textContent, server.sent, rows()[0], host.gone.mock.calls])
            .toEqual(['NOT READ, NOT SAVED', [], ['Judges', '4', true], []]);
        server.state.readable = true;
        server.state.found = false;
        await press('Save changes');
        expect([screen.queryByRole('dialog'), host.gone.mock.calls]).toEqual([null, [[5, NAME]]]);
    });

    it('closes for a competency that is gone as the window opens, or as core is asked', async() => {
        server.state.found = false;
        await open();
        server.state.found = true;
        await open();
        type('Points of Judges', '4');
        // As a site that shows no debugging says it.
        server.state.refusal = {errorcode: 'invalidrecordunknown', message: 'x'};
        await press('Save changes');
        expect([screen.queryByRole('dialog'), host.gone.mock.calls, document.activeElement?.textContent])
            .toEqual([null, [[5, NAME], [5, NAME]], 'Row']);
    });

    it('that nobody answered is saved when the server has it, and not known when it has not', async() => {
        await open();
        type('Points of Judges', '4');
        server.state.lost = 'before';
        await press('Save changes');
        expect([screen.getByRole('alert').textContent, rows()[0], moves.notify.mock.calls])
            .toEqual([`${NAME} UNKNOWN`, ['Judges', '4', true], []]);
        server.state.lost = 'after';
        await press('Save changes');
        expect([screen.queryByRole('dialog'), moves.notify.mock.calls[0]?.[0].text]).toEqual([null, `${NAME} SAVED`]);
    });

    it('that came late after all is the window\'s own, and the Undo goes back to what was before it', async() => {
        await open();
        type('Points of Judges', '4');
        server.state.lost = 'before';
        await press('Save changes');
        const [[, sent]] = server.sent;
        server.state.rule = sent;
        server.state.lost = null;
        type('Points of Judges', '6');
        await press('Save changes');
        expect([server.sent.length, moves.notify.mock.calls.length]).toEqual([2, 1]);
        await act(async() => moves.notify.mock.calls[0][1].undo());
        await settle();
        expect(isSameRule(server.state.rule, FIVE)).toBe(true);
        // The control: the same rule put there while nothing was sent is somebody else's.
        await open();
        type('Points of Judges', '6');
        server.state.rule = sent;
        await press('Save changes');
        expect(document.activeElement).toHaveTextContent('CHANGED');
    });

    it('says to reload when what became of it cannot be read either', async() => {
        await open();
        type('Points of Judges', '4');
        server.state.lost = 'before';
        server.state.meantime = () => {
            server.state.unread = LOST;
        };
        await press('Save changes');
        expect(screen.getByRole('alert')).toHaveTextContent(`${NAME} UNKNOWN RELOAD`);
    });
});

describe('closing', () => {
    it('asks before typed points are lost and not before', async() => {
        for (const change of [() => undefined, () => type('Points of Judges', '03')]) {
            await open();
            change();
            fireEvent.keyDown(screen.getByRole('dialog'), {key: 'Escape'});
            await settle();
            expect([screen.queryByRole('dialog'), document.activeElement?.textContent]).toEqual([null, 'Row']);
        }
        await open();
        type('Points of Judges', '4');
        choose('Rule', 'No rule');
        fireEvent.keyDown(screen.getByRole('dialog'), {key: 'Escape'});
        await settle();
        expect(screen.getByRole('dialog', {name: 'Unsaved?'})).toBeInTheDocument();
        await press('Cancel');
        choose('Rule', 'Points');
        expect(rows()[0]).toEqual(['Judges', '4', true]);
        await press('Cancel');
        await press('Discard');
        expect([screen.queryByRole('dialog'), server.sent]).toEqual([null, []]);
    });

    /**
     * Save, wait for long, and wish to close the window over it.
     *
     * @returns {Promise} Resolves with what gives the server's answer, while the question is open.
     */
    const waitLong = async(): Promise<() => Promise<void>> => {
        await open();
        type('Points of Judges', '4');
        let answer: () => void = () => undefined;
        server.state.writing = new Promise((resolve) => {
            answer = resolve;
        });
        jest.useFakeTimers();
        fireEvent.click(screen.getByRole('button', {name: 'Save changes'}));
        await act(async() => {
            await jest.advanceTimersByTimeAsync(PATIENCE - 1);
        });
        const foot = screen.getByRole('button', {name: 'Cancel'});
        [() => fireEvent.keyDown(screen.getByRole('dialog'), {key: 'Escape'}), () => fireEvent.click(foot),
            () => fireEvent.click(screen.getByRole('button', {name: 'Close'})),
            () => fireEvent.mouseDown(screen.getByRole('dialog').parentElement as HTMLElement)].forEach((way) => act(() => {
            way();
        }));
        // What is typed while it is out would be in no save.
        type('Points of Judges', '9');
        expect([screen.getAllByRole('dialog').length, said(), rows()[0], rules.busy()])
            .toEqual([1, 'SAVING', ['Judges', '4', true], true]);
        await act(async() => {
            await jest.advanceTimersByTimeAsync(1);
        });
        jest.useRealTimers();
        expect(said()).toBe('UNANSWERED');
        await press('Cancel');
        expect(screen.getByRole('dialog', {name: 'Stop waiting?'})).toBeInTheDocument();
        return async() => {
            answer();
            await settle();
        };
    };

    /**
     * Close the window over a save that is out.
     *
     * @returns {Promise} Resolves with what gives the server's answer.
     */
    const leave = async(): Promise<() => Promise<void>> => {
        const answer = await waitLong();
        await press('Close anyway');
        expect([screen.queryByRole('dialog'), rules.busy(), rules.open()]).toEqual([null, true, false]);
        return answer;
    };

    it('is asked no more once the answer came: the question goes, and the window has the answer to show', async() => {
        const answer = await waitLong();
        server.state.refusal = REFUSAL;
        await answer();
        const [dialogue, ...others] = screen.getAllByRole('dialog', {hidden: true});
        expect([others, screen.getByRole('alert').textContent, rows()[0], cansave(), told()])
            .toEqual([[], 'You may not.', ['Judges', '4', true], true, []]);
        expect(dialogue).toContainElement(document.activeElement as HTMLElement);
        // It asks again, of what was typed this time.
        await press('Cancel');
        expect(screen.getByRole('dialog', {name: 'Unsaved?'})).toBeInTheDocument();
    });

    it('is not possible while it saves, and after eight seconds is, to be told where the person is', async() => {
        const answer = await leave();
        await open();
        await answer();
        // Another window opened meanwhile stays.
        expect([screen.getAllByRole('dialog').length, moves.notify.mock.calls[0][0].text, told(), rules.busy()])
            .toEqual([1, `${NAME} SAVED`, [], false]);
    });

    it.each<Late>([
        ['refused', () => {
            server.state.refusal = REFUSAL;
        }, `${NAME} NOT SAVED. You may not.`],
        ['unanswered', () => {
            server.state.lost = 'before';
        }, `${NAME} UNKNOWN`],
    ])('leaves a save that ends %s to be told in the message', async(name, end, words) => {
        const answer = await leave();
        end();
        await answer();
        expect([told(), moves.notify.mock.calls]).toEqual([[words], []]);
    });

    it.each<Late>([
        ['since somebody changed it', () => server.add(17, 'Cites'), `${NAME} NOT SAVED, CHANGED`],
        ['since it could not be read again', () => {
            server.state.unread = LOST;
        }, `${NAME} NOT SAVED. RELOAD`],
        ['since the structure may not be read any more', () => {
            server.state.readable = false;
        }, `${NAME} NOT SAVED. RELOAD`],
    ])('leaves one that was never sent to be told there too, %s', async(name, end, words) => {
        await open();
        type('Points of Judges', '4');
        let answer: () => void = () => undefined;
        server.state.reading = new Promise((resolve) => {
            answer = resolve;
        });
        await press('Save changes');
        act(() => rules.close());
        end();
        answer();
        await settle();
        expect([told(), server.sent, screen.queryByRole('dialog')]).toEqual([[words], [], null]);
    });
});

describe('the Undo', () => {
    /**
     * Save a rule and press its Undo.
     *
     * @param {Function} between What happens in between.
     * @returns {Promise} Resolves once it is told.
     */
    const undo = async(between: () => void = () => undefined): Promise<void> => {
        await open();
        choose('Rule', 'All');
        await press('Save changes');
        const [[, notice]] = moves.notify.mock.calls;
        [moves.notify, moves.wrote, host.reread].forEach((mock) => mock.mockClear());
        between();
        await act(async() => notice.undo());
        await settle();
    };

    it('writes the three fields there were back, and says so', async() => {
        await undo();
        expect(server.sent[1]).toEqual([5, FIVE]);
        expect([moves.notify.mock.calls[0][0].text, moves.notify.mock.calls[0][1].undo, moves.wrote.mock.calls.length,
            host.reread.mock.calls]).toEqual([`${NAME} UNDONE`, null, 1, [[5]]]);
    });

    it.each<Kept>([
        ['a rule that is another by then', () => {
            server.state.rule = pointsRule(3, [[14, 3, 0]]);
        }, [`${NAME} LEFT AS IT IS`], 1],
        ['one that core emptied for a child that came', () => server.add(17, 'Cites'), [`${NAME} LEFT AS IT IS`], 1],
        ['one it cannot read', () => {
            server.state.unread = LOST;
        }, [`${NAME} NOT PUT BACK. RELOAD`], 1],
        ['one it may not read', () => {
            server.state.readable = false;
        }, [`${NAME} NOT PUT BACK. RELOAD`], 1],
        ['one the server refuses to let go of', () => {
            server.state.refusal = REFUSAL;
        }, [`${NAME} NOT PUT BACK. You may not.`], 2],
        ['one of a competency that is gone', () => {
            server.state.found = false;
        }, [], 1],
    ])('leaves %s, and says why', async(name, between, words, writes) => {
        await undo(between);
        expect([told(), server.sent.length, moves.notify.mock.calls]).toEqual([words, writes, []]);
        expect(host.gone.mock.calls).toEqual(words.length === 0 ? [[5, NAME]] : []);
    });

    it.each([
        ['came', () => server.add(17, 'Cites')], ['went', () => server.remove(15)],
    ])('puts no points back over other children, where a rule taken away says nothing of it: one %s', async(name, meanwhile) => {
        await open();
        choose('Rule', 'No rule');
        await press('Save changes');
        host.put.mockClear();
        meanwhile();
        await act(async() => moves.notify.mock.calls[0][1].undo());
        await settle();
        expect([server.sent.length, server.state.rule, told(), moves.notify.mock.calls.length])
            .toEqual([1, NO_RULE, [`${NAME} HAS OTHER CHILDREN`], 1]);
        expect(host.put).toHaveBeenCalledTimes(1);
    });

    it('puts a rule without points back over whatever children there are', async() => {
        server.state.rule = {ruletype: ALL, ruleoutcome: 2, ruleconfig: null};
        await open();
        choose('Rule', 'No rule');
        await press('Save changes');
        server.add(17, 'Cites');
        await act(async() => moves.notify.mock.calls[0][1].undo());
        await settle();
        expect([server.state.rule.ruletype, told()]).toEqual([ALL, []]);
    });

    it('shows the workspace what it found in place of what was saved', async() => {
        await undo(() => {
            server.state.rule = pointsRule(3, [[14, 3, 0]]);
        });
        expect(host.put.mock.calls).toEqual([[expect.objectContaining(pointsRule(3, [[14, 3, 0]]))]]);
    });

    it('is not offered for a competency that had no rule', async() => {
        server.state.rule = NO_RULE;
        await open();
        choose('Rule', 'All');
        await press('Save changes');
        expect(moves.notify.mock.calls[0][1].undo).toBeNull();
    });
});
