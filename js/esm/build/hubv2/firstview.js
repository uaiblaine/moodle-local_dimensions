import{wholeZoom as x}from"./footroom";import{competencyKey as h}from"./graph";import{branchTarget as M,roomTop as y}from"./keynav";import{ancestors as R}from"./tree";import{HAIR as f}from"./viewportfeed";/**
 * Where a board opens. The whole of it, where that is large enough for its rows to be told apart; else over one domain, that of the
 * current competency, with its frame's top at the head of the map and "Fit everything" one press away.
 *
 * On a narrow workspace, and in a low window, it always opens over a domain: as wide as the map has it, and the edge of the next
 * one in sight.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/firstview
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const B=.55,g=.75,b={narrow:16,wide:32},O=12,V=({boxes:t,frames:e},r,o,d)=>{const i=o===null?[]:[...R(r,o),o].map(h);return{boxes:t,narrow:d,frame:e.find(({key:n})=>i.includes(n))??e[0]??null,current:o===null?null:t[h(o)]??null}},v=(t,e,r,o,d)=>{const{narrow:i,rtl:n}=d,a=i?b.narrow:b.wide,[p,m]=[a-t.x*r,o-a-(t.x+t.width)*r],u=n?m:p;if(i||t.width*r>o-2*a)return u;const w=(o-t.width*r)/2-t.x*r,l=o-a-Math.max(...e.map(s=>s.x+s.width))*r,c=a-Math.min(...e.map(s=>s.x))*r;return l>c?n?l:c:Math.min(c,Math.max(l,w))},k=({boxes:t,frame:e,current:r,narrow:o},d,i)=>{const{view:n,obstacles:a,foot:p,head:m}=d,u=Object.values(t);if(!e||!o&&x(u,{...n,foot:p,head:m,heads:!1})+f>=B)return null;const w=Math.floor((n.width-2*b.narrow)/e.width*1e3)/1e3,l=o?Math.min(1,Math.max(g,w)):g,c={x:Math.round(v(e,u,l,n.width,{narrow:o,rtl:i})),y:Math.round(y(a,n,O)-e.y*l),zoom:l},s=r&&M(r,[],c,n,a,i);return s?{x:Math.round(n.width/2-s.x*l),y:Math.round(n.height/2-s.y*l),zoom:l}:c},H=(t,{reading:e})=>t?.status!=="reading"&&!e,I=(t,e)=>{const{tree:r,current:o,stacked:d,low:i,rtl:n}=e,a=d||i;return t&&{narrow:a,cards:Object.keys(t.boxes).length,view:p=>k(V(t,r,o,a),p,n)}};export{g as OVER_DOMAIN,B as WHOLE_FROM,I as boardFraming,V as boardOpening,k as boardView,H as isAnswered};
