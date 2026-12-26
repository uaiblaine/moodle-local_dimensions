import{useEffect as c,useLayoutEffect as d,useRef as i}from"react";import{coverPage as p}from"./coverpage";import{escapeUse as l}from"./escape";import{keepView as f,keptView as E}from"./panelstate";/**
 * The workspace over the whole page: what is under it out of reach (coverpage.ts), and the Escape that gives the page back.
 *
 * Whose the key is (escape.ts) is noted as it goes down, before anybody acts on it, and the page comes back only if the key was
 * nobody else's and nobody took it. A key held down goes on being pressed after what it closed: it does not count.
 *
 * Only a workspace on the screen covers anything. The tab may be drawn after the person has gone to another one, and what it
 * would put out of reach is then what they are looking at.
 *
 * @module     local_dimensions/hubv2/useexpanded
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const m=".tab-pane:not(.active)",v='[data-region="structure"]:not([data-view="list"])',w=(e,t,o)=>{const r=i(o);r.current=o,d(()=>{if(!(!t||!e.current)){if(e.current.closest(m)){r.current.leave();return}return p(e.current)}},[e,t]),c(()=>{if(!t)return;let s=null;const u=n=>{s=n.key==="Escape"&&!n.repeat?l({...r.current.uses(),expanded:!0}):null},a=n=>{s==="expanded"&&!n.defaultPrevented&&(n.preventDefault(),r.current.leave())};return document.addEventListener("keydown",u,!0),document.addEventListener("keydown",a),()=>{document.removeEventListener("keydown",u,!0),document.removeEventListener("keydown",a)}},[t])},L=e=>{c(()=>{const t=e.current?.closest("[data-tab-content]")??null;return()=>{t&&!t.querySelector(v)&&f({...E(),expanded:!1})}},[e])};export{w as useExpanded,L as useExpandedVisit};
