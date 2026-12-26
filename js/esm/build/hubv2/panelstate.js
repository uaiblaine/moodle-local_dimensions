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
 * Node-local by nature: the kept view lives in this page's module, so that a tab drawn again, which mounts the workspace
 * afresh, does not lose it.
 *
 * @module     local_dimensions/hubv2/panelstate
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const w={filling:null,ways:[],trail:null},t={checker:{led:"stays",chosen:"back",followed:"stays",displaced:"back"},list:{led:"back",chosen:"ends",followed:"ends",displaced:"ends"},picks:{led:"back",chosen:"back",followed:"stays",displaced:"waits"}},f=(l,e)=>e?l.filling===null&&!l.ways.includes("picks")?{...l,filling:"picks"}:l:l.asked?{...r(l,"picks"),asked:void 0}:r(l,"picks"),u=({filling:l,ways:e},i)=>i&&l!==null&&l!=="picks"&&!e.includes("picks"),p=({filling:l,ways:e},i)=>[...e.filter(s=>t[s][i]!=="ends"),...l!==null&&t[l][i]==="back"?[l]:[]],g=(l,e,i=!1)=>{const n=[...u(l,i)&&t.picks[e]==="back"?["picks"]:[],...p(l,e)],a=l.filling!==null&&t[l.filling][e]==="stays"?l.filling:null;return{...l,filling:a,ways:n,trail:n.includes("list")?l.trail:null}},y=l=>({...l,ways:l.ways.filter(e=>e!=="picks")}),C=l=>({...l,filling:null,ways:[...l.ways.filter(e=>e!=="picks"),"picks"],asked:void 0}),c=(l,e)=>{const i=l.filling===e?l.ways:p(l,"displaced");return{...l,filling:e,ways:i.filter(s=>s!==e),trail:null}},b=(l,e)=>({...c(l,e),trail:e==="list"?l.trail:null}),r=(l,e)=>l.filling!==e&&!l.ways.includes(e)?l:{...l,filling:l.filling===e?null:l.filling,ways:l.ways.filter(i=>i!==e),trail:e==="list"?null:l.trail},x=({filling:l,ways:e})=>l===null?e.at(-1)??null:null,k=({stacked:l,hidden:e,moving:i,filling:s,ways:n,asked:a})=>l||!e||i||[s,...n].some(o=>o!==null&&(o!=="picks"||a===!0)),F=l=>k(l)&&l.filling===null;let d=null;const m=()=>d??{folds:[],list:null,minimap:!1,measure:"courses",expanded:!1},h=l=>{d=l},K=(l,e)=>l.includes(e)?l.filter(i=>i!==e):[...l,e];export{w as PLAIN,y as afterPick,g as afterSelection,h as keepView,m as keptView,x as leftLast,c as opened,k as panelDrawn,C as putAside,F as showsSelection,K as toggleFold,b as wentBack,f as withPicks,r as without};
