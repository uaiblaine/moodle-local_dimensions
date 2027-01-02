import{load as d,notifyError as f}from"../hubv2/amd";import{isTextField as m}from"../hubv2/gestures";import{escapeHtml as c}from"../hubv2/html";import{useExpanded as u,useExpandedVisit as p}from"../hubv2/useexpanded";import{useRedraw as b}from"../hubv2/useredraw";/**
 * The workspace in its page: over the whole of it, with the Escape that gives it back, and drawn anew with the tab only once
 * nothing would be lost by it.
 *
 * An Escape closes what is open first. The competencies take theirs for the way back to the template's row before it gets here
 * (Work.tsx), and with the focus in a text field it is the field's.
 *
 * What draws the tab again waits for what is open and for what is being written. What went wrong and was not closed yet is handed
 * to the page's own messages then, which outlive this workspace.
 *
 * @module     local_dimensions/plans/useunderpage
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const g=o=>[...o?.standing??[],...o?.failed?[o]:[]].map(({text:t})=>t).join(" "),E=({root:o,expanded:t,leave:a,covered:r,busy:s,toast:l},i)=>{p(o),u(o,t,{leave:a,uses:()=>{const e=document.activeElement,n=e!==null&&e!==document.body&&o.current?.contains(e)!==!0;return{layer:r()||n,field:e!==null&&m(e),line:!1,first:!1,mode:!1,area:!1,picks:!1,branch:!1}}}),b({busy:s,before:()=>{const e=g(l);e!==""&&d("local_dimensions/central/toast").then(n=>n.add(c(e),{type:"danger",autohide:!1})).catch(f)}},i)};export{E as useUnderPage};
