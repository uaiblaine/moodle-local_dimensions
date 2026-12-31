import{useEffect as l,useRef as A,useState as g}from"react";import{fillCount as d}from"./strings";import{ARRANGE_LABELS as w}from"./toolgroups";/**
 * Says how the map is arranged once somebody has chosen it, whatever they chose it by: the menu, a command, the view options.
 *
 * Its name and how many competencies there are go to the workspace's one live region, at once. What the board does not show, and
 * why its columns are no domains, is known only when it has been read: that goes to a region of its own, or it would take the place
 * of the first before that was heard. Each is said once for a choice, and never for the arrangement the page opened with.
 *
 * @module     local_dimensions/hubv2/usearrangesaid
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const v=(o,{chosen:t,count:n,reading:s,note:r},a)=>{const i=A(t),m=A({labels:o,count:n,say:a});m.current={labels:o,count:n,say:a};const[f,p]=g(!1),[b,u]=g("");l(()=>{if(t===i.current)return;i.current=t;const e=m.current;e.say(`${e.labels[w[t]]}. ${d(e.labels,"hubv2_competencies",e.count)}.`),u(""),p(!0)},[t]);const c=r?.text??"";return l(()=>{f&&!s&&(p(!1),u(c))},[f,s,c]),r?.waits?r.text:b};export{v as useArrangeSaid};
