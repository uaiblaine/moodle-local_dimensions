import{useLayoutEffect as a,useState as p}from"react";import{refusalOf as b}from"./linkmode";import{Fragment as L,jsx as r,jsxs as c}from"react/jsx-runtime";/**
 * The line somebody draws from one card to another while a press links two, over the map: the line, what its end is on, and in
 * words what letting go does. Dash, end and words tell one from another beside the colour.
 *
 * It says nothing to assistive technology: whoever draws it sees it, and the two presses and the search are the ways of who does
 * not. useconnector.ts places it.
 *
 * @module     local_dimensions/hubv2/ConnectorLayer
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const h={none:"local-dimensions-hubv2-connector",ok:"local-dimensions-hubv2-connector local-dimensions-hubv2-connector--ok",related:"local-dimensions-hubv2-connector local-dimensions-hubv2-connector--related",refused:"local-dimensions-hubv2-connector local-dimensions-hubv2-connector--refused"},k=(e,n)=>{if(n.kind!=="card")return{look:"none",words:n.kind==="ground"?e.hubv2_aim_search:""};const{verdict:o}=n;switch(o.kind){case"refused":return{look:"refused",words:b(e,o.why)};case"related":return{look:"related",words:e.hubv2_relate_already};default:return{look:"ok",words:e.hubv2_aim_relate}}},y=({labels:e,aim:n,rests:o,layerRef:u,place:s,subscribe:i,positions:m,children:f})=>{const[l,v]=p(null),{look:t,words:d}=k(e,n);return a(s,[s,m,d,o]),a(()=>i(s),[i,s]),c(L,{children:[c("div",{ref:u,className:h[t],"data-region":"link-line","aria-hidden":"true",children:[r("svg",{children:r("line",{})}),r("span",{ref:v,className:"local-dimensions-hubv2-connector-end",children:t==="refused"?r("i",{className:"fa fa-xmark"}):null}),d&&!o?r("div",{className:t==="refused"?"local-dimensions-hubv2-dragwords local-dimensions-hubv2-dragwords--refused":"local-dimensions-hubv2-dragwords",children:d}):null]}),o&&l?f?.(l):null]})};var R=y;export{R as default};
