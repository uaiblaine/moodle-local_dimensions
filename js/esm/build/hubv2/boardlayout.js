import{CARD as r,mirrorLayout as v}from"./layout";/**
 * The board: every domain a column of its own, in a frame, with all that is below it under its card as rows.
 *
 * Domains stand in one line up to eight, and in more of about three to one from there on, by their number alone, so that no branch
 * that is read sends one to another line. A domain of many rows flows in columns inside its frame, which then widens, and those
 * after it move aside; nothing else moves a domain. Where the structure has one domain the columns are its competencies, and its
 * own card stands beside the structure's; with nothing below those, they are the rows of its one frame.
 *
 * In a language written right to left all of it is mirrored about the structure's card, as the columns are (layout.ts).
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/boardlayout
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const e={column:296,pad:14,headgap:32,row:48,gap:6,indent:18,deepest:4,lines:60,sub:244,flow:25,least:12,above:108},A=8,D=(d,l)=>{const o=[];return d.forEach(a=>{const t=o[o.length-1];if(t&&t.length<l){t.push(a);return}let s=t?.length??0;for(let h=a;s>1&&t[s-1].depth<h.depth;s--)h=t[s-1];o.push([...t?.splice(s)??[],a])}),o},C=(d,l)=>{const o=[];return d.forEach(a=>{a.parent===l?o.push({head:a,framed:a.kind==="competency",rows:[]}):o[o.length-1]?.rows.push(a)}),o},P=(d,l,o=!1)=>{const a=C(l,d),[t]=a,s=a.length===1&&t.rows.length>0,h=s&&t.rows.some(n=>n.parent===t.head.key&&n.haschildren),g=h?C(t.rows,t.head.key):a,c={[d]:{x:0,y:-e.above,...r}},p=[],w=new Set;h&&(c[t.head.key]={x:e.column,y:-e.above,...r});const S=g.length<=A?g.length:Math.ceil(Math.sqrt(3*g.length));let[i,m,y]=[0,0,0];g.forEach(({head:n,framed:F,rows:b},B)=>{B>0&&B%S===0&&([i,m,y]=[0,m+y+e.lines,0]);const u=D(b,s&&!h?Math.max(e.least,Math.ceil(Math.sqrt(2*b.length))):e.flow),L=n.depth+1;c[n.key]={x:i,y:m,...r},u.forEach((f,O)=>f.forEach((x,q)=>{const E=Math.min(x.depth-L,e.deepest)*e.indent;w.add(x.key),c[x.key]={x:i+O*e.sub+E,y:m+r.height+e.headgap+q*(e.row+e.gap),width:r.width-E,height:e.row}}));const R=Math.max(0,...u.map(f=>f.length)),I=r.width+Math.max(0,u.length-1)*e.sub,M=r.height+(R>0?e.headgap+R*(e.row+e.gap)-e.gap:0);F&&p.push({key:n.key,x:i-e.pad,y:m-e.pad,width:I+2*e.pad,height:M+2*e.pad}),y=Math.max(y,M+2*e.pad),i+=I+e.column-r.width});const k=o?v(Object.fromEntries(p.map(n=>[n.key,n]))):null;return{boxes:o?v(c):c,frames:k?p.map(n=>({...n,x:k[n.key].x})):p,heads:new Set(p.map(({key:n})=>n)),rows:w,onedomain:h?t.head.key:null}};export{e as BOARD,P as boardLayout};
