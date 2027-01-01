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
 * Where a layer stood as it was laid out: what its style said each time that changed.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

/**
 * Follow the styles of the page's layers.
 *
 * @returns {Function} Whether a layer got its last place while it was out of the page, and is in it now.
 */
export const watchLayers = (): ((layer: HTMLElement) => boolean) => {
    const observer = new MutationObserver(() => undefined);
    observer.observe(document.body, {attributes: true, attributeFilter: ['style'], attributeOldValue: true, subtree: true});
    return (layer) => {
        const before = observer.takeRecords().filter(({target}) => target === layer).map(({oldValue}) => oldValue ?? '');
        observer.disconnect();
        // The last one before it came back has all of its place.
        const last = before[before.length - 1] ?? '';
        return last.includes('display: none') && last.includes(`left: ${layer.style.left}`)
            && last.includes(`top: ${layer.style.top}`) && layer.style.display === '';
    };
};
