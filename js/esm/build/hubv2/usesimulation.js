import{useEffect as W,useMemo as L,useRef as R,useState as $}from"react";import{simLooks as z}from"./simmarks";import{follow as w,lookupIn as H,simulate as M}from"./simulation";import{chainWords as x,drawnOf as T,heardOf as V,keptWords as b,plain as k,resultOf as h}from"./simwords";/**
 * A simulation over the workspace's tree: what follows from the marks, in the words that are drawn and in those that are heard.
 *
 * What a press says hangs on the press, and not on a text that changed: the mode asks for it as it marks (heard()), with the tree
 * and the rules as they are then. What changes under the marks with no press, a rule that is saved or a branch that is read, is
 * said here, and only when something else comes of it: a name that arrives is no news.
 *
 * A run is kept for as long as the marks, the tree, the rules and the scale are the same ones, so that a press works it out once:
 * the mode asks before the drawing does.
 *
 * It writes nothing, and nothing of it is stored.
 *
 * @module     local_dimensions/hubv2/usesimulation
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const v=[],j=()=>{let e=null;return(i,n)=>{const{tree:a,index:l,values:f}=i,c=e!==null&&e.source.tree===a&&e.source.index===l&&e.source.values===f;if(!e||!c||e.marks!==n){const s=e&&c?e.at:H(a,l,f);e={source:i,at:s,marks:n,sim:M(n,s)}}return e}},A=e=>e.map(({kind:i,id:n,marked:a,standing:l})=>`${n} ${i} ${a} ${l?.state??""}`).join("|"),B=(e,i)=>{const{mode:n,tree:a,index:l,values:f,nameOf:c}=i,[s]=$(j),m=R(i);m.current=i;const d=n&&s({tree:a,index:l,values:f},n.marks),u=d?.sim??null,r=n?.last??null,y=d&&r&&d.at(r.id)?w(d.sim,r.id,d.at):null,S=y&&A(y),g=R({last:null,way:null});W(()=>{const t=g.current;if(g.current={last:r,way:S},r!==null&&t.last===r&&S!==null&&t.way!==null&&t.way!==S){const o=m.current,{at:p,sim:O}=s(o,o.mode?.marks??v);o.say(k(x(e,h(r,O,w(O,r.id,p)),o.nameOf)))}},[e,s,r,S]);const I=L(()=>u&&z(e,u),[e,u]);return{...L(()=>({completed:(t,o)=>s(m.current.now(),o).sim.byrule.has(t),heard:t=>{const{at:o,sim:p}=s(m.current.now(),t.marks);return t.last?V(e,h(t.last,p,w(p,t.last.id,o)),m.current.nameOf):k(b(e,t.marks.length,p.marked.size))},hasRule:t=>!!s(m.current.now(),m.current.mode?.marks??v).at(t)?.rule}),[e,s]),drawn:(()=>{if(!n||!u)return null;if(r&&y){const o=h(r,u,y);return{sim:u,says:T(e,o,c),whole:k(x(e,o,c))}}const t=n.marks.length>0?b(e,n.marks.length,u.marked.size):null;return{sim:u,says:t,whole:t?k(t):""}})(),looks:I}};export{B as useSimulation};
