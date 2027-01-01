import{useCallback as a,useEffect as L,useMemo as C,useRef as c,useState as D}from"react";import{FRAMEWORK_ID as x}from"./graph";import{stayedPut as U}from"./focusreturn";import{entryKey as w}from"./keynav";import{notifyError as W}from"./amd";import{track as _}from"./pending";import{nextStop as z}from"./selection";/**
 * One pane's roving tabindex: the item that carries tabindex 0, whether the focus is on one of the
 * pane's items, and moving the focus to an item once it is drawn.
 *
 * The stop moves at once and the focus with it when the item is already in the DOM, so a key
 * repeated faster than React renders still walks one item a press: the next press reads the stop
 * (activeRef), not the element the browser last focused. There is always one: for as long as the stop is an item that the pane
 * does not have, the one it is entered at carries it, and it is the stop again once nobody waits for the other.
 *
 * An item not drawn yet (a page just loaded,
 * a node React Flow places a frame later) is focused on the next frames, under Moodle's pending
 * counter so that Behat waits for it; not once the focus has gone elsewhere meanwhile, as to the toolbar of a line that
 * opened on the map. Where the stop goes after a change is selection.nextStop().
 *
 * The pane is brought to the item before that is looked for: a large map makes only the cards in sight, and one that is asked for
 * first would never come. Until it has come the focus is where it was, on an item that such a map has to keep (keepdrawn.ts).
 *
 * @module     local_dimensions/hubv2/roving
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const G=30,te=b=>{const{order:s,tree:d,selected:m}=b,[T,I]=D(x),l=c(x),i=c(!1),v=c(!1),F=c(null),g=c(null),p=c(null),A=c(s),u=c(b);u.current=b;const H=c(0),M=c(null),E=c(null),n=a(e=>{l.current!==e&&(l.current=e,I(e))},[]),K=a(e=>{i.current||(E.current=e,n(e))},[n]),y=a(()=>{window.cancelAnimationFrame(H.current),M.current?.(),M.current=null},[]),R=a((e,t=!0)=>{n(e),y();let r=!1;const o=()=>{if(l.current!==e)return!0;r=r||(u.current.beforeFocus?.(e,t)??!0);const f=u.current.find(e);return f?(v.current=!0,f.focus({preventScroll:!0}),v.current=!1,!0):!1};if(o())return;const k=document.activeElement;_("focus",new Promise(f=>{M.current=f;let N=0;const h=()=>{if(!U(k,document.activeElement)||o()||++N>=G){const{order:O,tree:q,selected:B}=u.current;O.some(P=>P.key===l.current)||n(w(q,O,B)),f();return}H.current=window.requestAnimationFrame(h)};H.current=window.requestAnimationFrame(h)})).catch(W)},[n,y]);L(()=>{E.current=null},[m]),L(()=>{const e=A.current;if(A.current=s,!i.current&&s.some(r=>r.key===E.current))return;const t=z(e,s,d,m,l.current,i.current);if(t.refocus){const r=document.activeElement,o=u.current.container.current;if(!r||r===document.body||o&&o.contains(r)){g.current=p.current?.to===F.current?p.current?.from??null:F.current,R(t.key,!0);return}i.current=!1}n(t.key)},[s,d,m,R,n]),L(()=>y,[y]);const S=a(e=>{const t=e.target.closest(u.current.item);if(!t||!e.currentTarget.contains(t))return;p.current=v.current&&g.current?{from:g.current,to:t}:null,[F.current,g.current]=[t,null],E.current=null;const r=!i.current&&!v.current&&e.target===t;i.current=!0;const o=u.current.keyOf(t);o!==void 0&&(n(o),r&&t.matches(":focus-visible")&&u.current.onEnter?.(o))},[n]),j=a(e=>{const t=e.relatedTarget;if(t===null||e.currentTarget.contains(t)&&t.closest(u.current.item))return;i.current=!1;const{tree:r,order:o,selected:k}=u.current;n(w(r,o,k))},[n]);return{active:C(()=>s.some(e=>e.key===T)?T:w(d,s,m),[s,T,d,m]),activeRef:l,inside:i,handed:p,focusKey:R,standAt:K,onFocus:S,onBlur:j}};export{te as useRoving};
