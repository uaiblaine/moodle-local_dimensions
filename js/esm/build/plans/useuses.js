import{useCallback as y,useEffect as v,useRef as f}from"react";import{useUsage as C}from"../hubv2/useusage";/**
 * Where the chosen competency is used, read for the panel: as one is chosen, and again once the template was read again, since what
 * was written may have changed that. A panel that is not drawn asks for nothing (hubv2/useusage.ts).
 *
 * @module     local_dimensions/plans/useuses
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const R=(m,{competency:e,detail:{serial:s,status:a}},p)=>{const r=C(m,p),{read:o,clear:c}=r,u=f({competency:null,serial:s});v(()=>{const t=u.current;e===null?(u.current={competency:e,serial:s},t.competency!==null&&c()):(e!==t.competency||a==="ready"&&s!==t.serial)&&(u.current={competency:e,serial:a==="ready"?s:t.serial},o(e))},[e,s,a,o,c]);const l=f(r.state);l.current=r.state;const d=y((t,{total:U,partial:b})=>{const{competencyid:i,cells:g}=l.current,n=g[t];i!==null&&n?.status==="ready"&&n.list&&(n.list.total!==U||n.list.partial!==b)&&o(i)},[o]);return{...r,confirm:d}};export{R as useUses};
