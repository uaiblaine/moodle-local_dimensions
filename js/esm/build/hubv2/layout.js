/**
 * A left-to-right tidy tree: the root at the left, one column per depth.
 *
 * Every leaf takes the next row, in the order given, and every parent sits level with the middle
 * of its first and last child, so subtrees never overlap and siblings keep the server's order. A
 * gap after each top-level subtree that has children keeps the framework's areas apart. In a language
 * written right to left the same tree is mirrored, root at the right ({@see mirrorLayout()}). Pure: no
 * library and no DOM, so Jest pins it.
 *
 * What it answers is a box for each item, its top left corner (which React Flow places nodes by) with its size: whoever asks where
 * a card is reads how large it is from the same box, and adds no size of its own.
 *
 * @module     local_dimensions/hubv2/layout
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const p={width:232,height:72},R={columnWidth:300,rowHeight:100,groupGap:40},d=(c,r=R)=>{const u=new Set(c.map(t=>t.key)),n={},a=[];c.forEach(t=>{if(t.parent===null||!u.has(t.parent)){a.push(t.key);return}(n[t.parent]??=[]).push(t.key)});const e={};let i=0;const g=(t,s)=>{const o=n[t]??[];if(o.length===0){e[t]={x:s*r.columnWidth,y:i,...p},i+=r.rowHeight;return}o.forEach(h=>{g(h,s+1),s===0&&(n[h]??[]).length>0&&(i+=r.groupGap)});const y=e[o[0]].y,l=e[o[o.length-1]].y;e[t]={x:s*r.columnWidth,y:(y+l)/2,...p}};return a.forEach(t=>g(t,0)),e},x=c=>{const r={};return Object.entries(c).forEach(([u,n])=>{r[u]={...n,x:p.width-n.x-n.width}}),r};export{p as CARD,R as GRID,d as layoutTree,x as mirrorLayout};
