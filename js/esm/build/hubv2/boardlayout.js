import{CARD as d,mirrorLayout as S}from"./layout";/**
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
 */const e={column:296,pad:14,headgap:32,row:48,gap:6,indent:18,deepest:4,lines:60,sub:244,flow:25,least:12,above:108},D=8,N=(h,s)=>{const n=[];return h.forEach(o=>{const l=n[n.length-1];if(l&&l.length<s){l.push(o);return}let r=l?.length??0;for(let a=o;r>1&&l[r-1].depth<a.depth;r--)a=l[r-1];n.push([...l?.splice(r)??[],o])}),n},F=(h,s)=>{const n=[];return h.forEach(o=>{o.parent===s?n.push({head:o,framed:o.kind==="competency",rows:[]}):n[n.length-1]?.rows.push(o)}),n},j=(h,s,n=!1,o=null)=>{const r=o!==null&&s.length>0&&s.every(t=>t.parent===h&&!t.haschildren)?[{head:{...o,parent:"",kind:"competency",haschildren:!0},framed:!0,rows:s}]:F(s,h),[a]=r,w=r.length===1&&a.rows.length>0,g=o===null&&w&&a.rows.some(t=>t.parent===a.head.key&&t.haschildren),u=g?F(a.rows,a.head.key):r,c={[h]:{x:0,y:-e.above,...d}},p=[],B=new Set;g&&(c[a.head.key]={x:e.column,y:-e.above,...d});const L=u.length<=D?u.length:Math.ceil(Math.sqrt(3*u.length));let[i,m,y]=[0,0,0];u.forEach(({head:t,framed:O,rows:I},R)=>{R>0&&R%L===0&&([i,m,y]=[0,m+y+e.lines,0]);const f=N(I,w&&!g?Math.max(e.least,Math.ceil(Math.sqrt(2*I.length))):e.flow),P=t.depth+1;c[t.key]={x:i,y:m,...d},f.forEach((x,q)=>x.forEach((k,A)=>{const C=Math.min(k.depth-P,e.deepest)*e.indent;B.add(k.key),c[k.key]={x:i+q*e.sub+C,y:m+d.height+e.headgap+A*(e.row+e.gap),width:d.width-C,height:e.row}}));const M=Math.max(0,...f.map(x=>x.length)),E=d.width+Math.max(0,f.length-1)*e.sub,v=d.height+(M>0?e.headgap+M*(e.row+e.gap)-e.gap:0);O&&p.push({key:t.key,x:i-e.pad,y:m-e.pad,width:E+2*e.pad,height:v+2*e.pad}),y=Math.max(y,v+2*e.pad),i+=E+e.column-d.width});const b=n?S(Object.fromEntries(p.map(t=>[t.key,t]))):null;return{boxes:n?S(c):c,frames:b?p.map(t=>({...t,x:b[t.key].x})):p,heads:new Set(p.map(({key:t})=>t)),rows:B,onedomain:g?a.head.key:null}};export{e as BOARD,j as boardLayout};
