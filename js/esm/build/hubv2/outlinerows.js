import{FRAMEWORK_ID as d,competencyKey as s,moreKey as p,parentKey as a}from"./graph";import{indentOf as c}from"./outlinewidth";import{ROOT as u,childrenOf as m,isExpanded as b,visibleItems as f}from"./tree";/**
 * The outline's rows: one per stop of the keyboard walk (keynav.navOrder), with what the APG Tree View
 * pattern needs on each when the whole set is not in the DOM.
 *
 * The outline is a flat list of treeitems, each carrying aria-level, aria-setsize and aria-posinset,
 * rather than nested groups: the tree is lazy, so a parent's set is never whole in the DOM and the
 * three attributes are needed on every item anyway, and a flat list keeps the rows in exactly the
 * walk's order, one to one, which is what the shared key map moves through. The framework is the
 * root item at level 1; a competency's aria-level is its depth plus one, and the level its row says the one its column of the
 * map is headed with (Outline.tsx); a parent's set size is its total
 * from the server, not what is loaded. A "load more" item stands at the level of the children it
 * loads, after them, at the position the next child will take; so does the row of a branch that could not be read.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/outlinerows
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const k=(e,t)=>{const r=[{key:d,kind:"framework",id:u,parent:null,level:1,setsize:1,posinset:1,expandable:!0,expanded:!0,name:t,childcount:e.branches[u]?.total??0,remaining:0,failed:!1,of:"",node:null}];return f(e).forEach(n=>{const l=e.branches[n.parent],o=l?l.total:1;if(n.kind==="more"){r.push({key:p(n.parent),kind:"more",id:n.parent,parent:a(n.parent),level:n.depth+1,setsize:o,posinset:(l?l.ids.length:0)+1,expandable:!1,expanded:!1,name:"",childcount:null,remaining:n.remaining,failed:n.failed,of:n.parent===u?t:e.nodes[n.parent].shortname,node:null});return}const i=e.nodes[n.id];r.push({key:s(n.id),kind:"competency",id:n.id,parent:a(n.parent),level:n.depth+1,setsize:o,posinset:(l?l.ids.indexOf(n.id):0)+1,expandable:i.haschildren,expanded:i.haschildren&&b(e,n.id),name:i.shortname,childcount:i.haschildren?m(e,n.id):null,remaining:0,failed:!1,of:"",node:i})}),r},g={idnumber:"id",taxonomy:"tax",rule:"rule"},O=e=>({idnumber:!!e.id,taxonomy:!!e.tax,rule:e.rule!==!1}),R=(e,t=!1)=>`${.25+c(e,t)}rem`,v=(e,t,r,n)=>{if(e.kind==="more")return[];if(e.kind==="framework")return[{kind:"count",value:t}];const l=[];return e.childcount!==null&&l.push({kind:"count",value:e.childcount}),n&&e.node?.ruletype&&l.push({kind:"rule",label:e.node.rulelabel}),r!==null&&r>0&&l.push({kind:"related",value:r}),l},M=(e,t,r,n)=>e<r?e:e+t>r+n?Math.max(0,e+t-n):null,D=(e,t,r,n)=>e<r||t-e>n-r?e-r:Math.max(0,t-n),S=(e,t,r)=>{const n=r??t,l=e.findIndex(i=>i.key===n);if(l<0)return null;if(r===null)return n;let o=l;for(;o+1<e.length&&e[o+1].level>e[l].level;)o++;return e[o].key};export{g as DISPLAY_MEMBERS,O as displayFrom,S as editorSlot,k as outlineRows,D as pageShift,R as rowIndent,v as rowMeta,M as scrollToShow};
