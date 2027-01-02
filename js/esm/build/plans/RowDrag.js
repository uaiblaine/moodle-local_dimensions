import{useMemo as H,useRef as v}from"react";import w from"../hubv2/DragLayer";import{fillObject as L}from"../hubv2/strings";import{useTreeDrag as P}from"../hubv2/usetreedrag";import{actionState as T,competencyItem as x}from"./commands";import{bandOf as E}from"./CompetencyRow";import{jsx as h}from"react/jsx-runtime";/**
 * A competency of the open template dragged by its row to another place of the plan, with the mouse.
 *
 * How a press becomes a drag, what a release means and what the edges do are the tree's (usetreedrag.ts). What is this list's is
 * here: who may drag, which is asked of the command that *Move to position* is; what waits, which is a row while anything of its
 * template is being written; and that a place between two rows is asked for as that command asks: by the one whose place is taken.
 *
 * All that is drawn is for the eye, and the command is the way for whoever uses no mouse.
 *
 * @module     local_dimensions/plans/RowDrag
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const $=({plans:e,writes:r,working:t,covered:a,say:o})=>{const c=()=>e.laneOf(e.now().detail.id).busy();return{covered:a,say:o,held:c,working:t&&c(),place:(i,m)=>r.moveTo(i,m,!0)}},M=()=>{},N=[],S=(e,r,{after:t,before:a})=>t!==null&&e.indexOf(t)>e.indexOf(r)?t:a,_=(e,r)=>r.kind==="place"?L(e.hubplans_drag_at,{at:String(Number(r.place.position)+1),of:String(r.total)}):"",z=({labels:e,drawn:r,pane:t,rtl:a,order:o,describe:c})=>{const{detail:i,waiting:m}=r,{competencies:p}=i,s=H(()=>m?N:p.map(({id:n})=>n),[m,p]),f=s.length>0&&T("moveto",x(i,s[0]))==="enabled",d=v(null),b=v(null),{dragged:l,barred:R,press:D,place:g}=P(t,d,b,s,o.working);b.current={flat:s,rtl:a,bar:()=>!f||o.covered()?"silent":o.held()?"moves":null,began:n=>{o.say(""),t.current?.querySelector(`[data-key="${n}"]`)?.focus({preventScroll:!0})},ended:M,select:c,drop:(n,k)=>{const y=S(s,n,k);y!==null&&!o.covered()&&!o.held()&&o.place(n,y)},cancelled:()=>o.say(e.hubv2_movecancelled)};const u=p.find(({id:n})=>n===l?.id),O=()=>l&&u?h(w,{labels:e,layerRef:d,place:g,refused:!1,copy:{name:u.shortname,band:E(u.bgcolor),children:0},words:_(e,l.target)}):R?h(w,{labels:e,layerRef:d,place:g,refused:!1,copy:null,words:e.hubv2_moving}):null;return{dragged:l?.id??null,line:l?.target.kind==="place"?l.target.line?.row??null:null,offered:f,press:D,layer:O()}};export{$ as orderOf,S as takenBy,z as useRowDrag};
