import{useCallback as c,useEffect as h,useMemo as x,useRef as s,useState as E}from"react";/**
 * Whether the panel's sheet is up, on a workspace too narrow for the panel at its side, and where the focus goes as it rises and
 * as it goes down.
 *
 * A press asks for it, never a selection: the peek, "See the details" in an item's menu, or whatever fills the panel. It goes down
 * by the person, or because something in it led to a competency, or because what filled it is over, or with the width that had
 * asked for it.
 *
 * What it leads to may still have to be read. It goes down as the competency is selected and not as it is pressed, so that the
 * focus is never on nothing meanwhile; and a person who puts it down before that, or opens it again, has gone elsewhere: the answer
 * takes them nowhere (`onAway`).
 *
 * @module     local_dimensions/hubv2/usesheet
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const m={open:!1,how:"name",item:null},L={list:"legend",checker:"view",picks:"stop"},R=(t,n,o)=>{switch(n){case"down":return t.item===null?{to:"foot"}:{to:"item",key:t.item};case"ended":return{to:o===null?"foot":L[o]};case"led":return{to:"item",key:null};default:return null}};let p=!1;const M=()=>{const t=!p;return p=!0,t},T=()=>{p=!1},k=(t,n)=>{const[o,y]=E(m),u=s(m),a=s(null),f=s(t);f.current=t;const g=s(null),i=c(e=>{u.current=e,y(e)},[]),w=c((e,r=null)=>{f.current&&(n.current?.onAway(),a.current=null,i({open:!0,how:e,item:r}))},[n,i]),d=c((e,r=null,l=!1)=>{u.current.open&&((e==="down"||e==="ended"&&!l)&&n.current?.onAway(),a.current=R(u.current,e,r),i(m))},[n,i]);h(()=>{t||d("turned")},[t,d]);const b=x(()=>({get current(){const e=document.activeElement;if(e instanceof HTMLElement&&g.current?.contains(e))return e;const{how:r}=u.current,l=n.current;return{name:l?.name,filled:l?.heading,summary:l?.summary}[r]?.()??l?.name()??l?.heading()??null}}),[n]),v=c(()=>{const e=a.current;a.current=null,e!==null&&n.current?.land(e)},[n]),S=o.open&&t;return{open:S,layer:S?o:null,raise:w,lower:d,first:b,back:v,box:g}};export{m as DOWN,T as forgetWay,R as landing,M as tellsWay,k as useSheet};
