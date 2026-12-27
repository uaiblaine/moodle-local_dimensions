/**
 * The dialogues that are open, in the order they opened, and the page they hold still.
 *
 * One over another is drawn beside it, never inside it: React hands the keys of what is drawn elsewhere to the component it is
 * written in, so an Escape or a Tab of the one over would be the other's too. Only the last one opened can be used: those under it
 * are made inert, which keeps the pointer, the focus and a screen reader out of them.
 *
 * The page is held for as long as one that holds a form is open, whichever closes first, and is let go of with the last of them.
 *
 * Dialog.tsx opens and closes them here, and nothing else does; untold.ts hears of the last one closed.
 *
 * @module     local_dimensions/hubv2/dialogstack
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const s="local-dimensions-hubv2-held",d="--local-dimensions-hubv2-scrollbar";let n=[];const r=new Set;let o=[];const c=new Set,i=()=>{n.forEach((e,t)=>e.toggleAttribute("inert",t<n.length-1))},u=e=>{const{body:t,documentElement:l}=document;o.length===0&&(t.style.setProperty(d,`${Math.max(0,window.innerWidth-l.clientWidth)}px`),t.classList.add(s)),o.push(e),e&&!e.hasAttribute("inert")&&(e.setAttribute("inert",""),c.add(e))},m=e=>{o.splice(o.indexOf(e),1),e&&!o.includes(e)&&c.delete(e)&&e.removeAttribute("inert"),o.length===0&&(document.body.classList.remove(s),document.body.style.removeProperty(d))},h=(e,t)=>(n.push(e),i(),t!==void 0&&u(t),()=>{n=n.filter(l=>l!==e),e.removeAttribute("inert"),i(),t!==void 0&&m(t),n.length===0&&r.forEach(l=>l())}),f=()=>n.length>0,L=e=>{r.add(e)};export{h as enter,f as isAnyOpen,L as onLastClosed};
