import{useLayoutEffect as m,useState as b}from"react";import{aimWords as v}from"./linkmode";import{Fragment as g,jsx as r,jsxs as c}from"react/jsx-runtime";/**
 * The line somebody draws from one card to another while a press links two, over the map: the line, what its end is on, and in
 * words what letting go does. Dash, end and words tell one from another beside the colour. One that would give a card its parent
 * is drawn with corners, as the hierarchy is.
 *
 * It says nothing to assistive technology: whoever draws it sees it, and the two presses and the search are the ways of who does
 * not. useconnector.ts places it.
 *
 * @module     local_dimensions/hubv2/ConnectorLayer
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const k={none:"local-dimensions-hubv2-connector",ok:"local-dimensions-hubv2-connector local-dimensions-hubv2-connector--ok",related:"local-dimensions-hubv2-connector local-dimensions-hubv2-connector--related",refused:"local-dimensions-hubv2-connector local-dimensions-hubv2-connector--refused"},h=o=>{if(o.kind!=="card")return"none";const{kind:n}=o.verdict;return n==="refused"||n==="related"?n:"ok"},y=({labels:o,kind:n,aim:e,nameOf:i})=>e.kind==="card"?v(o,n,e.verdict,{id:e.id,name:i(e.id)},!0):e.kind==="ground"?o[n==="parent"?"hubv2_aim_places":"hubv2_aim_search"]:"",L=o=>{const{aim:n,rests:e,layerRef:i,place:s,subscribe:l,positions:u,children:f}=o,[a,p]=b(null),[t,d]=[h(n),y(o)];return m(s,[s,u,d,e]),m(()=>l(s),[l,s]),c(g,{children:[c("div",{ref:i,className:k[t],"data-region":"link-line","aria-hidden":"true",children:[c("svg",{children:[r("line",{}),r("path",{})]}),r("span",{ref:p,className:"local-dimensions-hubv2-connector-end",children:t==="refused"?r("i",{className:"fa fa-xmark"}):null}),d&&!e?r("div",{className:t==="refused"?"local-dimensions-hubv2-dragwords local-dimensions-hubv2-dragwords--refused":"local-dimensions-hubv2-dragwords",children:d}):null]}),e&&a?f?.(a):null]})};var O=L;export{O as default};
