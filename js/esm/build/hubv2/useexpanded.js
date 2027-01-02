import{useEffect as d,useLayoutEffect as a,useRef as i}from"react";import{coverPage as p}from"./coverpage";import{escapeUse as f}from"./escape";import{keepView as l,keptView as m}from"./panelstate";import{ownRegion as E}from"./tabregion";/**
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
 */const v=".tab-pane:not(.active)",L=(e,t,r)=>{const o=i(r);o.current=r,a(()=>{if(!(!t||!e.current)){if(e.current.closest(v)){o.current.leave();return}return p(e.current)}},[e,t]),d(()=>{if(!t)return;let c=null;const u=n=>{c=n.key==="Escape"&&!n.repeat?f({...o.current.uses(),expanded:!0}):null},s=n=>{c==="expanded"&&!n.defaultPrevented&&(n.preventDefault(),o.current.leave())};return document.addEventListener("keydown",u,!0),document.addEventListener("keydown",s),()=>{document.removeEventListener("keydown",u,!0),document.removeEventListener("keydown",s)}},[t])},H=e=>{d(()=>{const t=e.current?.closest("[data-tab-content]")??null,r=E(e.current);return()=>{t&&!t.querySelector(r)&&l({...m(),expanded:!1})}},[e])};export{L as useExpanded,H as useExpandedVisit};
