import{useEffect as c,useRef as w,useState as b}from"react";import{fillCount as x}from"./strings";import{ARRANGE_LABELS as y}from"./toolgroups";/**
 * Says how the map is arranged once somebody has chosen it, whatever they chose it by: the menu, a command, the view options.
 *
 * Its name and how many competencies there are go to the workspace's one live region, at once. What the board does not show, and
 * why its columns are no domains, is known only when it has been read: that goes to a region of its own, or it would take the place
 * of the first before that was heard. Each is said once for a choice, and never for the arrangement the page opened with.
 *
 * @module     local_dimensions/hubv2/usearrangesaid
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const N=(o,{chosen:t,count:n,reading:s,note:r,told:a=!1},i)=>{const f=w(t),m=w({labels:o,count:n,say:i,told:a});m.current={labels:o,count:n,say:i,told:a};const[p,u]=b(!1),[d,A]=b("");c(()=>{if(t===f.current)return;f.current=t;const e=m.current,g=t==="network"?"":` ${x(e.labels,"hubv2_competencies",e.count)}.`;e.told||e.say(`${e.labels[y[t]]}.${g}`),u(!0)},[t]);const l=r?.text??"";return c(()=>{p&&!s&&(u(!1),A(l))},[p,s,l]),r?.waits?r.text:d};export{N as useArrangeSaid};
