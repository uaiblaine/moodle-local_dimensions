/**
 * What the window around one of core's forms reads from the form's own markup, and the one thing it writes back: the
 * line ends of what is sent.
 *
 * Whether somebody changed something is core_form/changechecker's answer for this form alone (its own question,
 * isAnyWatchedFormDirty(), is about every form of the page), with the two things it cannot see: an editor whose text
 * was saved to its field as it lost the focus, and a hidden field a script filled for the person, as "Configure scale"
 * does.
 *
 * @module     local_dimensions/hubv2/formdom
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const l='input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), a[href], [tabindex="0"]',s=/^mform_/,u=t=>(window.tinyMCE?.get?.()??[]).filter(n=>t.contains(n.getElement())),a=t=>JSON.stringify([...t.querySelectorAll('input[type="hidden"]')].filter(e=>!s.test(e.name)).map(e=>[e.name,e.value])),c=t=>{const e=document.activeElement;if(!(e instanceof HTMLInputElement||e instanceof HTMLTextAreaElement||e instanceof HTMLSelectElement))return!1;const n=e.dataset.initialValue;return t.contains(e)&&n!==void 0&&n!==e.value},m=(t,e,n)=>t.dataset.formDirty==="true"||c(t)||e!==null&&e!==a(t)||n.some(o=>o.isDirty()||o.undoManager?.hasUndo()===!0),d=t=>t.getClientRects().length>0,E=(t,e=d)=>{const n=t.querySelector(".fitem.has-danger");if(!n)return null;const o=[...n.querySelectorAll(l)].find(r=>!r.closest(".form-label-addon")&&e(r));if(o)return o;const i=n.querySelector(".form-control-feedback");return i?.setAttribute("tabindex","-1"),i},f=(t,e)=>{if(typeof ResizeObserver>"u")return()=>{};const n=new ResizeObserver(()=>{const r=document.getElementById(`${e.id}_ifr`)??e;document.activeElement===document.body&&r.focus({preventScroll:!0}),r.scrollIntoView({block:"nearest"})}),o=new AbortController,i=()=>{n.disconnect(),o.abort()};return n.observe(t),["pointerdown","keydown","wheel"].forEach(r=>document.addEventListener(r,i,{capture:!0,passive:!0,signal:o.signal})),i},p=t=>{const e=[...t.entries()];e.forEach(([n])=>t.delete(n)),e.forEach(([n,o])=>{typeof o=="string"&&t.append(n,o.replace(/\r?\n/g,`\r
`))})};export{p as asModalform,u as editorsIn,E as firstRefused,a as hiddenValues,m as isChanged,f as keepInView};
