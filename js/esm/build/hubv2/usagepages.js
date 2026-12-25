import{fold as W}from"./paletteitems";import{isPartial as p,rowsOf as R}from"./usage";/**
 * What the usage window holds and what it asks next (UsageWindow.tsx): one tab at a time, its rows read a page at a time.
 *
 * The activities are read in groups of courses, since the server opens each course to know what it shows: `group` is the
 * one being read, `before` adds up the finished ones. The other kinds have one group, the whole list. What to ask next is
 * one rule for all: the rows of this group still missing, else the next courses, else nothing.
 *
 * A page repeats the numbers of its group. When they are not those of the rows shown, a link changed in between, and the
 * window reads the list again from its beginning, so that no row is counted and missing.
 *
 * A new order keeps the rows of the old one on the screen (`stale`) until its answer replaces them: they are the same list,
 * and the heading that was pressed stands on them. A new text and another tab drop the rows at once.
 *
 * Once every activity is here, and was read without a text to find, the search and the order need no request: they are the
 * browser's own, over what it holds.
 *
 * Each request has its number (`ask`), and an answer to any but the newest is dropped.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/usagepages
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const A=100,C={coursefrom:0,limitfrom:0},G={from:0,shown:0,total:0,matching:0},m={rows:[],mixed:!1,group:G,before:{total:0,matching:0},coursesread:0,coursestotal:0,stale:!1},g=e=>({...e,status:"loading",ask:e.ask+1,request:{...C,kind:e.kind,query:e.query,descending:e.descending},said:null}),d=e=>g({...e,...m,access:null}),z=e=>d({kind:e,typed:"",query:"",descending:!1,ask:0}),u=e=>e.kind==="activities"&&e.request.query===""&&e.status==="ready"&&!p(e)&&e.rows.length>=e.before.total+e.group.total,K=e=>e.group.shown<e.group.matching?{coursefrom:e.group.from,limitfrom:e.group.shown}:p(e)?{coursefrom:e.coursesread,limitfrom:0}:null,B=e=>{const r=e.group.matching-e.group.shown;if(r>0)return{step:"rows",count:Math.min(A,r)};if(!p(e))return null;const o=e.coursesread-e.group.from,s=e.coursestotal-e.coursesread;return{step:"courses",count:o>0?Math.min(o,s):s}},O=(e,r)=>e.name.localeCompare(r.name,document.documentElement.lang||void 0)||e.id-r.id,N=e=>{const r=W(e.query.trim());return!u(e)||r===""?e.rows:e.rows.filter(o=>[o.name,o.course,o.code].some(s=>W(s).includes(r)))},D=e=>({total:e.before.total+e.group.total,matching:u(e)?N(e).length:e.before.matching+e.group.matching}),F=({mixed:e,stale:r,descending:o})=>e?"other":r===o?"ascending":"descending",P=(e,r,o)=>{const{coursefrom:s,limitfrom:f,query:x}=e.request,t=r.summary[e.kind];if(!t)return{...e,status:"failed",said:"failed"};if(t.access==="none")return{...e,...m,status:"loading",access:"none",said:null};const n=e.stale?{...e,...m}:e,{total:w,matching:a,coursesread:k=0,coursestotal:y=0}=t,h=n.rows.length===0&&n.coursesread===0,i=f>0;if(i&&(w!==n.group.total||a!==n.group.matching)||!h&&y!==n.coursestotal)return d(n);const c=R(n.kind,r,o),q=new Set(n.rows.map(l=>l.id)),b=c.filter(l=>!q.has(l.id)),U=c.length===0?a:f+c.length;let S=x===""?null:"found";return h||(S=i?"page":"courses"),{...n,rows:[...n.rows,...b],mixed:n.mixed||!i&&n.rows.length>0&&b.length>0,group:{from:s,shown:U,total:w,matching:a},before:i?n.before:{total:n.before.total+n.group.total,matching:n.before.matching+n.group.matching},coursesread:k,coursestotal:y,access:t.access,status:"ready",said:S}},E=e=>{const r=e.typed.trim();return r===e.query?e:u(e)?{...e,query:r,said:r===""?null:"found"}:d({...e,query:r})},M=e=>{if(e.stale)return e.status==="failed"?g(e):e;if(!u(e))return g({...e,stale:!0,descending:!e.descending});const r=e.mixed?e.descending:!e.descending,o=[...e.rows].sort(O);return{...e,descending:r,mixed:!1,rows:r?o.reverse():o}},T=e=>{const r=K(e);return r&&e.status==="ready"?{...e,status:"more",ask:e.ask+1,request:{...r,kind:e.kind,query:e.query,descending:e.descending}}:e},H=(e,r)=>{switch(r.type){case"tab":return r.kind===e.kind?e:d({...e,kind:r.kind,typed:"",query:"",descending:!1});case"type":return{...e,typed:r.text};case"find":return E(e);case"sort":return M(e);case"more":return T(e);case"again":return e.status==="failed"?{...e,status:e.rows.length>0&&!e.stale?"more":"loading",ask:e.ask+1,said:null}:e;case"answer":return r.ask!==e.ask?e:r.answer?P(e,r.answer,r.origin):{...e,status:"failed",said:"failed"};default:return e}};export{A as PAGE,D as countsOf,u as isWhole,K as nextCursor,B as nextStep,z as openWindow,F as orderOf,N as shownRows,H as windowReducer};
