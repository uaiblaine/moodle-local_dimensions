import{rememberSelection as r,withCompetency as i}from"./deeplink";/**
 * The competency an address names, met once: core draws the tab again as the page opens, and "Refresh" draws it from the same
 * pane, whose data goes on naming it.
 *
 * What the page knows of it is this module's, since each drawing is another workspace: one that was not here is told once, and one
 * that was here is not told to be missing once somebody has deleted it.
 *
 * @module     local_dimensions/hubv2/linkgone
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const o=new Set,c=e=>{o.add(e)},m=e=>{const t=Number(e?.dataset.competencyid)||0;if(!e||t===0)return!1;e.dataset.competencyid="0",window.location.href===i(window.location.href,t)&&r(null);const n=o.has(t);return o.add(t),!n};export{m as dropLink,c as meetLink};
