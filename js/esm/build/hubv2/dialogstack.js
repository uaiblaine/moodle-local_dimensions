/**
 * The dialogues that are open, in the order they opened, and the page they hold still.
 *
 * One over another is drawn beside it, never inside it: React hands the keys of what is drawn elsewhere to the component it is
 * written in, so an Escape or a Tab of the one over would be the other's too. Only the last one opened can be used: those under it
 * are made inert, which keeps the pointer, the focus and a screen reader out of them.
 *
 * The page is held for as long as one that holds a form is open, whichever closes first, and is let go of with the last of them.
 *
 * Dialog.tsx calls it, and nothing else does.
 *
 * @module     local_dimensions/hubv2/dialogstack
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const d="local-dimensions-hubv2-held",r="--local-dimensions-hubv2-scrollbar";let l=[],n=[];const s=new Set,o=()=>{l.forEach((e,t)=>e.toggleAttribute("inert",t<l.length-1))},c=e=>{const{body:t,documentElement:i}=document;n.length===0&&(t.style.setProperty(r,`${Math.max(0,window.innerWidth-i.clientWidth)}px`),t.classList.add(d)),n.push(e),e&&!e.hasAttribute("inert")&&(e.setAttribute("inert",""),s.add(e))},u=e=>{n.splice(n.indexOf(e),1),e&&!n.includes(e)&&s.delete(e)&&e.removeAttribute("inert"),n.length===0&&(document.body.classList.remove(d),document.body.style.removeProperty(r))},m=(e,t)=>(l.push(e),o(),t!==void 0&&c(t),()=>{l=l.filter(i=>i!==e),e.removeAttribute("inert"),o(),t!==void 0&&u(t)});export{m as enter};
