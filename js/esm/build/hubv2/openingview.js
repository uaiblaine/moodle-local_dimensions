import{CARD as a}from"./graph";import{branchTarget as d,roomTop as b}from"./keynav";import{TOOLS_ZOOM as R}from"./toolgroups";/**
 * Where the map of a narrow workspace opens: over one column, at a size that can be read. The whole tree would be a third of its
 * size there, and a name of four pixels tells nobody where they are.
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
 */const m=64,l=16,y=48,T=320,P=(r,i,p)=>{const n=r[i];if(!n)return null;const o=Object.values(r),h=p===null?null:r[p]??null,[e]=o.map(({x:t})=>t).filter(t=>t!==n.x).sort((t,s)=>Math.abs(t-n.x)-Math.abs(s-n.x)),c=h?.x??e??n.x;return{top:{x:c,y:Math.min(...o.filter(t=>t.x===c).map(({y:t})=>t))},current:h}},S=({top:r,current:i},p,n)=>{const{view:o,obstacles:h}=p,e=Math.max(R,Math.min(1,Math.floor((o.width-m-l)/a.width*1e3)/1e3)),c=a.width*e,t=m+c+l<=o.width?m:l,s={x:Math.round((n?o.width-t-c:t)-r.x*e),y:Math.round(b(h,o,l)+(o.height<T?0:y)-r.y*e),zoom:e};if(!i)return s;const w=O=>{const u=O/e,f={x:i.x,y:i.y-u,width:a.width,height:a.height+u},g=d(f,[],s,o,h,n);return g?{...s,y:Math.round(o.height/2-g.y*e)}:s},x=w(y),M={x:i.x+1,y:i.y+1,width:a.width-2,height:a.height-2};return d(M,[],x,o,h,n)?w(0):x};export{P as openingColumn,S as openingView};
