/**
 * Goes to the hub's other view, the classic one or the workspace, by the page's own link.
 *
 * The link stands in the page's context line, which the workspace covers, and carries the session key that saves the choice:
 * the key is not handed to the workspace. A press on it makes the page bring its address up to date first
 * (amd/src/central/context.js).
 *
 * @module     local_dimensions/hubv2/modelink
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const o=()=>document.querySelector('[data-region="mode-link"]')?.click();export{o as followModeLink};
