import{useCallback as g,useEffect as L,useRef as h}from"react";import{stayedPut as C}from"../hubv2/focusreturn";import{fillCount as S}from"../hubv2/strings";/**
 * Takes the person to a template or into one, and says which one was opened.
 *
 * A template is opened wherever it was found; its row, when the list has it, gets the focus, and else its name in the middle does.
 * Going into one leads to its first competency, once it was read. Who chose something else meanwhile is taken nowhere.
 *
 * A row that is pressed says by itself that it is chosen. One that is opened from elsewhere, by the search or because another went,
 * is told to a screen reader with its number of competencies.
 *
 * @module     local_dimensions/plans/useopened
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const R=m=>{const l=h(m);l.current=m;const c=h(null),{plans:{state:w},name:p}=m,{id:n,status:d,detail:o}=w.detail,v=h(n);L(()=>{if(d==="reading"||o?.template.id!==n){d==="failed"&&(c.current=null);return}const{labels:e,plans:s,competencies:r,say:f}=l.current,{shortname:b}=o.template,i=document.activeElement;v.current!==n&&(v.current=n,i!==p.current&&i?.getAttribute("data-key")!==String(n)&&f(`${b}, ${S(e,"hubv2_competencies",o.competencies.length)}`));const t=c.current;if(c.current=null,t?.id!==n||s.now().serial!==t.token)return;const u=o.competencies[0];t.into&&u?r.bring(u.id,t.had):C(t.had,i)&&p.current?.focus()},[n,d,o,p]);const a=g((e,s)=>{const{plans:r,list:f,competencies:b,onChosen:i}=l.current,t=document.activeElement;r.select(e);const{list:{rows:u},detail:{detail:y,status:O}}=r.now(),k=u.some(E=>E.id===e);if(i(e),!s&&k){f.bring(e,t);return}y?.template.id!==e||O!=="ready"?c.current={id:e,token:r.now().serial,had:t,into:s}:s&&y.competencies.length>0?b.bring(y.competencies[0].id,t):l.current.name.current?.focus()},[]);return{show:g(e=>a(e,!1),[a]),enter:g(e=>a(e,!0),[a])}};export{R as useOpened};
