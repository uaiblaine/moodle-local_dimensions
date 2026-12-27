/**
 * Going to a competency that is known by a name alone: one of a lens's list, a finding, a result of the search. The name may be
 * older than the framework, so it is selected only once the tree has it; and so may its place be, so one that is not where it was
 * said to be is looked for before it is said to be gone.
 *
 * @module     local_dimensions/hubv2/goto
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const o=async(n,l,e)=>{if(l!==null){await e.open(n,l);const r=e.has(n)||e.still?.()===!1?null:await e.find(n);r!==null&&await e.open(n,r)}return e.still?.()===!1?!1:l===null||!e.has(n)?(e.gone(),!1):(e.select(n),!0)};export{o as goTo};
