import{useEffect as Ng,useRef as Tg,useState as gs}from"react";import{Component as Ad,createRef as Hs,useEffect as Od,useRef as Is}from"react";import{requireAsync as Ms}from"@moodle/lms/core/amd";import xd from"@moodle/lms/core/pending";var X=(e,t)=>{let n=new xd(`local_dimensions/hubv2:${e}`);return t.finally(()=>n.resolve())};var ae=e=>X("load",Ms("core/first").then(()=>Ms(e))),U=async e=>{try{await(await ae("local_dimensions/central/errors")).notifyError(e)}catch{window.console.error(e)}};var Cs=()=>window.location.reload();import{jsx as At,jsxs as jo}from"react/jsx-runtime";var Ed=({title:e,text:t,button:n,busy:o=!1,buttonRef:r,onPress:s})=>jo("div",{className:"local-dimensions-hubv2-oempty","data-region":"hub-fallen",children:[At("span",{className:"local-dimensions-hubv2-oempty-icon local-dimensions-hubv2-oempty-icon--warning","aria-hidden":"true",children:At("i",{className:"fa fa-triangle-exclamation"})}),jo("div",{role:"alert",className:"local-dimensions-hubv2-emptysaid",children:[At("p",{className:"local-dimensions-hubv2-oempty-title",children:e}),t?At("p",{className:"local-dimensions-hubv2-oempty-text",children:t}):null]}),jo("button",{ref:r,type:"button",className:"btn btn-outline-secondary","aria-disabled":o?!0:void 0,onClick:()=>o?void 0:s(),children:[o?At("span",{className:"spinner-border spinner-border-sm me-1","aria-hidden":"true"}):At("i",{className:"fa fa-rotate me-1","aria-hidden":"true"}),n]})]}),zo=Ed;import{Fragment as Pd}from"react";import{Fragment as As,jsx as ie,jsxs as he}from"react/jsx-runtime";var Rd=8,Sd=[4,3],Nd=3,Td=2,Ld=5,Xt=(e,t)=>Array.from({length:e},(n,o)=>ie(Pd,{children:t},o)),Ot="local-dimensions-hubv2-frameword",Qo=ie("span",{className:"local-dimensions-sk-block"}),Re=ie("span",{className:"local-dimensions-sk-block local-dimensions-hubv2-sk-line"}),Yo=ie("span",{className:"local-dimensions-sk-block local-dimensions-hubv2-sk-mark"}),Md=({frame:e})=>he("div",{className:"local-dimensions-hubv2-frameblocks local-dimensions-sk","aria-hidden":"true","aria-busy":"true",children:[e.outline?ie("div",{className:"local-dimensions-hubv2-frametree",children:Xt(Rd,he("div",{className:"local-dimensions-hubv2-framerow",children:[Yo,Re]}))}):null,e.map?ie("div",{className:"local-dimensions-hubv2-framemap",children:Sd.map((t,n)=>ie("div",{className:"local-dimensions-hubv2-framecolumn",children:Xt(t,he("div",{className:"local-dimensions-hubv2-framecard",children:[Yo,he("div",{className:"local-dimensions-hubv2-framelines",children:[Re,Re]})]}))},n))}):null,e.work?he("div",{className:"local-dimensions-hubv2-framemiddle",children:[Re,Re,Xt(Ld,he("div",{className:"local-dimensions-hubv2-frameitem",children:[Yo,Re]}))]}):null,e.panel?he("div",{className:"local-dimensions-hubv2-framepanel",children:[Re,Re,Re,ie("div",{className:"local-dimensions-hubv2-framenumbers",children:Xt(Nd,Qo)}),Xt(Td,he("div",{className:"local-dimensions-hubv2-framesection",children:[Re,Re]}))]}):null,e.rail?ie("div",{className:"local-dimensions-hubv2-framerail"}):null,e.none?he("div",{className:"local-dimensions-hubv2-framenone",children:[Qo,Re,Re]}):null]}),Cd=({wayout:e,frame:t,place:n,children:o})=>{let r={...t.outlinewidth?{"--local-dimensions-hubv2-outline-width":`${t.outlinewidth}px`}:{},...t.panelwidth?{"--local-dimensions-hubv2-panel-width":`${t.panelwidth}px`}:{}};return he("div",{ref:n,style:r,className:`local-dimensions-hubv2-layout local-dimensions-hubv2-frame local-dimensions-hubv2-frame-${t.layout}`,children:[he("div",{className:"local-dimensions-hubv2-framebar",children:[he("span",{className:"local-dimensions-hubv2-framename local-dimensions-hubv2-framename-context",children:[ie("i",{className:`fa ${t.contexticon}`,"aria-hidden":"true"}),ie("span",{className:Ot,children:t.context})]}),t.none?null:he(As,{children:[t.work?null:ie("span",{className:"local-dimensions-hubv2-framename local-dimensions-hubv2-framename-structure",children:ie("span",{className:Ot,children:t.structure})}),ie("span",{className:"local-dimensions-hubv2-framefind local-dimensions-sk","aria-hidden":"true",children:Qo}),t.work?null:he("span",{className:"local-dimensions-hubv2-framename local-dimensions-hubv2-framename-view",children:[ie("span",{className:`${Ot} ${Ot}-wide`,children:t.view}),ie("span",{className:`${Ot} ${Ot}-narrow`,children:t.narrowview})]})]}),ie("a",{className:"local-dimensions-hubv2-frameway",href:e.url,title:e.label,children:e.label})]}),ie("div",{className:"local-dimensions-hubv2-framebody",children:o??he(As,{children:[he("p",{className:"local-dimensions-hubv2-framesaid",role:"status",children:[ie("span",{className:"local-dimensions-hubv2-framewait",children:e.waiting}),ie("span",{className:"local-dimensions-hubv2-frameslow",children:e.slow}),ie("span",{className:"local-dimensions-hubv2-framelost",children:e.lost})]}),ie(Md,{frame:t})]})})]})},Jt=Cd;var wt='[data-region="structure"], [data-region="plans"]',Os=e=>`[data-region="${e?.closest(wt)?.getAttribute("data-region")??"structure"}"]`;import{jsx as Zt}from"react/jsx-runtime";var Ds=(e,t=()=>{})=>{let n=e?.closest(wt);n&&(n.dataset.stalled="1",ae("local_dimensions/central/context").then(o=>(o.follow(),t(),null)).catch(U))},Fs=e=>{e&&document.activeElement===e&&e.scrollIntoView({block:"nearest"})},Ks=({wayout:e,frame:t})=>{let n=Is(null),o=Is(null);return Od(()=>Ds(n.current,()=>Fs(o.current)),[]),Zt(Jt,{wayout:e,frame:t,place:n,children:Zt(zo,{title:e.lost,button:e.reload,buttonRef:o,onPress:Cs})})},Tn=class extends Ad{state={broken:!1,busy:!1};place=Hs();button=Hs();static getDerivedStateFromError(){return{broken:!0}}getSnapshotBeforeUpdate(){return document.activeElement}componentDidUpdate(t,n,o){this.state.broken&&!n.broken&&o&&!o.isConnected&&this.button.current?.focus({preventScroll:!0})}componentDidCatch(){Ds(this.place.current,()=>Fs(this.button.current))}refresh=()=>{let t=this.place.current?.closest("[data-tab-content]");t&&(this.setState({busy:!0}),X("refresh",ae("local_dimensions/central/tabs").then(n=>n.reloadPane(t,null,{uncovered:!0}))).catch(U).finally(()=>this.setState({busy:!1})))};render(){let{labels:t,wayout:n,frame:o,children:r}=this.props;return Zt("div",{ref:this.place,className:"local-dimensions-hubv2-root",children:this.state.broken?Zt(Jt,{wayout:n,frame:o,children:Zt(zo,{title:t.hubv2_broken,text:t.hubv2_broken_safe,button:n.refresh,busy:this.state.busy,buttonRef:this.button,onPress:this.refresh})}):r})}};import{useCallback as Hd,useLayoutEffect as Id,useRef as Us,useState as Dd}from"react";var Bs=".local-dimensions-hubv2-frameway",Fd='[data-region="hub-fallen"] button',$s=(e,t)=>e?"workspace":t?"lost":"frame",Ws=()=>document.activeElement?.matches(Bs)??!1,qs=(e,t)=>{let[n]=Dd(Ws),o=Us(n),r=Us(null);return Id(()=>{let s=document.activeElement===null||document.activeElement===document.body,a=o.current&&s;if(o.current=!1,!a)return;t==="workspace"&&r.current?.setAttribute("tabindex","-1"),{frame:e.current?.querySelector(Bs),lost:r.current?.querySelector(Fd),workspace:r.current}[t]?.focus({preventScroll:!0})},[e,t]),Hd(()=>{o.current=Ws()&&(e.current?.contains(document.activeElement)??!1),r.current=e.current?.closest(wt)??null},[e])};import{getStrings as Kd}from"@moodle/lms/core/stringUtils";var Ud="local_dimensions";var Gs=(e,t)=>{let n=[...e.map(o=>({key:o,component:Ud})),...t.map(([o,r])=>({key:r,component:o}))];return Kd(n).then(o=>{let r={};return e.forEach((s,a)=>{r[s]=o[a]}),t.forEach(([s,a],l)=>{r[`${s}:${a}`]=o[e.length+l]}),r})};var D=(e,t)=>(e||"").split("{$a}").join(t),ue=(e,t)=>Object.entries(t).reduce((n,[o,r])=>n.split(`{$a->${o}}`).join(r),e||""),Q=(e,t,n)=>D(n===1&&e[`${t}_one`]?e[`${t}_one`]:e[t],String(n));var Wd=["central_bar_showhiddencategories","central_links_nocourses","central_plans_countcohorts","central_plans_countcohorts_one","central_plans_nocompetencies","central_plans_removefilter","central_plans_showdisabled","central_removecompetency","central_removecompetency_confirm","central_rule_nochildren","central_usage_col_activity","central_usage_col_course","central_usage_col_shortname","central_usage_col_status","central_usage_noactivities","central_usage_noplans","contrast_attention","contrast_excellent","contrast_fail","contrast_pass","contrast_ratio","custombgcolor","customtextcolor","hubplans_about","hubplans_active","hubplans_active_one","hubplans_activeplans","hubplans_activeplans_one","hubplans_add","hubplans_addcompetencies","hubplans_allcontexts","hubplans_allhidden","hubplans_back","hubplans_behaviour","hubplans_called","hubplans_cohortsget","hubplans_competencies","hubplans_completed","hubplans_completed_one","hubplans_corepage","hubplans_count","hubplans_count_one","hubplans_counthidden","hubplans_counthidden_one","hubplans_courses","hubplans_created","hubplans_delete","hubplans_drag_at","hubplans_due_none","hubplans_due_on","hubplans_due_on_none","hubplans_due_on_one","hubplans_due_past","hubplans_due_soon","hubplans_due_soon_one","hubplans_duplicate","hubplans_duplicated","hubplans_duplicated_nodate","hubplans_edit","hubplans_editcompetency","hubplans_empty_reader","hubplans_empty_text","hubplans_empty_title","hubplans_ended","hubplans_ended_label","hubplans_ended_on","hubplans_exportlimit","hubplans_exportlist","hubplans_exportone","hubplans_exportready","hubplans_failed","hubplans_failed_text","hubplans_gone","hubplans_hidden","hubplans_hidden_note","hubplans_hide","hubplans_howseen","hubplans_ifleaves","hubplans_ifleaves_active","hubplans_ifleaves_active_one","hubplans_ifleaves_done","hubplans_ifleaves_done_one","hubplans_ifleaves_ratings","hubplans_import","hubplans_isback","hubplans_keys_drag","hubplans_keys_into","hubplans_keys_letters","hubplans_keys_out","hubplans_keys_panes","hubplans_keys_show","hubplans_keys_undo","hubplans_keys_where","hubplans_late","hubplans_late_label","hubplans_late_on","hubplans_linkgone","hubplans_list","hubplans_loading","hubplans_move_changed","hubplans_move_unknown","hubplans_moved","hubplans_movetoposition","hubplans_new","hubplans_new_nowhere","hubplans_new_where","hubplans_new_where_note","hubplans_none_has","hubplans_none_here","hubplans_notin","hubplans_notundone","hubplans_nowhidden","hubplans_nowvisible","hubplans_numbers","hubplans_options","hubplans_people","hubplans_position","hubplans_position_field","hubplans_position_go","hubplans_position_title","hubplans_putback","hubplans_putback_unknown","hubplans_reading","hubplans_refused","hubplans_remove","hubplans_remove_forgood","hubplans_remove_unknown","hubplans_removed","hubplans_removed_plans","hubplans_removed_plans_one","hubplans_removenow","hubplans_resizelist","hubplans_search","hubplans_search_competencies","hubplans_search_hidden","hubplans_search_hidden_one","hubplans_search_morefound","hubplans_search_none","hubplans_search_templates","hubplans_show","hubplans_showit","hubplans_sort","hubplans_sort_due","hubplans_sort_name","hubplans_stillin","hubplans_tags","hubplans_templatefailed","hubplans_until","hubplans_using","hubplans_visibility_unknown","hubplans_wholesite","hubv2_actionsof","hubv2_appearance","hubv2_appearance_contrast","hubv2_appearance_notset","hubv2_broken","hubv2_broken_safe","hubv2_competencies","hubv2_competencies_one","hubv2_context_button","hubv2_context_choose","hubv2_context_failed","hubv2_context_more","hubv2_context_none","hubv2_context_search","hubv2_description","hubv2_expandview","hubv2_fw_context","hubv2_fw_hidden","hubv2_fw_visibility","hubv2_insights_retry","hubv2_keys","hubv2_keys_click","hubv2_keys_doubleclick","hubv2_keys_drag","hubv2_keys_ends","hubv2_keys_firstwidth","hubv2_keys_fn","hubv2_keys_group_item","hubv2_keys_group_walk","hubv2_keys_hide","hubv2_keys_letters","hubv2_keys_menu","hubv2_keys_or","hubv2_keys_resize","hubv2_keys_rightclick","hubv2_keys_space","hubv2_keys_step","hubv2_keys_wheel","hubv2_keys_widest","hubv2_links_saving","hubv2_loadmore","hubv2_more_failed","hubv2_moreactions","hubv2_move_readagain","hubv2_movecancelled","hubv2_movedown","hubv2_moveup","hubv2_moving","hubv2_nocolour","hubv2_outline_remaining","hubv2_outline_remaining_one","hubv2_panel_hide","hubv2_panel_show","hubv2_path","hubv2_resizepanel","hubv2_restoreview","hubv2_search_clear","hubv2_search_failed","hubv2_search_nonehelp","hubv2_search_waiting","hubv2_searchresults","hubv2_searchresults_one","hubv2_sheet_open","hubv2_tag1","hubv2_tag2","hubv2_type","hubv2_undo","hubv2_undo_key","hubv2_usage","hubv2_usage_activities","hubv2_usage_activities_one","hubv2_usage_clear","hubv2_usage_col_template","hubv2_usage_courses","hubv2_usage_courses_one","hubv2_usage_failed","hubv2_usage_find_activities","hubv2_usage_find_courses","hubv2_usage_find_templates","hubv2_usage_foundsofar","hubv2_usage_loading","hubv2_usage_newtab","hubv2_usage_noaccess","hubv2_usage_noaccess_courses","hubv2_usage_noaccess_templates","hubv2_usage_nomatch","hubv2_usage_nothingyet","hubv2_usage_opens","hubv2_usage_ormore","hubv2_usage_read","hubv2_usage_readnext","hubv2_usage_readnext_one","hubv2_usage_scoped","hubv2_usage_search_activities","hubv2_usage_search_courses","hubv2_usage_search_templates","hubv2_usage_seewindow","hubv2_usage_shown","hubv2_usage_templates","hubv2_usage_templates_one","hubv2_usage_title","hubv2_viewmenu","managecompetencies_context","managecompetencies_context_system","managetemplates_duedate","managetemplates_duedate_none"],Bd=[["core","cancel"],["core","closebuttontitle"],["core","coresystem"],["core","default"],["core","idnumber"],["core","loading"],["core","opensinnewwindow"],["core","refresh"],["core","remove"],["core_competency","competencies"],["core_langconfig","decsep"],["tool_lp","hidden"],["tool_lp","visible"]],Vs=()=>Gs(Wd,Bd);import{useMemo as vs,useRef as je,useState as Zu}from"react";import{Fragment as $m,useEffect as Oa,useId as qm,useRef as un,useState as Gm}from"react";var en=["whole","tools","views","context","search"],lt="local-dimensions-tip local-dimensions-tip-bottom",js=en.indexOf("search"),zs=e=>{let t=en.findIndex((n,o)=>e(o));return t<0?en.length-1:t};import{useEffect as nr,useRef as Bn,useState as ln}from"react";var Ys=(e,t)=>t.key==="ArrowDown"&&!t.altKey&&e>0?{row:0,column:0}:null,Qs=(e,t,n,o)=>{if(n.altKey||n.ctrlKey||n.metaKey||n.shiftKey)return null;let r=l=>({to:"cell",cell:{row:l,column:t.column<e[l]?t.column:0}}),s=e.length-1,a=o?"ArrowLeft":"ArrowRight";switch(n.key){case"ArrowDown":return r(Math.min(t.row+1,s));case"ArrowUp":return t.row===0?{to:"search"}:r(t.row-1);case"Home":return r(0);case"End":return r(s);case"ArrowLeft":case"ArrowRight":{let l=t.column+(n.key===a?1:-1);return{to:"cell",cell:{row:t.row,column:Math.max(0,Math.min(l,e[t.row]-1))}}}default:return null}};import{Fragment as jd,useImperativeHandle as zd,useRef as Zs,useState as Yd}from"react";import{useLayoutEffect as $d,useRef as qd}from"react";var Gd="button, a[href]",Vd="input, textarea",Xs=()=>document.activeElement===null||document.activeElement===document.body,Js=e=>{let t=qd(null);return $d(()=>{let n=t.current;if(!(!n||!Xs())){if(n.isConnected&&!n.matches(Vd)){n.focus({preventScroll:!0});return}t.current=null,e(n)?.focus({preventScroll:n.isConnected})}}),t},it=e=>{let t=Js(e);return{onFocus:n=>{t.current=n.target},onBlur:n=>{document.activeElement!==n.target&&(t.current=null)}}},Ln=e=>{let t=Js(e);return{onFocus:n=>{t.current=n.target},onClickCapture:n=>{Xs()&&n.target.closest(Gd)?.focus({preventScroll:!0})}}};import{jsx as we,jsxs as kt}from"react/jsx-runtime";var Qd="+more",Xo={plain:"local-dimensions-hubv2-poprow",current:"local-dimensions-hubv2-poprow local-dimensions-hubv2-poprow-current"},ea={plain:"local-dimensions-hubv2-poptitle",hidden:"local-dimensions-hubv2-poptitle local-dimensions-hubv2-poptitle-hidden"},Xd=e=>{let{labels:t,label:n,rows:o,busy:r,rtl:s,listRef:a,onChoose:l,onLeave:i,toolsOf:c,onTool:d,onRowKey:m,onRowContext:u,onVisit:p,rowcount:h,more:f}=e,[y,R]=Yd({key:"",column:0}),S=Zs(null),w=Zs(0),x=o.map(E=>c?.(E)??[]),L=[...o.map(E=>E.key),...f?[Qd]:[]],O=[...x.map(E=>E.length+1),...f?[1]:[]],H=Math.max(0,L.indexOf(y.key)),_=L[H]===y.key&&y.column<O[H]?y.column:0,b=(E,v)=>S.current?.querySelectorAll('[role="row"]')[E]?.querySelectorAll("button")[v];zd(a,()=>({enter:E=>b(Math.max(0,L.indexOf(E??"")),0)?.focus(),focusTool:(E,v)=>{let P=L.indexOf(E),M=P<0?-1:(x[P]??[]).findIndex(C=>C.id===v);return b(P,M+1)?.focus(),P>=0},stopAt:E=>{let v=L.indexOf(E);v>=0&&(R({key:E,column:0}),b(v,0)?.scrollIntoView?.({block:"nearest"}))},isOnMore:()=>b(o.length,0)===document.activeElement}));let g=it(()=>b(Math.min(w.current,L.length-1),0)),k=(E,v)=>{w.current=E,R({key:L[E],column:v}),o[E]&&p?.(o[E])},N=E=>{if(o[H]&&m?.(o[H],E,E.target)){E.preventDefault();return}let v=Qs(O,{row:H,column:_},E,s);v&&(E.preventDefault(),v.to==="cell"?b(v.cell.row,v.cell.column)?.focus():i?.())},A=(E,v)=>({tabIndex:E===H&&v===_?0:-1,onFocus:()=>k(E,v)});return kt("div",{ref:S,role:"grid","aria-label":n,"aria-busy":r,"aria-rowcount":h,onKeyDown:N,...g,children:[o.map((E,v)=>kt("div",{role:"row",className:E.current?Xo.current:Xo.plain,"aria-rowindex":h===void 0?void 0:v+1,onContextMenu:u?P=>u(E,P):void 0,children:[we("div",{role:"gridcell",className:"local-dimensions-hubv2-popcell",children:kt("button",{type:"button",className:"local-dimensions-hubv2-popname","aria-current":E.current?"true":void 0,...A(v,0),onClick:()=>l(E),children:[we("span",{className:"local-dimensions-hubv2-poptick","aria-hidden":"true",children:E.current?we("i",{className:"fa fa-check"}):null}),kt("span",{className:"local-dimensions-hubv2-poptext",children:[we("span",{className:E.hidden?ea.hidden:ea.plain,title:E.name,children:E.name}),E.under.length>0||E.hidden?kt("span",{className:"local-dimensions-hubv2-popunder",children:[E.hidden?kt("span",{className:"local-dimensions-hubv2-status",title:E.hiddentip,children:[we("i",{className:"fa fa-eye-slash","aria-hidden":"true"}),t.hubv2_fw_hidden]}):null,E.under.map((P,M)=>kt(jd,{children:[M>0?" ":null,we("span",{className:"local-dimensions-hubv2-popfact",children:P})]},P))]}):null]}),E.note?we("span",{className:"local-dimensions-hubv2-popnote",children:E.note}):null]})}),x[v].map((P,M)=>we("div",{role:"gridcell",className:"local-dimensions-hubv2-poptoolcell",children:we("button",{type:"button",className:"local-dimensions-hubv2-iconbtn local-dimensions-hubv2-poptool","aria-label":`${P.label}: ${E.name}`,"aria-haspopup":P.expanded===void 0?void 0:"menu","aria-expanded":P.expanded,...A(v,M+1),onClick:C=>d?.(E,P.id,C.currentTarget),children:we("span",{className:"local-dimensions-hubv2-popface",title:P.label,"aria-hidden":"true",children:we("i",{className:`fa ${P.icon}`})})})},P.id))]},E.key)),f?we("div",{role:"row","aria-rowindex":o.length+1,className:Xo.plain,children:we("div",{role:"gridcell",className:"local-dimensions-hubv2-popcell",children:we("button",{type:"button",className:"local-dimensions-hubv2-popmore",...A(o.length,0),onClick:f.onMore,children:f.label})})}):null]})},ta=Xd;import{useCallback as pm,useEffect as fa,useLayoutEffect as bm,useRef as et,useState as hm}from"react";import{createPortal as fm}from"react-dom";var Jd=e=>{let t=e;for(;t.parentNode&&t.parentNode!==document.body;)t=t.parentNode;return t},tn=e=>e.isConnected&&(e.checkVisibility?.()??!0),Zd=e=>{let t=e[e.length-1];if(!(!t||tn(t)))return[...e].reverse().find(tn)??null},na=e=>{let t=[],n=0,o=l=>{if(l instanceof HTMLElement&&l!==document.body){let i=Jd(l);t=[...t.filter(c=>c.layer!==i&&c.layer.isConnected),{layer:i,element:l}]}},r=()=>{if(document.activeElement!==null&&document.activeElement!==document.body)return;let l=Zd(t.map(({element:i})=>i));l!==void 0&&(l??e())?.focus({preventScroll:!0})},s=l=>o(l.target),a=new MutationObserver(()=>{(document.activeElement===null||document.activeElement===document.body)&&(window.cancelAnimationFrame(n),n=window.requestAnimationFrame(r))});return o(document.activeElement),document.addEventListener("focusin",s),a.observe(document.body,{childList:!0,subtree:!0}),()=>{document.removeEventListener("focusin",s),a.disconnect(),window.cancelAnimationFrame(n)}};import{useEffect as em,useRef as tm}from"react";var nn=(e,t,n)=>{let o=n&&!e.contains(document.activeElement);o&&(e.style.display="none",e.getBoundingClientRect()),Object.entries(t).forEach(([r,s])=>{e.style[r]=s===null?"":`${s}px`}),o&&(e.style.display="")},oa=()=>{let e=tm(!0);return em(()=>{e.current=!1},[]),e};var ra={frames:-3,tree:-2,crowd:-1,lines:0};var Mn=(e,t)=>e.branches[t]?.total??e.nodes[t]?.childcount??null;var on=(e,t)=>{let n=[],o=e.nodes[t]?.parentid??0;for(;o!==0&&e.nodes[o]&&!n.includes(o);)n.unshift(o),o=e.nodes[o].parentid;return n},Jo=(e,t,n)=>t===n||on(e,t).includes(n);var Cn="f",om={ariaRole:"presentation",ariaLabel:null,domAttributes:{"aria-hidden":!0}},rm={...om,interactionWidth:0},Sy={...rm,zIndex:ra.tree};var rn=e=>`c${e}`,An=e=>e===0?Cn:rn(e);var aa=e=>!!(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey);var la=e=>e.key.length===1&&e.key!==" "&&!e.altKey&&!e.ctrlKey&&!e.metaKey,On=(e,t,n)=>{if(n===""||e.length===0)return null;let o=n.toLocaleLowerCase(),r=[...o].every(i=>i===o[0]),s=r?o[0]:o,a=e.findIndex(i=>i.key===t),l=a<0?0:a+(r?1:0);for(let i=0;i<e.length;i++){let c=e[(l+i)%e.length];if(c.name!==""&&c.name.toLocaleLowerCase().startsWith(s))return c.key}return null};var ia=e=>{if(e.length===0)return-1;let t=e.findIndex(o=>o.checked&&!o.disabled),n=t<0?e.findIndex(o=>!o.disabled):t;return n<0?0:n},lm=(e,t,n)=>{let[o,r]=n.rtl?["ArrowLeft","ArrowRight"]:["ArrowRight","ArrowLeft"];return t===o?e?.opens&&!e.disabled?"into":null:t===r&&n.inner?"out":null},ca=(e,t,n,o="",r={rtl:!1,inner:!1})=>{let s={active:t,run:null,close:!1,out:!1,handled:!0},a=e.length;if(n.key==="Escape"||n.key==="Tab")return{...s,close:!0};if(a===0||n.altKey||n.ctrlKey||n.metaKey)return{...s,handled:!1};switch(n.key){case"ArrowDown":return{...s,active:(t+1)%a};case"ArrowUp":return{...s,active:(t-1+a)%a};case"Home":return{...s,active:0};case"End":return{...s,active:a-1};case"Enter":case" ":return e[t]&&!e[t].disabled?{...s,run:t}:s;default:break}let l=lm(e[t],n.key,r);if(l!==null)return l==="into"?{...s,run:t}:{...s,out:!0};if(n.key.length===1&&o!==""){let i=e.map((d,m)=>({key:String(m),name:d.label})),c=On(i,String(t),o);return c===null?s:{...s,active:Number(c)}}return{...s,handled:!1}},ua=(e,t,n,o,r=8)=>{let s=e.x,a=e.x-t.width,l=s+t.width<=n.width-r,i=o?a>=r:!l,c=e.y+t.height>n.height-r&&e.y-t.height>=r,d=c?e.y-t.height:e.y;return{left:Math.max(r,Math.min(i?a:s,n.width-r-t.width)),top:Math.max(r,Math.min(d,n.height-r-t.height)),above:c}},da=(e,t,n,o,r)=>Math.max(r,Math.min(o?e.left:e.right-t,n-r-t)),ma=(e,t,n,o,r,s=6,a=8)=>{let l=da(e,t.width,n.width,r,a),i=Math.min(n.height,o?o.bottom:n.height)-a,c=Math.max(0,o?o.top:0)+a,d=e.bottom+s,m=e.top-s-t.height;if(d+t.height<=i)return{left:l,top:d,above:!1};if(m>=c)return{left:l,top:m,above:!0};let u=n.height-d,p=e.top-s,h=u>=p?d:m;return{left:l,top:Math.max(a,Math.min(h,n.height-a-t.height)),above:u<p}},pa=(e,t,n,o,r=6,s=8)=>{let a=Math.min(t.width,n.width-2*s),l=da(e,a,n.width,!o,s),i=n.height-s-(e.bottom+r),c=e.top-r-s;if(i>=t.least)return{left:l,top:e.bottom+r,width:a,maxheight:i,foot:null};if(c>=t.least)return{left:l,top:e.top-r-t.least,width:a,maxheight:t.least,foot:e.top-r};let d=Math.max(s,n.height-s-t.least);return{left:l,top:d,width:a,maxheight:n.height-s-d,foot:null}};import{useCallback as Hn,useEffect as im,useLayoutEffect as cm,useRef as Zo}from"react";var In="--local-dimensions-hubv2-window",er="local-dimensions-hubv2-scrim--low",um="local-dimensions-hubv2-scrim--least",dm=[[er,30],[um,15]],ba=(e,t)=>{let n=parseFloat(getComputedStyle(document.documentElement).fontSize)||16;return dm.filter(([o,r])=>{let s=e.classList.contains(o);return e.classList.toggle(o,t<=r*n)!==s}).length>0},sn=()=>{let e=window.visualViewport;if(!e)return{height:window.innerHeight,top:0};let t=Math.abs(e.scale-1)>.01;return{height:Math.round(Math.min(window.innerHeight,e.height*e.scale)),top:t?0:Math.round(e.offsetTop)}},Dn=e=>{let t=Zo(e);t.current=e,cm(()=>{let n=window.visualViewport;if(!n)return;let o=0,r=()=>{o===0&&(o=window.requestAnimationFrame(()=>{o=0,t.current(sn())}))};return t.current(sn()),n.addEventListener("resize",r),n.addEventListener("scroll",r),()=>{window.cancelAnimationFrame(o),n.removeEventListener("resize",r),n.removeEventListener("scroll",r)}},[])},mm=250,ha=(e,t=!1)=>{let n=Zo(e);n.current=e;let o=Zo({frame:0,rest:0}),r=Hn(()=>{window.cancelAnimationFrame(o.current.frame),window.clearTimeout(o.current.rest),o.current={frame:0,rest:0}},[]),s=Hn(()=>{window.clearTimeout(o.current.rest),o.current.rest=window.setTimeout(()=>{o.current.rest=0,n.current()},mm)},[]);return im(()=>(document.addEventListener("pointerdown",r,!0),()=>{document.removeEventListener("pointerdown",r,!0),r()}),[r]),{ask:Hn(()=>{s(),t||(window.cancelAnimationFrame(o.current.frame),o.current.frame=window.requestAnimationFrame(()=>{o.current.frame=0,n.current()}))},[s,t]),moved:Hn(()=>{o.current.rest!==0&&s()},[s])}};import{jsx as tr,jsxs as va}from"react/jsx-runtime";var vm='button:not([disabled]):not([tabindex="-1"]), input:not([disabled]):not([tabindex="-1"]), a[href]:not([tabindex="-1"]), [tabindex="0"]',_m='.local-dimensions-hubv2-menu, [data-region="move-toast"]',gm=e=>{let{label:t,region:n,id:o,anchor:r,width:s,listroom:a,initialFocus:l,rtl:i,tied:c=!1,head:d,children:m,foot:u,passes:p,onClose:h}=e,f=et(null),y=et(null),R=et(null),S=et(null),w=oa(),[x,L]=hm(!1),O=et(!0),H=et(0),_=et(null),b=et(0),g=et({onClose:h,anchor:r,width:s,listroom:a,rtl:i,tied:c});g.current={onClose:h,anchor:r,width:s,listroom:a,rtl:i,tied:c};let k=pm(()=>{let{anchor:v,width:P,listroom:M,rtl:C,tied:F}=g.current,T=f.current;if(!T)return;if(!tn(v)){g.current.onClose();return}w.current&&nn(T,{left:0,top:0,bottom:null,width:P,minHeight:null},!1);let I=T.offsetHeight-T.clientHeight,j=Math.max(H.current,I+(y.current?.offsetHeight??0)+M+(R.current?.offsetHeight??0));H.current=j;let Z={width:window.innerWidth,height:sn().height};_.current=(F?_.current:null)??v.getBoundingClientRect();let Y=pa(_.current,{width:P,least:j},Z,C),ne=F?Y.foot:null;b.current=ne===null?0:Math.max(b.current,T.offsetHeight),nn(T,{left:Y.left,top:ne===null?Y.top:null,bottom:ne===null?null:window.innerHeight-ne,width:Y.width,minHeight:ne===null?null:Math.min(b.current,Y.maxheight),maxHeight:Y.maxheight},w.current),L(Y.maxheight<j)},[w]);bm(()=>{k();let v=typeof ResizeObserver>"u"?null:new ResizeObserver(k);[y.current,R.current,g.current.tied?S.current:null].forEach(M=>M&&v?.observe(M));let P=()=>{H.current=0,_.current=null,k()};return window.addEventListener("resize",P),window.addEventListener("scroll",k,!0),()=>{v?.disconnect(),window.removeEventListener("resize",P),window.removeEventListener("scroll",k,!0)}},[k,r]),Dn(k),fa(()=>{(window.matchMedia?.("(pointer: coarse)").matches??!1?f.current:l.current??f.current)?.focus({preventScroll:!0})},[l]),fa(()=>{let v=M=>{let C=M.target;C&&(f.current?.contains(C)||g.current.anchor.contains(C)||C.closest(_m))||g.current.onClose()},P=M=>{(M.movementX||M.movementY)&&(O.current=!1)};return document.addEventListener("pointerdown",v,!0),document.addEventListener("pointermove",P,!0),()=>{document.removeEventListener("pointerdown",v,!0),document.removeEventListener("pointermove",P,!0)}},[]);let N=v=>{let{left:P,right:M,top:C,bottom:F}=(c?_.current:null)??r.getBoundingClientRect(),T=v.clientX>=P&&v.clientX<=M&&v.clientY>=C&&v.clientY<=F;O.current&&T&&v.nativeEvent.pointerType==="mouse"&&(v.preventDefault(),v.stopPropagation(),r.focus(),h())},A=v=>{let P=[...f.current?.querySelectorAll(vm)??[]].filter(tn),M=document.activeElement;return P.length===0||(v?M===P[0]||M===f.current:M===P[P.length-1])};return fm(va("div",{ref:f,id:o,className:x?"local-dimensions-hubv2-popover local-dimensions-hubv2-popover-short":"local-dimensions-hubv2-popover",role:"dialog","aria-label":t,"data-region":n,tabIndex:-1,onKeyDown:v=>{p?.(v)||(v.stopPropagation(),!(v.defaultPrevented||!(v.key==="Escape"||v.key==="Tab"&&A(v.shiftKey)))&&(v.preventDefault(),r.focus(),h()))},onClickCapture:N,children:[tr("div",{ref:y,className:"local-dimensions-hubv2-popover-head",children:d}),va("div",{className:"local-dimensions-hubv2-popover-body",children:[tr("div",{ref:S,className:"local-dimensions-hubv2-popover-list",children:m}),u?tr("div",{ref:R,className:"local-dimensions-hubv2-popover-foot",children:u}):null]})]}),document.body)},Fn=gm;var _a=e=>e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");var Kn=e=>/^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(e);var Un=(e,t)=>{let n;try{n=new URL(e)}catch{return""}return n.protocol!=="http:"&&n.protocol!=="https:"||n.origin!==t?"":e};var wm=9e4,ga=e=>{let t=0,n=new Promise((o,r)=>{t=window.setTimeout(()=>r(new Error("HTTP 504: Gateway Timeout")),wm)});return Promise.race([e,n]).finally(()=>window.clearTimeout(t))},km=e=>ga(ae("core/ajax").then(t=>Promise.all(t.call(e)))),Ke=(e,t)=>km([{methodname:e,args:t}]).then(([n])=>n);var ya=(e,t)=>Ke("local_dimensions_search_structure",{frameworkid:e,query:t,limitfrom:0,limitnum:25}),xt=25,an=(e,t)=>Ke("local_dimensions_search_categories",{query:e,includehidden:t,limitnum:xt}).then(n=>n.items);var Wn=async e=>{let t=e.map(n=>({methodname:"local_dimensions_competency_usage",args:n}));try{let n=await ae("core/ajax");return(await ga(Promise.allSettled(n.call(t)))).map(r=>r.status==="fulfilled"?r.value:null)}catch{return e.map(()=>null)}};import{Fragment as Tm,jsx as Ue,jsxs as Et}from"react/jsx-runtime";var xm={frameworks:{words:"hubv2_fw_count",of:"frameworkcount"},templates:{words:"hubplans_count",of:"templatecount"}},Em=300,Pm=384,Rm=240,Sm=(e,t)=>t.type==="system"?e.managecompetencies_context_system:t.name,wa=({labels:e,context:t,open:n,listid:o,buttonRef:r,onPress:s,whole:a})=>{let l=a?.current&&!t.locked?a.label:null,i=t.needscategory&&l===null,c=l??(i?e.hubv2_context_choose:Sm(e,t)),d=t.type==="system"?"fa-globe":"fa-folder",m=Ue("i",{className:`fa ${l===null?d:"fa-layer-group"} local-dimensions-hubv2-bar-icon`,"aria-hidden":"true"}),u=Ue("span",{className:"local-dimensions-hubv2-bar-contextname",children:c}),p=l??(t.path||c);return t.locked?Et("span",{className:`${lt} local-dimensions-hubv2-bar-context local-dimensions-hubv2-bar-fixed`,"data-dim-tip":p,"data-said":p===c?"":void 0,"data-region":"bar-context",children:[m,u]}):Et("button",{ref:r,type:"button",className:`${lt} local-dimensions-hubv2-barbtn local-dimensions-hubv2-bar-context`,"data-region":"bar-context","data-dim-tip":p,"data-said":p===c?"":void 0,"aria-label":i?c:D(e.hubv2_context_button,c),"aria-haspopup":"dialog","aria-expanded":n,"aria-controls":n?o:void 0,onClick:s,children:[m,u,Ue("i",{className:"fa fa-chevron-down local-dimensions-hubv2-iconbtn-chevron","aria-hidden":"true"})]})},Nm=(e,t,n,o,{whole:r,noun:s="frameworks",offers:a=()=>!0}={})=>{let l=e.managecompetencies_context_system,{words:i,of:c}=xm[s],d=!r?.current,m=h=>({key:String(h.id),name:h.ownname,under:h.name===h.ownname?[]:[h.name],note:h[c]<0?"":Q(e,i,h[c]),hidden:h.hidden,current:d&&t.type==="coursecat"&&t.id===h.id,choice:{type:"coursecat",category:h}}),u=o.filter(a);if(n===""&&t.id>0){let h=u.findIndex(y=>y.id===t.id),f=h<0?{id:t.id,name:t.path,ownname:t.name,hidden:t.hidden,frameworkcount:-1,templatecount:-1}:u.splice(h,1)[0];(h>=0||a(f))&&u.unshift(f)}let p=u.map(m);return t.cansystem&&l.toLowerCase().includes(n.toLowerCase())&&p.unshift({key:"system",name:l,under:[],note:"",hidden:!1,current:d&&t.type==="system",choice:{type:"system"}}),r&&r.label.toLowerCase().includes(n.toLowerCase())&&p.unshift({key:"whole",name:r.label,under:[],note:"",hidden:!1,current:r.current,choice:null}),p},$n=e=>{let{labels:t,context:n,id:o,anchor:r,rtl:s,onClose:a,onChoose:l,whole:i,noun:c,offers:d,intro:m,title:u=t.managecompetencies_context}=e,[p,h]=ln(""),[f,y]=ln(null),[R,S]=ln(null),[w,x]=ln(!1),[L,O]=ln(0),H=Bn(null),_=Bn(null),b=Bn(0),g=Bn(null),k=p.trim(),N=Nm(t,n,R?.query??"",R?.items??[],{whole:i,noun:c,offers:d}),A=R!==null&&R.query===k&&R.hidden===f;nr(()=>{ae("local_dimensions/central/preferences").then(F=>y(n.offershidden&&F.getNav().showhiddencats===!0)).catch(U)},[n.offershidden]),nr(()=>{if(f===null)return;let F=++b.current,T=window.setTimeout(()=>{X("categories",an(k,f)).then(I=>(F===b.current&&(S({query:k,hidden:f,items:I}),x(!1)),null),()=>(F===b.current&&(g.current=null,x(!0)),null)).catch(U)},k===""?0:Em);return()=>{b.current++,window.clearTimeout(T)}},[k,f,L]);let E=F=>{F.current?(r.focus(),a()):F.choice===null?i?.onChoose():l(F.choice)};nr(()=>{A&&g.current===k&&(g.current=null,N.length>0&&E(N[0]))},[A,k]);let v=F=>{Ys(N.length,F)?(F.preventDefault(),_.current?.enter()):F.key==="Enter"&&(F.preventDefault(),A&&N.length>0?E(N[0]):A||(g.current=k))},P=F=>{y(F),ae("local_dimensions/central/context").then(T=>T.keepHiddenCategories(F)).catch(U)},M=Et("div",{className:"local-dimensions-hubv2-popsearch",children:[Ue("i",{className:"fa fa-magnifying-glass","aria-hidden":"true"}),Ue("input",{ref:H,type:"search",autoComplete:"off",value:p,"aria-label":t.hubv2_context_search,placeholder:t.hubv2_context_search,onKeyDown:v,onChange:F=>{g.current=null,h(F.target.value)}})]}),C=n.offershidden?Et("label",{className:"local-dimensions-hubv2-popitem",children:[Ue("input",{type:"checkbox",className:"local-dimensions-hubv2-popbox",checked:f===!0,onChange:F=>P(F.target.checked)}),t.central_bar_showhiddencategories]}):null;return Et(Fn,{label:u,region:"context-picker",id:o,anchor:r,width:Pm,listroom:Rm,initialFocus:H,rtl:s,foot:C,onClose:a,head:m?Et(Tm,{children:[m,M]}):M,children:[Ue("div",{className:"visually-hidden","aria-live":"polite",children:A&&k!==""?Q(t,"hubv2_searchresults",N.length):""}),N.length>0?Ue(ta,{labels:t,label:u,rows:N,busy:!A&&!w,rtl:s,listRef:_,onChoose:E,onLeave:()=>H.current?.focus()}):null,w?Et("p",{className:"local-dimensions-hubv2-popline",role:"alert",children:[t.hubv2_context_failed,Ue("button",{type:"button",className:"btn btn-link btn-sm",onClick:()=>{H.current?.focus(),x(!1),O(F=>F+1)},children:t.hubv2_insights_retry})]}):null,!w&&A&&N.length===0&&R.items.length<xt?Ue("p",{className:"local-dimensions-hubv2-popline",children:t.hubv2_context_none}):null,A&&R.items.length>=xt?Ue("p",{className:"local-dimensions-hubv2-popline",children:t.hubv2_context_more}):null]})};import{useEffect as Um,useId as Sa,useMemo as Wm,useRef as rr,useState as Na}from"react";var Lm='button, a, input, label, select, textarea, [role="toolbar"], .local-dimensions-hubv2-otoggle-on, .local-dimensions-hubv2-oeditor',Mm='textarea, [contenteditable="true"], input:not([type="checkbox"])',cn=(e,t)=>Math.abs(t.x-e.x)<=5&&Math.abs(t.y-e.y)<=5;var ka=e=>e.closest(Lm)!==null,tt=e=>{let t=e.repeat&&(e.key==="Enter"||e.key===" ");return t&&e.preventDefault(),t},Pt=e=>e.closest(Mm)!==null;import{useCallback as Am,useEffect as Om,useRef as Hm,useState as Ea}from"react";var Cw=Symbol("stopped"),Se=e=>typeof e=="object"&&e!==null&&("errorcode"in e||"error"in e&&!(e instanceof Error));var or=e=>e.normalize("NFD").replace(/[̀-ͯ]/g,"").toLocaleLowerCase(),xa=e=>e.trim().length>=2;var Im=300,Pa={status:"idle",found:null},Ra=(e,t,n)=>{let[o,r]=Ea(Pa),[s,a]=Ea(0),l=t.trim(),i=Hm(n);i.current=n,Om(()=>{if(!xa(l)){r(Pa);return}let d=!1;r(({found:u})=>({status:"waiting",found:u&&u.items.length>0?u:null}));let m=window.setTimeout(()=>{X("search",ya(e,l)).then(u=>({status:"found",found:{query:l,...u}}),u=>(!d&&Se(u)&&U(u),{status:"failed",found:null})).then(u=>(d||(r(u),i.current?.()),null)).catch(U)},Im);return()=>{d=!0,window.clearTimeout(m)}},[l,e,s]);let c=Am(()=>a(d=>d+1),[]);return{...o,again:c}};import{useEffect as Dm,useState as Fm}from"react";var Km=500,Ye=e=>{let[t,n]=Fm("");return Dm(()=>{if(e==="")return;let o=window.setTimeout(()=>n(e),Km);return()=>{window.clearTimeout(o),n("")}},[e]),t===e?t:""};import{jsx as me,jsxs as qn}from"react/jsx-runtime";var Ta=e=>[e.idnumber,e.path].filter(Boolean).join(" \xB7 "),La=({icon:e,title:t,text:n,button:o,onPress:r})=>qn("div",{className:"local-dimensions-hubv2-oempty","data-region":"search-empty",children:[me("span",{className:"local-dimensions-hubv2-oempty-icon","aria-hidden":"true",children:me("i",{className:`fa ${e}`})}),me("p",{className:"local-dimensions-hubv2-oempty-title",children:t}),n?me("p",{className:"local-dimensions-hubv2-oempty-text",children:n}):null,me("button",{type:"button",className:"btn btn-sm btn-outline-secondary",onClick:r,children:o})]}),Bm=e=>{let{labels:t,frameworkid:n,onChoose:o,fieldRef:r,stays:s=!1,leaves:a=null,note:l,text:i="",onText:c}=e,[d,m]=Na(i),[u,p]=Na(!1),h=Sa(),f=Sa(),y=rr(null),R=rr(null),S=rr(!1),{status:w,found:x,again:L}=Ra(n,d,()=>{p(s||!S.current&&(y.current?.contains(document.activeElement)??!1))}),O=w==="waiting",H=Ye(O?t.hubv2_search_waiting:"");Um(()=>{if(!u||s)return;let T=I=>{y.current?.contains(I.target)||p(!1)};return document.addEventListener("pointerdown",T,!0),()=>document.removeEventListener("pointerdown",T,!0)},[u,s]);let _=T=>{!s&&T.relatedTarget&&!y.current?.contains(T.relatedTarget)&&p(!1)},b=T=>{s||(u&&w!=="idle"&&(T.preventDefault(),T.stopPropagation()),S.current=!0,p(!1))},g=T=>{T.key==="Escape"?b(T):T.key==="ArrowDown"&&u&&R.current&&(T.preventDefault(),R.current.querySelector("button")?.focus())},k=T=>{m(T),c?.(T)},N=T=>{if(s&&tt(T))return;let I=[...R.current?.querySelectorAll("button")??[]],j=I.indexOf(document.activeElement);if(T.key==="ArrowDown"||T.key==="ArrowUp"){T.preventDefault();let Z=T.key==="ArrowDown"?Math.min(j+1,I.length-1):j-1;(Z<0?document.getElementById(f):I[Z])?.focus()}else T.key==="Escape"&&!s&&(document.getElementById(f)?.focus(),b(T))},A=x?.items.filter(({id:T})=>T!==a)??[],E=()=>document.getElementById(f)?.focus(),v=T=>w==="failed"?me(La,{icon:"fa-triangle-exclamation",title:t.hubv2_search_failed,button:t.hubv2_insights_retry,onPress:()=>{E(),L()}}):T===null||O&&A.length===0?me("p",{className:"local-dimensions-hubv2-search-wait",children:t.hubv2_search_waiting}):T.items.length>0?null:me(La,{icon:"fa-magnifying-glass",title:D(t.hubv2_search_none,T.query),text:t.hubv2_search_nonehelp,button:t.hubv2_search_clear,onPress:()=>{k(""),E()}}),P=Wm(()=>{let T=x?.items.filter(({id:I})=>I!==a).length??0;return x===null||T===0&&x.items.length>0?"":Q(t,"hubv2_searchresults",x.total-x.items.length+T)},[x,t]),M=()=>O?H:w==="failed"?t.hubv2_search_failed:P,C=v(x),F=u&&w!=="idle"&&(C!==null||A.length>0);return qn("div",{ref:y,className:"local-dimensions-hubv2-search",onBlur:_,children:[me("label",{className:"visually-hidden",htmlFor:f,children:t.hubv2_search}),O?me("span",{className:"local-dimensions-hubv2-search-spin","aria-hidden":"true",children:me("span",{className:"spinner-border spinner-border-sm"})}):me("i",{className:"fa fa-magnifying-glass local-dimensions-hubv2-search-icon","aria-hidden":"true"}),me("input",{ref:r,id:f,type:"search",className:"local-dimensions-hubv2-search-field",placeholder:t.managecompetencies_searchplaceholder,value:d,autoComplete:"off","aria-expanded":F,"aria-controls":h,onChange:T=>{S.current=!1,p(!0),k(T.target.value)},onFocus:()=>{S.current=!1,p(w!=="idle")},onKeyDown:g}),me("div",{className:"visually-hidden","aria-live":"polite",children:M()}),F?qn("div",{ref:R,className:"local-dimensions-hubv2-search-results",onKeyDown:N,children:[C,me("ul",{id:h,className:"list-unstyled mb-0",children:A.map(T=>me("li",{children:qn("button",{type:"button",className:"local-dimensions-hubv2-search-hit",onClick:I=>{s&&I.detail>1||(p(s),o(T))},children:[me("span",{className:"local-dimensions-hubv2-search-name",children:T.shortname}),Ta(T)?me("span",{className:"local-dimensions-hubv2-search-path",children:Ta(T)}):null,l?.(T.id)?me("span",{className:"local-dimensions-hubv2-search-note",children:l(T.id)}):null]})},T.id))})]}):null]})},Ma=Bm;import{useLayoutEffect as Ca,useRef as sr}from"react";var Aa=(e,t)=>{let n=sr({key:"",width:-1,step:-1}),o=sr(t);o.current=t;let r=sr(s=>{let a=e.current;if(!a)return;let{stacked:l,weight:i,onStep:c}=o.current,d=[l,i,a.textContent].join(`
`),m=n.current,u=s!=="font"&&m.key===d;if(u&&s==="drawn"&&typeof ResizeObserver<"u")return;let p=a.clientWidth;if(u&&m.width===p)return;let h=l?en.length-1:zs(f=>(a.dataset.step=String(f),a.scrollWidth<=a.clientWidth));a.dataset.step=String(h),n.current={key:d,width:p,step:h},m.step!==h&&c(h)});Ca(()=>r.current("drawn")),Ca(()=>{let s=e.current,a=typeof ResizeObserver>"u"?null:new ResizeObserver(()=>r.current("size"));s&&a?.observe(s);let l=!1;return document.fonts?.ready.then(()=>l?null:r.current("font")).catch(()=>null),()=>{l=!0,a?.disconnect()}},[e])};import{jsx as ct,jsxs as Ym}from"react/jsx-runtime";var Vm=360,jm=160,ar=(e,t)=>{e!==null&&e.contains(document.activeElement)&&t?.focus({preventScroll:!0})},zm=e=>{let{labels:t,context:n,rtl:o,stacked:r,weight:s="",buttons:a,layer:l,onLayer:i,onContext:c,search:d,searchslot:m,noun:u,whole:p,structure:h,views:f,options:y,children:R}=e,S=un(null),w=un(null),x=un(null),L=un(null),O=un(null),[H,_]=Gm(!1),b=qm(),g=`${b}-search`,k=m??(d&&{label:t.hubv2_search,draw:(M,C)=>ct(Ma,{labels:t,frameworkid:d.frameworkid,fieldRef:M,onChoose:F=>{C(),d.onChoose(F)}})});Aa(S,{stacked:r,weight:s,onStep:M=>{let C=M>=js;C?ar(w.current,x.current):(ar(x.current,L.current),ar(document.getElementById(g),L.current)),_(C)}});let N=l==="search"&&H&&k!==void 0;Oa(()=>{l==="search"&&!H&&i(null)},[l,H,i]),Oa(()=>{let M=S.current?.closest(wt);M?.dataset.stalled&&(delete M.dataset.stalled,ae("local_dimensions/central/context").then(C=>C.follow()).catch(U))},[]);let A={views:f,field:k?ct("div",{ref:w,className:"local-dimensions-hubv2-bar-search",children:k.draw(L,()=>{})}):null,find:k?ct("button",{ref:x,type:"button",className:`${lt} local-dimensions-hubv2-barbtn local-dimensions-hubv2-bar-find`,"data-dim-tip":k.label,"aria-label":k.label,"aria-haspopup":"dialog","aria-expanded":N,"aria-controls":N?g:void 0,onClick:()=>i(l==="search"?null:"search"),children:ct("i",{className:"fa fa-magnifying-glass","aria-hidden":"true"})}):null},E=a.context.current??a.view.current,v=()=>{E?.focus(),i(null)},P=p&&{...p,onChoose:()=>{v(),p.onChoose()}};return Ym("div",{ref:S,"data-region":"hub-bar",className:r?"local-dimensions-hubv2-bar local-dimensions-hubv2-bar-stacked":"local-dimensions-hubv2-bar",children:[y?null:ct(wa,{labels:t,context:n,open:l==="context",listid:`${b}-context`,buttonRef:a.context,whole:p,onPress:()=>i(l==="context"?null:"context")}),h,(y?["field","views","find"]:["field","find","views"]).map(M=>ct($m,{children:A[M]},M)),y??R,N&&x.current?ct(Fn,{label:k.label,region:"bar-search",id:g,anchor:x.current,width:Vm,listroom:jm,initialFocus:O,rtl:o,onClose:()=>i(null),head:null,children:k.draw(O,()=>i(null))}):null,l==="context"&&E?ct($n,{labels:t,context:n,id:`${b}-context`,anchor:E,rtl:o,noun:u,whole:P,onClose:()=>i(null),onChoose:M=>{v(),c(M)}}):null]})},Ha=zm;var Ia=(e,{current:t,usagelevel:n,canmanage:o})=>e!=="usage"||e===t?!0:n===null?o:n!=="none";var cr=[{id:"edit",scope:"node",group:1,label:"hubv2_edit",icon:"fa-pen",shortcut:{key:"Enter",alt:!0},changes:!0},{id:"rename",scope:"node",group:1,label:"hubv2_cmd_rename",icon:"fa-i-cursor",shortcut:{key:"F2"},outlineonly:!0},{id:"addchild",scope:"node",group:1,label:"managecompetencies_addchild",icon:"fa-plus",changes:!0},{id:"quicksibling",scope:"node",group:1,label:"hubv2_cmd_quicksibling",icon:"fa-turn-down",turns:!0,shortcut:{key:"Enter",mod:!0},outlineonly:!0,changes:!0},{id:"quickchild",scope:"node",group:1,label:"hubv2_cmd_quickchild",icon:"fa-indent",turns:!0,shortcut:{key:"Enter",mod:!0,shift:!0},outlineonly:!0,offmenu:!0,changes:!0},{id:"moveto",scope:"node",group:2,label:"hubv2_cmd_moveto",icon:"fa-folder-tree",changes:!0},{id:"movepick",scope:"node",group:2,label:"hubv2_cmd_movepick",icon:"fa-arrows-up-down-left-right",maponly:!0,offmenu:!0,changes:!0},{id:"moveup",scope:"node",group:2,label:"hubv2_moveup",icon:"fa-arrow-up",shortcut:{key:"ArrowUp",alt:!0}},{id:"movedown",scope:"node",group:2,label:"hubv2_movedown",icon:"fa-arrow-down",shortcut:{key:"ArrowDown",alt:!0}},{id:"rule",scope:"node",group:3,label:"hubv2_cmd_rule",icon:"fa-diagram-project",changes:!0},{id:"links",scope:"node",group:3,label:"hubv2_cmd_links",icon:"fa-link",changes:!0},{id:"appearance",scope:"node",group:3,label:"hubv2_bulk_appearance",icon:"fa-palette",changes:!0},{id:"relate",scope:"node",group:3,label:"hubv2_cmd_relate",icon:"fa-share-nodes"},{id:"lines",scope:"node",group:3,label:"hubv2_cmd_lines",icon:"fa-bezier-curve",maponly:!0,looks:!0,drawsmap:!0},{id:"onlybranch",scope:"node",group:4,label:"hubv2_cmd_onlybranch",icon:"fa-code-branch",maponly:!0,looks:!0,drawsmap:!0},{id:"delete",scope:"node",group:5,label:"hubv2_delete",icon:"fa-trash",shortcut:{key:"Delete"},danger:!0,changes:!0},{id:"fwedit",scope:"framework",group:1,label:"central_frameworks_edit",icon:"fa-pen"},{id:"fwlevels",scope:"framework",group:1,label:"hubv2_column_edit",icon:"fa-i-cursor"},{id:"fwscale",scope:"framework",group:1,label:"central_frameworks_configurescale",icon:"fa-scale-balanced"},{id:"fwhide",scope:"framework",group:2,label:"hubv2_fw_hide",icon:"fa-eye-slash"},{id:"fwshow",scope:"framework",group:2,label:"hubv2_fw_show",icon:"fa-eye"},{id:"fwduplicate",scope:"framework",group:2,label:"central_frameworks_duplicate",icon:"fa-copy"},{id:"fwexport",scope:"framework",group:2,label:"hubv2_fw_export",icon:"fa-download"},{id:"fwdelete",scope:"framework",group:3,label:"hubv2_fw_delete",icon:"fa-trash",danger:!0},{id:"moveroot",scope:"link",group:1,label:"hubv2_moveroot",icon:"fa-turn-up",turns:!0,changes:!0},{id:"relatedone",scope:"link",group:1,label:"hubv2_cmd_relatedone",icon:"fa-xmark"},{id:"reparentdone",scope:"link",group:1,label:"hubv2_reparent_done",icon:"fa-xmark"},{id:"undomove",scope:"workspace",group:0,label:"hubv2_cmd_undomove",icon:"fa-rotate-left",shortcut:{key:"Z",mod:!0}},{id:"viewoutline",scope:"workspace",group:1,label:"hubv2_cmd_viewoutline",icon:"fa-list"},{id:"viewmap",scope:"workspace",group:1,label:"hubv2_cmd_viewmap",icon:"fa-sitemap"},{id:"viewboth",scope:"workspace",group:1,label:"hubv2_cmd_viewboth",icon:"fa-table-columns"},{id:"expandview",scope:"workspace",group:1,label:"hubv2_expandview",icon:"fa-expand"},{id:"restoreview",scope:"workspace",group:1,label:"hubv2_restoreview",icon:"fa-compress"},{id:"arrangecolumns",scope:"workspace",group:2,label:"hubv2_cmd_arrangecolumns",icon:"fa-bars-staggered",turns:!0},{id:"arrangeboard",scope:"workspace",group:2,label:"hubv2_cmd_arrangeboard",icon:"fa-table"},{id:"arrangenetwork",scope:"workspace",group:2,label:"hubv2_cmd_arrangenetwork",icon:"fa-circle-nodes"},{id:"wholetree",scope:"workspace",group:2,label:"hubv2_cmd_wholetree",icon:"fa-sitemap"},{id:"expandall",scope:"workspace",group:2,label:"managecompetencies_expandall",icon:"fa-angles-down"},{id:"collapseall",scope:"workspace",group:2,label:"managecompetencies_collapseall",icon:"fa-angles-up"},{id:"addtop",scope:"workspace",group:3,label:"managecompetencies_addcompetency",icon:"fa-plus",changes:!0},{id:"pickagain",scope:"workspace",group:3,label:"hubv2_cmd_pickagain",icon:"fa-square-check"},{id:"relatemode",scope:"workspace",group:3,label:"hubv2_relate",icon:"fa-share-nodes"},{id:"reparentmode",scope:"workspace",group:3,label:"hubv2_reparent",icon:"fa-sitemap"},{id:"summary",scope:"workspace",group:3,label:"hubv2_cmd_summary",icon:"fa-chart-simple"},{id:"refresh",scope:"workspace",group:3,label:"core:refresh",icon:"fa-rotate"},{id:"lensnone",scope:"workspace",group:4,label:"hubv2_cmd_lensnone",icon:"fa-eye-slash"},{id:"lensusage",scope:"workspace",group:4,label:"hubv2_cmd_lensusage",icon:"fa-chart-column"},{id:"lensrules",scope:"workspace",group:4,label:"hubv2_cmd_lensrules",icon:"fa-diagram-project"},{id:"lensrelations",scope:"workspace",group:4,label:"hubv2_cmd_lensrelations",icon:"fa-share-nodes"},{id:"simulate",scope:"workspace",group:4,label:"hubv2_sim",icon:"fa-flask",looks:!0},{id:"simulatedone",scope:"workspace",group:4,label:"hubv2_sim_leave",icon:"fa-xmark",looks:!0},{id:"check",scope:"workspace",group:5,label:"hubv2_cmd_check",icon:"fa-list-check"},{id:"nextfinding",scope:"workspace",group:5,label:"hubv2_cmd_nextfinding",icon:"fa-arrow-down",shortcut:{key:"F8"}},{id:"prevfinding",scope:"workspace",group:5,label:"hubv2_cmd_prevfinding",icon:"fa-arrow-up",shortcut:{key:"F8",shift:!0}},{id:"backfindings",scope:"workspace",group:5,label:"hubv2_cmd_backfindings",icon:"fa-arrow-left",turns:!0},{id:"shortcuts",scope:"workspace",group:6,label:"hubv2_keys",icon:"fa-regular fa-circle-question",shortcut:{key:"?"}},{id:"fwnew",scope:"structures",group:1,label:"central_frameworks_new",icon:"fa-plus"},{id:"fwimport",scope:"structures",group:1,label:"central_frameworks_import_title",icon:"fa-upload"},{id:"bulkappearance",scope:"bulk",group:1,label:"hubv2_bulk_appearance",icon:"fa-palette",changes:!0},{id:"bulkmove",scope:"bulk",group:1,label:"hubv2_bulk_move",icon:"fa-folder-tree",changes:!0},{id:"bulkdelete",scope:"bulk",group:2,label:"hubv2_bulk_delete",icon:"fa-trash",danger:!0,changes:!0}],Gn=({icon:e,turns:t})=>`fa ${e??"fa-circle"}${t?" local-dimensions-hubv2-chevron":""}`,Qm={viewoutline:"outline",viewmap:"map",viewboth:"both"},Xm={lensnone:"none",lensusage:"usage",lensrules:"rules",lensrelations:"relations"};var Jm=e=>cr.find(t=>t.id===e),Vn=({linking:e,simulating:t})=>e!==null||t===!0,Zm=({outlineonly:e,maponly:t,drawsmap:n},{layout:o,stacked:r})=>e&&o==="map"||t&&o==="outline"&&!(n&&r)||!1,ep=({id:e,haschildren:t},{only:n})=>n===e?"hidden":t?"enabled":"disabled",tp=(e,t)=>{let{node:n}=t,o=Vn(t)&&(e.id!=="rule"||t.linking!==null);if(!n||!(n.canmanage||e.looks)||o||Zm(e,t))return"hidden";switch(e.id){case"rule":return n.haschildren?"enabled":"disabled";case"onlybranch":return ep(n,t);case"lines":return t.relations===0?"disabled":"enabled";case"moveup":return t.first?"disabled":"enabled";case"movedown":return t.last?"disabled":"enabled";case"appearance":return t.running?"disabled":"enabled";default:return"enabled"}},np=(e,t)=>{let n=t.lens??"none",o=Ia(e,{current:n,usagelevel:t.usagelevel??null,canmanage:t.frameworkcanmanage});return e!==n&&o?"enabled":"hidden"},lr=(e,{layout:t,empty:n,arrangement:o="columns"})=>t==="outline"||n||e===o?"hidden":"enabled",Da=(e,{empty:t,expanding:n,layout:o,arrangement:r})=>t||o==="map"&&r!==void 0&&r!=="columns"?"hidden":e==="expandall"&&n?"disabled":"enabled",Fa=(e,t)=>(e==="restoreview"?t.expanded:!t.expanded&&!t.stacked)?"enabled":"hidden",op=(e,t)=>(e==="backfindings"?t.checking:t.findings!==0)?"enabled":"hidden",rp=(e,t)=>{let n=e==="addtop"?!t.elsewhere:!t.picked&&(t.lastpicked??0)>0;return t.frameworkcanmanage&&!Vn(t)&&n?"enabled":"hidden"},sp={relatemode:"relate",reparentmode:"parent",relatedone:"relate",reparentdone:"parent"},Ka=(e,{frameworkcanmanage:t,linking:n,empty:o})=>t&&!o&&n?.kind!==e?"enabled":"hidden",ap=(e,{frameworkcanmanage:t,linking:n})=>{let o=e==="moveroot"?n?.kind==="parent"&&n.first!==null&&n.first.parentid!==0:n?.kind===sp[e];return t&&o?"enabled":"hidden"},Ua=(e,{simulating:t,empty:n,rules:o})=>(e==="simulatedone"?t:!t&&!n&&o!==0)?"enabled":"hidden",lp={expandview:Fa.bind(null,"expandview"),restoreview:Fa.bind(null,"restoreview"),arrangecolumns:lr.bind(null,"columns"),arrangeboard:lr.bind(null,"board"),arrangenetwork:lr.bind(null,"network"),expandall:Da.bind(null,"expandall"),collapseall:Da.bind(null,"collapseall"),relatemode:Ka.bind(null,"relate"),reparentmode:Ka.bind(null,"parent"),simulate:Ua.bind(null,"simulate"),simulatedone:Ua.bind(null,"simulatedone")},ip=(e,t)=>{let n=Qm[e.id];if(n)return n===t.layout||n==="both"&&t.stacked?"hidden":"enabled";let o=Xm[e.id];if(o)return np(o,t);let r=lp[e.id];if(r)return r(t);switch(e.id){case"wholetree":return(t.only??null)!==null&&t.layout!=="outline"?"enabled":"hidden";case"undomove":return t.undoable?"enabled":"hidden";case"addtop":case"pickagain":return rp(e.id,t);case"nextfinding":case"prevfinding":case"backfindings":return op(e.id,t);default:return"enabled"}},cp=(e,t)=>{if(t.node||!t.frameworkcanmanage||Vn(t))return"hidden";let n=t.frameworkvisible!==!1;return e.id==="fwhide"?n?"enabled":"hidden":e.id==="fwshow"?n?"hidden":"enabled":e.id==="fwexport"&&t.elsewhere?"hidden":"enabled"},Wa=(e,t)=>{let n=Jm(e);return n.scope==="node"?tp(n,t):n.scope==="framework"?cp(n,t):n.scope==="structures"?t.cancreate?"enabled":"hidden":n.scope==="bulk"?!t.frameworkcanmanage||(t.picked??0)===0||Vn(t)?"hidden":t.running?"disabled":"enabled":n.scope==="link"?ap(n.id,t):ip(n,t)};var dn=e=>!!(e.ctrlKey||e.metaKey),ir=e=>!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey,up=e=>e.altKey||dn(e)?null:e.key==="F8"?e.shiftKey?"prevfinding":"nextfinding":e.key==="?"?"shortcuts":null,dp=e=>{if(e.key==="F10"&&e.shiftKey&&!e.altKey&&!dn(e)||e.key==="ContextMenu"&&ir(e))return"menu";let n={k:"palette",z:"undomove"}[e.key.toLowerCase()];if(n&&dn(e)&&!e.altKey&&!e.shiftKey)return n;let o=up(e);if(o)return o;let r={ArrowUp:"moveup",ArrowDown:"movedown",Enter:"edit"};return e.altKey&&!dn(e)&&!e.shiftKey&&r[e.key]?r[e.key]:e.key==="Delete"&&ir(e)?"delete":null},mp=e=>ir(e)?{F2:"rename",Insert:"quicksibling"}[e.key]??null:e.key==="Enter"&&dn(e)&&!e.altKey?e.shiftKey?"quickchild":"quicksibling":null,Ba=(e,t)=>dp(e)??(t==="outline"?mp(e):null),pp={ArrowUp:"\u2191",ArrowDown:"\u2193",ArrowLeft:"\u2190",ArrowRight:"\u2192",Delete:"Del",Escape:"Esc",ContextMenu:"\u2630"},bp={"\u2318":"Command","\u2325":"Option","\u21E7":"Shift","\u2326":"Forward Delete","\u2630":"Menu"},mn=(e,t)=>{let n=t?[[e.alt,"\u2325"],[e.shift,"\u21E7"],[e.mod,"\u2318"]]:[[e.mod,"Ctrl"],[e.alt,"Alt"],[e.shift,"Shift"]],o=t&&e.key==="Delete"?"\u2326":pp[e.key]??e.key;return[...n.filter(([r])=>r).map(([,r])=>r),o]},Ht=(e,t)=>mn(e,t).map(n=>bp[n]??n).join("+"),$a=(e,t)=>{let n=[];return e.mod&&n.push(t?"Meta":"Control"),e.alt&&n.push("Alt"),e.shift&&n.push("Shift"),n.push(e.key),n.join("+")},qa={key:"K",mod:!0},It=()=>/Mac|iPhone|iPad/.test(window.navigator.platform||window.navigator.userAgent);import{Fragment as vp,useEffect as _p,useRef as Ga,useState as Va}from"react";import{useLayoutEffect as hp,useRef as fp}from"react";var jn=(e,t)=>{let n=fp(t);n.current=t,hp(()=>{let o=e.current,r=()=>n.current?.(o?.offsetHeight??0);r();let s=typeof ResizeObserver>"u"?null:new ResizeObserver(r);return o&&s?.observe(o),()=>{s?.disconnect(),n.current?.(0)}},[e])};import{Fragment as xp,jsx as Qe,jsxs as ur}from"react/jsx-runtime";var gp=2e4,yp=({failed:e,notice:t,undo:n,standing:o,whole:r,parts:s})=>{let a=e||o.length>0;if(!a&&!t&&!r)return"local-dimensions-hubv2-movetoast";let l=a||n?"local-dimensions-hubv2-movetoast local-dimensions-hubv2-movetoast--whole":"local-dimensions-hubv2-movetoast local-dimensions-hubv2-movetoast--told";return!a&&s?`${l} local-dimensions-hubv2-movetoast--named`:l},wp=({labels:e,item:t,tail:n="",onAgain:o})=>{let{text:r,said:s,flight:a,parts:l}=t;return ur(xp,{children:[n===""?Qe("p",{className:"local-dimensions-hubv2-movetoast-text",title:s,children:l?l.map((i,c)=>Qe("span",{className:i.name?"local-dimensions-hubv2-movetoast-name":void 0,children:i.text},c)):r}):ur("p",{className:"local-dimensions-hubv2-movetoast-text local-dimensions-hubv2-movetoast-split",title:s,children:[Qe("span",{className:"local-dimensions-hubv2-movetoast-where",children:r.slice(0,-n.length).trimEnd()})," ",Qe("span",{className:"local-dimensions-hubv2-movetoast-tail",children:n})]}),a?Qe("button",{type:"button",className:"local-dimensions-hubv2-movetoast-button",onClick:()=>o(a),children:e.hubv2_move_readagain}):null]})},kp=e=>{let{labels:t,toast:n,onUndo:o,onAgain:r,onClose:s,onTold:a,onRoom:l,onPressed:i}=e,c=Ga(null),d=Ga(a);d.current=a;let[m,u]=Va(!1),[p,h]=Va(!1),f=n.failed||n.going||n.notice?.way!==void 0||m||p;_p(()=>{if(f)return;let R=window.setTimeout(()=>d.current(),gp);return()=>window.clearTimeout(R)},[f,n.serial]),jn(c,l);let y=R=>{R.key==="Escape"&&(R.preventDefault(),R.stopPropagation(),s())};return ur("div",{ref:c,"data-region":"move-toast",className:yp(n),onMouseEnter:()=>u(!0),onMouseLeave:()=>u(!1),onFocus:()=>h(!0),onBlur:()=>h(!1),onClickCapture:i,onKeyDown:y,children:[[...n.standing,n].map(R=>Qe(vp,{children:Qe(wp,{labels:t,item:R,tail:R===n?n.tail:"",onAgain:r})},R.serial)),n.undo?Qe("button",{type:"button",className:"local-dimensions-hubv2-movetoast-button",onClick:o,children:n.notice?.way??t.hubv2_undo}):null,n.going&&n.standing.length===0?null:Qe("button",{type:"button",className:"local-dimensions-hubv2-movetoast-close","aria-label":t["core:closebuttontitle"],onClick:s,children:Qe("i",{className:"fa fa-xmark","aria-hidden":"true"})})]})},ja=kp;var nt={initial:360,minimum:200,maximum:560,step:24},pn=320,zn=240;var Ep="local_dimensions_hubv2_outline_width",za=e=>({...nt,room:Math.max(0,e-pn)});var Yn=(e=Ep)=>{try{let t=Number(window.localStorage.getItem(e));return window.localStorage.removeItem(e),Number.isInteger(t)&&t>=nt.minimum&&t<=nt.maximum?t:0}catch{return 0}};var Ya=()=>document.querySelector(".modal.show")!==null,Qa=()=>document.querySelector(".moodle-dialogue-base .moodle-dialogue:not(.moodle-dialogue-hidden)")!==null;var Xa={filling:null,ways:[],trail:null};var dr=({stacked:e,sheet:t,hidden:n,filling:o,ways:r,asked:s})=>e?t:!n||[o,...r].some(a=>a!==null&&(a!=="picks"||s===!0)),Ja=e=>dr(e)&&e.filling===null;var Za=null,Qn=()=>Za??{folds:[],list:null,minimap:!1,measure:"courses",expanded:!1,narrow:null},Xn=e=>{Za=e};var el=(e,t)=>e.includes(t)?e.filter(n=>n!==t):[...e,t];var Jn=({minimum:e,maximum:t,room:n})=>Math.max(e,n>0?Math.min(t,Math.floor(n)):t),Zn=(e,t)=>{let n=Number.isFinite(t)?t:e.initial;return Math.round(Math.min(Math.max(n,e.minimum),Jn(e)))},mr=(e,t,n)=>Zn(e,e.soft===void 0?t:Math.min(t,Math.max(e.soft,n))),pr=e=>mr(e,e.initial,e.minimum),tl=(e,t,n,o)=>{let r=t.side==="start"===t.rtl?"ArrowLeft":"ArrowRight";switch(n){case"ArrowLeft":case"ArrowRight":return mr(e,o+(n===r?e.step:-e.step),o);case"Home":return e.minimum;case"End":return Jn(e);default:return null}},nl=(e,t,n,o)=>{let r=t.side==="start"===t.rtl?n.x-o:o-n.x;return mr(e,n.width+r,n.width)};var bn={initial:360,minimum:280,maximum:640,step:24},Dt=8,ol=330,Pp=480,Rp=bn.minimum+Dt+nt.minimum+Dt+pn,eo=e=>e>0&&e<Rp,br=(e,t,n)=>{let o=Math.max(0,e-Dt-pn);if(t!=="both")return{...bn,room:o};let r=Math.max(0,o-Dt-nt.minimum);return e>0?{...bn,room:r,soft:o-Dt-Math.min(zn,n)}:{...bn,room:r}},rl=(e,t,n)=>{let o=br(e,t,n);if(t!=="both"||e===0)return pr(o);let r=e-2*Dt-pn-nt.initial;return pr({...o,initial:Math.min(bn.initial,Math.max(ol,r))})},sl=e=>e>0&&e<ol,al=e=>e>=Pp;import{useRef as Sp}from"react";import{jsx as ll}from"react/jsx-runtime";var Np=e=>{let{label:t,controls:n,side:o,region:r,width:s,bounds:a,rtl:l,onWidth:i,onReset:c,onToggle:d,dividerRef:m}=e,u=Sp(null),p={side:o,rtl:l},h=w=>{if(w.altKey||w.ctrlKey||w.metaKey||w.shiftKey)return;if(w.key==="Enter"&&d){w.preventDefault(),w.repeat||d();return}let x=tl(a(),p,w.key,s);x!==null&&(w.preventDefault(),i(x,!0))},f=w=>{w.preventDefault(),u.current={x:w.clientX,width:s,last:s},w.currentTarget.setPointerCapture(w.pointerId)},y=w=>{let x=u.current;x&&(x.last=nl(a(),p,x,w.clientX),i(x.last,!1))},R=()=>{let w=u.current;w&&(u.current=null,w.last!==w.width&&i(w.last,!0))},{minimum:S}=a();return ll("div",{ref:m,className:"local-dimensions-hubv2-splitter",role:"separator","data-region":r,"aria-orientation":"vertical","aria-label":t,"aria-controls":n,"aria-valuenow":s,"aria-valuemin":S,"aria-valuemax":Jn(a()),tabIndex:0,onKeyDown:h,onPointerDown:f,onPointerMove:y,onPointerUp:R,onPointerCancel:R,onLostPointerCapture:R,onDoubleClick:c,children:ll("span",{className:"local-dimensions-hubv2-splitter-grip","aria-hidden":"true"})})},hr=Np;import{useCallback as Tp,useEffect as Lp,useRef as il,useState as Mp}from"react";var cl=()=>{let[e,t]=Mp(""),n=il(""),o=il(0),r=Tp(s=>{if(window.cancelAnimationFrame(o.current),s!==""&&s===n.current){t(""),o.current=window.requestAnimationFrame(()=>t(s));return}n.current=s,t(s)},[]);return Lp(()=>()=>window.cancelAnimationFrame(o.current),[]),{words:e,announce:r}};import{useEffect as Cp,useLayoutEffect as ul,useRef as Rt,useState as hn}from"react";var Ap=640,dl=(e,t)=>t==="structure"?e:{isInitialised:e.isInitialised,getDisplay:()=>({structure:{outlinewidth:0,panelwidth:0,panelhidden:null,...e.getDisplay()[t]}}),saveDisplay:({structure:n})=>e.saveDisplay({[t]:n})},ml=e=>{let{saved:t,layout:n,workspace:o,sheet:r,content:s,panes:a,fallback:l,onHide:i,section:c="structure",takeStored:d=Yn,hidesbelow:m=0}=e,[u,p]=hn(t.outline),[h,f]=hn(t.panel),[y,R]=hn(t.panelhidden===!0),[S,w]=hn(t.panelhidden===null),x=S?o>0&&o<m:y,[L,O]=hn(0),H=Rt({}),_=Rt(null),b=Rt("button"),g=Rt(null),k=Rt(null),N=Rt(null),A=Rt(null);Cp(()=>{ae("local_dimensions/central/preferences").then(Y=>{let ne=dl(Y,c);if(!ne.isInitialised())return null;let ye={...ne.getDisplay().structure,...H.current},ze=Number(ye.outlinewidth),_t=d(),K=H.current.outlinewidth===void 0?_t:0;return f(Number(ye.panelwidth)),R(ye.panelhidden===!0),w(ye.panelhidden===null),p(ze||K),ze===0&&K>0&&ne.saveDisplay({structure:{outlinewidth:K}}),null}).catch(U)},[]),ul(()=>{let Y=a.current;if(!Y)return;let ne=()=>O(Y.clientWidth);ne();let ye=new ResizeObserver(ne);return ye.observe(Y),()=>ye.disconnect()},[a]);let E=eo(o),v={stacked:E,sheet:r,hidden:x,...s},P=dr(v);ul(()=>{let Y=_.current;_.current=null,Y!==null&&({rail:g,button:k,divider:N,name:A}[Y].current??A.current??l.current)?.focus()},[P,E,l]);let M=Y=>{H.current={...H.current,...Y},ae("local_dimensions/central/preferences").then(ne=>(dl(ne,c).saveDisplay({structure:Y}),null)).catch(U)},C=Y=>{b.current=Y,_.current="rail",i(),x||(R(!0),w(!1),M({panelhidden:!0}))},F=Y=>{x&&(_.current=Y?b.current:null,R(!1),w(!1),M({panelhidden:!1}))},T=za(L),I=u||nt.initial,j=br(o,n,I),Z=h?Zn(j,h):rl(o,n,I);return{stacked:E,drawn:P,describes:Ja(v),outline:{width:Zn(T,I),bounds:()=>T,resize:(Y,ne)=>{p(Y),ne&&M({outlinewidth:Y})}},panel:{width:Z,shown:E?Math.min(Ap,window.innerWidth):Z,bounds:()=>j,resize:(Y,ne)=>{f(Y),ne&&M({panelwidth:Y})}},hide:C,show:F,refs:{rail:g,button:k,divider:N,name:A}}};import{createElement as Xp,useEffect as Jp,useRef as Zp,useState as eb}from"react";import{useId as Gp,useRef as Vp}from"react";import{useEffect as Fp,useRef as fn}from"react";import{createPortal as Kp}from"react-dom";var bl="local-dimensions-hubv2-held",hl="--local-dimensions-hubv2-scrollbar",Ft=[],Op=new Set,Kt=[],fl=new Set,pl=()=>{Ft.forEach((e,t)=>e.toggleAttribute("inert",t<Ft.length-1))},Hp=e=>{let{body:t,documentElement:n}=document;Kt.length===0&&(t.style.setProperty(hl,`${Math.max(0,window.innerWidth-n.clientWidth)}px`),t.classList.add(bl)),Kt.push(e),e&&!e.hasAttribute("inert")&&(e.setAttribute("inert",""),fl.add(e))},Ip=e=>{Kt.splice(Kt.indexOf(e),1),e&&!Kt.includes(e)&&fl.delete(e)&&e.removeAttribute("inert"),Kt.length===0&&(document.body.classList.remove(bl),document.body.style.removeProperty(hl))},vl=(e,t)=>(Ft.push(e),pl(),t!==void 0&&Hp(t),()=>{Ft=Ft.filter(n=>n!==e),e.removeAttribute("inert"),pl(),t!==void 0&&Ip(t),Ft.length===0&&Op.forEach(n=>n())});var _l='input, textarea, select, [contenteditable="true"]',Dp=new Set(["PageUp","PageDown","Home","End","ArrowUp","ArrowDown"," "]),gl=()=>{let[e,t]=[window.scrollX,window.scrollY],[n,o,r]=[!1,!1,!1],s=()=>{n=!1},a=()=>{n=!0},l=d=>{n=n||Dp.has(d.key)&&!(d.target instanceof Element&&d.target.matches(_l))},i=d=>{o=o||d.target instanceof Element&&d.target.matches(_l)},c=()=>{r=r||n||!o};return document.addEventListener("pointerdown",s,!0),document.addEventListener("touchmove",a,{capture:!0,passive:!0}),document.addEventListener("wheel",a,{capture:!0,passive:!0}),document.addEventListener("keydown",l,!0),document.addEventListener("focusin",i),window.addEventListener("scroll",c,{passive:!0}),()=>{document.removeEventListener("pointerdown",s,!0),document.removeEventListener("touchmove",a,!0),document.removeEventListener("wheel",a,!0),document.removeEventListener("keydown",l,!0),document.removeEventListener("focusin",i),window.removeEventListener("scroll",c),!r&&o&&(window.scrollX!==e||window.scrollY!==t)&&window.scrollTo({left:e,top:t,behavior:"instant"})}};import{Fragment as $p,jsx as fr,jsxs as qp}from"react/jsx-runtime";var Up='button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"], a[href]',Wp=e=>{let t=e;for(;t&&t.parentElement!==document.body;)t=t.parentElement;return t},Bp=e=>{let{labelledby:t,describedby:n,className:o,initialFocus:r,returnTo:s,holds:a="controls",sudden:l=!1,rises:i=!1,sheet:c=!1,onClose:d,onEscape:m,onLostFocus:u,held:p,children:h}=e,f=fn(null),y=fn(null),R=fn(null),S=fn({onLostFocus:u,returnTo:s});S.current={onLostFocus:u,returnTo:s};let{ask:w,moved:x}=ha(()=>{let b=document.activeElement;y.current?.contains(b)&&b?.scrollIntoView?.({block:"nearest"})}),L=fn(1/0);Dn(({height:b,top:g})=>{let k=f.current;if(!k)return;k.style.setProperty(In,`${b}px`),k.style.setProperty("top",`${g}px`),(ba(k,b)||b<L.current)&&y.current?.contains(document.activeElement)?w():x(),L.current=b}),Fp(()=>{let b=document.activeElement instanceof HTMLElement?document.activeElement:null,g=gl();r.current?.focus();let k=a==="form",N=c?null:void 0,A=vl(f.current,k?Wp(R.current):N),E=k?na(()=>r.current):void 0;return()=>{A(),E?.(),g(),S.current.returnTo==="opener"&&b&&b!==document.body&&b.isConnected?b.focus({preventScroll:!0}):S.current.onLostFocus()}},[r,a,c]);let O=b=>{if(b.key==="Escape"){if(b.defaultPrevented)return;b.preventDefault(),b.stopPropagation(),m?.()||d();return}if(b.key!=="Tab"||!y.current)return;let g=[...y.current.querySelectorAll(Up)].filter(v=>!v.hidden);if(g.length===0){b.preventDefault();return}let k=g[0],N=g[g.length-1],A=document.activeElement,E=[y.current,...y.current.querySelectorAll("*")];b.shiftKey&&E.indexOf(A)<=E.indexOf(k)?(b.preventDefault(),N.focus()):!b.shiftKey&&A===N&&(b.preventDefault(),k.focus())},H=b=>{b.target===b.currentTarget&&(b.preventDefault(),a!=="form"&&!l&&d())},_=Kp(fr("div",{ref:f,className:["local-dimensions-hubv2-scrim",...a==="form"?["moodle-has-zindex"]:[],...i?["local-dimensions-hubv2-scrim--rises"]:[],...c?["local-dimensions-hubv2-scrim--sheet"]:[]].join(" "),onMouseDown:H,children:fr("div",{ref:y,className:o,role:"dialog","aria-modal":"true","aria-labelledby":t,"aria-describedby":n,"data-region":"modal",tabIndex:a==="form"?-1:void 0,...p,onKeyDown:O,children:h})}),document.body);return a==="form"?qp($p,{children:[fr("span",{ref:R,hidden:!0}),_]}):_},Xe=Bp;import{Fragment as Yp,jsx as Te,jsxs as to}from"react/jsx-runtime";var jp=e=>{let{labels:t,title:n,warnings:o=[],busy:r=!1,headingRef:s,onDismiss:a,onLostFocus:l,foot:i,children:c}=e,d=Vp(null),m=s??d,u=Ln(()=>m.current),p=Gp();return to(Xe,{labelledby:`${p}-title`,describedby:o.length>0?`${p}-body ${p}-note`:`${p}-body`,className:"local-dimensions-hubv2-dialog local-dimensions-hubv2-question",initialFocus:m,returnTo:"opener",onClose:a,onLostFocus:l,held:u,children:[to("div",{className:"local-dimensions-hubv2-dialog-head",children:[Te("h2",{id:`${p}-title`,ref:m,tabIndex:-1,className:"local-dimensions-hubv2-dialog-title","data-region":"title",children:n}),Te("button",{type:"button",className:"local-dimensions-hubv2-iconbtn","aria-label":t["core:closebuttontitle"],"aria-disabled":r?!0:void 0,onClick:a,children:Te("i",{className:"fa fa-xmark","aria-hidden":"true"})})]}),Te("div",{id:`${p}-body`,className:"local-dimensions-hubv2-dialog-body",children:c}),o.length>0?to("div",{id:`${p}-note`,className:"local-dimensions-hubv2-dialog-note local-dimensions-hubv2-dialog-loss",children:[Te("i",{className:"fa fa-triangle-exclamation","aria-hidden":"true"}),Te("div",{children:o.map(h=>Te("p",{className:"mb-0",children:h},h))})]}):null,Te("div",{className:"local-dimensions-hubv2-dialog-foot",children:i})]})},zp=({labels:e,asked:t,onAnswer:n,onLostFocus:o})=>Te(jp,{labels:e,title:t.title,onDismiss:()=>n(!1),onLostFocus:o,foot:to(Yp,{children:[Te("button",{type:"button",className:"btn btn-outline-secondary",onClick:()=>n(!1),children:t.no??e["core:cancel"]}),Te("button",{type:"button",className:t.danger?"btn btn-danger":"btn btn-primary",onClick:()=>n(!0),children:t.yes})]}),children:Te("p",{className:"mb-0",children:t.body})}),yl=zp;import{useEffect as wl,useRef as Qp}from"react";var kl=e=>{let t=Qp([]);return wl(()=>{e===null&&t.current.splice(0).forEach(n=>n())},[e]),wl(()=>()=>t.current.splice(0).forEach(n=>n()),[]),()=>new Promise(n=>{t.current.push(n)})};var xl=(e,t=()=>{})=>{let[n,o]=eb(null),r=Zp(null),s=kl(n);Jp(()=>()=>{r.current?.give(!1),r.current=null},[]);let a=l=>{let i=r.current;!i||i.answered||(i.answered=!0,s().then(()=>{r.current===i&&(r.current=null,i.give(l))}).catch(U),o(null))};return{ask:l=>r.current?Promise.resolve(!1):new Promise(i=>{r.current={give:i,answered:!1},o(l)}),drop:()=>a(!1),layer:n?Xp(yl,{labels:e,asked:n,onAnswer:a,onLostFocus:t}):null,open:()=>r.current!==null}};import{useCallback as nb,useEffect as ob,useRef as rb}from"react";var El=["mousedown","click","dblclick"],Pl=()=>{let e=rb(null);return ob(()=>{let t=n=>{let o=e.current;if(o===null||o.inside.isConnected)return;(n.detail>1||n.timeStamp-o.at<=500)&&cn(o,{x:n.clientX,y:n.clientY})?(n.preventDefault(),n.stopPropagation()):e.current=null};return El.forEach(n=>window.addEventListener(n,t,!0)),()=>El.forEach(n=>window.removeEventListener(n,t,!0))},[]),nb(t=>{t.detail>0&&(e.current={x:t.clientX,y:t.clientY,at:t.timeStamp,inside:t.currentTarget})},[])};import{useCallback as ib,useEffect as cb,useLayoutEffect as ub,useMemo as db,useRef as H2,useState as Ol}from"react";var no=(e,t,n,o)=>e<n?e:e+t>n+o?Math.max(0,e+t-o):null,Rl=(e,t,n,o)=>e<n||t-e>o-n?e-n:Math.max(0,t-o);var vr=()=>document.scrollingElement??document.documentElement,oo=e=>{let t=e;for(;t&&t!==document.body;){if(t.scrollHeight>t.clientHeight&&/auto|scroll/.test(window.getComputedStyle(t).overflowY))return t;t=t.parentElement}return vr()},Ll=".navbar.fixed-top",sb=".local-dimensions-hubv2-dock, .local-dimensions-hubv2-peek, .local-dimensions-hubv2-capsule--foot",Ml=".local-dimensions-hubv2-bar-stacked",Cl=".local-dimensions-hubv2-capsule--strip",ab=".local-dimensions-hubv2-treestand",Sl=e=>{let t=e.closest(".local-dimensions-hubv2-layout"),n=t?.classList.contains("local-dimensions-hubv2-expanded")?null:document.querySelector(Ll),o=t?.querySelector(sb),r=t?.querySelector(`${Ml}, ${Cl}`);return{top:Math.max(0,n?.getBoundingClientRect().bottom??0,r?.getBoundingClientRect().bottom??0),bottom:Math.min(window.innerHeight,o?.getBoundingClientRect().top??window.innerHeight)}},vn=()=>document.querySelector(Ll)?.offsetHeight??0,Nl=e=>{let t=e.closest(".local-dimensions-hubv2-layout"),n=t?.querySelector(`${Ml}, ${Cl}`),{position:o,top:r}=n?window.getComputedStyle(n):{position:"static",top:""};return n&&o==="sticky"?n.offsetHeight+(parseFloat(r)||0):t?.classList.contains("local-dimensions-hubv2-expanded")?0:vn()};var Tl=4,lb=(e,t,n,o)=>{let r=e.parentElement?.querySelector(ab),s=o==="always"||o==="keys"&&t.matches(":focus-visible"),a=()=>{let m=r?.getBoundingClientRect();return Math.min(Sl(e).bottom-Tl,e.getBoundingClientRect().bottom,m&&m.height>0?m.top:1/0)-n},l=()=>{let{top:m,bottom:u}=t.getBoundingClientRect();return Rl(m,u,Sl(e).top+Tl,a())},{top:i}=e.getBoundingClientRect();s&&a()-i<t.offsetHeight&&i>Nl(e)&&window.scrollBy({top:i-Nl(e),behavior:"instant"});let c=l();if(c===0)return;e.scrollTop+=c;let d=l();d!==0&&s&&window.scrollBy({top:d,behavior:"instant"})},Al=(e,t,n,o)=>{if(e.scrollHeight>e.clientHeight){let r=no(t.offsetTop,t.offsetHeight,e.scrollTop,e.clientHeight-n);e.scrollTop=r??e.scrollTop}else if(e.closest(".local-dimensions-hubv2-stacked")){o!=="never"&&t.scrollIntoView?.({block:"nearest"});return}lb(e,t,n,o)};var _r="local_dimensions:hubv2-redraw";var Hl=()=>{let[e,t]=Ol(Qn);cb(()=>Xn(e),[e]);let n=ib(o=>t(r=>({...r,...o})),[]);return{view:e,keep:n}},Il=(e,t)=>{let[n,o]=Ol(t);return ub(()=>{let r=e.current;if(!r)return;let s=()=>o(r.clientWidth);s();let a=new ResizeObserver(s);return a.observe(r),()=>a.disconnect()},[e]),n},Dl=(e,t,n)=>db(()=>e&&!t&&n>0?vn():0,[e,t,n]);import{Fragment as pb,useCallback as Kl,useEffect as gr,useLayoutEffect as bb,useRef as so,useState as hb}from"react";import{createPortal as fb}from"react-dom";import{jsx as Fl}from"react/jsx-runtime";var mb=({caps:e})=>Fl("span",{className:"local-dimensions-hubv2-keys",dir:"ltr","aria-hidden":"true",children:e.map(t=>Fl("kbd",{children:t},t))}),ro=mb;import{Fragment as xb,jsx as xe,jsxs as yr}from"react/jsx-runtime";var vb=500,Ul=e=>{let t=e.getBoundingClientRect();return{left:t.left,top:t.top,right:t.right,bottom:t.bottom}},_b=e=>e.danger?"local-dimensions-hubv2-menu-item local-dimensions-hubv2-menu-item--danger":"local-dimensions-hubv2-menu-item",gb=e=>e.radio?"menuitemradio":e.checkbox?"menuitemcheckbox":"menuitem",yb=e=>e.reduce((t,n,o)=>{let r=t[t.length-1];return n.radio!==void 0&&r?.radio===n.radio?[...t.slice(0,-1),{...r,items:[...r.items,n]}]:[...t,{radio:n.radio,first:o,items:[n]}]},[]),wb=({item:e})=>e.checkbox?xe("span",{className:"local-dimensions-hubv2-menu-box","aria-hidden":"true",children:xe("i",{className:"fa fa-check"})}):e.radio&&!e.icon?null:xe("i",{className:`${Gn(e)} local-dimensions-hubv2-menu-icon`,"aria-hidden":"true"}),kb=e=>{let{label:t,items:n,groups:o={},anchor:r,at:s,pane:a,rtl:l,mac:i,first:c,name:d,onRun:m,onOut:u,onClose:p}=e,[h,f]=hb(()=>{let b=n.findIndex(g=>g.id===c);return b>=0?b:ia(n.map(g=>({label:g.label,disabled:!!g.disabled,checked:!!g.radio&&!!g.checked})))}),y=so(null),R=so([]),S=so({text:"",at:0}),w=so({onClose:p,anchor:r,at:s,pane:a,rtl:l,active:h});w.current={onClose:p,anchor:r,at:s,pane:a,rtl:l,active:h};let x=Kl(()=>{let{active:b}=w.current,g=y.current,k=R.current[b];if(!g||!k)return;let N=b===0?0:k.offsetTop;g.scrollTop=no(N,k.offsetTop+k.offsetHeight-N,g.scrollTop,g.clientHeight)??g.scrollTop},[]),L=Kl(b=>{let{anchor:g,at:k,pane:N,rtl:A}=w.current,E=y.current;if(!E||b?.target===E)return;if(!g.isConnected){w.current.onClose(!1);return}let v={width:window.innerWidth,height:window.innerHeight};E.style.setProperty(In,`${v.height}px`);let P={width:E.offsetWidth,height:E.offsetHeight},M=Ul(g),C=k?ua({x:M.left+k.x,y:M.top+k.y},P,v,A):ma(M,P,v,N?Ul(N):null,A);nn(E,{left:C.left,top:C.top},b===void 0),b?.type==="resize"&&x()},[x]);bb(()=>{L()},[L,n.length,r,s]),gr(()=>(window.addEventListener("resize",L),window.addEventListener("scroll",L,!0),()=>{window.removeEventListener("resize",L),window.removeEventListener("scroll",L,!0)}),[L]),gr(()=>{let b=g=>{let k=g.target,N=w.current.anchor;k&&(y.current?.contains(k)||N instanceof HTMLButtonElement&&N.contains(k))||w.current.onClose(!0)};return document.addEventListener("pointerdown",b,!0),()=>document.removeEventListener("pointerdown",b,!0)},[]);let O=n[h]?.id;gr(()=>{R.current[h]?.focus({preventScroll:!0}),x()},[h,O,x]);let H=b=>{let g="";if(b.key.length===1&&b.key!==" "){let N=S.current;g=b.timeStamp-N.at>vb?b.key:N.text+b.key,S.current={text:g,at:b.timeStamp}}let k=ca(n.map(N=>({label:N.label,disabled:!!N.disabled,opens:!!N.opens})),h,b,g,{rtl:l,inner:u!==void 0});if(k.handled){if(b.preventDefault(),b.stopPropagation(),k.close){p(!1);return}if(k.out){u?.();return}if(k.run!==null){m(n[k.run].id);return}f(k.active)}},_=(b,g)=>yr("button",{ref:k=>{R.current[g]=k},type:"button",className:_b(b),role:gb(b),tabIndex:g===h?0:-1,"aria-checked":b.checkbox||b.radio?!!b.checked:void 0,"aria-disabled":b.disabled?!0:void 0,"aria-haspopup":b.opens,"aria-keyshortcuts":b.shortcut?$a(b.shortcut,i):void 0,onClick:()=>{f(g),b.disabled||m(b.id)},children:[xe(wb,{item:b}),xe("span",{className:"local-dimensions-hubv2-menu-label",children:b.label}),b.hint?yr(xb,{children:[" ",xe("span",{className:"local-dimensions-hubv2-menu-hint",children:b.hint})]}):null,b.radio&&b.checked?xe("i",{className:"fa fa-check local-dimensions-hubv2-menu-tick","aria-hidden":"true"}):null,b.shortcut?xe(ro,{caps:mn(b.shortcut,i)}):null,b.opens?xe("i",{className:"fa fa-chevron-right local-dimensions-hubv2-chevron local-dimensions-hubv2-menu-opens","aria-hidden":"true"}):null]},b.id);return fb(xe("div",{ref:y,className:"local-dimensions-hubv2-menu",role:"menu","data-menu":d,"aria-label":t,onKeyDown:H,children:yb(n).map(({radio:b,first:g,items:k})=>{let N=b===void 0?void 0:o[b],A=k.map((E,v)=>_(E,g+v));return yr(pb,{children:[k[0].separator?xe("div",{className:"local-dimensions-hubv2-menu-sep",role:"separator"}):null,k[0].heading?xe("div",{className:"local-dimensions-hubv2-menu-head","aria-hidden":"true",children:k[0].heading}):null,N?.heading?xe("div",{className:"local-dimensions-hubv2-menu-head","aria-hidden":"true",children:N.label}):null,N?xe("div",{role:"group","aria-label":N.label,children:A}):A]},k[0].id)})}),document.body)},ut=kb;import{Fragment as Pb,jsx as Ut,jsxs as Rb}from"react/jsx-runtime";var Eb=({labels:e,stacked:t,expanded:n,buttonRef:o,open:r,onOpen:s,rtl:a,mac:l,run:i})=>{let c=[{id:"refresh",label:e["core:refresh"],tip:e["core:refresh"],icon:"fa-rotate-right"},{id:"keys",label:e.hubv2_keys,tip:`${e.hubv2_keys} (?)`,icon:"fa-regular fa-circle-question",opens:!0,key:"?"},{id:"expand",label:e.hubv2_expandview,tip:n?e.hubv2_restoreview:e.hubv2_expandview,icon:n?"fa-compress":"fa-expand",pressed:n}];return t?Rb(Pb,{children:[Ut("button",{ref:o,type:"button","data-action":"view-options","aria-label":e.hubv2_viewmenu,"data-dim-tip":e.hubv2_viewmenu,"aria-haspopup":"menu","aria-expanded":r,className:`${lt} local-dimensions-hubv2-iconbtn local-dimensions-plans-baroptions`,onClick:()=>s(!r),children:Ut("i",{className:"fa fa-ellipsis-vertical","aria-hidden":"true"})}),r&&o.current?Ut(ut,{label:e.hubv2_viewmenu,name:"plans-view",anchor:o.current,pane:null,rtl:a,mac:l,items:c.map(({id:d,tip:m,icon:u,label:p,pressed:h})=>({id:d,label:h===void 0?p:m,icon:u})),onClose:d=>{s(!1),d||o.current?.focus()},onRun:d=>{s(!1),o.current?.focus(),i[d]()}}):null]}):Ut("div",{className:"local-dimensions-hubv2-bartools",children:c.map(({id:d,label:m,tip:u,icon:p,opens:h,pressed:f,key:y})=>Ut("button",{type:"button","data-action":d,className:`${lt} local-dimensions-hubv2-iconbtn local-dimensions-hubv2-bartool`,"data-dim-tip":u,"aria-label":m,"aria-haspopup":h?"dialog":void 0,"aria-keyshortcuts":y,"aria-pressed":f,onClick:i[d],children:Ut("i",{className:Gn({icon:p}),"aria-hidden":"true"})},d))})},Wl=Eb;import{useRef as Fb}from"react";var Sb=(e,{after:t,before:n})=>{if(t===0)return 0;let o=e.findIndex(s=>s===t),r=e.findIndex(s=>s===n);return o>=0?o+1:r>=0?r:null},_n=(e,t,n)=>{let o=e.filter(r=>r!==t);return n<0||n>o.length?null:{after:o[n-1]??0,before:o[n]??null}},wr=(e,t,{after:n,before:o})=>{let r=e.indexOf(t);return r>=0&&(e[r-1]??0)===n&&(e[r+1]??null)===o},Nb=(e,t)=>{let n=e.find(({id:s})=>s===t.id),o=e.filter(s=>s!==n);if(t.does==="remove")return o;let r=Sb(o.map(({id:s})=>s),t);return t.does==="put"?n?e:[...o.slice(0,r??o.length),t.competency,...o.slice(r??o.length)]:n&&r!==null?[...o.slice(0,r),n,...o.slice(r)]:e},Bl=(e,t)=>t.reduce(Nb,e);var ot=100,lo=200,Gl=10,ee=0,fe=e=>e.kind==="whole"?0:e.contextid,St=(e,t)=>e.kind===t.kind&&fe(e)===fe(t),gn=(e,t)=>St(e.scope,t.scope)&&e.withhidden===t.withhidden&&e.sort===t.sort&&e.has.map(({id:n})=>n).join()===t.has.map(({id:n})=>n).join(),xr=(e,t,{items:n,filters:o,...r})=>({...r,rows:n,currentid:t,status:"ready",asked:{...e,has:o.map(({id:s,shortname:a})=>({id:s,name:a}))}}),kr=({asked:e,currentid:t},n)=>n.visible||n.id===t||e.withhidden&&n.canmanage,Wt=e=>e.rows.filter(t=>kr(e,t)).length,We=e=>Math.max(0,e.total-Wt(e)),Tb=(e,t)=>{let n=new Map(t.map(r=>[r.contextid,r])),o=new Set(e.map(({contextid:r})=>r));return[...e.map(r=>n.get(r.contextid)??r),...t.filter(({contextid:r})=>!o.has(r))]},Er=(e,t)=>{let n=new Set(e.rows.map(({id:a})=>a));if(t.total!==e.total||t.items.length===0||t.items.some(({id:a})=>n.has(a)))return null;let{hidden:o,hiddenmatching:r,cancreate:s}=t;return{...e,hidden:o,hiddenmatching:r,cancreate:s,status:"ready",rows:[...e.rows,...t.items],groups:Tb(e.groups,t.groups)}},Lb=(e,t,n)=>{let o=Number(n!==null&&kr(e,n))-Number(kr(e,t)),r=Number(n!==null&&!n.visible&&n.canmanage)-Number(!t.visible&&t.canmanage);return{...e,rows:e.rows.flatMap(s=>s.id===t.id?n??[]:s),groups:e.groups.map(s=>({...s,count:s.count+(s.contextid===t.contextid?o:0)})),total:e.total+o,hidden:e.hidden+r,hiddenmatching:e.hiddenmatching+r}},ao=(e,t,n)=>{let o=e.rows.find(r=>r.id===t);return o?Lb(e,o,n&&{...o,...n}):e},Mb=({template:e,counts:t,competencies:n})=>({shortname:e.shortname,idnumber:e.idnumber,visible:e.visible,canmanage:e.canmanage,bgcolor:e.bgcolor,competencycount:n.length,activeplans:t.active}),Bt=(e,t,n)=>{let o=new Set(t),r=e.indexOf(n);return e.slice(r+1).find(s=>o.has(s))??e.slice(0,Math.max(0,r)).reverse().find(s=>o.has(s))??t[0]??null},Cb=({competency:e,detail:{detail:t}},n)=>{let o=n.competencies.map(({id:r})=>r);return e===null||o.includes(e)?e:Bt(t?.competencies.map(({id:r})=>r)??[],o,e)},Ab=(e,t,n)=>e[t]?.serial===n?Object.fromEntries(Object.entries(e).filter(([o])=>o!==String(t))):e,Vl=(e,t,n)=>e?.template.id===t&&e.template.visible!==n?{...e,template:{...e.template,visible:n}}:e,Ob=(e,t,n)=>{let o=e.ordering[t]??[];return{...e,ordering:{...e.ordering,[t]:o.some(({serial:r})=>r===n.serial)?o.map(r=>r.serial===n.serial?n:r):[...o,n]}}},Hb=({ordering:e,...t},n,o,r)=>{let s=e[n]??[],a=s.filter(h=>h.serial!==o),l=Object.entries(e).filter(([h])=>h!==String(n)),i={...t,ordering:Object.fromEntries(a.length>0?[...l,[n,a]]:l)};if(!r)return i;let{list:c,detail:d}=t,m=d.detail,u=s.flatMap(h=>h.serial===o&&h.does==="put"?h.competency:[]),p=new Map([...u,...m?.competencies??[]].map(h=>[h.id,h]));return{...i,list:ao(c,n,{competencycount:r.length}),detail:m?.template.id===n?{...d,detail:{...m,competencies:r.flatMap(h=>p.get(h)??[])}}:d}},$l=e=>pe(e)?.detail.competencies.map(({id:t})=>t)??[],ql=(e,t)=>{let n=$l(t);return t.competency===null||n.includes(t.competency)?t:{...t,competency:Bt($l(e),n,t.competency)}},jl=(e,t)=>{let{list:n,detail:o}=e;switch(t.type){case"chose":return{...e,serial:e.serial+1};case"described":return{...e,competency:t.competency};case"opening":return{...e,competency:t.id===o.id?e.competency:null,detail:{...o,id:t.id,serial:t.serial,status:"reading"}};case"opened":return t.serial===o.serial?{...e,competency:Cb(e,t.detail),detail:{...o,status:"ready",detail:t.detail}}:e;case"missed":return t.serial===o.serial?{...e,detail:{...o,status:"failed"}}:e;case"rowread":return{...e,list:ao(n,t.detail.template.id,Mb(t.detail))};case"dropped":return{...e,list:ao(n,t.id,null),...t.id===o.id?{competency:null,detail:{...o,id:ee,serial:0,status:"ready",detail:null}}:{}};case"liststatus":return{...e,list:{...n,status:t.status}};case"listed":return{...e,list:t.list};case"flies":return{...e,flying:{...e.flying,[t.id]:{visible:t.visible,serial:t.serial}}};case"lays":return ql(e,Ob(e,t.id,t.laid));case"ordered":return ql(e,Hb(e,t.id,t.serial,t.order));default:return{...e,flying:Ab(e.flying,t.id,t.serial),...t.visible===null?{}:{list:ao(n,t.id,{visible:t.visible}),detail:{...o,detail:Vl(o.detail,t.id,t.visible)}}}}},Pr=({asked:e,page:t,detail:n})=>({list:t?xr(e,n?.template.id??ee,t):{asked:e,currentid:ee,rows:[],groups:[],total:0,hidden:0,hiddenmatching:0,cancreate:!1,status:"reading"},detail:{id:n?.template.id??ee,serial:0,status:"ready",detail:n},competency:null,serial:0,flying:{},ordering:{}}),io=({rows:e})=>(e.find(({visible:t})=>t)??e[0])?.id??ee,zl=({list:e,detail:t})=>{if(e.rows.some(({id:o})=>o===t.id))return"there";let{scope:n}=e.asked;return t.id!==ee&&We(e)>0&&(n.kind==="whole"||t.detail?.template.contextid===n.contextid)?"ask":"not"},Ib={place:0,remove:-1,put:1},Db=({list:e,flying:t,ordering:n})=>e.rows.map(o=>({...o,visible:t[o.id]?.visible??o.visible,busy:o.id in t,competencycount:(n[o.id]??[]).reduce((r,{does:s})=>r+Ib[s],o.competencycount)})),Rr=e=>{let t=Db(e);return e.list.asked.sort==="due"?t.length>0?[{group:null,rows:t}]:[]:e.list.groups.map(n=>({group:n,rows:t.filter(({contextid:o})=>o===n.contextid)})).filter(n=>n.rows.length>0)},pe=({detail:{id:e,detail:t},flying:n,ordering:o})=>{if(!t)return null;let r=o[t.template.id],s=r?{...t,competencies:Bl(t.competencies,r)}:t,a=n[s.template.id];return{detail:a?Vl(s,s.template.id,a.visible)??s:s,waiting:s.template.id!==e,busy:a!==void 0}},co=({asked:e,rows:t,total:n,hidden:o,status:r})=>t.length>0||n>0||r!=="ready"?null:e.has.length>0?"has":o>0&&!e.withhidden?"hidden":e.scope.kind==="whole"?"site":"place";import{Fragment as $b,jsx as Le,jsxs as $t}from"react/jsx-runtime";var Kb={site:"fa-clipboard-list",place:"fa-clipboard-list",has:"fa-filter",hidden:"fa-eye-slash",failed:"fa-triangle-exclamation"},Yl=({list:e,detail:t},n)=>co(e)==="site"||n&&t.detail===null,uo=e=>{let t=Fb(!1);return t.current=e==="failed"||t.current&&e==="reading",{lost:t.current,again:t.current&&e==="reading"}},Ub=({labels:e,kind:t,place:n,cancreate:o})=>{switch(t){case"failed":return{title:e.hubplans_failed,text:e.hubplans_failed_text};case"has":return{title:e.hubplans_none_has,text:""};case"hidden":return{title:e.hubplans_allhidden,text:""};default:return o?t==="place"?{title:D(e.hubplans_none_here,n),text:""}:{title:e.hubplans_empty_title,text:e.hubplans_empty_text}:{title:e.hubplans_empty_reader,text:""}}},Wb=e=>{let{labels:t,kind:n,cancreate:o,busy:r=!1,onNew:s,onImport:a,onShowHidden:l,onWhole:i,onAgain:c}=e;if(n==="failed")return c?$t("button",{type:"button",className:"btn btn-outline-secondary","aria-disabled":r?!0:void 0,onClick:()=>r?void 0:c(),children:[r?Le("span",{className:"spinner-border spinner-border-sm me-1","aria-hidden":"true"}):Le("i",{className:"fa fa-rotate me-1","aria-hidden":"true"}),t.hubv2_insights_retry]}):null;if(n==="site")return o?$t($b,{children:[s?$t("button",{type:"button",className:"btn btn-primary",onClick:u=>s(u.currentTarget),children:[Le("i",{className:"fa fa-plus me-1","aria-hidden":"true"}),t.hubplans_new]}):null,a?$t("button",{type:"button",className:"btn btn-outline-secondary",onClick:u=>a(u.currentTarget),children:[Le("i",{className:"fa fa-upload me-1","aria-hidden":"true"}),t.hubplans_import]}):null]}):null;let[d,m]=n==="hidden"?[t.central_plans_showdisabled,l]:[t.hubplans_allcontexts,i];return m?Le("button",{type:"button",className:"btn btn-outline-secondary",onClick:m,children:d}):null},Bb=e=>{let{labels:t,kind:n,corepage:o,titleRef:r}=e,{title:s,text:a}=Ub(e),l=n==="failed";return $t("div",{className:"local-dimensions-hubv2-oempty local-dimensions-plans-empty","data-region":"plans-empty","data-kind":n,children:[Le("span",{className:`local-dimensions-hubv2-oempty-icon${l?" local-dimensions-hubv2-oempty-icon--warning":""}`,"aria-hidden":"true",children:Le("i",{className:`fa ${Kb[n]}`})}),$t("div",{role:l?"alert":void 0,className:"local-dimensions-hubv2-emptysaid",children:[Le("p",{ref:r,tabIndex:-1,className:"local-dimensions-hubv2-oempty-title",children:s}),a?Le("p",{className:"local-dimensions-hubv2-oempty-text",children:a}):null]}),Le("div",{className:"local-dimensions-hubv2-emptyways",children:Le(Wb,{...e})}),l&&o?Le("a",{href:o,children:t.hubplans_corepage}):null]})},mo=Bb;import{useRef as ri}from"react";import{useId as Vb,useRef as jb}from"react";import{useRef as Jl}from"react";var Ql={way:16,speed:.5},Xl=({from:e,dy:t,dt:n})=>e==="peek"?t<=-24?"rises":"stays":t>=64||t>=Ql.way&&t>Ql.speed*n?"falls":"stays";var Gb=300,po=({from:e,by:t,follows:n,onEnd:o})=>{let r=Jl(null),s=Jl(null),a=l=>{let i=n();i&&(i.style.transform=l>0?`translateY(${l}px)`:"")};return{onPointerDown:l=>{if(r.current?.drags)return;s.current=null;let i=t===void 0||l.target.closest(t)!==null;r.current=l.pointerType==="mouse"||!l.isPrimary||!i?null:{id:l.pointerId,y:l.clientY,at:l.timeStamp,drags:!1}},onPointerMove:l=>{let i=r.current;if(!i||i.id!==l.pointerId)return;let c=l.clientY-i.y;!i.drags&&Math.abs(c)>=8&&(i.drags=!0,l.currentTarget.setPointerCapture?.(l.pointerId)),i.drags&&a(c)},onPointerUp:l=>{let i=r.current;!i||i.id!==l.pointerId||(r.current=null,i.drags&&(s.current=l.timeStamp,a(0),Xl({from:e,dy:l.clientY-i.y,dt:l.timeStamp-i.at})!=="stays"&&o()))},onPointerCancel:()=>{r.current=null,a(0)},onClickCapture:l=>{let i=s.current;s.current=null,i!==null&&l.timeStamp-i<Gb&&(l.preventDefault(),l.stopPropagation())}}};import{jsx as bo,jsxs as Qb}from"react/jsx-runtime";var zb=".local-dimensions-hubv2-sheet-band, .local-dimensions-hubv2-head, .local-dimensions-hubv2-head-top, .local-dimensions-hubv2-checker-head",Yb=({label:e,sheet:t,onClose:n,children:o})=>{let r=Vb(),s=jb(null),a=po({from:"sheet",by:zb,follows:()=>s.current?.parentElement??null,onEnd:n});return bo(Xe,{sheet:!0,labelledby:`${r}-title`,className:"local-dimensions-hubv2-sheet",initialFocus:t.first,returnTo:"item",onClose:n,onLostFocus:t.back,children:Qb("div",{ref:l=>{s.current=l,t.box.current=l},className:"local-dimensions-hubv2-sheet-inner","data-region":"panel-sheet",...a,children:[bo("h2",{id:`${r}-title`,"data-region":"title",className:"visually-hidden",children:e}),bo("div",{className:"local-dimensions-hubv2-sheet-band","aria-hidden":"true",children:bo("span",{className:"local-dimensions-hubv2-grip"})}),o]})})},Zl=Yb;var Sr=[{id:"edit",scope:"node",group:1,label:"hubplans_edit",icon:"fa-pen",shortcut:{key:"Enter",alt:!0}},{id:"addcompetencies",scope:"node",group:1,label:"hubplans_addcompetencies",icon:"fa-plus"},{id:"people",scope:"node",group:1,label:"hubplans_people",icon:"fa-users"},{id:"courses",scope:"node",group:1,label:"hubplans_courses",icon:"fa-graduation-cap"},{id:"hide",scope:"node",group:2,label:"hubplans_hide",icon:"fa-eye-slash"},{id:"show",scope:"node",group:2,label:"hubplans_show",icon:"fa-eye"},{id:"duplicate",scope:"node",group:2,label:"hubplans_duplicate",icon:"fa-copy"},{id:"export",scope:"node",group:2,label:"hubplans_exportone",icon:"fa-download"},{id:"delete",scope:"node",group:3,label:"hubplans_delete",icon:"fa-trash",shortcut:{key:"Delete"},danger:!0}],ho=[{id:"moveup",scope:"node",group:1,label:"hubv2_moveup",icon:"fa-arrow-up",shortcut:{key:"ArrowUp",alt:!0}},{id:"movedown",scope:"node",group:1,label:"hubv2_movedown",icon:"fa-arrow-down",shortcut:{key:"ArrowDown",alt:!0}},{id:"moveto",scope:"node",group:1,label:"hubplans_movetoposition",icon:"fa-arrow-down-1-9"},{id:"editcompetency",scope:"node",group:2,label:"hubplans_editcompetency",icon:"fa-pen",shortcut:{key:"Enter",alt:!0}},{id:"using",scope:"node",group:2,label:"hubplans_using",icon:"fa-filter"},{id:"remove",scope:"node",group:3,label:"hubplans_removenow",icon:"fa-xmark",shortcut:{key:"Delete"}}],Xb={label:"hubplans_remove",danger:!0},Jb=["edit","people","moveto","remove"],Je=(e,t)=>({kind:"template",visible:e.visible,canmanage:e.canmanage,canread:t?.template.id===e.id?t.template.canread:void 0}),Be=({template:e,competencies:t},n)=>{let o=t.findIndex(r=>r.id===n);return{kind:"competency",canmanage:e.canmanage,canedit:t[o]?.canedit??!1,at:o,count:t.length,putback:t[o]?.canputback??!0}},Zb=(e,{visible:t,canmanage:n,canread:o})=>e==="export"?o!==!1:n&&(e!=="hide"||t)&&(e!=="show"||!t),be=(e,t)=>ei(t).some(o=>o.id===e)?t.kind==="template"?Zb(e,t)?"enabled":"hidden":e==="using"?"enabled":(e==="editcompetency"?t.canedit:t.canmanage)?e==="moveup"&&t.at<=0||e==="movedown"&&t.at>=t.count-1||e==="moveto"&&t.count<2?"disabled":"enabled":"hidden":"hidden",ei=e=>e.kind==="template"?Sr:e.putback?ho:ho.map(t=>t.id==="remove"?{...t,...Xb}:t),ti=e=>ei(e).map(t=>({spec:t,state:be(t.id,e)})).filter(({state:t})=>t!=="hidden"),$e=(e,t)=>ti(t).map(({spec:n,state:o},r,s)=>({id:n.id,label:e[n.label],icon:n.icon,shortcut:n.shortcut,danger:n.danger,disabled:o==="disabled",separator:r>0&&s[r-1].spec.group!==n.group})),fo=e=>({actions:ti(e).filter(({spec:t})=>Jb.includes(t.id)),primary:null,replaces:!0}),ni=(e,{sort:t,withhidden:n,hidden:o,cancreate:r,total:s})=>[{id:"sortname",label:e.hubplans_sort_name,radio:"sort",checked:t==="name"},{id:"sortdue",label:e.hubplans_sort_due,radio:"sort",checked:t==="due"},...r||o>0||n?[{id:"showhidden",label:e.central_plans_showdisabled,checkbox:!0,checked:n,hint:String(o),separator:!0}]:[],...r?[{id:"import",label:e.hubplans_import,icon:"fa-upload",separator:!0}]:[],...s>0?[{id:"exportlist",label:e.hubplans_exportlist,icon:"fa-download",separator:!r}]:[]],eh=["moveup","movedown"],Nt={list:"edit",competencies:"editcompetency"},th=({key:e,altKey:t,ctrlKey:n,metaKey:o,shiftKey:r})=>[n||o?"mod":"",t?"alt":"",r&&e!=="?"?"shift":"",e==="Z"?"z":e].filter(s=>s!=="").join("+"),qt=(e,t,n)=>{let o={list:[n?"ArrowLeft":"ArrowRight","into"],competencies:[n?"ArrowRight":"ArrowLeft","out"]},[r,s]=o[t],l={Enter:"select"," ":"select","alt+Enter":Nt[t],Delete:t==="list"?"delete":"remove","shift+F10":"menu",ContextMenu:"menu","mod+z":"undo","?":"keys",[r]:s,...t==="competencies"?{Escape:"out","alt+ArrowUp":"moveup","alt+ArrowDown":"movedown"}:{}}[th(e)]??null;return l!==null&&e.repeat&&!eh.includes(l)?"held":l},oi=(e,t)=>!t&&(e===null||!Pt(e));import{Fragment as sh,jsx as Me,jsxs as vo}from"react/jsx-runtime";var nh=(e,{template:{duedate:t,duedatelong:n,past:o},counts:{active:r}})=>{let s=r>0?e.hubplans_late:e.hubplans_ended;return[Q(e,"hubplans_active",r),t===0?"":D(o?s:e.hubplans_until,n)].filter(a=>a!=="").join(" \xB7 ")},oh=({labels:e,state:t,detail:n,menuopen:o,openRef:r,onOpen:s,onMenu:a,onRemove:l,onRoom:i})=>{let c=ri(null);jn(c,i);let d=po({from:"peek",follows:()=>null,onEnd:s}),m=n.competencies.find(({id:f})=>f===t.competency),u=(m??n.template).shortname,p=m?Be(n,m.id):null,h=p&&be("remove",p)==="enabled"?$e(e,p).find(({id:f})=>f==="remove"):null;return vo("aside",{ref:c,"data-region":"peek","aria-label":u,className:"local-dimensions-hubv2-peek local-dimensions-plans-foot",...d,children:[Me("span",{className:"local-dimensions-hubv2-grip","aria-hidden":"true"}),vo("div",{className:"local-dimensions-hubv2-peek-words",children:[Me("p",{className:"local-dimensions-hubv2-peek-name",children:m?u:e.hubplans_about}),m?.idnumber===""?null:Me("p",{className:"local-dimensions-hubv2-peek-line",children:m?vo(sh,{children:[vo("span",{className:"visually-hidden",children:[e["core:idnumber"]," "]}),Me("bdi",{children:m.idnumber})]}):nh(e,n)})]}),Me("button",{ref:r,type:"button","data-action":"see-details","aria-haspopup":"dialog",className:"local-dimensions-hubv2-iconbtn local-dimensions-hubv2-peek-open","aria-label":D(e.hubv2_sheet_open,u),onClick:s,children:Me("i",{className:"fa fa-chevron-up","aria-hidden":"true"})}),m&&h?Me("button",{type:"button","data-action":"remove-competency",className:"local-dimensions-hubv2-iconbtn local-dimensions-plans-footmenu","aria-label":h.label,onKeyDown:tt,onClick:f=>{f.detail<2&&l(m.id)},children:Me("i",{className:`fa ${h.icon}`,"aria-hidden":"true"})}):null,m?Me("button",{type:"button","data-action":"competency-menu","aria-haspopup":"menu","aria-expanded":o,className:"local-dimensions-hubv2-iconbtn local-dimensions-plans-footmenu","aria-label":D(e.hubv2_actionsof,u),onClick:f=>a({kind:"competency",id:m.id,anchor:f.currentTarget}),children:Me("i",{className:"fa fa-ellipsis-vertical","aria-hidden":"true"})}):null]})},rh=e=>{let t=pe(e.state);return t&&!t.waiting?Me(oh,{...e,detail:t.detail}):null},si=({labels:e,state:t,nameRef:n,onClose:o,onReturn:r,children:s})=>{let a=ri(null),l=pe(t)?.detail,i=l?.competencies.find(({id:c})=>c===t.competency)??l?.template;return Me(Zl,{label:i?.shortname??e.hubplans_about,sheet:{first:n,back:r,box:a},onClose:o,children:s})},ai=rh;import{useCallback as hi,useEffect as fi,useId as vi,useLayoutEffect as gh,useMemo as Cr,useRef as wn,useState as yh}from"react";var ah='[data-region="link-capsule"], [data-region="sim-capsule"]',Ox=`[data-region="line-list"], [data-region="made-list"], ${ah}, [data-region="link-search"], [data-region="sim-list"]`;var Ne=(e,t)=>t===e||t===null||t===document.body||e?.isConnected===!1;var li=(e,t,n,o)=>{let{remaining:r,failed:s,of:a}=t,l=r===0;if(n){let d=l?D(e.hubv2_branch_opening,a):e["core:loading"];return{state:"busy",line:d,action:"",name:d}}if(s){let d=l?D(e.hubv2_branch_failed,a):e.hubv2_more_failed,m=e.hubv2_insights_retry;return{state:"failed",line:d,action:m,name:`${d} ${m}`}}let i=Q(e,"hubv2_outline_remaining",r),c=D(e.hubv2_loadmore,String(Math.min(r,o)));return{state:"more",line:i,action:c,name:`${c}, ${i}`}};import{useEffect as lh,useRef as ih,useState as ch}from"react";import{Fragment as Nr,jsx as Ce,jsxs as Ae}from"react/jsx-runtime";var Tr=(e,{asked:t,total:n,hiddenmatching:o})=>({listed:Q(e,"hubplans_count",n),hidden:o>0&&!t.withhidden?Q(e,"hubplans_counthidden",o):""}),uh=({labels:e,list:{asked:t},plans:n,optionsRef:o})=>{let r=ih(null);if(t.has.length===0)return null;let s=a=>{let l=[...r.current?.querySelectorAll(".local-dimensions-plans-chip")??[]];(l[a+1]??l[a-1]??o.current)?.focus(),n.unfilter(t.has[a].id)};return Ae("div",{ref:r,className:"local-dimensions-plans-chips","data-region":"plans-chips",children:[t.has.map(({id:a,name:l},i)=>Ae("button",{type:"button",className:"local-dimensions-plans-chip",title:l,"aria-label":D(e.central_plans_removefilter,l),onKeyDown:tt,onClick:()=>s(i),children:[Ce("span",{className:"local-dimensions-plans-chipname",children:l}),Ce("i",{className:"fa fa-xmark","aria-hidden":"true"})]},a)),t.scope.kind==="context"?Ae("button",{type:"button",className:"local-dimensions-hubv2-quiet",onClick:()=>{o.current?.focus(),n.goTo({kind:"whole"})},children:[Ce("i",{className:"fa fa-layer-group","aria-hidden":"true"}),e.hubplans_allcontexts]}):null]})},dh=e=>{let{labels:t,list:n,plans:o,known:r,slow:s,doing:a,open:l,onOpen:i,onNew:c,onImport:d,onExport:m,optionsRef:u,rtl:p,mac:h}=e,{asked:f,status:y,total:R,hidden:S,cancreate:w}=n,[x,L]=ch(null);lh(()=>{y!=="reading"&&L(null)},[y,f]);let O=x??f.withhidden,H=Tr(t,n),_=g=>{i(!1),g||u.current?.focus()},b=g=>{if(g==="showhidden"){L(!O),o.showHidden(!O);return}_(!1),g==="import"&&u.current?d(u.current):g==="exportlist"?m():(g==="sortname"||g==="sortdue")&&o.sortBy(g==="sortname"?"name":"due")};return Ae("div",{className:"local-dimensions-plans-head",children:[Ae("div",{className:"local-dimensions-plans-headline",children:[Ae("p",{className:"local-dimensions-plans-count",children:[a!==""?Ce("span",{children:a}):null,r&&a===""?Ae(Nr,{children:[Ce("span",{children:H.listed}),H.hidden?Ae(Nr,{children:[" ",Ce("span",{className:"local-dimensions-plans-counthidden",children:H.hidden})]}):null]}):null,s||a!==""?Ae(Nr,{children:[" ",Ce("span",{className:"spinner-border spinner-border-sm","aria-hidden":"true"})]}):null]}),Ae("div",{className:"local-dimensions-plans-headtools",children:[w?Ae("button",{type:"button",className:"local-dimensions-hubv2-barbtn local-dimensions-plans-new",onClick:g=>c(g.currentTarget),children:[Ce("i",{className:"fa fa-plus","aria-hidden":"true"}),t.hubplans_new]}):null,Ae("button",{ref:u,type:"button",className:`local-dimensions-hubv2-iconbtn local-dimensions-tip local-dimensions-tip-bottom
                            local-dimensions-plans-options`,"aria-label":t.hubplans_options,"data-dim-tip":t.hubplans_options,"aria-haspopup":"menu","aria-expanded":l,onClick:()=>l?_(!1):i(!0),children:[Ce("i",{className:"fa fa-sliders","aria-hidden":"true"}),Ce("i",{className:"fa fa-chevron-down local-dimensions-hubv2-iconbtn-chevron","aria-hidden":"true"})]})]})]}),Ce(uh,{labels:t,list:n,plans:o,optionsRef:u}),l&&u.current?Ce(ut,{label:t.hubplans_options,name:"plans-options",anchor:u.current,pane:null,rtl:p,mac:h,items:ni(t,{sort:f.sort,withhidden:O,hidden:S,cancreate:w,total:R}),groups:{sort:{label:t.hubplans_sort,heading:!0}},onClose:_,onRun:g=>b(g)}):null]})},ii=dh;import{memo as bh,useId as hh,useState as fh}from"react";import{jsx as dt,jsxs as Lr}from"react/jsx-runtime";var ci=e=>e.stopPropagation(),mh=e=>{e.preventDefault(),e.stopPropagation()},ph=e=>{(e.key==="Enter"||e.key===" ")&&e.stopPropagation()},_o=e=>{let{labels:t,name:n,tools:o,row:r,tipbelow:s,menuopen:a,rtl:l,onPress:i,opens:c=null,menu:d=!0}=e,m=`local-dimensions-hubv2-iconbtn local-dimensions-tip${s?" local-dimensions-tip-bottom":""}`,u=p=>{let{id:h,icon:f,label:y}=p.spec,R=p.state==="disabled",S=dt("i",{className:`fa ${f}`,"aria-hidden":"true"});return h===o.primary?Lr("button",{type:"button",tabIndex:-1,className:"btn btn-primary local-dimensions-hubv2-tool-primary",onClick:w=>i(h,w),children:[S,dt("span",{children:t[y]})]},`${h}-primary`):dt("button",{type:"button",className:m,tabIndex:-1,"aria-label":t[y],"aria-disabled":R?!0:void 0,"data-dim-tip":R&&h==="rule"?t.central_rule_nochildren:t[y],onClick:w=>i(h,w),children:S},h)};return Lr("div",{className:r?"local-dimensions-hubv2-tools local-dimensions-hubv2-tools-row":"local-dimensions-hubv2-tools",role:"toolbar","aria-label":D(t.hubv2_actionsof,n),dir:l?"rtl":void 0,onMouseDown:mh,onClick:ci,onDoubleClick:ci,onKeyDown:ph,children:[o.actions.map(u),o.actions.length>2?dt("span",{className:"local-dimensions-hubv2-tool-sep","aria-hidden":"true"}):null,c?Lr("button",{type:"button",className:`${m} local-dimensions-hubv2-tool-opens`,tabIndex:-1,"aria-label":c.label,"aria-expanded":c.expanded,"data-dim-tip":c.label,onClick:c.run,children:[c.count===null?null:dt("span",{"aria-hidden":"true",children:c.count}),dt("i",{className:`fa ${c.icon}`,"aria-hidden":"true"})]}):null,d?dt("button",{type:"button",className:m,tabIndex:-1,"aria-label":D(t.hubv2_actionsof,n),"data-dim-tip":t.hubv2_moreactions,"aria-haspopup":"menu","aria-expanded":a,onClick:p=>i("menu",p),children:dt("i",{className:"fa fa-ellipsis-vertical","aria-hidden":"true"})}):null]})};var ui=(e,{duedate:t,duedatetext:n,past:o,activeplans:r})=>t===0?"":o?D(r>0?e.hubplans_late:e.hubplans_ended,n):D(e.hubplans_until,n),di=(e,{template:{duedate:t,past:n},counts:{active:o}})=>t===0?e.hubplans_due_none:n?o>0?Q(e,"hubplans_due_soon",o):e.hubplans_due_past:o>0?Q(e,"hubplans_due_on",o):e.hubplans_due_on_none;import{jsx as Oe,jsxs as go}from"react/jsx-runtime";var mi=({past:e,activeplans:t})=>e&&t>0,vh=(e,t,n)=>[{key:"place",text:n},{key:"competencies",text:Q(e,"hubv2_competencies",t.competencycount)},{key:"active",text:t.activeplans>0?Q(e,"hubplans_active",t.activeplans):""},{key:"date",text:ui(e,t),late:mi(t)}].filter(({text:r})=>r!==""),Mr=({colour:e})=>Kn(e)?Oe("span",{className:"local-dimensions-plans-band local-dimensions-hubv2-band",style:{backgroundColor:e},"aria-hidden":"true"}):Oe("span",{className:"local-dimensions-plans-band","aria-hidden":"true"}),_h=e=>{let{labels:t,row:n,place:o,open:r,canread:s,active:a,at:l,of:i,touch:c,narrow:d,menuopen:m,rtl:u,actions:p}=e,{id:h,shortname:f,visible:y,canmanage:R,busy:S,bgcolor:w}=n,[x,L]=fh(!1),O=hh(),H=Ye(S?f:"")!=="",_={kind:"template",visible:y,canmanage:R,canread:s},b=(c||x||r||m)&&$e(t,_).length>0,g=fo(_),k=vh(t,n,o),N=[...y?[]:[t.hubplans_hidden],...k.map(({text:E})=>E)].join(", "),A=["local-dimensions-hubv2-orow local-dimensions-plans-row",...r?["local-dimensions-plans-row-open"]:[],...b?["local-dimensions-hubv2-orow-tooled"]:[]];return go("div",{role:"treeitem","data-key":h,className:A.join(" "),tabIndex:a?0:-1,"aria-level":1,"aria-posinset":l,"aria-setsize":i,"aria-selected":r,"aria-busy":S?!0:void 0,"aria-labelledby":`${O}-name`,"aria-describedby":`${O}-facts`,onClick:()=>p.select(h),onDoubleClick:()=>p.doubleClick(h),onContextMenu:E=>p.rightClick(h,E),onKeyDown:E=>p.keyDown(h,E),onMouseEnter:()=>L(!0),onMouseLeave:()=>L(!1),children:[Oe(Mr,{colour:w}),go("span",{className:"local-dimensions-plans-text",children:[Oe("span",{id:`${O}-name`,className:"local-dimensions-plans-name",title:f,children:f}),go("span",{className:"local-dimensions-plans-line",title:N,"aria-hidden":"true",children:[y?null:go("span",{className:"local-dimensions-hubv2-status",children:[Oe("i",{className:"fa fa-eye-slash"}),t.hubplans_hidden]}),mi(n)?Oe("i",{className:"fa fa-clock local-dimensions-plans-late"}):null,H?Oe("span",{className:"spinner-border spinner-border-sm"}):null,Oe("span",{className:"local-dimensions-plans-facts",children:[...k].reverse().map(({key:E,text:v,late:P})=>Oe("span",{className:P?"local-dimensions-plans-fact local-dimensions-plans-fact-late":"local-dimensions-plans-fact",children:Oe("bdi",{children:v})},E))})]})]}),b?Oe(_o,{labels:t,name:f,tools:c||d?{...g,actions:[]}:g,row:!0,tipbelow:l===1,menuopen:m,rtl:u,onPress:(E,v)=>p.press(h,E,v)}):null,Oe("span",{id:`${O}-facts`,className:"visually-hidden",children:N})]})},pi=bh(_h);import{jsx as le,jsxs as mt}from"react/jsx-runtime";var Ar="local-dimensions-plans-list",wh=7,kh=12,xh="--local-dimensions-hubv2-treefoot",Eh="--local-dimensions-hubv2-treecover",_i=e=>Rr(e).flatMap(({rows:t})=>t.map(({id:n})=>n)),bi=(e,{kind:t,name:n,path:o},r)=>t==="system"?e.managecompetencies_context_system:r&&o||n,Ph=(e,t)=>t.kind==="whole"?e.hubplans_wholesite:t.context.type==="system"?e.managecompetencies_context_system:t.context.name,Rh=()=>le("div",{className:"local-dimensions-plans-grey local-dimensions-sk","aria-hidden":"true","aria-busy":"true",children:Array.from({length:wh},(e,t)=>mt("div",{className:"local-dimensions-plans-greyrow",children:[le("span",{className:"local-dimensions-sk-block local-dimensions-plans-band"}),mt("span",{className:"local-dimensions-plans-text",children:[le("span",{className:"local-dimensions-sk-block local-dimensions-plans-greyname"}),le("span",{className:"local-dimensions-sk-block local-dimensions-plans-greyfacts"})]})]},t))}),Sh=e=>{let[t,n]=yh(!1);return gh(()=>{let o=e.current;if(!o||typeof ResizeObserver>"u")return;let r=new ResizeObserver(()=>n(o.offsetWidth>0&&o.offsetWidth<zn));return r.observe(o),()=>r.disconnect()},[e]),{touch:window.matchMedia?.("(hover: none), (pointer: coarse)").matches??!1,narrow:t}},Nh=({labels:e,list:t,onMore:n})=>{let o=We(t);if(o===0)return null;let r=li(e,{remaining:o,failed:t.status==="morefailed",of:""},t.status==="more",ot),s=r.state==="busy";return mt("div",{className:"local-dimensions-plans-more","data-region":"plans-more",children:[r.state==="failed"?le("p",{role:"alert",children:r.line}):null,mt("button",{type:"button",className:"local-dimensions-hubv2-quiet","aria-disabled":s?!0:void 0,onClick:n,children:[s?le("span",{className:"spinner-border spinner-border-sm","aria-hidden":"true"}):null,s?r.line:r.action]}),r.state==="more"?le("span",{children:r.line}):null]})},yn=e=>{let t=wn(e);return t.current=e,hi((...n)=>t.current(...n),[])},Th=({labels:e,state:t,plans:n,stop:o,menu:r,onMenu:s,onAct:a,onKey:l,rtl:i},c)=>{let{detail:d}=t.detail,m=(w,x)=>{let L=c.find(O=>O.id===x);L&&be(w,Je(L,d))==="enabled"&&(o.focus(x),a(w,L))},u=(w,x,L)=>{let O=c.find(H=>H.id===w);return!O||$e(e,Je(O,d)).length===0?!1:(o.focus(w),s({kind:"row",id:w,anchor:x,at:L}),!0)},p=(w,x)=>{let L=x.currentTarget.getBoundingClientRect();u(w,x.currentTarget,{x:x.clientX-L.left,y:x.clientY-L.top})&&x.preventDefault()},h=(w,x,L)=>{x!=="menu"?m(x,w):r?.kind==="row"&&r.id===w?(s(null),o.focus(w)):u(w,L.currentTarget)},f=(w,x)=>{let L=x.target===x.currentTarget?qt(x,"list",i):null;if(L===null){o.walk(x);return}x.preventDefault(),L==="select"?n.select(w):L==="menu"?u(w,x.currentTarget):L==="into"||L==="undo"||L==="keys"?l(L,w):L!=="held"&&L!=="out"&&m(L,w)},y=w=>m(Nt.list,w),R={select:yn(n.select),doubleClick:yn(y),rightClick:yn(p),press:yn(h),keyDown:yn(f)};return{actions:Cr(()=>R,Object.values(R)),act:m}},Lh=(e,t,n)=>{let o=wn(null);return fi(()=>{let r=o.current;r===null||e.status==="reading"||e.status==="more"||(o.current=null,r==="stop"?n.rescue():t[r]&&Ne(null,document.activeElement)&&n.focus(t[r].id))},[e,t,n]),hi(r=>{o.current=r},[])},Mh=({labels:e,state:t,stop:n,listRef:o,rtl:r,parts:s,count:a,fit:l,menuof:i,actions:c})=>{let{list:d,detail:{id:m,detail:u}}=t,p=vi(),{scope:h}=d.asked,f=h.kind==="whole"||d.groups.some(({contextid:x})=>x!==fe(h)),y=new Map(d.groups.map(x=>[x.contextid,x])),R=a+We(d),S=0,w=(x,L)=>{let O=L===null&&f?y.get(x.contextid):void 0;return S+=1,le(pi,{labels:e,row:x,place:O?bi(e,O,!1):"",open:x.id===m,canread:u?.template.id===x.id?u.template.canread:void 0,active:x.id===n.active,at:S,of:R,...l,menuopen:i===x.id,rtl:r,actions:c},x.id)};return le("div",{ref:o,role:"tree","aria-label":e.hubplans_list,onFocus:n.onFocus,onBlur:n.onBlur,children:s.map(({group:x,rows:L},O)=>x===null||!f?L.map(H=>w(H,x)):mt("div",{role:"group","aria-labelledby":`${p}-${O}`,children:[mt("div",{id:`${p}-${O}`,className:"local-dimensions-plans-place",children:[le("i",{className:`fa ${x.kind==="system"?"fa-globe":"fa-folder"}`,"aria-hidden":"true"}),le("bdi",{className:"local-dimensions-plans-placename",children:bi(e,x,!0)})," ",le("span",{className:"local-dimensions-plans-placecount",children:x.count})]}),L.map(H=>w(H,x))]},x.contextid))})},Ch=(e,t,n)=>{let o=wn(t.asked);if(o.current!==null&&!gn(t.asked,o.current)&&(o.current=null),n!==""||t.status!=="ready"||o.current!==null)return n;let{listed:r,hidden:s}=Tr(e,t);return[r,s].filter(a=>a!=="").join(", ")},Ah=e=>{let{labels:t,state:n,stop:o,listRef:r,menu:s,onMenu:a,row:l,act:i,rtl:c,mac:d}=e,m=s?.kind==="row"&&l===void 0;return fi(()=>{m&&a(null)},[m,a]),s?.kind==="row"&&l?le(ut,{label:D(t.hubv2_actionsof,l.shortname),name:"plans-row",anchor:s.anchor,at:s.at,items:$e(t,Je(l,n.detail.detail)),pane:r.current?.parentElement??null,rtl:c,mac:d,onClose:u=>{a(null),u||o.focus(l.id)},onRun:u=>{a(null),i(u,l.id)}}):null},Oh=e=>{let{labels:t,state:n,plans:o,stop:r,listRef:s,menu:a,onMenu:l,onNew:i,onImport:c,onExport:d,message:m,room:u=0,doing:p="",rtl:h,mac:f}=e,{list:y}=n,{scope:R,has:S}=y.asked,w=vi(),x=wn(null),L=wn(null),O=Sh(x),H=Cr(()=>Rr(n),[n]),_=Cr(()=>H.flatMap(I=>I.rows),[H]),{lost:b,again:g}=uo(y.status),k=b?"failed":co(y),N=y.status==="reading"&&_.length===0&&!b,A=Ye(y.status==="reading"?t.hubplans_loading:""),E=Ch(t,y,A),v=Lh(y,_,r),{actions:P,act:M}=Th(e,_),C=a?.kind==="row"?_.find(({id:I})=>I===a.id):void 0,F=I=>()=>{v("stop"),I()},T=`calc(0.5rem + ${u===0?0:u+kh}px)`;return mt("section",{ref:x,id:Ar,"data-region":"plans-list",className:"local-dimensions-hubv2-outline local-dimensions-plans-list","aria-labelledby":w,style:{[xh]:T,[Eh]:T},children:[le("h3",{id:w,className:"visually-hidden",children:t.hubplans_list}),le(ii,{labels:t,list:y,plans:o,known:!N&&!b,slow:A!==""&&!N&&!b,doing:p,open:a?.kind==="options",onOpen:I=>l(I?{kind:"options"}:null),onNew:i,onImport:c,onExport:d,optionsRef:L,rtl:h,mac:f}),le("div",{className:"visually-hidden","aria-live":"polite",children:E}),mt("div",{className:"local-dimensions-hubv2-tree local-dimensions-plans-scroll",children:[N?le(Rh,{}):null,k?le(mo,{labels:t,kind:k,place:Ph(t,R),cancreate:y.cancreate,busy:g,onNew:i,onImport:c,onAgain:F(o.again),onShowHidden:F(()=>o.showHidden(!0)),onWhole:R.kind==="context"&&S.length===0?F(()=>o.goTo({kind:"whole"})):void 0}):null,_.length>0&&!b?le(Mh,{labels:t,state:n,stop:r,listRef:s,rtl:h,parts:H,count:_.length,fit:O,menuof:C?.id,actions:P}):null,b?null:le(Nh,{labels:t,list:y,onMore:()=>{v(_.length),o.more()}})]}),le("div",{className:"local-dimensions-hubv2-treestand",children:le("div",{className:"local-dimensions-hubv2-messageslot",children:m})}),le(Ah,{...e,row:C,act:M})]})},gi=Oh;import{useEffect as Hf,useRef as If}from"react";import{useId as Gh,useRef as Vh}from"react";var Hh='[role="treeitem"], .react-flow__node, [data-region="hub-bar"]',wi=(e,t)=>Ba(e,"map")==="shortcuts"&&!Pt(t)&&t.closest(Hh)!==null,Or=["walk","item","pick","find","panes","link"],Ih=[{id:"step",group:"walk",words:"hubv2_keys_step",heard:"keyAction",chords:[{key:"ArrowUp"},{key:"ArrowDown"}]},{id:"open",group:"walk",words:"hubv2_keys_open",heard:"keyAction",turns:!0,chords:[{key:"ArrowRight"}]},{id:"close",group:"walk",words:"hubv2_keys_close",heard:"keyAction",turns:!0,chords:[{key:"ArrowLeft"}]},{id:"ends",group:"walk",words:"hubv2_keys_ends",heard:"keyAction",chords:[{key:"Home"},{key:"End"}]},{id:"blocks",group:"walk",words:"hubv2_keys_blocks",heard:"keyAction",chords:[{key:"PageDown"},{key:"PageUp"}]},{id:"letters",group:"walk",words:"hubv2_keys_typeahead",heard:"isTypeAheadKey",chords:[{gesture:"letters"}]},{id:"show",group:"walk",words:"hubv2_keys_show",heard:"keyAction",who:"manager",chords:[{key:"Enter"}]},{id:"showspace",group:"walk",words:"hubv2_keys_show",heard:"keyAction",who:"reader",chords:[{key:"Enter"},{key:" "}]},{id:"mark",group:"walk",words:"hubv2_keys_mark",heard:"keyAction",chords:[{key:"Enter"},{key:" "}]},{id:"menu",group:"item",words:"hubv2_keys_menu",heard:"shortcutAction",who:"manager",chords:[{key:"F10",shift:!0},{key:"ContextMenu"},{gesture:"rightclick"}]},{id:"move",group:"item",words:"hubv2_keys_move",of:"hubv2_cmd_moveto",heard:"pointer",who:"manager",chords:[{gesture:"drag"}]},{id:"pick",group:"pick",words:"hubv2_keys_pick",heard:"pickGesture",who:"manager",chords:[{key:" "},{gesture:"click",mod:!0}]},{id:"pickon",group:"pick",words:"hubv2_keys_pickon",heard:"pickGesture",who:"manager",chords:[{key:"ArrowUp",shift:!0},{key:"ArrowDown",shift:!0}]},{id:"pickto",group:"pick",words:"hubv2_keys_pickto",heard:"pointer",who:"manager",chords:[{gesture:"click",shift:!0}]},{id:"picklevel",group:"pick",words:"hubv2_keys_picklevel",heard:"pickGesture",who:"manager",chords:[{key:"A",mod:!0}]},{id:"pickarea",group:"pick",words:"hubv2_keys_pickarea",heard:"pointer",who:"manager",chords:[{gesture:"drag",shift:!0}]},{id:"palette",group:"find",words:"hubv2_commands",heard:"shortcutAction",chords:[qa]},{id:"zoom",group:"panes",words:"hubv2_keys_zoom",heard:"pointer",chords:[{gesture:"wheel",mod:!0}]},{id:"resize",group:"panes",words:"hubv2_keys_resize",heard:"keyWidth",chords:[{key:"ArrowLeft"},{key:"ArrowRight"}]},{id:"widest",group:"panes",words:"hubv2_keys_widest",heard:"keyWidth",chords:[{key:"Home"},{key:"End"}]},{id:"firstwidth",group:"panes",words:"hubv2_keys_firstwidth",heard:"Splitter",chords:[{gesture:"doubleclick"}]},{id:"hide",group:"panes",words:"hubv2_keys_hide",heard:"Splitter",chords:[{key:"Enter"}]},{id:"escape",group:"panes",words:"hubv2_keys_escape",heard:"escapeUse",chords:[{key:"Escape"}]},{id:"choose",group:"link",words:"hubv2_keys_choose",heard:"keyAction",who:"manager",chords:[{key:"Enter"},{key:" "}]},{id:"connect",group:"link",words:"hubv2_keys_connect",heard:"pointer",who:"manager",chords:[{gesture:"drag"}]}],Dh={edit:[{gesture:"doubleclick"}],quicksibling:[{key:"Insert"}]},Fh=["Insert","ContextMenu"],Kh={ArrowLeft:"ArrowRight",ArrowRight:"ArrowLeft"},Uh=e=>"key"in e?{...e,key:Kh[e.key]??e.key}:e,Wh=e=>({node:{id:2,parentid:1,canmanage:e,haschildren:!0},frameworkcanmanage:e,linking:null,first:!1,last:!1,layout:"both",empty:!1,expanding:!1,undoable:e,findings:null}),yi=e=>({id:e.id,group:e.scope==="node"||e.id==="undomove"?"item":"find",...e.outlineonly?{words:"hubv2_keys_intree",of:e.label}:{words:e.label},chords:[e.shortcut,...Dh[e.id]??[]],heard:"shortcutAction"}),Bh=(e,{mac:t,pointer:n})=>"gesture"in e?n||e.gesture==="letters":!t||!Fh.includes(e.key),ki=e=>{let t=Wh(e.canmanage),n=cr.filter(s=>s.shortcut&&Wa(s.id,t)!=="hidden"),o=Ih.filter(({who:s})=>s===void 0||s==="manager"===e.canmanage).map(s=>({id:s.id,group:s.group,words:s.words,of:s.of,heard:s.heard,chords:s.turns&&e.rtl?s.chords.map(Uh):s.chords})),r=[...n.filter(s=>s.scope==="node").map(yi),...o,...n.filter(s=>s.scope!=="node").map(yi)].map(s=>({...s,chords:s.chords.filter(a=>Bh(a,e))}));return Or.flatMap(s=>r.filter(a=>a.group===s&&a.chords.length>0))},$h={letters:"hubv2_keys_letters",click:"hubv2_keys_click",doubleclick:"hubv2_keys_doubleclick",rightclick:"hubv2_keys_rightclick",drag:"hubv2_keys_drag",wheel:"hubv2_keys_wheel"},qh=(e,t)=>"gesture"in e?{key:t[$h[e.gesture]],mod:e.mod,shift:e.shift}:e.key===" "?{...e,key:t.hubv2_keys_space}:e,xi=(e,t,n)=>{let o=qh(e,n);return{caps:mn(o,t),said:Ht(o,t)}};import{jsx as ve,jsxs as Gt}from"react/jsx-runtime";var jh=({labels:e,row:t,mac:n})=>Gt("tr",{role:"row",children:[ve("th",{scope:"row",role:"rowheader",children:t.of?D(e[t.words],e[t.of]):e[t.words]}),ve("td",{role:"cell",children:ve("span",{className:"local-dimensions-hubv2-keyways",children:t.chords.map((o,r)=>{let{caps:s,said:a}=xi(o,n,e);return Gt("span",{className:"local-dimensions-hubv2-keyway",children:[r>0?ve("span",{children:e.hubv2_keys_or}):null,ve(ro,{caps:s}),ve("span",{className:"visually-hidden",children:a})]},a)})})})]}),zh=e=>{let t=ki(e);return Or.filter(n=>t.some(o=>o.group===n)).map(n=>({id:n,words:`hubv2_keys_group_${n}`,rows:t.filter(o=>o.group===n)}))},Yh=e=>{let{labels:t,viewer:n,groups:o=zh(n),where:r="hubv2_keys_where",onClose:s,onLostFocus:a}=e,l=Vh(null),i=Gh();return Gt(Xe,{labelledby:`${i}-title`,className:"local-dimensions-hubv2-dialog local-dimensions-hubv2-keyswin",initialFocus:l,returnTo:"opener",onClose:s,onLostFocus:a,children:[Gt("div",{className:"local-dimensions-hubv2-dialog-head",children:[ve("h2",{id:`${i}-title`,ref:l,tabIndex:-1,className:"local-dimensions-hubv2-dialog-title","data-region":"title",children:t.hubv2_keys}),ve("button",{type:"button",className:"local-dimensions-hubv2-iconbtn","aria-label":t["core:closebuttontitle"],onClick:s,children:ve("i",{className:"fa fa-xmark","aria-hidden":"true"})})]}),Gt("div",{className:"local-dimensions-hubv2-keysbody",role:"group","aria-labelledby":`${i}-title`,tabIndex:0,children:[ve("div",{className:"local-dimensions-hubv2-keyscolumns",children:o.map(c=>Gt("section",{className:"local-dimensions-hubv2-keysgroup",children:[ve("h3",{id:`${i}-${c.id}`,className:"local-dimensions-hubv2-keyshead",children:t[c.words]}),ve("table",{className:"table-reboot",role:"table","aria-labelledby":`${i}-${c.id}`,children:ve("tbody",{role:"rowgroup",children:c.rows.map(d=>ve(jh,{labels:t,row:d,mac:n.mac},d.id))})})]},c.id))}),ve("p",{className:"local-dimensions-hubv2-keysnote",children:t[r]}),n.mac?ve("p",{className:"local-dimensions-hubv2-keysnote",children:t.hubv2_keys_fn}):null]})]})},Ei=Yh;var Hr=["courses","activities","templates"];var kn=5,Ir=(e,t,n)=>e==="courses"?t.courses.map(({id:o,name:r,shortname:s,url:a})=>({id:o,name:r,code:s,course:"",url:Un(a,n),visible:!0})):e==="activities"?t.activities.map(({cmid:o,name:r,coursename:s,courseshortname:a,url:l})=>({id:o,name:r,code:a,course:s,url:Un(l,n),visible:!0})):t.templates.map(({id:o,name:r,visible:s})=>({id:o,name:r,code:"",course:"",url:"",visible:s})),qe=({coursesread:e,coursestotal:t})=>(e??0)<(t??0),Ge=e=>Hr.filter(t=>e[t]!=="none"),Pi=e=>({competencyid:null,ask:0,access:e,cells:{}}),Ri=(e,t,n)=>{if(e.access[t]===n)return e;let o={...e.cells};return n==="none"&&delete o[t],{...e,access:{...e.access,[t]:n},cells:o}},Qh=(e,t,n,o)=>{let r=n?.summary[t];if(!n||!r){let l=e.cells[t]?.list??null;return{...e,cells:{...e.cells,[t]:{status:"failed",list:l}}}}let s=Ri(e,t,r.access);if(r.access==="none")return s;let a={total:r.total,partial:qe(r),rows:Ir(t,n,o)};return{...s,cells:{...s.cells,[t]:{status:"ready",list:a}}}},Si=(e,t)=>{switch(t.type){case"select":{let n=t.competencyid===e.competencyid,o={};return Ge(e.access).forEach(r=>{o[r]={status:"loading",list:n?e.cells[r]?.list??null:null}}),{...e,ask:t.ask,competencyid:t.competencyid,cells:o}}case"retry":{let n={...e.cells};return Dr(e).forEach(o=>{n[o]={status:"loading",list:n[o]?.list??null}}),{...e,cells:n}}case"answer":return t.ask===e.ask?Qh(e,t.kind,t.answer,t.origin):e;case"access":return Ri(e,t.kind,t.access);case"clear":return{...e,ask:t.ask,competencyid:null,cells:{}};default:return e}};var Dr=e=>Hr.filter(t=>e.cells[t]?.status==="failed"),Ni=(e,t)=>Ge(e.access).filter(n=>e.cells[n]!==void 0&&(e.cells[n].status!=="failed"||e.cells[n].list)).map(n=>{let o=e.cells[n]?.list??null,r=o?.total??(n==="courses"?t:null),s=o?.partial??!1;if(r===null)return{kind:n,form:"loading",total:0,partial:!1,rows:null};let a=r===0?"zero":"list";return{kind:n,form:s||r>kn?"window":a,total:r,partial:s,rows:o?.rows??null}}),Ti=(e,t)=>e.find(n=>n.kind===t&&n.form==="list"),Xh=[["courses","hubv2_usage_noaccess_courses"],["templates","hubv2_usage_noaccess_templates"]],yo=e=>Ge(e).length===0?["hubv2_usage_noaccess"]:Xh.filter(([t])=>e[t]==="none").map(([,t])=>t),wo=e=>Ge(e).some(t=>e[t]==="some");import{useCallback as cf,useEffect as Tt,useId as uf,useLayoutEffect as Bi,useReducer as df,useRef as pt,useState as mf}from"react";var Li=e=>e?.closest(`.${er} > [role="dialog"]`)??e;import{jsx as Zh,jsxs as Mi}from"react/jsx-runtime";var Ci='[role="tab"][aria-selected="true"]',Jh=({id:e,label:t,tabs:n,chosen:o,rtl:r,panelOf:s,onChoose:a})=>Zh("div",{className:"local-dimensions-hubv2-usetabs",role:"tablist","aria-label":t,onKeyDown:i=>{let c=n.findIndex(({key:h})=>h===o),d=n.length,u={Home:0,End:d-1,[r?"ArrowLeft":"ArrowRight"]:(c+1)%d,[r?"ArrowRight":"ArrowLeft"]:(c+d-1)%d}[i.key];if(u===void 0)return;i.preventDefault(),a(n[u].key);let p=i.currentTarget.querySelectorAll('[role="tab"]')[u];p.focus(),p.scrollIntoView?.({block:"nearest",inline:"nearest"})},children:n.map(({key:i,label:c,count:d})=>Mi("button",{type:"button",role:"tab",id:`${e}-${i}`,"aria-selected":i===o,"aria-controls":s(i),tabIndex:i===o?0:-1,className:"local-dimensions-hubv2-usetab",onClick:()=>a(i),children:[c,d===void 0?null:Mi("span",{className:"local-dimensions-hubv2-usetab-count",children:[" ",d]})]},i))}),Ai=Jh;import{Fragment as Oi,jsx as ce,jsxs as rt}from"react/jsx-runtime";var Fr={courses:["central_usage_col_course","central_usage_col_shortname"],activities:["central_usage_col_activity","central_usage_col_course"],templates:["hubv2_usage_col_template","central_usage_col_status"]},Hi=({labels:e,row:t})=>t.url===""?ce("bdi",{children:t.name}):rt("a",{href:t.url,target:"_blank",rel:"noopener noreferrer",children:[ce("bdi",{children:t.name}),ce("i",{className:"fa fa-arrow-up-right-from-square local-dimensions-hubv2-newtab","aria-hidden":"true"}),rt("span",{className:"visually-hidden",children:[" ",e["core:opensinnewwindow"]]})]}),Ii=({labels:e,kind:t,row:n,whole:o})=>t==="templates"?ce("span",{className:n.visible?"local-dimensions-hubv2-status local-dimensions-hubv2-status--success":"local-dimensions-hubv2-status",children:e[n.visible?"tool_lp:visible":"tool_lp:hidden"]}):rt(Oi,{children:[o&&t==="activities"?rt(Oi,{children:[ce("bdi",{children:n.course})," "]}):null,ce("bdi",{className:"local-dimensions-hubv2-useshort",children:n.code})]}),ko=({labels:e,kind:t,rows:n,label:o,sort:r})=>{let[s,a]=Fr[t];return rt("table",{role:"table","aria-label":o,"aria-busy":r?.busy?!0:void 0,className:"table-reboot local-dimensions-hubv2-usetable",children:[ce("thead",{role:"rowgroup",children:rt("tr",{role:"row",children:[ce("th",{role:"columnheader",scope:"col","aria-sort":r?.order,children:r?r.head:e[s]}),ce("th",{role:"columnheader",scope:"col",children:e[a]})]})}),ce("tbody",{role:"rowgroup",children:n.map(l=>rt("tr",{role:"row","data-id":l.id,children:[ce("td",{role:"cell",children:ce(Hi,{labels:e,row:l})}),ce("td",{role:"cell",children:ce(Ii,{labels:e,kind:t,row:l,whole:!0})})]},l.id))})]})},Di=({labels:e,kind:t,rows:n})=>ce("ul",{className:"local-dimensions-hubv2-uselines list-unstyled mb-0",children:n.map(o=>rt("li",{"data-id":o.id,children:[ce("span",{className:"local-dimensions-hubv2-usename",children:ce(Hi,{labels:e,row:o})}),ce("span",{className:"local-dimensions-hubv2-usedetail",children:ce(Ii,{labels:e,kind:t,row:o,whole:!1})})]},o.id))}),xo=({labels:e,lines:t})=>rt("div",{"aria-busy":"true",children:[ce("div",{className:"local-dimensions-sk local-dimensions-hubv2-usesk","aria-hidden":"true",children:Array.from({length:t},(n,o)=>ce("span",{className:"local-dimensions-sk-block local-dimensions-hubv2-sk-line"},o))}),ce("span",{className:"visually-hidden",children:e.hubv2_usage_loading})]});var Wr=100,ef={coursefrom:0,limitfrom:0},tf={from:0,shown:0,total:0,matching:0},Kr={rows:[],mixed:!1,group:tf,before:{total:0,matching:0},coursesread:0,coursestotal:0,stale:!1},Ur=e=>({...e,status:"loading",ask:e.ask+1,request:{...ef,kind:e.kind,query:e.query,descending:e.descending},said:null}),Eo=e=>Ur({...e,...Kr,access:null}),Fi=e=>Eo({kind:e,typed:"",query:"",descending:!1,ask:0}),Po=e=>e.kind==="activities"&&e.request.query===""&&e.status==="ready"&&!qe(e)&&e.rows.length>=e.before.total+e.group.total,nf=e=>e.group.shown<e.group.matching?{coursefrom:e.group.from,limitfrom:e.group.shown}:qe(e)?{coursefrom:e.coursesread,limitfrom:0}:null,Ki=e=>{let t=e.group.matching-e.group.shown;if(t>0)return{step:"rows",count:Math.min(Wr,t)};if(!qe(e))return null;let n=e.coursesread-e.group.from,o=e.coursestotal-e.coursesread;return{step:"courses",count:n>0?Math.min(n,o):o}},of=(e,t)=>e.name.localeCompare(t.name,document.documentElement.lang||void 0)||e.id-t.id,xn=e=>{let t=or(e.query.trim());return!Po(e)||t===""?e.rows:e.rows.filter(n=>[n.name,n.course,n.code].some(o=>or(o).includes(t)))},Ro=e=>({total:e.before.total+e.group.total,matching:Po(e)?xn(e).length:e.before.matching+e.group.matching}),Ui=({mixed:e,stale:t,descending:n})=>e?"other":t===n?"ascending":"descending",rf=(e,t,n)=>{let{coursefrom:o,limitfrom:r,query:s}=e.request,a=t.summary[e.kind];if(!a)return{...e,status:"failed",said:"failed"};if(a.access==="none")return{...e,...Kr,status:"loading",access:"none",said:null};let l=e.stale?{...e,...Kr}:e,{total:i,matching:c,coursesread:d=0,coursestotal:m=0}=a,u=l.rows.length===0&&l.coursesread===0,p=r>0;if(p&&(i!==l.group.total||c!==l.group.matching)||!u&&m!==l.coursestotal)return Eo(l);let f=Ir(l.kind,t,n),y=new Set(l.rows.map(x=>x.id)),R=f.filter(x=>!y.has(x.id)),S=f.length===0?c:r+f.length,w=s===""?null:"found";return u||(w=p?"page":"courses"),{...l,rows:[...l.rows,...R],mixed:l.mixed||!p&&l.rows.length>0&&R.length>0,group:{from:o,shown:S,total:i,matching:c},before:p?l.before:{total:l.before.total+l.group.total,matching:l.before.matching+l.group.matching},coursesread:d,coursestotal:m,access:a.access,status:"ready",said:w}},sf=e=>{let t=e.typed.trim();return t===e.query?e:Po(e)?{...e,query:t,said:t===""?null:"found"}:Eo({...e,query:t})},af=e=>{if(e.stale)return e.status==="failed"?Ur(e):e;if(!Po(e))return Ur({...e,stale:!0,descending:!e.descending});let t=e.mixed?e.descending:!e.descending,n=[...e.rows].sort(of);return{...e,descending:t,mixed:!1,rows:t?n.reverse():n}},lf=e=>{let t=nf(e);return t&&e.status==="ready"?{...e,status:"more",ask:e.ask+1,request:{...t,kind:e.kind,query:e.query,descending:e.descending}}:e},Wi=(e,t)=>{switch(t.type){case"tab":return t.kind===e.kind?e:Eo({...e,kind:t.kind,typed:"",query:"",descending:!1});case"type":return{...e,typed:t.text};case"find":return sf(e);case"sort":return af(e);case"more":return lf(e);case"again":return e.status==="failed"?{...e,status:e.rows.length>0&&!e.stale?"more":"loading",ask:e.ask+1,said:null}:e;case"answer":return t.ask!==e.ask?e:t.answer?rf(e,t.answer,t.origin):{...e,status:"failed",said:"failed"};default:return e}};import{Fragment as $i,jsx as oe,jsxs as Ee}from"react/jsx-runtime";var pf=300,bf=50,hf={courses:"central_links_nocourses",activities:"central_usage_noactivities",templates:"central_usage_noplans"},qr=({labels:e,total:t,partial:n})=>Ee($i,{children:[t,n?Ee($i,{children:[oe("span",{"aria-hidden":"true",children:"+"}),Ee("span",{className:"visually-hidden",children:[" ",e.hubv2_usage_ormore]})]}):null]}),Br=(e,t)=>{let{matching:n}=Ro(t);if(!qe(t))return Q(e,"hubv2_searchresults",n);let o={read:String(t.coursesread),total:String(t.coursestotal)};return n===0?ue(e.hubv2_usage_nothingyet,o):ue(e.hubv2_usage_foundsofar,{...o,count:String(n)})},ff=(e,t)=>{let{matching:n}=Ro(t),o=qe(t),r={read:String(t.coursesread),total:String(t.coursestotal)};switch(t.said){case"found":return Br(e,t);case"page":return ue(e.hubv2_usage_shown,{shown:String(xn(t).length),total:o?`${n} ${e.hubv2_usage_ormore}`:String(n)});case"courses":return t.query===""?ue(e.hubv2_usage_read,r):o?Br(e,t):`${ue(e.hubv2_usage_read,r)} ${Br(e,t)}`;case"failed":return e.hubv2_usage_failed;default:return""}},vf=(e,t)=>{let{total:n,matching:o}=Ro(t),r=ue(e.hubv2_usage_shown,{shown:String(xn(t).length),total:`${t.query===""?n:o}${qe(t)?"+":""}`});return t.kind==="templates"?`${r}.`:`${r}. ${e.hubv2_usage_newtab}`},_f=({labels:e,state:t,onward:n,onClear:o})=>{let r=t.query!=="",s=r?D(e.hubv2_usage_nomatch,t.query):e[hf[t.kind]];return qe(t)&&(s=ue(e.hubv2_usage_nothingyet,{read:String(t.coursesread),total:String(t.coursestotal)})),Ee("div",{className:"local-dimensions-hubv2-oempty",children:[oe("span",{className:"local-dimensions-hubv2-oempty-icon",children:oe("i",{className:`fa ${r?"fa-magnifying-glass":"fa-link-slash"}`,"aria-hidden":"true"})}),oe("p",{className:"local-dimensions-hubv2-oempty-title",children:s}),Ee("div",{className:"d-flex flex-wrap justify-content-center gap-2",children:[n,r?oe("button",{type:"button",className:"btn btn-sm btn-outline-secondary",onClick:o,children:e.hubv2_usage_clear}):null]})]})},$r="data-control",gf=e=>{let[t,n]=mf({}),o=pt({}),{courses:r,activities:s,templates:a}=e;Tt(()=>{let i={courses:r,activities:s,templates:a};Object.keys(i).forEach(c=>{let[d,m]=[o.current[c],i[c]];m&&(o.current[c]=m,d&&(d.total!==m.total||d.partial!==m.partial)&&n(u=>({...u,[c]:void 0})))})},[r,s,a]);let l=cf((i,c)=>n(d=>({...d,[i]:c})),[]);return[{courses:t.courses??r,activities:t.activities??s,templates:t.templates??a},l]},yf=e=>{let{labels:t,rtl:n,competency:o,kinds:r,withheld:s,scoped:a,onCount:l,onAccess:i,onClose:c,onLostFocus:d}=e,m=uf(),[u,p]=df(Wi,e.kind,Fi),[h,f]=gf(e.counts),y=pt(null),R=pt(null),S=pt(null),w=pt(null),x=pt(null),L=pt(0),O=pt({onCount:l,onAccess:i,onClose:c});O.current={onCount:l,onAccess:i,onClose:c};let H=xn(u),_=qe(u),b=Ki(u),g=b?.step,k=u.status==="loading"||u.status==="more",{ask:N,request:A}=u;Tt(()=>{X("usagewindow",Wn([{competencyid:o.id,...A,limitnum:Wr}]).then(([B])=>(p({type:"answer",ask:N,answer:B,origin:window.location.origin}),null))).catch(()=>null)},[N,A,o.id]);let{kind:E,status:v,group:P,before:M}=u,C=M.total+P.total,F=P.from===0,T=A.query==="";Tt(()=>{v!=="ready"||!T||(f(E,{total:C,partial:_}),F&&O.current.onCount(E,{total:C,partial:_}))},[v,T,E,C,_,F,f]);let{access:I}=u;Tt(()=>{I!==null&&O.current.onAccess(E,I)},[I,E]);let[j]=r,Z=r.includes(E);Tt(()=>{Z||(j?p({type:"tab",kind:j}):O.current.onClose())},[Z,j]);let{typed:Y}=u;Tt(()=>{let B=()=>{};return X("usagewindow",new Promise(J=>{let De=window.setTimeout(()=>{p({type:"find"}),window.setTimeout(J,bf)},Y===""?0:pf);B=()=>{window.clearTimeout(De),J()}})).catch(()=>null),()=>B()},[Y]),Tt(()=>{let B=w.current;if(!B||v!=="ready"||g!=="rows"||typeof IntersectionObserver>"u")return;let J=new IntersectionObserver(De=>{De.some(gt=>gt.isIntersecting)&&p({type:"more"})},{root:null});return J.observe(B),()=>J.disconnect()},[v,g,H.length]);let ne=B=>{let J=S.current;if(B.getAttribute("role")==="tab")return J?.closest('[role="dialog"]')?.querySelector(Ci);let De=B.getAttribute($r);return De===null?null:J?.querySelector(`[${$r}="${De}"]`)},ye=(B,J)=>ne(B)??S.current?.querySelectorAll("tbody tr")[J]?.querySelector("a[href]")??S.current?.querySelector(`[${$r}="again"]`)??S.current,ze=Ln(B=>{if(B.isConnected)return S.current;let J=Math.min(L.current,H.length);return k?(x.current={gone:B,row:J},ne(B)??S.current):ye(B,J)});Bi(()=>{let B=x.current;B&&v==="loading"&&(B.row=0),B&&!k&&(x.current=null,document.activeElement===S.current&&ye(B.gone,B.row)?.focus()),L.current=H.length}),Bi(()=>{let B=Li(S.current);v==="loading"&&B&&(B.scrollTop=0)},[v,N]);let _t=()=>{p({type:"type",text:""}),R.current?.focus()},K=Ui(u),G=t[Fr[u.kind][0]],q=()=>b?oe("button",{type:"button",className:"btn btn-sm btn-outline-secondary","data-control":b.step,"aria-disabled":k?!0:void 0,onClick:()=>p({type:"more"}),children:b.step==="rows"?D(t.hubv2_loadmore,String(b.count)):Q(t,"hubv2_usage_readnext",b.count)},b.step):null,z={read:String(u.coursesread),total:String(u.coursestotal)};return Ee(Xe,{labelledby:`${m}-title`,className:"local-dimensions-hubv2-dialog local-dimensions-hubv2-usagewin",initialFocus:y,returnTo:"opener",onClose:c,onEscape:()=>{let B=u.typed!=="";return B&&p({type:"type",text:""}),B},onLostFocus:d,held:ze,children:[Ee("div",{className:"local-dimensions-hubv2-dialog-head",children:[oe("h2",{id:`${m}-title`,ref:y,tabIndex:-1,className:"local-dimensions-hubv2-dialog-title","data-region":"title",children:D(t.hubv2_usage_title,o.shortname)}),oe("button",{type:"button",className:"local-dimensions-hubv2-iconbtn","aria-label":t["core:closebuttontitle"],onClick:c,children:oe("i",{className:"fa fa-xmark","aria-hidden":"true"})})]}),oe(Ai,{id:m,label:t.hubv2_usage,chosen:u.kind,rtl:n,panelOf:()=>`${m}-list`,onChoose:B=>p({type:"tab",kind:B}),tabs:r.map(B=>{let J=h[B];return{key:B,label:t[`hubv2_usage_${B}${J?.total===1&&!J.partial?"_one":""}`],count:J?oe(qr,{labels:t,total:J.total,partial:J.partial}):void 0}})}),Ee("div",{className:"local-dimensions-hubv2-usebar",children:[s.map(B=>oe("p",{className:"text-muted small mb-0",children:t[B]},B)),oe("label",{className:"visually-hidden",htmlFor:`${m}-search`,children:t[`hubv2_usage_search_${u.kind}`]}),Ee("span",{className:"local-dimensions-hubv2-usefield",children:[oe("i",{className:"fa fa-magnifying-glass","aria-hidden":"true"}),oe("input",{ref:R,id:`${m}-search`,type:"search",className:"form-control",autoComplete:"off",maxLength:100,placeholder:t[`hubv2_usage_find_${u.kind}`],value:u.typed,onChange:B=>p({type:"type",text:B.target.value})})]})]}),Ee("div",{ref:S,id:`${m}-list`,className:"local-dimensions-hubv2-uselist",role:"tabpanel",tabIndex:0,"aria-labelledby":`${m}-${u.kind}`,"aria-busy":k?!0:void 0,children:[H.length>0?oe(ko,{labels:t,kind:u.kind,rows:H,label:t[`hubv2_usage_${u.kind}`],sort:{order:K,busy:u.stale&&k,head:Ee("button",{type:"button",className:"local-dimensions-hubv2-usesort","data-control":"sort",onClick:()=>p({type:"sort"}),children:[G,K==="other"?null:oe("i",{className:`fa ${K==="descending"?"fa-chevron-down":"fa-chevron-up"}`,"aria-hidden":"true"})]})}}):null,k&&H.length===0?oe(xo,{labels:t,lines:6}):null,u.status==="ready"&&H.length===0?oe(_f,{labels:t,state:u,onward:q(),onClear:_t}):null,u.status==="failed"?Ee("div",{className:"local-dimensions-hubv2-usefailed",children:[oe("p",{className:"mb-2",children:t.hubv2_usage_failed}),oe("button",{type:"button",className:"btn btn-sm btn-outline-secondary","data-control":"again",onClick:()=>p({type:"again"}),children:t.hubv2_insights_retry})]}):null,H.length>0&&b&&u.status!=="failed"?Ee("div",{ref:w,className:"local-dimensions-hubv2-useend",children:[b.step==="courses"?oe("span",{children:ue(t.hubv2_usage_read,z)}):null,q()]}):null]}),Ee("div",{className:"local-dimensions-hubv2-usefoot",children:[H.length>0?oe("p",{className:"mb-0",children:vf(t,u)}):null,a?oe("p",{className:"mb-0",children:t.hubv2_usage_scoped}):null,oe("span",{className:"visually-hidden",role:"status",children:ff(t,u)})]})]})},qi=yf;var Gi="hubplans_keys_where",wf=["ContextMenu"],kf={walk:[{id:"step",words:"hubv2_keys_step",heard:"walk",chords:[{key:"ArrowUp"},{key:"ArrowDown"}]},{id:"ends",words:"hubv2_keys_ends",heard:"walk",chords:[{key:"Home"},{key:"End"}]},{id:"letters",words:"hubplans_keys_letters",heard:"walk",chords:[{gesture:"letters"}]},{id:"show",words:"hubplans_keys_show",heard:"keyCommand",chords:[{key:"Enter"},{key:" "}]},{id:"into",words:"hubplans_keys_into",heard:"keyCommand",turns:!0,chords:[{key:"ArrowRight"}]},{id:"out",words:"hubplans_keys_out",heard:"keyCommand",turns:!0,chords:[{key:"ArrowLeft"},{key:"Escape"}]}],item:[{id:"drag",words:"hubplans_keys_drag",heard:"pointer",manager:!0,chords:[{gesture:"drag"}]},{id:"menu",words:"hubv2_keys_menu",heard:"keyCommand",chords:[{key:"F10",shift:!0},{key:"ContextMenu"},{gesture:"rightclick"}]},{id:"undo",words:"hubplans_keys_undo",heard:"keyCommand",manager:!0,chords:[{key:"Z",mod:!0}]}],panes:[{id:"resize",words:"hubv2_keys_resize",heard:"keyWidth",chords:[{key:"ArrowLeft"},{key:"ArrowRight"}]},{id:"widest",words:"hubv2_keys_widest",heard:"keyWidth",chords:[{key:"Home"},{key:"End"}]},{id:"firstwidth",words:"hubv2_keys_firstwidth",heard:"Splitter",chords:[{gesture:"doubleclick"}]},{id:"hide",words:"hubv2_keys_hide",heard:"Splitter",chords:[{key:"Enter"}]},{id:"keys",words:"hubv2_keys",heard:"keyCommand",chords:[{key:"?"}]}]},xf={ArrowLeft:"ArrowRight",ArrowRight:"ArrowLeft"},Ef=({canmanage:e,canedit:t})=>{let n=[{kind:"template",visible:!0,canmanage:e},{kind:"competency",canmanage:e,canedit:t,at:1,count:3,putback:!0}];return[Sr,ho].flatMap((o,r)=>o.flatMap(s=>s.shortcut&&be(s.id,n[r])==="enabled"?[{id:s.id,words:s.label,heard:"keyCommand",chords:[s.shortcut,...Object.values(Nt).includes(s.id)?[{gesture:"doubleclick"}]:[]]}]:[]))},Vi=e=>{let{canmanage:t,mac:n,rtl:o,pointer:r}=e,s=(l,i=!1)=>({id:l.id,words:l.words,heard:l.heard,chords:l.chords.filter(c=>"gesture"in c?r||c.gesture==="letters":!n||!wf.includes(c.key)).map(c=>i&&o&&"key"in c?{...c,key:xf[c.key]??c.key}:c)});return Object.entries(kf).map(([l,i])=>({id:l,rows:i.filter(({manager:c})=>!c||t).map(c=>s(c,c.turns))})).map(({id:l,rows:i})=>({id:l,words:l==="panes"?"hubplans_keys_panes":`hubv2_keys_group_${l}`,rows:[...l==="item"?Ef(e).map(c=>s(c)):[],...i].filter(({chords:c})=>c.length>0)}))};import{useId as Tf,useState as zi}from"react";import{useId as Pf,useRef as Rf}from"react";import{jsx as st,jsxs as Gr}from"react/jsx-runtime";var Sf={small:"local-dimensions-hubv2-window--small",medium:"local-dimensions-hubv2-window--medium"},Nf=e=>{let{labels:t,title:n,busy:o,fits:r=!1,width:s,onDismiss:a,onLostFocus:l,fault:i,warning:c,warningid:d,foot:m,children:u}=e,p=Rf(null),h=Pf();return Gr(Xe,{labelledby:`${h}-title`,className:["local-dimensions-hubv2-dialog local-dimensions-hubv2-window",...r?["local-dimensions-hubv2-window--fits"]:[],...s?[Sf[s]]:[]].join(" "),initialFocus:p,returnTo:"opener",holds:"form",onClose:a,onLostFocus:l,children:[Gr("div",{className:"local-dimensions-hubv2-dialog-head",children:[st("h2",{id:`${h}-title`,ref:p,tabIndex:-1,className:"local-dimensions-hubv2-dialog-title","data-region":"title",children:n}),st("button",{type:"button",className:"local-dimensions-hubv2-iconbtn","aria-label":t["core:closebuttontitle"],"aria-disabled":o?!0:void 0,onClick:a,children:st("i",{className:"fa fa-xmark","aria-hidden":"true"})})]}),st("div",{className:"local-dimensions-hubv2-window-body",children:u}),i?st("div",{className:"local-dimensions-hubv2-window-fault",children:i}):null,c?Gr("div",{className:"local-dimensions-hubv2-dialog-note local-dimensions-hubv2-dialog-loss",children:[st("i",{className:"fa fa-triangle-exclamation","aria-hidden":"true"}),st("p",{id:d,className:"mb-0",children:c})]}):null,st("div",{className:"local-dimensions-hubv2-dialog-foot",children:m}),st("div",{className:"toast-wrapper mx-auto py-0 fixed-top",role:"status","aria-live":"polite"})]})},ji=Nf;import{Fragment as Mf,jsx as En,jsxs as Yi}from"react/jsx-runtime";var Lf=({labels:e,competencies:t,id:n,onMove:o,onClose:r,onLostFocus:s})=>{let a=Tf(),[l]=zi(t),i=l.findIndex(u=>u.id===n),[c,d]=zi(i),m=()=>{let u=_n(l.map(p=>p.id),n,c);r(),u&&o(u)};return Yi(ji,{labels:e,title:D(e.hubplans_position_title,l[i]?.shortname??""),busy:!1,fits:!0,width:"small",onDismiss:r,onLostFocus:s,foot:Yi(Mf,{children:[En("button",{type:"button",className:"btn btn-outline-secondary",onClick:r,children:e["core:cancel"]}),En("button",{type:"button",className:"btn btn-primary",disabled:c===i,onClick:m,children:e.hubplans_position_go})]}),children:[En("label",{className:"local-dimensions-hubv2-dialog-label",htmlFor:a,children:e.hubplans_position_field}),En("select",{id:a,className:"form-select w-100",value:c,onChange:u=>d(Number(u.target.value)),children:l.map((u,p)=>En("option",{value:p,children:`${p+1}. ${u.shortname}`},u.id))})]})},Qi=Lf;import{useEffect as Cf}from"react";import{jsx as Of}from"react/jsx-runtime";var Af=({labels:e,state:t,menu:n,stop:o,rtl:r,mac:s,actions:a,onClose:l})=>{let i=pe(t),c=i&&!i.waiting?i.detail:null,d=n?.kind==="competency"?c?.competencies.find(({id:S})=>S===n.id):void 0,m=n?.kind==="template"&&c?.template.id===n.id?c.template:d,u=n!==null&&m===void 0;if(Cf(()=>{u&&l()},[u,l]),!n||!c||!m)return null;let{kind:p,id:h,anchor:f,at:y}=n,R=()=>{(p==="template"||!f.closest('[role="treeitem"]')||!o.focus(h))&&f.focus()};return Of(ut,{label:D(e.hubv2_actionsof,m.shortname),name:"plans-work",anchor:f,at:y,pane:null,rtl:r,mac:s,items:$e(e,p==="template"?Je(c.template,c):Be(c,h)),onClose:S=>{l(),S||R()},onRun:S=>{l(),R(),p==="template"?a.template(S,h):a.competency(S,h)}})},Xi=Af;import{Fragment as Kf,jsx as Vt,jsxs as Uf}from"react/jsx-runtime";var Df=({labels:e,state:t,layers:n,notice:o,order:r,toHome:s})=>{let{layer:a,close:l}=n,i=a?.kind==="position"?a:null,c=pe(t),d=i!==null&&c?.detail.template.id===i.templateid&&!c.waiting,m=c?.detail.competencies??[],u=m.some(({id:f})=>f===i?.id),p=i!==null&&!(d&&u),h=If({asked:i,own:d,notice:o});return h.current={asked:i,own:d,notice:o},Hf(()=>{if(p){let{asked:f,own:y,notice:R}=h.current;l("position"),y&&f&&R.tell({text:D(e.hubplans_notin,f.name)})}},[p,l,e]),i&&!p?Vt(Qi,{labels:e,competencies:m,id:i.id,onMove:f=>r.place(i.id,f),onClose:()=>l("position"),onLostFocus:s},i.id):null},Ff=e=>{let{labels:t,state:n,layers:o,viewer:r,stop:s,uses:a,actions:l,sheet:i,onSheetClose:c,onSheetReturn:d,panelname:m,toHome:u,questions:p}=e,{layer:h,close:f}=o,{mac:y,rtl:R}=r,S=pe(n)?.detail.competencies.find(({id:L})=>L===n.competency),{access:w,cells:x}=a.state;return Uf(Kf,{children:[Vt(Xi,{labels:t,state:n,menu:h?.kind==="work"?h.menu:null,stop:s,rtl:R,mac:y,actions:l,onClose:()=>f("work")}),i?Vt(si,{labels:t,state:n,nameRef:m,onClose:c,onReturn:d,children:i}):null,h?.kind==="keys"?Vt(Ei,{labels:t,viewer:r,groups:Vi(r),where:Gi,onClose:()=>f("keys"),onLostFocus:u}):null,h?.kind==="usage"&&S?Vt(qi,{labels:t,rtl:R,competency:S,kind:h.of,kinds:Ge(w),withheld:yo(w),scoped:wo(w),counts:Object.fromEntries(Ge(w).map(L=>[L,x[L]?.list??null])),onCount:a.confirm,onAccess:a.tell,onClose:()=>f("usage"),onLostFocus:()=>m.current?.focus()},S.id):null,Vt(Df,{...e}),p]})},Ji=Ff;import{useId as Wf,useRef as Bf}from"react";import{Fragment as Gf,jsx as de,jsxs as at}from"react/jsx-runtime";var $f=({labels:e,box:t,open:n,listid:o,onPress:r})=>{if(t.form==="loading")return at("div",{className:"local-dimensions-hubv2-number","aria-busy":"true",children:[de("span",{className:"local-dimensions-sk","aria-hidden":"true",children:de("span",{className:"local-dimensions-sk-block local-dimensions-hubv2-sk-number"})}),de("span",{className:"local-dimensions-hubv2-number-noun",children:e[`hubv2_usage_${t.kind}`]})]});let s=t.total===1&&!t.partial,a=at(Gf,{children:[de("span",{className:"local-dimensions-hubv2-number-count",children:de(qr,{labels:e,total:t.total,partial:t.partial})})," ",de("span",{className:"local-dimensions-hubv2-number-noun",children:e[`hubv2_usage_${t.kind}${s?"_one":""}`]})]});return t.form==="zero"?de("div",{className:"local-dimensions-hubv2-number",children:a}):t.form==="window"?at("button",{type:"button",className:"local-dimensions-hubv2-number local-dimensions-hubv2-number--opens","data-kind":t.kind,"aria-haspopup":"dialog",onClick:r,children:[a,at("span",{className:"visually-hidden",children:[", ",e.hubv2_usage_opens]}),de("i",{className:"fa-regular fa-window-maximize local-dimensions-hubv2-number-icon","aria-hidden":"true"})]}):at("button",{type:"button",className:"local-dimensions-hubv2-number local-dimensions-hubv2-number--opens","data-kind":t.kind,"aria-expanded":n,"aria-controls":o,onClick:r,children:[a,de("i",{className:`fa ${n?"fa-chevron-up":"fa-chevron-down"} local-dimensions-hubv2-number-icon`,"aria-hidden":"true"})]})},qf=e=>{let{labels:t,state:n,coursecount:o,chosen:r,onChoose:s,onWindow:a,onRetry:l,asrows:i,astable:c,nameRef:d}=e,m=Wf(),u=Bf(null),p=Ni(n,o),h=Ti(p,r),f=yo(n.access),y=h?.kind??null,R=it(w=>{let x=w.closest("[data-kind]")?.dataset.kind;return(x?u.current?.querySelector(`button[data-kind="${x}"]`):null)??d.current});if(p.length===0&&f.length===1&&f[0]==="hubv2_usage_noaccess")return at("section",{className:"local-dimensions-hubv2-sec","data-region":"usage",children:[de("h4",{className:"local-dimensions-hubv2-sectitle",children:t.hubv2_usage}),de("p",{className:"local-dimensions-hubv2-subfact",children:t.hubv2_usage_noaccess})]});let S=Object.values(n.cells).some(w=>w.status==="failed");return at("section",{ref:u,className:"local-dimensions-hubv2-sec local-dimensions-hubv2-numbersec","data-region":"usage","aria-label":t.hubv2_usage,...R,children:[p.length>0?de("div",{className:i?"local-dimensions-hubv2-numbers local-dimensions-hubv2-numbers--rows":"local-dimensions-hubv2-numbers",children:p.map(w=>de($f,{labels:t,box:w,open:w.kind===y,listid:`${m}-list`,onPress:()=>{w.form==="window"?a(w.kind):s(w.kind===y?null:w.kind)}},w.kind))}):null,h?at("div",{id:`${m}-list`,className:"local-dimensions-hubv2-few","data-region":"usage-list","data-kind":h.kind,children:[h.rows===null?de(xo,{labels:t,lines:Math.min(h.total,kn)}):null,h.rows!==null&&c?de(ko,{labels:t,kind:h.kind,rows:h.rows,label:t[`hubv2_usage_${h.kind}`]}):null,h.rows!==null&&!c?de(Di,{labels:t,kind:h.kind,rows:h.rows}):null,de("button",{type:"button",className:"btn btn-link btn-sm p-0 text-start",onClick:()=>a(h.kind),children:t.hubv2_usage_seewindow})]}):null,S?at("div",{className:"local-dimensions-hubv2-failed",role:"status",children:[de("p",{className:"mb-0",children:t.hubv2_usage_failed}),de("button",{type:"button",className:"btn btn-link btn-sm p-0 text-start",onClick:l,children:t.hubv2_insights_retry})]}):null,f.map(w=>de("p",{className:"text-muted small mb-0",children:t[w]},w)),p.length>0&&wo(n.access)?de("p",{className:"text-muted small mb-0",children:t.hubv2_usage_scoped}):null]})},Zi=qf;import{useId as jf}from"react";var tc=/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i,jr=e=>{let t=e.trim();return tc.test(t)?t.startsWith("#")?t:`#${t}`:""},Vf=e=>{let t=tc.exec(e.trim());if(!t)return null;let n=t[1].length===3?[...t[1]].map(o=>o+o):t[1].match(/../g);return[parseInt(n[0],16),parseInt(n[1],16),parseInt(n[2],16)]},Vr=e=>{let t=e/255;return t<=.04045?t/12.92:((t+.055)/1.055)**2.4},ec=e=>{let t=Vf(e);return t?.2126*Vr(t[0])+.7152*Vr(t[1])+.0722*Vr(t[2]):null},nc=(e,t)=>{let n=ec(e),o=ec(t);return n===null||o===null?null:(Math.max(n,o)+.05)/(Math.min(n,o)+.05)},oc=(e,t=1,n=".")=>{let o=10**t;return(Math.floor(e*o+1e-9)/o).toFixed(t).replace(".",n)},rc=e=>e>=7?"excellent":e>=4.5?"pass":e>=3?"attention":"fail";var sc=(e,t)=>{let n=jr(t.bgcolor),o=jr(t.textcolor),r=n&&o?nc(n,o):null,s=r===null?"":ue(e.hubv2_appearance_contrast,{verdict:e[`contrast_${rc(r)}`],ratio:oc(r,2,e["core_langconfig:decsep"])}),a=[{key:"background",label:e.custombgcolor,value:n,colour:n},{key:"text",label:e.customtextcolor,value:o,colour:o},{key:"contrast",label:e.contrast_ratio,value:s,colour:""},{key:"tag1",label:e.hubv2_tag1,value:t.tag1,colour:""},{key:"tag2",label:e.hubv2_tag2,value:t.tag2,colour:""},{key:"type",label:e.hubv2_type,value:t.type,colour:""}].filter(c=>c.value!==""),l=a.filter(c=>c.key==="tag1"||c.key==="tag2"||c.key==="type"),i=n||o;return{value:s||i||l.map(c=>c.value).join(", "),code:s===""&&i!=="",colour:i,lines:a}};import{Fragment as bt,jsx as $,jsxs as re}from"react/jsx-runtime";var Pn=({labels:e,canhide:t,onClose:n,hideRef:o,actions:r})=>re(bt,{children:[t?$("button",{ref:o,type:"button","data-action":"hide-panel",className:"local-dimensions-hubv2-iconbtn local-dimensions-tip local-dimensions-tip-bottom","aria-label":e.hubv2_panel_hide,"data-dim-tip":e.hubv2_panel_hide,onClick:r.hide,children:$("i",{className:"fa fa-angles-right local-dimensions-hubv2-chevron","aria-hidden":"true"})}):null,n?$("button",{type:"button","data-action":"close-sheet",className:"local-dimensions-hubv2-iconbtn local-dimensions-tip local-dimensions-tip-bottom","aria-label":e["core:closebuttontitle"],"data-dim-tip":e["core:closebuttontitle"],onClick:n,children:$("i",{className:"fa fa-xmark","aria-hidden":"true"})}):null]}),ac=({colour:e})=>e===""?null:$("span",{className:"local-dimensions-hubv2-swatch","aria-hidden":"true",style:{backgroundColor:e}}),zr=({title:e,value:t,lines:n,open:o,name:r,onFold:s})=>{let a=jf(),l=re(bt,{children:[$("span",{className:"local-dimensions-hubv2-fold-title",children:e})," ",$("span",{className:"local-dimensions-hubv2-fold-value",children:t})]});return re("section",{className:"local-dimensions-hubv2-fold","aria-labelledby":`${a}-head`,children:[$("h4",{id:`${a}-head`,className:"local-dimensions-hubv2-fold-head",children:n.length===0?$("span",{className:"local-dimensions-hubv2-fold-row",children:l}):re("button",{type:"button",className:"local-dimensions-hubv2-fold-row","aria-expanded":o,"aria-controls":`${a}-body`,onClick:()=>s(r),children:[$("i",{className:`fa ${o?"fa-chevron-down":"fa-chevron-right"} local-dimensions-hubv2-chevron`,"aria-hidden":"true"}),l]})}),o&&n.length>0?$("dl",{id:`${a}-body`,className:"local-dimensions-plans-lines",children:n.map(i=>re("div",{children:[$("dt",{children:i.label}),$("dd",{children:i.value})]},i.key))}):null]})},Yr=({labels:e,count:t,noun:n,off:o=!1,onOpen:r})=>{let s=re(bt,{children:[$("span",{className:"local-dimensions-hubv2-number-count",children:t})," ",$("span",{className:"local-dimensions-hubv2-number-noun",children:e[t===1?`${n}_one`:n]})]});return r&&t>0?re("button",{type:"button",className:"local-dimensions-hubv2-number local-dimensions-hubv2-number--opens","aria-haspopup":"dialog","aria-disabled":o?!0:void 0,onClick:o?void 0:r,children:[s,re("span",{className:"visually-hidden",children:[", ",e.hubv2_usage_opens]}),$("i",{className:"fa-regular fa-window-maximize local-dimensions-hubv2-number-icon","aria-hidden":"true"})]}):$("div",{className:"local-dimensions-hubv2-number",children:s})},zf=({labels:e,detail:t})=>{let{template:{duedate:n,duedatelong:o,past:r},counts:s}=t,a=r&&s.active>0,l=r?D(a?e.hubplans_late_on:e.hubplans_ended_on,o):o;return re("section",{className:"local-dimensions-hubv2-sec","data-region":"template-due",children:[$("h4",{className:"local-dimensions-hubv2-sectitle",children:e.managetemplates_duedate}),re("p",{className:`local-dimensions-hubv2-mainfact${a?" local-dimensions-plans-latefact":""}`,children:[a?$("i",{className:"fa fa-triangle-exclamation me-1","aria-hidden":"true"}):null,n===0?e.managetemplates_duedate_none:l]}),$("p",{className:"local-dimensions-hubv2-subfact",children:di(e,t)})]})},Yf=({labels:e,detail:t,folds:n,actions:o})=>{let{template:r}=t,{value:s,code:a,colour:l,lines:i}=sc(e,{...r,tag1:"",tag2:"",type:""}),c=[r.tag1,r.tag2].filter(u=>u!=="").join(", "),d=r.behaviours.filter(({isdefault:u})=>!u).map(u=>u.value).join(", "),m=u=>({open:n.includes(u),name:u,onFold:o.fold});return re(bt,{children:[i.length>0||r.canmanage?$(zr,{title:e.hubv2_appearance,...m("appearance"),value:i.length===0?e.hubv2_nocolour:re(bt,{children:[$(ac,{colour:l}),$("bdi",{dir:a?"ltr":void 0,children:s})]}),lines:i.map(u=>({key:u.key,label:u.label,value:u.colour===""?u.value:re(bt,{children:[$(ac,{colour:u.colour}),$("bdi",{dir:"ltr",children:u.value})]})}))}):null,c!==""||r.canmanage?$(zr,{title:e.hubplans_tags,...m("tags"),lines:[],value:c===""?e.hubv2_appearance_notset:$("bdi",{children:c})}):null,r.behaviours.length>0?$(zr,{title:e.hubplans_behaviour,...m("behaviour"),value:d===""?e["core:default"]:d,lines:r.behaviours.map(u=>({key:u.label,label:u.label,value:u.value}))}):null]})},Qf=e=>{let{labels:t,detail:n,usable:o,asrows:r,nameRef:s,actions:a}=e,{template:l,counts:i}=n,{kind:c,contextname:d,contextpath:m}=l,u=be("people",Je(l,n))==="enabled";return re(bt,{children:[re("section",{className:"local-dimensions-hubv2-sec local-dimensions-hubv2-head local-dimensions-hubv2-head--joined",children:[re("div",{className:"local-dimensions-hubv2-head-top",children:[$("h3",{ref:s,tabIndex:-1,className:"local-dimensions-hubv2-kicker local-dimensions-plans-kicker",children:t.hubplans_about}),$(Pn,{...e})]}),re("p",{className:"local-dimensions-hubv2-place local-dimensions-plans-lives",children:[$("i",{className:`${c==="system"?"fa fa-globe":"fa-regular fa-folder"} me-1`,"aria-hidden":"true"}),re("span",{className:"visually-hidden",children:[t.hubv2_fw_context,": "]}),$("bdi",{children:c==="system"?t["core:coresystem"]:m||d}),l.idnumber===""?null:re(bt,{children:[" \xB7 ",re("span",{className:"visually-hidden",children:[t["core:idnumber"]," "]}),$("bdi",{children:l.idnumber})]})]})]}),$("section",{className:"local-dimensions-hubv2-sec local-dimensions-hubv2-numbersec","data-region":"template-numbers","aria-label":t.hubplans_numbers,children:re("div",{className:r?"local-dimensions-hubv2-numbers local-dimensions-hubv2-numbers--rows":"local-dimensions-hubv2-numbers",children:[$(Yr,{labels:t,count:i.active,noun:"hubplans_activeplans",onOpen:null}),$(Yr,{labels:t,count:i.complete,noun:"hubplans_completed",onOpen:null}),$(Yr,{labels:t,count:i.cohorts,noun:"central_plans_countcohorts",off:!o,onOpen:u?()=>a.template("people",l.id):null})]})}),l.visible?null:re("section",{className:"local-dimensions-hubv2-sec","data-region":"template-hidden",children:[$("h4",{className:"local-dimensions-hubv2-sectitle",children:t.hubv2_fw_visibility}),re("p",{className:"local-dimensions-hubv2-mainfact",children:[$("i",{className:"fa fa-eye-slash me-1","aria-hidden":"true"}),t.hubplans_hidden]}),$("p",{className:"local-dimensions-hubv2-subfact",children:t.hubplans_hidden_note})]}),$(zf,{labels:t,detail:n}),l.description===""?null:re("section",{className:"local-dimensions-hubv2-sec","data-region":"template-description",children:[$("h4",{className:"local-dimensions-hubv2-sectitle",children:t.hubv2_description}),$("div",{className:"local-dimensions-hubv2-description",dangerouslySetInnerHTML:{__html:l.description}})]}),re("section",{className:"local-dimensions-hubv2-sec","data-region":"template-seen",children:[$("h4",{className:"local-dimensions-hubv2-sectitle",children:t.hubplans_howseen}),$("p",{className:"local-dimensions-hubv2-mainfact",children:l.displaymode}),l.type===""?null:$("p",{className:"local-dimensions-hubv2-subfact",children:D(t.hubplans_called,l.type)})]}),$(Yf,{...e})]})},lc=Qf;import{Fragment as Qr,jsx as Pe,jsxs as Ve}from"react/jsx-runtime";var Xf=({labels:e,active:t,complete:n,putback:o})=>{let r=[t>0?Q(e,"hubplans_ifleaves_active",t):"",n>0?Q(e,"hubplans_ifleaves_done",n):""].filter(s=>s!=="");return r.length===0?null:Ve("section",{className:"local-dimensions-hubv2-sec","data-region":"if-leaves",children:[Pe("h4",{className:"local-dimensions-hubv2-sectitle",children:e.hubplans_ifleaves}),Pe("p",{className:"local-dimensions-plans-effect",children:r.join(" ")}),Pe("p",{className:"local-dimensions-hubv2-subfact",children:e.hubplans_ifleaves_ratings}),o?null:Pe("p",{className:"local-dimensions-hubv2-subfact",children:e.hubplans_remove_forgood})]})},Jf=e=>{let{labels:t,detail:n,at:o,usage:r,list:s,asrows:a,astable:l,nameRef:i,onClose:c,actions:d}=e,{competencies:m,counts:u}=n,{id:p,shortname:h,idnumber:f,frameworkname:y,path:R,canputback:S}=m[o],w=[y,R].filter(x=>x!=="");return Ve(Qr,{children:[c?Pe("div",{className:"local-dimensions-hubv2-back",children:Ve("button",{type:"button",className:"btn btn-link btn-sm","data-action":"about-template",onClick:d.about,children:[Pe("i",{className:"fa fa-arrow-left local-dimensions-hubv2-chevron","aria-hidden":"true"}),Pe("span",{children:t.hubplans_about})]})}):null,Ve("section",{className:Ge(r.access).length>0?"local-dimensions-hubv2-sec local-dimensions-hubv2-head local-dimensions-hubv2-head--joined":"local-dimensions-hubv2-sec local-dimensions-hubv2-head",children:[Ve("div",{className:"local-dimensions-hubv2-head-top",children:[Ve("p",{className:"local-dimensions-hubv2-kicker",children:[ue(t.hubplans_position,{at:String(o+1),of:String(m.length)}),f===""?null:Ve(Qr,{children:[" \xB7 ",Ve("span",{className:"visually-hidden",children:[t["core:idnumber"]," "]}),Pe("bdi",{children:f})]})]}),Pe(Pn,{...e})]}),Pe("h3",{ref:i,tabIndex:-1,className:"local-dimensions-hubv2-name",children:h}),w.length===0?null:Ve("p",{className:"local-dimensions-hubv2-place local-dimensions-plans-lives",children:[Ve("span",{className:"visually-hidden",children:[t.hubv2_path,": "]}),Pe("bdi",{children:w[0]}),w.length>1?Ve(Qr,{children:[" \u203A ",Pe("bdi",{children:w[1]})]}):null]})]}),Pe(Zi,{labels:t,state:r,coursecount:null,chosen:s,onChoose:d.list,onWindow:d.window,onRetry:d.retryUsage,asrows:a,astable:l,nameRef:i}),be("remove",Be(n,p))==="enabled"?Pe(Xf,{labels:t,active:u.active,complete:u.complete,putback:S}):null]})},ic=Jf;import{Fragment as wv,useId as kv,useState as xv}from"react";import{useLayoutEffect as Zf}from"react";import{jsx as jt,jsxs as Xr}from"react/jsx-runtime";var ev=(e,t)=>t===null?e.hubv2_drag_withsome:t===0?"":Q(e,"hubv2_drag_with",t),tv=({labels:e,copy:t,words:n,refused:o,layerRef:r,place:s})=>{let a=t?ev(e,t.children):"";return Zf(()=>s(),[s,n,a]),Xr("div",{ref:r,className:"local-dimensions-hubv2-drag","data-region":"drag-layer","aria-hidden":"true",children:[t?Xr("div",{className:"local-dimensions-hubv2-dragcopy",children:[jt("span",{className:t.band.className,style:t.band.style}),jt("span",{className:"local-dimensions-hubv2-dragcopy-name",children:t.name}),a?jt("span",{className:"local-dimensions-hubv2-dragcopy-with",children:a}):null]}):null,n?jt("div",{className:o?"local-dimensions-hubv2-dragwords local-dimensions-hubv2-dragwords--refused":"local-dimensions-hubv2-dragwords",children:n}):null]})},cc=({indent:e,boxed:t})=>Xr("li",{role:"none","aria-hidden":"true",className:t?"local-dimensions-hubv2-dropline local-dimensions-hubv2-dropline--boxed":"local-dimensions-hubv2-dropline",style:{paddingInlineStart:e},children:[jt("span",{className:"local-dimensions-hubv2-dropline-ring"}),jt("span",{className:"local-dimensions-hubv2-dropline-rule"})]}),Jr=tv;import{useEffect as nv,useState as ov}from"react";import{Fragment as lv,jsx as ht,jsxs as zt}from"react/jsx-runtime";var So="local-dimensions-plans-competency",uc=e=>{let t=new Map;return e.forEach(({frameworkid:n})=>t.set(n,(t.get(n)??0)+1)),[...t].reduce((n,o)=>o[1]>n[1]?o:n,[0,0])[0]},Rn=e=>Kn(e)?{className:"local-dimensions-hubv2-mark local-dimensions-hubv2-band",style:{backgroundColor:e}}:{className:"local-dimensions-hubv2-mark",style:void 0},rv=({place:e,grips:t})=>zt("span",{className:"local-dimensions-plans-cplace","aria-hidden":"true",children:[ht("span",{className:"local-dimensions-plans-cnumber",children:e}),t?ht("i",{className:"fa fa-grip-vertical local-dimensions-plans-cgrip"}):null]}),sv=({selected:e,grips:t,dragging:n,inhand:o})=>["local-dimensions-plans-crow",...e?["local-dimensions-plans-crow--selected"]:[],...t&&!n?["local-dimensions-plans-crow--grips"]:[],...o?["local-dimensions-plans-crow--inhand"]:[]].join(" "),av=e=>{let{labels:t,competency:n,item:o,foreign:r,selected:s,active:a,usable:l,menuopen:i,coarse:c,rtl:d,grips:m,dragging:u,onGrab:p,onPress:h,onDouble:f,onContext:y,onTool:R}=e,{id:S,shortname:w,idnumber:x}=n,[L,O]=ov(!1);nv(()=>{u&&O(!1)},[u]);let H=r?n.frameworkname:"",_=x!==""||H!=="",b=Rn(n.bgcolor),g=fo(o),k=l&&!u&&(c||L||s||i);return zt("div",{role:"treeitem","data-key":S,tabIndex:a?0:-1,"aria-level":1,"aria-setsize":o.count,"aria-posinset":o.at+1,"aria-selected":s,"aria-labelledby":`${So}-${S}-name`,"aria-describedby":_?`${So}-${S}-facts`:void 0,className:sv(e),onPointerDown:m?N=>p(S,N):void 0,onClick:N=>{N.currentTarget.focus({preventScroll:!0}),h(S)},onDoubleClick:()=>f(S),onContextMenu:N=>y(S,N),onMouseEnter:()=>O(!0),onMouseLeave:()=>O(!1),children:[ht(rv,{place:o.at+1,grips:m}),ht("span",{className:`${b.className} local-dimensions-plans-cband`,style:b.style,"aria-hidden":"true"}),zt("span",{className:"local-dimensions-plans-cwords",children:[ht("span",{id:`${So}-${S}-name`,className:"local-dimensions-plans-cname",title:w,children:w}),_?zt("span",{id:`${So}-${S}-facts`,className:"local-dimensions-plans-cfacts",title:[x,H].filter(N=>N!=="").join(" \xB7 "),children:[x===""?null:zt(lv,{children:[zt("span",{className:"visually-hidden",children:[t["core:idnumber"]," "]}),ht("bdi",{children:x})]}),x!==""&&H!==""?" \xB7 ":null,H===""?null:ht("bdi",{children:H})]}):null]}),k?ht(_o,{labels:t,name:w,tools:c?{...g,actions:[]}:g,row:!0,tipbelow:o.at===0,menuopen:i,rtl:d,onPress:(...N)=>R(S,...N)}):null]})},dc=av;import{useMemo as vv,useRef as Tc}from"react";import{useEffect as ts,useState as ns}from"react";var iv=.3,cv=.7,uv=16,bc=600,mc=32,pc=10,hc=30,fc=250,dv=18,No=2,Zr=e=>e<iv?"top":e<cv?"middle":"bottom",vc=(e,t,n,o)=>{if(Zr(n)!=="bottom")return{gap:null,pointed:{row:t,ratio:n,climb:0}};let r=e&&e.row===t?e:{row:t,inset:o};return{gap:r,pointed:{row:t,ratio:n,climb:r.inset-o}}},_c=(e,t)=>e.filter(n=>n!==t).pop()??null,ft=({rows:e,tree:t,source:n},o,r,s)=>{if(o!==0&&Jo(t,o,n))return{kind:"refused"};let a=t.branches[o]??{ids:[],total:0},l=a.ids.filter(p=>p!==n),i=a.ids.indexOf(n),c=a.total-(i<0?0:1),d=r==="last"?c:l.indexOf(r??n)+1;if(d===i)return{kind:"same"};let m=e.findIndex(p=>p.key===An(o)),u=t.branches[o]?c:Mn(t,o);return{kind:"place",place:r==="last"?{parent:o,position:r,after:l[c-1]??null,before:null}:{parent:o,position:d,after:r,before:l[d]??null},line:s,inside:m<0?null:m,total:u===null?null:u+1}},mv=(e,t,n,o)=>{let{rows:r,tree:s,source:a}=e,{id:l,level:i}=r[t],c=r[t+1]?.level??No,d=c>i;if(l===a&&(n!=="bottom"||d))return{kind:"same"};if(n==="middle")return ft(e,l,"last",null);if(n==="top"){let p=s.nodes[l].parentid,h=s.branches[p].ids;return ft(e,p,_c(h.slice(0,h.indexOf(l)),a),{row:t-1,level:i})}if(d)return ft(e,l,null,{row:t,level:i+1});let m=Math.min(i,Math.max(c,i-Math.floor(o/uv))),u=[...on(s,l),l][m-No];return u===a?{kind:"same"}:ft(e,s.nodes[u].parentid,u,{row:t,level:m})},gc=(e,t,n,o)=>{let r={rows:e,tree:t,source:n};if(o==="below")return ft(r,0,"last",null);let s=o&&e[o.row];if(!s)return{kind:"none"};let a=Zr(o.ratio);return s.kind==="competency"?mv(r,o.row,a,o.climb):s.kind==="more"?t.branches[s.id]?ft(r,s.id,_c(t.branches[s.id].ids,n),{row:o.row-1,level:s.level}):{kind:"none"}:a==="bottom"?ft(r,0,null,{row:0,level:No}):ft(r,0,"last",null)},yc=(e,t,n)=>{let o=e.indexOf(t);if(n===null||o<0)return{kind:"none"};let r=n==="below"?e.length:n.row+(n.ratio<.5?0:1);if(r===o||r===o+1)return{kind:"same"};let s=r>o?r-1:r;return{kind:"place",place:{parent:0,position:s,after:e[r-1]??null,before:e[r]??null},line:{row:r-1,level:No},inside:null,total:e.length}};var wc=(e,t,n,o)=>{let r=o===null||o==="below"?void 0:e[o.row];return!r||o===null||o==="below"||r.kind==="framework"||Jo(t,r.id,n)?null:r.kind==="more"?{kind:"more",parent:r.id}:r.expandable&&!r.expanded&&Zr(o.ratio)==="middle"?{kind:"open",parent:r.id}:null},es=(e,t,n)=>{let o=t+mc-e,r=e-(n-mc);return o<=0&&r<=0?0:o>r?-pc:pc},kc=(e,t,n,o)=>{let r=es(t,n,o);return r!==0&&(r>0?t-e.high:e.low-t)>=dv};var xc=(e,t,n,o,r)=>{let s=[e+t,e-t-n];return(r?s.reverse():s).find(l=>l>=0&&l+n<=o)??Math.max(0,Math.min(s[0],o-n))},Ec=(e,t,n,o)=>({left:xc(e.x,14,t.width,n.width,o),top:xc(e.y,10,t.height,n.height,!1)});var os=200,Rc=e=>{let t=e.getBoundingClientRect();return{top:Math.max(0,t.top),bottom:Math.min(window.innerHeight,t.bottom)}},pv=(e,t)=>{let n=0,o=e.children.length;for(;n<o;){let r=Math.floor((n+o)/2);e.children[r].getBoundingClientRect().bottom>t?o=r:n=r+1}return e.children[n]??null},bv=(e,{x:t,y:n},o)=>{let r=e.getBoundingClientRect(),s=Rc(e);if(t<r.left||t>r.right||n<s.top||n>s.bottom)return null;let a=pv(e,n);if(!a)return"below";let l=a.dataset.key;if(l===void 0)return null;let i=a.getBoundingClientRect();return{key:l,ratio:Math.max(0,(n-i.top)/i.height),inset:o?r.right-t:t-r.left}},hv=()=>{let e=t=>{t.preventDefault(),t.stopPropagation()};document.addEventListener("click",e,!0),window.setTimeout(()=>document.removeEventListener("click",e,!0),0)},Sc=(e,t)=>e.flat?e.flat.findIndex(n=>String(n)===t):e.rows.findIndex(n=>n.key===t),Pc=(e,t)=>Sc(e,e.flat?String(t):rn(t))>=0,fv=(e,t,n)=>e.flat?yc(e.flat,t,n):gc(e.rows,e.tree,t,n),Nc=(e,t,n,o,r)=>{let[s,a]=ns(null),[l,i]=ns(null),[c]=ns(()=>{let p="none",h={id:0,pointerid:0,x:0,y:0,at:0},f={x:0,y:0},y=!1,R=null,S={kind:"none"},w=0,x=0,L=0,O={high:0,low:0},H=null,_=null,b={on:"",timer:0},g=[],k=()=>n.current,N=K=>{f={x:K.clientX,y:K.clientY},O={high:Math.min(O.high,f.y),low:Math.max(O.low,f.y)},_&&!cn(_,f)&&(_.left=!0)},A=()=>{let K=t.current;if(K){let G={width:K.offsetWidth,height:K.offsetHeight},q={width:window.innerWidth,height:window.innerHeight},{left:z,top:B}=Ec(f,G,q,k().rtl);K.style.left=`${z}px`,K.style.top=`${B}px`}},E=()=>{window.clearTimeout(w),window.clearTimeout(b.timer),window.clearTimeout(x),w=0,x=0,b={on:"",timer:0},i(null),p==="dragging"&&(a(null),e.current?.hasPointerCapture?.(h.pointerid)&&e.current.releasePointerCapture(h.pointerid),k().ended())},v=()=>{E(),p="none",g.forEach(([K,G])=>document.removeEventListener(K,G,!0))},P=()=>{E(),p="spent"},M=K=>{let G=k();if(G.flat)return;let q=wc(G.rows,G.tree,h.id,K),z=q?`${q.kind} ${q.parent}`:"";z!==b.on&&(window.clearTimeout(b.timer),b={on:z,timer:q?window.setTimeout(()=>{let B=k();B.flat||B[q.kind](q.parent)},bc):0})},C=()=>{let K=e.current?bv(e.current,f,k().rtl):null,G=K===null||K==="below"?-1:Sc(k(),K.key),q=K==="below"?K:null;K!==null&&K!=="below"&&G>=0?{gap:R,pointed:q}=vc(R,G,K.ratio,K.inset):R=null;let z=fv(k(),h.id,q);JSON.stringify(z)!==JSON.stringify(S)&&(S=z,a({id:h.id,target:S})),M(q)},F=()=>{let K=e.current;if(!K)return;let G=oo(K),{left:q,right:z}=K.getBoundingClientRect(),{top:B,bottom:J}=G===vr()?{top:0,bottom:window.innerHeight}:Rc(G),De=es(f.y,B,J);L=f.x<q||f.x>z||!kc(O,f.y,B,J)?0:De;let gt=()=>{G.scrollBy({top:L,behavior:"instant"}),C(),x=window.setTimeout(gt,hc)};L===0?(window.clearTimeout(x),x=0):x===0&&(x=window.setTimeout(gt,fc))},T=()=>{C(),F(),A()},I=()=>{w=0;let K=k().bar();if(K==="silent"||!e.current||!Pc(k(),h.id)){v();return}if(K!==null){p="barred",H=K,i(K);return}p="dragging",R=null,S={kind:"none"},e.current.setPointerCapture?.(h.pointerid),k().began(h.id),a({id:h.id,target:S}),T()},j=K=>{if(K.pointerId===h.pointerid){if(K.buttons!==1){p==="dragging"&&K.buttons%2===1?P():(p!=="spent"||K.buttons%2===0)&&v();return}if(N(K),p==="dragging")T();else if(p==="barred")A();else if(p==="pressed"&&w===0){y=y||!cn(h,f);let G=os-(K.timeStamp-h.at);y&&G<=0?I():y&&(w=window.setTimeout(I,G))}}},Z=K=>{if(K.pointerId!==h.pointerid)return;let{id:G}=h,q=p,z=K.timeStamp-h.at<os;q==="dragging"&&(N(K),C());let B=_!==null&&(!_.left||K.timeStamp-_.at<os),J=S;v(),!(q==="barred"||q==="pressed"&&!y)&&(hv(),!B&&(q==="pressed"||q==="dragging"&&(z||J.kind==="same")?k().select(G):q==="dragging"&&J.kind==="place"&&k().drop(G,J.place)))},Y=()=>v(),ne=()=>{p==="dragging"&&P()},ye=K=>{if(p==="barred"&&K.key==="Escape"){P(),H==="moves"&&(K.stopPropagation(),K.preventDefault());return}p==="dragging"&&(K.stopPropagation(),!K.ctrlKey&&!K.metaKey&&K.preventDefault(),K.key==="Escape"&&(P(),k().cancelled()))},ze=K=>{(p==="dragging"||p==="spent")&&(K.preventDefault(),K.stopPropagation())},_t=()=>{p==="dragging"&&C()};return g.push(["pointermove",j],["pointerup",Z],["pointercancel",Y],["lostpointercapture",ne],["keydown",ye],["contextmenu",ze],["scroll",_t]),{place:A,stop:v,active:()=>p==="dragging",press:(K,G)=>{G.pointerType!=="mouse"||G.button!==0||G.ctrlKey||G.metaKey||G.shiftKey||G.altKey||ka(G.target)||k().bar()==="silent"||(v(),p="pressed",y=!1,_=null,f={x:G.clientX,y:G.clientY},O={high:f.y,low:f.y},h={id:K,pointerid:G.pointerId,...f,at:G.timeStamp},g.forEach(([q,z])=>document.addEventListener(q,z,!0)))},freed:()=>{p==="barred"&&(i(null),_={...f,at:performance.now(),left:!1},I())},redrawn:()=>{p==="dragging"&&(Pc(k(),h.id)?C():P())}}});ts(()=>c.redrawn(),[c,o]),ts(()=>{r||c.freed()},[c,r]),ts(()=>()=>c.stop(),[c]);let{active:d,press:m,place:u}=c;return{dragged:s,barred:l,active:d,press:m,place:u}};import{jsx as Lc}from"react/jsx-runtime";var Mc=({plans:e,order:t,working:n,covered:o,say:r})=>{let s=()=>e.laneOf(e.now().detail.id).busy();return{covered:o,say:r,held:s,working:n&&s(),place:t.place}},_v=()=>{},gv=[],yv=(e,t)=>t.kind==="place"?ue(e.hubplans_drag_at,{at:String(Number(t.place.position)+1),of:String(t.total)}):"",Cc=({labels:e,drawn:t,pane:n,rtl:o,order:r,describe:s})=>{let{detail:a,waiting:l}=t,{competencies:i}=a,c=vv(()=>l?gv:i.map(({id:w})=>w),[l,i]),d=c.length>0&&be("moveto",Be(a,c[0]))==="enabled",m=Tc(null),u=Tc(null),{dragged:p,barred:h,press:f,place:y}=Nc(n,m,u,c,r.working);u.current={flat:c,rtl:o,bar:()=>!d||r.covered()?"silent":r.held()?"moves":null,began:w=>{r.say(""),n.current?.querySelector(`[data-key="${w}"]`)?.focus({preventScroll:!0})},ended:_v,select:s,drop:(w,x)=>{!r.covered()&&!r.held()&&r.place(w,{after:x.after??0,before:x.before})},cancelled:()=>r.say(e.hubv2_movecancelled)};let R=i.find(({id:w})=>w===p?.id),S=()=>p&&R?Lc(Jr,{labels:e,layerRef:m,place:y,refused:!1,copy:{name:R.shortname,band:Rn(R.bgcolor),children:0},words:yv(e,p.target)}):h?Lc(Jr,{labels:e,layerRef:m,place:y,refused:!1,copy:null,words:e.hubv2_moving}):null;return{dragged:p?.id??null,line:p?.target.kind==="place"?p.target.line?.row??null:null,offered:d,press:f,layer:S()}};import{Fragment as To,jsx as V,jsxs as te}from"react/jsx-runtime";var Ev="0.5rem",Pv={still:"local-dimensions-plans-rows",dragging:"local-dimensions-plans-rows local-dimensions-plans-rows--dragging"},rs=({detail:{id:e,status:t}})=>{let[n,o]=xv(ee),r=t==="failed"||t==="reading"&&n===e?e:ee;return r!==n&&o(r),r!==ee},Ac=({labels:e,onBack:t})=>V("button",{type:"button","data-action":"back-to-list",className:"local-dimensions-hubv2-iconbtn","aria-label":e.hubplans_back,onClick:t,children:V("i",{className:"fa fa-arrow-left local-dimensions-hubv2-chevron","aria-hidden":"true"})}),Rv=()=>te("div",{className:"local-dimensions-plans-worksk local-dimensions-sk","aria-hidden":"true","aria-busy":"true",children:[V("span",{className:"local-dimensions-sk-block local-dimensions-hubv2-sk-line"}),V("span",{className:"local-dimensions-sk-block local-dimensions-hubv2-sk-line"}),Array.from({length:5},(e,t)=>te("span",{className:"local-dimensions-plans-workskrow",children:[V("span",{className:"local-dimensions-sk-block local-dimensions-hubv2-sk-mark"}),V("span",{className:"local-dimensions-sk-block local-dimensions-hubv2-sk-line"})]},t))]}),Sv=({labels:e,asking:t,onRetry:n})=>te("div",{className:"local-dimensions-hubv2-oempty","data-region":"template-failed",children:[V("span",{className:"local-dimensions-hubv2-oempty-icon local-dimensions-hubv2-oempty-icon--warning","aria-hidden":"true",children:V("i",{className:"fa fa-triangle-exclamation"})}),te("div",{className:"local-dimensions-hubv2-emptysaid",role:"alert",children:[V("p",{className:"local-dimensions-hubv2-oempty-title",children:e.hubplans_templatefailed}),V("p",{className:"local-dimensions-hubv2-oempty-text",children:e.hubplans_failed_text})]}),te("button",{type:"button",className:"btn btn-outline-secondary","aria-disabled":t?!0:void 0,onClick:t?void 0:n,children:[t?V("span",{className:"spinner-border spinner-border-sm me-1","aria-hidden":"true"}):V("i",{className:"fa fa-rotate-right me-1","aria-hidden":"true"}),e.hubv2_insights_retry]})]}),Nv=({labels:e,drawn:{detail:t,busy:n}})=>{let{template:{visible:o,past:r},counts:s}=t,a=r&&s.active>0;return o&&!r&&!n?null:te("span",{className:"local-dimensions-plans-statuses",children:[o?null:te("span",{className:"local-dimensions-hubv2-status",children:[V("i",{className:"fa fa-eye-slash","aria-hidden":"true"}),e.hubplans_hidden]}),r&&!a?V("span",{className:"local-dimensions-hubv2-status",children:e.hubplans_ended_label}):null,a?te("span",{className:"local-dimensions-hubv2-status local-dimensions-hubv2-status--warning",children:[V("i",{className:"fa fa-triangle-exclamation","aria-hidden":"true"}),e.hubplans_late_label]}):null,n?V("span",{className:"spinner-border spinner-border-sm","aria-hidden":"true"}):null]})},Tv=e=>{let{labels:t,plans:n,name:o,menu:r,stacked:s,actions:a,drawn:l,item:i,run:c,titleid:d}=e,{detail:{template:m},waiting:u}=l,p=Rn(m.bgcolor),h=D(t.hubv2_actionsof,m.shortname);return te("div",{className:"local-dimensions-plans-title",children:[te("div",{className:"local-dimensions-plans-titlehead",children:[s?V(Ac,{labels:t,onBack:a.out}):null,p.style?V("span",{className:`${p.className} local-dimensions-plans-tband`,style:p.style,"aria-hidden":"true"}):null,te("div",{className:"local-dimensions-plans-titlewords",children:[V("h3",{ref:o,id:d,tabIndex:-1,className:"local-dimensions-plans-tname",onClick:()=>{u||n.describe(null)},children:m.shortname}),V(Nv,{labels:t,drawn:l})]})]}),te("div",{className:"local-dimensions-plans-titletools",children:[!s&&be("edit",i)==="enabled"?te("button",{type:"button",className:"btn btn-outline-secondary btn-sm","data-action":"edit-template","aria-disabled":u?!0:void 0,onClick:()=>c("edit"),children:[V("i",{className:"fa fa-pen me-1","aria-hidden":"true"}),t.hubplans_edit]}):null,$e(t,i).length>0?V("button",{type:"button","data-action":"template-menu",className:"local-dimensions-hubv2-iconbtn local-dimensions-tip local-dimensions-tip-bottom","aria-label":h,"data-dim-tip":t.hubv2_moreactions,"aria-haspopup":"menu","aria-expanded":r?.kind==="template"&&r.id===m.id,"aria-disabled":u?!0:void 0,onClick:f=>{u||a.menu({kind:"template",id:m.id,anchor:f.currentTarget})},children:V("i",{className:"fa fa-ellipsis-vertical","aria-hidden":"true"})}):null]})]})},Lv=({labels:e,drawn:{detail:t,waiting:n},item:o,run:r})=>te(To,{children:[te("div",{className:"local-dimensions-plans-heading",children:[te("h4",{className:"local-dimensions-plans-headingwords",children:[e["core_competency:competencies"]," ",V("span",{className:"local-dimensions-hubv2-count",children:t.competencies.length})]}),be("people",o)==="enabled"?te("button",{type:"button",className:"local-dimensions-hubv2-quiet","data-action":"people","aria-haspopup":"dialog","aria-disabled":n?!0:void 0,onClick:()=>r("people"),children:[e.hubplans_people,V("i",{className:"fa-regular fa-window-maximize","aria-hidden":"true"})]}):null]}),t.competencies.length>0&&be("addcompetencies",o)==="enabled"?V("div",{className:"local-dimensions-plans-adds",children:te("button",{type:"button",className:"btn btn-outline-secondary btn-sm","data-action":"add-competencies","aria-haspopup":"dialog","aria-disabled":n?!0:void 0,onClick:()=>r("addcompetencies"),children:[V("i",{className:"fa fa-plus me-1","aria-hidden":"true"}),e.hubplans_add]})}):null]}),Mv=({labels:e,drawn:{waiting:t},item:n,run:o})=>te("div",{className:"local-dimensions-hubv2-oempty","data-region":"template-empty",children:[V("span",{className:"local-dimensions-hubv2-oempty-icon","aria-hidden":"true",children:V("i",{className:"fa fa-list-check"})}),V("p",{className:"local-dimensions-hubv2-oempty-title",children:e.central_plans_nocompetencies}),be("addcompetencies",n)==="enabled"?te("button",{type:"button",className:"btn btn-primary","data-action":"add-competencies","aria-haspopup":"dialog","aria-disabled":t?!0:void 0,onClick:()=>o("addcompetencies"),children:[V("i",{className:"fa fa-plus me-1","aria-hidden":"true"}),e.hubplans_addcompetencies]}):null]}),Cv=e=>{let{labels:t,state:n,plans:o,stop:r,pane:s,menu:a,coarse:l,rtl:i,actions:c,order:d,onGoing:m,drawn:u}=e,{detail:p,waiting:h}=u,f=uc(p.competencies),y=(_,b)=>{!h&&be(_,Be(p,b))==="enabled"&&c.competency(_,b)},R=_=>{h||o.describe(_)},S=Cc({labels:t,drawn:u,pane:s,rtl:i,order:d,describe:R}),w=S.dragged!==null,x=V(cc,{indent:Ev,boxed:!1}),L=(_,b,g)=>{h||c.menu({kind:"competency",id:_,anchor:b,...g?{at:g}:{}})},O=_=>{let b=_.target.closest('[role="treeitem"]'),g=qt(_,"competencies",i);if(!b||g==="undo"||g==="keys")return;if(g===null){r.walk(_);return}_.preventDefault();let k=Number(b.dataset.key);g==="select"?R(k):g==="menu"?L(k,b):g==="out"?(_.key==="Escape"&&(_.stopPropagation(),o.describe(null)),c.out()):g!=="held"&&g!=="into"&&y(g,k)},H=te("div",{ref:s,role:"tree","aria-label":D(t.hubplans_competencies,p.template.shortname),className:Pv[w?"dragging":"still"],onFocus:r.onFocus,onBlur:r.onBlur,onKeyDown:O,children:[S.line===-1?x:null,p.competencies.map((_,b)=>{let{id:g}=_;return te(wv,{children:[V(dc,{labels:t,competency:_,foreign:_.frameworkid!==f,item:Be(p,g),selected:n.competency===g,active:r.active===g,usable:!h,menuopen:a?.kind==="competency"&&a.id===g,coarse:l,rtl:i,grips:S.offered,dragging:w,inhand:S.dragged===g,onGrab:S.press,onPress:R,onDouble:()=>y(Nt.competencies,g),onContext:(k,N)=>{N.preventDefault();let{left:A,top:E}=N.currentTarget.getBoundingClientRect();N.currentTarget.focus({preventScroll:!0}),L(k,N.currentTarget,{x:N.clientX-A,y:N.clientY-E})},onTool:(k,N,A)=>{A.currentTarget.closest('[role="treeitem"]')?.focus({preventScroll:!0}),N==="menu"?L(k,A.currentTarget):(N==="remove"&&m(A),y(N,k))}}),S.line===b?x:null]},g)})]});return te(To,{children:[H,S.layer]})},Av=e=>{let{labels:t,state:n,plans:o,name:r,stacked:s,actions:a}=e,l=kv(),i=pe(n),c=rs(n),d=n.detail.status==="reading"||!i&&!c&&n.list.status==="reading",m=Ye(d?t.hubplans_loading:""),u=it(y=>y.closest('[role="treeitem"]')?null:r.current),p=i&&!(i.waiting&&(c||s))?i:null,h=y=>{p&&!p.waiting&&a.template(y,p.detail.template.id)},f=p&&{...e,drawn:p,item:Je(p.detail.template,p.detail),run:h};return te("section",{className:"local-dimensions-plans-work","data-region":"template","aria-busy":m!==""&&p?!0:void 0,...f?{"aria-labelledby":l}:{"aria-label":t.hubplans_about},...u,children:[V("p",{className:"visually-hidden",role:"status",children:m}),f?te(To,{children:[V(Tv,{...f,titleid:l}),c?te("div",{className:"local-dimensions-hubv2-failed local-dimensions-plans-stale",role:"status",children:[V("p",{className:"mb-0",children:t.hubplans_templatefailed}),V("button",{type:"button",className:"local-dimensions-hubv2-quiet",onClick:o.retry,children:t.hubv2_insights_retry})]}):null,V(Lv,{...f}),p.detail.competencies.length>0?V(Cv,{...f}):V(Mv,{...f})]}):te(To,{children:[s?V("div",{className:"local-dimensions-plans-titlehead local-dimensions-plans-titlealone",children:V(Ac,{labels:t,onBack:a.out})}):null,c?V(Sv,{labels:t,asking:d,onRetry:o.retry}):null,d&&!c?V(Rv,{}):null]})]})},Oc=Av;import{Fragment as Iv,jsx as He,jsxs as Lo}from"react/jsx-runtime";var ss="local-dimensions-plans-panel",Hc=({labels:e,buttonRef:t,onShow:n})=>He("div",{className:"local-dimensions-hubv2-rail",children:He("button",{ref:t,type:"button","data-action":"show-panel",className:"local-dimensions-hubv2-iconbtn local-dimensions-tip local-dimensions-tip-bottom","aria-label":e.hubv2_panel_show,"data-dim-tip":e.hubv2_panel_show,onClick:n,children:He("i",{className:"fa fa-angles-left local-dimensions-hubv2-chevron","aria-hidden":"true"})})}),Ov=e=>{let{labels:t,state:n,nameRef:o}=e;return Lo(Iv,{children:[He("div",{className:"local-dimensions-hubv2-sec local-dimensions-hubv2-head local-dimensions-hubv2-head--joined",children:Lo("div",{className:"local-dimensions-hubv2-head-top",children:[He("h3",{ref:o,tabIndex:-1,className:"local-dimensions-hubv2-kicker local-dimensions-plans-kicker",children:t.hubplans_about}),He(Pn,{...e})]})}),n.detail.status==="reading"||n.list.status==="reading"?Lo("div",{className:"local-dimensions-plans-panelsk local-dimensions-sk","aria-hidden":"true","aria-busy":"true",children:[He("span",{className:"local-dimensions-sk-block local-dimensions-hubv2-sk-line"}),He("span",{className:"local-dimensions-sk-block"}),He("span",{className:"local-dimensions-sk-block local-dimensions-hubv2-sk-line"})]}):null]})},Hv=e=>{let{labels:t,state:n}=e,o=pe(n),r=rs(n),s=o&&!(o.waiting&&r)?o.detail:null,a=s?.competencies.findIndex(({id:l})=>l===n.competency)??-1;return Lo("aside",{id:ss,className:"local-dimensions-hubv2-panel","data-region":"panel","aria-label":s?.competencies[a]?.shortname??s?.template.shortname??t.hubplans_about,children:[s&&a>=0?He(ic,{...e,detail:s,at:a}):null,s&&a<0?He(lc,{...e,detail:s,usable:!o?.waiting}):null,s?null:He(Ov,{...e})]})},Ic=Hv;import{useCallback as $c,useId as Dv,useRef as qc,useState as Fv}from"react";var Mo=e=>Ke("local_dimensions_list_templates",e),Dc=e=>Ke("local_dimensions_search_templates",e),Co=(e,t)=>Ke("local_dimensions_get_template",{templateid:e,contextid:t}),Fc=(e,t)=>Ke("local_dimensions_set_template_visibility",{templateid:e,visible:t}),Kc=e=>Ke("local_dimensions_duplicate_template",{templateid:e}),Uc=(e,t,{after:n,before:o},r)=>Ke("local_dimensions_place_template_competency",{templateid:e,competencyid:t,afterid:n,beforeid:o,expected:r.join()}),Wc=(e,t)=>Ke("local_dimensions_remove_template_competencies",{templateid:e,competencyids:[t]}),Bc=(e,t,{after:n,before:o})=>Ke("local_dimensions_add_template_competencies",{templateid:e,competencyids:[t],afterid:n,beforeid:o});import{jsx as as,jsxs as Uv}from"react/jsx-runtime";var Gc=({managestemplates:e,contextid:t})=>e===!0&&t!==void 0,Kv=async({sitecontextid:e,offershidden:t})=>{if(e!==null)return"ask";let n=await X("categories",an("",t)).catch(()=>null),o=(n??[]).filter(Gc);return n===null||n.length>=xt||o.length>1?"ask":o[0]?.contextid??"none"},Vc=e=>{let{labels:t,sitecontextid:n,offershidden:o,rtl:r}=e,[s,a]=Fv(null),l=Dv(),i=qc({host:e,asked:s});i.current={host:e,asked:s};let c=qc(!1),d=$c(()=>a(null),[]),m=$c((f,y)=>{let{host:R,asked:S}=i.current;if(!c.current){if(S!==null){a(null);return}if(y.focus(),R.scope.kind!=="whole"){R.onPlace(f,fe(R.scope));return}c.current=!0,Kv(R).then(w=>{if(c.current=!1,!y.isConnected||!Ne(y,document.activeElement))return null;let{onAsk:x,onPlace:L,onNowhere:O}=i.current.host;return w==="ask"?(x(),a({what:f,button:y})):w==="none"?O():L(f,w),null}).catch(U)}},[]),u=f=>{let y=f.type==="system"?n:f.category.contextid;a(null),s?.button.focus(),s&&y!==null&&y!==void 0&&e.onPlace(s.what,y)},h=s?as($n,{labels:t,context:{type:"coursecat",id:0,name:"",path:"",hidden:!1,locked:!1,needscategory:!0,cansystem:n!==null,offershidden:o},id:l,anchor:s.button,rtl:r,noun:"templates",offers:Gc,title:`${t.hubplans_new_where} ${t.hubplans_new_where_note}`,intro:Uv("div",{className:"local-dimensions-plans-where","aria-hidden":"true",children:[as("p",{className:"local-dimensions-plans-wheretitle",children:t.hubplans_new_where}),as("p",{className:"local-dimensions-plans-wherenote",children:t.hubplans_new_where_note})]}),onClose:d,onChoose:u}):null;return{ask:m,open:s!==null,close:d,layer:h}};import{useEffect as Vv,useId as is,useRef as ls,useState as Xc}from"react";import{useCallback as jc,useEffect as Wv,useRef as Bv,useState as zc}from"react";var $v=300,qv=2,Yc={status:"idle",found:null},Gv=e=>e!==null&&e.templates.length+e.competencies.length>0,Qc=({scope:e,withhidden:t},n)=>{let[o,r]=zc(Yc),[s,a]=zc(0),l=Bv(null),i=n.trim(),c=fe(e),d=e.kind==="locked";Wv(()=>{if(l.current=null,[...i].length<qv){r(Yc);return}let h=!1;r(({found:y})=>({status:"waiting",found:Gv(y)?y:null}));let f=window.setTimeout(()=>{X("plansearch",Dc({contextid:c,children:d,query:i,showhidden:t})).then(y=>{if(!h){let R={...y,query:i};r({status:"found",found:R});let S=l.current;l.current=null,S?.(R)}return null},y=>(h||(r({status:"failed",found:null}),Se(y)&&U(y)),null)).catch(U)},$v);return()=>{h=!0,window.clearTimeout(f)}},[i,c,d,t,s]);let m=jc(()=>a(h=>h+1),[]),u=jc(()=>{l.current=null},[]);return{...o,again:m,enter:h=>{o.status==="found"&&o.found?.query===i?h(o.found):o.status==="waiting"&&(l.current=h)},leave:u}};import{Fragment as zv,jsx as se,jsxs as Lt}from"react/jsx-runtime";var Jc=({title:e,hits:t,word:n,onChoose:o})=>{let r=is();return t.length===0?null:Lt(zv,{children:[se("p",{id:r,className:"local-dimensions-plans-hitshead",children:e}),se("ul",{"aria-labelledby":r,className:"list-unstyled mb-0",children:t.map(s=>se("li",{children:Lt("button",{type:"button",className:"local-dimensions-hubv2-search-hit local-dimensions-plans-hit",onClick:a=>o(s,a.detail===0),children:[se(Mr,{colour:s.colour}),se("bdi",{className:"local-dimensions-plans-hitname",children:s.name}),s.hidden?Lt("span",{className:"local-dimensions-hubv2-status",children:[se("i",{className:"fa fa-eye-slash","aria-hidden":"true"}),n]}):null,s.note?se("bdi",{className:"local-dimensions-plans-hitnote",children:s.note}):null]})},s.key))})]})},Zc=({templates:e,moretemplates:t,competencies:n,morecompetencies:o})=>e.length+t+n.length+o,jv=e=>{let{labels:t,asked:n,fieldRef:o,onTemplate:r,onCompetency:s,onShowHidden:a,done:l}=e,[i,c]=Xc(""),[d,m]=Xc(!1),u=is(),p=is(),h=ls(null),f=ls(null),y=Qc(n,i),{status:R,found:S}=y,w=R==="waiting",x=Ye(w?t.hubv2_search_waiting:""),L=d&&R!=="idle",O=()=>{m(!1),y.leave()},H=ls(O);H.current=O,Vv(()=>{if(!L)return;let T=I=>{h.current?.contains(I.target)||H.current()};return document.addEventListener("pointerdown",T,!0),()=>document.removeEventListener("pointerdown",T,!0)},[L]);let _=()=>document.getElementById(u)?.focus(),b=(T,I)=>{I&&_(),O(),l?.(),T.kind==="template"?r(T.of.id):s({id:T.of.id,name:T.of.shortname})},g=T=>(T?.templates??[]).map(I=>({key:`t${I.id}`,name:I.shortname,note:I.idnumber,colour:I.bgcolor,hidden:!I.visible,of:I,kind:"template"})),k=T=>(T?.competencies??[]).map(I=>({key:`c${I.id}`,name:I.shortname,note:Q(t,"hubplans_count",I.templatecount),colour:I.bgcolor,hidden:!1,of:I,kind:"competency"})),N=T=>{T.key==="Escape"&&L?(T.preventDefault(),T.stopPropagation(),O()):T.key==="ArrowDown"&&L?(T.preventDefault(),f.current?.querySelector("button")?.focus()):T.key==="Enter"&&(T.preventDefault(),tt(T)||y.enter(I=>{let j=[...g(I),...k(I)][0];j&&b(j,!1)}))},A=T=>{if(tt(T))return;let I=[...f.current?.querySelectorAll("button")??[]],j=I.indexOf(document.activeElement);if(T.key==="ArrowDown"||T.key==="ArrowUp"){T.preventDefault();let Z=T.key==="ArrowDown"?Math.min(j+1,I.length-1):j-1;(Z<0?document.getElementById(u):I[Z])?.focus()}else T.key==="Escape"&&(T.preventDefault(),T.stopPropagation(),_(),O())},E=T=>{T.relatedTarget&&!h.current?.contains(T.relatedTarget)&&O()},v=S?[...S.moretemplates>0?[Q(t,"hubplans_count",S.moretemplates)]:[],...S.morecompetencies>0?[Q(t,"hubv2_competencies",S.morecompetencies)]:[]].join(", "):"",P=S&&!n.withhidden?S.hiddenmatching:0,M=R==="found"&&S!==null&&Zc(S)===0,C=()=>w?x:R==="failed"?t.hubv2_search_failed:R==="found"&&S?[Q(t,"hubv2_searchresults",Zc(S)),...P>0?[Q(t,"hubplans_search_hidden",P)]:[]].join(", "):"",F=(T,I,j,Z)=>Lt("div",{className:"local-dimensions-hubv2-oempty","data-region":"search-empty",children:[se("span",{className:"local-dimensions-hubv2-oempty-icon","aria-hidden":"true",children:se("i",{className:`fa ${T}`})}),se("p",{className:"local-dimensions-hubv2-oempty-title",children:I}),M?se("p",{className:"local-dimensions-hubv2-oempty-text",children:t.hubv2_search_nonehelp}):null,se("button",{type:"button",className:"btn btn-sm btn-outline-secondary",onClick:()=>{_(),Z()},children:j})]});return Lt("div",{ref:h,className:"local-dimensions-hubv2-search",onBlur:E,children:[se("label",{className:"visually-hidden",htmlFor:u,children:t.hubplans_search}),w?se("span",{className:"local-dimensions-hubv2-search-spin","aria-hidden":"true",children:se("span",{className:"spinner-border spinner-border-sm"})}):se("i",{className:"fa fa-magnifying-glass local-dimensions-hubv2-search-icon","aria-hidden":"true"}),se("input",{ref:o,id:u,type:"search",className:"local-dimensions-hubv2-search-field",autoComplete:"off",placeholder:t.hubplans_search,value:i,"aria-expanded":L,"aria-controls":p,onChange:T=>{m(!0),c(T.target.value)},onFocus:()=>m(!0),onKeyDown:N}),se("div",{className:"visually-hidden","aria-live":"polite",children:C()}),L?Lt("div",{ref:f,id:p,onKeyDown:A,className:"local-dimensions-hubv2-search-results local-dimensions-plans-results",children:[R==="failed"?F("fa-triangle-exclamation",t.hubv2_search_failed,t.hubv2_insights_retry,y.again):null,w&&S===null?se("p",{className:"local-dimensions-hubv2-search-wait",children:t.hubv2_search_waiting}):null,M?F("fa-magnifying-glass",D(t.hubplans_search_none,S.query),t.hubv2_search_clear,()=>c("")):null,se(Jc,{title:t.hubplans_search_templates,hits:g(S),word:t.hubplans_hidden,onChoose:b}),se(Jc,{title:t.hubplans_search_competencies,hits:k(S),word:"",onChoose:b}),v?se("p",{className:"local-dimensions-plans-hitshead",children:D(t.hubplans_search_morefound,v)}):null,P>0?Lt("button",{type:"button",className:"local-dimensions-hubv2-search-hit local-dimensions-plans-hit",onClick:()=>{_(),a()},children:[se("i",{className:"fa fa-eye-slash local-dimensions-plans-hiticon","aria-hidden":"true"}),se("span",{className:"local-dimensions-plans-hitname",children:Q(t,"hubplans_search_hidden",P)}),se("span",{className:"local-dimensions-plans-hitnote",children:t.hubplans_show})]}):null]}):null]})},eu=jv;import{useMemo as Yv,useRef as Qv}from"react";var Xv=e=>{let t=(o,r)=>{let{windows:s}=e();s.withTemplate(o,({template:a,links:l})=>{s.open(`people ${o}`,i=>i.manageParticipants({templateid:o,templatename:a.shortname,contextid:a.contextid,tab:r,rights:{...l,canmanageenrol:a.canmanage}})).catch(U)})},n=(o,r,s)=>{let{plans:a,windows:l,order:i,onPosition:c,onFilter:d}=e(),{id:m,shortname:u,frameworkid:p}=s,h=r.template.id;switch(o){case"moveup":case"movedown":i.step(m,o==="moveup"?-1:1);return;case"moveto":c({templateid:h,id:m,name:u});return;case"editcompetency":l.open(`competency ${m}`,f=>f.openCompetency({templateid:h,competencyid:m,frameworkid:p})).catch(U);return;case"using":a.filterBy({id:m,name:u}),d();return;case"remove":i.remove(m)}};return{template:(o,r)=>{let{plans:s,windows:a,exports:l,writes:i,setVisible:c}=e(),{id:d,shortname:m}=r;switch(o){case"edit":{let u=s.token();a.open(`edit ${d}`,p=>p.openTemplate({templateid:d,token:u})).catch(U);return}case"addcompetencies":a.withTemplate(d,({template:{contextid:u},competencies:p})=>{a.open(`add ${d}`,h=>h.addCompetencies({templateid:d,contextid:u,excludeids:p.map(f=>f.id)})).catch(U)});return;case"people":case"courses":t(d,o==="people"?"cohorts":"enrol");return;case"hide":case"show":c({id:d,name:m},o==="show");return;case"duplicate":i.duplicate(d);return;case"export":l.one(r);return;case"delete":a.open(`delete ${d}`,u=>u.deleteTemplate({templateid:d,name:m})).catch(U)}},competency:(o,r)=>{let s=pe(e().plans.now()),a=s?.detail.competencies.find(l=>l.id===r);s&&!s.waiting&&a&&n(o,s.detail,a)}}},tu=e=>{let t=Qv(e);return t.current=e,Yv(()=>Xv(()=>t.current),[])};import{useEffect as Zv,useRef as e_}from"react";var Jv=async({plans:e,list:t},n)=>{e.select(n);let o=e.token();await e.arrive(n,o,e.now().list.rows.some(r=>r.id===n)),await e.listed(),e.now().serial===o&&t.bring(n,e.askedAt(o))},Ao=async(e,{id:t,token:n,filtered:o,words:r})=>{let{labels:s,plans:a,notice:l,list:i}=e,c=a.askedAt(n),{chosen:d,outcome:m}=await a.arrive(t,n,o),u=()=>d&&a.now().serial===n,p=()=>{Jv(e,t).catch(U)},h=()=>i.focus(t);m.kind==="read"&&l.tell({text:r(m.detail.template.shortname),back:h,...u()?{}:{way:{word:s.hubplans_showit,go:p}}}),await a.listed(),m.kind!=="gone"&&u()&&i.bring(t,c)};var nu="local_dimensions:plans-changed",t_=(e,{what:t,templateid:n,created:o,token:r})=>{let{labels:s,plans:a,notice:l,list:i,competencies:c}=e,d=a.now().detail.id;switch(l.end(),t){case"saved":if(o){Ao(e,{id:n,token:r??-1,filtered:!1,words:m=>D(s.hubplans_created,m)}).catch(U);return}a.readList(),n===d&&a.readTemplate(d).catch(U);return;case"deleted":i.rescue(),a.remove(n);return;case"imported":a.refresh();return;case"competencies":case"competency":c.rescue(),a.readTemplate(n).catch(U);return;case"people":a.readTemplate(n).catch(U)}},ou=e=>{let t=e_(e);t.current=e,Zv(()=>{let n=o=>t_(t.current,o.detail);return document.addEventListener(nu,n),()=>document.removeEventListener(nu,n)},[])};import{useMemo as ru,useRef as su,useState as n_}from"react";var Oo=1e3,o_=async e=>{let{asked:{scope:t,has:n,withhidden:o,sort:r},currentid:s}=e,a=new Map(e.rows.map(c=>[c.id,c])),l=Wt(e),i=We(e);for(;i>0&&a.size<Oo;){let c=await Mo({contextid:fe(t),children:t.kind==="locked",competencyids:n.map(({id:d})=>d).join(),showhidden:o,sort:r,currentid:s,limitfrom:l,limitnum:lo});c.items.forEach(d=>a.set(d.id,d)),l+=c.items.length,i=c.items.length===0?0:c.total-l}return[...a.values()]},au=e=>{let t=su(e);t.current=e;let[n,o]=n_(!1),r=su(!1),s=ru(()=>{let a=(i,c)=>{let{plans:d,windows:m}=t.current;m.open("export",u=>u.exportTemplates({contextid:fe(d.now().list.asked.scope)||(i[0]?.contextid??0),templates:i.map(({id:p,shortname:h,idnumber:f})=>({id:p,name:h,idnumber:f})),selectedids:c})).catch(U)},l=async()=>{let{plans:i,notice:c,windows:d,labels:m,say:u}=t.current,{list:p}=i.now(),h=document.activeElement;u(m.hubplans_reading);let f=await o_(p),y=()=>{a(f.slice(0,Oo),[]),p.total>Oo&&c.tell({text:D(m.hubplans_exportlimit,Oo.toLocaleString(document.documentElement.lang||void 0))})};d.waits(h)?y():c.tell({text:m.hubplans_exportready,way:{word:m.hubplans_exportlist,go:y}})};return{all:()=>{let{plans:i,notice:c,labels:d}=t.current,{list:m}=i.now();if(!r.current){if(We(m)===0){a(m.rows,[]);return}r.current=!0,o(!0),X("planexport",l()).catch(u=>{Se(u)?U(u):c.tell({text:d.hubplans_failed,failed:!0})}).finally(()=>{r.current=!1,o(!1)})}},one:i=>{let{rows:c}=t.current.plans.now().list;a(c.some(({id:d})=>d===i.id)?c:[i,...c],[i.id])}}},[]);return ru(()=>({reading:n,...s}),[n,s])};import{useEffect as lu,useRef as r_}from"react";var iu=["wheel","touchstart","pointerdown","keydown","focusin"],cu=({list:e,open:t,rows:n})=>{let o=r_(!1);lu(()=>{let r=()=>{o.current=!0},s={capture:!0,passive:!0};return iu.forEach(a=>window.addEventListener(a,r,s)),()=>iu.forEach(a=>window.removeEventListener(a,r,s))},[]),lu(()=>{if(o.current||n===0)return;o.current=!0;let r=e.current?.querySelector(`[role="treeitem"][data-key="${t}"]`),s=e.current?.parentElement;r&&s&&Al(s,r,0,"never")})};import{useEffect as s_,useRef as uu}from"react";var a_='[data-region="move-toast"], [data-region="panel"], [data-region="peek"], [data-region="template"], [data-region="plans-list"]',du=({place:e,onRegion:t,alone:n,words:o})=>{let r=uu(""),s=it(()=>(e(r.current),null)),a=uu(n);return s_(()=>{n&&!a.current&&Ne(null,document.activeElement)&&o.current?.focus(),a.current=n},[n,o]),{...s,onFocus:l=>{r.current=l.target.closest(a_)?.dataset.region??"",t(r.current),s.onFocus(l)}}};import{useEffect as l_,useMemo as mu,useRef as pu,useState as i_}from"react";var bu=(e,t)=>{let[n,o]=i_(null),r=pu(null),s=mu(()=>{let l=i=>{r.current=i,o(i)};return{open:i=>{t.current(),l(i)},close:i=>{r.current!==null&&(i===void 0||r.current.kind===i)&&l(null)},isOpen:()=>r.current!==null}},[t]),a=pu(e);return l_(()=>{a.current!==e&&(a.current=e,["bar","list","work"].forEach(s.close))},[e,s]),mu(()=>({layer:n,...s}),[n,s])};import{useEffect as c_,useState as u_}from"react";var fu="--local-dimensions-hubv2-floats",d_=150,[m_,p_,Ho]=[176,112,16],b_=128,h_=8,f_='a[href], button, [role="button"], summary',v_=e=>{let t=e;for(;t&&window.getComputedStyle(t).position!=="fixed";)t=t.parentElement;return t!==null&&t.offsetWidth<=b_},hu=(e,t)=>{let{left:n,right:o}=e.getBoundingClientRect(),r=new Set;for(let a=Ho/2;a<p_;a+=Ho)for(let l=Ho/2;l<m_;l+=Ho){let c=document.elementFromPoint?.(t?n+a:o-a,window.innerHeight-l)?.closest(f_);c&&r.add(c)}let s=[...r].filter(v_).map(a=>{let l=a.getBoundingClientRect();return Math.ceil(t?l.right-n:o-l.left)+h_});return Math.max(0,...s)},vu=(e,t,n,o)=>{let[r,s]=u_(0);return c_(()=>{let a=e.current;if(!t||!a)return;let l=0,i=()=>{window.clearTimeout(l),l=window.setTimeout(()=>{let c=hu(a,o);s(d=>Math.max(d,c))},d_)};return s(hu(a,o)),i(),window.addEventListener("scroll",i,{passive:!0}),window.addEventListener("resize",i),()=>{window.clearTimeout(l),window.removeEventListener("scroll",i),window.removeEventListener("resize",i)}},[e,t,n,o]),t?r:0};var Sn={list:"--local-dimensions-hubv2-outline-width",panel:"--local-dimensions-hubv2-panel-width",message:"--local-dimensions-hubv2-messagefoot",foot:"--local-dimensions-hubv2-coverroom",sitebar:"--local-dimensions-hubv2-sitebar"},__=({stacked:e,expanded:t,turned:n,whole:o})=>["local-dimensions-hubv2-layout local-dimensions-hubv2-layout-both local-dimensions-plans",e?"local-dimensions-hubv2-stacked":"",t?"local-dimensions-hubv2-expanded":"",n?"local-dimensions-plans-turned":"",o?"local-dimensions-plans-whole":""].filter(r=>r!=="").join(" "),_u=e=>{let{root:t,width:n,rtl:o,stacked:r,expanded:s,panes:a,footroom:l}=e,i=Dl(r,s,n),c=vu(t,r,n,o);return{className:__(e),style:{[Sn.list]:`${a.outline.width}px`,[Sn.panel]:`${a.panel.width}px`,[Sn.message]:`calc(0.5rem + ${l}px)`,[Sn.foot]:`${l}px`,[Sn.sitebar]:`${i}px`,[fu]:`${c}px`}}};import{useCallback as cs,useEffect as g_,useLayoutEffect as y_,useRef as us,useState as ds}from"react";var gu="local_dimensions_plans_turned",w_='[data-action="back-to-list"]',k_='[data-region="template"]',x_=()=>{try{return Number(window.sessionStorage.getItem(gu))||ee}catch{return ee}},E_=e=>{try{window.sessionStorage.setItem(gu,String(e))}catch{}},yu=e=>{let{stacked:t,open:n}=e,o=us(e);o.current=e;let[r,s]=ds(x_),[a,l]=ds(!1),i=us(r===n?"template":"list"),[c,d]=ds(t);c!==t?(d(t),t&&s(i.current==="template"?n:ee)):t&&r!==ee&&r!==n&&s(ee);let m=t&&n!==ee&&r===n,u=us(m);return g_(()=>{t&&E_(m?n:ee),m||l(!1)},[t,m,n]),y_(()=>{if(u.current===m)return;u.current=m;let{root:{current:p},name:h,list:f,open:y}=o.current;if(!t||!p)return;if(!m){f.bring(y,null);return}let R=oo(p),S=p.getBoundingClientRect().top-(p.contains(R)?0:vn());p.contains(R)?R.scrollTo?.({top:0,behavior:"instant"}):S<0&&R.scrollBy?.({top:S,behavior:"instant"}),p.querySelector(k_)?.contains(document.activeElement)||(h.current??p.querySelector(w_))?.focus({preventScroll:!0})},[m,t]),{turned:m,sheet:a&&m,setSheet:l,toTemplate:cs(p=>{i.current="template",o.current.stacked&&s(p)},[]),toList:cs(()=>{i.current="list",s(ee)},[]),actIn:cs(p=>{i.current=p},[])}};import{useEffect as P_,useMemo as wu,useRef as Nn,useState as R_}from"react";var ku=e=>{if(!e?.failed)return e?.standing??[];let{serial:t,text:n,said:o}=e;return[...e.standing.filter(r=>r.said!==o),{serial:t,text:n,said:o,flight:null}]},Io=({standing:e})=>{let t=e[e.length-1];return t?{...t,failed:!0,undo:!1,standing:e.slice(0,-1)}:null},xu=e=>{let[t,n]=R_(null),o=Nn(null),r=Nn(null),s=Nn(0),a=Nn(0),l=Nn(e);P_(()=>{l.current=e});let i=wu(()=>{let c=u=>{o.current=u,n(u)},d=u=>{let p=o.current;r.current=null,c(Io(p)),p.notice?.back(),u()},m=()=>o.current?.notice?.undo??null;return{tell:({text:u,more:p,failed:h=!1,undo:f,way:y,back:R=()=>{}})=>{let S=p?`${u} ${p}`:u;return r.current=y?.go??null,c({text:u,said:S,failed:h,whole:!0,serial:++s.current,flight:null,undo:f!==void 0||y!==void 0,notice:{undo:f??null,back:R,...y?{way:y.word}:{}},standing:ku(o.current)}),l.current(S),s.current},forget:u=>{let{current:p}=o;p?.serial===u?c(Io(p)):p?.standing.some(h=>h.serial===u)&&c({...p,standing:p.standing.filter(h=>h.serial!==u)})},wait:u=>{r.current=null,c({text:u,said:u,failed:!1,going:!0,whole:!0,serial:++s.current,flight:null,undo:!1,standing:ku(o.current)}),l.current(u)},waited:()=>{o.current?.going&&c(Io(o.current))},end:()=>(o.current?.notice&&m()&&c({...o.current,undo:!1,notice:{...o.current.notice,undo:null}}),++a.current),isLast:u=>u===a.current,press:()=>{let u=m()??r.current;u&&d(u)},close:()=>{let u=o.current?.notice?.back;r.current=null,c(null),u?.()},told:()=>{o.current&&(r.current=null,c(Io(o.current)))},undo:()=>{let u=m();return u&&d(u),u!==null}}},[]);return wu(()=>({toast:t,...i}),[t,i])};import{useCallback as ms,useEffect as S_,useRef as ps}from"react";var Eu=e=>{let t=ps(e);t.current=e;let n=ps(null),{plans:{state:o},name:r}=e,{id:s,status:a,detail:l}=o.detail,i=ps(s);S_(()=>{if(a==="reading"||l?.template.id!==s){a==="failed"&&(n.current=null);return}let{labels:d,plans:m,competencies:u,say:p}=t.current,{shortname:h}=l.template,f=document.activeElement;i.current!==s&&(i.current=s,f!==r.current&&f?.getAttribute("data-key")!==String(s)&&p(`${h}, ${Q(d,"hubv2_competencies",l.competencies.length)}`));let y=n.current;if(n.current=null,y?.id!==s||m.now().serial!==y.token)return;let R=l.competencies[0];y.into&&R?u.bring(R.id,y.had):Ne(y.had,f)&&r.current?.focus()},[s,a,l,r]);let c=ms((d,m)=>{let{plans:u,list:p,competencies:h,onChosen:f}=t.current,y=document.activeElement;u.select(d);let{list:{rows:R},detail:{detail:S,status:w}}=u.now(),x=R.some(L=>L.id===d);if(f(d),!m&&x){p.bring(d,y);return}S?.template.id!==d||w!=="ready"?n.current={id:d,token:u.now().serial,had:y,into:m}:m&&S.competencies.length>0?h.bring(S.competencies[0].id,y):t.current.name.current?.focus()},[]);return{show:ms(d=>c(d,!1),[c]),enter:ms(d=>c(d,!0),[c])}};import{useMemo as N_,useRef as T_}from"react";var L_=1e3,M_="template_gone",C_=e=>{let t=0,n=new Map,o=0,r=0,s=()=>{let _=pe(e().plans.now());return _&&!_.waiting?_.detail:null},a=_=>e().plans.now().detail.id===_,l=({templateid:_,id:b})=>()=>e().back(a(_)?b:null),i=(_,b)=>e().notice.tell({...b,back:l(_)}),c=_=>({undo:_,more:D(e().labels.hubv2_undo_key,Ht({key:"Z",mod:!0},It()))}),d=(_,b=null)=>({of:_,serial:++t,turn:e().notice.end(),sent:!1,passed:!1,told:null,move:b}),m=({of:{templateid:_,id:b},serial:g},k)=>e().plans.change({type:"lays",id:_,laid:{serial:g,id:b,...k}}),u=({of:_,serial:b},g)=>e().plans.change({type:"ordered",id:_.templateid,serial:b,order:g}),p=(_,b,g)=>{let{plans:k}=e(),{detail:N}=k.now();N.id===_&&(N.status==="reading"||N.serial!==b||N.detail?.competencies.length!==g)&&k.readTemplate(_).catch(U)},h=async(_,b)=>{u(_,null),_.move&&(_.move.burst.over=!0),b.errorcode!==M_&&U(b),await e().plans.readTemplate(_.of.templateid,!0)},f=async(_,{unknown:b,found:g})=>{if(_.move&&(_.move.burst.doubt=!0),_.passed){u(_,null);return}_.told=i(_.of,{text:b,failed:!0});let k=await e().plans.readTemplate(_.of.templateid,!0);u(_,null),!(k.kind==="lost"||_.passed)&&(e().notice.forget(_.told),k.kind==="read"&&e().notice.isLast(_.turn)&&i(_.of,g(k.detail.competencies.map(({id:N})=>N))))},y=()=>e().notice.wait(e().labels.hubv2_links_saving),R=(_,b)=>{let{plans:g,hold:k=E=>E}=e(),{templateid:N}=_.of,A=async E=>{if(!E()||_.move?.burst.over){u(_,null);return}_.sent=!0;let v=g.now().detail.serial,P=await b.send().then(M=>({answer:M}),M=>({error:M}));"answer"in P?(u(_,P.answer.order),p(N,v,P.answer.order.length),b.landed(P.answer)):Se(P.error)?await h(_,P.error):await f(_,b)};n.set(N,_),o++===0&&(r=window.setTimeout(y,L_)),k(X("planorder",g.laneOf(N).run(A,N))).catch(U).finally(()=>{n.get(N)===_&&n.delete(N),--o===0&&(window.clearTimeout(r),e().notice.waited())})},S=(_,b,g=null)=>{let{labels:k,stop:N}=e(),A=n.get(_.templateid),E=A?.move&&A.of.id===_.id&&!A.move.expected&&!g&&!A.move.burst.over?A:null;if(E?.move&&!E.sent){E.turn=e().notice.end(),E.move.spot=b,m(E,{does:"place",...b}),N.follow(_.id);return}let v=a(_.templateid)?s()?.competencies.map(({id:T})=>T)??[]:[],P=E?.move?.burst??{origin:_n(v,_.id,v.indexOf(_.id)),placed:!1,doubt:!1,over:!1};E&&(E.passed=!0);let M={spot:b,burst:P,expected:g},C=d(_,M);m(C,{does:"place",...b}),a(_.templateid)&&N.follow(_.id);let F=(T,I)=>{let{origin:j}=P,Z=ue(k.hubplans_moved,{name:_.name,at:String(T.indexOf(_.id)+1),of:String(T.length)});return I&&!g&&j&&!wr(T,_.id,j)?{text:Z,...c(()=>S(_,j,T))}:{text:Z}};R(C,{send:()=>Uc(_.templateid,_.id,M.spot,g??[]),unknown:D(k.hubplans_move_unknown,_.name),found:T=>T.includes(_.id)?F(T,!1):{text:D(k.hubplans_notin,_.name)},landed:({status:T,order:I})=>{let{notice:j,plans:Z}=e();P.placed=P.placed||T==="placed",E?.told&&j.forget(E.told),P.doubt&&Z.readTemplate(_.templateid).catch(U),T==="gone"?(P.over=!0,Z.wrote(),i(_,{text:D(k.hubplans_notin,_.name)})):C.passed||(T==="changed"&&!P.placed?i(_,{text:D(k.hubplans_move_changed,_.name),failed:!0}):(P.placed||g)&&j.isLast(C.turn)&&i(_,F(I,!0)))}})},w=(_,b)=>{let{labels:g}=e();return b===0?D(g.hubplans_removed,_):b===1?D(g.hubplans_removed_plans_one,_):ue(g.hubplans_removed_plans,{name:_,count:String(b)})},x=(_,b,g)=>{let{labels:k,stop:N}=e(),A={after:g.afterid,before:g.beforeid},E=d(_),v=document.activeElement;m(E,{does:"put",competency:b,...A}),a(_.templateid)&&N.bring(_.id,v);let P={text:D(k.hubplans_isback,_.name)},M={text:D(k.hubplans_removed,_.name)};R(E,{send:()=>Bc(_.templateid,_.id,A),unknown:D(k.hubplans_putback_unknown,_.name),found:C=>C.includes(_.id)?P:M,landed:({results:[{status:C}],order:F})=>{e().plans.wrote(),C==="hidden"||C==="gone"?i(_,{text:`${M.text} ${k.hubplans_remove_forgood}`,failed:!0}):e().notice.isLast(E.turn)&&i(_,C==="added"&&wr(F,_.id,A)?{text:D(k.hubplans_putback,_.name)}:P)}})},L=({template:_,counts:{active:b}},g)=>{let{labels:k}=e(),N={templateid:_.id,id:g.id,name:g.shortname},A=d(N);m(A,{does:"remove"}),R(A,{send:()=>Wc(N.templateid,N.id),unknown:D(k.hubplans_remove_unknown,N.name),found:E=>({text:E.includes(N.id)?D(k.hubplans_stillin,N.name):w(N.name,b)}),landed:({removed:[E]})=>{e().plans.wrote(),E?e().notice.isLast(A.turn)&&i(N,{text:w(N.name,b),...g.canputback?c(()=>x(N,g,E)):{}}):i(N,{text:D(k.hubplans_notin,N.name)})}})},O=_=>{let b=s(),g=b?.competencies.find(k=>k.id===_);return b&&g?{detail:b,competency:g}:null},H=(_,b)=>{let g=O(_);g&&S({templateid:g.detail.template.id,id:_,name:g.competency.shortname},b)};return{place:H,step:(_,b)=>{let g=s()?.competencies.map(N=>N.id)??[],k=_n(g,_,g.indexOf(_)+b);k&&H(_,k)},remove:_=>{let{labels:b,ask:g}=e(),k=O(_);if(!k)return;let{detail:N,competency:A}=k;if(A.canputback){L(N,A);return}g({title:b.central_removecompetency,danger:!0,yes:b["core:remove"],body:`${D(b.central_removecompetency_confirm,A.shortname)} ${b.hubplans_remove_forgood}`}).then(E=>{let v=O(_);return E&&v?.detail.template.id===N.template.id&&L(v.detail,v.competency),null}).catch(U)}}},Pu=e=>{let t=T_(e);return t.current=e,N_(()=>C_(()=>t.current),[])};import{useMemo as A_,useRef as Ru}from"react";var O_=({contextid:e,context:{id:t,name:n,path:o,hidden:r}},s)=>s.get(e)??{id:t,name:o||n,ownname:n,hidden:r,frameworkcount:-1,templatecount:-1,contextid:e},Su=({context:e,sitecontextid:t,start:n})=>{let o=Ru(n.asked.scope),r=Ru(new Map);return A_(()=>({scopeOf:s=>{if(s.type==="system")return{kind:"context",contextid:t,context:{...e,type:"system",id:0,name:"",path:"",hidden:!1,needscategory:!1}};let{id:a,ownname:l,name:i,hidden:c,contextid:d}=s.category;return d===void 0?null:(r.current.set(d,s.category),{kind:"context",contextid:d,context:{...e,type:"coursecat",id:a,name:l,path:i,hidden:c,needscategory:!1}})},keep:({detail:{id:s},list:{asked:{scope:a}}})=>{let l=!St(a,o.current);o.current=a;let c=!l||a.kind==="locked"?{templateid:s}:a.kind==="whole"?{templateid:s,whole:!0}:{templateid:s,contexttype:a.context.type,category:a.context.type==="system"?null:O_(a,r.current)};ae("local_dimensions/central/plans").then(d=>d.keepPlace(c)).catch(U)}}),[])};import{useEffect as H_,useMemo as Tu,useRef as I_,useState as D_}from"react";var Nu=(e=()=>{})=>{let t=[],n=[],o=0,r=()=>{if(t.length>0)return;let m=n;n=[],e(),m.forEach(u=>u())},s=m=>{t[0]===m&&(t.shift(),t[0]?.start(),r())};return{run:(m,u)=>new Promise((p,h)=>{let f=o,y=()=>f===o,R=()=>{Promise.resolve().then(()=>m(y)).then(p,h).finally(()=>s(w))},w={id:u,start:R,drop:()=>p(null)};t.push(w),t.length===1&&R()}),busy:()=>t.length>0,holds:m=>t.some(u=>u.id===m),whenEmpty:()=>t.length===0?Promise.resolve():new Promise(m=>{n.push(m)}),empty:()=>{let m=t;o++,t=[],m.forEach(u=>u.drop()),m.length>0&&r()}}};var F_=["invalidcontext","nopermissions"],K_=e=>Se(e)&&F_.includes(String(e.errorcode)),U_=(e,t)=>(t.kind==="whole"?"":t.context.path||t.context.name)||e.hubplans_wholesite,bs=e=>{Se(e)&&U(e)},W_=(e,t)=>{let n=Pr(e().start),o=!0,r=0,s=null,a=ot,l=!1,i=!1,c=Promise.resolve(),d=0,m=new Map,u=new Map,p={token:-1,had:null},h=new Map,f=v=>{let P=n;n=jl(n,v),o&&n!==P&&(t(n),(P.detail.id!==n.detail.id||!St(P.list.asked.scope,n.list.asked.scope))&&e().onKept?.(n))},y=(v,P,M,C)=>Mo({contextid:fe(v.scope),children:v.scope.kind==="locked",competencyids:v.has.map(({id:F})=>F).join(),showhidden:v.withhidden,sort:v.sort,currentid:P,limitfrom:M,limitnum:Math.min(C,lo)}),R=v=>{let P=!St(n.list.asked.scope,v.asked.scope);s=null,l=!1,i=!1,f({type:"listed",list:v});let M=n.detail.id,C=P?zl(n):"there";if(M===ee||C==="not"){let F=io(v);F!==ee?g(F,!0).catch(U):M!==ee&&f({type:"dropped",id:M})}else C==="ask"&&g(M,!0).catch(U)},S=(v,P)=>{let M=n.list.asked;if(i=!1,St(v.scope,M.scope)||!K_(P)){f({type:"liststatus",status:"failed"}),bs(P);return}e().notice.tell({text:D(e().labels.hubplans_refused,U_(e().labels,v.scope)),failed:!0});let C={...v,scope:M.scope};s=null,l||!gn(C,M)?w(C):f({type:"liststatus",status:"ready"})},w=v=>{let P=++r,M=n.detail.id,C=gn(v,n.list.asked)?Math.max(a,n.list.rows.length):ot,F=()=>P===r,T=async()=>{if(await Promise.resolve(),!F())return;let I=xr(v,M,await y(v,M,0,C));for(;F()&&I.rows.length<C&&We(I)>0;){let j=Er(I,await y(I.asked,M,Wt(I),C-I.rows.length));if(!j)break;I=j}F()&&(a=ot,R(I))};s=v,a=C,i=!0,f({type:"liststatus",status:"reading"}),c=X("plans",T()).catch(I=>{F()&&S(v,I)})},x=v=>{l=l||n.list.status==="failed",w({...s??n.list.asked,...v})},L=()=>{l=!0,x({})},O=()=>{i&&L()},H=(v,P)=>{let M=n.list.rows.map(T=>T.id),C=n.detail.id===v;f({type:"dropped",id:v});let F=C?Bt(M,n.list.rows.map(T=>T.id),v):null;F!==null&&g(F,!0).catch(U),P&&e().notice.tell({text:e().labels.hubplans_gone}),C&&F===null&&We(n.list)>0?L():O()},_=async v=>{await Promise.resolve();let{turn:P,quiet:M}=u.get(v);u.delete(v);let C=()=>o&&m.get(v)===P;try{let F=await Co(v,fe(n.list.asked.scope));return F.found?(C()&&(f({type:"rowread",detail:F}),f({type:"opened",serial:P,detail:F})),{kind:"read",detail:F}):(C()&&H(v,!M),{kind:"gone"})}catch(F){return C()&&(f({type:"missed",serial:P}),bs(F)),{kind:"lost"}}},b=(v,P)=>{let M=u.get(v);if(M)return M.quiet=M.quiet&&P,M;let C={turn:++d,quiet:P,answer:X("plan",_(v))};return m.set(v,C.turn),u.set(v,C),C},g=(v,P)=>{let{turn:M,answer:C}=b(v,P);return f({type:"opening",id:v,serial:M}),C},k=(v,P=!1)=>v===n.detail.id?g(v,!1):b(v,!P).answer,N=v=>{ae("local_dimensions/central/preferences").then(P=>P.saveDisplay(v)).catch(U)},A=v=>{f({type:"chose"}),x(v)},E=()=>(s??n.list.asked).has;return{now:()=>n,select:v=>{f({type:"chose"}),f({type:"described",competency:null}),(v!==n.detail.id||n.detail.status==="failed")&&g(v,!1).catch(U)},describe:v=>{f({type:"chose"}),f({type:"described",competency:v})},goTo:v=>A({scope:v}),filterBy:v=>A({has:[...E().filter(({id:P})=>P!==v.id),v].slice(-Gl)}),unfilter:v=>A({has:E().filter(({id:P})=>P!==v)}),showHidden:v=>{A({withhidden:v}),N({plansshowdisabled:v})},sortBy:v=>{A({sort:v}),N({plans:{sort:v}})},more:()=>{let{list:v}=n;if(i||We(v)===0)return;let P=++r;i=!0,a=v.rows.length+ot,f({type:"liststatus",status:"more"}),X("plans",y(v.asked,v.currentid,Wt(v),ot)).then(M=>{if(P!==r)return null;i=!1;let C=Er(n.list,M);return C?(a=ot,f({type:"listed",list:C})):L(),null},M=>(P===r&&(i=!1,f({type:"liststatus",status:"morefailed"}),bs(M)),null)).catch(U)},again:L,retry:()=>{n.detail.id!==ee&&g(n.detail.id,!1).catch(U)},refresh:()=>{L(),n.detail.id!==ee&&g(n.detail.id,!1).catch(U)},token:()=>(p={token:n.serial,had:document.activeElement},n.serial),askedAt:v=>p.token===v?p.had:null,readList:L,readTemplate:k,wrote:O,listed:async()=>{let v=null;for(;v!==c;)v=c,await v},remove:v=>{m.delete(v),H(v,!1),L()},arrive:async(v,P,M)=>{let C=P===n.serial,F=C?g(v,!1):k(v);return l=!0,x(C&&!M?{has:[]}:{}),{chosen:C,outcome:await F}},change:f,laneOf:v=>{let P=h.get(v)??Nu();return h.set(v,P),P},begin:()=>{o=!0;let{start:v,linkgone:P,notice:M,labels:C}=e();P&&(M.tell({text:C.hubplans_linkgone}),e().onKept?.(n)),v.page?n.detail.id===ee&&io(n.list)!==ee&&g(io(n.list),!0).catch(U):x({})},leave:()=>{o=!1,r++,h.forEach(v=>v.empty())}}},Lu=e=>{let t=I_(e);t.current=e;let[n,o]=D_(()=>Pr(e.start)),r=Tu(()=>W_(()=>t.current,o),[]);return H_(()=>(r.begin(),r.leave),[r]),Tu(()=>({...r,state:n}),[r,n])};import{useCallback as Ie,useLayoutEffect as B_,useMemo as $_,useRef as Mt,useState as q_}from"react";var G_=500,hs='[role="treeitem"]',Mu=()=>Ne(null,document.activeElement),V_=(e,t,n)=>{let o=e.indexOf(t??-1),r={ArrowDown:o+1,ArrowUp:o-1,Home:0,End:e.length-1};return e[r[n]]},fs=e=>{let{ids:t,selected:n}=e,o=Mt(e),[r,s]=q_(null),a=Mt(null),l=Mt(null),i=Mt(null),c=Mt(t),d=Mt(null),m=Mt({text:"",when:0}),u=Ie((b,g)=>{a.current=b,l.current=g,s(b)},[]),p=Ie(b=>o.current.pane.current?.querySelector(`${hs}[data-key="${b}"]`)??null,[]),h=Ie(b=>{let g=p(b);return g?.focus(),g!==null},[p]),f=Ie(()=>{let{ids:b,selected:g}=o.current;return[a.current,g].find(k=>k!==null&&b.includes(k))??b[0]??null},[]),y=Ie(b=>{d.current=b()?null:b},[]);B_(()=>{o.current=e;let b=c.current;c.current=e.ids;let g=d.current;if(d.current=null,g?.(),a.current===null||l.current?.isConnected)return;let k=e.ids.includes(a.current)?a.current:Bt(b,e.ids,a.current);(k===null||!Mu()||!h(k))&&u(null,null)});let R=Ie((b,g)=>{let k=p(b);return k?.scrollIntoView({block:"nearest"}),k&&Ne(g,document.activeElement)&&k.focus({preventScroll:!0}),k!==null},[p]),S=Ie((b,g)=>y(()=>R(b,g)),[R,y]),w=Ie(b=>{d.current=R.bind(null,b,null)},[R]),x=Ie(()=>{let b=o.current.ids.find(g=>g===i.current)??f();b!==null&&Mu()&&h(b)},[f,h]),L=Ie(b=>{let{ids:g,nameOf:k}=o.current,N=f();if(!aa(b)&&["ArrowDown","ArrowUp","Home","End"].includes(b.key)){b.preventDefault();let P=V_(g,N,b.key);return P!==void 0&&h(P),!0}if(!la(b)||b.key==="?")return!1;let A=Date.now(),E=A-m.current.when>G_?b.key:m.current.text+b.key;m.current={text:E,when:A};let v=On(g.map(P=>({key:String(P),name:k(P)})),String(N),E);return v!==null&&h(Number(v)),!0},[f,h]),O=Ie(b=>{let g=b.target.closest(hs);g&&b.currentTarget.contains(g)&&(i.current=Number(g.dataset.key),u(i.current,g))},[u]),H=Ie(b=>{let g=b.relatedTarget;document.activeElement!==b.target&&!(g&&b.currentTarget.contains(g)&&g.closest(hs))&&u(null,null)},[u]),_=[r,n].find(b=>b!==null&&t.includes(b))??t[0]??null;return $_(()=>({active:_,focus:h,bring:S,follow:w,rescue:x,walk:L,onFocus:O,onBlur:H}),[_,h,S,w,x,L,O,H])};import{useEffect as j_,useRef as z_}from"react";var Cu=e=>{let t=z_(e);return t.current=e,j_(()=>{let n=o=>{let{root:r,covered:s,undo:a}=t.current,l=o.target,i=l===document.body||r.current?.contains(l);!o.defaultPrevented&&i&&qt(o,"list",!1)==="undo"&&oi(l,s())&&a()&&o.preventDefault()};return document.addEventListener("keydown",n),()=>document.removeEventListener("keydown",n)},[]),n=>{let{covered:o,keys:r}=t.current;!n.defaultPrevented&&!o()&&wi(n,n.target)&&(n.preventDefault(),r())}};import{useEffect as Fu,useLayoutEffect as X_,useRef as J_}from"react";var Au="local-dimensions-hubv2-covered",Ou=[".toast-wrapper",".modal",".moodle-dialogue-base",'[data-flexitour="container"]',".local-dimensions-hubv2-menu",".local-dimensions-hubv2-popover",".local-dimensions-hubv2-scrim"].join(", "),Y_="script, style, link, template",Hu=(e,t,n)=>{for(let o of e.children)if(!(o===t||o.matches(Y_)||o.matches(Ou)||o.hasAttribute("inert"))){if(o.querySelector(Ou)!==null){Hu(o,null,n);continue}o.setAttribute("inert",""),n.push(o)}},Iu=e=>{let{body:t}=document,n=[],o=e;for(;o!==t&&o.parentElement!==null;)Hu(o.parentElement,o,n),o=o.parentElement;return t.classList.add(Au),()=>{n.forEach(r=>r.removeAttribute("inert")),t.classList.remove(Au)}};var Q_=["layer","field","line","first","mode","area","picks","branch","expanded"],Du=e=>Q_.find(t=>e[t])??null;var Z_=".tab-pane:not(.active)",Ku=(e,t,n)=>{let o=J_(n);o.current=n,X_(()=>{if(!(!t||!e.current)){if(e.current.closest(Z_)){o.current.leave();return}return Iu(e.current)}},[e,t]),Fu(()=>{if(!t)return;let r=null,s=l=>{r=l.key==="Escape"&&!l.repeat?Du({...o.current.uses(),expanded:!0}):null},a=l=>{r==="expanded"&&!l.defaultPrevented&&(l.preventDefault(),o.current.leave())};return document.addEventListener("keydown",s,!0),document.addEventListener("keydown",a),()=>{document.removeEventListener("keydown",s,!0),document.removeEventListener("keydown",a)}},[t])},Uu=e=>{Fu(()=>{let t=e.current?.closest("[data-tab-content]")??null,n=Os(e.current);return()=>{t&&!t.querySelector(n)&&Xn({...Qn(),expanded:!1})}},[e])};import{useEffect as Bu,useMemo as eg,useRef as tg,useState as ng}from"react";var Wu=e=>{let t=null,n=()=>{let r=t;r&&!e()&&(t=null,r())};return{run:r=>{t=r,n()},settle:n}};var $u=(e,t)=>{let n=tg(e);n.current=e;let[o,r]=ng(!1),s=eg(()=>Wu(()=>n.current.busy()),[]);return Bu(()=>s.settle(),[s,...t]),Bu(()=>{let a=l=>{l.preventDefault();let{task:i}=l.detail,[c,d]=[!1,!1];s.run(()=>{c=!0,d&&r(!1),n.current.before?.(),i()}),c||(d=!0,r(!0))};return document.addEventListener(_r,a),()=>document.removeEventListener(_r,a)},[s]),o};var og=e=>[...e?.standing??[],...e?.failed?[e]:[]].map(({text:t})=>t).join(" "),qu=({root:e,expanded:t,leave:n,covered:o,busy:r,toast:s},a)=>{Uu(e),Ku(e,t,{leave:n,uses:()=>{let l=document.activeElement,i=l!==null&&l!==document.body&&e.current?.contains(l)!==!0;return{layer:o()||i,field:l!==null&&Pt(l),line:!1,first:!1,mode:!1,area:!1,picks:!1,branch:!1}}}),$u({busy:r,before:()=>{let l=og(s);l!==""&&ae("local_dimensions/central/toast").then(i=>i.add(_a(l),{type:"danger",autohide:!1})).catch(U)}},a)};import{useCallback as lg,useEffect as ig,useRef as ju}from"react";import{useCallback as Ct,useEffect as Gu,useMemo as rg,useReducer as sg,useRef as Do}from"react";var ag=250,Vu=(e,t)=>{let[n,o]=sg(Si,e,Pi),r=Do(n);r.current=n;let s=Do(0),a=Do(null),l=Do(null),i=Ct(()=>{let f=l.current;return l.current=null,f?.end(),f?.wanted??null},[]),c=Ct(({ask:f,competencyid:y,kinds:R})=>{R.length!==0&&X("usage",Wn(R.map(S=>({competencyid:y,kind:S,limitnum:kn}))).then(S=>(S.forEach((w,x)=>o({type:"answer",ask:f,kind:R[x],answer:w,origin:window.location.origin})),null))).catch(()=>null)},[]),d=Ct(f=>{if(c({...f,kinds:f.kinds.filter(R=>R!=="activities")}),!f.kinds.includes("activities"))return;let y={...f,kinds:["activities"]};X("usage",new Promise(R=>{let S=window.setTimeout(()=>{l.current=null,c(y),R()},ag);l.current={wanted:y,end:()=>{window.clearTimeout(S),R()}}})).catch(()=>null)},[c]);Gu(()=>{if(!t){a.current=i()??a.current;return}let f=a.current;a.current=null,f&&d(f)},[t,n.ask,d,i]);let m=Ct(f=>{let y=++s.current;i(),a.current={ask:y,competencyid:f,kinds:Ge(r.current.access)},o({type:"select",ask:y,competencyid:f})},[i]),u=Ct(()=>{let{competencyid:f}=r.current,y=Dr(r.current);f!==null&&y.length>0&&(o({type:"retry",ask:s.current}),d({ask:s.current,competencyid:f,kinds:y}))},[d]),p=Ct((f,y)=>o({type:"access",kind:f,access:y}),[]),h=Ct(()=>{i(),a.current=null,o({type:"clear",ask:++s.current})},[i]);return Gu(()=>()=>{i()},[i]),rg(()=>({state:n,read:m,retry:u,tell:p,clear:h}),[n,m,u,p,h])};var zu=(e,{competency:t,detail:{serial:n,status:o}},r)=>{let s=Vu(e,r),{read:a,clear:l}=s,i=ju({competency:null,serial:n});ig(()=>{let m=i.current;t===null?(i.current={competency:t,serial:n},m.competency!==null&&l()):(t!==m.competency||o==="ready"&&n!==m.serial)&&(i.current={competency:t,serial:o==="ready"?n:m.serial},a(t))},[t,n,o,a,l]);let c=ju(s.state);c.current=s.state;let d=lg((m,{total:u,partial:p})=>{let{competencyid:h,cells:f}=c.current,y=f[m];h!==null&&y?.status==="ready"&&y.list&&(y.list.total!==u||y.list.partial!==p)&&a(h)},[a]);return{...s,confirm:d}};import{useMemo as cg,useRef as ug}from"react";var dg="template_gone",mg=(e,t,n,o)=>{if(!n)return D(e.hubplans_nowhidden,t);let r=o!==null&&o.counts.cohorts>0&&!o.template.past;return D(e.hubplans_nowvisible,t)+(r?` ${e.hubplans_cohortsget}`:"")},pg=e=>{let t=0,n=async({id:r,name:s},a)=>{let{plans:l,notice:i,labels:c}=e();try{let d=await Co(r,fe(l.now().list.asked.scope));if(d.found&&d.template.visible!==a)return!0;d.found&&i.tell({text:D(c.hubplans_notundone,s),failed:!0})}catch(d){U(d)}return!1},o=(r,s,a)=>{let{id:l,name:i}=r,c=++t,{plans:d,notice:m,labels:u,back:p,hold:h=w=>w}=e(),f=m.end();d.change({type:"flies",id:l,visible:s,serial:c});let y=()=>{p(l)},R=()=>o(r,!s,!0),S=async w=>{if(a&&!await n(r,s)){d.change({type:"landed",id:l,serial:c,visible:null}),await d.readTemplate(l,!0);return}if(!w())return;let x=!1;try{x=(await Fc(l,s)).success}catch(_){if(Se(_)){d.change({type:"landed",id:l,serial:c,visible:null}),_.errorcode!==dg&&U(_),await d.readTemplate(l,!0);return}e().notice.tell({text:D(u.hubplans_visibility_unknown,i),failed:!0,back:y}),await d.readTemplate(l,!0),d.change({type:"landed",id:l,serial:c,visible:null}),d.wrote();return}d.change({type:"landed",id:l,serial:c,visible:x?s:null}),d.wrote();let L=await d.readTemplate(l,!0);if(L.kind==="gone"||!e().notice.isLast(f)||!w())return;let O=L.kind==="read"?L.detail:null,H=O?.template.visible??s;e().notice.tell({text:mg(u,O?.template.shortname??i,H,O),back:y,...a||H!==s?{}:{undo:R,more:D(u.hubv2_undo_key,Ht({key:"Z",mod:!0},It()))}})};h(X("planvisibility",d.laneOf(l).run(S,l))).catch(U)};return(r,s)=>o(r,s,!1)},Yu=e=>{let t=ug(e);return t.current=e,cg(()=>pg(()=>t.current),[])};import{useMemo as hg,useRef as fg}from"react";var vg=e=>{let t=new Map,n=0,o=r=>Ne(r,document.activeElement);return{waits:o,open:async(r,s)=>{let a=performance.now();if(a-(t.get(r)??-1/0)<8e3)return null;t.set(r,a);try{return await s(await ae("local_dimensions/central/plans_windows"))}catch(l){return U(l),null}finally{t.get(r)===a&&t.delete(r)}},withTemplate:(r,s)=>{let{plans:a,notice:l,labels:i}=e(),{detail:c}=a.now(),d=++n;if(c.detail?.template.id===r){s(c.detail);return}let m=document.activeElement;a.readTemplate(r,!0).then(u=>(d!==n||!o(m)||(u.kind==="read"?s(u.detail):u.kind==="lost"&&l.tell({text:i.hubplans_templatefailed,failed:!0})),null)).catch(U)}}},Qu=e=>{let t=fg(e);return t.current=e,hg(()=>vg(()=>t.current),[])};import{useMemo as _g,useRef as gg,useState as yg}from"react";var Xu=()=>{let[e,t]=yg(0),n=gg(0),o=_g(()=>{let r=s=>{n.current+=s,t(n.current)};return{busy:()=>n.current>0,hold:s=>(r(1),s.finally(()=>r(-1)))}},[]);return{working:e>0,...o}};import{useMemo as wg,useRef as kg}from"react";var xg=e=>{let t=new Set,n=async o=>{let{plans:r,notice:s,labels:a}=e(),l=r.token();s.end();try{let i=await Kc(o),c=i.duedatecleared?` ${a.hubplans_duplicated_nodate}`:"",d=m=>D(a.hubplans_duplicated,m)+c;await Ao(e(),{id:i.id,token:l,filtered:!0,words:d})}catch(i){U(i),r.readList()}};return{duplicate:o=>{if(t.has(o))return;t.add(o);let{hold:r=s=>s}=e();r(X("plancopy",n(o))).finally(()=>t.delete(o)).catch(U)}}},Ju=e=>{let t=kg(e);return t.current=e,wg(()=>xg(()=>t.current),[])};import{Fragment as Fo,jsx as _e,jsxs as vt}from"react/jsx-runtime";var Eg=1180,Pg=()=>Yn("local_dimensions_plans_master_width"),Rg=[],_s=()=>{},ed=e=>t=>e.find(n=>n.id===t)?.shortname??"",Sg=e=>{let{labels:t,context:n,sitecontextid:o,managessite:r,start:s,linkgone:a,rtl:l}=e,i=je(null),c=je(null),d=je(null),m=je(null),u=je(null),p=je(null),h=je(null),f=je(null),y=je(null),R=je(null),S={context:h,structure:R,menu:R,commands:R,view:f},w=Il(i,e.room),x=eo(w),[L,O]=vs(()=>[It(),window.matchMedia?.("(pointer: coarse)").matches??!1],[]),{view:H,keep:_}=Hl(),{expanded:b,folds:g,list:k}=H,{words:N,announce:A}=cl(),E=xu(A),v=Su({context:n,sitecontextid:o,start:s}),P=Lu({labels:t,start:s,linkgone:a,notice:E,onKept:v.keep}),{state:M}=P,{list:{asked:C,cancreate:F,rows:T},detail:{id:I}}=M,{scope:j}=C,Z=pe(M),Y=Z?.detail.competencies??Rg,{lost:ne,again:ye}=uo(M.list.status),ze=Yl(M,ne),_t=vs(()=>_i(M),[M]),K=fs({ids:_t,selected:I,pane:c,nameOf:ed(T)}),G=fs({ids:vs(()=>Y.map(({id:W})=>W),[Y]),selected:M.competency,pane:m,nameOf:ed(Y)});cu({list:c,open:I,rows:T.length});let q=yu({stacked:x,open:I,list:K,root:i,name:u}),z=ml({saved:e.panes,section:"plans",takeStored:Pg,hidesbelow:Eg,layout:"both",workspace:w,sheet:q.sheet,content:Xa,panes:d,fallback:u,onHide:_s}),B=zu(e.usageaccess,M,z.describes),J=()=>{q.turned?u.current?.focus():(K.active===null||!K.focus(K.active))&&(u.current??p.current??h.current)?.focus()},De=W=>{K.focus(W)||J()},gt=W=>{(W===null||!G.focus(W))&&(G.active===null||!G.focus(G.active))&&J()},nd=du({alone:ze,words:p,place:W=>{W==="panel"?(z.refs.name.current??z.refs.rail.current??y.current??u.current)?.focus():W==="template"&&u.current?u.current.focus():(W!=="plans-list"||ze)&&J()},onRegion:W=>{W==="plans-list"?q.actIn("list"):(W==="template"||W==="panel")&&q.actIn("template")}}),ys=je(_s),ge=bu(x,ys),{layer:Fe}=ge,Yt=xl(t,()=>gt(null)),Uo=()=>ge.isOpen()||yt.open||Yt.open()||q.sheet||Ya()||Qa(),{working:ws,busy:od,hold:Wo}=Xu(),rd=Yu({labels:t,plans:P,notice:E,back:De,hold:Wo}),sd=Ju({labels:t,plans:P,notice:E,list:K,hold:Wo}),Bo=Pu({labels:t,plans:P,notice:E,stop:G,back:gt,ask:Yt.ask,hold:Wo}),$o=Qu({labels:t,plans:P,notice:E}),qo=au({labels:t,plans:P,notice:E,windows:$o,say:A}),Qt=tu({plans:P,windows:$o,exports:qo,writes:sd,order:Bo,setVisible:rd,onFilter:q.toList,onPosition:W=>ge.open({kind:"position",...W})});ou({labels:t,plans:P,notice:E,list:K,competencies:G});let ks=Eu({labels:t,plans:P,list:K,competencies:G,name:u,say:A,onChosen:q.toTemplate}),yt=Vc({labels:t,scope:j,sitecontextid:r?o:null,offershidden:n.offershidden,rtl:l,onPlace:(W,Ze)=>{let kd=P.token();$o.open(W,Ls=>W==="new"?Ls.openTemplate({contextid:Ze,token:kd}):Ls.importTemplates({contextid:Ze})).catch(U)},onNowhere:()=>E.tell({text:t.hubplans_new_nowhere,failed:!0}),onAsk:ge.close});ys.current=yt.close;let Go=W=>{Z&&!Z.waiting&&Qt.template(W,Z.detail.template)},Vo=()=>ge.open({kind:"keys"}),ad=Cu({root:i,covered:Uo,undo:E.undo,keys:Vo});qu({root:i,expanded:b,covered:Uo,toast:E.toast,leave:()=>_({expanded:!1}),busy:()=>ge.isOpen()||yt.open||Yt.open()||q.sheet||od()},[Fe,yt.open,Yt.layer,q.sheet,ws]);let ld=()=>_({expanded:!b}),id=()=>P.goTo({kind:"whole"}),xs=Pl(),[cd,ud]=Zu(0),[dd,md]=Zu(0),pd=_u({root:i,width:w,rtl:l,stacked:x,expanded:b,turned:q.turned,whole:j.kind==="whole",panes:z,footroom:dd}),Es=E.toast?_e(ja,{labels:t,toast:E.toast,onUndo:E.press,onAgain:_s,onClose:E.close,onTold:E.told,onRoom:ud,onPressed:xs},(E.toast.standing[0]??E.toast).serial):null,Ps=_e("div",{className:"local-dimensions-hubv2-treestand",children:_e("div",{className:"local-dimensions-hubv2-messageslot",children:Es})}),Rs=W=>yt.ask("new",W),Ss=W=>yt.ask("import",W),bd={canmanage:F||T.some(({canmanage:W})=>W),canedit:Y.some(({canedit:W})=>W),mac:L,rtl:l,pointer:!O},hd={template:Go,retryUsage:B.retry,hide:()=>z.hide("button"),fold:W=>_({folds:el(g,W)}),list:W=>_({list:W}),window:W=>ge.open({kind:"usage",of:W}),about:()=>P.describe(null)},fd=W=>{P.select(W),q.toTemplate(W)},Ns=()=>_e(Ic,{labels:t,state:M,usage:B.state,list:k,folds:g,canhide:!x,onClose:x?()=>q.setSheet(!1):void 0,asrows:sl(z.panel.shown),astable:al(z.panel.shown),nameRef:z.refs.name,hideRef:z.refs.button,actions:hd}),vd=()=>z.drawn?vt(Fo,{children:[_e(hr,{label:t.hubv2_resizepanel,controls:ss,side:"end",region:"panel-divider",rtl:l,width:z.panel.width,bounds:z.panel.bounds,onWidth:z.panel.resize,onReset:()=>z.panel.resize(0,!0),onToggle:()=>z.hide("divider"),dividerRef:z.refs.divider}),Ns()]}):_e(Hc,{labels:t,buttonRef:z.refs.rail,onShow:()=>z.show(!0)}),_d=()=>_e(gi,{labels:t,state:M,stop:K,listRef:c,rtl:l,mac:L,message:Es,room:cd,doing:qo.reading?t.hubplans_reading:"",onNew:Rs,onImport:Ss,onExport:qo.all,plans:{...P,select:fd},menu:Fe?.kind==="list"?Fe.menu:null,onMenu:W=>W?ge.open({kind:"list",menu:W}):ge.close("list"),onAct:Qt.template,onKey:(W,Ze)=>{W==="into"?ks.enter(Ze):W==="undo"?E.undo():Vo()}}),Ts=W=>ge.open({kind:"work",menu:W}),gd=()=>{q.toList(),x||De(I)},yd=()=>_e(Oc,{labels:t,state:M,plans:P,stop:G,pane:m,name:u,menu:Fe?.kind==="work"?Fe.menu:null,stacked:x,coarse:O,rtl:l,actions:{template:Go,competency:Qt.competency,menu:Ts,out:gd},order:Mc({plans:P,order:Bo,working:ws,covered:Uo,say:A}),onGoing:xs}),wd=(W,Ze)=>_e(eu,{labels:t,asked:C,fieldRef:W,done:Ze,onTemplate:ks.show,onCompetency:P.filterBy,onShowHidden:()=>P.showHidden(!0)});return vt("div",{ref:i,...pd,...nd,onKeyDown:ad,children:[_e(Ha,{labels:t,context:j.kind==="whole"?n:j.context,rtl:l,stacked:!1,buttons:S,weight:`${x} ${j.kind}`,layer:Fe?.kind==="bar"?Fe.bar:null,onLayer:W=>W?ge.open({kind:"bar",bar:W}):ge.close("bar"),onContext:W=>{let Ze=v.scopeOf(W);Ze&&P.goTo(Ze)},noun:"templates",whole:j.kind==="locked"?void 0:{label:t.hubplans_wholesite,current:j.kind==="whole",onChoose:id},searchslot:{label:t.hubplans_search,draw:wd},children:_e(Wl,{labels:t,stacked:x,expanded:b,buttonRef:f,rtl:l,mac:L,open:Fe?.kind==="bar"&&Fe.bar==="view",onOpen:W=>W?ge.open({kind:"bar",bar:"view"}):ge.close("bar"),run:{refresh:P.refresh,keys:Vo,expand:ld}})}),ze?vt(Fo,{children:[_e(mo,{labels:t,kind:ne?"failed":"site",place:"",cancreate:F,busy:ye,corepage:e.wayout.url,titleRef:p,onAgain:P.again,onNew:Rs,onImport:Ss}),Ps]}):vt("div",{className:"local-dimensions-hubv2-body",children:[vt("div",{className:"local-dimensions-hubv2-main",children:[vt("div",{ref:d,className:"local-dimensions-hubv2-panes",children:[q.turned?null:_d(),x?null:_e(hr,{label:t.hubplans_resizelist,controls:Ar,side:"start",rtl:l,width:z.outline.width,bounds:z.outline.bounds,onWidth:z.outline.resize,onReset:()=>z.outline.resize(0,!0)}),x&&!q.turned?null:yd()]}),q.turned?vt(Fo,{children:[Ps,_e(ai,{labels:t,state:M,openRef:y,onRoom:md,menuopen:Fe?.kind==="work"&&Fe.menu.kind==="competency",onOpen:()=>q.setSheet(!0),onMenu:Ts,onRemove:W=>Qt.competency("remove",W)})]}):null]}),x?null:vd()]}),_e("div",{className:"visually-hidden","aria-live":"polite",children:N}),_e(Ji,{labels:t,state:M,layers:ge,viewer:bd,notice:E,stop:G,order:Bo,uses:B,actions:{template:Go,competency:Qt.competency},sheet:q.sheet?Ns():null,onSheetClose:()=>q.setSheet(!1),onSheetReturn:()=>(y.current??z.refs.name.current??u.current)?.focus(),panelname:z.refs.name,toHome:J,questions:vt(Fo,{children:[yt.layer,Yt.layer]})})]})},td=Sg;import{jsx as Ko}from"react/jsx-runtime";var Lg=e=>{let[t,n]=gs(null),[o,r]=gs(!1),[s,a]=gs(0),l=Tg(null),i=qs(l,$s(t!==null,o));Ng(()=>{l.current?.isConnected&&X("strings",Vs()).then(m=>(i(),a(l.current?.clientWidth??0),n(m),null)).catch(()=>{i(),r(!0)})},[i]);let{wayout:c,frame:d}=e;return t?Ko(Tn,{labels:t,wayout:c,frame:d,children:Ko(td,{...e,labels:t,room:s})}):o?Ko(Ks,{wayout:c,frame:d}):Ko(Jt,{wayout:c,frame:d,place:l})},qL=Lg;export{qL as default};
/**
 * Holds on Moodle's pending-JavaScript counter across the canvas's asynchronous gaps.
 *
 * core/ajax holds the counter only while a request is in flight; a chain of requests separated by
 * a React render (children loaded, state changed, the layout recomputed, the node centred) leaves
 * a gap Behat would read as a settled page. Each gap is spanned by one `local_dimensions/hubv2:<what>`
 * token from start to the last state change.
 *
 * @module     local_dimensions/hubv2/pending
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The one door from the canvas's ES modules to Moodle's AMD modules.
 *
 * A component cannot import an AMD module: the import map Moodle serves resolves `@moodle/lms/`,
 * react and react-dom, and nothing of RequireJS, so `import Ajax from 'core/ajax'` in a .tsx fails
 * to resolve in the browser and the canvas never mounts. AMD is reached through core's loader
 * (`@moodle/lms/core/amd`) instead, and only from this file. Every module the canvas may load is a
 * key of `Modules`, so any other name is a type error under the tsc gate; the hub's dialogues are
 * reached here and never copied. Strings and the pending counter are core's ES modules
 * (`@moodle/lms/core/stringUtils`, `@moodle/lms/core/pending`) and are imported, not bridged.
 *
 * @module     local_dimensions/hubv2/amd
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The canvas's deep link: the selected competency and the lens kept in the hub's address.
 *
 * The address is rewritten in place (history.replaceState: selecting never adds a history entry), and
 * only its competencyid (or lens) parameter changes; the path, the other parameters and the fragment that names
 * the hub's open tab stay. What the link reveals on the next visit is decided by the server, which
 * reveals it only when the competency belongs to the framework the map shows. The view and the place
 * are written by the page's script (amd/src/central/deeplink.js), in the same way.
 *
 * @module     local_dimensions/hubv2/deeplink
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * What is said in the workspace's place when it did not come or can be drawn no more, with the one button that has it again.
 *
 * @module     local_dimensions/hubv2/Fallen
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * What stands in the workspace's place: the bar with the names the server knows and the way out, and under it grey blocks in the
 * shape of the panes with what is said of the wait, or what is said once the wait is over in vain.
 *
 * The page's template draws the same tree before any script runs (templates/central/workspace_skeleton.mustache), and this one
 * takes its place: tests/fixtures/hub_frames.json holds the two equal, or the page would move as the script comes. The words that
 * say that the wait is long, or over, are in the tree from the start and shown by an attribute of the tab's region
 * (amd/src/central/context.js watchWorkspace()): a script that never comes could not write them.
 *
 * @module     local_dimensions/hubv2/Skeleton
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The tab a workspace is drawn in, which the page marks and the workspace asks for: the Competencies tab's region or the Learning
 * plans tab's.
 *
 * @module     local_dimensions/hubv2/tabregion
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * What takes the workspace's place when it cannot be drawn: the page's frame (Skeleton.tsx), whose bar has the way out, with what
 * happened and the button that has the workspace again.
 *
 * WordsLost stands for words that did not come: core keeps a string that failed for as long as the page lives, so the button loads
 * the page. Boundary takes an error of the drawing, at any time, where React would leave an empty box with the page's own context
 * line covered: its button draws the tab again. Both mark the tab, and the page's script then brings that line back at once, with
 * "Refresh"; without the mark it would come twenty seconds later, as a second message.
 *
 * @module     local_dimensions/hubv2/Boundary
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The focus of whoever waits on the way out, the one thing in the frame that takes it (Skeleton.tsx), as that frame goes: the
 * page's own gives way to this script's, and this one to the workspace, or to the words that say that it did not come.
 *
 * What goes with the focus leaves it on the page's body, and a screen reader at the top of the page. It is given to the same link,
 * to the tab's region, as the page's script does with its own line (amd/src/central/context.js focusPane()), or to the button that
 * loads the page again. Somebody who has moved on meanwhile keeps it.
 *
 * @module     local_dimensions/hubv2/useframefocus
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The canvas's strings: read once at mount, then filled in place.
 *
 * The Competencies tab hands every one of them to core's string cache in its map view
 * (hub_map::STRINGS and OTHER_STRINGS, through strings_for_js), so {@see loadLabels()} resolves
 * without a request. hub_map_test holds these lists equal to the server's and every key present in
 * both languages.
 *
 * @module     local_dimensions/hubv2/strings
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The words of the Learning plans tab's workspace: its own, and those of the parts it takes from the Competencies tab's.
 *
 * The tab hands every one of them to the page's string cache (hub_plans::STRINGS and OTHER_STRINGS), so that reading them asks the
 * server nothing. hub_plans_test holds the two lists equal, and every key present in both languages.
 *
 * @module     local_dimensions/plans/strings
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * How much the workspace's bar says: the steps by which its words give way, and which of them it stands at.
 *
 * The bar is one line, and the words of two languages, a long name or a lens change what it needs. So nothing is worked out
 * from a width: the bar is drawn at each step in turn until its parts fit (usebarfit.ts).
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/barfit
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * How the keyboard walks a list of a popover: the context's, one button a row, and the structures', whose rows have their own
 * buttons after the name.
 *
 * The list is a grid with one Tab stop: a screen reader keeps the arrows for itself in a list of buttons, and hands them on in
 * a grid. Down and Up change the row and stay in the column, on the name where the row has no such button; the arrows sideways
 * walk a row's own buttons, the other way round in a page written right to left. Nothing wraps: the list may be a page of many.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/pickgrid
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * Keeps the focus in a part of the workspace whose controls go as it is drawn again: a button that leaves with its own
 * press, a row that a new list replaces. The browser gives their focus to the page's body, where no key of the part is
 * heard, a dialogue's Escape among them.
 *
 * One rule, asked after every draw: a focus that was in the part and is on the body now goes back in, to the control that
 * had it when it is still there, and else where the caller says.
 *
 * React says nothing of a focus that its own draw takes away, so what `onFocus` noted last is what had it. A part of the
 * page also hands `onBlur` over, which forgets a focus the person took elsewhere.
 *
 * A dialogue does not, since nothing outside it is theirs to go to, but there the person can still leave a control for the
 * body: a phone's "Done" closes the keyboard, and WebKit gives a pressed button no focus and takes it from the field that
 * had it. So a dialogue gives a pressed control the focus itself, as the other browsers do, and a text field that was let
 * go of never has it back by a draw, which would open the keyboard over what was pressed.
 *
 * @module     local_dimensions/hubv2/heldfocus
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The list in a popover of the bar: rows under a search, each with a name, what stands under it and what can be done to it.
 *
 * A grid, whose keys (pickgrid.ts) a screen reader hands to the page: one Tab stop, the cell last visited; Down and Up walk the
 * rows in one column, the sideways ones the buttons of a row. While there are more to read, the last row brings them.
 *
 * What had the focus may go with a reading: the row that takes its place has it then.
 *
 * @module     local_dimensions/hubv2/PickList
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * Gives the focus back when the layer that had it goes and takes it along.
 *
 * Over a window that holds a form of core's, core draws dialogues of its own on the page's body. Most return the focus
 * as they close; the one that configures a competency's scale (tool_lp/dialogue) is destroyed with the focus inside, and
 * it falls on the page's body, where no key reaches the window. So each layer's last focused element is remembered, and
 * when the last of them all is gone the focus goes to the latest that is still there: the layer under it, or the window.
 *
 * Only then. An element that lost the focus and is still there lost it to a press, and nothing is pulled back.
 *
 * @module     local_dimensions/hubv2/layerfocus
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * Putting a layer that is measured on the page where it goes.
 *
 * Safari on a phone was seen to leave a menu where it had been measured, at the window's corner, for the eye and for the finger,
 * until the next press. So a layer that is new is taken out of the page before it gets its place, and is laid out there as if it
 * had never been elsewhere. All of it before the first paint, and past React, which would write the place in a step of its own.
 *
 * @module     local_dimensions/hubv2/layerplace
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * A left-to-right tidy tree: the root at the left, one column per depth.
 *
 * Every leaf takes the next row, in the order given, and every parent sits level with the middle
 * of its first and last child, so subtrees never overlap and siblings keep the server's order. A
 * gap after each top-level subtree that has children keeps the framework's areas apart. In a language
 * written right to left the same tree is mirrored, root at the right ({@see mirrorLayout()}). Pure: no
 * library and no DOM, so Jest pins it.
 *
 * What it answers is a box for each item, its top left corner (which React Flow places nodes by) with its size: whoever asks where
 * a card is reads how large it is from the same box, and adds no size of its own.
 *
 * @module     local_dimensions/hubv2/layout
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * What lies over what on the map, written once: the frames round a part of it, the tree's lines, the crowd of the relations' lines,
 * the lines of their own, what marks one of them, and the cards.
 *
 * They all share one stacking context, the library's zoomed layer. Each line of its own is an element with its number; the crowd
 * and the marks are in the layer that comes after all of those, and the cards after that one, so the two that are over the lines
 * need none, and what lies under them has to say so.
 *
 * @module     local_dimensions/hubv2/maplayers
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The lazily loaded tree the canvas draws: which competencies are known, which branches are loaded
 * and which are open.
 *
 * Pure and immutable: every function returns a new tree and leaves its argument alone, so React
 * state holds it as it is and Jest reads it without a DOM. A branch is the loaded part of a
 * parent's direct children, in the server's sort order, with the parent's total beside it: fewer
 * ids than the total means more pages to load. A page that was asked for and never came is noted beside the branches and
 * makes none: a branch says what is known of a parent's children, and whoever finds one asks nothing more.
 *
 * @module     local_dimensions/hubv2/tree
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * From the tree to what React Flow draws: one node per visible competency, the framework at the
 * left, a "load more" node after a partly loaded branch, and the parent-child edges. The lines of the relations are
 * relationlines.ts's. On a board (boardlayout.ts) a card stands in a frame or is a row in one, which says who is under whom, and
 * there is no line of the hierarchy. On the network of relations (networkview.ts) there is no structure's card either, and a card
 * says its domain and whom it is related to.
 *
 * Every edge is drawing only: what an edge says (a parent, a rule, a relation) the nodes and the panel
 * say in words, so each edge is left out of the accessibility tree ({@see EDGE_A11Y}). Every node is a
 * group named with its place in the tree (keynav.nodeName): React Flow's wrapper is an application,
 * which no tree role can cross, so the map says the structure in words and the outline beside it is
 * the workspace's real tree.
 *
 * Pure: the nodes carry plain data, and the components read the callbacks from context.
 *
 * @module     local_dimensions/hubv2/graph
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The workspace's keyboard, shared by the outline and the map: which item a key moves to, what a
 * map node is called, where a letter typed in the outline jumps, and when the map pans.
 *
 * Each pane is one Tab stop (a roving tabindex): the active item carries tabindex 0, every other
 * one -1, and the arrow keys walk the tree's structure with the keys of the W3C APG Tree View
 * pattern and of core's own core/tree (lib/amd/src/tree.js, handleKeyDown): Right opens a closed
 * parent or moves to its first child, Left closes an open parent or moves to its parent, Up and
 * Down move through the visible items in tree order, Home and End to the first and last, Enter
 * and Space select (a "load more" item loads its page instead). In a right-to-left language Left
 * and Right swap, as core/tree swaps them: the outline is mirrored by the page's direction and the
 * map by its layout (layout.ts mirrorLayout), so the key towards the children is the key that opens.
 *
 * Each pane walks what it draws, the framework first (navOrder() for the outline, mapOrder() for the map): in Columns that is the
 * same. Both say a competency's level as the screen has it over its column (columns.ts), 1 for the first level; the outline's
 * aria-level is one more, since the framework is the root of that tree. On the map alone Page Down and Page Up go from one
 * first-level competency to the next, which is as many Downs away as it has rows on a board. There nothing closes: Right reads what
 * is not read yet, and Left goes to the parent. The network has no parents: its order and its sides are networkview.ts's.
 *
 * Pure: the functions read the tree and return what to do; the workspace does it.
 *
 * @module     local_dimensions/hubv2/keynav
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * A menu's keyboard and its place on the screen, for Menu.tsx, and the place of a popover, for Popover.tsx.
 *
 * The keys are the APG Menu pattern's and the fleet Design System's (menu.md): Up and Down move through
 * every item and wrap, Home and End go to the ends, a printable character moves to the next label it
 * starts (keynav.typeAhead), Enter and Space run the item, Escape and Tab close the menu. A disabled
 * item is reached like the others and runs nothing. An item that opens a page of the menu does so with the arrow towards the
 * line's end too, and on a page the one towards its start goes back.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/menukeys
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * How tall the window really is, for what must stay whole in it: a dialogue's foot, the hits of a search.
 *
 * A phone lays its keyboard over the page, and its browser's bars too, without making the window of the page's layout any
 * shorter: what is fixed to that window's foot is then under them. What is in sight is the visual viewport, which a pinch makes
 * small as well, with nothing covered. Its height times its scale is the same for a pinch and less for a keyboard.
 *
 * Dialog.tsx and Popover.tsx call it, which hold fields. A menu has none, and keeps the layout's window. How low the window is for
 * a dialogue is measured here too, and not by a media query: that one reads the layout's window, which a keyboard leaves as tall.
 *
 * @module     local_dimensions/hubv2/visibleheight
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * A popover of the workspace's bar: a dialogue that is not modal, hung from the button that opened it. The context's list, the
 * structures' and, where the bar has no room for its field, the search.
 *
 * It has three parts: the head, which holds the search and is always in sight; the list, which scrolls; the foot. Where the
 * window is too short for the head, a list worth the name and the foot, the list and the foot scroll together under the head
 * (menukeys.placePopover() says where it goes).
 *
 * Escape closes it and gives the focus back to its button, and so does Tab past either end: what follows it on the page is not
 * what follows its button. A press outside closes it and leaves the focus where the press puts it. A press in a menu that hangs
 * from one of its rows, or in the message about the last action, is not outside. In a short window it lies over its own button:
 * a second press of a mouse that has not moved is meant for that, and closes it, whatever row is there by then.
 *
 * One that is tied to its button (`tied`) stays where it was put while what is done in it moves that button, and is placed again in
 * a window of another size alone: a list that slid under a pointer that did not move would have the next press land on something
 * else. Over its button it ends right at it, however little it holds yet, and once it was taller it stays so, or its field would
 * dance.
 *
 * It keeps every key it hears, but one its content says is the workspace's. React hands a portal's keys to the workspace, whose
 * Escape would release the picks and whose other keys are the tree's. A control inside that uses Escape itself stops it before it
 * gets here.
 *
 * @module     local_dimensions/hubv2/Popover
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * Escaping for the few strings the canvas hands to an HTML sink of core's (a dialogue's title or
 * question), the way back for the names core's own services answer escaped, and the check an admin colour passes before it
 * reaches a style.
 *
 * @module     local_dimensions/hubv2/html
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The companion sections of the panel as the workspace keeps them: what other plugins add for the selected
 * competency through the hook competency_panel_sections (local_dimensions_get_competency_panel_sections).
 *
 * The workspace asks when a competency is selected and after every action of the registry that changes it
 * (commands.ts `changes`), and only when the page says some plugin listens (HubProps `sections`). Each request
 * has its number; an answer or a failure of any request but the newest is dropped, so a slow answer for an
 * earlier selection never shows under a later one. A new selection clears what was shown at once; a reload of
 * the same selection keeps it until the answer replaces it. A failure clears the sections and is said in one
 * quiet line: the rest of the panel stays as it is, and no error dialogue opens.
 *
 * The answer is read again here as the server declared it (an allowlist): a malformed entry is dropped, a tone
 * outside the hook's is none, and a link is kept only when it is an http(s) address of the page's own origin.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/sections
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The courses a competency can still be linked to, as the window of the links holds them: what a text found, a page at a time.
 *
 * A course that is linked from here stays where it is, so several can be linked in a row; the server's list is shorter by then. So
 * the next page leaves out what is on screen and never skips a number of rows, and how many are left counts the rows not linked.
 *
 * A course that is unlinked and is not on screen may be one that this list would never bring: a hidden one, or one the text does
 * not find. So it is not counted here: the list is known to be old (`stale`), and the server is asked how many there are now.
 *
 * Whether a course is linked is not kept here but asked (courselinks.ts), or the two tabs would each have their own answer.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/linkables
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * A place among siblings, and core's calls that reach it.
 *
 * Core has no "put it at place N". Its services give a new parent, which puts the competency after the children it has,
 * and move it one place up or down. A move of one competency is therefore its new parent, when that changes, and then
 * one call a place; a move of several is each of them at the end of the new parent, one after another.
 *
 * Every place here counts from 0 among the siblings WITHOUT the competency that moves, so it reads the same whether it is
 * one of them already or not. Siblings are held as far as they were read, which may be a part in the middle.
 *
 * Pure: Jest pins it against a copy of core (tests/hubv2/fakecore.ts).
 *
 * @module     local_dimensions/hubv2/movesteps
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The only module of the canvas that talks to the server: the hub's own web services and core's competency services.
 *
 * @module     local_dimensions/hubv2/repository
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * Where the hub is, in the workspace's bar: a button that opens the list of the places it can go to, or plain text where the
 * hub was entered from a category and stays in it.
 *
 * The list has the site, the category shown and the categories a text finds, by the hub's own search
 * (local_dimensions_search_categories), which gives 25 of them and no total: when it gave that many, the list says that a text
 * finds others. A row says the category's own name first and its place under it, since a nested name cut at its end would keep
 * the parents and lose the category.
 *
 * Another workspace may ask more of it: a first row for everything at once, the count of templates in place of structures, rows
 * left out, and a name of its own. Without any of these it is the Competencies tab's.
 *
 * Down enters the list, Enter in the field takes its first row: one that answers the text typed, and not a text before it. Pressed
 * while the answer is on its way, it waits for it.
 *
 * @module     local_dimensions/hubv2/ContextPicker
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The pointer's gestures on an item: which presses are the item's, which two make a double click, and how far one goes before
 * it is no click any more; and what a key held down is to a button.
 *
 * The first click of a double click selects the item, and the toolbar it pins can come up under the pointer: the
 * second click then lands on a button the person never aimed at. It is read here as the second press on the item.
 *
 * Pure but for Element.closest(): Jest pins it.
 *
 * @module     local_dimensions/hubv2/gestures
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * Undoing the last move: what is kept of it, when it is offered, and when the offer ends.
 *
 * What is kept is what the server said, never what the tree showed: where the competency stood just before the move, and
 * where it stood just after. An Undo is a move like any other, and it is sent only while the competency still stands where
 * that move left it; otherwise somebody moved it since, and the Undo would undo theirs.
 *
 * A relation made or undone is given back the same way: there is one offer, and it is of the last thing done, whichever it was.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/undo
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * Every move of a competency ends here: read, decide, write, read again, and say what is so.
 *
 * Three facts of core make the shape (tests/local/core_move_facts_test.php holds them). It accepts a parent inside the
 * competency and breaks the branch up, so the target is refused from the path read just before, never from the tree on
 * screen. It empties the rule of both parents on every change of parent, so a rule nobody was told about ends in a
 * question. And a move is many calls with no lock around them, so where the competency ended is read, never computed:
 * the tree is given what the last reading said, and nothing before it.
 *
 * What the tree shows only suggests where to look. Where the competency stood, its neighbours, the rules and the path come
 * from the readings, which an Undo needs as well: it gives back a place the server told, not one the page remembered.
 *
 * The three things that leave this module (a reading, a request of core's calls, a wait) are given to it, so Jest runs whole
 * moves against a copy of core. It says nothing to anybody: it answers with an outcome, and the workspace has the words.
 *
 * @module     local_dimensions/hubv2/moves
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * What the command palette lists for a text: its three groups and the order the arrows walk.
 *
 * The actions on the selected competency and the workspace's commands come from the registry
 * (commands.ts) and are filtered here by their labels; the "Go to" hits are the search service's
 * answer for the text, listed as they come. With no text the palette lists the actions and the
 * commands; a text shorter than the search's minimum filters them and asks the server nothing.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/paletteitems
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The search for competencies by a text, for the search of the bar and for the commands' list: when the service is asked, and what
 * there is of its answer.
 *
 * It waits from the moment a text can be searched for, and not from the request: what is not known yet is never taken for "none".
 * Every change of the text retires the answer that is on its way. What was found before stays until the next answer, so that a
 * list does not go and come at each letter; a search that found nothing, or that failed, says nothing of the next text.
 *
 * @module     local_dimensions/hubv2/usesearch
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * What is worth saying of a wait: its words, once it has lasted a while. An answer that comes at once is not announced, or whoever
 * listens would hear of every branch that opens.
 *
 * @module     local_dimensions/hubv2/useslowly
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The tree's search: a field, and its hits in a list under it. Choosing a hit reveals it on the
 * canvas (its ancestors opened, loading as needed), selects it and centres it.
 *
 * It stands in the workspace's bar and, where the bar has no room for it, in the popover its button opens (Bar.tsx). While a press
 * links two it stands in a popover of its own (LinkSearch.tsx), where it stays as it is once a hit was chosen: the next one is
 * chosen from the same list, and what closes it is what closes the popover.
 *
 * @module     local_dimensions/hubv2/Search
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * Keeps the workspace's bar on one line: finds the step its words give way to (barfit.ts) and writes it on the bar.
 *
 * It is found by drawing the bar at each step, before anything is painted, and only when the bar's width, its words or its font
 * changed. The step is an attribute and not a state: React draws the bar alike at every step.
 *
 * Its width is asked only then too. To ask it makes the browser work out the styles of the whole page there and then, and the
 * workspace is drawn several times for one press; whoever watches the bar's size tells of another.
 *
 * @module     local_dimensions/hubv2/usebarfit
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The workspace's bar: where the hub is, which structure is shown, the search, the views and the tools, on one line.
 *
 * It measures itself and lets its words give way until it fits (usebarfit.ts). The last to go is the search's field, for which
 * a button stands that opens the same search in a popover. With no structure to show it has the context alone (EmptyHub.tsx).
 *
 * On a narrow workspace it is two lines, the structure on the first and the views, the search and the view options on the second
 * (BarMenu.tsx), which have the context and the tools. The parts keep their keys as the bar changes, so that what is typed in the
 * search is still there on a page made wide again.
 *
 * One of its layers is open at a time, told by whoever draws the bar: the tab is not drawn again over an open one.
 *
 * The page's own context line is covered while the bar is there. A bar that comes late, after that line was brought back for
 * want of one, covers it again.
 *
 * @module     local_dimensions/hubv2/Bar
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The checker's findings (idea I27): the order the panel lists them in and F8 walks, the parts of the list, one for each kind,
 * which of them are open and what each shows, the words of each finding, and the action of the registry that fixes each kind.
 *
 * The findings come from the framework's insights (insights.ts), in the order of the tree and each with its first-level
 * competency; their words are the server's strings, hubv2_check_<code> (the title) and a line for the kind. The codes are listed
 * here by literal key: a code the client does not know yet is listed last, titled by its code, with no line and no fix.
 *
 * The list is never read whole: a part shows a span of its findings, and the walk opens the part it enters at the page that
 * holds the finding. A structure of thousands with nothing described has a finding for each.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/findings
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The framework's insights as the workspace keeps them: one answer of local_dimensions_get_framework_insights
 * per framework, indexed by competency for the lenses (lenses.ts) and the checker (findings.ts).
 *
 * The workspace asks once shortly after it mounts (so the checker's count can show), whenever a lens or the
 * checker is first asked for, after every action of the registry that changes what the answer says
 * (commands.ts `changes`), and on "Check again". Only the newest request's answer is kept (latest()): an
 * answer that arrives after a later request was made is dropped, whatever order the server answers in.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/insights
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The workspace's one list of actions, and the one decision of when each is offered.
 *
 * Every action exists in three places, an item's toolbar (itemtools.ts), its menu and the command palette, and
 * all three render from ACTIONS through actionState(), so none of them can offer what another refuses.
 * The keyboard's shortcuts (shortcutAction) name the same ids and pass through the same decision. The
 * decision is a courtesy: every write goes through a core competency service that checks
 * moodle/competency:competencymanage in the competency's own context, whatever the client offered.
 *
 * The framework is the tree's root: its own actions have the `framework` scope and are offered on the root alone;
 * creating and importing a framework, which are not about the one shown, have the `structures` scope. Their forms
 * and services check the capability again, in the framework's context or in the context the tab lists.
 *
 * Pure: Jest pins the availability matrix and the key map without a DOM.
 *
 * @module     local_dimensions/hubv2/commands
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * How tall something is that lies over the panes, told to whoever leaves it its room: the message about a move, the bulk dock.
 *
 * @module     local_dimensions/hubv2/useroom
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The message about the last thing done: where the competency moved is now, with "Undo", or what went wrong, with "Read again"
 * when nobody knows; a structure that was hidden or shown is told here too, and the newer message takes the older one's place.
 * What went wrong is the exception: until it is closed it stands over what is told after it, each with its own "Read again".
 *
 * It lies over the foot of the tree, right after it in the page's order, so it is one Tab away; the tree is given the room it
 * takes, so that no row is out of reach behind it. It says nothing to a screen reader by itself: the workspace's live region
 * says the whole sentence, once.
 *
 * What went well is told for twenty seconds, and as long as the pointer or the focus is on the message; what went
 * wrong stays until it is closed, also once the time of what is told under it is up. So does what leads somewhere else than back.
 *
 * A name too long for the line is cut, and the position after it is not: it goes to a line of its own. What became of two is read
 * whole; in a low window while they are related one pair after another it is one line, whose names are cut (the stylesheet).
 *
 * @module     local_dimensions/hubv2/MoveToast
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The outline's width in the Both layout, and what of a row's toolbar has room beside its name.
 *
 * The outline is at the start side of the page. The keys and the drag are panewidth.ts's; the width is the viewer's, kept
 * with the hub's other display choices (amd/src/central/preferences.js). Until version 2026100566 this browser kept it
 * under STORAGE_KEY, and what it holds is taken over once.
 *
 * @module     local_dimensions/hubv2/outlinewidth
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * Whether core has a dialogue open over the page.
 *
 * Never told by aria-modal: core writes it on the message drawer and on the notifications popover of every page, open or not,
 * and a theme does so on panels of its own. None of them stops the page beside it.
 *
 * @module     local_dimensions/hubv2/overlay
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * Whether the panel is drawn, what fills it, and what stays while the page does: which of its sections and lists are open, and
 * what the viewer asked of the map and of the workspace for the visit.
 *
 * One thing fills the panel at a time, the checker, a lens's list or the list of the picks, and what is selected is then not
 * described. Once something is selected the panel describes it, with the way back over its name, or what fills it stays, or it
 * ends: AFTER says which, for each of them. More than one can be gone back to; the one left last is offered.
 *
 * The picks fill the panel that would describe what is selected (withPicks()), and nobody asked for that: so they take the place
 * of nothing that a press opened, but wait behind it, and they open no panel that a person hid.
 *
 * A hidden panel shows itself for as long as something lives only there: what fills it, a way back; the picks
 * only once they were asked for. It is hidden again after, and nothing of it is saved.
 *
 * Where the panes do not fit side by side the panel is a sheet (PanelSheet.tsx), drawn while it is up and at no other time: the
 * person's own choice to hide it says nothing there. What filled it as it went down waits to be gone back to (lowered()), or
 * "See the details" would open a list.
 *
 * Node-local by nature: the kept view lives in this page's module, so that a tab drawn again, which mounts the workspace
 * afresh, does not lose it. Where the map was left is kept beside it and never in React's state: it changes at every frame of a
 * pan, and the workspace would be drawn at each.
 *
 * @module     local_dimensions/hubv2/panelstate
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * How a pane's divider changes its width: the keys, a drag, and the bounds of both. The outline (outlinewidth.ts) and the
 * panel (panelwidth.ts) each bring their own size; the divider that sizes them is one component (Splitter.tsx).
 *
 * A pane at the start of the page widens with the right arrow and one at its end with the left, and both mirror in a page
 * written right to left. The arrows move a step, Home and End go to the limits.
 *
 * A pane may have a second, softer bound, past which its neighbour would lose something (its rows' toolbar): the arrow
 * that widens and the drag stop there, and End goes past it. A pane already wider than that keeps its width, and never
 * jumps back to the bound.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/panewidth
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The panel's width beside the panes, and when there is no room beside them: the workspace then shows one pane at a time, and the
 * panel is a sheet.
 *
 * What decides is the workspace's own width and never the window's, since the theme's drawers take their part of it. In the
 * Both layout the panel has a softer bound (panewidth.ts): the width at which the outline would be drawn too narrow for its
 * rows' toolbar, or narrower than the viewer made it. Until the viewer gives the panel a width, it opens narrower than its
 * first one where that leaves the outline its own.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/panelwidth
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The divider between two panes: an APG Window Splitter, moved by the arrow keys, Home and End, or a drag; a double click
 * goes back to the first width. Enter hides the pane it sizes, where the pane can be hidden.
 *
 * The widths and the keys are panewidth.ts's; the width lives in the workspace, which hands it to the stylesheet. The
 * workspace does not draw a divider while it shows one pane at a time.
 *
 * @module     local_dimensions/hubv2/Splitter
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * What the workspace says to assistive technology, through its one live region.
 *
 * A live region is read when its text changes: the same words twice, as when the same field is set again on the same competencies,
 * would be heard once. They are taken away first then, and come back in the next frame.
 *
 * @module     local_dimensions/hubv2/useannouncer
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The workspace's panes as they are drawn: how wide the outline and the panel are, whether they stand side by side, whether
 * the panel is there or its rail is, and where the focus goes as it comes and goes.
 *
 * What the viewer chose (a width, or none yet; the panel hidden) is kept apart from what is drawn, which is always worked
 * out from the choice and the room there is: a window made small for a moment changes no choice.
 *
 * The page's props give the first paint. After it the page's own store has the word (amd/src/central/preferences.js): the
 * tab may have been drawn again before the server heard of the last choice.
 *
 * A panel nobody hid nor showed may start hidden where the workspace is narrower than a width it is given (`hidesbelow`). That is
 * no choice, so nothing of it is saved, and the first one made ends it.
 *
 * On a workspace too narrow for them side by side the panel is a sheet (usesheet.ts), which none of these choices says anything of.
 *
 * @module     local_dimensions/hubv2/usepanes
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The dialogues that are open, in the order they opened, and the page they hold still.
 *
 * One over another is drawn beside it, never inside it: React hands the keys of what is drawn elsewhere to the component it is
 * written in, so an Escape or a Tab of the one over would be the other's too. Only the last one opened can be used: those under it
 * are made inert, which keeps the pointer, the focus and a screen reader out of them.
 *
 * The page is held for as long as one that holds a form is open, whichever closes first, and is let go of with the last of them.
 *
 * Dialog.tsx opens and closes them here, and nothing else does; untold.ts hears of the last one closed.
 *
 * @module     local_dimensions/hubv2/dialogstack
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * Where the page behind a dialogue stands, kept from a phone's keyboard: Safari moves the page for the field that was pressed,
 * though that is in a layer fixed to the window, and leaves it there once the keyboard is gone. The row a form was opened from was
 * then under the bar, or out of sight.
 *
 * What a person scrolls stays scrolled: a wheel, a finger that moves or a key is theirs. So does what moved the page before
 * anything was typed in, which no keyboard did.
 *
 * @module     local_dimensions/hubv2/pagekept
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The workspace's modal dialogue: the frame of the command palette, of "Move to", of the questions (Question.tsx) and of the
 * windows (Window.tsx).
 *
 * Labelled by its title, modal, the focus kept inside (Tab and Shift+Tab wrap), Escape or a press on
 * the veil around it closes it, and the focus goes back to the element that had it when the dialogue
 * opened (the fleet Design System's dialog variant, panel-popover-sheet.md). When that element has left
 * the page meanwhile (a view switched from the palette), or when the dialogue was opened by another
 * layer that has closed (returnTo 'item'), onLostFocus decides where the focus goes (focusreturn.ts).
 *
 * Drawn on the page's body, over everything, as core's dialogues are; React still delivers its events
 * through the workspace. One over another is written beside it, and makes it inert (dialogstack.ts).
 *
 * One that holds a form of core's (holds 'form') has more over it than itself: the text editor's windows, the file
 * picker, the calendar and the help are drawn on the page's body too, and take the focus. So the focus is not pulled
 * back from outside the dialogue: the page behind it is made inert instead, which leaves it nowhere wrong to go, and
 * is kept from scrolling. The veil carries the class by which core's dialogues find what they must stand above, and a
 * press on it closes nothing, as in core's dialogues with a form. A layer that takes the focus with it as it goes, as
 * "Configure scale" does, gives it back through layerfocus.ts.
 *
 * A press on the veil of a question that comes by itself (sudden) closes nothing either: it comes while the person presses one item
 * after another, and the press was meant for the one under it.
 *
 * One that is a sheet (PanelSheet.tsx) stands at the window's foot, and keeps the page behind it from scrolling, though not from
 * the focus: nothing takes it there.
 *
 * It is as tall as what is in sight of the window, and stands there: a phone's keyboard would lie over its foot (visibleheight.ts).
 * As that gets less, what has the focus in it is brought back into sight. And the page behind it is put back where that keyboard
 * took it from, before the focus returns (pagekept.ts).
 *
 * @module     local_dimensions/hubv2/Dialog
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * A question: a small window that says what is about to happen and has one way on.
 *
 * The focus is on its title and its words are read after it (D135): no button has the focus, so an Enter pressed out of habit
 * answers nothing. Escape, the cross and a press on the veil are "no".
 *
 * What it warns of stands right over its buttons, outside the part that scrolls. Every word is drawn as text, so a name goes into
 * it as it is.
 *
 * The frame is one for the questions with two answers (usequestion.ts) and for a deletion (DeletionQuestion.tsx).
 *
 * @module     local_dimensions/hubv2/Question
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * What waits for a layer to be out of the page.
 *
 * A dialogue gives the focus back as it goes (Dialog.tsx). What follows its closing, another dialogue, an editor, a row that leaves
 * the tree, has to come after that, or the focus would be given back to what it was taken from, or to what is no longer there.
 *
 * @module     local_dimensions/hubv2/whengone
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * Asking a question with two answers, one at a time.
 *
 * The answer is given once the question is out of the page and the focus is back where it was: what a yes leads to, a form, an
 * editor, the end of the window that asked, comes after that. A question whose window goes away is answered no, and so is one that
 * is asked while another is open.
 *
 * Whoever asks draws `layer` beside its own window, never inside it (dialogstack.ts).
 *
 * @module     local_dimensions/hubv2/usequestion
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The second click of a double click on something that its first one closed.
 *
 * Every action of a line's toolbar but going on closes it, as "Undo" does the message about the last thing done, and the second
 * click would be for whatever lay under it: a card's form would open over what is told, or a press on the map's ground would let go
 * of the competency just gone to. That click is nobody's, wherever it lands, and neither is the focus it would take. A press that
 * comes later, or elsewhere, is a press.
 *
 * @module     local_dimensions/hubv2/usesecondclick
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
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
 */
/**
 * What scrolls the outline's list, and bringing one of its rows into sight: the list itself, or the page where one pane is shown
 * at a time and the list is as tall as its rows. And what of the page is in sight: under the site's own bar and over the window's
 * end, or the bulk dock or the peek that stands there. The panes are taller than that while the page's header is over them.
 *
 * @module     local_dimensions/hubv2/scroller
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The workspace's one selection and its layouts: what picking an item does, where each pane's Tab
 * stop sits after a change, and which panes a layout draws.
 *
 * The outline and the map are two projections of one store (Hub.tsx's Workspace): one tree, one
 * selected competency, one move in progress. Each pane keeps only its own Tab stop, and both stops
 * follow the selection while the focus is elsewhere, so Tab enters either pane at the competency the
 * other one selected (APG Tree View).
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/selection
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * Which of the workspace's views is drawn, and whether pressing one keeps it.
 *
 * The one chosen on a page wide enough is the person's: the tab, the address and the preference follow it. A workspace too narrow
 * for its panes side by side shows one of them at a time, and what is pressed there is written nowhere: it lasts for the visit
 * (panelstate.ts), and a page made wide again shows what was chosen there.
 *
 * The inline editor lives in the outline with the words typed in it. A width that changes does not take the outline from under
 * it: the view waits for it to close. A press on another view does, as it always did.
 *
 * @module     local_dimensions/hubv2/useview
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * A shortcut's caps, one for each key. They are read left to right in every language: a page written right to left would show
 * "K ⌘". What they say is told in words beside them, or by aria-keyshortcuts, since a screen reader has no name for half of them.
 *
 * @module     local_dimensions/hubv2/Keys
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * A menu of the workspace: a node's actions, the outline's display options, or the lens.
 *
 * The fleet Design System's menu (menu.md): an icon before every action, a check box before every
 * on/off choice, a tick after the one in force of a few, separators between groups, the destructive item last, shortcuts at
 * the line's end.
 * The ARIA Menu pattern: role menu, one item holding the tab stop, the keys of menukeys.ts, Escape, Tab or
 * a press outside closes it and gives the focus back to what opened it (the caller's onClose).
 *
 * It is drawn in a layer of its own on the page's body, fixed to the viewport under its anchor's real
 * bottom (menukeys.placeMenu), so neither the map nor the outline, both of which clip what overflows them,
 * can cut it. In a window too low for it, it scrolls, and what the arrows reach is brought into sight, as is the active item when
 * the window gets another height. One opened by a right
 * click hangs from the pointer's place on its anchor instead, and follows it as the page scrolls. React still delivers its events
 * through the workspace.
 *
 * @module     local_dimensions/hubv2/Menu
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The tools at the end of the bar: read all again, the list of the keys, and the workspace over the whole page. A narrow page has
 * them in a menu.
 *
 * @module     local_dimensions/plans/BarTools
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * Where a competency goes in a template's order, and what the person did to that order which is not stored yet.
 *
 * A place is the two neighbours the person saw, never a number: the server takes the same two (local\template_order slot()), so a
 * colleague's change meanwhile shifts nothing. What is being written lies over what was read, one after the other, so one that is
 * refused goes alone and the others stay.
 *
 * Pure: Jest pins it.
 *
 * @module     local_dimensions/plans/order
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The store of the Learning plans tab: what the list, the open template and the chosen competency are, what an answer changes of
 * them, and what is read of them to draw.
 *
 * A row acted on stays, even one the server would no longer list, until the next reading: what undoes it is on it, and so is the
 * focus. So the rows are not a prefix of the server's list, and the next page starts from what the server would list of them. A
 * visibility being written lies over the rows (`flying`) and is not written into them: a reading that was on its way as it was
 * pressed cannot undo it. So does what is done to the open template's competencies (`ordering`, order.ts), until the server
 * answered.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/plans/store
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * What stands where templates would: that there is none, why, and what to begin with; or that they could not be read.
 *
 * Over the whole workspace where there is nothing else to show (standsAlone()), else in the list's place. It offers what makes a
 * template only to whoever may make one. What could not be read is never told as none.
 *
 * @module     local_dimensions/plans/EmptyPlans
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * What a finger's drag on the peek, or on the head of the panel's sheet, comes to: the sheet rises, goes down, or stays.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/sheetdrag
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * A finger, or a pen, that drags the peek up or the panel's sheet down (sheetdrag.ts). A mouse has the buttons, and whatever a
 * drag does a button does too (WCAG 2.5.7).
 *
 * The sheet follows the finger downwards, by a transform that React is not asked for at each frame. The click that ends a drag is
 * nobody's: it would press what the finger stopped on. A drag further than a few pixels has none, so what is waited for is that
 * one click, right after the finger went up, and never the next press or key.
 *
 * @module     local_dimensions/hubv2/usesheetdrag
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The panel as a sheet, on a workspace too narrow for it at its side (usesheet.ts): a dialogue of the workspace's at the window's
 * foot, as tall whatever it holds, so that a list opened in it moves nothing under the finger.
 *
 * It holds the panel and nothing else, and reads as the panel does: no action, no foot. The grip and the panel's head are what it
 * is dragged down by; what a drag does its cross does, and so do Escape and a press on what is behind it.
 *
 * @module     local_dimensions/hubv2/PanelSheet
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * What can be done to a template and to a competency of it: who is offered it, when it is off, and its key. The row's toolbar, the
 * menus, the title's buttons and the keys all ask here, so the toolbar and the keys offer nothing that the menu refuses.
 *
 * Every right is the server's answer about that very template or competency, and it asks for it again as the thing is done.
 *
 * Pure but for Element.closest(): Jest pins it.
 *
 * @module     local_dimensions/plans/commands
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The foot of a narrow page's template, and the sheet it opens: the panel has no side to stand at there.
 *
 * With nothing chosen it says what there is to read about the template; with a competency chosen it names it, and has its menu and,
 * for who may, the button that removes it: the next one is named then, so a second click of the same press removes nothing. It
 * is in the page's flow and sticks to the window's foot, as the other tab's peek does, in the same classes. The whole of it is the
 * button's that opens the sheet, but for the menu's. It is not live: the focus is on the row, which says itself.
 *
 * @module     local_dimensions/plans/Foot
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * Where the focus goes when one of the workspace's layers closes (a node's menu, the palette, "Move to"),
 * so it never falls to the page's body.
 *
 * A layer opened on an item (a row or a node, by a key, a right click or its toolbar) gives the focus back
 * to that item, in its pane, which owns the Tab stop: the toolbar is out of the Tab order and may be gone by
 * then. A layer opened by another layer that has since closed (the palette or a menu running "Move to") gives
 * it to the selected item of the pane that last had the focus, or of the pane still drawn.
 *
 * What comes with an answer (a move that ended) takes the focus only where it left it: a person who went on to the search or
 * the panel meanwhile keeps it.
 *
 * @module     local_dimensions/hubv2/focusreturn
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * What is said in the place of children that are not read: how many the next page brings, that they are on their way, or that
 * they were lost. One answer for the tree's row and the map's card, on screen and in the item's name.
 *
 * @module     local_dimensions/hubv2/morewords
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The head of the list: how many templates there are, what makes one, the list's options, and under them what the list is filtered
 * by.
 *
 * The count says how many are listed and how many more are hidden, the latter to who manages them. With one context shown and a
 * filter in force, a button looks for the same in every context.
 *
 * @module     local_dimensions/plans/ListHead
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The toolbar an item carries: a card's above it, a row's at its end (itemtools.ts decides what it holds).
 *
 * For the pointer only: every button is out of the Tab order and its action is in the item's menu (Shift+F10), which
 * "More" opens. A press on it never reaches the item around it, so it neither selects the item nor counts as a
 * double click on it, and it never takes the focus: the workspace gives that to the item, which is still there when
 * the menu or the dialogue closes, as the button may not be.
 *
 * @module     local_dimensions/hubv2/Toolbar
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * What is said of a due date, from the server's facts alone: whether it is past is its clock's, and the date comes written in the
 * viewer's language and time zone.
 *
 * Core completes the active plans of a template as its date passes, at its next run: a date that is past with plans still active
 * is one whose run is to come.
 *
 * @module     local_dimensions/plans/dates
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * A template in the list: its colour, its name, and a line of facts, with its toolbar at the end.
 *
 * A row is named by its template alone and described by its facts, a hidden one's label among them. Each fact is drawn whole or not
 * at all: as the room ends the first ones go and the date goes last, and only the name is cut, which is whole in its tooltip, as
 * the line of facts is. The toolbar is the pointer's (hubv2/Toolbar.tsx): on the row under it and on the open one; where nothing
 * hovers each row has the button of its menu.
 *
 * @module     local_dimensions/plans/Row
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The list of templates: one tree with one Tab stop, its rows under the context each lives in.
 *
 * A press, or Enter, opens a template and the focus stays; the keys, the menus, the toolbars and the double click do what
 * commands.ts offers and nothing else. Whatever opens something gives the focus to the row first: the window that comes gives it
 * back there, as the button that was pressed may be gone by then.
 *
 * What could not be read stands in the rows' place and is never none (EmptyPlans.tsx), until it was read: a press on its button
 * leads to the rows that come. The next page has a button of its own after the tree, which is no item of it.
 *
 * It decides nothing of what is asked: the store (useplans.ts), the stop (usestop.ts) and which menu is open are whoever draws
 * it's.
 *
 * @module     local_dimensions/plans/List
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The list of the workspace's keys, and of what the mouse does beside them: which rows, for whom, on which platform.
 *
 * It says nothing of its own of an action's key: every action of commands.ts with a shortcut has a row, under its own name, for
 * whoever has the action. What is no action, the tree's walk, the picks and the panes, is OTHER_KEYS, where each row names what
 * hears it. shortcuts.test.tsx presses every row and finds something that takes it, and presses every key there is and finds it in
 * a row: a new key joins the list, or the test fails.
 *
 * Pure but for Element.closest(): Jest pins it. ShortcutsWindow.tsx draws it.
 *
 * @module     local_dimensions/hubv2/shortcuts
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The window with the workspace's keys, and what the mouse does beside them (shortcuts.ts says which, and for whom).
 *
 * It changes nothing and asks nothing, so the page behind it stays as it is. Its body takes the focus too, since nothing in it
 * does and a keyboard would have no way to scroll it.
 *
 * @module     local_dimensions/hubv2/ShortcutsWindow
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The shapes the canvas receives from the page and from the hub's web services.
 *
 * @module     local_dimensions/hubv2/types
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * Where the selected competency is used, as the panel holds it: for each kind of use the viewer may be told about, its
 * number and, while there are few, its first rows, which come with the number.
 *
 * The number is the one the usage service gives with its list, so the two can never disagree. A kind the viewer has no
 * access to is not asked for: the word that says so describes the viewer, and is the same on every competency. While an
 * answer is on its way the numbers already shown stay when they are the same competency's (a reload after a change), and
 * go at once when they are not.
 *
 * Each selection has its number (`ask`); an answer to another one is dropped.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/usage
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * What scrolls in a window that holds a list: the list, and in a window as low as a page at 200 per cent the whole window, whose
 * title, tabs, search and foot would leave the list no line. The stylesheet goes by the same class (visibleheight.ts).
 *
 * @module     local_dimensions/hubv2/listscroll
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The tabs of a window, one for each list it has: one stop for the Tab key, where the arrows, Home and End go from tab to tab and
 * choose (the Design System's underline tabs, tabs.md).
 *
 * @module     local_dimensions/hubv2/Tabs
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The uses of a competency in words, under the panel's numbers and in the usage window: a name each, a link to its page
 * where it has one, and what tells it from another of the same name.
 *
 * A link opens another tab, and says so. The table keeps its roles written out: on a narrow page the stylesheet lays its rows
 * out as blocks, and a table that is not drawn as one loses the roles its elements imply.
 *
 * @module     local_dimensions/hubv2/UsageRows
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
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
 */
/**
 * The window of where a competency is used, whatever the number: a tab for each kind the viewer is told of, a search, and
 * a table whose heading stays and whose first column sorts.
 *
 * It opens from a number of the panel, on that number's kind. What it holds and asks next is usagepages.ts's; here are
 * the requests, the keys and the focus. The next page is read as the end of the table comes into view, and by a button
 * there, which is the keyboard's way. The activities of further courses are read by a press alone: that is the costly step.
 *
 * The focus never leaves it for the page's body, where Escape is unheard (heldfocus.ts). A control that goes while the
 * rows it asked for are read leaves the focus on the list's region, and the answer gives it to that control again if it is
 * back, else to the first new row, else to the button that tries again. A search that was let go of leaves it there too.
 *
 * What the service says of the viewer's access while it is open is the panel's to know: a kind they lost goes from both, and
 * the window goes to the first one left, or closes.
 *
 * It is a dialogue of the workspace's own (Dialog.tsx): Escape clears the search first and closes it after.
 *
 * @module     local_dimensions/hubv2/UsageWindow
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The rows of the list of the keys, as ShortcutsWindow.tsx draws them, for the Learning plans tab: which, and for whom.
 *
 * An action's key comes from commands.ts, under its own name, for whoever has the action. What is no action is OTHER: keys.test.ts
 * presses every row, and every key there is, so a new one joins the list or the test fails.
 *
 * Pure: Jest pins it.
 *
 * @module     local_dimensions/plans/keys
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The frame of a window of the workspace's that holds a form: a header with its title and its cross, a body that
 * scrolls, and a footer whose buttons stay in view (board 19 of docs/proposals/2026-12-23-competency-hub-ux-audit).
 *
 * It decides nothing: the cross, Escape and the caller's own Cancel all ask the caller (onDismiss), who closes it or
 * not. Its height does not follow its content, so the buttons stay where they are while a form is drawn and an editor
 * loads; one whose fields are all there as it opens takes theirs. The title takes the focus at the opening, and the focus goes
 * back to the element that had it (Dialog.tsx).
 *
 * @module     local_dimensions/hubv2/Window
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * "Change position…": the place a competency is to have in the plan, chosen from a list of them all.
 *
 * Each place is named by who has it, and the number chosen is the number it gets. The list is the one that was drawn as the window
 * opened: what somebody changed since is for the server to settle, by the two neighbours of the place.
 *
 * @module     local_dimensions/plans/PositionWindow
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The menu of the open template, from its title, or of one of its competencies, from its row or from a narrow page's foot.
 *
 * It closes once what it is of is no longer there, or another template is open, and gives the focus back to the row, or to what it
 * hangs from where that is no row.
 *
 * @module     local_dimensions/plans/WorkMenu
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * What lies over the Learning plans tab: the menu of the open template or of a competency, the windows, a narrow page's sheet and
 * the questions. What is open is the workspace's to say (uselayers.ts); each thing here is drawn of what it is about, and a window
 * whose competency went closes and says so.
 *
 * @module     local_dimensions/plans/Overlays
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * Where the selected competency is used, at the head of the panel: a number for each kind the viewer is told of, and what
 * opens from it.
 *
 * Up to five uses are listed under the numbers, one kind at a time; more, or a number that is only a floor, open in the
 * window. A kind the viewer has no access to has no number, never a zero: a line names it, and one sentence stands for
 * them all when that is every kind (Design System, docked-panel.md).
 *
 * @module     local_dimensions/hubv2/PanelUsage
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The hex colours the plugin's forms and dialogues take, the WCAG 2 contrast ratio between two of them, what that ratio
 * is worth, and the nearest colour that would reach the minimum.
 *
 * A colour is what the server's helper::normalise_hex_color() accepts: #rgb or #rrggbb, the # optional, any case;
 * normalise() spells it as the server stores it. The ratio is WCAG 2's: (L1 + 0.05) / (L2 + 0.05) over the relative
 * luminances, each channel linearised with the sRGB curve (threshold 0.04045, the IEC 61966-2-1 value).
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/contrast
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * A competency's appearance as the panel's folded row says it: how readable its two colours are together, the one colour
 * it has, or its tags and type; and what the row lists when it is opened, only what is set.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/appearance
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * What the panel says of a template: where it lives, its plans, what its date does to them, its text, how the person sees it, and
 * the rest folded.
 *
 * It reads. A number is text, but for the cohorts' where there are some: for who manages the template it opens the window that
 * lists them. What is empty is not drawn; who manages the template is told of no colour and no tag, which they could set.
 *
 * @module     local_dimensions/plans/TemplatePanel
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * What the panel says of a competency of the open template: its place in the plan, where its structure has it, and where it is
 * used. And, for who may remove it, what that would do: it is done without a question.
 *
 * The numbers are the usage service's with their lists (PanelUsage.tsx), as on the Competencies tab: nothing here counts.
 *
 * @module     local_dimensions/plans/CompetencyPanel
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * What follows the pointer while a row of the outline is dragged: the copy of the row, and the words for where it would land,
 * or the words alone where a drag was tried that cannot be. And the line drawn between two rows (DropLine).
 *
 * All of it is for the eye. The drag says nothing to a screen reader but its cancelling, as "Move to" is the way for whoever
 * uses one, and the move it ends in is told as any other.
 *
 * @module     local_dimensions/hubv2/DragLayer
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * A competency of the open template: its place, its colour, its name, its ID number and, when it is of another structure than most
 * of the others, that structure's name.
 *
 * It is named by the competency alone and described by the line under its name; its place is told by the tree. Its toolbar is
 * the pointer's (Toolbar.tsx): it comes as the row is pointed at, stays on the one the panel describes, and never takes the
 * focus. For a finger every row has its menu's button, and nothing else.
 *
 * Whoever orders the competencies takes the row by any part of it that is no control (RowDrag.tsx). The grip that stands for its
 * number under the pointer is the sign of it, and no handle.
 *
 * @module     local_dimensions/plans/CompetencyRow
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * Where a dragged row would land, from the row and the part of it the pointer is on.
 *
 * A row's top is before it, its middle inside it, its bottom after it. Under the last row of an open
 * branch "after" can mean after that row or after any of its ancestors: the level starts at the row's own when the pointer
 * gets there and climbs one for each 16 pixels it then travels towards the start, wherever the row was taken hold of.
 *
 * A target is a place to ask for, never a promise: moves.ts reads the branch again before anything is sent.
 *
 * Pure: the caller measures the rows and mirrors the distances where the text runs from right to left.
 *
 * @module     local_dimensions/hubv2/droptarget
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * Where the copy that follows the pointer stands while a row is dragged.
 *
 * It keeps off the pointer, on the side the text runs to, so the row under it stays readable; near an edge of the window it
 * turns to the other side, or above.
 *
 * Pure: Jest pins it.
 *
 * @module     local_dimensions/hubv2/ghostplace
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * A row of the outline dragged by the mouse: from the press to the place it is let go over.
 *
 * It only finds a place. What the place means is droptarget.ts's, and a drop is a move like any other, asked of the workspace
 * (moves.move()), which reads the branches again before anything is written. "Move to" reaches every place a drag does, by
 * keyboard, so a finger and a pen keep their scroll and their long press.
 *
 * A press is a click until the pointer has gone further than a hand that means to stay still and QUICK has passed: let go
 * before that it selects the row pressed, wherever it ends, so a trembling or hurried click moves nothing. The list takes hold
 * of the pointer only then, or a plain click would never reach its row. The click the browser sends after a drag is swallowed.
 * A row taken hold of while a move is out waits with words, and becomes a drag where the pointer is once that move has ended. The
 * rows may have moved under it at that moment, so it is dropped nowhere until the person has gone on with it. Escape gives it up,
 * waiting or not.
 *
 * Near an edge the list scrolls, but only for a pointer that went towards it: the last row in sight is at the edge, and would run
 * away under a hand that has not moved.
 *
 * A list with no levels drags by the same rules (`flat`): a place there is before or after a row, and nothing opens.
 *
 * The rows are measured where they are drawn, each time: the list scrolls under a pointer that stands still. React hears of a
 * drag only when its target changes; the copy that follows the pointer is moved by its style.
 *
 * @module     local_dimensions/hubv2/usetreedrag
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * A competency of the open template dragged by its row to another place of the plan, with the mouse.
 *
 * How a press becomes a drag, what a release means and what the edges do are the tree's (usetreedrag.ts). What is this list's is
 * here: who may drag, which is asked of the command that *Change position* is; what waits, which is a row while anything of its
 * template is being written; and that a drop is one more way to the one door of every move (useorder.ts).
 *
 * All that is drawn is for the eye, and the command is the way for whoever uses no mouse.
 *
 * @module     local_dimensions/plans/RowDrag
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The middle of the Learning plans tab: the open template's title with what can be done to it, and its competencies in the plan's
 * order.
 *
 * It decides nothing: what is offered is asked of commands.ts, for the title's buttons, the rows' toolbars and the keys alike, and
 * what was asked for is told to the workspace, which has the menus and the windows. Only what the panel describes is changed here.
 *
 * While another template is on its way the last one read stays drawn, and nothing is done to it: the store knows the other one as
 * the open one already. On a narrow page, which was turned for the other one, grey blocks stand for it. One that did not come says
 * so in its place, with the way to ask again. A template that was read and cannot be read anew stays too, under a line that says
 * so.
 *
 * A press on the template's name has the panel describe the template again, as Escape in the list does.
 *
 * @module     local_dimensions/plans/Work
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The panel of the Learning plans tab, at the workspace's side or in a narrow page's sheet: the template that is drawn in the
 * middle, or the competency chosen there. And the rail that is left of it once it is hidden.
 *
 * It describes and holds no action on what it describes: the row, the title and their menus act.
 *
 * What is unfolded, and which list of uses is open, are the workspace's and stay from one template to the next: comparing them is
 * what for.
 *
 * @module     local_dimensions/plans/Panel
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The only module of the Learning plans tab that names a web service. Each call is given up after PATIENCE, as the canvas's are.
 *
 * @module     local_dimensions/plans/repository
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * Where a new template, or an import, is to live, which core never changes later: asked where the list has every context, and
 * answered by the list itself where it has one.
 *
 * The list of the places hangs from the button that was pressed, offers only those whose templates the viewer manages, and has none
 * chosen. With a single one there is nothing to ask, and with none that is said.
 *
 * @module     local_dimensions/plans/PlaceQuestion
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The search of the bar: when the service is asked, and what there is of its answer (as hubv2/usesearch.ts).
 *
 * It waits from the moment a text can be searched for, and not from the request: what is not known yet is never taken for "none".
 * Every change of the text, or of where it is searched, retires the answer that is on its way. Enter pressed before the answer
 * waits for it, and is for that text alone.
 *
 * @module     local_dimensions/plans/useplansearch
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The search of the bar: templates, which a press opens, and competencies, which a press filters the list by.
 *
 * Its keys are the other tab's (hubv2/Search.tsx): down enters the results, Escape closes them, and Enter in the field takes the
 * first one, waiting for the answer to what was typed. Each group says how many more there are, and who manages hidden templates is
 * told of those that match, with a press that lists them.
 *
 * It is drawn in the bar and in the popover of a bar with no room for it (hubv2/Bar.tsx `searchslot`).
 *
 * @module     local_dimensions/plans/PlanSearch
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * What each action of commands.ts does: to a template, wherever it was asked for, and to a competency of the open one. Whether it
 * is offered was asked there; the server asks again.
 *
 * @module     local_dimensions/plans/useacts
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * A template that was just made, by the form or as a copy: it is the open one, in sight and with the focus, for whoever still
 * waits for it where they asked. Somebody who chose something else meanwhile is told, with a way to it, and loses nothing.
 *
 * @module     local_dimensions/plans/arrival
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * Hears what the windows of the page's script changed, and reads it again.
 *
 * A window outlives the workspace that opened it, so none is given anything of this one: each ends by an event of the document,
 * which whatever workspace is there by then hears. Reading again draws no pane, so an open form, menu or question is safe, and
 * nothing waits for it to close.
 *
 * @module     local_dimensions/plans/usechanges
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * Hands the export's window the templates it offers: every one the list would show, of which some pages may not be read yet.
 *
 * They are read first, and that is said in the list's head. A site with more than EXPORT_MOST exports the others by context, and
 * the message says so. Whoever goes on to something else meanwhile is not given a window, but a way to it. One template by itself
 * is offered at once, among those that are there.
 *
 * @module     local_dimensions/plans/useexport
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The one Tab stop of a pane of the Learning plans tab, its list or its competencies, and where the focus goes as its rows change.
 *
 * Every row is in the page, so nothing is waited for longer than the next draw. A row is `role="treeitem"` with its id in
/**
 * The open template's row as the list is first drawn: the list's pane may be taller than what the window shows, and the row under
 * the window's end, or cut by it. The pane alone scrolls for it, never the page, once, and not for whoever has done anything
 * meanwhile.
 *
 * @module     local_dimensions/plans/usefirstsight
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * Where the focus goes when what had it in the workspace is gone: a button that went with its own press, the message as it was
 * closed, the panel's part of a competency once the template is described. Left alone it would be on the page's body, where no key
 * is heard.
 *
 * Each region of the workspace has a place of its own for it. Which one it was in is noted while it is there: out of the page
 * nothing is around it. The rows of the two lists look after themselves before this does (usestop.ts), and so does the middle.
 *
 * @module     local_dimensions/plans/usefocushome
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * What is open over the workspace and its own: a list of the bar, a menu, the list of the keys, the window of where a competency is
 * used, or the one of its position. One of them at a time: what opens closes the one before, and what closes closes itself alone,
 * since another may have been opened by the same press.
 *
 * A width that changes takes the menus and the lists of the bar away with what they hang from.
 *
 * The questions (PlaceQuestion.tsx, usequestion.ts) and a narrow page's sheet are layers besides these, each its own.
 *
 * @module     local_dimensions/plans/uselayers
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * How much of a narrow workspace's end the page's own buttons take, where they float over the window's foot: Moodle's "?", the one
 * that opens the blocks, a theme's way back to the top. What stands at the workspace's foot ends short of them, or its own button
 * would be under one that looks the same and does another thing.
 *
 * It is measured, whoever drew them: a small box that is fixed to the window and holds a control. Some come only once the page is
 * scrolled, so it is asked again whenever that rests. What was seen keeps its room until the workspace has another width: a button
 * that comes and goes with the page's scroll would otherwise take ours to and fro under the finger.
 *
 * @module     local_dimensions/hubv2/usefloats
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * What the stylesheet is told of the workspace: what it is, by its classes, and the sizes that only the script knows.
 *
 * @module     local_dimensions/plans/uselook
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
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
 */
/**
 * The one message of the Learning plans tab, as MoveToast.tsx draws it: what was done, with "Undo" or with a way to it, or what
 * went wrong.
 *
 * There is one offer to undo, of the last thing done. It ends with another message, with any later write of the page (end()), and
 * as the message goes: after its time, or closed. What went wrong is the exception: until it is closed it stands over what is told
 * after it, or until who told it knows more (forget()). Nothing else is stored, and no message opens anything.
 *
 * What is long on its way is told too (wait()), for as long as it is.
 *
 * @module     local_dimensions/plans/usenotice
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * Takes the person to a template or into one, and says which one was opened.
 *
 * A template is opened wherever it was found; its row, when the list has it, gets the focus, and else its name in the middle does.
 * Going into one leads to its first competency, once it was read. Who chose something else meanwhile is taken nowhere.
 *
 * A row that is pressed says by itself that it is chosen. One that is opened from elsewhere, by the search or because another went,
 * is told to a screen reader with its number of competencies.
 *
 * @module     local_dimensions/plans/useopened
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * What changes the competencies of the open template: their order, a removal, and the undo of either.
 *
 * Every way to order is one, place(): a drop, the arrows, the menu and the window each say between which two, by the order that is
 * drawn. What is asked for is drawn at once, over what was read (store.ts `ordering`), and written in the template's lane. What is
 * shown in the end is the order the server answered; the template is read again only where that names others than are known here,
 * or where a reading may be older than the write.
 *
 * Somebody who walks a competency down by a held key asks for a place at each repeat. While one is written only the last place
 * asked for the same competency waits; all of them are one thing done, told once, and undone as one. A colleague's change is never
 * written over: a place is its neighbours, and an undo is refused over another order than the write left.
 *
 * What nobody answered may be done or not: that is said until the template was read, and then what it has.
 *
 * @module     local_dimensions/plans/useorder
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * Where the tab is, for the page: a place chosen in the bar as the list's scope, and what the page keeps of where the store has
 * gone to, in the pane, the address and the saved preference (amd/src/central/plans.js keepPlace()).
 *
 * The page is told once the store is there and never before, so that a place that was refused is written nowhere. It is told of a
 * place only when that is another: the context is the other tab's too, and the whole site leaves it as it is.
 *
 * @module     local_dimensions/plans/useplace
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * One thing at a time for whatever changes an order: a move, a step, a new competency put in its place.
 *
 * Core's steps have no lock around them and each counts from the order the one before left, so two of the workspace's own
 * running together would each spoil the other's count. A job waits for those before it. What opens a dialogue or writes
 * anything else does not queue: it waits for the lane to be empty, and reads what it needs only then.
 *
 * Emptying the lane is for a page the browser brings back from memory: core never settles a request the page left behind, so
 * the job that sent it would hold the lane for ever. Everything asked of it so far is answered null at once, and a job still
 * running learns from live() that nobody waits for it.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/lane
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The store of the Learning plans tab with its requests, and what becomes of an answer that comes late.
 *
 * The list: only the last thing asked counts. What is asked for, another context among it, changes the store with its answer; a
 * context that is refused leaves everything as it was. What was written while an answer was on its way has it asked again, since it
 * may be older than that. What could not be read is never "none": the list says that it failed, and again() asks for the same.
 *
 * A template: each reading has a number, and an answer counts while it is the last one asked of that template, and is drawn in the
 * middle while it is the one waited for there. One that is not there any more is told once; its row goes and the next is opened.
 *
 * `token` counts the person's own choices, and what the store opens by itself is none. What arrives for somebody who chose
 * something since is told with a way to it, and takes nothing.
 *
 * @module     local_dimensions/plans/useplans
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The one Tab stop of a pane of the Learning plans tab, its list or its competencies, and where the focus goes as its rows change.
 *
 * Every row is in the page, so nothing is waited for longer than the next draw. A row is `role="treeitem"` with its id in
 * `data-key`. The stop is the row that has the focus, and while none has it the chosen one. Walking moves the focus and chooses
 * nothing, so it asks the server for nothing.
 *
 * The focus is given only to somebody who is still where they asked: whoever went on to the search keeps it. A row that goes with
 * the focus on it leaves it on the page's body, where no key is heard: it goes to the nearest row then. One the person let go of,
 * by a press on nothing, is not taken back.
 *
 * @module     local_dimensions/plans/usestop
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The keys that are the whole tab's: the one that undoes the last thing done, and "?" for the list of the keys.
 *
 * The first is heard on the document, since the focus may be on nothing after a press; it is the tab's while the focus is in the
 * workspace or on nothing, in no text field and with nothing over the page. A list whose row took the key did its work already. "?"
 * is heard on a row and on the buttons of the bar alone (hubv2/shortcuts.ts asksForKeys()).
 *
 * @module     local_dimensions/plans/usetabkeys
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * Puts the rest of the page out of reach while the workspace covers it (useexpanded.ts).
 *
 * The workspace covers the window by its stylesheet, from the place it has in the page: its menus, its windows and core's
 * dialogues are drawn on the page's body, so the browser's own full screen would hide them. What is under it stays there, and Tab
 * and a screen reader would go on walking it: everything beside the workspace, up to the body, is made inert.
 *
 * What stands over the workspace is spared, with whatever holds it: core's toasts, its dialogues of both kinds, a user tour's
 * step, and the workspace's own menus, lists and windows.
 *
 * @module     local_dimensions/hubv2/coverpage
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * Who has the Escape pressed in the workspace: the first of its uses that is there to be had.
 *
 * Expanded, the workspace gives the page back on one. So everything else that ends on an Escape is asked first, and asked before
 * anybody acts on the key: the one that ends a mode would otherwise find nothing more to end, and take the page as well.
 *
 * Pure: Jest pins the order without a DOM.
 *
 * @module     local_dimensions/hubv2/escape
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The workspace over the whole page: what is under it out of reach (coverpage.ts), and the Escape that gives the page back.
 *
 * Whose the key is (escape.ts) is noted as it goes down, before anybody acts on it, and the page comes back only if the key was
 * nobody else's and nobody took it. A key held down goes on being pressed after what it closed: it does not count.
 *
 * Only a workspace on the screen covers anything. The tab may be drawn after the person has gone to another one, and what it
 * would put out of reach is then what they are looking at.
 *
 * @module     local_dimensions/hubv2/useexpanded
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * What would throw away what somebody is doing waits until they are done.
 *
 * An answer may come long after it was asked for, when the person has gone on: a save they stopped waiting for, a slow
 * service. Showing its result by drawing the tab again would close the form, the name or the dialogue they have open
 * since, and lose what they typed without a question.
 *
 * One task waits at a time, the last: each shows the server's own state, so an earlier one has nothing to add.
 *
 * @module     local_dimensions/hubv2/whenfree
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * Whoever is on the page answers when the tab is about to draw itself again: at once, or when what is open is closed.
 *
 * The tab asks by an event (selection.REDRAW_EVENT), since the one that asked for the drawing may be gone. The workspace over
 * a structure and the one with none (EmptyHub.tsx) both listen, each with what it may have open: with nobody listening the tab
 * draws at once, over a form being filled in or a list being read.
 *
 * @module     local_dimensions/hubv2/useredraw
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The workspace in its page: over the whole of it, with the Escape that gives it back, and drawn anew with the tab only once
 * nothing would be lost by it.
 *
 * An Escape closes what is open first. The competencies take theirs for the way back to the template's row before it gets here
 * (Work.tsx), and with the focus in a text field it is the field's.
 *
 * What draws the tab again waits for what is open and for what is being written. What went wrong and was not closed yet is handed
 * to the page's own messages then, which outlive this workspace.
 *
 * @module     local_dimensions/plans/useunderpage
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * Asks where the selected competency is used, and holds the answers (usage.ts).
 *
 * The courses and the plan templates are asked for at once, in one request. The activities wait until the selection has
 * rested: the server opens each of their courses, and somebody running through the tree with the arrows looks at none of
 * them. A failure is said in the panel, in its place, and never as an error of the page.
 *
 * Nothing is asked for while the panel is hidden or the checker fills it, as nothing else shows it: what the selection
 * wants is noted, and asked for once, when it can be seen. The requests leave from an effect, so that a selection that
 * itself closes the checker is already known to have done so.
 *
 * @module     local_dimensions/hubv2/useusage
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * Where the chosen competency is used, read for the panel: as one is chosen, and again once the template was read again, since what
 * was written may have changed that. A panel that is not drawn asks for nothing (hubv2/useusage.ts).
 *
 * @module     local_dimensions/plans/useuses
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * Hiding a template and showing it, with the offer to undo that.
 *
 * The row and the title change at once, marked busy. Then the service writes, the template is read again, and the message says what
 * it is now, by that reading. The writes of one template go one after the other, and only the last thing the page wrote is told.
 * Before an undo writes, the template is read: what somebody else made of it meanwhile is theirs, and is left.
 *
 * A write that is refused puts the row back. One that nobody answered may be done or not, so the message says that it is not known,
 * and the row what is read next.
 *
 * Core's hourly task gives a plan to every member of a template's cohorts who has none, whatever the reason, once the template is
 * visible and was changed: a message about one that is shown says so where that can be.
 *
 * @module     local_dimensions/plans/usevisibility
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * What a window that holds one of core's forms may do at each moment, as core_form/modalform would do it, and the
 * question it adds: whether closing would lose what somebody changed.
 *
 * Pure: Jest pins it without a DOM. formhost.ts drives core's form with it, FormWindow.tsx draws it.
 *
 * @module     local_dimensions/hubv2/formphase
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * Opens the windows of the page's script (amd/src/central/plans_windows.js), for the Learning plans tab.
 *
 * Each is asked for once: until it is there, or ended, the same press opens no second one, as a double click would. What does not
 * open, and what the server refuses in one, is told. What a window changed comes by an event (usechanges.ts), since it may outlive
 * whoever asked for it.
 *
 * Some windows need what is known of a template that was read alone, as its own context. It is read then, and the window opens for
 * whoever still is where they asked: a person who went on is not called back.
 *
 * @module     local_dimensions/plans/usewindows
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * Whether anything that was asked for is being written still: what draws the tab anew waits for it, or nobody would be told how it
 * ended.
 *
 * @module     local_dimensions/plans/useworking
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * Copying a template. A copy cannot be undone, so its press is taken once: a second one while it is made is none.
 *
 * @module     local_dimensions/plans/usewrites
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The workspace of the Learning plans tab: the bar, and under it the list of templates, the open one with its competencies, and the
 * panel that describes what is chosen. Nothing of it draws the tab again.
 *
 * It draws and wires, and decides nothing: the store with its requests is useplans.ts's; what each action does useacts.ts's, with
 * the windows of the page's script (usewindows.ts), whose changes usechanges.ts hears; what a narrow page shows usenarrow.ts's;
 * what is open over the page uselayers.ts's; where the focus goes usefocushome.ts's. Each part says in its own words what it wants
 * of whoever draws it.
 *
 * With no template anywhere, or with nothing that could be read, one thing stands in the place of the three.
 *
 * @module     local_dimensions/plans/Workspace
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The workspace of the hub's Learning plans tab: its words first, and meanwhile the frame the page drew (Skeleton.tsx).
 *
 * @module     local_dimensions/plans/PlansHub
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
//# sourceMappingURL=bundle.js.map
