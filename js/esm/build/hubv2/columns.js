import{GRID as u}from"./layout";import{fill as p}from"./strings";import{visibleItems as a}from"./tree";/**
 * The map's column headings: the framework's taxonomy term of each level, above its column.
 *
 * The map lays one column per depth (layout.ts), the framework in column 0 and a competency of level N (its depth,
 * 1 for a top-level one) in column N; a language written right to left mirrors the columns. Each level is named
 * as core names it (competency_framework::get_taxonomy()): the term the framework gives that level, else core's
 * fallback. The outline's "Show taxonomy" meta reads the same function, so both panes say the same word.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/columns
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const b=(e,r,t)=>t>=1&&e[t-1]?e[t-1]:r,g=(e,r)=>`${p(e,String(r.level))}: ${r.term}`,f=(e,r=a(e))=>r.reduce((t,m)=>m.kind==="competency"?Math.max(t,m.depth):t,0),h=(e,r,t,m,i=u.columnWidth,o=0)=>{const l=[];for(let n=Math.max(1,o);n<=e;n++){const s=m?0-(n-o)*i:(n-o)*i;l.push({level:n,x:s,term:b(r,t,n)})}return l.sort((n,s)=>n.x-s.x)};export{h as columnHeads,f as deepestLevel,g as headWords,b as levelTerm};
