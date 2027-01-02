import{useCallback as m,useEffect as N,useLayoutEffect as h,useRef as p,useState as f}from"react";import{scrollerOf as H,siteBarHeight as k}from"../hubv2/scroller";import{NONE as r}from"./store";/**
 * What a page too narrow for the panes side by side shows of them: the list, or the page of one template with the panel as a sheet
 * over it. And where the focus goes as one takes the other's place.
 *
 * The page is turned to a template by who chose it there, and to no other: once another one is open by itself, since that one went
 * or was made, the list is shown again, with it in sight.
 *
 * A page that becomes narrow shows the one of the two that was acted in last. One that is loaded again shows what it showed, when
 * the same template is open: this browser's tab keeps that and nothing else does.
 *
 * @module     local_dimensions/plans/usenarrow
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const E="local_dimensions_plans_turned",R='[data-action="back-to-list"]',M='[data-region="template"]',O=()=>{try{return Number(window.sessionStorage.getItem(E))||r}catch{return r}},x=s=>{try{window.sessionStorage.setItem(E,String(s))}catch{}},j=s=>{const{stacked:e,open:n}=s,u=p(s);u.current=s;const[a,c]=f(O),[T,d]=f(!1),i=p(a===n?"template":"list"),[g,w]=f(e);g!==e?(w(e),e&&c(i.current==="template"?n:r)):e&&a!==r&&a!==n&&c(r);const o=e&&n!==r&&a===n,b=p(o);return N(()=>{e&&x(o?n:r),o||d(!1)},[e,o,n]),h(()=>{if(b.current===o)return;b.current=o;const{root:{current:t},name:S,list:y,open:L}=u.current;if(!e||!t)return;if(!o){y.bring(L,null);return}const l=H(t),v=t.getBoundingClientRect().top-(t.contains(l)?0:k());t.contains(l)?l.scrollTo?.({top:0,behavior:"instant"}):v<0&&l.scrollBy?.({top:v,behavior:"instant"}),t.querySelector(M)?.contains(document.activeElement)||(S.current??t.querySelector(R))?.focus({preventScroll:!0})},[o,e]),{turned:o,sheet:T&&o,setSheet:d,toTemplate:m(t=>{i.current="template",u.current.stacked&&c(t)},[]),toList:m(()=>{i.current="list",c(r)},[]),actIn:m(t=>{i.current=t},[])}};export{E as TURNED_KEY,j as useNarrow};
