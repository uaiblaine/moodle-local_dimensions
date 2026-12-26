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
 * A minimal Chrome DevTools Protocol client for the imagery renderer: no dependency beyond Node,
 * and Chrome driven over a pipe instead of a port. Taken from moodle-dev's bin/lib/shots/cdp.mjs.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {spawn} from 'node:child_process';
import {existsSync, mkdtempSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const CHROME = process.env.CHROME_BIN || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

// The signals that end a script by default.
const SIGNALS = ['SIGINT', 'SIGTERM', 'SIGHUP'];

/**
 * Launch a headless Chrome on a throwaway profile and connect to its browser target.
 *
 * Chrome and its profile go with browser.close(), and with this process when it ends first: an
 * uncaught error, process.exit() or one of SIGNALS. After a SIGKILL Chrome still ends by itself,
 * because its pipe closes, and only the profile is left in the temporary directory.
 *
 * @param {string[]} flags Chrome's flags, beside the ones every launch has.
 * @returns {Promise<Browser>}
 */
export const launch = async(flags) => {
    if (!existsSync(CHROME)) {
        throw new Error(`No Chrome at ${CHROME}: install Google Chrome or set CHROME_BIN`);
    }
    const profile = mkdtempSync(join(tmpdir(), 'dimensions-imagery-'));
    // A pipe and never a debugging port: when Docker publishes the port on 127.0.0.1, Chrome takes
    // the same one on [::1] without an error, and http://localhost of that stack answers 404.
    // Detached is a process group of its own: one signal then reaches Chrome and its helpers.
    const child = spawn(CHROME, [
        '--headless=new',
        '--remote-debugging-pipe',
        `--user-data-dir=${profile}`,
        '--no-first-run',
        ...flags,
        'about:blank',
    ], {detached: true, stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe']});

    // Synchronous throughout: nothing asynchronous runs in an "exit" listener.
    const discard = () => {
        process.off('exit', discard);
        SIGNALS.forEach((signal) => process.off(signal, onSignal));
        try {
            process.kill(-child.pid, 'SIGKILL');
        } catch {
            // Chrome has ended already, or never started.
        }
        try {
            rmSync(profile, {recursive: true, force: true, maxRetries: 10, retryDelay: 100});
        } catch {
            // Left for the OS to clean.
        }
    };
    const onSignal = (signal) => {
        discard();
        // End as the signal would have ended the script, unless the script listens for it too.
        if (process.listenerCount(signal) === 0) {
            process.kill(process.pid, signal);
        }
    };
    process.on('exit', discard);
    SIGNALS.forEach((signal) => process.on(signal, onSignal));

    const browser = new Browser(child.stdio[3], child.stdio[4], discard);
    try {
        await browser.send('Browser.getVersion', {}, undefined, 10000);
    } catch (error) {
        await browser.close();
        throw new Error(`Chrome did not start: ${error.message}`);
    }
    return browser;
};

/**
 * The browser connection: one pair of pipes, many flattened page sessions. Each message, in both
 * directions, is JSON followed by a NUL byte.
 */
class Browser {
    constructor(input, output, discard) {
        this.input = input;
        this.discard = discard;
        this.ended = false;
        this.id = 0;
        this.pending = new Map();
        this.listeners = new Set();
        // A message may span many chunks (a picture does), and a chunk may hold several messages.
        let partial = [];
        output.on('data', (chunk) => {
            let start = 0;
            for (let end = chunk.indexOf(0); end !== -1; end = chunk.indexOf(0, start)) {
                partial.push(chunk.subarray(start, end));
                const message = Buffer.concat(partial).toString();
                partial = [];
                start = end + 1;
                this.receive(JSON.parse(message));
            }
            partial.push(chunk.subarray(start));
        });
        output.on('close', () => {
            this.ended = true;
            this.pending.forEach(({reject}) => reject(new Error('Chrome has ended')));
            this.pending.clear();
        });
        // A broken pipe is Chrome ending, which the listener above reports to whoever waits.
        input.on('error', () => {});
        output.on('error', () => {});
    }

    receive(data) {
        if (data.id && this.pending.has(data.id)) {
            const {resolve, reject} = this.pending.get(data.id);
            this.pending.delete(data.id);
            if (data.error) {
                reject(new Error(`${data.error.message} ${data.error.data || ''}`));
            } else {
                resolve(data.result);
            }
        } else if (data.method) {
            this.listeners.forEach((listener) => listener(data));
        }
    }

    send(method, params = {}, sessionId = undefined, timeout = 60000) {
        if (this.ended) {
            return Promise.reject(new Error(`${method}: Chrome has ended`));
        }
        const id = ++this.id;
        this.input.write(`${JSON.stringify({id, method, params, sessionId})}\0`);
        return new Promise((resolve, reject) => {
            const timer = setTimeout(() => {
                this.pending.delete(id);
                reject(new Error(`${method}: no answer in ${timeout / 1000} s`));
            }, timeout);
            this.pending.set(id, {
                resolve: (value) => {
                    clearTimeout(timer);
                    resolve(value);
                },
                reject: (error) => {
                    clearTimeout(timer);
                    reject(error);
                },
            });
        });
    }

    /**
     * Open a tab.
     *
     * @returns {Promise<string>} The session id that send() takes to address it.
     */
    async newPage() {
        const {targetId} = await this.send('Target.createTarget', {url: 'about:blank'});
        const {sessionId} = await this.send('Target.attachToTarget', {targetId, flatten: true});
        await this.send('Page.enable', {}, sessionId);
        return sessionId;
    }

    async close() {
        this.discard();
    }
}
