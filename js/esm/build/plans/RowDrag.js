import{useMemo as k,useRef as v}from"react";import w from"../hubv2/DragLayer";import{fillObject as H}from"../hubv2/strings";import{useTreeDrag as L}from"../hubv2/usetreedrag";import{actionState as S,competencyItem as T}from"./commands";import{bandOf as E}from"./CompetencyRow";import{jsx as R}from"react/jsx-runtime";/**
 * A competency of the open template dragged by its row to another place of the plan, with the mouse.
 *
 * How a press becomes a drag, what a release means and what the edges do are the tree's (usetreedrag.ts). What is this list's is
 * here: who may drag, which is asked of the command that *Change position* is; what waits, which is a row while anything of its
 * template is being written; and that a drop is one more way to the one door of every move (useorder.ts).
 *
 * All that is drawn is for the eye, and the command is the way for whoever uses no mouse.
 *
 * @module     local_dimensions/plans/RowDrag
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const W=({plans:e,order:o,working:l,covered:c,say:r})=>{const a=()=>e.laneOf(e.now().detail.id).busy();return{covered:c,say:r,held:a,working:l&&a(),place:o.place}},M=()=>{},N=[],P=(e,o)=>o.kind==="place"?H(e.hubplans_drag_at,{at:String(Number(o.place.position)+1),of:String(o.total)}):"",Y=({labels:e,drawn:o,pane:l,rtl:c,order:r,describe:a})=>{const{detail:m,waiting:u}=o,{competencies:i}=m,s=k(()=>u?N:i.map(({id:t})=>t),[u,i]),f=s.length>0&&S("moveto",T(m,s[0]))==="enabled",p=v(null),g=v(null),{dragged:n,barred:D,press:h,place:b}=L(l,p,g,s,r.working);g.current={flat:s,rtl:c,bar:()=>!f||r.covered()?"silent":r.held()?"moves":null,began:t=>{r.say(""),l.current?.querySelector(`[data-key="${t}"]`)?.focus({preventScroll:!0})},ended:M,select:a,drop:(t,y)=>{!r.covered()&&!r.held()&&r.place(t,{after:y.after??0,before:y.before})},cancelled:()=>r.say(e.hubv2_movecancelled)};const d=i.find(({id:t})=>t===n?.id),O=()=>n&&d?R(w,{labels:e,layerRef:p,place:b,refused:!1,copy:{name:d.shortname,band:E(d.bgcolor),children:0},words:P(e,n.target)}):D?R(w,{labels:e,layerRef:p,place:b,refused:!1,copy:null,words:e.hubv2_moving}):null;return{dragged:n?.id??null,line:n?.target.kind==="place"?n.target.line?.row??null:null,offered:f,press:h,layer:O()}};export{W as orderOf,Y as useRowDrag};
