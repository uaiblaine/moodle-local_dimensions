/**
 * Puts the rest of the page out of reach while the workspace covers it (useexpanded.ts).
 *
 * The workspace covers the window by its stylesheet, from the place it has in the page: its menus, its windows and core's
 * dialogues are drawn on the page's body, so the browser's own full screen would hide them. What is under it stays there, and Tab
 * and a screen reader would go on walking it: everything beside the workspace, up to the body, is made inert.
 *
 * What stands over the workspace is spared, with whatever holds it: core's toasts, its dialogues of both kinds, a user tour's
 * step, and the workspace's own menus, lists and windows.
 *
 * @module     local_dimensions/hubv2/coverpage
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const l="local-dimensions-hubv2-covered",i=[".toast-wrapper",".modal",".moodle-dialogue-base",'[data-flexitour="container"]',".local-dimensions-hubv2-menu",".local-dimensions-hubv2-popover",".local-dimensions-hubv2-scrim"].join(", "),c="script, style, link, template",s=(o,t,n)=>{for(const e of o.children)if(!(e===t||e.matches(c)||e.matches(i)||e.hasAttribute("inert"))){if(e.querySelector(i)!==null){s(e,null,n);continue}e.setAttribute("inert",""),n.push(e)}},a=o=>{const{body:t}=document,n=[];let e=o;for(;e!==t&&e.parentElement!==null;)s(e.parentElement,e,n),e=e.parentElement;return t.classList.add(l),()=>{n.forEach(r=>r.removeAttribute("inert")),t.classList.remove(l)}};export{l as COVERED,a as coverPage};
