import{branchTarget as w,underLine as R}from"./keynav";import{TOOLS_ZOOM as b}from"./toolgroups";/**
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
 */const p=64,l=16,x=48,f=320,v=({stacked:o,low:n,empty:h})=>o||n||h,S=(o,n,h)=>{const i=o[n];if(!i)return null;const e=Object.values(o),a=h===null?null:o[h]??null,[s]=e.map(({x:t})=>t).filter(t=>t!==i.x).sort((t,r)=>Math.abs(t-i.x)-Math.abs(r-i.x)),c=a?.x??s??i.x;return{top:e.filter(t=>t.x===c).reduce((t,r)=>r.y<t.y?r:t),current:a}},V=({top:o,current:n},h,i)=>{const{view:e,obstacles:a}=h,s=Math.max(b,Math.min(1,Math.floor((e.width-p-l)/o.width*1e3)/1e3)),c=o.width*s,t=p+c+l<=e.width?p:l,r={x:Math.round((i?e.width-t-c:t)-o.x*s),y:Math.round(R(h,l,o.height*s)+(e.height<f?0:x)-o.y*s),zoom:s};if(!n)return r;const d=M=>{const u=M/s,O={...n,y:n.y-u,height:n.height+u},m=w(O,[],r,e,a,i);return m?{...r,y:Math.round(e.height/2-m.y*s)}:r},g=d(x),y={x:n.x+1,y:n.y+1,width:n.width-2,height:n.height-2};return w(y,[],g,e,a,i)?d(0):g};export{S as openingColumn,V as openingView,v as opensOnColumn};
