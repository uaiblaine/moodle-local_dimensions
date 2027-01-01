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
 */const y={filling:null,ways:[],trail:null},o={checker:{led:"stays",chosen:"back",followed:"stays",displaced:"back"},list:{led:"back",chosen:"ends",followed:"ends",displaced:"ends"},picks:{led:"back",chosen:"back",followed:"stays",displaced:"waits"}},b=(e,l)=>l?e.filling===null&&!e.ways.includes("picks")?{...e,filling:"picks"}:e:e.asked?{...p(e,"picks"),asked:void 0}:p(e,"picks"),w=({filling:e,ways:l},n)=>n&&e!==null&&e!=="picks"&&!l.includes("picks"),u=({filling:e,ways:l},n)=>[...l.filter(t=>o[t][n]!=="ends"),...e!==null&&o[e][n]==="back"?[e]:[]],x=(e,l,n=!1)=>{const s=[...w(e,n)&&o.picks[l]==="back"?["picks"]:[],...u(e,l)],a=e.filling!==null&&o[e.filling][l]==="stays"?e.filling:null;return{...e,filling:a,ways:s,trail:s.includes("list")?e.trail:null}},m=e=>({...e,ways:e.ways.filter(l=>l!=="picks")}),C=e=>({...e,filling:null,ways:[...e.ways.filter(l=>l!=="picks"),"picks"],asked:void 0}),M=e=>{const{filling:l,ways:n}=e;return l===null?e:{...e,filling:null,ways:[...n.filter(t=>t!==l),l],asked:void 0}},k=(e,l)=>{const n=e.filling===l?e.ways:u(e,"displaced");return{...e,filling:l,ways:n.filter(t=>t!==l),trail:null}},h=(e,l)=>({...k(e,l),trail:l==="list"?e.trail:null}),p=(e,l)=>e.filling!==l&&!e.ways.includes(l)?e:{...e,filling:e.filling===l?null:e.filling,ways:e.ways.filter(n=>n!==l),trail:l==="list"?null:e.trail},F=({filling:e,ways:l})=>e===null?l.at(-1)??null:null,g=({stacked:e,sheet:l,hidden:n,filling:t,ways:s,asked:a})=>e?l:!n||[t,...s].some(r=>r!==null&&(r!=="picks"||a===!0)),L=e=>g(e)&&e.filling===null,V=(e,l,n=!1,t=!1)=>e&&l===0&&!n&&!t;let d=null;const K=()=>d??{folds:[],list:null,minimap:!1,measure:"courses",expanded:!1,narrow:null},P=e=>{d=e},c="columns";let i=new Map;const A=(e,l=c)=>{const n=l===null?void 0:i.get(l);return n?.frameworkid===e?n:null},S=e=>{(e===null||[...i.values()].some(({frameworkid:l})=>l!==e.frameworkid))&&(i=new Map),e&&i.set(e.shape??c,e)};let f=null;const N=()=>f,D=e=>{f=e},R=(e,l)=>e.includes(l)?e.filter(n=>n!==l):[...e,l];export{y as PLAIN,m as afterPick,x as afterSelection,S as keepMapLeft,D as keepMapStood,P as keepView,K as keptView,F as leftLast,M as lowered,A as mapLeft,N as mapStood,k as opened,g as panelDrawn,V as peekDrawn,C as putAside,L as showsSelection,R as toggleFold,h as wentBack,b as withPicks,p as without};
