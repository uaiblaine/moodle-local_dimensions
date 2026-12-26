/**
 * Going to a competency that is known by a name alone: one of a lens's list, a finding, a result of the search. The name may be
 * older than the framework, so it is selected only once the tree has it.
 *
 * @module     local_dimensions/hubv2/goto
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const l=async(n,o,e)=>(o!==null&&await e.open(n,o),e.still?.()===!1?!1:o===null||!e.has(n)?(e.gone(),!1):(e.select(n),!0));export{l as goTo};
