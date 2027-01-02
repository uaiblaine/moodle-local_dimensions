import t from"./hubv2/Hub";import e from"./plans/PlansHub";import{jsx as p}from"react/jsx-runtime";/**
 * The entry of the bundle (js/esm/bundle.json): the Competencies tab's workspace, or the Learning plans tab's by the prop `app`.
 *
 * One bundle serves both tabs, since the build step makes one. Nothing but this file and the marker knows of it.
 *
 * @module     local_dimensions/Entry
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const n=o=>o.app==="plans"?p(e,{...o}):p(t,{...o});var m=n;export{m as default};
