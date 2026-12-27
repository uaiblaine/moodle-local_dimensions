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
 * A hidden panel shows itself for as long as something lives only there: what fills it, a way back, a move in progress; the picks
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
 */const g={filling:null,ways:[],trail:null},s={checker:{led:"stays",chosen:"back",followed:"stays",displaced:"back"},list:{led:"back",chosen:"ends",followed:"ends",displaced:"ends"},picks:{led:"back",chosen:"back",followed:"stays",displaced:"waits"}},y=(l,e)=>e?l.filling===null&&!l.ways.includes("picks")?{...l,filling:"picks"}:l:l.asked?{...p(l,"picks"),asked:void 0}:p(l,"picks"),f=({filling:l,ways:e},n)=>n&&l!==null&&l!=="picks"&&!e.includes("picks"),u=({filling:l,ways:e},n)=>[...e.filter(i=>s[i][n]!=="ends"),...l!==null&&s[l][n]==="back"?[l]:[]],b=(l,e,n=!1)=>{const t=[...f(l,n)&&s.picks[e]==="back"?["picks"]:[],...u(l,e)],o=l.filling!==null&&s[l.filling][e]==="stays"?l.filling:null;return{...l,filling:o,ways:t,trail:t.includes("list")?l.trail:null}},x=l=>({...l,ways:l.ways.filter(e=>e!=="picks")}),C=l=>({...l,filling:null,ways:[...l.ways.filter(e=>e!=="picks"),"picks"],asked:void 0}),m=l=>{const{filling:e,ways:n}=l;return e===null?l:{...l,filling:null,ways:[...n.filter(i=>i!==e),e],asked:void 0}},w=(l,e)=>{const n=l.filling===e?l.ways:u(l,"displaced");return{...l,filling:e,ways:n.filter(i=>i!==e),trail:null}},F=(l,e)=>({...w(l,e),trail:e==="list"?l.trail:null}),p=(l,e)=>l.filling!==e&&!l.ways.includes(e)?l:{...l,filling:l.filling===e?null:l.filling,ways:l.ways.filter(n=>n!==e),trail:e==="list"?null:l.trail},h=({filling:l,ways:e})=>l===null?e.at(-1)??null:null,k=({stacked:l,sheet:e,hidden:n,moving:i,filling:t,ways:o,asked:c})=>l?e:!n||i||[t,...o].some(r=>r!==null&&(r!=="picks"||c===!0)),L=l=>k(l)&&l.filling===null,V=(l,e,n,i=!1)=>l&&(e||n===0)&&!i;let d=null;const M=()=>d??{folds:[],list:null,minimap:!1,measure:"courses",expanded:!1,narrow:null},K=l=>{d=l};let a=null;const P=l=>a?.frameworkid===l?a:null,A=l=>{a=l},N=(l,e)=>l.includes(e)?l.filter(n=>n!==e):[...l,e];export{g as PLAIN,x as afterPick,b as afterSelection,A as keepMapLeft,K as keepView,M as keptView,h as leftLast,m as lowered,P as mapLeft,w as opened,k as panelDrawn,V as peekDrawn,C as putAside,L as showsSelection,N as toggleFold,F as wentBack,y as withPicks,p as without};
