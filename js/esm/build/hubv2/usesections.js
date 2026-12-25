import{useCallback as d,useEffect as f,useMemo as S,useReducer as k,useRef as m}from"react";import{track as b}from"./pending";import{panelSections as y}from"./repository";import{NO_SECTIONS as R,readSections as v,sectionsReducer as w}from"./sections";/**
 * When the sections other plugins add to a selection are asked for (sections.ts), and what is shown until they answer.
 *
 * They stand in the panel alone, so nothing is asked for while the panel is hidden or the checker fills it: the last
 * selection is noted and asked for once, when it can be seen, as useusage.ts does. Only the newest request's answer or
 * failure is kept. A failure is said in the panel's own quiet line, never as an error of the page.
 *
 * @module     local_dimensions/hubv2/usesections
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const O=(a,i)=>{const[s,t]=k(w,R),u=m(0),n=m(null);f(()=>{const e=n.current;if(!i||!e)return;n.current=null;const{ask:r,competencyid:c}=e;b("sections",y(c)).then(p=>(t({type:"answer",ask:r,sections:v(p,window.location.origin)}),null)).catch(()=>t({type:"fail",ask:r}))},[i,s.ask]);const o=d(()=>{n.current=null,t({type:"clear",ask:++u.current})},[]),l=d((e,r)=>{if(!a){o();return}const c=++u.current;n.current={ask:c,competencyid:e},t({type:"ask",ask:c,competencyid:e,keep:r})},[a,o]);return S(()=>({state:s,read:l,clear:o}),[s,l,o])};export{O as useSections};
