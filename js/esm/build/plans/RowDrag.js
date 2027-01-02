import{useMemo as H,useRef as v}from"react";import w from"../hubv2/DragLayer";import{fillObject as L}from"../hubv2/strings";import{useTreeDrag as S}from"../hubv2/usetreedrag";import{actionState as T,competencyItem as E}from"./commands";import{bandOf as M}from"./CompetencyRow";import{jsx as R}from"react/jsx-runtime";/**
 * A competency of the open template dragged by its row to another place of the plan, with the mouse.
 *
 * How a press becomes a drag, what a release means and what the edges do are the tree's (usetreedrag.ts). What is this list's is
 * here: who may drag, which is asked of the command that moves one by a place, so nobody does where the list is not in the plan's
 * order; what waits, which is a row while anything of its
 * template is being written; and that a drop is one more way to the one door of every move (useorder.ts).
 *
 * All that is drawn is for the eye, and the command is the way for whoever uses no mouse.
 *
 * @module     local_dimensions/plans/RowDrag
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const Y=({plans:e,order:r,working:l,covered:c,say:o})=>{const a=()=>e.laneOf(e.now().detail.id).busy();return{covered:c,say:o,held:a,working:l&&a(),place:r.place}},N=()=>{},P=[],x=(e,r)=>r.kind==="place"?L(e.hubplans_drag_at,{at:String(Number(r.place.position)+1),of:String(r.total)}):"",$=({labels:e,drawn:r,pane:l,rtl:c,order:o,by:a,describe:D})=>{const{detail:m,waiting:u}=r,{competencies:i}=m,s=H(()=>u?P:i.map(({id:t})=>t),[u,i]),f=s.length>0&&T("movedown",E(m,s[0],a))==="enabled",p=v(null),b=v(null),{dragged:n,barred:h,press:O,place:g}=S(l,p,b,s,o.working);b.current={flat:s,rtl:c,bar:()=>!f||o.covered()?"silent":o.held()?"moves":null,began:t=>{o.say(""),l.current?.querySelector(`[data-key="${t}"]`)?.focus({preventScroll:!0})},ended:N,select:D,drop:(t,y)=>{!o.covered()&&!o.held()&&o.place(t,{after:y.after??0,before:y.before})},cancelled:()=>o.say(e.hubv2_movecancelled)};const d=i.find(({id:t})=>t===n?.id),k=()=>n&&d?R(w,{labels:e,layerRef:p,place:g,refused:!1,copy:{name:d.shortname,band:M(d.bgcolor),children:0},words:x(e,n.target)}):h?R(w,{labels:e,layerRef:p,place:g,refused:!1,copy:null,words:e.hubv2_moving}):null;return{dragged:n?.id??null,line:n?.target.kind==="place"?n.target.line?.row??null:null,offered:f,press:O,layer:k()}};export{Y as orderOf,$ as useRowDrag};
