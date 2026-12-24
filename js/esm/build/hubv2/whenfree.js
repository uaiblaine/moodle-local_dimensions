/**
 * What would throw away what somebody is doing waits until they are done.
 *
 * An answer may come long after it was asked for, when the person has gone on: a save they stopped waiting for, a slow
 * service. Showing its result by drawing the tab again would close the form, the name or the dialogue they have open
 * since, and lose what they typed without a question.
 *
 * One task waits at a time, the last: each shows the server's own state, so an earlier one has nothing to add.
 *
 * @module     local_dimensions/hubv2/whenfree
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const r=t=>{let n=null;const o=()=>{const e=n;e&&!t()&&(n=null,e())};return{run:e=>{n=e,o()},settle:o}};export{r as whenFree};
