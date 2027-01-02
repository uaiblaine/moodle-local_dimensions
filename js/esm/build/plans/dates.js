import{fill as o,fillCount as p}from"../hubv2/strings";/**
 * What is said of a due date, from the server's facts alone: whether it is past is its clock's, and the date comes written in the
 * viewer's language and time zone.
 *
 * Core completes the active plans of a template as its date passes, at its next run: a date that is past with plans still active
 * is one whose run is to come.
 *
 * @module     local_dimensions/plans/dates
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const _=(n,{duedate:r,duedatetext:e,past:t,activeplans:u})=>r===0?"":t?o(u>0?n.hubplans_late:n.hubplans_ended,e):o(n.hubplans_until,e),a=(n,{template:{duedate:r,past:e},counts:{active:t}})=>r===0?n.hubplans_due_none:e?t>0?p(n,"hubplans_due_soon",t):n.hubplans_due_past:t>0?p(n,"hubplans_due_on",t):n.hubplans_due_on_none;export{a as dateNote,_ as rowDate};
