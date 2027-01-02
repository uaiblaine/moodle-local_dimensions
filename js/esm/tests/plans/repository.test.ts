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
 * Tests of the one door of the plans tab to the server.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {readFileSync, readdirSync} from 'node:fs';
import {join} from 'node:path';
import {PATIENCE} from '../../src/hubv2/repository';
import {getTemplate} from '../../src/plans/repository';
import {hold, resetServer} from './server';

jest.mock('../../src/hubv2/amd', () => jest.requireActual('./server').amd);

const SOURCES = join(__dirname, '../../src/plans');

beforeEach(resetServer);

it('gives a request that nobody answers up in the end', async() => {
    jest.useFakeTimers();
    hold('get');
    const outcome = getTemplate(1, 0).catch((error: Error) => error.message);
    await jest.advanceTimersByTimeAsync(PATIENCE);
    expect(await outcome).toMatch(/504/);
    jest.useRealTimers();
});

// What a browser keeps under a name of the tab's own is no service's.
it('is the only file of the tab that names a service or core\'s client', () => {
    const served = /'core\/ajax'|'local_dimensions_(?!plans_)|'core_competency_|hubv2\/repository/;
    const named = readdirSync(SOURCES).filter((name) => served
        .test(readFileSync(join(SOURCES, name), 'utf8')));
    expect(named).toEqual(['repository.ts']);
});
