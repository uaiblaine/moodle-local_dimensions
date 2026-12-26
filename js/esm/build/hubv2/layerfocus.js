/**
 * Gives the focus back when the layer that had it goes and takes it along.
 *
 * Over a window that holds a form of core's, core draws dialogues of its own on the page's body. Most return the focus
 * as they close; the one that configures a competency's scale (tool_lp/dialogue) is destroyed with the focus inside, and
 * it falls on the page's body, where no key reaches the window. So each layer's last focused element is remembered, and
 * when the last of them all is gone the focus goes to the latest that is still there: the layer under it, or the window.
 *
 * Only then. An element that lost the focus and is still there lost it to a press, and nothing is pulled back.
 *
 * @module     local_dimensions/hubv2/layerfocus
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const a=n=>{let e=n;for(;e.parentNode&&e.parentNode!==document.body;)e=e.parentNode;return e},u=n=>n.isConnected&&(n.checkVisibility?.()??!0),m=n=>{const e=n[n.length-1];if(!(!e||u(e)))return[...n].reverse().find(u)??null},v=n=>{let e=[],c=0;const r=t=>{if(t instanceof HTMLElement&&t!==document.body){const o=a(t);e=[...e.filter(l=>l.layer!==o&&l.layer.isConnected),{layer:o,element:t}]}},s=()=>{if(document.activeElement!==null&&document.activeElement!==document.body)return;const t=m(e.map(({element:o})=>o));t!==void 0&&(t??n())?.focus({preventScroll:!0})},d=t=>r(t.target),i=new MutationObserver(()=>{(document.activeElement===null||document.activeElement===document.body)&&(window.cancelAnimationFrame(c),c=window.requestAnimationFrame(s))});return r(document.activeElement),document.addEventListener("focusin",d),i.observe(document.body,{childList:!0,subtree:!0}),()=>{document.removeEventListener("focusin",d),i.disconnect(),window.cancelAnimationFrame(c)}};export{m as nextInTrail,u as stands,v as watchFocus};
