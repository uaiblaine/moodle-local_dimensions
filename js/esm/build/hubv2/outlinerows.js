import{FRAMEWORK_ID as d,competencyKey as s,moreKey as p,parentKey as u}from"./graph";import{indentOf as c}from"./outlinewidth";import{ROOT as a,childrenOf as m,isExpanded as b,visibleItems as x}from"./tree";/**
 * The outline's rows: one per stop of the keyboard walk (keynav.navOrder), with what the APG Tree View
 * pattern needs on each when the whole set is not in the DOM.
 *
 * The outline is a flat list of treeitems, each carrying aria-level, aria-setsize and aria-posinset,
 * rather than nested groups: the tree is lazy, so a parent's set is never whole in the DOM and the
 * three attributes are needed on every item anyway, and a flat list keeps the rows in exactly the
 * walk's order, one to one, which is what the shared key map moves through. The framework is the
 * root item at level 1; a competency's level is its depth plus one; a parent's set size is its total
 * from the server, not what is loaded. A "load more" item stands at the level of the children it
 * loads, after them, at the position the next child will take.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/outlinerows
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const k=(e,t)=>{const l=[{key:d,kind:"framework",id:a,parent:null,level:1,setsize:1,posinset:1,expandable:!0,expanded:!0,name:t,childcount:e.branches[a]?.total??0,remaining:0,node:null}];return x(e).forEach(n=>{const r=e.branches[n.parent],o=r?r.total:1;if(n.kind==="more"){l.push({key:p(n.parent),kind:"more",id:n.parent,parent:u(n.parent),level:n.depth+1,setsize:o,posinset:(r?r.ids.length:0)+1,expandable:!1,expanded:!1,name:"",childcount:null,remaining:n.remaining,node:null});return}const i=e.nodes[n.id];l.push({key:s(n.id),kind:"competency",id:n.id,parent:u(n.parent),level:n.depth+1,setsize:o,posinset:(r?r.ids.indexOf(n.id):0)+1,expandable:i.haschildren,expanded:i.haschildren&&b(e,n.id),name:i.shortname,childcount:i.haschildren?m(e,n.id):null,remaining:0,node:i})}),l},g={idnumber:"id",taxonomy:"tax",rule:"rule"},O=e=>({idnumber:!!e.id,taxonomy:!!e.tax,rule:e.rule!==!1}),R=(e,t=!1)=>`${.25+c(e,t)}rem`,v=(e,t,l,n)=>{if(e.kind==="more")return[];if(e.kind==="framework")return[{kind:"count",value:t}];const r=[];return e.childcount!==null&&r.push({kind:"count",value:e.childcount}),n&&e.node?.ruletype&&r.push({kind:"rule",label:e.node.rulelabel}),l!==null&&l>0&&r.push({kind:"related",value:l}),r},M=(e,t,l,n)=>e<l?e:e+t>l+n?Math.max(0,e+t-n):null,D=(e,t,l)=>{const n=l??t,r=e.findIndex(i=>i.key===n);if(r<0)return null;if(l===null)return n;let o=r;for(;o+1<e.length&&e[o+1].level>e[r].level;)o++;return e[o].key};export{g as DISPLAY_MEMBERS,O as displayFrom,D as editorSlot,k as outlineRows,R as rowIndent,v as rowMeta,M as scrollToShow};
