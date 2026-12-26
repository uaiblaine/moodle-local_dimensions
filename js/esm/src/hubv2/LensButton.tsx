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
 * The lens, a button of the workspace's bar that opens the menu of the lenses and of what the usage one counts.
 *
 * Off, it is called after the lens; on, after the one in force, whose icon it draws. Its word gives way with the bar's
 * (barfit.ts), and is its name all the same. What the menu offers is taken as it opens:
 * an answer that comes meanwhile would put a lens under a key already on its way to another. Every choice closes it, and gives
 * the focus back to the button. A measure is never disabled for want of its lens: choosing one turns the lens on with it, and
 * none is ticked while it is off.
 *
 * @module     local_dimensions/hubv2/LensButton
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useState} from 'react';
import type {KeyboardEvent, ReactNode, RefObject} from 'react';
import {BAR_TIP} from './barfit';
import {lensAction, specOf} from './commands';
import {LENSES, MEASURES} from './insights';
import type {Lens, Measure} from './insights';
import {LENS_LABELS, MEASURE_LABELS} from './lenses';
import Menu from './Menu';
import type {MenuItem} from './Menu';
import type {Labels} from './strings';

/** The button's props. */
export type LensButtonProps = {
    labels: Labels,
    lens: Lens,
    measure: Measure,
    // The lenses offered now.
    offered: Lens[],
    // Whether a move asks its question or the commands are open, over everything: the menu closes.
    asked: boolean,
    rtl: boolean,
    mac: boolean,
    buttonRef: RefObject<HTMLButtonElement | null>,
    onLens: (lens: Lens) => void,
    // A measure chosen, which turns the usage lens on.
    onMeasure: (measure: Measure) => void,
};

/** Cards painted by a value: the lens itself, while none is on. */
const LENS_ICON = (
    <svg className="local-dimensions-hubv2-lensicon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"
        aria-hidden="true">
        <rect x="3" y="4" width="8" height="7" rx="1.5" fill="currentColor" />
        <rect x="13" y="4" width="8" height="7" rx="1.5" />
        <rect x="3" y="13" width="8" height="7" rx="1.5" />
        <rect x="13" y="13" width="8" height="7" rx="1.5" fill="currentColor" fillOpacity=".45" />
    </svg>
);

/**
 * The button and, while it is open, its menu.
 *
 * @param {object} props The props.
 * @returns {ReactNode} The button.
 */
const LensButton = (props: LensButtonProps): ReactNode => {
    const {labels, lens, measure, offered, asked, rtl, mac, buttonRef, onLens, onMeasure} = props;
    const [menu, setMenu] = useState<Lens[] | null>(null);
    const on = lens !== 'none';
    const word = on ? labels[specOf(lensAction(lens)).label] : labels.hubv2_lens;

    useEffect(() => {
        if (asked) {
            setMenu(null);
        }
    }, [asked]);

    /**
     * Open the menu with Down or Up; Enter and Space press the button.
     *
     * @param {object} event The key event.
     * @returns {void}
     */
    const onKeyDown = (event: KeyboardEvent): void => {
        if (menu === null && ['ArrowDown', 'ArrowUp'].includes(event.key)) {
            event.preventDefault();
            setMenu(offered);
        }
    };

    /**
     * Close the menu; the focus goes back to the button unless a press elsewhere closed it.
     *
     * @param {boolean} outside Whether one did.
     * @returns {void}
     */
    const close = (outside: boolean): void => {
        setMenu(null);
        if (!outside) {
            buttonRef.current?.focus();
        }
    };

    /**
     * Take a choice.
     *
     * @param {string} id The item.
     * @returns {void}
     */
    const choose = (id: string): void => {
        close(false);
        const next = LENSES.find((value) => value === id);
        const counted = MEASURES.find((value) => value === id);
        if (next) {
            onLens(next);
        } else if (counted) {
            onMeasure(counted);
        }
    };

    /**
     * The menu's items: the lenses and, with usage among them, what it counts.
     *
     * @param {Array} lenses The lenses offered as it opened.
     * @returns {Array} The items.
     */
    const items = (lenses: Lens[]): MenuItem[] => [
        ...lenses.map((value) => ({id: value, label: labels[LENS_LABELS[value]], icon: specOf(lensAction(value)).icon,
            radio: 'lens', checked: value === lens})),
        ...(lenses.includes('usage') ? MEASURES : []).map((value, index) => ({id: value, label: labels[MEASURE_LABELS[value]],
            radio: 'measure', checked: lens === 'usage' && value === measure, separator: index === 0})),
    ];

    return (
        <>
            <button
                ref={buttonRef}
                type="button"
                className={`${BAR_TIP} ${on ? 'local-dimensions-hubv2-lensbtn local-dimensions-hubv2-lensbtn-on'
                    : 'local-dimensions-hubv2-lensbtn'} local-dimensions-hubv2-bartool local-dimensions-hubv2-iconbtn`}
                data-dim-tip={word}
                aria-label={word}
                aria-haspopup="menu"
                aria-expanded={menu !== null}
                onClick={() => (menu === null ? setMenu(offered) : close(false))}
                onKeyDown={onKeyDown}
            >
                {on ? <i className={`fa ${specOf(lensAction(lens)).icon}`} aria-hidden="true" /> : LENS_ICON}
                <span className="local-dimensions-hubv2-bar-toolword">{word}</span>
                <i className="fa fa-chevron-down local-dimensions-hubv2-iconbtn-chevron" aria-hidden="true" />
            </button>
            {menu && buttonRef.current ? (
                <Menu
                    label={labels.hubv2_lens}
                    items={items(menu)}
                    groups={{lens: {label: labels.hubv2_lens, heading: false},
                        measure: {label: labels.hubv2_lens_measure, heading: true}}}
                    anchor={buttonRef.current}
                    pane={null}
                    rtl={rtl}
                    mac={mac}
                    onRun={choose}
                    onClose={close}
                />
            ) : null}
        </>
    );
};

export default LensButton;
