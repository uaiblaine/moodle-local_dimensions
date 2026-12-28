/**
 * Whether the panel is drawn, what fills it, and what stays while the page does: which of its sections and lists are open, and
 * what the viewer asked of the map and of the workspace for the visit.
 *
 * One thing fills the panel at a time, the checker, a lens's list or the list of the picks, and what is selected is then not
 * described. Once something is selected the panel describes it, with the way back over its name, or what fills it stays, or it
 * ends: AFTER says which, for each of them. More than one can be gone back to; the one left last is offered.
 *
 * The picks fill the panel that would describe what is selected (withPicks()), and nobody asked for that: so they take the place
 * of nothing that a press opened, but wait behind it, and they open no panel that a person hid.
 *
 * A hidden panel shows itself for as long as something lives only there: what fills it, a way back; the picks
 * only once they were asked for. It is hidden again after, and nothing of it is saved.
 *
 * Where the panes do not fit side by side the panel is a sheet (PanelSheet.tsx), drawn while it is up and at no other time: the
 * person's own choice to hide it says nothing there. What filled it as it went down waits to be gone back to (lowered()), or
 * "See the details" would open a list.
 *
 * Node-local by nature: the kept view lives in this page's module, so that a tab drawn again, which mounts the workspace
 * afresh, does not lose it. Where the map was left is kept beside it and never in React's state: it changes at every frame of a
 * pan, and the workspace would be drawn at each.
 *
 * @module     local_dimensions/hubv2/panelstate
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const g={filling:null,ways:[],trail:null},s={checker:{led:"stays",chosen:"back",followed:"stays",displaced:"back"},list:{led:"back",chosen:"ends",followed:"ends",displaced:"ends"},picks:{led:"back",chosen:"back",followed:"stays",displaced:"waits"}},y=(e,l)=>l?e.filling===null&&!e.ways.includes("picks")?{...e,filling:"picks"}:e:e.asked?{...p(e,"picks"),asked:void 0}:p(e,"picks"),f=({filling:e,ways:l},n)=>n&&e!==null&&e!=="picks"&&!l.includes("picks"),u=({filling:e,ways:l},n)=>[...l.filter(t=>s[t][n]!=="ends"),...e!==null&&s[e][n]==="back"?[e]:[]],x=(e,l,n=!1)=>{const i=[...f(e,n)&&s.picks[l]==="back"?["picks"]:[],...u(e,l)],o=e.filling!==null&&s[e.filling][l]==="stays"?e.filling:null;return{...e,filling:o,ways:i,trail:i.includes("list")?e.trail:null}},b=e=>({...e,ways:e.ways.filter(l=>l!=="picks")}),m=e=>({...e,filling:null,ways:[...e.ways.filter(l=>l!=="picks"),"picks"],asked:void 0}),C=e=>{const{filling:l,ways:n}=e;return l===null?e:{...e,filling:null,ways:[...n.filter(t=>t!==l),l],asked:void 0}},w=(e,l)=>{const n=e.filling===l?e.ways:u(e,"displaced");return{...e,filling:l,ways:n.filter(t=>t!==l),trail:null}},M=(e,l)=>({...w(e,l),trail:l==="list"?e.trail:null}),p=(e,l)=>e.filling!==l&&!e.ways.includes(l)?e:{...e,filling:e.filling===l?null:e.filling,ways:e.ways.filter(n=>n!==l),trail:l==="list"?null:e.trail},F=({filling:e,ways:l})=>e===null?l.at(-1)??null:null,k=({stacked:e,sheet:l,hidden:n,filling:t,ways:i,asked:o})=>e?l:!n||[t,...i].some(r=>r!==null&&(r!=="picks"||o===!0)),h=e=>k(e)&&e.filling===null,L=(e,l,n=!1,t=!1)=>e&&l===0&&!n&&!t;let d=null;const V=()=>d??{folds:[],list:null,minimap:!1,measure:"courses",expanded:!1,narrow:null},K=e=>{d=e};let a=null;const P=e=>a?.frameworkid===e?a:null,A=e=>{a=e};let c=null;const S=()=>c,N=e=>{c=e},R=(e,l)=>e.includes(l)?e.filter(n=>n!==l):[...e,l];export{g as PLAIN,b as afterPick,x as afterSelection,A as keepMapLeft,N as keepMapStood,K as keepView,V as keptView,F as leftLast,C as lowered,P as mapLeft,S as mapStood,w as opened,k as panelDrawn,L as peekDrawn,m as putAside,h as showsSelection,R as toggleFold,M as wentBack,y as withPicks,p as without};
