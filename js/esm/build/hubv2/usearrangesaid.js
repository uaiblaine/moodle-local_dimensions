import{useEffect as w,useRef as s,useState as d}from"react";import{fillCount as L}from"./strings";import{ARRANGE_LABELS as v}from"./toolgroups";/**
 * Says how the map is arranged once somebody has chosen it, whatever they chose it by: the menu, a command, the view options.
 *
 * Its name and how many competencies there are go to the workspace's one live region, at once. What the board does not show, and
 * why its columns are no domains, is known only when it has been read: that goes to a region of its own, or it would take the place
 * of the first before that was heard. Each is said once for a choice, and never for the arrangement the page opened with.
 *
 * Of one branch alone the number is the branch's. Nobody knows it before all of it was read, as a board has it: it is said then,
 * with what the board does not show.
 *
 * @module     local_dimensions/hubv2/usearrangesaid
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const g=(n,t,e)=>t==="network"||e===null?"":`${L(n,"hubv2_competencies",e)}.`,R=(n,{chosen:t,count:e,reading:l,note:a,told:u=!1},i)=>{const f=s(t),o=s({labels:n,count:e,say:i,told:u});o.current={labels:n,count:e,say:i,told:u};const[c,m]=d(!1),[A,y]=d(""),p=s(!1);w(()=>{if(t===f.current)return;f.current=t;const r=o.current,x=g(r.labels,t,r.count);r.told||r.say(`${r.labels[v[t]]}. ${x}`.trim()),p.current=r.count===null,m(!0)},[t]);const b=a?.text??"";return w(()=>{c&&!l&&(m(!1),y([p.current?g(o.current.labels,t,o.current.count):"",b].filter(r=>r!=="").join(" ")))},[c,l,b,t]),a?.waits?a.text:A};export{R as useArrangeSaid};
