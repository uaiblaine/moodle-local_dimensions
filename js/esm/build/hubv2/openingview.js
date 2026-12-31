import{branchTarget as u,roomTop as R}from"./keynav";import{TOOLS_ZOOM as b}from"./toolgroups";/**
 * Where the map of a narrow workspace, or of a low window, opens: over one column, at a size that can be read. The whole tree would
 * be a third of its size there, or a fifth, and tell nobody where they are.
 *
 * The column is that of the current competency, or the first level while none is; the lines from its parents are seen before it.
 * Down, it begins at its top, under the headings and with the room of a toolbar over the first card, which a press may give one,
 * and goes on by the least that has the current card in sight with its own.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/openingview
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const p=64,h=16,x=48,f=320,v=({stacked:e,low:o,empty:a})=>e||o||a,S=(e,o,a)=>{const i=e[o];if(!i)return null;const n=Object.values(e),c=a===null?null:e[a]??null,[r]=n.map(({x:t})=>t).filter(t=>t!==i.x).sort((t,s)=>Math.abs(t-i.x)-Math.abs(s-i.x)),l=c?.x??r??i.x;return{top:n.filter(t=>t.x===l).reduce((t,s)=>s.y<t.y?s:t),current:c}},A=({top:e,current:o},a,i)=>{const{view:n,obstacles:c}=a,r=Math.max(b,Math.min(1,Math.floor((n.width-p-h)/e.width*1e3)/1e3)),l=e.width*r,t=p+l+h<=n.width?p:h,s={x:Math.round((i?n.width-t-l:t)-e.x*r),y:Math.round(R(c,n,h)+(n.height<f?0:x)-e.y*r),zoom:r};if(!o)return s;const m=M=>{const d=M/r,O={...o,y:o.y-d,height:o.height+d},g=u(O,[],s,n,c,i);return g?{...s,y:Math.round(n.height/2-g.y*r)}:s},w=m(x),y={x:o.x+1,y:o.y+1,width:o.width-2,height:o.height-2};return u(y,[],w,n,c,i)?m(0):w};export{S as openingColumn,A as openingView,v as opensOnColumn};
