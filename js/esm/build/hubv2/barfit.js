/**
 * How much the workspace's bar says: the steps by which its words give way, and which of them it stands at.
 *
 * The bar is one line, and the words of two languages, a long name or a lens change what it needs. So nothing is worked out
 * from a width: the bar is drawn at each step in turn until its parts fit (usebarfit.ts).
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/barfit
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const t=["whole","tools","views","context","search"],c="local-dimensions-tip local-dimensions-tip-bottom",i=t.indexOf("search"),r=e=>{const o=t.findIndex((s,n)=>e(n));return o<0?t.length-1:o};export{c as BAR_TIP,i as SEARCH_STEP,t as STEPS,r as firstFit};
