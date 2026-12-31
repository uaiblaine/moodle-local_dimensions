import{wholeZoom as x}from"./footroom";import{competencyKey as h}from"./graph";import{branchTarget as y,roomTop as g}from"./keynav";import{ancestors as R}from"./tree";import{HAIR as f}from"./viewportfeed";/**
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
 */const B=.55,M=.75,w={narrow:16,wide:32},O=12,v=({boxes:o,frames:e},r,t,s)=>{const i=t===null?[]:[...R(r,t),t].map(h);return{boxes:o,narrow:s,frame:e.find(({key:n})=>i.includes(n))??e[0]??null,current:t===null?null:o[h(t)]??null}},V=(o,e,r,t,s)=>{const{narrow:i,rtl:n}=s,a=i?w.narrow:w.wide,[p,m]=[a-o.x*r,t-a-(o.x+o.width)*r],u=n?m:p;if(i||o.width*r>t-2*a)return u;const b=(t-o.width*r)/2-o.x*r,l=t-a-Math.max(...e.map(c=>c.x+c.width))*r,d=a-Math.min(...e.map(c=>c.x))*r;return l>d?n?l:d:Math.min(d,Math.max(l,b))},T=({boxes:o,frame:e,current:r,narrow:t},s,i)=>{const{view:n,obstacles:a,foot:p,head:m}=s,u=Object.values(o);if(!e||!t&&x(u,{...n,foot:p,head:m,heads:!1})+f>=B)return null;const b=Math.floor((n.width-2*w.narrow)/e.width*1e3)/1e3,l=t?Math.min(1,Math.max(M,b)):M,d={x:Math.round(V(e,u,l,n.width,{narrow:t,rtl:i})),y:Math.round(g(a,n,O)-e.y*l),zoom:l},c=r&&y(r,[],d,n,a,i);return c?{x:Math.round(n.width/2-c.x*l),y:Math.round(n.height/2-c.y*l),zoom:l}:d},I=(o,e)=>{const{tree:r,current:t,stacked:s,low:i,rtl:n}=e,a=s||i;return o&&{narrow:a,cards:Object.keys(o.boxes).length,view:p=>T(v(o,r,t,a),p,n)}};export{M as OVER_DOMAIN,B as WHOLE_FROM,I as boardFraming,v as boardOpening,T as boardView};
