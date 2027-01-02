import{useEffect as EL,useRef as NL,useState as Ti}from"react";import{Component as qh,createRef as qi,useEffect as Gh,useRef as Gi}from"react";import{requireAsync as Wi}from"@moodle/lms/core/amd";import Oh from"@moodle/lms/core/pending";var z=(e,n)=>{let t=new Oh(`local_dimensions/hubv2:${e}`);return n.finally(()=>t.resolve())};var fe=e=>z("load",Wi("core/first").then(()=>Wi(e))),B=async e=>{try{await(await fe("local_dimensions/central/errors")).notifyError(e)}catch{window.console.error(e)}};var Ui=()=>window.location.reload();import{jsx as Ot,jsxs as Dr}from"react/jsx-runtime";var Hh=({title:e,text:n,button:t,busy:o=!1,buttonRef:s,onPress:r})=>Dr("div",{className:"local-dimensions-hubv2-oempty","data-region":"hub-fallen",children:[Ot("span",{className:"local-dimensions-hubv2-oempty-icon local-dimensions-hubv2-oempty-icon--warning","aria-hidden":"true",children:Ot("i",{className:"fa fa-triangle-exclamation"})}),Dr("div",{role:"alert",className:"local-dimensions-hubv2-emptysaid",children:[Ot("p",{className:"local-dimensions-hubv2-oempty-title",children:e}),n?Ot("p",{className:"local-dimensions-hubv2-oempty-text",children:n}):null]}),Dr("button",{ref:s,type:"button",className:"btn btn-outline-secondary","aria-disabled":o?!0:void 0,onClick:()=>o?void 0:r(),children:[o?Ot("span",{className:"spinner-border spinner-border-sm me-1","aria-hidden":"true"}):Ot("i",{className:"fa fa-rotate me-1","aria-hidden":"true"}),t]})]}),Kr=Hh;import{Fragment as Ih}from"react";import{Fragment as Bi,jsx as _e,jsxs as Ae}from"react/jsx-runtime";var Dh=8,Kh=[4,3],Fh=3,Wh=2,Uh=5,yo=(e,n)=>Array.from({length:e},(t,o)=>_e(Ih,{children:n},o)),Ht="local-dimensions-hubv2-frameword",Wr=_e("span",{className:"local-dimensions-sk-block"}),ze=_e("span",{className:"local-dimensions-sk-block local-dimensions-hubv2-sk-line"}),Fr=_e("span",{className:"local-dimensions-sk-block local-dimensions-hubv2-sk-mark"}),Bh=({frame:e})=>Ae("div",{className:"local-dimensions-hubv2-frameblocks local-dimensions-sk","aria-hidden":"true","aria-busy":"true",children:[e.outline?_e("div",{className:"local-dimensions-hubv2-frametree",children:yo(Dh,Ae("div",{className:"local-dimensions-hubv2-framerow",children:[Fr,ze]}))}):null,e.map?_e("div",{className:"local-dimensions-hubv2-framemap",children:Kh.map((n,t)=>_e("div",{className:"local-dimensions-hubv2-framecolumn",children:yo(n,Ae("div",{className:"local-dimensions-hubv2-framecard",children:[Fr,Ae("div",{className:"local-dimensions-hubv2-framelines",children:[ze,ze]})]}))},t))}):null,e.work?Ae("div",{className:"local-dimensions-hubv2-framemiddle",children:[ze,ze,yo(Uh,Ae("div",{className:"local-dimensions-hubv2-frameitem",children:[Fr,ze]}))]}):null,e.panel?Ae("div",{className:"local-dimensions-hubv2-framepanel",children:[ze,ze,ze,_e("div",{className:"local-dimensions-hubv2-framenumbers",children:yo(Fh,Wr)}),yo(Wh,Ae("div",{className:"local-dimensions-hubv2-framesection",children:[ze,ze]}))]}):null,e.rail?_e("div",{className:"local-dimensions-hubv2-framerail"}):null,e.none?Ae("div",{className:"local-dimensions-hubv2-framenone",children:[Wr,ze,ze]}):null]}),$h=({wayout:e,frame:n,place:t,children:o})=>{let s={...n.outlinewidth?{"--local-dimensions-hubv2-outline-width":`${n.outlinewidth}px`}:{},...n.panelwidth?{"--local-dimensions-hubv2-panel-width":`${n.panelwidth}px`}:{}};return Ae("div",{ref:t,style:s,className:`local-dimensions-hubv2-layout local-dimensions-hubv2-frame local-dimensions-hubv2-frame-${n.layout}`,children:[Ae("div",{className:"local-dimensions-hubv2-framebar",children:[Ae("span",{className:"local-dimensions-hubv2-framename local-dimensions-hubv2-framename-context",children:[_e("i",{className:`fa ${n.contexticon}`,"aria-hidden":"true"}),_e("span",{className:Ht,children:n.context})]}),n.none?null:Ae(Bi,{children:[n.work?null:_e("span",{className:"local-dimensions-hubv2-framename local-dimensions-hubv2-framename-structure",children:_e("span",{className:Ht,children:n.structure})}),_e("span",{className:"local-dimensions-hubv2-framefind local-dimensions-sk","aria-hidden":"true",children:Wr}),n.work?null:Ae("span",{className:"local-dimensions-hubv2-framename local-dimensions-hubv2-framename-view",children:[_e("span",{className:`${Ht} ${Ht}-wide`,children:n.view}),_e("span",{className:`${Ht} ${Ht}-narrow`,children:n.narrowview})]})]}),_e("a",{className:"local-dimensions-hubv2-frameway",href:e.url,title:e.label,children:e.label})]}),_e("div",{className:"local-dimensions-hubv2-framebody",children:o??Ae(Bi,{children:[Ae("p",{className:"local-dimensions-hubv2-framesaid",role:"status",children:[_e("span",{className:"local-dimensions-hubv2-framewait",children:e.waiting}),_e("span",{className:"local-dimensions-hubv2-frameslow",children:e.slow}),_e("span",{className:"local-dimensions-hubv2-framelost",children:e.lost})]}),_e(Bh,{frame:n})]})})]})},ko=$h;var dt='[data-region="structure"], [data-region="plans"]',$i=e=>`[data-region="${e?.closest(dt)?.getAttribute("data-region")??"structure"}"]`;import{jsx as wo}from"react/jsx-runtime";var ji=(e,n=()=>{})=>{let t=e?.closest(dt);t&&(t.dataset.stalled="1",fe("local_dimensions/central/context").then(o=>(o.follow(),n(),null)).catch(B))},Vi=e=>{e&&document.activeElement===e&&e.scrollIntoView({block:"nearest"})},zi=({wayout:e,frame:n})=>{let t=Gi(null),o=Gi(null);return Gh(()=>ji(t.current,()=>Vi(o.current)),[]),wo(ko,{wayout:e,frame:n,place:t,children:wo(Kr,{title:e.lost,button:e.reload,buttonRef:o,onPress:Ui})})},as=class extends qh{state={broken:!1,busy:!1};place=qi();button=qi();static getDerivedStateFromError(){return{broken:!0}}getSnapshotBeforeUpdate(){return document.activeElement}componentDidUpdate(n,t,o){this.state.broken&&!t.broken&&o&&!o.isConnected&&this.button.current?.focus({preventScroll:!0})}componentDidCatch(){ji(this.place.current,()=>Vi(this.button.current))}refresh=()=>{let n=this.place.current?.closest("[data-tab-content]");n&&(this.setState({busy:!0}),z("refresh",fe("local_dimensions/central/tabs").then(t=>t.reloadPane(n,null,{uncovered:!0}))).catch(B).finally(()=>this.setState({busy:!1})))};render(){let{labels:n,wayout:t,frame:o,children:s}=this.props;return wo("div",{ref:this.place,className:"local-dimensions-hubv2-root",children:this.state.broken?wo(ko,{wayout:t,frame:o,children:wo(Kr,{title:n.hubv2_broken,text:n.hubv2_broken_safe,button:t.refresh,busy:this.state.busy,buttonRef:this.button,onPress:this.refresh})}):s})}};import{useCallback as jh,useLayoutEffect as Vh,useRef as Yi,useState as zh}from"react";var Xi=".local-dimensions-hubv2-frameway",Yh='[data-region="hub-fallen"] button',Ji=(e,n)=>e?"workspace":n?"lost":"frame",Qi=()=>document.activeElement?.matches(Xi)??!1,Zi=(e,n)=>{let[t]=zh(Qi),o=Yi(t),s=Yi(null);return Vh(()=>{let r=document.activeElement===null||document.activeElement===document.body,a=o.current&&r;if(o.current=!1,!a)return;n==="workspace"&&s.current?.setAttribute("tabindex","-1"),{frame:e.current?.querySelector(Xi),lost:s.current?.querySelector(Yh),workspace:s.current}[n]?.focus({preventScroll:!0})},[e,n]),jh(()=>{o.current=Qi()&&(e.current?.contains(document.activeElement)??!1),s.current=e.current?.closest(dt)??null},[e])};import{getStrings as Qh}from"@moodle/lms/core/stringUtils";var Xh="local_dimensions";var el=(e,n)=>{let t=[...e.map(o=>({key:o,component:Xh})),...n.map(([o,s])=>({key:s,component:o}))];return Qh(t).then(o=>{let s={};return e.forEach((r,a)=>{s[r]=o[a]}),n.forEach(([r,a],i)=>{s[`${r}:${a}`]=o[e.length+i]}),s})};var D=(e,n)=>(e||"").split("{$a}").join(n),le=(e,n)=>Object.entries(n).reduce((t,[o,s])=>t.split(`{$a->${o}}`).join(s),e||""),Q=(e,n,t)=>D(t===1&&e[`${n}_one`]?e[`${n}_one`]:e[n],String(t));var Jh=["central_bar_showhiddencategories","central_links_nocourses","central_plans_countcohorts","central_plans_countcohorts_one","central_plans_nocompetencies","central_plans_removefilter","central_plans_showdisabled","central_removecompetency","central_removecompetency_confirm","central_rule_nochildren","central_usage_col_activity","central_usage_col_course","central_usage_col_shortname","central_usage_col_status","central_usage_noactivities","central_usage_noplans","contrast_attention","contrast_excellent","contrast_fail","contrast_pass","contrast_ratio","custombgcolor","customtextcolor","hubplans_about","hubplans_active","hubplans_active_one","hubplans_activeplans","hubplans_activeplans_one","hubplans_add","hubplans_add_already","hubplans_add_chosen","hubplans_add_chosen_one","hubplans_add_effect","hubplans_add_effect_plans","hubplans_add_effect_plans_one","hubplans_add_every","hubplans_add_find","hubplans_add_go","hubplans_add_gone","hubplans_add_hidden","hubplans_add_most","hubplans_add_nostructure","hubplans_add_refused","hubplans_add_structure","hubplans_add_title","hubplans_add_tostructures","hubplans_add_unknown","hubplans_add_unread","hubplans_addcompetencies","hubplans_added","hubplans_added_one","hubplans_added_some","hubplans_addundone","hubplans_addundone_one","hubplans_addundone_stillin","hubplans_addundone_stillin_one","hubplans_addundone_unknown","hubplans_addundone_unknown_one","hubplans_allcontexts","hubplans_allhidden","hubplans_back","hubplans_behaviour","hubplans_called","hubplans_cohortsget","hubplans_competencies","hubplans_completed","hubplans_completed_one","hubplans_corepage","hubplans_count","hubplans_count_one","hubplans_counthidden","hubplans_counthidden_one","hubplans_coursecount","hubplans_coursecount_one","hubplans_courses","hubplans_courses_all","hubplans_courses_failed","hubplans_courses_open","hubplans_created","hubplans_delete","hubplans_drag_at","hubplans_due_none","hubplans_due_on","hubplans_due_on_none","hubplans_due_on_one","hubplans_due_past","hubplans_due_soon","hubplans_due_soon_one","hubplans_duplicate","hubplans_duplicated","hubplans_duplicated_nodate","hubplans_edit","hubplans_editcompetency","hubplans_empty_reader","hubplans_empty_text","hubplans_empty_title","hubplans_ended","hubplans_ended_label","hubplans_ended_on","hubplans_exportlimit","hubplans_exportlist","hubplans_exportone","hubplans_exportready","hubplans_failed","hubplans_failed_text","hubplans_gone","hubplans_hidden","hubplans_hidden_note","hubplans_hide","hubplans_howseen","hubplans_ifleaves","hubplans_ifleaves_active","hubplans_ifleaves_active_one","hubplans_ifleaves_done","hubplans_ifleaves_done_one","hubplans_ifleaves_ratings","hubplans_import","hubplans_isback","hubplans_keys_back","hubplans_keys_courses","hubplans_keys_drag","hubplans_keys_follow","hubplans_keys_into","hubplans_keys_letters","hubplans_keys_out","hubplans_keys_panes","hubplans_keys_show","hubplans_keys_undo","hubplans_keys_where","hubplans_late","hubplans_late_label","hubplans_late_on","hubplans_linkgone","hubplans_links","hubplans_links_everywhere","hubplans_list","hubplans_loading","hubplans_move_changed","hubplans_move_inplan","hubplans_move_unknown","hubplans_moved","hubplans_movetoposition","hubplans_new","hubplans_new_nowhere","hubplans_new_where","hubplans_new_where_note","hubplans_nocourse","hubplans_nocourse_of","hubplans_nocourse_rule","hubplans_nocourse_yours","hubplans_none_has","hubplans_none_here","hubplans_notin","hubplans_notundone","hubplans_nowhidden","hubplans_nowvisible","hubplans_numbers","hubplans_options","hubplans_order","hubplans_order_plan","hubplans_order_structure","hubplans_people","hubplans_position","hubplans_position_field","hubplans_position_go","hubplans_position_title","hubplans_putback","hubplans_putback_unknown","hubplans_reading","hubplans_refused","hubplans_remove","hubplans_remove_forgood","hubplans_remove_unknown","hubplans_removed","hubplans_removed_plans","hubplans_removed_plans_one","hubplans_removenow","hubplans_resizelist","hubplans_search","hubplans_search_competencies","hubplans_search_hidden","hubplans_search_hidden_one","hubplans_search_morefound","hubplans_search_none","hubplans_search_templates","hubplans_show","hubplans_showit","hubplans_sort","hubplans_sort_due","hubplans_sort_name","hubplans_stillin","hubplans_tags","hubplans_templatefailed","hubplans_until","hubplans_using","hubplans_visibility_unknown","hubplans_wholesite","hubv2_actionsof","hubv2_appearance","hubv2_appearance_contrast","hubv2_appearance_notset","hubv2_branch_failed","hubv2_broken","hubv2_broken_safe","hubv2_bulk_more","hubv2_bulk_unselect","hubv2_competencies","hubv2_competencies_one","hubv2_context_button","hubv2_context_choose","hubv2_context_failed","hubv2_context_more","hubv2_context_none","hubv2_context_search","hubv2_description","hubv2_empty_title","hubv2_expandview","hubv2_form_discard","hubv2_form_keepwaiting","hubv2_form_leave","hubv2_form_leave_button","hubv2_form_leave_title","hubv2_form_unsaved","hubv2_form_unsaved_title","hubv2_fw_context","hubv2_fw_hidden","hubv2_fw_visibility","hubv2_insights_retry","hubv2_keys","hubv2_keys_click","hubv2_keys_doubleclick","hubv2_keys_drag","hubv2_keys_ends","hubv2_keys_firstwidth","hubv2_keys_fn","hubv2_keys_group_item","hubv2_keys_group_walk","hubv2_keys_hide","hubv2_keys_letters","hubv2_keys_menu","hubv2_keys_or","hubv2_keys_resize","hubv2_keys_rightclick","hubv2_keys_space","hubv2_keys_step","hubv2_keys_wheel","hubv2_keys_widest","hubv2_links_activities","hubv2_links_activities_of","hubv2_links_add","hubv2_links_addactivity","hubv2_links_atonce","hubv2_links_count","hubv2_links_count_one","hubv2_links_find","hubv2_links_findactivity","hubv2_links_findnew","hubv2_links_gone","hubv2_links_hidden","hubv2_links_hiddenfw","hubv2_links_islinked","hubv2_links_leave","hubv2_links_leave_title","hubv2_links_link","hubv2_links_link_of","hubv2_links_linked","hubv2_links_locked","hubv2_links_made","hubv2_links_moreactivities","hubv2_links_never","hubv2_links_noactivity","hubv2_links_nochoice","hubv2_links_nonehere","hubv2_links_noneleft","hubv2_links_noneseen","hubv2_links_notsaved","hubv2_links_now","hubv2_links_onactivity","hubv2_links_onactivity_of","hubv2_links_oncourse","hubv2_links_oncourse_of","hubv2_links_opencompetencies","hubv2_links_remove","hubv2_links_remove_of","hubv2_links_removeactivity","hubv2_links_removeactivity_title","hubv2_links_removecourse","hubv2_links_removecourse_title","hubv2_links_removeunseen","hubv2_links_rulemissing","hubv2_links_ruleset","hubv2_links_saved","hubv2_links_saving","hubv2_links_see","hubv2_links_see_of","hubv2_links_setrule","hubv2_links_shared","hubv2_links_shared_one","hubv2_links_title","hubv2_links_unknown","hubv2_links_unmade","hubv2_links_unread","hubv2_links_unread_activities","hubv2_links_whole","hubv2_loadmore","hubv2_more_failed","hubv2_moreactions","hubv2_move_readagain","hubv2_movecancelled","hubv2_movedown","hubv2_moveup","hubv2_moving","hubv2_nocolour","hubv2_outline_remaining","hubv2_outline_remaining_one","hubv2_panel_hide","hubv2_panel_show","hubv2_path","hubv2_resizepanel","hubv2_restoreview","hubv2_search_clear","hubv2_search_failed","hubv2_search_nonehelp","hubv2_search_waiting","hubv2_searchresults","hubv2_searchresults_one","hubv2_sheet_open","hubv2_tag1","hubv2_tag2","hubv2_type","hubv2_undo","hubv2_undo_key","hubv2_usage","hubv2_usage_activities","hubv2_usage_activities_one","hubv2_usage_clear","hubv2_usage_col_template","hubv2_usage_courses","hubv2_usage_courses_one","hubv2_usage_failed","hubv2_usage_find_activities","hubv2_usage_find_courses","hubv2_usage_find_templates","hubv2_usage_foundsofar","hubv2_usage_loading","hubv2_usage_newtab","hubv2_usage_noaccess","hubv2_usage_noaccess_courses","hubv2_usage_noaccess_templates","hubv2_usage_nomatch","hubv2_usage_nothingyet","hubv2_usage_opens","hubv2_usage_ormore","hubv2_usage_read","hubv2_usage_readnext","hubv2_usage_readnext_one","hubv2_usage_scoped","hubv2_usage_search_activities","hubv2_usage_search_courses","hubv2_usage_search_templates","hubv2_usage_seewindow","hubv2_usage_shown","hubv2_usage_templates","hubv2_usage_templates_one","hubv2_usage_title","hubv2_viewmenu","managecompetencies_context","managecompetencies_context_system","managetemplates_duedate","managetemplates_duedate_none"],Zh=[["core","add"],["core","cancel"],["core","closebuttontitle"],["core","coresystem"],["core","default"],["core","idnumber"],["core","loading"],["core","opensinnewwindow"],["core","refresh"],["core","remove"],["core_competency","competencies"],["core_langconfig","decsep"],["tool_lp","hidden"],["tool_lp","visible"]],nl=()=>el(Jh,Zh);import{useMemo as dh,useRef as xn,useState as mh}from"react";import{Fragment as nv,useEffect as nu,useId as tv,useRef as Oo,useState as ov}from"react";var xo=["whole","tools","views","context","search"],qn="local-dimensions-tip local-dimensions-tip-bottom",tl=xo.indexOf("search"),ol=e=>{let n=xo.findIndex((t,o)=>e(o));return n<0?xo.length-1:n};import{useEffect as jr,useRef as vs,useState as Ao}from"react";var sl=(e,n)=>n.key==="ArrowDown"&&!n.altKey&&e>0?{row:0,column:0}:null,rl=(e,n,t,o)=>{if(t.altKey||t.ctrlKey||t.metaKey||t.shiftKey)return null;let s=i=>({to:"cell",cell:{row:i,column:n.column<e[i]?n.column:0}}),r=e.length-1,a=o?"ArrowLeft":"ArrowRight";switch(t.key){case"ArrowDown":return s(Math.min(n.row+1,r));case"ArrowUp":return n.row===0?{to:"search"}:s(n.row-1);case"Home":return s(0);case"End":return s(r);case"ArrowLeft":case"ArrowRight":{let i=n.column+(t.key===a?1:-1);return{to:"cell",cell:{row:n.row,column:Math.max(0,Math.min(i,e[n.row]-1))}}}default:return null}};import{Fragment as sf,useImperativeHandle as rf,useRef as ll,useState as af}from"react";import{useLayoutEffect as ef,useRef as nf}from"react";var tf="button, a[href]",of="input, textarea",al=()=>document.activeElement===null||document.activeElement===document.body,il=e=>{let n=nf(null);return ef(()=>{let t=n.current;if(!(!t||!al())){if(t.isConnected&&!t.matches(of)){t.focus({preventScroll:!0});return}n.current=null,e(t)?.focus({preventScroll:t.isConnected})}}),n},Gn=e=>{let n=il(e);return{onFocus:t=>{n.current=t.target},onBlur:t=>{document.activeElement!==t.target&&(n.current=null)}}},jn=e=>{let n=il(e);return{onFocus:t=>{n.current=t.target},onClickCapture:t=>{al()&&t.target.closest(tf)?.focus({preventScroll:!0})}}};import{jsx as Ue,jsxs as mt}from"react/jsx-runtime";var lf="+more",Ur={plain:"local-dimensions-hubv2-poprow",current:"local-dimensions-hubv2-poprow local-dimensions-hubv2-poprow-current"},ul={plain:"local-dimensions-hubv2-poptitle",hidden:"local-dimensions-hubv2-poptitle local-dimensions-hubv2-poptitle-hidden"},uf=e=>{let{labels:n,label:t,rows:o,busy:s,rtl:r,listRef:a,onChoose:i,onLeave:l,toolsOf:d,onTool:u,onRowKey:m,onRowContext:c,onVisit:p,rowcount:b,more:f}=e,[h,g]=af({key:"",column:0}),P=ll(null),k=ll(0),E=o.map(S=>d?.(S)??[]),L=[...o.map(S=>S.key),...f?[lf]:[]],T=[...E.map(S=>S.length+1),...f?[1]:[]],M=Math.max(0,L.indexOf(h.key)),W=L[M]===h.key&&h.column<T[M]?h.column:0,v=(S,_)=>P.current?.querySelectorAll('[role="row"]')[S]?.querySelectorAll("button")[_];rf(a,()=>({enter:S=>v(Math.max(0,L.indexOf(S??"")),0)?.focus(),focusTool:(S,_)=>{let R=L.indexOf(S),x=R<0?-1:(E[R]??[]).findIndex(O=>O.id===_);return v(R,x+1)?.focus(),R>=0},stopAt:S=>{let _=L.indexOf(S);_>=0&&(g({key:S,column:0}),v(_,0)?.scrollIntoView?.({block:"nearest"}))},isOnMore:()=>v(o.length,0)===document.activeElement}));let w=Gn(()=>v(Math.min(k.current,L.length-1),0)),N=(S,_)=>{k.current=S,g({key:L[S],column:_}),o[S]&&p?.(o[S])},C=S=>{if(o[M]&&m?.(o[M],S,S.target)){S.preventDefault();return}let _=rl(T,{row:M,column:W},S,r);_&&(S.preventDefault(),_.to==="cell"?v(_.cell.row,_.cell.column)?.focus():l?.())},H=(S,_)=>({tabIndex:S===M&&_===W?0:-1,onFocus:()=>N(S,_)});return mt("div",{ref:P,role:"grid","aria-label":t,"aria-busy":s,"aria-rowcount":b,onKeyDown:C,...w,children:[o.map((S,_)=>mt("div",{role:"row",className:S.current?Ur.current:Ur.plain,"aria-rowindex":b===void 0?void 0:_+1,onContextMenu:c?R=>c(S,R):void 0,children:[Ue("div",{role:"gridcell",className:"local-dimensions-hubv2-popcell",children:mt("button",{type:"button",className:"local-dimensions-hubv2-popname","aria-current":S.current?"true":void 0,...H(_,0),onClick:()=>i(S),children:[Ue("span",{className:"local-dimensions-hubv2-poptick","aria-hidden":"true",children:S.current?Ue("i",{className:"fa fa-check"}):null}),mt("span",{className:"local-dimensions-hubv2-poptext",children:[Ue("span",{className:S.hidden?ul.hidden:ul.plain,title:S.name,children:S.name}),S.under.length>0||S.hidden?mt("span",{className:"local-dimensions-hubv2-popunder",children:[S.hidden?mt("span",{className:"local-dimensions-hubv2-status",title:S.hiddentip,children:[Ue("i",{className:"fa fa-eye-slash","aria-hidden":"true"}),n.hubv2_fw_hidden]}):null,S.under.map((R,x)=>mt(sf,{children:[x>0?" ":null,Ue("span",{className:"local-dimensions-hubv2-popfact",children:R})]},R))]}):null]}),S.note?Ue("span",{className:"local-dimensions-hubv2-popnote",children:S.note}):null]})}),E[_].map((R,x)=>Ue("div",{role:"gridcell",className:"local-dimensions-hubv2-poptoolcell",children:Ue("button",{type:"button",className:"local-dimensions-hubv2-iconbtn local-dimensions-hubv2-poptool","aria-label":`${R.label}: ${S.name}`,"aria-haspopup":R.expanded===void 0?void 0:"menu","aria-expanded":R.expanded,...H(_,x+1),onClick:O=>u?.(S,R.id,O.currentTarget),children:Ue("span",{className:"local-dimensions-hubv2-popface",title:R.label,"aria-hidden":"true",children:Ue("i",{className:`fa ${R.icon}`})})})},R.id))]},S.key)),f?Ue("div",{role:"row","aria-rowindex":o.length+1,className:Ur.plain,children:Ue("div",{role:"gridcell",className:"local-dimensions-hubv2-popcell",children:Ue("button",{type:"button",className:"local-dimensions-hubv2-popmore",...H(o.length,0),onClick:f.onMore,children:f.label})})}):null]})},cl=uf;import{useCallback as Ef,useEffect as El,useLayoutEffect as Nf,useRef as Tn,useState as Rf}from"react";import{createPortal as Pf}from"react-dom";var cf=e=>{let n=e;for(;n.parentNode&&n.parentNode!==document.body;)n=n.parentNode;return n},Lo=e=>e.isConnected&&(e.checkVisibility?.()??!0),df=e=>{let n=e[e.length-1];if(!(!n||Lo(n)))return[...e].reverse().find(Lo)??null},dl=e=>{let n=[],t=0,o=i=>{if(i instanceof HTMLElement&&i!==document.body){let l=cf(i);n=[...n.filter(d=>d.layer!==l&&d.layer.isConnected),{layer:l,element:i}]}},s=()=>{if(document.activeElement!==null&&document.activeElement!==document.body)return;let i=df(n.map(({element:l})=>l));i!==void 0&&(i??e())?.focus({preventScroll:!0})},r=i=>o(i.target),a=new MutationObserver(()=>{(document.activeElement===null||document.activeElement===document.body)&&(window.cancelAnimationFrame(t),t=window.requestAnimationFrame(s))});return o(document.activeElement),document.addEventListener("focusin",r),a.observe(document.body,{childList:!0,subtree:!0}),()=>{document.removeEventListener("focusin",r),a.disconnect(),window.cancelAnimationFrame(t)}};import{useEffect as mf,useRef as pf}from"react";var Eo=(e,n,t)=>{let o=t&&!e.contains(document.activeElement);o&&(e.style.display="none",e.getBoundingClientRect()),Object.entries(n).forEach(([s,r])=>{e.style[s]=r===null?"":`${r}px`}),o&&(e.style.display="")},ml=()=>{let e=pf(!0);return mf(()=>{e.current=!1},[]),e};var pl={frames:-3,tree:-2,crowd:-1,lines:0};var is=(e,n)=>e.branches[n]?.total??e.nodes[n]?.childcount??null;var pt=(e,n)=>{let t=[],o=e.nodes[n]?.parentid??0;for(;o!==0&&e.nodes[o]&&!t.includes(o);)t.unshift(o),o=e.nodes[o].parentid;return t},ls=(e,n,t)=>n===t||pt(e,n).includes(t);var us="f",hf={ariaRole:"presentation",ariaLabel:null,domAttributes:{"aria-hidden":!0}},ff={...hf,interactionWidth:0},LE={...ff,zIndex:pl.tree};var No=e=>`c${e}`,cs=e=>e===0?us:No(e);var hl=e=>!!(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey);var fl=e=>e.key.length===1&&e.key!==" "&&!e.altKey&&!e.ctrlKey&&!e.metaKey,ds=(e,n,t)=>{if(t===""||e.length===0)return null;let o=t.toLocaleLowerCase(),s=[...o].every(l=>l===o[0]),r=s?o[0]:o,a=e.findIndex(l=>l.key===n),i=a<0?0:a+(s?1:0);for(let l=0;l<e.length;l++){let d=e[(i+l)%e.length];if(d.name!==""&&d.name.toLocaleLowerCase().startsWith(r))return d.key}return null};var vl=e=>{if(e.length===0)return-1;let n=e.findIndex(o=>o.checked&&!o.disabled),t=n<0?e.findIndex(o=>!o.disabled):n;return t<0?0:t},gf=(e,n,t)=>{let[o,s]=t.rtl?["ArrowLeft","ArrowRight"]:["ArrowRight","ArrowLeft"];return n===o?e?.opens&&!e.disabled?"into":null:n===s&&t.inner?"out":null},_l=(e,n,t,o="",s={rtl:!1,inner:!1})=>{let r={active:n,run:null,close:!1,out:!1,handled:!0},a=e.length;if(t.key==="Escape"||t.key==="Tab")return{...r,close:!0};if(a===0||t.altKey||t.ctrlKey||t.metaKey)return{...r,handled:!1};switch(t.key){case"ArrowDown":return{...r,active:(n+1)%a};case"ArrowUp":return{...r,active:(n-1+a)%a};case"Home":return{...r,active:0};case"End":return{...r,active:a-1};case"Enter":case" ":return e[n]&&!e[n].disabled?{...r,run:n}:r;default:break}let i=gf(e[n],t.key,s);if(i!==null)return i==="into"?{...r,run:n}:{...r,out:!0};if(t.key.length===1&&o!==""){let l=e.map((u,m)=>({key:String(m),name:u.label})),d=ds(l,String(n),o);return d===null?r:{...r,active:Number(d)}}return{...r,handled:!1}},gl=(e,n,t,o,s=8)=>{let r=e.x,a=e.x-n.width,i=r+n.width<=t.width-s,l=o?a>=s:!i,d=e.y+n.height>t.height-s&&e.y-n.height>=s,u=d?e.y-n.height:e.y;return{left:Math.max(s,Math.min(l?a:r,t.width-s-n.width)),top:Math.max(s,Math.min(u,t.height-s-n.height)),above:d}},yl=(e,n,t,o,s)=>Math.max(s,Math.min(o?e.left:e.right-n,t-s-n)),kl=(e,n,t,o,s,r=6,a=8)=>{let i=yl(e,n.width,t.width,s,a),l=Math.min(t.height,o?o.bottom:t.height)-a,d=Math.max(0,o?o.top:0)+a,u=e.bottom+r,m=e.top-r-n.height;if(u+n.height<=l)return{left:i,top:u,above:!1};if(m>=d)return{left:i,top:m,above:!0};let c=t.height-u,p=e.top-r,b=c>=p?u:m;return{left:i,top:Math.max(a,Math.min(b,t.height-a-n.height)),above:c<p}},wl=(e,n,t,o,s=6,r=8)=>{let a=Math.min(n.width,t.width-2*r),i=yl(e,a,t.width,!o,r),l=t.height-r-(e.bottom+s),d=e.top-s-r;if(l>=n.least)return{left:i,top:e.bottom+s,width:a,maxheight:l,foot:null};if(d>=n.least)return{left:i,top:e.top-s-n.least,width:a,maxheight:n.least,foot:e.top-s};let u=Math.max(r,t.height-r-n.least);return{left:i,top:u,width:a,maxheight:t.height-r-u,foot:null}};import{useCallback as ms,useEffect as yf,useLayoutEffect as kf,useRef as Br}from"react";var ps="--local-dimensions-hubv2-window",Po="local-dimensions-hubv2-scrim--low",wf="local-dimensions-hubv2-scrim--least",xf=[[Po,30],[wf,15]],xl=(e,n)=>{let t=parseFloat(getComputedStyle(document.documentElement).fontSize)||16;return xf.filter(([o,s])=>{let r=e.classList.contains(o);return e.classList.toggle(o,n<=s*t)!==r}).length>0},Ro=()=>{let e=window.visualViewport;if(!e)return{height:window.innerHeight,top:0};let n=Math.abs(e.scale-1)>.01;return{height:Math.round(Math.min(window.innerHeight,e.height*e.scale)),top:n?0:Math.round(e.offsetTop)}},It=e=>{let n=Br(e);n.current=e,kf(()=>{let t=window.visualViewport;if(!t)return;let o=0,s=()=>{o===0&&(o=window.requestAnimationFrame(()=>{o=0,n.current(Ro())}))};return n.current(Ro()),t.addEventListener("resize",s),t.addEventListener("scroll",s),()=>{window.cancelAnimationFrame(o),t.removeEventListener("resize",s),t.removeEventListener("scroll",s)}},[])},Lf=250,Ll=(e,n=!1)=>{let t=Br(e);t.current=e;let o=Br({frame:0,rest:0}),s=ms(()=>{window.cancelAnimationFrame(o.current.frame),window.clearTimeout(o.current.rest),o.current={frame:0,rest:0}},[]),r=ms(()=>{window.clearTimeout(o.current.rest),o.current.rest=window.setTimeout(()=>{o.current.rest=0,t.current()},Lf)},[]);return yf(()=>(document.addEventListener("pointerdown",s,!0),()=>{document.removeEventListener("pointerdown",s,!0),s()}),[s]),{ask:ms(()=>{r(),n||(window.cancelAnimationFrame(o.current.frame),o.current.frame=window.requestAnimationFrame(()=>{o.current.frame=0,t.current()}))},[r,n]),moved:ms(()=>{o.current.rest!==0&&r()},[r])}};import{jsx as $r,jsxs as Nl}from"react/jsx-runtime";var Sf='button:not([disabled]):not([tabindex="-1"]), input:not([disabled]):not([tabindex="-1"]), a[href]:not([tabindex="-1"]), [tabindex="0"]',Tf='.local-dimensions-hubv2-menu, [data-region="move-toast"]',Cf=e=>{let{label:n,region:t,id:o,anchor:s,width:r,listroom:a,initialFocus:i,rtl:l,tied:d=!1,head:u,children:m,foot:c,passes:p,onClose:b}=e,f=Tn(null),h=Tn(null),g=Tn(null),P=Tn(null),k=ml(),[E,L]=Rf(!1),T=Tn(!0),M=Tn(0),W=Tn(null),v=Tn(0),w=Tn({onClose:b,anchor:s,width:r,listroom:a,rtl:l,tied:d});w.current={onClose:b,anchor:s,width:r,listroom:a,rtl:l,tied:d};let N=Ef(()=>{let{anchor:_,width:R,listroom:x,rtl:O,tied:K}=w.current,A=f.current;if(!A)return;if(!Lo(_)){w.current.onClose();return}k.current&&Eo(A,{left:0,top:0,bottom:null,width:R,minHeight:null},!1);let y=A.offsetHeight-A.clientHeight,I=Math.max(M.current,y+(h.current?.offsetHeight??0)+x+(g.current?.offsetHeight??0));M.current=I;let U={width:window.innerWidth,height:Ro().height};W.current=(K?W.current:null)??_.getBoundingClientRect();let $=wl(W.current,{width:R,least:I},U,O),G=K?$.foot:null;v.current=G===null?0:Math.max(v.current,A.offsetHeight),Eo(A,{left:$.left,top:G===null?$.top:null,bottom:G===null?null:window.innerHeight-G,width:$.width,minHeight:G===null?null:Math.min(v.current,$.maxheight),maxHeight:$.maxheight},k.current),L($.maxheight<I)},[k]);Nf(()=>{N();let _=typeof ResizeObserver>"u"?null:new ResizeObserver(N);[h.current,g.current,w.current.tied?P.current:null].forEach(x=>x&&_?.observe(x));let R=()=>{M.current=0,W.current=null,N()};return window.addEventListener("resize",R),window.addEventListener("scroll",N,!0),()=>{_?.disconnect(),window.removeEventListener("resize",R),window.removeEventListener("scroll",N,!0)}},[N,s]),It(N),El(()=>{(window.matchMedia?.("(pointer: coarse)").matches??!1?f.current:i.current??f.current)?.focus({preventScroll:!0})},[i]),El(()=>{let _=x=>{let O=x.target;O&&(f.current?.contains(O)||w.current.anchor.contains(O)||O.closest(Tf))||w.current.onClose()},R=x=>{(x.movementX||x.movementY)&&(T.current=!1)};return document.addEventListener("pointerdown",_,!0),document.addEventListener("pointermove",R,!0),()=>{document.removeEventListener("pointerdown",_,!0),document.removeEventListener("pointermove",R,!0)}},[]);let C=_=>{let{left:R,right:x,top:O,bottom:K}=(d?W.current:null)??s.getBoundingClientRect(),A=_.clientX>=R&&_.clientX<=x&&_.clientY>=O&&_.clientY<=K;T.current&&A&&_.nativeEvent.pointerType==="mouse"&&(_.preventDefault(),_.stopPropagation(),s.focus(),b())},H=_=>{let R=[...f.current?.querySelectorAll(Sf)??[]].filter(Lo),x=document.activeElement;return R.length===0||(_?x===R[0]||x===f.current:x===R[R.length-1])};return Pf(Nl("div",{ref:f,id:o,className:E?"local-dimensions-hubv2-popover local-dimensions-hubv2-popover-short":"local-dimensions-hubv2-popover",role:"dialog","aria-label":n,"data-region":t,tabIndex:-1,onKeyDown:_=>{p?.(_)||(_.stopPropagation(),!(_.defaultPrevented||!(_.key==="Escape"||_.key==="Tab"&&H(_.shiftKey)))&&(_.preventDefault(),s.focus(),b()))},onClickCapture:C,children:[$r("div",{ref:h,className:"local-dimensions-hubv2-popover-head",children:u}),Nl("div",{className:"local-dimensions-hubv2-popover-body",children:[$r("div",{ref:P,className:"local-dimensions-hubv2-popover-list",children:m}),c?$r("div",{ref:g,className:"local-dimensions-hubv2-popover-foot",children:c}):null]})]}),document.body)},bs=Cf;var Rl=e=>e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");var hs=e=>/^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(e);var en=(e,n)=>{let t;try{t=new URL(e)}catch{return""}return t.protocol!=="http:"&&t.protocol!=="https:"||t.origin!==n?"":e};var So=25,Pl={rows:[],typed:"",query:"",reading:null,failed:null,total:null,done:!1,stale:!1},Sl=({id:e,fullname:n,shortname:t,courseurl:o},s)=>({id:e,name:n,code:t,url:en(o,s)}),Tl=(e,n)=>({...e,reading:n,failed:null,...n==="first"?{rows:[],total:null,done:!1}:{}}),Cl=(e,n)=>{if(e.reading==="again"&&!e.done)return{...e,reading:null,total:n.total,stale:!1};let t=new Set(e.rows.map(({id:o})=>o));return{...e,rows:[...e.rows,...n.items.filter(({id:o})=>!t.has(o))],reading:null,total:n.total,done:n.done,stale:!1}},Al=e=>({...e,reading:null,failed:e.reading}),qr=(e,n,t)=>{if(e.total===null)return e;let o=e.rows.some(s=>s.id===n);return t?o?{...e,total:Math.max(0,e.total-1)}:e:o?{...e,total:e.total+1}:{...e,stale:!0}},fs=(e,n)=>{let t=e.rows.length,o=e.rows.filter(({id:r})=>!n(r)).length,s=Math.max(e.total??0,o);return{shown:t,total:s+t-o,left:e.done?0:s-o}};var Mf=9e4,Ol=e=>{let n=0,t=new Promise((o,s)=>{n=window.setTimeout(()=>s(new Error("HTTP 504: Gateway Timeout")),Mf)});return Promise.race([e,t]).finally(()=>window.clearTimeout(n))},Of=e=>Ol(fe("core/ajax").then(n=>Promise.all(n.call(e)))),he=(e,n)=>Of([{methodname:e,args:n}]).then(([t])=>t);var Hl=(e,n)=>he("local_dimensions_search_structure",{frameworkid:e,query:n,limitfrom:0,limitnum:25}),bt=25,To=(e,n)=>he("local_dimensions_search_categories",{query:e,includehidden:n,limitnum:bt}).then(t=>t.items);var ht=async e=>{let n=e.map(t=>({methodname:"local_dimensions_competency_usage",args:t}));try{let t=await fe("core/ajax");return(await Ol(Promise.allSettled(t.call(n)))).map(s=>s.status==="fulfilled"?s.value:null)}catch{return e.map(()=>null)}},Co=(e,{query:n="",exclude:t=[],limit:o=1,only:s})=>he("local_dimensions_get_competency_links",{competencyid:e,query:n,excludecourseids:t.join(","),limitnum:o,...s===void 0?{}:{onlycourseid:s}}),Gr=(e,n)=>he("local_dimensions_get_competency_module_links",{competencyid:e,courseid:n}),Il=(e,n,t,o)=>he("local_dimensions_search_linkable_courses",{competencyid:e,query:n,excludecourseids:t.join(","),limitnum:o}).then(({items:s,total:r})=>({items:s.map(a=>Sl(a,window.location.origin)),total:r})),Dl=(e,n)=>he("local_dimensions_link_competency_course",{competencyid:e,courseid:n}),Kl=(e,n)=>he("local_dimensions_unlink_competency_course",{competencyid:e,courseid:n}).then(({success:t})=>t),Fl=(e,n,t)=>he("local_dimensions_set_course_link_outcome",{competencyid:e,courseid:n,ruleoutcome:t}).then(({success:o})=>o),Wl=(e,n)=>he("local_dimensions_link_competency_module",{competencyid:e,cmid:n}).then(({ruleoutcome:t})=>t),Ul=(e,n)=>he("local_dimensions_unlink_competency_module",{competencyid:e,cmid:n}).then(({success:t})=>t),Bl=(e,n,t)=>he("local_dimensions_set_module_link_outcome",{competencyid:e,cmid:n,ruleoutcome:t}).then(({success:o})=>o);import{Fragment as Uf,jsx as hn,jsxs as ft}from"react/jsx-runtime";var Hf={frameworks:{words:"hubv2_fw_count",of:"frameworkcount"},templates:{words:"hubplans_count",of:"templatecount"}},If=300,Df=384,Kf=240,Ff=(e,n)=>n.type==="system"?e.managecompetencies_context_system:n.name,$l=({labels:e,context:n,open:t,listid:o,buttonRef:s,onPress:r,whole:a})=>{let i=a?.current&&!n.locked?a.label:null,l=n.needscategory&&i===null,d=i??(l?e.hubv2_context_choose:Ff(e,n)),u=n.type==="system"?"fa-globe":"fa-folder",m=hn("i",{className:`fa ${i===null?u:"fa-layer-group"} local-dimensions-hubv2-bar-icon`,"aria-hidden":"true"}),c=hn("span",{className:"local-dimensions-hubv2-bar-contextname",children:d}),p=i??(n.path||d);return n.locked?ft("span",{className:`${qn} local-dimensions-hubv2-bar-context local-dimensions-hubv2-bar-fixed`,"data-dim-tip":p,"data-said":p===d?"":void 0,"data-region":"bar-context",children:[m,c]}):ft("button",{ref:s,type:"button",className:`${qn} local-dimensions-hubv2-barbtn local-dimensions-hubv2-bar-context`,"data-region":"bar-context","data-dim-tip":p,"data-said":p===d?"":void 0,"aria-label":l?d:D(e.hubv2_context_button,d),"aria-haspopup":"dialog","aria-expanded":t,"aria-controls":t?o:void 0,onClick:r,children:[m,c,hn("i",{className:"fa fa-chevron-down local-dimensions-hubv2-iconbtn-chevron","aria-hidden":"true"})]})},Wf=(e,n,t,o,{whole:s,noun:r="frameworks",offers:a=()=>!0}={})=>{let i=e.managecompetencies_context_system,{words:l,of:d}=Hf[r],u=!s?.current,m=b=>({key:String(b.id),name:b.ownname,under:b.name===b.ownname?[]:[b.name],note:b[d]<0?"":Q(e,l,b[d]),hidden:b.hidden,current:u&&n.type==="coursecat"&&n.id===b.id,choice:{type:"coursecat",category:b}}),c=o.filter(a);if(t===""&&n.id>0){let b=c.findIndex(h=>h.id===n.id),f=b<0?{id:n.id,name:n.path,ownname:n.name,hidden:n.hidden,frameworkcount:-1,templatecount:-1}:c.splice(b,1)[0];(b>=0||a(f))&&c.unshift(f)}let p=c.map(m);return n.cansystem&&i.toLowerCase().includes(t.toLowerCase())&&p.unshift({key:"system",name:i,under:[],note:"",hidden:!1,current:u&&n.type==="system",choice:{type:"system"}}),s&&s.label.toLowerCase().includes(t.toLowerCase())&&p.unshift({key:"whole",name:s.label,under:[],note:"",hidden:!1,current:s.current,choice:null}),p},_s=e=>{let{labels:n,context:t,id:o,anchor:s,rtl:r,onClose:a,onChoose:i,whole:l,noun:d,offers:u,intro:m,title:c=n.managecompetencies_context}=e,[p,b]=Ao(""),[f,h]=Ao(null),[g,P]=Ao(null),[k,E]=Ao(!1),[L,T]=Ao(0),M=vs(null),W=vs(null),v=vs(0),w=vs(null),N=p.trim(),C=Wf(n,t,g?.query??"",g?.items??[],{whole:l,noun:d,offers:u}),H=g!==null&&g.query===N&&g.hidden===f;jr(()=>{fe("local_dimensions/central/preferences").then(K=>h(t.offershidden&&K.getNav().showhiddencats===!0)).catch(B)},[t.offershidden]),jr(()=>{if(f===null)return;let K=++v.current,A=window.setTimeout(()=>{z("categories",To(N,f)).then(y=>(K===v.current&&(P({query:N,hidden:f,items:y}),E(!1)),null),()=>(K===v.current&&(w.current=null,E(!0)),null)).catch(B)},N===""?0:If);return()=>{v.current++,window.clearTimeout(A)}},[N,f,L]);let S=K=>{K.current?(s.focus(),a()):K.choice===null?l?.onChoose():i(K.choice)};jr(()=>{H&&w.current===N&&(w.current=null,C.length>0&&S(C[0]))},[H,N]);let _=K=>{sl(C.length,K)?(K.preventDefault(),W.current?.enter()):K.key==="Enter"&&(K.preventDefault(),H&&C.length>0?S(C[0]):H||(w.current=N))},R=K=>{h(K),fe("local_dimensions/central/context").then(A=>A.keepHiddenCategories(K)).catch(B)},x=ft("div",{className:"local-dimensions-hubv2-popsearch",children:[hn("i",{className:"fa fa-magnifying-glass","aria-hidden":"true"}),hn("input",{ref:M,type:"search",autoComplete:"off",value:p,"aria-label":n.hubv2_context_search,placeholder:n.hubv2_context_search,onKeyDown:_,onChange:K=>{w.current=null,b(K.target.value)}})]}),O=t.offershidden?ft("label",{className:"local-dimensions-hubv2-popitem",children:[hn("input",{type:"checkbox",className:"local-dimensions-hubv2-popbox",checked:f===!0,onChange:K=>R(K.target.checked)}),n.central_bar_showhiddencategories]}):null;return ft(bs,{label:c,region:"context-picker",id:o,anchor:s,width:Df,listroom:Kf,initialFocus:M,rtl:r,foot:O,onClose:a,head:m?ft(Uf,{children:[m,x]}):x,children:[hn("div",{className:"visually-hidden","aria-live":"polite",children:H&&N!==""?Q(n,"hubv2_searchresults",C.length):""}),C.length>0?hn(cl,{labels:n,label:c,rows:C,busy:!H&&!k,rtl:r,listRef:W,onChoose:S,onLeave:()=>M.current?.focus()}):null,k?ft("p",{className:"local-dimensions-hubv2-popline",role:"alert",children:[n.hubv2_context_failed,hn("button",{type:"button",className:"btn btn-link btn-sm",onClick:()=>{M.current?.focus(),E(!1),T(K=>K+1)},children:n.hubv2_insights_retry})]}):null,!k&&H&&C.length===0&&g.items.length<bt?hn("p",{className:"local-dimensions-hubv2-popline",children:n.hubv2_context_none}):null,H&&g.items.length>=bt?hn("p",{className:"local-dimensions-hubv2-popline",children:n.hubv2_context_more}):null]})};import{useEffect as Jf,useId as zl,useMemo as Zf,useRef as Yr,useState as Yl}from"react";var Bf='button, a, input, label, select, textarea, [role="toolbar"], .local-dimensions-hubv2-otoggle-on, .local-dimensions-hubv2-oeditor',$f='textarea, [contenteditable="true"], input:not([type="checkbox"])',Mo=(e,n)=>Math.abs(n.x-e.x)<=5&&Math.abs(n.y-e.y)<=5;var gs=e=>e.closest(Bf)!==null,Be=e=>{let n=e.repeat&&(e.key==="Enter"||e.key===" ");return n&&e.preventDefault(),n},vt=e=>e.closest($f)!==null;import{useCallback as jf,useEffect as Vf,useRef as zf,useState as Gl}from"react";var RN=Symbol("stopped"),ke=e=>typeof e=="object"&&e!==null&&("errorcode"in e||"error"in e&&!(e instanceof Error)),Gf=["framework_gone","invalidrecordunknown","invalidrecord","invalidcoursemodule"],Vr=e=>ke(e)&&Gf.includes(String(e.errorcode)),Dt=e=>{let{message:n,error:t,exception:o}=e??{};return[n,o?.message,t].find(s=>typeof s=="string")??""};var Kt=e=>e.normalize("NFD").replace(/[̀-ͯ]/g,"").toLocaleLowerCase(),ql=e=>e.trim().length>=2;var Yf=300,jl={status:"idle",found:null},Vl=(e,n,t)=>{let[o,s]=Gl(jl),[r,a]=Gl(0),i=n.trim(),l=zf(t);l.current=t,Vf(()=>{if(!ql(i)){s(jl);return}let u=!1;s(({found:c})=>({status:"waiting",found:c&&c.items.length>0?c:null}));let m=window.setTimeout(()=>{z("search",Hl(e,i)).then(c=>({status:"found",found:{query:i,...c}}),c=>(!u&&ke(c)&&B(c),{status:"failed",found:null})).then(c=>(u||(s(c),l.current?.()),null)).catch(B)},Yf);return()=>{u=!0,window.clearTimeout(m)}},[i,e,r]);let d=jf(()=>a(u=>u+1),[]);return{...o,again:d}};import{useEffect as Qf,useState as Xf}from"react";var zr=500,$e=e=>{let[n,t]=Xf("");return Qf(()=>{if(e==="")return;let o=window.setTimeout(()=>t(e),zr);return()=>{window.clearTimeout(o),t("")}},[e]),n===e?n:""};import{jsx as Re,jsxs as ys}from"react/jsx-runtime";var Ql=e=>[e.idnumber,e.path].filter(Boolean).join(" \xB7 "),Xl=({icon:e,title:n,text:t,button:o,onPress:s})=>ys("div",{className:"local-dimensions-hubv2-oempty","data-region":"search-empty",children:[Re("span",{className:"local-dimensions-hubv2-oempty-icon","aria-hidden":"true",children:Re("i",{className:`fa ${e}`})}),Re("p",{className:"local-dimensions-hubv2-oempty-title",children:n}),t?Re("p",{className:"local-dimensions-hubv2-oempty-text",children:t}):null,Re("button",{type:"button",className:"btn btn-sm btn-outline-secondary",onClick:s,children:o})]}),ev=e=>{let{labels:n,frameworkid:t,onChoose:o,fieldRef:s,stays:r=!1,leaves:a=null,note:i,text:l="",onText:d}=e,[u,m]=Yl(l),[c,p]=Yl(!1),b=zl(),f=zl(),h=Yr(null),g=Yr(null),P=Yr(!1),{status:k,found:E,again:L}=Vl(t,u,()=>{p(r||!P.current&&(h.current?.contains(document.activeElement)??!1))}),T=k==="waiting",M=$e(T?n.hubv2_search_waiting:"");Jf(()=>{if(!c||r)return;let A=y=>{h.current?.contains(y.target)||p(!1)};return document.addEventListener("pointerdown",A,!0),()=>document.removeEventListener("pointerdown",A,!0)},[c,r]);let W=A=>{!r&&A.relatedTarget&&!h.current?.contains(A.relatedTarget)&&p(!1)},v=A=>{r||(c&&k!=="idle"&&(A.preventDefault(),A.stopPropagation()),P.current=!0,p(!1))},w=A=>{A.key==="Escape"?v(A):A.key==="ArrowDown"&&c&&g.current&&(A.preventDefault(),g.current.querySelector("button")?.focus())},N=A=>{m(A),d?.(A)},C=A=>{if(r&&Be(A))return;let y=[...g.current?.querySelectorAll("button")??[]],I=y.indexOf(document.activeElement);if(A.key==="ArrowDown"||A.key==="ArrowUp"){A.preventDefault();let U=A.key==="ArrowDown"?Math.min(I+1,y.length-1):I-1;(U<0?document.getElementById(f):y[U])?.focus()}else A.key==="Escape"&&!r&&(document.getElementById(f)?.focus(),v(A))},H=E?.items.filter(({id:A})=>A!==a)??[],S=()=>document.getElementById(f)?.focus(),_=A=>k==="failed"?Re(Xl,{icon:"fa-triangle-exclamation",title:n.hubv2_search_failed,button:n.hubv2_insights_retry,onPress:()=>{S(),L()}}):A===null||T&&H.length===0?Re("p",{className:"local-dimensions-hubv2-search-wait",children:n.hubv2_search_waiting}):A.items.length>0?null:Re(Xl,{icon:"fa-magnifying-glass",title:D(n.hubv2_search_none,A.query),text:n.hubv2_search_nonehelp,button:n.hubv2_search_clear,onPress:()=>{N(""),S()}}),R=Zf(()=>{let A=E?.items.filter(({id:y})=>y!==a).length??0;return E===null||A===0&&E.items.length>0?"":Q(n,"hubv2_searchresults",E.total-E.items.length+A)},[E,n]),x=()=>T?M:k==="failed"?n.hubv2_search_failed:R,O=_(E),K=c&&k!=="idle"&&(O!==null||H.length>0);return ys("div",{ref:h,className:"local-dimensions-hubv2-search",onBlur:W,children:[Re("label",{className:"visually-hidden",htmlFor:f,children:n.hubv2_search}),T?Re("span",{className:"local-dimensions-hubv2-search-spin","aria-hidden":"true",children:Re("span",{className:"spinner-border spinner-border-sm"})}):Re("i",{className:"fa fa-magnifying-glass local-dimensions-hubv2-search-icon","aria-hidden":"true"}),Re("input",{ref:s,id:f,type:"search",className:"local-dimensions-hubv2-search-field",placeholder:n.managecompetencies_searchplaceholder,value:u,autoComplete:"off","aria-expanded":K,"aria-controls":b,onChange:A=>{P.current=!1,p(!0),N(A.target.value)},onFocus:()=>{P.current=!1,p(k!=="idle")},onKeyDown:w}),Re("div",{className:"visually-hidden","aria-live":"polite",children:x()}),K?ys("div",{ref:g,className:"local-dimensions-hubv2-search-results",onKeyDown:C,children:[O,Re("ul",{id:b,className:"list-unstyled mb-0",children:H.map(A=>Re("li",{children:ys("button",{type:"button",className:"local-dimensions-hubv2-search-hit",onClick:y=>{r&&y.detail>1||(p(r),o(A))},children:[Re("span",{className:"local-dimensions-hubv2-search-name",children:A.shortname}),Ql(A)?Re("span",{className:"local-dimensions-hubv2-search-path",children:Ql(A)}):null,i?.(A.id)?Re("span",{className:"local-dimensions-hubv2-search-note",children:i(A.id)}):null]})},A.id))})]}):null]})},Jl=ev;import{useLayoutEffect as Zl,useRef as Qr}from"react";var eu=(e,n)=>{let t=Qr({key:"",width:-1,step:-1}),o=Qr(n);o.current=n;let s=Qr(r=>{let a=e.current;if(!a)return;let{stacked:i,weight:l,onStep:d}=o.current,u=[i,l,a.textContent].join(`
`),m=t.current,c=r!=="font"&&m.key===u;if(c&&r==="drawn"&&typeof ResizeObserver<"u")return;let p=a.clientWidth;if(c&&m.width===p)return;let b=i?xo.length-1:ol(f=>(a.dataset.step=String(f),a.scrollWidth<=a.clientWidth));a.dataset.step=String(b),t.current={key:u,width:p,step:b},m.step!==b&&d(b)});Zl(()=>s.current("drawn")),Zl(()=>{let r=e.current,a=typeof ResizeObserver>"u"?null:new ResizeObserver(()=>s.current("size"));r&&a?.observe(r);let i=!1;return document.fonts?.ready.then(()=>i?null:s.current("font")).catch(()=>null),()=>{i=!0,a?.disconnect()}},[e])};import{jsx as Vn,jsxs as iv}from"react/jsx-runtime";var sv=360,rv=160,Xr=(e,n)=>{e!==null&&e.contains(document.activeElement)&&n?.focus({preventScroll:!0})},av=e=>{let{labels:n,context:t,rtl:o,stacked:s,weight:r="",buttons:a,layer:i,onLayer:l,onContext:d,search:u,searchslot:m,noun:c,whole:p,structure:b,views:f,options:h,children:g}=e,P=Oo(null),k=Oo(null),E=Oo(null),L=Oo(null),T=Oo(null),[M,W]=ov(!1),v=tv(),w=`${v}-search`,N=m??(u&&{label:n.hubv2_search,draw:(x,O)=>Vn(Jl,{labels:n,frameworkid:u.frameworkid,fieldRef:x,onChoose:K=>{O(),u.onChoose(K)}})});eu(P,{stacked:s,weight:r,onStep:x=>{let O=x>=tl;O?Xr(k.current,E.current):(Xr(E.current,L.current),Xr(document.getElementById(w),L.current)),W(O)}});let C=i==="search"&&M&&N!==void 0;nu(()=>{i==="search"&&!M&&l(null)},[i,M,l]),nu(()=>{let x=P.current?.closest(dt);x?.dataset.stalled&&(delete x.dataset.stalled,fe("local_dimensions/central/context").then(O=>O.follow()).catch(B))},[]);let H={views:f,field:N?Vn("div",{ref:k,className:"local-dimensions-hubv2-bar-search",children:N.draw(L,()=>{})}):null,find:N?Vn("button",{ref:E,type:"button",className:`${qn} local-dimensions-hubv2-barbtn local-dimensions-hubv2-bar-find`,"data-dim-tip":N.label,"aria-label":N.label,"aria-haspopup":"dialog","aria-expanded":C,"aria-controls":C?w:void 0,onClick:()=>l(i==="search"?null:"search"),children:Vn("i",{className:"fa fa-magnifying-glass","aria-hidden":"true"})}):null},S=a.context.current??a.view.current,_=()=>{S?.focus(),l(null)},R=p&&{...p,onChoose:()=>{_(),p.onChoose()}};return iv("div",{ref:P,"data-region":"hub-bar",className:s?"local-dimensions-hubv2-bar local-dimensions-hubv2-bar-stacked":"local-dimensions-hubv2-bar",children:[h?null:Vn($l,{labels:n,context:t,open:i==="context",listid:`${v}-context`,buttonRef:a.context,whole:p,onPress:()=>l(i==="context"?null:"context")}),b,(h?["field","views","find"]:["field","find","views"]).map(x=>Vn(nv,{children:H[x]},x)),h??g,C&&E.current?Vn(bs,{label:N.label,region:"bar-search",id:w,anchor:E.current,width:sv,listroom:rv,initialFocus:T,rtl:o,onClose:()=>l(null),head:null,children:N.draw(T,()=>l(null))}):null,i==="context"&&S?Vn(_s,{labels:n,context:t,id:`${v}-context`,anchor:S,rtl:o,noun:c,whole:R,onClose:()=>l(null),onChoose:x=>{_(),d(x)}}):null]})},tu=av;var ou=(e,{current:n,usagelevel:t,canmanage:o})=>e!=="usage"||e===n?!0:t===null?o:t!=="none";var ea=[{id:"edit",scope:"node",group:1,label:"hubv2_edit",icon:"fa-pen",shortcut:{key:"Enter",alt:!0},changes:!0},{id:"rename",scope:"node",group:1,label:"hubv2_cmd_rename",icon:"fa-i-cursor",shortcut:{key:"F2"},outlineonly:!0},{id:"addchild",scope:"node",group:1,label:"managecompetencies_addchild",icon:"fa-plus",changes:!0},{id:"quicksibling",scope:"node",group:1,label:"hubv2_cmd_quicksibling",icon:"fa-turn-down",turns:!0,shortcut:{key:"Enter",mod:!0},outlineonly:!0,changes:!0},{id:"quickchild",scope:"node",group:1,label:"hubv2_cmd_quickchild",icon:"fa-indent",turns:!0,shortcut:{key:"Enter",mod:!0,shift:!0},outlineonly:!0,offmenu:!0,changes:!0},{id:"moveto",scope:"node",group:2,label:"hubv2_cmd_moveto",icon:"fa-folder-tree",changes:!0},{id:"movepick",scope:"node",group:2,label:"hubv2_cmd_movepick",icon:"fa-arrows-up-down-left-right",maponly:!0,offmenu:!0,changes:!0},{id:"moveup",scope:"node",group:2,label:"hubv2_moveup",icon:"fa-arrow-up",shortcut:{key:"ArrowUp",alt:!0}},{id:"movedown",scope:"node",group:2,label:"hubv2_movedown",icon:"fa-arrow-down",shortcut:{key:"ArrowDown",alt:!0}},{id:"rule",scope:"node",group:3,label:"hubv2_cmd_rule",icon:"fa-diagram-project",changes:!0},{id:"links",scope:"node",group:3,label:"hubv2_cmd_links",icon:"fa-link",changes:!0},{id:"appearance",scope:"node",group:3,label:"hubv2_bulk_appearance",icon:"fa-palette",changes:!0},{id:"relate",scope:"node",group:3,label:"hubv2_cmd_relate",icon:"fa-share-nodes"},{id:"lines",scope:"node",group:3,label:"hubv2_cmd_lines",icon:"fa-bezier-curve",maponly:!0,looks:!0,drawsmap:!0},{id:"onlybranch",scope:"node",group:4,label:"hubv2_cmd_onlybranch",icon:"fa-code-branch",maponly:!0,looks:!0,drawsmap:!0},{id:"delete",scope:"node",group:5,label:"hubv2_delete",icon:"fa-trash",shortcut:{key:"Delete"},danger:!0,changes:!0},{id:"fwedit",scope:"framework",group:1,label:"central_frameworks_edit",icon:"fa-pen"},{id:"fwlevels",scope:"framework",group:1,label:"hubv2_column_edit",icon:"fa-i-cursor"},{id:"fwscale",scope:"framework",group:1,label:"central_frameworks_configurescale",icon:"fa-scale-balanced"},{id:"fwhide",scope:"framework",group:2,label:"hubv2_fw_hide",icon:"fa-eye-slash"},{id:"fwshow",scope:"framework",group:2,label:"hubv2_fw_show",icon:"fa-eye"},{id:"fwduplicate",scope:"framework",group:2,label:"central_frameworks_duplicate",icon:"fa-copy"},{id:"fwexport",scope:"framework",group:2,label:"hubv2_fw_export",icon:"fa-download"},{id:"fwdelete",scope:"framework",group:3,label:"hubv2_fw_delete",icon:"fa-trash",danger:!0},{id:"moveroot",scope:"link",group:1,label:"hubv2_moveroot",icon:"fa-turn-up",turns:!0,changes:!0},{id:"relatedone",scope:"link",group:1,label:"hubv2_cmd_relatedone",icon:"fa-xmark"},{id:"reparentdone",scope:"link",group:1,label:"hubv2_reparent_done",icon:"fa-xmark"},{id:"undomove",scope:"workspace",group:0,label:"hubv2_cmd_undomove",icon:"fa-rotate-left",shortcut:{key:"Z",mod:!0}},{id:"viewoutline",scope:"workspace",group:1,label:"hubv2_cmd_viewoutline",icon:"fa-list"},{id:"viewmap",scope:"workspace",group:1,label:"hubv2_cmd_viewmap",icon:"fa-sitemap"},{id:"viewboth",scope:"workspace",group:1,label:"hubv2_cmd_viewboth",icon:"fa-table-columns"},{id:"expandview",scope:"workspace",group:1,label:"hubv2_expandview",icon:"fa-expand"},{id:"restoreview",scope:"workspace",group:1,label:"hubv2_restoreview",icon:"fa-compress"},{id:"arrangecolumns",scope:"workspace",group:2,label:"hubv2_cmd_arrangecolumns",icon:"fa-bars-staggered",turns:!0},{id:"arrangeboard",scope:"workspace",group:2,label:"hubv2_cmd_arrangeboard",icon:"fa-table"},{id:"arrangenetwork",scope:"workspace",group:2,label:"hubv2_cmd_arrangenetwork",icon:"fa-circle-nodes"},{id:"wholetree",scope:"workspace",group:2,label:"hubv2_cmd_wholetree",icon:"fa-sitemap"},{id:"expandall",scope:"workspace",group:2,label:"managecompetencies_expandall",icon:"fa-angles-down"},{id:"collapseall",scope:"workspace",group:2,label:"managecompetencies_collapseall",icon:"fa-angles-up"},{id:"addtop",scope:"workspace",group:3,label:"managecompetencies_addcompetency",icon:"fa-plus",changes:!0},{id:"pickagain",scope:"workspace",group:3,label:"hubv2_cmd_pickagain",icon:"fa-square-check"},{id:"relatemode",scope:"workspace",group:3,label:"hubv2_relate",icon:"fa-share-nodes"},{id:"reparentmode",scope:"workspace",group:3,label:"hubv2_reparent",icon:"fa-sitemap"},{id:"summary",scope:"workspace",group:3,label:"hubv2_cmd_summary",icon:"fa-chart-simple"},{id:"refresh",scope:"workspace",group:3,label:"core:refresh",icon:"fa-rotate"},{id:"lensnone",scope:"workspace",group:4,label:"hubv2_cmd_lensnone",icon:"fa-eye-slash"},{id:"lensusage",scope:"workspace",group:4,label:"hubv2_cmd_lensusage",icon:"fa-chart-column"},{id:"lensrules",scope:"workspace",group:4,label:"hubv2_cmd_lensrules",icon:"fa-diagram-project"},{id:"lensrelations",scope:"workspace",group:4,label:"hubv2_cmd_lensrelations",icon:"fa-share-nodes"},{id:"simulate",scope:"workspace",group:4,label:"hubv2_sim",icon:"fa-flask",looks:!0},{id:"simulatedone",scope:"workspace",group:4,label:"hubv2_sim_leave",icon:"fa-xmark",looks:!0},{id:"check",scope:"workspace",group:5,label:"hubv2_cmd_check",icon:"fa-list-check"},{id:"nextfinding",scope:"workspace",group:5,label:"hubv2_cmd_nextfinding",icon:"fa-arrow-down",shortcut:{key:"F8"}},{id:"prevfinding",scope:"workspace",group:5,label:"hubv2_cmd_prevfinding",icon:"fa-arrow-up",shortcut:{key:"F8",shift:!0}},{id:"backfindings",scope:"workspace",group:5,label:"hubv2_cmd_backfindings",icon:"fa-arrow-left",turns:!0},{id:"shortcuts",scope:"workspace",group:6,label:"hubv2_keys",icon:"fa-regular fa-circle-question",shortcut:{key:"?"}},{id:"fwnew",scope:"structures",group:1,label:"central_frameworks_new",icon:"fa-plus"},{id:"fwimport",scope:"structures",group:1,label:"central_frameworks_import_title",icon:"fa-upload"},{id:"bulkappearance",scope:"bulk",group:1,label:"hubv2_bulk_appearance",icon:"fa-palette",changes:!0},{id:"bulkmove",scope:"bulk",group:1,label:"hubv2_bulk_move",icon:"fa-folder-tree",changes:!0},{id:"bulkdelete",scope:"bulk",group:2,label:"hubv2_bulk_delete",icon:"fa-trash",danger:!0,changes:!0}],ks=({icon:e,turns:n})=>`fa ${e??"fa-circle"}${n?" local-dimensions-hubv2-chevron":""}`,lv={viewoutline:"outline",viewmap:"map",viewboth:"both"},uv={lensnone:"none",lensusage:"usage",lensrules:"rules",lensrelations:"relations"};var cv=e=>ea.find(n=>n.id===e),ws=({linking:e,simulating:n})=>e!==null||n===!0,dv=({outlineonly:e,maponly:n,drawsmap:t},{layout:o,stacked:s})=>e&&o==="map"||n&&o==="outline"&&!(t&&s)||!1,mv=({id:e,haschildren:n},{only:t})=>t===e?"hidden":n?"enabled":"disabled",pv=(e,n)=>{let{node:t}=n,o=ws(n)&&(e.id!=="rule"||n.linking!==null);if(!t||!(t.canmanage||e.looks)||o||dv(e,n))return"hidden";switch(e.id){case"rule":return t.haschildren?"enabled":"disabled";case"onlybranch":return mv(t,n);case"lines":return n.relations===0?"disabled":"enabled";case"moveup":return n.first?"disabled":"enabled";case"movedown":return n.last?"disabled":"enabled";case"appearance":return n.running?"disabled":"enabled";default:return"enabled"}},bv=(e,n)=>{let t=n.lens??"none",o=ou(e,{current:t,usagelevel:n.usagelevel??null,canmanage:n.frameworkcanmanage});return e!==t&&o?"enabled":"hidden"},Jr=(e,{layout:n,empty:t,arrangement:o="columns"})=>n==="outline"||t||e===o?"hidden":"enabled",su=(e,{empty:n,expanding:t,layout:o,arrangement:s})=>n||o==="map"&&s!==void 0&&s!=="columns"?"hidden":e==="expandall"&&t?"disabled":"enabled",ru=(e,n)=>(e==="restoreview"?n.expanded:!n.expanded&&!n.stacked)?"enabled":"hidden",hv=(e,n)=>(e==="backfindings"?n.checking:n.findings!==0)?"enabled":"hidden",fv=(e,n)=>{let t=e==="addtop"?!n.elsewhere:!n.picked&&(n.lastpicked??0)>0;return n.frameworkcanmanage&&!ws(n)&&t?"enabled":"hidden"},vv={relatemode:"relate",reparentmode:"parent",relatedone:"relate",reparentdone:"parent"},au=(e,{frameworkcanmanage:n,linking:t,empty:o})=>n&&!o&&t?.kind!==e?"enabled":"hidden",_v=(e,{frameworkcanmanage:n,linking:t})=>{let o=e==="moveroot"?t?.kind==="parent"&&t.first!==null&&t.first.parentid!==0:t?.kind===vv[e];return n&&o?"enabled":"hidden"},iu=(e,{simulating:n,empty:t,rules:o})=>(e==="simulatedone"?n:!n&&!t&&o!==0)?"enabled":"hidden",gv={expandview:ru.bind(null,"expandview"),restoreview:ru.bind(null,"restoreview"),arrangecolumns:Jr.bind(null,"columns"),arrangeboard:Jr.bind(null,"board"),arrangenetwork:Jr.bind(null,"network"),expandall:su.bind(null,"expandall"),collapseall:su.bind(null,"collapseall"),relatemode:au.bind(null,"relate"),reparentmode:au.bind(null,"parent"),simulate:iu.bind(null,"simulate"),simulatedone:iu.bind(null,"simulatedone")},yv=(e,n)=>{let t=lv[e.id];if(t)return t===n.layout||t==="both"&&n.stacked?"hidden":"enabled";let o=uv[e.id];if(o)return bv(o,n);let s=gv[e.id];if(s)return s(n);switch(e.id){case"wholetree":return(n.only??null)!==null&&n.layout!=="outline"?"enabled":"hidden";case"undomove":return n.undoable?"enabled":"hidden";case"addtop":case"pickagain":return fv(e.id,n);case"nextfinding":case"prevfinding":case"backfindings":return hv(e.id,n);default:return"enabled"}},kv=(e,n)=>{if(n.node||!n.frameworkcanmanage||ws(n))return"hidden";let t=n.frameworkvisible!==!1;return e.id==="fwhide"?t?"enabled":"hidden":e.id==="fwshow"?t?"hidden":"enabled":e.id==="fwexport"&&n.elsewhere?"hidden":"enabled"},lu=(e,n)=>{let t=cv(e);return t.scope==="node"?pv(t,n):t.scope==="framework"?kv(t,n):t.scope==="structures"?n.cancreate?"enabled":"hidden":t.scope==="bulk"?!n.frameworkcanmanage||(n.picked??0)===0||ws(n)?"hidden":n.running?"disabled":"enabled":t.scope==="link"?_v(t.id,n):yv(t,n)};var Ho=e=>!!(e.ctrlKey||e.metaKey),Zr=e=>!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey,wv=e=>e.altKey||Ho(e)?null:e.key==="F8"?e.shiftKey?"prevfinding":"nextfinding":e.key==="?"?"shortcuts":null,xv=e=>{if(e.key==="F10"&&e.shiftKey&&!e.altKey&&!Ho(e)||e.key==="ContextMenu"&&Zr(e))return"menu";let t={k:"palette",z:"undomove"}[e.key.toLowerCase()];if(t&&Ho(e)&&!e.altKey&&!e.shiftKey)return t;let o=wv(e);if(o)return o;let s={ArrowUp:"moveup",ArrowDown:"movedown",Enter:"edit"};return e.altKey&&!Ho(e)&&!e.shiftKey&&s[e.key]?s[e.key]:e.key==="Delete"&&Zr(e)?"delete":null},Lv=e=>Zr(e)?{F2:"rename",Insert:"quicksibling"}[e.key]??null:e.key==="Enter"&&Ho(e)&&!e.altKey?e.shiftKey?"quickchild":"quicksibling":null,uu=(e,n)=>xv(e)??(n==="outline"?Lv(e):null),Ev={ArrowUp:"\u2191",ArrowDown:"\u2193",ArrowLeft:"\u2190",ArrowRight:"\u2192",Delete:"Del",Escape:"Esc",ContextMenu:"\u2630"},Nv={"\u2318":"Command","\u2325":"Option","\u21E7":"Shift","\u2326":"Forward Delete","\u2630":"Menu"},Io=(e,n)=>{let t=n?[[e.alt,"\u2325"],[e.shift,"\u21E7"],[e.mod,"\u2318"]]:[[e.mod,"Ctrl"],[e.alt,"Alt"],[e.shift,"Shift"]],o=n&&e.key==="Delete"?"\u2326":Ev[e.key]??e.key;return[...t.filter(([s])=>s).map(([,s])=>s),o]},Ft=(e,n)=>Io(e,n).map(t=>Nv[t]??t).join("+"),cu=(e,n)=>{let t=[];return e.mod&&t.push(n?"Meta":"Control"),e.alt&&t.push("Alt"),e.shift&&t.push("Shift"),t.push(e.key),t.join("+")},du={key:"K",mod:!0},Wt=()=>/Mac|iPhone|iPad/.test(window.navigator.platform||window.navigator.userAgent);import{Fragment as Sv,useEffect as Tv,useRef as mu,useState as pu}from"react";import{useLayoutEffect as Rv,useRef as Pv}from"react";var xs=(e,n)=>{let t=Pv(n);t.current=n,Rv(()=>{let o=e.current,s=()=>t.current?.(o?.offsetHeight??0);s();let r=typeof ResizeObserver>"u"?null:new ResizeObserver(s);return o&&r?.observe(o),()=>{r?.disconnect(),t.current?.(0)}},[e])};import{Fragment as Hv,jsx as Ln,jsxs as na}from"react/jsx-runtime";var Cv=2e4,Av=({failed:e,notice:n,undo:t,standing:o,whole:s,parts:r})=>{let a=e||o.length>0;if(!a&&!n&&!s)return"local-dimensions-hubv2-movetoast";let i=a||t?"local-dimensions-hubv2-movetoast local-dimensions-hubv2-movetoast--whole":"local-dimensions-hubv2-movetoast local-dimensions-hubv2-movetoast--told";return!a&&r?`${i} local-dimensions-hubv2-movetoast--named`:i},Mv=({labels:e,item:n,tail:t="",onAgain:o})=>{let{text:s,said:r,flight:a,parts:i}=n;return na(Hv,{children:[t===""?Ln("p",{className:"local-dimensions-hubv2-movetoast-text",title:r,children:i?i.map((l,d)=>Ln("span",{className:l.name?"local-dimensions-hubv2-movetoast-name":void 0,children:l.text},d)):s}):na("p",{className:"local-dimensions-hubv2-movetoast-text local-dimensions-hubv2-movetoast-split",title:r,children:[Ln("span",{className:"local-dimensions-hubv2-movetoast-where",children:s.slice(0,-t.length).trimEnd()})," ",Ln("span",{className:"local-dimensions-hubv2-movetoast-tail",children:t})]}),a?Ln("button",{type:"button",className:"local-dimensions-hubv2-movetoast-button",onClick:()=>o(a),children:e.hubv2_move_readagain}):null]})},Ov=e=>{let{labels:n,toast:t,onUndo:o,onAgain:s,onClose:r,onTold:a,onRoom:i,onPressed:l}=e,d=mu(null),u=mu(a);u.current=a;let[m,c]=pu(!1),[p,b]=pu(!1),f=t.failed||t.going||t.notice?.way!==void 0||m||p;Tv(()=>{if(f)return;let g=window.setTimeout(()=>u.current(),Cv);return()=>window.clearTimeout(g)},[f,t.serial]),xs(d,i);let h=g=>{g.key==="Escape"&&(g.preventDefault(),g.stopPropagation(),r())};return na("div",{ref:d,"data-region":"move-toast",className:Av(t),onMouseEnter:()=>c(!0),onMouseLeave:()=>c(!1),onFocus:()=>b(!0),onBlur:()=>b(!1),onClickCapture:l,onKeyDown:h,children:[[...t.standing,t].map(g=>Ln(Sv,{children:Ln(Mv,{labels:n,item:g,tail:g===t?t.tail:"",onAgain:s})},g.serial)),t.undo?Ln("button",{type:"button",className:"local-dimensions-hubv2-movetoast-button",onClick:o,children:t.notice?.way??n.hubv2_undo}):null,t.going&&t.standing.length===0?null:Ln("button",{type:"button",className:"local-dimensions-hubv2-movetoast-close","aria-label":n["core:closebuttontitle"],onClick:r,children:Ln("i",{className:"fa fa-xmark","aria-hidden":"true"})})]})},bu=Ov;var Cn={initial:360,minimum:200,maximum:560,step:24},Do=320,Ls=240;var Iv="local_dimensions_hubv2_outline_width",hu=e=>({...Cn,room:Math.max(0,e-Do)});var Es=(e=Iv)=>{try{let n=Number(window.localStorage.getItem(e));return window.localStorage.removeItem(e),Number.isInteger(n)&&n>=Cn.minimum&&n<=Cn.maximum?n:0}catch{return 0}};var fu=()=>document.querySelector(".modal.show")!==null,vu=()=>document.querySelector(".moodle-dialogue-base .moodle-dialogue:not(.moodle-dialogue-hidden)")!==null;var _u={filling:null,ways:[],trail:null};var ta=({stacked:e,sheet:n,hidden:t,filling:o,ways:s,asked:r})=>e?n:!t||[o,...s].some(a=>a!==null&&(a!=="picks"||r===!0)),gu=e=>ta(e)&&e.filling===null;var yu=null,Ns=()=>yu??{folds:[],list:null,minimap:!1,measure:"courses",expanded:!1,narrow:null},Rs=e=>{yu=e};var ku=(e,n)=>e.includes(n)?e.filter(t=>t!==n):[...e,n];var Ps=({minimum:e,maximum:n,room:t})=>Math.max(e,t>0?Math.min(n,Math.floor(t)):n),Ss=(e,n)=>{let t=Number.isFinite(n)?n:e.initial;return Math.round(Math.min(Math.max(t,e.minimum),Ps(e)))},oa=(e,n,t)=>Ss(e,e.soft===void 0?n:Math.min(n,Math.max(e.soft,t))),sa=e=>oa(e,e.initial,e.minimum),wu=(e,n,t,o)=>{let s=n.side==="start"===n.rtl?"ArrowLeft":"ArrowRight";switch(t){case"ArrowLeft":case"ArrowRight":return oa(e,o+(t===s?e.step:-e.step),o);case"Home":return e.minimum;case"End":return Ps(e);default:return null}},xu=(e,n,t,o)=>{let s=n.side==="start"===n.rtl?t.x-o:o-t.x;return oa(e,t.width+s,t.width)};var Ko={initial:360,minimum:280,maximum:640,step:24},Ut=8,Lu=330,Dv=480,Kv=Ko.minimum+Ut+Cn.minimum+Ut+Do,Ts=e=>e>0&&e<Kv,ra=(e,n,t)=>{let o=Math.max(0,e-Ut-Do);if(n!=="both")return{...Ko,room:o};let s=Math.max(0,o-Ut-Cn.minimum);return e>0?{...Ko,room:s,soft:o-Ut-Math.min(Ls,t)}:{...Ko,room:s}},Eu=(e,n,t)=>{let o=ra(e,n,t);if(n!=="both"||e===0)return sa(o);let s=e-2*Ut-Do-Cn.initial;return sa({...o,initial:Math.min(Ko.initial,Math.max(Lu,s))})},Nu=e=>e>0&&e<Lu,Ru=e=>e>=Dv;import{useRef as Fv}from"react";import{jsx as Pu}from"react/jsx-runtime";var Wv=e=>{let{label:n,controls:t,side:o,region:s,width:r,bounds:a,rtl:i,onWidth:l,onReset:d,onToggle:u,dividerRef:m}=e,c=Fv(null),p={side:o,rtl:i},b=k=>{if(k.altKey||k.ctrlKey||k.metaKey||k.shiftKey)return;if(k.key==="Enter"&&u){k.preventDefault(),k.repeat||u();return}let E=wu(a(),p,k.key,r);E!==null&&(k.preventDefault(),l(E,!0))},f=k=>{k.preventDefault(),c.current={x:k.clientX,width:r,last:r},k.currentTarget.setPointerCapture(k.pointerId)},h=k=>{let E=c.current;E&&(E.last=xu(a(),p,E,k.clientX),l(E.last,!1))},g=()=>{let k=c.current;k&&(c.current=null,k.last!==k.width&&l(k.last,!0))},{minimum:P}=a();return Pu("div",{ref:m,className:"local-dimensions-hubv2-splitter",role:"separator","data-region":s,"aria-orientation":"vertical","aria-label":n,"aria-controls":t,"aria-valuenow":r,"aria-valuemin":P,"aria-valuemax":Ps(a()),tabIndex:0,onKeyDown:b,onPointerDown:f,onPointerMove:h,onPointerUp:g,onPointerCancel:g,onLostPointerCapture:g,onDoubleClick:d,children:Pu("span",{className:"local-dimensions-hubv2-splitter-grip","aria-hidden":"true"})})},aa=Wv;import{useCallback as Uv,useEffect as Bv,useRef as Su,useState as $v}from"react";var Bt=()=>{let[e,n]=$v(""),t=Su(""),o=Su(0),s=Uv(r=>{if(window.cancelAnimationFrame(o.current),r!==""&&r===t.current){n(""),o.current=window.requestAnimationFrame(()=>n(r));return}t.current=r,n(r)},[]);return Bv(()=>()=>window.cancelAnimationFrame(o.current),[]),{words:e,announce:s}};import{useEffect as qv,useLayoutEffect as Tu,useRef as _t,useState as Fo}from"react";var Gv=640,Cu=(e,n)=>n==="structure"?e:{isInitialised:e.isInitialised,getDisplay:()=>({structure:{outlinewidth:0,panelwidth:0,panelhidden:null,...e.getDisplay()[n]}}),saveDisplay:({structure:t})=>e.saveDisplay({[n]:t})},Au=e=>{let{saved:n,layout:t,workspace:o,sheet:s,content:r,panes:a,fallback:i,onHide:l,section:d="structure",takeStored:u=Es,hidesbelow:m=0}=e,[c,p]=Fo(n.outline),[b,f]=Fo(n.panel),[h,g]=Fo(n.panelhidden===!0),[P,k]=Fo(n.panelhidden===null),E=P?o>0&&o<m:h,[L,T]=Fo(0),M=_t({}),W=_t(null),v=_t("button"),w=_t(null),N=_t(null),C=_t(null),H=_t(null);qv(()=>{fe("local_dimensions/central/preferences").then($=>{let G=Cu($,d);if(!G.isInitialised())return null;let V={...G.getDisplay().structure,...M.current},Z=Number(V.outlinewidth),te=u(),F=M.current.outlinewidth===void 0?te:0;return f(Number(V.panelwidth)),g(V.panelhidden===!0),k(V.panelhidden===null),p(Z||F),Z===0&&F>0&&G.saveDisplay({structure:{outlinewidth:F}}),null}).catch(B)},[]),Tu(()=>{let $=a.current;if(!$)return;let G=()=>T($.clientWidth);G();let V=new ResizeObserver(G);return V.observe($),()=>V.disconnect()},[a]);let S=Ts(o),_={stacked:S,sheet:s,hidden:E,...r},R=ta(_);Tu(()=>{let $=W.current;W.current=null,$!==null&&({rail:w,button:N,divider:C,name:H}[$].current??H.current??i.current)?.focus()},[R,S,i]);let x=$=>{M.current={...M.current,...$},fe("local_dimensions/central/preferences").then(G=>(Cu(G,d).saveDisplay({structure:$}),null)).catch(B)},O=$=>{v.current=$,W.current="rail",l(),E||(g(!0),k(!1),x({panelhidden:!0}))},K=$=>{E&&(W.current=$?v.current:null,g(!1),k(!1),x({panelhidden:!1}))},A=hu(L),y=c||Cn.initial,I=ra(o,t,y),U=b?Ss(I,b):Eu(o,t,y);return{stacked:S,drawn:R,describes:gu(_),outline:{width:Ss(A,y),bounds:()=>A,resize:($,G)=>{p($),G&&x({outlinewidth:$})}},panel:{width:U,shown:S?Math.min(Gv,window.innerWidth):U,bounds:()=>I,resize:($,G)=>{f($),G&&x({panelwidth:$})}},hide:O,show:K,refs:{rail:w,button:N,divider:C,name:H}}};import{createElement as u_,useEffect as c_,useRef as d_,useState as m_}from"react";import{useId as o_,useRef as s_}from"react";import{useEffect as Qv,useRef as Wo}from"react";import{createPortal as Xv}from"react-dom";var Ou="local-dimensions-hubv2-held",Hu="--local-dimensions-hubv2-scrollbar",$t=[],jv=new Set,qt=[],Iu=new Set,Mu=()=>{$t.forEach((e,n)=>e.toggleAttribute("inert",n<$t.length-1))},Vv=e=>{let{body:n,documentElement:t}=document;qt.length===0&&(n.style.setProperty(Hu,`${Math.max(0,window.innerWidth-t.clientWidth)}px`),n.classList.add(Ou)),qt.push(e),e&&!e.hasAttribute("inert")&&(e.setAttribute("inert",""),Iu.add(e))},zv=e=>{qt.splice(qt.indexOf(e),1),e&&!qt.includes(e)&&Iu.delete(e)&&e.removeAttribute("inert"),qt.length===0&&(document.body.classList.remove(Ou),document.body.style.removeProperty(Hu))},Du=(e,n)=>($t.push(e),Mu(),n!==void 0&&Vv(n),()=>{$t=$t.filter(t=>t!==e),e.removeAttribute("inert"),Mu(),n!==void 0&&zv(n),$t.length===0&&jv.forEach(t=>t())});var Ku='input, textarea, select, [contenteditable="true"]',Yv=new Set(["PageUp","PageDown","Home","End","ArrowUp","ArrowDown"," "]),Fu=()=>{let[e,n]=[window.scrollX,window.scrollY],[t,o,s]=[!1,!1,!1],r=()=>{t=!1},a=()=>{t=!0},i=u=>{t=t||Yv.has(u.key)&&!(u.target instanceof Element&&u.target.matches(Ku))},l=u=>{o=o||u.target instanceof Element&&u.target.matches(Ku)},d=()=>{s=s||t||!o};return document.addEventListener("pointerdown",r,!0),document.addEventListener("touchmove",a,{capture:!0,passive:!0}),document.addEventListener("wheel",a,{capture:!0,passive:!0}),document.addEventListener("keydown",i,!0),document.addEventListener("focusin",l),window.addEventListener("scroll",d,{passive:!0}),()=>{document.removeEventListener("pointerdown",r,!0),document.removeEventListener("touchmove",a,!0),document.removeEventListener("wheel",a,!0),document.removeEventListener("keydown",i,!0),document.removeEventListener("focusin",l),window.removeEventListener("scroll",d),!s&&o&&(window.scrollX!==e||window.scrollY!==n)&&window.scrollTo({left:e,top:n,behavior:"instant"})}};import{Fragment as n_,jsx as ia,jsxs as t_}from"react/jsx-runtime";var Jv='button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"], a[href]',Zv=e=>{let n=e;for(;n&&n.parentElement!==document.body;)n=n.parentElement;return n},e_=e=>{let{labelledby:n,describedby:t,className:o,initialFocus:s,returnTo:r,holds:a="controls",sudden:i=!1,rises:l=!1,sheet:d=!1,onClose:u,onEscape:m,onLostFocus:c,held:p,children:b}=e,f=Wo(null),h=Wo(null),g=Wo(null),P=Wo({onLostFocus:c,returnTo:r});P.current={onLostFocus:c,returnTo:r};let{ask:k,moved:E}=Ll(()=>{let v=document.activeElement;h.current?.contains(v)&&v?.scrollIntoView?.({block:"nearest"})}),L=Wo(1/0);It(({height:v,top:w})=>{let N=f.current;if(!N)return;N.style.setProperty(ps,`${v}px`),N.style.setProperty("top",`${w}px`),(xl(N,v)||v<L.current)&&h.current?.contains(document.activeElement)?k():E(),L.current=v}),Qv(()=>{let v=document.activeElement instanceof HTMLElement?document.activeElement:null,w=Fu();s.current?.focus();let N=a==="form",C=d?null:void 0,H=Du(f.current,N?Zv(g.current):C),S=N?dl(()=>s.current):void 0;return()=>{H(),S?.(),w(),P.current.returnTo==="opener"&&v&&v!==document.body&&v.isConnected?v.focus({preventScroll:!0}):P.current.onLostFocus()}},[s,a,d]);let T=v=>{if(v.key==="Escape"){if(v.defaultPrevented)return;v.preventDefault(),v.stopPropagation(),m?.()||u();return}if(v.key!=="Tab"||!h.current)return;let w=[...h.current.querySelectorAll(Jv)].filter(_=>!_.hidden);if(w.length===0){v.preventDefault();return}let N=w[0],C=w[w.length-1],H=document.activeElement,S=[h.current,...h.current.querySelectorAll("*")];v.shiftKey&&S.indexOf(H)<=S.indexOf(N)?(v.preventDefault(),C.focus()):!v.shiftKey&&H===C&&(v.preventDefault(),N.focus())},M=v=>{v.target===v.currentTarget&&(v.preventDefault(),a!=="form"&&!i&&u())},W=Xv(ia("div",{ref:f,className:["local-dimensions-hubv2-scrim",...a==="form"?["moodle-has-zindex"]:[],...l?["local-dimensions-hubv2-scrim--rises"]:[],...d?["local-dimensions-hubv2-scrim--sheet"]:[]].join(" "),onMouseDown:M,children:ia("div",{ref:h,className:o,role:"dialog","aria-modal":"true","aria-labelledby":n,"aria-describedby":t,"data-region":"modal",tabIndex:a==="form"?-1:void 0,...p,onKeyDown:T,children:b})}),document.body);return a==="form"?t_(n_,{children:[ia("span",{ref:g,hidden:!0}),W]}):W},nn=e_;import{Fragment as i_,jsx as tn,jsxs as Cs}from"react/jsx-runtime";var r_=e=>{let{labels:n,title:t,warnings:o=[],busy:s=!1,headingRef:r,onDismiss:a,onLostFocus:i,foot:l,children:d}=e,u=s_(null),m=r??u,c=jn(()=>m.current),p=o_();return Cs(nn,{labelledby:`${p}-title`,describedby:o.length>0?`${p}-body ${p}-note`:`${p}-body`,className:"local-dimensions-hubv2-dialog local-dimensions-hubv2-question",initialFocus:m,returnTo:"opener",onClose:a,onLostFocus:i,held:c,children:[Cs("div",{className:"local-dimensions-hubv2-dialog-head",children:[tn("h2",{id:`${p}-title`,ref:m,tabIndex:-1,className:"local-dimensions-hubv2-dialog-title","data-region":"title",children:t}),tn("button",{type:"button",className:"local-dimensions-hubv2-iconbtn","aria-label":n["core:closebuttontitle"],"aria-disabled":s?!0:void 0,onClick:a,children:tn("i",{className:"fa fa-xmark","aria-hidden":"true"})})]}),tn("div",{id:`${p}-body`,className:"local-dimensions-hubv2-dialog-body",children:d}),o.length>0?Cs("div",{id:`${p}-note`,className:"local-dimensions-hubv2-dialog-note local-dimensions-hubv2-dialog-loss",children:[tn("i",{className:"fa fa-triangle-exclamation","aria-hidden":"true"}),tn("div",{children:o.map(b=>tn("p",{className:"mb-0",children:b},b))})]}):null,tn("div",{className:"local-dimensions-hubv2-dialog-foot",children:l})]})},a_=({labels:e,asked:n,onAnswer:t,onLostFocus:o})=>tn(r_,{labels:e,title:n.title,onDismiss:()=>t(!1),onLostFocus:o,foot:Cs(i_,{children:[tn("button",{type:"button",className:"btn btn-outline-secondary",onClick:()=>t(!1),children:n.no??e["core:cancel"]}),tn("button",{type:"button",className:n.danger?"btn btn-danger":"btn btn-primary",onClick:()=>t(!0),children:n.yes})]}),children:tn("p",{className:"mb-0",children:n.body})}),Wu=a_;import{useEffect as Uu,useRef as l_}from"react";var As=e=>{let n=l_([]);return Uu(()=>{e===null&&n.current.splice(0).forEach(t=>t())},[e]),Uu(()=>()=>n.current.splice(0).forEach(t=>t()),[]),()=>new Promise(t=>{n.current.push(t)})};var Gt=(e,n=()=>{})=>{let[t,o]=m_(null),s=d_(null),r=As(t);c_(()=>()=>{s.current?.give(!1),s.current=null},[]);let a=i=>{let l=s.current;!l||l.answered||(l.answered=!0,r().then(()=>{s.current===l&&(s.current=null,l.give(i))}).catch(B),o(null))};return{ask:i=>s.current?Promise.resolve(!1):new Promise(l=>{s.current={give:l,answered:!1},o(i)}),drop:()=>a(!1),layer:t?u_(Wu,{labels:e,asked:t,onAnswer:a,onLostFocus:n}):null,open:()=>s.current!==null}};import{useCallback as b_,useEffect as h_,useRef as f_}from"react";var Bu=["mousedown","click","dblclick"],$u=()=>{let e=f_(null);return h_(()=>{let n=t=>{let o=e.current;if(o===null||o.inside.isConnected)return;(t.detail>1||t.timeStamp-o.at<=500)&&Mo(o,{x:t.clientX,y:t.clientY})?(t.preventDefault(),t.stopPropagation()):e.current=null};return Bu.forEach(t=>window.addEventListener(t,n,!0)),()=>Bu.forEach(t=>window.removeEventListener(t,n,!0))},[]),b_(n=>{n.detail>0&&(e.current={x:n.clientX,y:n.clientY,at:n.timeStamp,inside:n.currentTarget})},[])};import{useCallback as y_,useEffect as k_,useLayoutEffect as w_,useMemo as x_,useRef as TP,useState as Ju}from"react";var Ms=(e,n,t,o)=>e<t?e:e+n>t+o?Math.max(0,e+n-o):null,qu=(e,n,t,o)=>e<t||n-e>o-t?e-t:Math.max(0,n-o);var la=()=>document.scrollingElement??document.documentElement,Os=e=>{let n=e;for(;n&&n!==document.body;){if(n.scrollHeight>n.clientHeight&&/auto|scroll/.test(window.getComputedStyle(n).overflowY))return n;n=n.parentElement}return la()},zu=".navbar.fixed-top",v_=".local-dimensions-hubv2-dock, .local-dimensions-hubv2-peek, .local-dimensions-hubv2-capsule--foot",Yu=".local-dimensions-hubv2-bar-stacked",Qu=".local-dimensions-hubv2-capsule--strip",__=".local-dimensions-hubv2-treestand",Gu=e=>{let n=e.closest(".local-dimensions-hubv2-layout"),t=n?.classList.contains("local-dimensions-hubv2-expanded")?null:document.querySelector(zu),o=n?.querySelector(v_),s=n?.querySelector(`${Yu}, ${Qu}`);return{top:Math.max(0,t?.getBoundingClientRect().bottom??0,s?.getBoundingClientRect().bottom??0),bottom:Math.min(window.innerHeight,o?.getBoundingClientRect().top??window.innerHeight)}},Uo=()=>document.querySelector(zu)?.offsetHeight??0,ju=e=>{let n=e.closest(".local-dimensions-hubv2-layout"),t=n?.querySelector(`${Yu}, ${Qu}`),{position:o,top:s}=t?window.getComputedStyle(t):{position:"static",top:""};return t&&o==="sticky"?t.offsetHeight+(parseFloat(s)||0):n?.classList.contains("local-dimensions-hubv2-expanded")?0:Uo()};var Vu=4,g_=(e,n,t,o)=>{let s=e.parentElement?.querySelector(__),r=o==="always"||o==="keys"&&n.matches(":focus-visible"),a=()=>{let m=s?.getBoundingClientRect();return Math.min(Gu(e).bottom-Vu,e.getBoundingClientRect().bottom,m&&m.height>0?m.top:1/0)-t},i=()=>{let{top:m,bottom:c}=n.getBoundingClientRect();return qu(m,c,Gu(e).top+Vu,a())},{top:l}=e.getBoundingClientRect();r&&a()-l<n.offsetHeight&&l>ju(e)&&window.scrollBy({top:l-ju(e),behavior:"instant"});let d=i();if(d===0)return;e.scrollTop+=d;let u=i();u!==0&&r&&window.scrollBy({top:u,behavior:"instant"})},Xu=(e,n,t,o)=>{if(e.scrollHeight>e.clientHeight){let s=Ms(n.offsetTop,n.offsetHeight,e.scrollTop,e.clientHeight-t);e.scrollTop=s??e.scrollTop}else if(e.closest(".local-dimensions-hubv2-stacked")){o!=="never"&&n.scrollIntoView?.({block:"nearest"});return}g_(e,n,t,o)};var ua="local_dimensions:hubv2-redraw";var Zu=()=>{let[e,n]=Ju(Ns);k_(()=>Rs(e),[e]);let t=y_(o=>n(s=>({...s,...o})),[]);return{view:e,keep:t}},ec=(e,n)=>{let[t,o]=Ju(n);return w_(()=>{let s=e.current;if(!s)return;let r=()=>o(s.clientWidth);r();let a=new ResizeObserver(r);return a.observe(s),()=>a.disconnect()},[e]),t},nc=(e,n,t)=>x_(()=>e&&!n&&t>0?Uo():0,[e,n,t]);import{Fragment as E_,useCallback as oc,useEffect as ca,useLayoutEffect as N_,useRef as Is,useState as R_}from"react";import{createPortal as P_}from"react-dom";import{jsx as tc}from"react/jsx-runtime";var L_=({caps:e})=>tc("span",{className:"local-dimensions-hubv2-keys",dir:"ltr","aria-hidden":"true",children:e.map(n=>tc("kbd",{children:n},n))}),Hs=L_;import{Fragment as H_,jsx as qe,jsxs as da}from"react/jsx-runtime";var S_=500,sc=e=>{let n=e.getBoundingClientRect();return{left:n.left,top:n.top,right:n.right,bottom:n.bottom}},T_=e=>e.danger?"local-dimensions-hubv2-menu-item local-dimensions-hubv2-menu-item--danger":"local-dimensions-hubv2-menu-item",C_=e=>e.radio?"menuitemradio":e.checkbox?"menuitemcheckbox":"menuitem",A_=e=>e.reduce((n,t,o)=>{let s=n[n.length-1];return t.radio!==void 0&&s?.radio===t.radio?[...n.slice(0,-1),{...s,items:[...s.items,t]}]:[...n,{radio:t.radio,first:o,items:[t]}]},[]),M_=({item:e})=>e.checkbox?qe("span",{className:"local-dimensions-hubv2-menu-box","aria-hidden":"true",children:qe("i",{className:"fa fa-check"})}):e.radio&&!e.icon?null:qe("i",{className:`${ks(e)} local-dimensions-hubv2-menu-icon`,"aria-hidden":"true"}),O_=e=>{let{label:n,items:t,groups:o={},anchor:s,at:r,pane:a,rtl:i,mac:l,first:d,name:u,onRun:m,onOut:c,onClose:p}=e,[b,f]=R_(()=>{let v=t.findIndex(w=>w.id===d);return v>=0?v:vl(t.map(w=>({label:w.label,disabled:!!w.disabled,checked:!!w.radio&&!!w.checked})))}),h=Is(null),g=Is([]),P=Is({text:"",at:0}),k=Is({onClose:p,anchor:s,at:r,pane:a,rtl:i,active:b});k.current={onClose:p,anchor:s,at:r,pane:a,rtl:i,active:b};let E=oc(()=>{let{active:v}=k.current,w=h.current,N=g.current[v];if(!w||!N)return;let C=v===0?0:N.offsetTop;w.scrollTop=Ms(C,N.offsetTop+N.offsetHeight-C,w.scrollTop,w.clientHeight)??w.scrollTop},[]),L=oc(v=>{let{anchor:w,at:N,pane:C,rtl:H}=k.current,S=h.current;if(!S||v?.target===S)return;if(!w.isConnected){k.current.onClose(!1);return}let _={width:window.innerWidth,height:window.innerHeight};S.style.setProperty(ps,`${_.height}px`);let R={width:S.offsetWidth,height:S.offsetHeight},x=sc(w),O=N?gl({x:x.left+N.x,y:x.top+N.y},R,_,H):kl(x,R,_,C?sc(C):null,H);Eo(S,{left:O.left,top:O.top},v===void 0),v?.type==="resize"&&E()},[E]);N_(()=>{L()},[L,t.length,s,r]),ca(()=>(window.addEventListener("resize",L),window.addEventListener("scroll",L,!0),()=>{window.removeEventListener("resize",L),window.removeEventListener("scroll",L,!0)}),[L]),ca(()=>{let v=w=>{let N=w.target,C=k.current.anchor;N&&(h.current?.contains(N)||C instanceof HTMLButtonElement&&C.contains(N))||k.current.onClose(!0)};return document.addEventListener("pointerdown",v,!0),()=>document.removeEventListener("pointerdown",v,!0)},[]);let T=t[b]?.id;ca(()=>{g.current[b]?.focus({preventScroll:!0}),E()},[b,T,E]);let M=v=>{let w="";if(v.key.length===1&&v.key!==" "){let C=P.current;w=v.timeStamp-C.at>S_?v.key:C.text+v.key,P.current={text:w,at:v.timeStamp}}let N=_l(t.map(C=>({label:C.label,disabled:!!C.disabled,opens:!!C.opens})),b,v,w,{rtl:i,inner:c!==void 0});if(N.handled){if(v.preventDefault(),v.stopPropagation(),N.close){p(!1);return}if(N.out){c?.();return}if(N.run!==null){m(t[N.run].id);return}f(N.active)}},W=(v,w)=>da("button",{ref:N=>{g.current[w]=N},type:"button",className:T_(v),role:C_(v),tabIndex:w===b?0:-1,"aria-checked":v.checkbox||v.radio?!!v.checked:void 0,"aria-disabled":v.disabled?!0:void 0,"aria-haspopup":v.opens,"aria-keyshortcuts":v.shortcut?cu(v.shortcut,l):void 0,onClick:()=>{f(w),v.disabled||m(v.id)},children:[qe(M_,{item:v}),qe("span",{className:"local-dimensions-hubv2-menu-label",children:v.label}),v.hint?da(H_,{children:[" ",qe("span",{className:"local-dimensions-hubv2-menu-hint",children:v.hint})]}):null,v.radio&&v.checked?qe("i",{className:"fa fa-check local-dimensions-hubv2-menu-tick","aria-hidden":"true"}):null,v.shortcut?qe(Hs,{caps:Io(v.shortcut,l)}):null,v.opens?qe("i",{className:"fa fa-chevron-right local-dimensions-hubv2-chevron local-dimensions-hubv2-menu-opens","aria-hidden":"true"}):null]},v.id);return P_(qe("div",{ref:h,className:"local-dimensions-hubv2-menu",role:"menu","data-menu":u,"aria-label":n,onKeyDown:M,children:A_(t).map(({radio:v,first:w,items:N})=>{let C=v===void 0?void 0:o[v],H=N.map((S,_)=>W(S,w+_));return da(E_,{children:[N[0].separator?qe("div",{className:"local-dimensions-hubv2-menu-sep",role:"separator"}):null,N[0].heading?qe("div",{className:"local-dimensions-hubv2-menu-head","aria-hidden":"true",children:N[0].heading}):null,C?.heading?qe("div",{className:"local-dimensions-hubv2-menu-head","aria-hidden":"true",children:C.label}):null,C?qe("div",{role:"group","aria-label":C.label,children:H}):H]},N[0].id)})}),document.body)},zn=O_;import{Fragment as D_,jsx as jt,jsxs as K_}from"react/jsx-runtime";var I_=({labels:e,stacked:n,expanded:t,buttonRef:o,open:s,onOpen:r,rtl:a,mac:i,run:l})=>{let d=[{id:"refresh",label:e["core:refresh"],tip:e["core:refresh"],icon:"fa-rotate-right"},{id:"keys",label:e.hubv2_keys,tip:`${e.hubv2_keys} (?)`,icon:"fa-regular fa-circle-question",opens:!0,key:"?"},{id:"expand",label:e.hubv2_expandview,tip:t?e.hubv2_restoreview:e.hubv2_expandview,icon:t?"fa-compress":"fa-expand",pressed:t}];return n?K_(D_,{children:[jt("button",{ref:o,type:"button","data-action":"view-options","aria-label":e.hubv2_viewmenu,"data-dim-tip":e.hubv2_viewmenu,"aria-haspopup":"menu","aria-expanded":s,className:`${qn} local-dimensions-hubv2-iconbtn local-dimensions-plans-baroptions`,onClick:()=>r(!s),children:jt("i",{className:"fa fa-ellipsis-vertical","aria-hidden":"true"})}),s&&o.current?jt(zn,{label:e.hubv2_viewmenu,name:"plans-view",anchor:o.current,pane:null,rtl:a,mac:i,items:d.map(({id:u,tip:m,icon:c,label:p,pressed:b})=>({id:u,label:b===void 0?p:m,icon:c})),onClose:u=>{r(!1),u||o.current?.focus()},onRun:u=>{r(!1),o.current?.focus(),l[u]()}}):null]}):jt("div",{className:"local-dimensions-hubv2-bartools",children:d.map(({id:u,label:m,tip:c,icon:p,opens:b,pressed:f,key:h})=>jt("button",{type:"button","data-action":u,className:`${qn} local-dimensions-hubv2-iconbtn local-dimensions-hubv2-bartool`,"data-dim-tip":c,"aria-label":m,"aria-haspopup":b?"dialog":void 0,"aria-keyshortcuts":h,"aria-pressed":f,onClick:l[u],children:jt("i",{className:ks({icon:p}),"aria-hidden":"true"})},u))})},rc=I_;import{useRef as X_}from"react";var F_=(e,{after:n,before:t})=>{if(n===0)return 0;let o=e.findIndex(r=>r===n),s=e.findIndex(r=>r===t);return o>=0?o+1:s>=0?s:null},Bo=(e,n,t)=>{let o=e.filter(s=>s!==n);return t<0||t>o.length?null:{after:o[t-1]??0,before:o[t]??null}},ma=(e,n,{after:t,before:o})=>{let s=e.indexOf(n);return s>=0&&(e[s-1]??0)===t&&(e[s+1]??null)===o},W_=(e,n)=>{let t=e.find(({id:r})=>r===n.id),o=e.filter(r=>r!==t);if(n.does==="remove")return o.filter(({id:r})=>!n.others?.includes(r));let s=F_(o.map(({id:r})=>r),n);return n.does==="put"?t?e:[...o.slice(0,s??o.length),n.competency,...o.slice(s??o.length)]:t&&s!==null?[...o.slice(0,s),t,...o.slice(s)]:e},ac=(e,n)=>n.reduce(W_,e);var An=100,Ks=200,uc=10,se=0,Me=e=>e.kind==="whole"?0:e.contextid,gt=(e,n)=>e.kind===n.kind&&Me(e)===Me(n),$o=(e,n)=>gt(e.scope,n.scope)&&e.withhidden===n.withhidden&&e.sort===n.sort&&e.has.map(({id:t})=>t).join()===n.has.map(({id:t})=>t).join(),ba=(e,n,{items:t,filters:o,...s})=>({...s,rows:t,currentid:n,status:"ready",asked:{...e,has:o.map(({id:r,shortname:a})=>({id:r,name:a}))}}),pa=({asked:e,currentid:n},t)=>t.visible||t.id===n||e.withhidden&&t.canmanage,Vt=e=>e.rows.filter(n=>pa(e,n)).length,fn=e=>Math.max(0,e.total-Vt(e)),U_=(e,n)=>{let t=new Map(n.map(s=>[s.contextid,s])),o=new Set(e.map(({contextid:s})=>s));return[...e.map(s=>t.get(s.contextid)??s),...n.filter(({contextid:s})=>!o.has(s))]},ha=(e,n)=>{let t=new Set(e.rows.map(({id:a})=>a));if(n.total!==e.total||n.items.length===0||n.items.some(({id:a})=>t.has(a)))return null;let{hidden:o,hiddenmatching:s,cancreate:r}=n;return{...e,hidden:o,hiddenmatching:s,cancreate:r,status:"ready",rows:[...e.rows,...n.items],groups:U_(e.groups,n.groups)}},B_=(e,n,t)=>{let o=Number(t!==null&&pa(e,t))-Number(pa(e,n)),s=Number(t!==null&&!t.visible&&t.canmanage)-Number(!n.visible&&n.canmanage);return{...e,rows:e.rows.flatMap(r=>r.id===n.id?t??[]:r),groups:e.groups.map(r=>({...r,count:r.count+(r.contextid===n.contextid?o:0)})),total:e.total+o,hidden:e.hidden+s,hiddenmatching:e.hiddenmatching+s}},Ds=(e,n,t)=>{let o=e.rows.find(s=>s.id===n);return o?B_(e,o,t&&{...o,...t}):e},$_=({template:e,counts:n,competencies:t})=>({shortname:e.shortname,idnumber:e.idnumber,visible:e.visible,canmanage:e.canmanage,bgcolor:e.bgcolor,competencycount:t.length,activeplans:n.active}),zt=(e,n,t)=>{let o=new Set(n),s=e.indexOf(t);return e.slice(s+1).find(r=>o.has(r))??e.slice(0,Math.max(0,s)).reverse().find(r=>o.has(r))??n[0]??null},q_=({competency:e,detail:{detail:n}},t)=>{let o=t.competencies.map(({id:s})=>s);return e===null||o.includes(e)?e:zt(n?.competencies.map(({id:s})=>s)??[],o,e)},G_=(e,n,t)=>e[n]?.serial===t?Object.fromEntries(Object.entries(e).filter(([o])=>o!==String(n))):e,cc=(e,n,t)=>e?.template.id===n&&e.template.visible!==t?{...e,template:{...e.template,visible:t}}:e,j_=(e,n,t)=>{let o=e.ordering[n]??[];return{...e,ordering:{...e.ordering,[n]:o.some(({serial:s})=>s===t.serial)?o.map(s=>s.serial===t.serial?t:s):[...o,t]}}},V_=({ordering:e,...n},t,o,s)=>{let r=e[t]??[],a=r.filter(b=>b.serial!==o),i=Object.entries(e).filter(([b])=>b!==String(t)),l={...n,ordering:Object.fromEntries(a.length>0?[...i,[t,a]]:i)};if(!s)return l;let{list:d,detail:u}=n,m=u.detail,c=r.flatMap(b=>b.serial===o&&b.does==="put"?b.competency:[]),p=new Map([...c,...m?.competencies??[]].map(b=>[b.id,b]));return{...l,list:Ds(d,t,{competencycount:s.length}),detail:m?.template.id===t?{...u,detail:{...m,competencies:s.flatMap(b=>p.get(b)??[])}}:u}},z_=(e,n,t,o)=>e?.template.id===n?{...e,competencies:e.competencies.map(s=>s.id===t&&s.coursecount!==null?{...s,coursecount:o}:s)}:e,ic=e=>ce(e)?.detail.competencies.map(({id:n})=>n)??[],lc=(e,n)=>{let t=ic(n);return n.competency===null||t.includes(n.competency)?n:{...n,competency:zt(ic(e),t,n.competency)}},dc=(e,n)=>{let{list:t,detail:o}=e;switch(n.type){case"chose":return{...e,serial:e.serial+1};case"described":return{...e,competency:n.competency};case"opening":return{...e,competency:n.id===o.id?e.competency:null,detail:{...o,id:n.id,serial:n.serial,status:"reading"}};case"opened":return n.serial===o.serial?{...e,competency:q_(e,n.detail),detail:{...o,status:"ready",detail:n.detail}}:e;case"missed":return n.serial===o.serial?{...e,detail:{...o,status:"failed"}}:e;case"rowread":return{...e,list:Ds(t,n.detail.template.id,$_(n.detail))};case"dropped":return{...e,list:Ds(t,n.id,null),...n.id===o.id?{competency:null,detail:{...o,id:se,serial:0,status:"ready",detail:null}}:{}};case"liststatus":return{...e,list:{...t,status:n.status}};case"listed":return{...e,list:n.list};case"flies":return{...e,flying:{...e.flying,[n.id]:{visible:n.visible,serial:n.serial}}};case"lays":return lc(e,j_(e,n.id,n.laid));case"ordered":return lc(e,V_(e,n.id,n.serial,n.order));case"counted":return{...e,detail:{...o,detail:z_(o.detail,n.id,n.competency,n.count)}};default:return{...e,flying:G_(e.flying,n.id,n.serial),...n.visible===null?{}:{list:Ds(t,n.id,{visible:n.visible}),detail:{...o,detail:cc(o.detail,n.id,n.visible)}}}}},fa=({asked:e,page:n,detail:t})=>({list:n?ba(e,t?.template.id??se,n):{asked:e,currentid:se,rows:[],groups:[],total:0,hidden:0,hiddenmatching:0,cancreate:!1,status:"reading"},detail:{id:t?.template.id??se,serial:0,status:"ready",detail:t},competency:null,serial:0,flying:{},ordering:{}}),Fs=({rows:e})=>(e.find(({visible:n})=>n)??e[0])?.id??se,mc=({list:e,detail:n})=>{if(e.rows.some(({id:o})=>o===n.id))return"there";let{scope:t}=e.asked;return n.id!==se&&fn(e)>0&&(t.kind==="whole"||n.detail?.template.contextid===t.contextid)?"ask":"not"},Y_=e=>e.does==="remove"?-1-(e.others?.length??0):+(e.does==="put"),Q_=({list:e,flying:n,ordering:t})=>e.rows.map(o=>({...o,visible:n[o.id]?.visible??o.visible,busy:o.id in n,competencycount:(t[o.id]??[]).reduce((s,r)=>s+Y_(r),o.competencycount)})),va=e=>{let n=Q_(e);return e.list.asked.sort==="due"?n.length>0?[{group:null,rows:n}]:[]:e.list.groups.map(t=>({group:t,rows:n.filter(({contextid:o})=>o===t.contextid)})).filter(t=>t.rows.length>0)},ce=({detail:{id:e,detail:n},flying:t,ordering:o})=>{if(!n)return null;let s=o[n.template.id],r=s?{...n,competencies:ac(n.competencies,s)}:n,a=t[r.template.id];return{detail:a?cc(r,r.template.id,a.visible)??r:r,waiting:r.template.id!==e,busy:a!==void 0}},Ws=({asked:e,rows:n,total:t,hidden:o,status:s})=>n.length>0||t>0||s!=="ready"?null:e.has.length>0?"has":o>0&&!e.withhidden?"hidden":e.scope.kind==="whole"?"site":"place";import{Fragment as tg,jsx as on,jsxs as Yt}from"react/jsx-runtime";var J_={site:"fa-clipboard-list",place:"fa-clipboard-list",has:"fa-filter",hidden:"fa-eye-slash",failed:"fa-triangle-exclamation"},pc=({list:e,detail:n},t)=>Ws(e)==="site"||t&&n.detail===null,Us=e=>{let n=X_(!1);return n.current=e==="failed"||n.current&&e==="reading",{lost:n.current,again:n.current&&e==="reading"}},Z_=({labels:e,kind:n,place:t,cancreate:o})=>{switch(n){case"failed":return{title:e.hubplans_failed,text:e.hubplans_failed_text};case"has":return{title:e.hubplans_none_has,text:""};case"hidden":return{title:e.hubplans_allhidden,text:""};default:return o?n==="place"?{title:D(e.hubplans_none_here,t),text:""}:{title:e.hubplans_empty_title,text:e.hubplans_empty_text}:{title:e.hubplans_empty_reader,text:""}}},eg=e=>{let{labels:n,kind:t,cancreate:o,busy:s=!1,onNew:r,onImport:a,onShowHidden:i,onWhole:l,onAgain:d}=e;if(t==="failed")return d?Yt("button",{type:"button",className:"btn btn-outline-secondary","aria-disabled":s?!0:void 0,onClick:()=>s?void 0:d(),children:[s?on("span",{className:"spinner-border spinner-border-sm me-1","aria-hidden":"true"}):on("i",{className:"fa fa-rotate me-1","aria-hidden":"true"}),n.hubv2_insights_retry]}):null;if(t==="site")return o?Yt(tg,{children:[r?Yt("button",{type:"button",className:"btn btn-primary",onClick:c=>r(c.currentTarget),children:[on("i",{className:"fa fa-plus me-1","aria-hidden":"true"}),n.hubplans_new]}):null,a?Yt("button",{type:"button",className:"btn btn-outline-secondary",onClick:c=>a(c.currentTarget),children:[on("i",{className:"fa fa-upload me-1","aria-hidden":"true"}),n.hubplans_import]}):null]}):null;let[u,m]=t==="hidden"?[n.central_plans_showdisabled,i]:[n.hubplans_allcontexts,l];return m?on("button",{type:"button",className:"btn btn-outline-secondary",onClick:m,children:u}):null},ng=e=>{let{labels:n,kind:t,corepage:o,titleRef:s}=e,{title:r,text:a}=Z_(e),i=t==="failed";return Yt("div",{className:"local-dimensions-hubv2-oempty local-dimensions-plans-empty","data-region":"plans-empty","data-kind":t,children:[on("span",{className:`local-dimensions-hubv2-oempty-icon${i?" local-dimensions-hubv2-oempty-icon--warning":""}`,"aria-hidden":"true",children:on("i",{className:`fa ${J_[t]}`})}),Yt("div",{role:i?"alert":void 0,className:"local-dimensions-hubv2-emptysaid",children:[on("p",{ref:s,tabIndex:-1,className:"local-dimensions-hubv2-oempty-title",children:r}),a?on("p",{className:"local-dimensions-hubv2-oempty-text",children:a}):null]}),on("div",{className:"local-dimensions-hubv2-emptyways",children:on(eg,{...e})}),i&&o?on("a",{href:o,children:n.hubplans_corepage}):null]})},Bs=ng;import{useRef as Lc}from"react";import{useId as rg,useRef as ag}from"react";import{useRef as fc}from"react";var bc={way:16,speed:.5},hc=({from:e,dy:n,dt:t})=>e==="peek"?n<=-24?"rises":"stays":n>=64||n>=bc.way&&n>bc.speed*t?"falls":"stays";var sg=300,$s=({from:e,by:n,follows:t,onEnd:o})=>{let s=fc(null),r=fc(null),a=i=>{let l=t();l&&(l.style.transform=i>0?`translateY(${i}px)`:"")};return{onPointerDown:i=>{if(s.current?.drags)return;r.current=null;let l=n===void 0||i.target.closest(n)!==null;s.current=i.pointerType==="mouse"||!i.isPrimary||!l?null:{id:i.pointerId,y:i.clientY,at:i.timeStamp,drags:!1}},onPointerMove:i=>{let l=s.current;if(!l||l.id!==i.pointerId)return;let d=i.clientY-l.y;!l.drags&&Math.abs(d)>=8&&(l.drags=!0,i.currentTarget.setPointerCapture?.(i.pointerId)),l.drags&&a(d)},onPointerUp:i=>{let l=s.current;!l||l.id!==i.pointerId||(s.current=null,l.drags&&(r.current=i.timeStamp,a(0),hc({from:e,dy:i.clientY-l.y,dt:i.timeStamp-l.at})!=="stays"&&o()))},onPointerCancel:()=>{s.current=null,a(0)},onClickCapture:i=>{let l=r.current;r.current=null,l!==null&&i.timeStamp-l<sg&&(i.preventDefault(),i.stopPropagation())}}};import{jsx as qs,jsxs as ug}from"react/jsx-runtime";var ig=".local-dimensions-hubv2-sheet-band, .local-dimensions-hubv2-head, .local-dimensions-hubv2-head-top, .local-dimensions-hubv2-checker-head",lg=({label:e,sheet:n,onClose:t,children:o})=>{let s=rg(),r=ag(null),a=$s({from:"sheet",by:ig,follows:()=>r.current?.parentElement??null,onEnd:t});return qs(nn,{sheet:!0,labelledby:`${s}-title`,className:"local-dimensions-hubv2-sheet",initialFocus:n.first,returnTo:"item",onClose:t,onLostFocus:n.back,children:ug("div",{ref:i=>{r.current=i,n.box.current=i},className:"local-dimensions-hubv2-sheet-inner","data-region":"panel-sheet",...a,children:[qs("h2",{id:`${s}-title`,"data-region":"title",className:"visually-hidden",children:e}),qs("div",{className:"local-dimensions-hubv2-sheet-band","aria-hidden":"true",children:qs("span",{className:"local-dimensions-hubv2-grip"})}),o]})})},vc=lg;var _a=[{id:"edit",scope:"node",group:1,label:"hubplans_edit",icon:"fa-pen",shortcut:{key:"Enter",alt:!0}},{id:"addcompetencies",scope:"node",group:1,label:"hubplans_addcompetencies",icon:"fa-plus"},{id:"people",scope:"node",group:1,label:"hubplans_people",icon:"fa-users"},{id:"courses",scope:"node",group:1,label:"hubplans_courses",icon:"fa-graduation-cap"},{id:"hide",scope:"node",group:2,label:"hubplans_hide",icon:"fa-eye-slash"},{id:"show",scope:"node",group:2,label:"hubplans_show",icon:"fa-eye"},{id:"duplicate",scope:"node",group:2,label:"hubplans_duplicate",icon:"fa-copy"},{id:"export",scope:"node",group:2,label:"hubplans_exportone",icon:"fa-download"},{id:"delete",scope:"node",group:3,label:"hubplans_delete",icon:"fa-trash",shortcut:{key:"Delete"},danger:!0}],Gs=[{id:"moveup",scope:"node",group:1,label:"hubv2_moveup",icon:"fa-arrow-up",shortcut:{key:"ArrowUp",alt:!0}},{id:"movedown",scope:"node",group:1,label:"hubv2_movedown",icon:"fa-arrow-down",shortcut:{key:"ArrowDown",alt:!0}},{id:"moveto",scope:"node",group:1,label:"hubplans_movetoposition",icon:"fa-arrow-down-1-9"},{id:"links",scope:"node",group:2,label:"hubplans_links",icon:"fa-link"},{id:"editcompetency",scope:"node",group:2,label:"hubplans_editcompetency",icon:"fa-pen",shortcut:{key:"Enter",alt:!0}},{id:"using",scope:"node",group:2,label:"hubplans_using",icon:"fa-filter"},{id:"remove",scope:"node",group:3,label:"hubplans_removenow",icon:"fa-xmark",shortcut:{key:"Delete"}}],cg={label:"hubplans_remove",danger:!0},js=["moveup","movedown"],dg=["edit","people","moveto","remove"],En=(e,n)=>({kind:"template",visible:e.visible,canmanage:e.canmanage,canread:n?.template.id===e.id?n.template.canread:void 0}),sn=({template:e,competencies:n,courseaccess:t},o,s="plan")=>{let r=n.findIndex(a=>a.id===o);return{kind:"competency",canmanage:e.canmanage,canedit:n[r]?.canedit??!1,at:r,count:n.length,inplan:s==="plan",putback:n[r]?.canputback??!0,courses:t}},mg=(e,{visible:n,canmanage:t,canread:o})=>e==="export"?o!==!1:t&&(e!=="hide"||n)&&(e!=="show"||!n),ge=(e,n)=>yc(n).some(o=>o.id===e)?n.kind==="template"?mg(e,n)?"enabled":"hidden":e==="using"?"enabled":e==="links"?n.courses==="none"?"hidden":"enabled":(e==="editcompetency"?n.canedit:n.canmanage)?!n.inplan&&js.includes(e)||e==="moveup"&&n.at<=0||e==="movedown"&&n.at>=n.count-1||e==="moveto"&&n.count<2?"disabled":"enabled":"hidden":"hidden",yc=e=>e.kind==="template"?_a:e.putback?Gs:Gs.map(n=>n.id==="remove"?{...n,...cg}:n),kc=e=>yc(e).map(n=>({spec:n,state:ge(n.id,e)})).filter(({state:n})=>n!=="hidden"),vn=(e,n)=>kc(n).map(({spec:t,state:o},s,r)=>({id:t.id,label:e[t.label],icon:t.icon,shortcut:t.shortcut,danger:t.danger,disabled:o==="disabled",separator:s>0&&r[s-1].spec.group!==t.group})),Vs=e=>({actions:kc(e).filter(({spec:n})=>dg.includes(n.id)),primary:null,replaces:!0}),wc=(e,{sort:n,withhidden:t,hidden:o,cancreate:s,total:r})=>[{id:"sortname",label:e.hubplans_sort_name,radio:"sort",checked:n==="name"},{id:"sortdue",label:e.hubplans_sort_due,radio:"sort",checked:n==="due"},...s||o>0||t?[{id:"showhidden",label:e.central_plans_showdisabled,checkbox:!0,checked:t,hint:String(o),separator:!0}]:[],...s?[{id:"import",label:e.hubplans_import,icon:"fa-upload",separator:!0}]:[],...r>0?[{id:"exportlist",label:e.hubplans_exportlist,icon:"fa-download",separator:!s}]:[]],Yn={list:"edit",competencies:"editcompetency"},pg=({key:e,altKey:n,ctrlKey:t,metaKey:o,shiftKey:s})=>[t||o?"mod":"",n?"alt":"",s&&e!=="?"?"shift":"",e==="Z"?"z":e].filter(r=>r!=="").join("+"),_c={Enter:"select"," ":"select"},gc={"shift+F10":"menu",ContextMenu:"menu"},Qt=(e,n,t)=>{let[o,s]=t?["ArrowLeft","ArrowRight"]:["ArrowRight","ArrowLeft"],i={...{list:{..._c,...gc,"alt+Enter":Yn.list,Delete:"delete",[o]:"into"},competencies:{..._c,...gc,"alt+Enter":Yn.competencies,Delete:"remove",Escape:"out","alt+ArrowUp":"moveup","alt+ArrowDown":"movedown",[o]:"courses",[s]:"back"},courses:{Enter:"follow"," ":"follow",Escape:"out",[s]:"back"}}[n],"mod+z":"undo","?":"keys"}[pg(e)]??null;return i!==null&&e.repeat&&!js.includes(i)?"held":i},xc=(e,n)=>!n&&(e===null||!vt(e));import{Fragment as vg,jsx as rn,jsxs as zs}from"react/jsx-runtime";var bg=(e,{template:{duedate:n,duedatelong:t,past:o},counts:{active:s}})=>{let r=s>0?e.hubplans_late:e.hubplans_ended;return[Q(e,"hubplans_active",s),n===0?"":D(o?r:e.hubplans_until,t)].filter(a=>a!=="").join(" \xB7 ")},hg=({labels:e,state:n,detail:t,menuopen:o,openRef:s,onOpen:r,onMenu:a,onRemove:i,onRoom:l})=>{let d=Lc(null);xs(d,l);let u=$s({from:"peek",follows:()=>null,onEnd:r}),m=t.competencies.find(({id:f})=>f===n.competency),c=(m??t.template).shortname,p=m?sn(t,m.id):null,b=p&&ge("remove",p)==="enabled"?vn(e,p).find(({id:f})=>f==="remove"):null;return zs("aside",{ref:d,"data-region":"peek","aria-label":c,className:"local-dimensions-hubv2-peek local-dimensions-plans-foot",...u,children:[rn("span",{className:"local-dimensions-hubv2-grip","aria-hidden":"true"}),zs("div",{className:"local-dimensions-hubv2-peek-words",children:[rn("p",{className:"local-dimensions-hubv2-peek-name",children:m?c:e.hubplans_about}),m?.idnumber===""?null:rn("p",{className:"local-dimensions-hubv2-peek-line",children:m?zs(vg,{children:[zs("span",{className:"visually-hidden",children:[e["core:idnumber"]," "]}),rn("bdi",{children:m.idnumber})]}):bg(e,t)})]}),rn("button",{ref:s,type:"button","data-action":"see-details","aria-haspopup":"dialog",className:"local-dimensions-hubv2-iconbtn local-dimensions-hubv2-peek-open","aria-label":D(e.hubv2_sheet_open,c),onClick:r,children:rn("i",{className:"fa fa-chevron-up","aria-hidden":"true"})}),m&&b?rn("button",{type:"button","data-action":"remove-competency",className:"local-dimensions-hubv2-iconbtn local-dimensions-plans-footmenu","aria-label":b.label,onKeyDown:Be,onClick:f=>{f.detail<2&&i(m.id)},children:rn("i",{className:`fa ${b.icon}`,"aria-hidden":"true"})}):null,m?rn("button",{type:"button","data-action":"competency-menu","aria-haspopup":"menu","aria-expanded":o,className:"local-dimensions-hubv2-iconbtn local-dimensions-plans-footmenu","aria-label":D(e.hubv2_actionsof,c),onClick:f=>a({kind:"competency",id:m.id,anchor:f.currentTarget}),children:rn("i",{className:"fa fa-ellipsis-vertical","aria-hidden":"true"})}):null]})},fg=e=>{let n=ce(e.state);return n&&!n.waiting?rn(hg,{...e,detail:n.detail}):null},Ec=({labels:e,state:n,nameRef:t,onClose:o,onReturn:s,children:r})=>{let a=Lc(null),i=ce(n)?.detail,l=i?.competencies.find(({id:d})=>d===n.competency)??i?.template;return rn(vc,{label:l?.shortname??e.hubplans_about,sheet:{first:t,back:s,box:a},onClose:o,children:r})},Nc=fg;import{useCallback as Hc,useEffect as Ic,useId as Dc,useLayoutEffect as Cg,useMemo as xa,useRef as Go,useState as Ag}from"react";var _g='[data-region="link-capsule"], [data-region="sim-capsule"]',SS=`[data-region="line-list"], [data-region="made-list"], ${_g}, [data-region="link-search"], [data-region="sim-list"]`;var Ye=(e,n)=>n===e||n===null||n===document.body||e?.isConnected===!1;var Rc=(e,n,t,o)=>{let{remaining:s,failed:r,of:a}=n,i=s===0;if(t){let u=i?D(e.hubv2_branch_opening,a):e["core:loading"];return{state:"busy",line:u,action:"",name:u}}if(r){let u=i?D(e.hubv2_branch_failed,a):e.hubv2_more_failed,m=e.hubv2_insights_retry;return{state:"failed",line:u,action:m,name:`${u} ${m}`}}let l=Q(e,"hubv2_outline_remaining",s),d=D(e.hubv2_loadmore,String(Math.min(s,o)));return{state:"more",line:l,action:d,name:`${d}, ${l}`}};import{useEffect as gg,useRef as yg,useState as kg}from"react";import{Fragment as ga,jsx as an,jsxs as ln}from"react/jsx-runtime";var ya=(e,{asked:n,total:t,hiddenmatching:o})=>({listed:Q(e,"hubplans_count",t),hidden:o>0&&!n.withhidden?Q(e,"hubplans_counthidden",o):""}),wg=({labels:e,list:{asked:n},plans:t,optionsRef:o})=>{let s=yg(null);if(n.has.length===0)return null;let r=a=>{let i=[...s.current?.querySelectorAll(".local-dimensions-plans-chip")??[]];(i[a+1]??i[a-1]??o.current)?.focus(),t.unfilter(n.has[a].id)};return ln("div",{ref:s,className:"local-dimensions-plans-chips","data-region":"plans-chips",children:[n.has.map(({id:a,name:i},l)=>ln("button",{type:"button",className:"local-dimensions-plans-chip",title:i,"aria-label":D(e.central_plans_removefilter,i),onKeyDown:Be,onClick:()=>r(l),children:[an("span",{className:"local-dimensions-plans-chipname",children:i}),an("i",{className:"fa fa-xmark","aria-hidden":"true"})]},a)),n.scope.kind==="context"?ln("button",{type:"button",className:"local-dimensions-hubv2-quiet",onClick:()=>{o.current?.focus(),t.goTo({kind:"whole"})},children:[an("i",{className:"fa fa-layer-group","aria-hidden":"true"}),e.hubplans_allcontexts]}):null]})},xg=e=>{let{labels:n,list:t,plans:o,known:s,slow:r,doing:a,open:i,onOpen:l,onNew:d,onImport:u,onExport:m,optionsRef:c,rtl:p,mac:b}=e,{asked:f,status:h,total:g,hidden:P,cancreate:k}=t,[E,L]=kg(null);gg(()=>{h!=="reading"&&L(null)},[h,f]);let T=E??f.withhidden,M=ya(n,t),W=w=>{l(!1),w||c.current?.focus()},v=w=>{if(w==="showhidden"){L(!T),o.showHidden(!T);return}W(!1),w==="import"&&c.current?u(c.current):w==="exportlist"?m():(w==="sortname"||w==="sortdue")&&o.sortBy(w==="sortname"?"name":"due")};return ln("div",{className:"local-dimensions-plans-head",children:[ln("div",{className:"local-dimensions-plans-headline",children:[ln("p",{className:"local-dimensions-plans-count",children:[a!==""?an("span",{children:a}):null,s&&a===""?ln(ga,{children:[an("span",{children:M.listed}),M.hidden?ln(ga,{children:[" ",an("span",{className:"local-dimensions-plans-counthidden",children:M.hidden})]}):null]}):null,r||a!==""?ln(ga,{children:[" ",an("span",{className:"spinner-border spinner-border-sm","aria-hidden":"true"})]}):null]}),ln("div",{className:"local-dimensions-plans-headtools",children:[k?ln("button",{type:"button",className:"local-dimensions-hubv2-barbtn local-dimensions-plans-new",onClick:w=>d(w.currentTarget),children:[an("i",{className:"fa fa-plus","aria-hidden":"true"}),n.hubplans_new]}):null,ln("button",{ref:c,type:"button",className:`local-dimensions-hubv2-iconbtn local-dimensions-tip local-dimensions-tip-bottom
                            local-dimensions-plans-options`,"aria-label":n.hubplans_options,"data-dim-tip":n.hubplans_options,"aria-haspopup":"menu","aria-expanded":i,onClick:()=>i?W(!1):l(!0),children:[an("i",{className:"fa fa-sliders","aria-hidden":"true"}),an("i",{className:"fa fa-chevron-down local-dimensions-hubv2-iconbtn-chevron","aria-hidden":"true"})]})]})]}),an(wg,{labels:n,list:t,plans:o,optionsRef:c}),i&&c.current?an(zn,{label:n.hubplans_options,name:"plans-options",anchor:c.current,pane:null,rtl:p,mac:b,items:wc(n,{sort:f.sort,withhidden:T,hidden:P,cancreate:k,total:g}),groups:{sort:{label:n.hubplans_sort,heading:!0}},onClose:W,onRun:w=>v(w)}):null]})},Pc=xg;import{memo as Ng,useId as Rg,useState as Pg}from"react";import{jsx as Qn,jsxs as ka}from"react/jsx-runtime";var Sc=e=>e.stopPropagation(),Lg=e=>{e.preventDefault(),e.stopPropagation()},Eg=e=>{(e.key==="Enter"||e.key===" ")&&e.stopPropagation()},Ys=e=>{let{labels:n,name:t,tools:o,row:s,tipbelow:r,menuopen:a,rtl:i,onPress:l,opens:d=null,menu:u=!0}=e,m=`local-dimensions-hubv2-iconbtn local-dimensions-tip${r?" local-dimensions-tip-bottom":""}`,c=p=>{let{id:b,icon:f,label:h}=p.spec,g=p.state==="disabled",P=Qn("i",{className:`fa ${f}`,"aria-hidden":"true"});return b===o.primary?ka("button",{type:"button",tabIndex:-1,className:"btn btn-primary local-dimensions-hubv2-tool-primary",onClick:k=>l(b,k),children:[P,Qn("span",{children:n[h]})]},`${b}-primary`):Qn("button",{type:"button",className:m,tabIndex:-1,"aria-label":n[h],"aria-disabled":g?!0:void 0,"data-dim-tip":g&&b==="rule"?n.central_rule_nochildren:n[h],onClick:k=>l(b,k),children:P},b)};return ka("div",{className:s?"local-dimensions-hubv2-tools local-dimensions-hubv2-tools-row":"local-dimensions-hubv2-tools",role:"toolbar","aria-label":D(n.hubv2_actionsof,t),dir:i?"rtl":void 0,onMouseDown:Lg,onClick:Sc,onDoubleClick:Sc,onKeyDown:Eg,children:[o.actions.map(c),o.actions.length>2?Qn("span",{className:"local-dimensions-hubv2-tool-sep","aria-hidden":"true"}):null,d?ka("button",{type:"button",className:`${m} local-dimensions-hubv2-tool-opens`,tabIndex:-1,"aria-label":d.label,"aria-expanded":d.expanded,"data-dim-tip":d.label,onClick:d.run,children:[d.count===null?null:Qn("span",{"aria-hidden":"true",children:d.count}),Qn("i",{className:`fa ${d.icon}`,"aria-hidden":"true"})]}):null,u?Qn("button",{type:"button",className:m,tabIndex:-1,"aria-label":D(n.hubv2_actionsof,t),"data-dim-tip":n.hubv2_moreactions,"aria-haspopup":"menu","aria-expanded":a,onClick:p=>l("menu",p),children:Qn("i",{className:"fa fa-ellipsis-vertical","aria-hidden":"true"})}):null]})};var Tc=(e,{duedate:n,duedatetext:t,past:o,activeplans:s})=>n===0?"":o?D(s>0?e.hubplans_late:e.hubplans_ended,t):D(e.hubplans_until,t),Cc=(e,{template:{duedate:n,past:t},counts:{active:o}})=>n===0?e.hubplans_due_none:t?o>0?Q(e,"hubplans_due_soon",o):e.hubplans_due_past:o>0?Q(e,"hubplans_due_on",o):e.hubplans_due_on_none;import{jsx as un,jsxs as Qs}from"react/jsx-runtime";var Ac=({past:e,activeplans:n})=>e&&n>0,Sg=(e,n,t)=>[{key:"place",text:t},{key:"competencies",text:Q(e,"hubv2_competencies",n.competencycount)},{key:"active",text:n.activeplans>0?Q(e,"hubplans_active",n.activeplans):""},{key:"date",text:Tc(e,n),late:Ac(n)}].filter(({text:s})=>s!==""),wa=({colour:e})=>hs(e)?un("span",{className:"local-dimensions-plans-band local-dimensions-hubv2-band",style:{backgroundColor:e},"aria-hidden":"true"}):un("span",{className:"local-dimensions-plans-band","aria-hidden":"true"}),Tg=e=>{let{labels:n,row:t,place:o,open:s,canread:r,active:a,at:i,of:l,touch:d,narrow:u,menuopen:m,rtl:c,actions:p}=e,{id:b,shortname:f,visible:h,canmanage:g,busy:P,bgcolor:k}=t,[E,L]=Pg(!1),T=Rg(),M=$e(P?f:"")!=="",W={kind:"template",visible:h,canmanage:g,canread:r},v=(d||E||s||m)&&vn(n,W).length>0,w=Vs(W),N=Sg(n,t,o),C=[...h?[]:[n.hubplans_hidden],...N.map(({text:S})=>S)].join(", "),H=["local-dimensions-hubv2-orow local-dimensions-plans-row",...s?["local-dimensions-plans-row-open"]:[],...v?["local-dimensions-hubv2-orow-tooled"]:[]];return Qs("div",{role:"treeitem","data-key":b,className:H.join(" "),tabIndex:a?0:-1,"aria-level":1,"aria-posinset":i,"aria-setsize":l,"aria-selected":s,"aria-busy":P?!0:void 0,"aria-labelledby":`${T}-name`,"aria-describedby":`${T}-facts`,onClick:()=>p.select(b),onDoubleClick:()=>p.doubleClick(b),onContextMenu:S=>p.rightClick(b,S),onKeyDown:S=>p.keyDown(b,S),onMouseEnter:()=>L(!0),onMouseLeave:()=>L(!1),children:[un(wa,{colour:k}),Qs("span",{className:"local-dimensions-plans-text",children:[un("span",{id:`${T}-name`,className:"local-dimensions-plans-name",title:f,children:f}),Qs("span",{className:"local-dimensions-plans-line",title:C,"aria-hidden":"true",children:[h?null:Qs("span",{className:"local-dimensions-hubv2-status",children:[un("i",{className:"fa fa-eye-slash"}),n.hubplans_hidden]}),Ac(t)?un("i",{className:"fa fa-clock local-dimensions-plans-late"}):null,M?un("span",{className:"spinner-border spinner-border-sm"}):null,un("span",{className:"local-dimensions-plans-facts",children:[...N].reverse().map(({key:S,text:_,late:R})=>un("span",{className:R?"local-dimensions-plans-fact local-dimensions-plans-fact-late":"local-dimensions-plans-fact",children:un("bdi",{children:_})},S))})]})]}),v?un(Ys,{labels:n,name:f,tools:d||u?{...w,actions:[]}:w,row:!0,tipbelow:i===1,menuopen:m,rtl:c,onPress:(S,_)=>p.press(b,S,_)}):null,un("span",{id:`${T}-facts`,className:"visually-hidden",children:C})]})},Mc=Ng(Tg);import{jsx as ve,jsxs as Xn}from"react/jsx-runtime";var La="local-dimensions-plans-list",Mg=7,Og=12,Hg="--local-dimensions-hubv2-treefoot",Ig="--local-dimensions-hubv2-treecover",Kc=e=>va(e).flatMap(({rows:n})=>n.map(({id:t})=>t)),Oc=(e,{kind:n,name:t,path:o},s)=>n==="system"?e.managecompetencies_context_system:s&&o||t,Dg=(e,n)=>n.kind==="whole"?e.hubplans_wholesite:n.context.type==="system"?e.managecompetencies_context_system:n.context.name,Kg=()=>ve("div",{className:"local-dimensions-plans-grey local-dimensions-sk","aria-hidden":"true","aria-busy":"true",children:Array.from({length:Mg},(e,n)=>Xn("div",{className:"local-dimensions-plans-greyrow",children:[ve("span",{className:"local-dimensions-sk-block local-dimensions-plans-band"}),Xn("span",{className:"local-dimensions-plans-text",children:[ve("span",{className:"local-dimensions-sk-block local-dimensions-plans-greyname"}),ve("span",{className:"local-dimensions-sk-block local-dimensions-plans-greyfacts"})]})]},n))}),Fg=e=>{let[n,t]=Ag(!1);return Cg(()=>{let o=e.current;if(!o||typeof ResizeObserver>"u")return;let s=new ResizeObserver(()=>t(o.offsetWidth>0&&o.offsetWidth<Ls));return s.observe(o),()=>s.disconnect()},[e]),{touch:window.matchMedia?.("(hover: none), (pointer: coarse)").matches??!1,narrow:n}},Wg=({labels:e,list:n,onMore:t})=>{let o=fn(n);if(o===0)return null;let s=Rc(e,{remaining:o,failed:n.status==="morefailed",of:""},n.status==="more",An),r=s.state==="busy";return Xn("div",{className:"local-dimensions-plans-more","data-region":"plans-more",children:[s.state==="failed"?ve("p",{role:"alert",children:s.line}):null,Xn("button",{type:"button",className:"local-dimensions-hubv2-quiet","aria-disabled":r?!0:void 0,onClick:t,children:[r?ve("span",{className:"spinner-border spinner-border-sm","aria-hidden":"true"}):null,r?s.line:s.action]}),s.state==="more"?ve("span",{children:s.line}):null]})},qo=e=>{let n=Go(e);return n.current=e,Hc((...t)=>n.current(...t),[])},Ug=({labels:e,state:n,plans:t,stop:o,menu:s,onMenu:r,onAct:a,onKey:i,rtl:l},d)=>{let{detail:u}=n.detail,m=(k,E)=>{let L=d.find(T=>T.id===E);L&&ge(k,En(L,u))==="enabled"&&(o.focus(E),a(k,L))},c=(k,E,L)=>{let T=d.find(M=>M.id===k);return!T||vn(e,En(T,u)).length===0?!1:(o.focus(k),r({kind:"row",id:k,anchor:E,at:L}),!0)},p=(k,E)=>{let L=E.currentTarget.getBoundingClientRect();c(k,E.currentTarget,{x:E.clientX-L.left,y:E.clientY-L.top})&&E.preventDefault()},b=(k,E,L)=>{E!=="menu"?m(E,k):s?.kind==="row"&&s.id===k?(r(null),o.focus(k)):c(k,L.currentTarget)},f=(k,E)=>{let L=E.target===E.currentTarget?Qt(E,"list",l):null;if(L===null){o.walk(E);return}E.preventDefault(),L==="select"?t.select(k):L==="menu"?c(k,E.currentTarget):L==="into"||L==="undo"||L==="keys"?i(L,k):L!=="held"&&L!=="out"&&m(L,k)},h=k=>m(Yn.list,k),g={select:qo(t.select),doubleClick:qo(h),rightClick:qo(p),press:qo(b),keyDown:qo(f)};return{actions:xa(()=>g,Object.values(g)),act:m}},Bg=(e,n,t)=>{let o=Go(null);return Ic(()=>{let s=o.current;s===null||e.status==="reading"||e.status==="more"||(o.current=null,s==="stop"?t.rescue():n[s]&&Ye(null,document.activeElement)&&t.focus(n[s].id))},[e,n,t]),Hc(s=>{o.current=s},[])},$g=({labels:e,state:n,stop:t,listRef:o,rtl:s,parts:r,count:a,fit:i,menuof:l,actions:d})=>{let{list:u,detail:{id:m,detail:c}}=n,p=Dc(),{scope:b}=u.asked,f=b.kind==="whole"||u.groups.some(({contextid:E})=>E!==Me(b)),h=new Map(u.groups.map(E=>[E.contextid,E])),g=a+fn(u),P=0,k=(E,L)=>{let T=L===null&&f?h.get(E.contextid):void 0;return P+=1,ve(Mc,{labels:e,row:E,place:T?Oc(e,T,!1):"",open:E.id===m,canread:c?.template.id===E.id?c.template.canread:void 0,active:E.id===t.active,at:P,of:g,...i,menuopen:l===E.id,rtl:s,actions:d},E.id)};return ve("div",{ref:o,role:"tree","aria-label":e.hubplans_list,onFocus:t.onFocus,onBlur:t.onBlur,children:r.map(({group:E,rows:L},T)=>E===null||!f?L.map(M=>k(M,E)):Xn("div",{role:"group","aria-labelledby":`${p}-${T}`,children:[Xn("div",{id:`${p}-${T}`,className:"local-dimensions-plans-place",children:[ve("i",{className:`fa ${E.kind==="system"?"fa-globe":"fa-folder"}`,"aria-hidden":"true"}),ve("bdi",{className:"local-dimensions-plans-placename",children:Oc(e,E,!0)})," ",ve("span",{className:"local-dimensions-plans-placecount",children:E.count})]}),L.map(M=>k(M,E))]},E.contextid))})},qg=(e,n,t)=>{let o=Go(n.asked);if(o.current!==null&&!$o(n.asked,o.current)&&(o.current=null),t!==""||n.status!=="ready"||o.current!==null)return t;let{listed:s,hidden:r}=ya(e,n);return[s,r].filter(a=>a!=="").join(", ")},Gg=e=>{let{labels:n,state:t,stop:o,listRef:s,menu:r,onMenu:a,row:i,act:l,rtl:d,mac:u}=e,m=r?.kind==="row"&&i===void 0;return Ic(()=>{m&&a(null)},[m,a]),r?.kind==="row"&&i?ve(zn,{label:D(n.hubv2_actionsof,i.shortname),name:"plans-row",anchor:r.anchor,at:r.at,items:vn(n,En(i,t.detail.detail)),pane:s.current?.parentElement??null,rtl:d,mac:u,onClose:c=>{a(null),c||o.focus(i.id)},onRun:c=>{a(null),l(c,i.id)}}):null},jg=e=>{let{labels:n,state:t,plans:o,stop:s,listRef:r,menu:a,onMenu:i,onNew:l,onImport:d,onExport:u,message:m,room:c=0,doing:p="",rtl:b,mac:f}=e,{list:h}=t,{scope:g,has:P}=h.asked,k=Dc(),E=Go(null),L=Go(null),T=Fg(E),M=xa(()=>va(t),[t]),W=xa(()=>M.flatMap(y=>y.rows),[M]),{lost:v,again:w}=Us(h.status),N=v?"failed":Ws(h),C=h.status==="reading"&&W.length===0&&!v,H=$e(h.status==="reading"?n.hubplans_loading:""),S=qg(n,h,H),_=Bg(h,W,s),{actions:R,act:x}=Ug(e,W),O=a?.kind==="row"?W.find(({id:y})=>y===a.id):void 0,K=y=>()=>{_("stop"),y()},A=`calc(0.5rem + ${c===0?0:c+Og}px)`;return Xn("section",{ref:E,id:La,"data-region":"plans-list",className:"local-dimensions-hubv2-outline local-dimensions-plans-list","aria-labelledby":k,style:{[Hg]:A,[Ig]:A},children:[ve("h3",{id:k,className:"visually-hidden",children:n.hubplans_list}),ve(Pc,{labels:n,list:h,plans:o,known:!C&&!v,slow:H!==""&&!C&&!v,doing:p,open:a?.kind==="options",onOpen:y=>i(y?{kind:"options"}:null),onNew:l,onImport:d,onExport:u,optionsRef:L,rtl:b,mac:f}),ve("div",{className:"visually-hidden","aria-live":"polite",children:S}),Xn("div",{className:"local-dimensions-hubv2-tree local-dimensions-plans-scroll",children:[C?ve(Kg,{}):null,N?ve(Bs,{labels:n,kind:N,place:Dg(n,g),cancreate:h.cancreate,busy:w,onNew:l,onImport:d,onAgain:K(o.again),onShowHidden:K(()=>o.showHidden(!0)),onWhole:g.kind==="context"&&P.length===0?K(()=>o.goTo({kind:"whole"})):void 0}):null,W.length>0&&!v?ve($g,{labels:n,state:t,stop:s,listRef:r,rtl:b,parts:M,count:W.length,fit:T,menuof:O?.id,actions:R}):null,v?null:ve(Wg,{labels:n,list:h,onMore:()=>{_(W.length),o.more()}})]}),ve("div",{className:"local-dimensions-hubv2-treestand",children:ve("div",{className:"local-dimensions-hubv2-messageslot",children:m})}),ve(Gg,{...e,row:O,act:x})]})},Fc=jg;import{useEffect as fw,useRef as vw}from"react";import{useCallback as Hd,useEffect as ao,useId as Ly,useLayoutEffect as lr,useMemo as Ey,useRef as dn,useState as Ny,useSyncExternalStore as Ry}from"react";var Uc=/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i,Xs=e=>{let n=e.trim();return Uc.test(n)?n.startsWith("#")?n:`#${n}`:""},Vg=e=>{let n=Uc.exec(e.trim());if(!n)return null;let t=n[1].length===3?[...n[1]].map(o=>o+o):n[1].match(/../g);return[parseInt(t[0],16),parseInt(t[1],16),parseInt(t[2],16)]},Ea=e=>{let n=e/255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4},Wc=e=>{let n=Vg(e);return n?.2126*Ea(n[0])+.7152*Ea(n[1])+.0722*Ea(n[2]):null},Bc=(e,n)=>{let t=Wc(e),o=Wc(n);return t===null||o===null?null:(Math.max(t,o)+.05)/(Math.min(t,o)+.05)},$c=(e,n=1,t=".")=>{let o=10**n;return(Math.floor(e*o+1e-9)/o).toFixed(n).replace(".",t)},qc=e=>e>=7?"excellent":e>=4.5?"pass":e>=3?"attention":"fail";var Gc=5;var jc=e=>({shown:e.slice(0,Gc),more:Math.max(0,e.length-Gc)});var Xt=50,zc=100,Vc=25,zg=0,Yc={links:{},rows:[],fresh:[],open:{},typed:"",query:"",reading:null,failed:null,total:0,whole:null,done:!1,stale:!1,canlink:null},Na={status:"loading",linked:[],available:[],canmanage:!1},Zs=(e,n)=>({id:e.courseid,name:e.fullname,code:e.shortname,hidden:!e.visible,outcome:e.ruleoutcome,count:e.modulecount,completes:!!e.hascompletion,canmanage:!!e.canmanage,url:en(e.courseurl,n),completionurl:en(e.completionurl??"",n),gone:!1}),Qc=(e,n)=>({id:e.cmid,name:e.name,type:e.modtype,outcome:e.ruleoutcome,completes:!!e.hascompletion,shared:e.sharedcount,canmanage:!!e.canmanage,editurl:en(e.editurl??"",n),competenciesurl:en(e.competenciesurl??"",n),gone:!1}),Jn=({completes:e},n)=>n!==zg&&!e,cn=({links:e},n)=>e[n]!==void 0&&!e[n].gone,er=({fresh:e,query:n})=>n===""?e:[],_n=e=>[...er(e),...e.rows],Jt=e=>{let n=_n(e).filter(o=>cn(e,o)).length,t=Math.max(e.total,n);return{shown:n,total:t,left:e.done?0:t-n}},Js=(e,n,t)=>e.links[n]?{...e,links:{...e.links,[n]:{...e.links[n],...t}}}:e,Yg=(e,n,t)=>({...e,...Object.fromEntries(n.map(o=>[o.id,e[o.id]&&t(o.id)?{...o,outcome:e[o.id].outcome}:o]))}),Ra=(e,n)=>({...e,reading:n,failed:null,...n==="first"?{rows:[],done:!1}:{}}),Xc=e=>({...e,reading:null,failed:e.reading}),Pa=(e,n)=>Ra({...e,query:n,fresh:n===""?e.fresh:[],stale:!1},"first"),Sa=({query:e},{done:n})=>n&&e==="",Ta=(e,n,t)=>{let o=new Set(_n(e)),s=[...e.rows,...n.courses.map(({id:i})=>i).filter(i=>!o.has(i))],r=Yg(e.links,n.courses,t),a=Sa(e,n)?[...e.fresh,...s]:null;return{...e,links:a?Object.fromEntries(a.map(i=>[i,r[i]])):r,open:a?Object.fromEntries(a.filter(i=>e.open[i]).map(i=>[i,e.open[i]])):e.open,rows:s,reading:null,total:n.total,whole:e.query===""?n.total:e.whole,done:n.done,canlink:n.canlink}},Jc=(e,n,t)=>{let o=n.courses.map(({id:i})=>i),s=new Set(o),r=Object.fromEntries(Object.entries(e.links).filter(([,i])=>!i.gone||s.has(i.id))),a=Object.fromEntries(Object.entries(e.open).filter(([i])=>s.has(Number(i))));return Ta({...e,links:r,open:a,rows:[],fresh:[],stale:!1},n,t)},Zc=(e,n)=>{let t={...e.links,[n.id]:n};if(cn(e,n.id))return{...e,links:t};let o=_n(e).includes(n.id),s={...e.open};return delete s[n.id],{...e,links:t,open:s,fresh:o||e.fresh.includes(n.id)?e.fresh:[n.id,...e.fresh],total:e.query===""||o?e.total+1:e.total,whole:e.whole===null?null:e.whole+1,stale:e.stale||e.query!==""}},ed=(e,n,t)=>{if(!e.links[n])return e;let o=cn(e,n),{[n]:s,...r}=e.links,a={...e.open};delete a[n];let i=_n(e).includes(n);return{...e,open:a,links:t&&i?{...r,[n]:{...s,gone:!0}}:r,rows:t?e.rows:e.rows.filter(l=>l!==n),fresh:t?e.fresh:e.fresh.filter(l=>l!==n),total:o&&i?Math.max(0,e.total-1):e.total,whole:e.whole===null||!o?e.whole:Math.max(0,e.whole-1)}},nd=(e,n)=>{let{[n]:t,...o}=e.open;return{...e,open:t?o:{...o,[n]:Na}}},td=(e,n)=>{let t={...e,typed:""},o=e.query===""?t:Pa(t,"");return{...o,fresh:_n(o).includes(n)?o.fresh:[n,...o.fresh],open:{...o.open,[n]:o.open[n]??Na}}},jo=(e,n,t,o)=>{let s=e.open[n];if(!s)return o===void 0?e:Js(e,n,{count:o});let r=t(s),a=r.linked.filter(({gone:i})=>!i).length;return{...r.status==="ready"?Js(e,n,{count:a}):e,open:{...e.open,[n]:r}}},od=(e,n,t,o)=>jo(e,n,s=>{if(!t)return s.status==="ready"?{...s,old:!0}:{...s,status:"failed"};let r=new Map(s.linked.map(a=>[a.id,a.outcome]));return{...t,status:"ready",linked:t.linked.map(a=>o(a.id)?{...a,outcome:r.get(a.id)??a.outcome}:a)}},t?.linked.length),sd=(e,n)=>jo(e,n,t=>t.status==="failed"?Na:{...t,old:!1}),rd=(e,n,t,o)=>jo(e,n,s=>{let r=s.available.find(u=>u.id===t),a=s.linked.filter(u=>u.id!==t),i=s.linked.find(u=>u.id===t);if(!r&&!i)return s;let{name:l,type:d}=r??i;return{...s,linked:[...a,{id:t,name:l,type:d,outcome:o,completes:!0,shared:0,canmanage:!0,editurl:"",competenciesurl:"",gone:!1}],available:s.available.filter(u=>u.id!==t)}},null),ad=(e,n,t,o)=>jo(e,n,s=>({...s,linked:o?s.linked.map(r=>r.id===t?{...r,gone:!0}:r):s.linked.filter(r=>r.id!==t)}),null),id=(e,n,t,o)=>jo(e,n,s=>({...s,linked:s.linked.map(r=>r.id===t?{...r,outcome:o}:r)})),ld=(e,n)=>{let t=Kt(n.trim()),o=e.filter(({name:s})=>Kt(s).includes(t));return{shown:o.slice(0,Vc),more:Math.max(0,o.length-Vc)}},Ca=(e,n,t)=>{let o=e.indexOf(n),s=new Set(t);return[...e.slice(o+1),...e.slice(0,Math.max(0,o)).reverse()].find(r=>s.has(r))??null};import{memo as dy,useId as my}from"react";import{useEffect as fd,useId as vd,useRef as hd,useState as Aa}from"react";import{Fragment as Xg,jsx as Mn,jsxs as Vo}from"react/jsx-runtime";var Qg=({outcomes:e,value:n,label:t,heading:o,fixed:s,ending:r,warning:a,onChoose:i})=>Vo("span",{className:"local-dimensions-hubv2-linkoutcome",children:[Mn("span",{className:"local-dimensions-hubv2-linkword","aria-hidden":s?void 0:!0,children:o}),s?Mn("span",{children:e.find(l=>l.value===n)?.label}):Mn("select",{className:"form-select form-select-sm","aria-label":t,value:n,disabled:r,"aria-describedby":a,onChange:l=>i(Number(l.target.value)),children:e.map(l=>Mn("option",{value:l.value,children:l.label},l.value))})]}),Zt=({labels:e,writes:n})=>Vo("span",{className:"local-dimensions-hubv2-linkword-state",children:[n?.out?Vo(Xg,{children:[Mn("span",{className:"spinner-border spinner-border-sm","aria-hidden":"true"}),e.hubv2_links_saving]}):null,n?.told?.kind==="saved"?Vo("span",{className:"local-dimensions-hubv2-linksaved",children:[Mn("i",{className:"fa fa-check","aria-hidden":"true"}),e.hubv2_links_saved]}):null]}),Zn=({labels:e,writes:n,onAgain:t})=>{let o=n?.told;if(!o||o.kind==="saved")return null;let s=o.kind==="refused";return Vo("p",{className:s?"local-dimensions-hubv2-linktrouble local-dimensions-hubv2-linktrouble--refused":"local-dimensions-hubv2-linktrouble",children:[Mn("i",{className:`fa ${s?"fa-circle-exclamation":"fa-triangle-exclamation"}`,"aria-hidden":"true"}),Mn("span",{children:s?D(e.hubv2_links_notsaved,o.words):e[o.kind==="gone"?"hubv2_links_gone":"hubv2_links_unknown"]}),o.kind==="unknown"?Mn("button",{type:"button",className:"btn btn-sm btn-outline-secondary","data-control":"resend",onClick:t,children:e.hubv2_insights_retry}):null]})},eo=Qg;var On={out:null,next:null,told:null,doubt:!1},Jg=(e,n)=>e.kind===n.kind&&(e.kind!=="outcome"||e.value===n.value),ud=(e,n)=>e.out===null?{...e,out:n,told:null}:e.out.kind==="remove"||e.next?.kind==="remove"?e:{...e,next:Jg(e.out,n)?null:n,told:null},cd=(e,n,t)=>{if(e.kind==="remove"&&n.kind==="gone")return{kind:"stored"};if(n.kind==="refused"||n.kind==="gone")return n;if(!t)return n.kind==="stored"?n:{kind:"lost",read:!1};let o=t.linked;switch(e.kind){case"link":return o?{kind:"stored"}:{kind:"lost",read:!0};case"remove":return o?{kind:"lost",read:!0}:{kind:"stored"};default:return o?t.outcome===e.value?{kind:"stored"}:{kind:"lost",read:!0}:{kind:"gone"}}},Zg=(e,n)=>{switch(n.kind){case"refused":return{kind:"refused",words:n.words};case"lost":return{kind:"unknown",command:e,read:n.read};case"gone":return{kind:"gone"};default:return e.kind==="outcome"?{kind:"saved"}:null}},dd=(e,n)=>{let t=e.out,o=e.doubt||n.kind==="lost",s=n.kind==="gone"||n.kind==="stored"&&t.kind==="remove"||n.kind==="refused"&&t.kind==="link";return e.next&&!s?{out:e.next,next:null,told:null,doubt:o}:{out:null,next:null,told:Zg(t,n),doubt:o}},no=({out:e,next:n,told:t},o)=>{let s=t?.kind==="unknown"&&!t.read?t.command:null,r=[n,e,s].find(a=>a?.kind==="outcome");return r?.kind==="outcome"?r.value:o},md=({next:e,told:n})=>e!==null||n?.kind==="unknown";import{useRef as nr,useState as pd}from"react";var Ke=({kind:e,id:n})=>`${e}:${n}`,ey=async(e,n,t)=>{let o=n.kind==="course";try{switch(t.kind){case"link":return o?{end:{kind:"stored"},row:{...await Dl(e,n.id),modulecount:null}}:{end:{kind:"stored"},outcome:await Wl(e,n.id)};case"remove":return{end:{kind:await(o?Kl:Ul)(e,n.id)?"stored":"gone"}};default:return{end:await(o?Fl:Bl)(e,n.id,t.value)?{kind:"stored"}:{kind:"lost",read:!1}}}}catch(s){if(!ke(s))return{end:{kind:"lost",read:!1}};if(Vr(s)&&t.kind!=="link")return{end:{kind:"gone"}};let r=s.errorcode==="codingerror";return{end:{kind:"refused",words:Dt(s),isfault:r}}}},ny=e=>{let{labels:n,competency:{id:t}}=e,{origin:o}=window.location,s={linked:{...Yc,canlink:e.visible?null:!1},linkable:Pl,writes:{},said:{words:""}},r=new Set,a={},i=!1,l=!1,d={linked:0,add:0},u={},m=0,c={},p={},b=(y,{out:I,told:U})=>{let{target:$}=a[y];return I===null&&U!==null&&!cn(s.linked,$.kind==="activity"?$.course:$.id)&&($.kind==="activity"||U.kind==="unknown"&&U.command.kind!=="link")},f=y=>{let I=Object.entries(s.writes).filter(([U,$])=>y(U,$));return I.length===0?s.writes:{...s.writes,...Object.fromEntries(I.map(([U,$])=>[U,{...$,told:null}]))}},h=y=>{s={...s,...y},s={...s,writes:f(b)},r.forEach(I=>I())},g=y=>h({linked:y}),P=y=>h({said:{words:y}}),k=(y,I)=>U=>{let $=Ke({kind:y,id:U});return!!s.writes[$]?.out||(c[$]??0)>I},E=(y,I,U)=>f(($,{told:G})=>{let{target:V}=a[$];return G?.kind==="unknown"&&V.kind===y&&U(V)&&!k(y,I)(V.id)}),L=async(y,I)=>{let U=[];for(;;){let $=Math.min(zc,I-U.length),G=await Co(t,{query:y,exclude:U.map(({id:Z})=>Z),limit:$});U.push(...G.items.map(Z=>Zs(Z,o)));let V=G.items.length<$;if(V||U.length>=I)return{courses:U,total:G.total,canlink:G.canlink,done:V}}},T=y=>{let{query:I,total:U}=s.linked;return y==="first"&&I!==""?Q(n,"hubv2_searchresults",U):U===0?n.central_links_nocourses:M(Jt(s.linked))},M=({shown:y,total:I})=>le(n.hubv2_usage_shown,{shown:String(y),total:String(I)}),W=async(y,I=!0,U=!1)=>{let $=++d.linked;g(Ra(s.linked,y));let{query:G}=s.linked,V=_n(s.linked),Z=m;try{let te=y==="again"?await L(G,Math.max(Xt,V.length)):await Co(t,{query:G,exclude:V,limit:Xt}).then(({items:X,...re})=>({...re,courses:X.map(Y=>Zs(Y,o)),done:X.length<Xt}));if($!==d.linked)return;if((p.courses??0)>Z){await W(y,I,U);return}let F=new Set(te.courses.map(({id:X})=>X)),q=Sa(s.linked,te);h({linked:(y==="again"?Jc:Ta)(s.linked,te,k("course",Z)),writes:U?E("course",Z,({id:X})=>q||F.has(X)):s.writes}),I&&P(T(y))}catch(te){if($!==d.linked)return;if(Vr(te)){e.onGone();return}g(Xc(s.linked)),P(n.hubv2_links_unread)}},v=async(y,I=!1)=>{let U=++d.add;h({linkable:Tl(s.linkable,y)});let{query:$,rows:G}=s.linkable,V=m;try{let{items:Z,total:te}=await Il(t,$,G.map(({id:X})=>X),So);if(U!==d.add)return;if((p.courses??0)>V){await v(y,I);return}h({linkable:Cl(s.linkable,{items:Z,total:te,done:Z.length<So}),writes:I?E("course",V,X=>Z.some(({id:re})=>re===X.id)):s.writes});let F=fs(s.linkable,X=>cn(s.linked,X)),q=F.total===0&&$==="";P(y==="first"&&$!==""?Q(n,"hubv2_searchresults",F.total):q&&n.hubv2_links_nochoice||M(F))}catch{U===d.add&&(h({linkable:Al(s.linkable)}),P(n.hubv2_links_unread))}},w=async(y,I,U=!1)=>{let $=u[y]=(u[y]??0)+1,G=m,V=await Gr(t,y).catch(()=>null);if($!==u[y])return"";if((p[`in:${y}`]??0)>G)return w(y,I,U);h({linked:od(s.linked,y,V&&{linked:V.linked.map(q=>Qc(q,o)),available:V.available.map(({cmid:q,name:X,modtype:re})=>({id:q,name:X,type:re})),canmanage:V.canmanage},k("activity",G)),writes:U&&V?E("activity",G,q=>q.kind==="activity"&&q.course===y):s.writes});let{name:Z="",count:te=0}=s.linked.links[y]??{},F=V?"":`${Z}: ${n.hubv2_links_unread_activities}`;if(I&&!l){let q=te?Q(n,"hubv2_links_count",te):n.hubv2_links_noactivity;P(F||`${Z}: ${q}`)}return F},N=async y=>{try{if(y.kind==="course"){let[U]=(await Co(t,{only:y.id})).items;return{found:{linked:!!U,outcome:U?.ruleoutcome??0},row:U}}let I=(await Gr(t,y.course)).linked.find(({cmid:U})=>U===y.id);return{found:{linked:!!I,outcome:I?.ruleoutcome??0}}}catch{return null}},C=(y,I,{outcome:U,row:$},G)=>{let{linked:V}=s;if(y.kind==="activity"){let{id:F,course:q}=y,X=V.open[q]?.linked.find(re=>re.id===F);I?X&&!X.gone?g(U===void 0?V:id(V,q,F,U)):g(rd(V,q,F,U??0)):g(ad(V,q,F,G));return}let{id:Z}=y,te=cn(V,Z);I?te?g(U===void 0?V:Js(V,Z,{outcome:U})):$&&h({linked:Zc(V,Zs($,o)),linkable:qr(s.linkable,Z,!0)}):h({linked:ed(V,Z,G),linkable:te?qr(s.linkable,Z,!1):s.linkable})},H=y=>{let I=y.kind==="course"?s.linked.links[y.id]:s.linked.open[y.course]?.linked.find(({id:U})=>U===y.id);return I!==void 0&&Jn(I,I.outcome)},S=async y=>{let I=y.kind==="activity"?y.course:y.id,U=s.linked.links[I],$=await Co(t,{only:I}).catch(()=>null);return $?y.kind==="course"?($.canlink||g({...s.linked,canlink:!1}),$.canlink?"":n.hubv2_links_hiddenfw):$.items.length>0||!U?"":(p.courses=++m,C({kind:"course",id:I},!1,{},!0),`${U.name}: ${n.hubv2_links_gone}`):""},_=(y,I,U)=>{let{name:$}=a[Ke(y)];switch(U.kind){case"stored":{let G=I.kind==="outcome"?`${$}: ${n.hubv2_links_saved}`:D(I.kind==="link"?n.hubv2_links_made:n.hubv2_links_unmade,$);return I.kind==="remove"||!H(y)?G:`${G.replace(/\.$/,"")}. ${n.hubv2_links_never}.`}case"gone":return`${$}: ${n.hubv2_links_gone}`;case"refused":return`${$}: ${D(n.hubv2_links_notsaved,U.words)}`;default:return`${$}: ${n.hubv2_links_unknown}`}},R=async(y,I,U)=>{let{end:$,...G}=await ey(t,y,I),V=$.kind==="lost"||U,Z=V&&!s.writes[Ke(y)].next?await N(y):null,te=V?cd(I,$,Z?.found??null):$;if(Z)return{end:te,islinked:Z.found.linked,known:{outcome:Z.found.outcome,row:Z.row}};let F=I.kind==="outcome"?{outcome:I.value}:G;return{end:te,islinked:te.kind!=="gone"&&I.kind!=="remove",known:te.kind==="stored"||te.kind==="gone"?F:null}},x=async(y,I,U)=>{let{said:$}=s;await w(I,!1),U.kind==="link"&&H(y)&&s.said===$&&!l&&P(_(y,U,{kind:"stored"}))},O=async y=>{let I=Ke(y);for(;;){let{out:U,doubt:$}=s.writes[I];if(!U)return;let{end:G,islinked:V,known:Z}=await R(y,U,$),te=U.kind==="link"&&G.kind==="refused"&&G.isfault?await S(y):"";c[I]=++m,(U.kind!=="outcome"||!V)&&(p[y.kind==="course"?"courses":`in:${y.course}`]=m),Z&&C(y,V,Z,G.kind==="gone");let F=dd(s.writes[I],G);if(h({writes:{...s.writes,[I]:F}}),F.out)continue;let q=te||_(y,U,G);l?G.kind!=="stored"&&e.onLate(q):P(q),y.kind==="activity"&&U.kind!=="outcome"&&G.kind==="stored"&&!l&&z("links",x(y,y.course,U)).catch(B)}},K=()=>Object.values(s.writes).some(({out:y})=>y!==null),A=(y,I,U)=>{let $=Ke(y),G=s.writes[$]??On;a[$]={target:y,name:I},h({writes:{...s.writes,[$]:ud(G,U)}}),!G.out&&(i||(i=!0,e.onFirst()),e.onWorking(1),z("links",O(y)).catch(B).finally(()=>{e.onWorking(-1),l&&!K()&&e.onSettled()}))};return{state:()=>s,subscribe:y=>(r.add(y),()=>r.delete(y)),start:(y="linked")=>{z("links",W("first",y==="linked")).catch(B),y==="add"&&z("links",v("first")).catch(B)},close:()=>{l=!0,d.linked++,d.add++,i&&!K()&&e.onSettled()},type:(y,I)=>y==="linked"?g({...s.linked,typed:I}):h({linkable:{...s.linkable,typed:I}}),find:y=>{let I=y==="linked"?s.linked:s.linkable,U=I.typed.trim();U!==I.query&&(y==="linked"?(g(Pa(s.linked,U)),z("links",W("first")).catch(B)):(h({linkable:{...s.linkable,query:U}}),z("links",v("first")).catch(B)))},more:y=>{y==="linked"&&!s.linked.reading?z("links",W("more")).catch(B):y==="add"&&!s.linkable.reading&&z("links",v("more")).catch(B)},again:y=>{if(s.linked.reading&&s.linked.reading!=="more")return;h({writes:f((G,{out:V,told:Z})=>!V&&Z?.kind!=="unknown")});let I=s.linked.failed==="first",U=Object.keys(s.writes).filter(G=>s.writes[G].told?.kind==="unknown").flatMap(G=>{let{target:V}=a[G];return V.kind==="activity"?[V.course]:[]}),$=[...new Set([...Object.keys(s.linked.open).map(Number),...U])];z("links",Promise.all([W(I?"first":"again",y==="linked",!0),...y==="add"&&s.linked.canlink!==!1?[v("first",!0)]:[],...$.map(G=>w(G,!1,!0))]).then(G=>{let V=G.find(Z=>Z);V&&y==="linked"&&!l&&!s.linked.failed&&P(V)})).catch(B)},retry:y=>{y==="linked"?z("links",W(s.linked.failed??"first",!0,!0)).catch(B):z("links",v(s.linkable.failed??"first",!0)).catch(B)},show:y=>{y==="linked"&&s.linked.stale&&!s.linked.reading&&z("links",W("again")).catch(B);let{total:I,reading:U,failed:$,stale:G}=s.linkable;y==="add"&&!U&&s.linked.canlink!==!1&&(I===null?!$:G)&&z("links",v(I===null?"first":"again")).catch(B)},toggle:y=>{g(nd(s.linked,y)),s.linked.open[y]&&z("links",w(y,!0)).catch(B)},reopen:y=>{g(sd(s.linked,y)),z("links",w(y,!0,!0)).catch(B)},lead:y=>{let{query:I}=s.linked;g(td(s.linked,y)),I!==""&&z("links",W("first")).catch(B),z("links",w(y,!0)).catch(B)},link:(y,I)=>A(y,I,{kind:"link"}),outcome:(y,I,U)=>A(y,I,{kind:"outcome",value:U}),remove:(y,I)=>A(y,I,{kind:"remove"}),resend:y=>{let I=Ke(y),U=s.writes[I]?.told;U?.kind==="unknown"&&A(y,a[I].name,U.command)},unsettled:()=>Object.entries(s.writes).filter(([,y])=>md(y)).map(([y])=>a[y].name)}},bd=(e,n,t)=>{let[o,s]=pd(null),r=nr(null),a=nr(null),[i,l]=pd(!1),d=nr(0),u=nr(0),m=As(o),c=()=>{let p=a.current;a.current=null,r.current=null,s(null),p?.()};return{layer:o,working:i,open:()=>r.current!==null,busy:()=>d.current>0,ask:({id:p,shortname:b},f,h="linked")=>{if(r.current)return;let g=ny({labels:e,competency:{id:p,name:b},visible:f,onFirst:()=>n.wrote(),onWorking:P=>{d.current+=P,l(d.current>0)},onLate:P=>{let k=`${D(e.hubv2_links_title,b)}. ${P}`;n.tell({text:k,said:k,failed:!0})},onGone:()=>{if(r.current?.session===g){let P=m();c(),P.then(()=>t.current.gone(p,b)).catch(B)}},onSettled:()=>{t.current.reread(p).catch(B)}});r.current={serial:++u.current,id:p,name:b,first:h,session:g},a.current=g.close,s(r.current)},close:c}};import{useEffect as ty,useRef as oy}from"react";var sy=300,zo=(e,n)=>{let t=oy(n);t.current=n,ty(()=>{let o=()=>{};return z("linkswindow",new Promise(s=>{let r=window.setTimeout(()=>{t.current(),s()},e===""?0:sy);o=()=>{window.clearTimeout(r),s()}})).catch(()=>null),()=>o()},[e])};import{Fragment as cy,jsx as ee,jsxs as Pe}from"react/jsx-runtime";var Ma=({labels:e,href:n,tabIndex:t,onFollow:o,children:s})=>Pe("a",{href:n,target:"_blank",rel:"noopener noreferrer",tabIndex:t,className:"local-dimensions-hubv2-linkout",onClick:o,children:[s,ee("i",{className:"fa fa-arrow-up-right-from-square local-dimensions-hubv2-newtab","aria-hidden":"true"}),Pe("span",{className:"visually-hidden",children:[" ",e["core:opensinnewwindow"]]})]}),to=({labels:e,name:n,url:t,tabIndex:o})=>t===""?ee("bdi",{children:n}):ee(Ma,{labels:e,href:t,tabIndex:o,children:ee("bdi",{children:n})}),_d=({labels:e,id:n,url:t,onFollow:o})=>Pe("p",{className:"local-dimensions-hubv2-linktrouble",children:[ee("i",{className:"fa fa-triangle-exclamation","aria-hidden":"true"}),ee("span",{id:n,children:e.hubv2_links_rulemissing}),t?ee(Ma,{labels:e,href:t,onFollow:o,children:e.hubv2_links_setrule}):null]}),ry=({labels:e,course:n,activity:t,writes:o=On,outcomes:s,actions:r})=>{let{id:a,name:i,type:l,canmanage:d,gone:u}=t,m={kind:"activity",id:a,course:n},c=no(o,t.outcome),p=o.out?.kind==="remove"||o.next?.kind==="remove",b=vd(),f=Jn(t,c);return Pe("li",{className:"local-dimensions-hubv2-linkactivity","data-activity":a,children:[Pe("div",{className:"local-dimensions-hubv2-linkmain",children:[ee("span",{className:"local-dimensions-hubv2-linkactivity-name",children:ee("bdi",{children:i})}),u?null:ee(eo,{outcomes:s,value:c,label:D(e.hubv2_links_onactivity_of,i),heading:e.hubv2_links_onactivity,fixed:!d,ending:p,warning:f?b:void 0,onChoose:h=>r.onOutcome(m,i,h)}),u||!d?null:ee("button",{type:"button",className:"local-dimensions-hubv2-iconbtn","aria-disabled":p?!0:void 0,"aria-label":D(e.hubv2_links_remove_of,i),title:e.hubv2_links_remove,onClick:()=>r.onRemove(m,i),children:ee("i",{className:"fa fa-xmark","aria-hidden":"true"})}),ee("span",{className:"local-dimensions-hubv2-linkmeta",children:l}),ee(Zt,{labels:e,writes:o})]}),ee(Zn,{labels:e,writes:u?{...o,told:{kind:"gone"}}:o,onAgain:()=>r.onResend(m)}),!u&&f?ee(_d,{labels:e,id:b,url:t.editurl,onFollow:r.onFollow}):null,!u&&t.shared>0?Pe("p",{className:"local-dimensions-hubv2-linkfact",children:[ee("span",{children:Q(e,"hubv2_links_shared",t.shared)}),t.competenciesurl?ee(Ma,{labels:e,href:t.competenciesurl,onFollow:r.onFollow,children:e.hubv2_links_opencompetencies}):null]}):null]})},ay=({labels:e,course:n,opened:{available:t,linked:o},writes:s,actions:{onLink:r,onResend:a,onSay:i}})=>{let[l,d]=Aa(""),[u,m]=Aa([]),c=u.filter(({id:k})=>o.some(E=>E.id===k&&!E.gone)).at(-1),p=hd(null);fd(()=>{p.current?.scrollIntoView?.({block:"nearest"})},[]);let{shown:b,more:f}=ld(t,l),h=D(e.hubv2_links_findactivity,n.name),g=D(e.hubv2_usage_nomatch,l.trim()),P=hd("");return zo(l,()=>{if(l.trim()!==P.current){P.current=l.trim();let k=b.length+f;i(k===0?g:Q(e,"hubv2_searchresults",k))}}),Pe("div",{ref:p,className:"local-dimensions-hubv2-linkoffers",children:[Pe("span",{className:"local-dimensions-hubv2-usefield",children:[ee("i",{className:"fa fa-magnifying-glass","aria-hidden":"true"}),ee("input",{type:"search",className:"form-control form-control-sm",autoComplete:"off",maxLength:100,value:l,"data-region":"offer-field","aria-label":h,placeholder:h,autoFocus:!0,onChange:k=>d(k.target.value)})]}),c?Pe("p",{className:"local-dimensions-hubv2-linkmade",children:[ee("i",{className:"fa fa-check","aria-hidden":"true"}),ee("span",{children:D(e.hubv2_links_made,c.name)})]}):null,b.length===0?ee("p",{className:"local-dimensions-hubv2-linkfact",children:g}):null,ee("ul",{className:"list-unstyled mb-0",children:b.map(({id:k,name:E,type:L})=>{let T={kind:"activity",id:k,course:n.id},M=s[Ke(T)];return Pe("li",{className:"local-dimensions-hubv2-linkoffer","data-offer":k,children:[Pe("span",{className:"local-dimensions-hubv2-linkoffer-name",children:[ee("bdi",{children:E})," ",ee("span",{className:"local-dimensions-hubv2-linkmeta",children:L})]}),ee(Oa,{labels:e,name:E,writes:M,onLink:()=>{m([...u,{id:k,name:E}]),r(T,E)}}),ee(Zn,{labels:e,writes:M,onAgain:()=>a(T)})]},k)})}),f>0?ee("p",{className:"local-dimensions-hubv2-linkfact",children:D(e.hubv2_links_moreactivities,String(f))}):null]})},Oa=({labels:e,name:n,writes:t,onLink:o})=>t?.told?.kind==="unknown"?null:Pe("button",{type:"button",className:"btn btn-sm btn-outline-secondary","data-control":"link","aria-disabled":t?.out?!0:void 0,"aria-label":D(e.hubv2_links_link_of,n),onKeyDown:s=>{s.repeat&&s.key==="Enter"&&s.preventDefault()},onClick:s=>{!t?.out&&s.detail<2&&o()},children:[t?.out?ee("span",{className:"spinner-border spinner-border-sm me-2","aria-hidden":"true"}):null,e.hubv2_links_link]}),iy=({labels:e,onAgain:n})=>Pe("p",{className:"local-dimensions-hubv2-linktrouble",children:[ee("i",{className:"fa fa-triangle-exclamation","aria-hidden":"true"}),ee("span",{children:e.hubv2_links_unread_activities}),ee("button",{type:"button",className:"btn btn-sm btn-outline-secondary","data-control":"reopen",onClick:n,children:e.hubv2_insights_retry})]}),ly=({labels:e,opened:{canmanage:n,available:t}})=>Pe("p",{className:"local-dimensions-hubv2-linkfact",children:[ee("span",{children:e.hubv2_links_noactivity}),n&&t.length===0?ee("span",{children:e.hubv2_links_nonehere}):null]}),uy=({labels:e,id:n,course:t,warning:o,opened:s,writes:r,outcomes:a,actions:i})=>{let[l,d]=Aa(!1),u=vd(),m=s.canmanage&&s.available.length>0,c=s.status==="ready"&&!m;return fd(()=>{c&&d(!1)},[c]),Pe("div",{id:n,className:"local-dimensions-hubv2-linkinside",children:[t.canmanage?null:ee("p",{className:"local-dimensions-hubv2-linkfact",children:e.hubv2_links_locked}),o!==void 0?ee(_d,{labels:e,id:o,url:t.completionurl,onFollow:i.onFollow}):null,t.completes?ee("p",{className:"local-dimensions-hubv2-linkfact",children:e.hubv2_links_ruleset}):null,s.status==="loading"?Pe("p",{className:"local-dimensions-hubv2-linkfact",children:[ee("span",{className:"spinner-border spinner-border-sm","aria-hidden":"true"}),e["core:loading"]]}):null,s.status==="failed"||s.old?ee(iy,{labels:e,onAgain:()=>i.onReopen(t.id)}):null,s.status==="ready"?Pe(cy,{children:[Pe("div",{className:"local-dimensions-hubv2-linkheads",children:[ee("span",{id:u,children:e.hubv2_links_activities}),s.linked.length>0?ee("span",{"aria-hidden":"true",children:e.hubv2_links_onactivity}):null]}),s.linked.length>0?ee("ul",{className:"list-unstyled mb-0","aria-labelledby":u,children:s.linked.map(p=>ee(ry,{labels:e,course:t.id,activity:p,writes:r[Ke({kind:"activity",id:p.id})],outcomes:a,actions:i},p.id))}):ee(ly,{labels:e,opened:s}),m?Pe("button",{type:"button",className:"btn btn-sm btn-outline-secondary local-dimensions-hubv2-linkadd","data-control":"addactivity","aria-expanded":l,onClick:()=>d(!l),children:[ee("i",{className:"fa fa-plus","aria-hidden":"true"}),e.hubv2_links_addactivity]}):null,s.canmanage&&!m&&s.linked.length>0?ee("p",{className:"local-dimensions-hubv2-linkfact",children:e.hubv2_links_noneleft}):null,m&&l?ee(ay,{labels:e,course:t,opened:s,writes:r,actions:i}):null]}):null]})},gd=uy;import{jsx as Qe,jsxs as oo}from"react/jsx-runtime";var so=({id:e,label:n,text:t,onType:o})=>oo("div",{className:"local-dimensions-hubv2-usebar",children:[Qe("label",{className:"visually-hidden",htmlFor:e,children:n}),oo("span",{className:"local-dimensions-hubv2-usefield",children:[Qe("i",{className:"fa fa-magnifying-glass","aria-hidden":"true"}),Qe("input",{id:e,type:"search",className:"form-control",autoComplete:"off",maxLength:100,placeholder:n,value:t,onChange:s=>o(s.target.value)})]})]}),Hn=({icon:e,words:n,children:t})=>oo("div",{className:"local-dimensions-hubv2-oempty",children:[Qe("span",{className:"local-dimensions-hubv2-oempty-icon",children:Qe("i",{className:`fa ${e}`,"aria-hidden":"true"})}),Qe("p",{className:"local-dimensions-hubv2-oempty-title",children:n}),t]}),tr=({labels:e})=>oo("div",{className:"local-dimensions-hubv2-linkheads local-dimensions-hubv2-linkheads--stays","aria-hidden":"true",children:[Qe("span",{children:e.central_usage_col_course}),Qe("span",{children:e.hubv2_links_oncourse})]}),or=({labels:e,reading:n,failed:t,next:o,onMore:s})=>t||o>0?oo("div",{className:"local-dimensions-hubv2-useend",children:[t?Qe("span",{children:e.hubv2_links_unread}):null,oo("button",{type:"button",className:"btn btn-sm btn-outline-secondary","data-control":"more","aria-disabled":n?!0:void 0,onClick:s,children:[n==="more"?Qe("span",{className:"spinner-border spinner-border-sm me-2","aria-hidden":"true"}):null,t?e.hubv2_insights_retry:D(e.hubv2_loadmore,String(o))]})]}):null,ro=({labels:e,query:n,words:t,onClear:o,children:s})=>n===""?Qe(Hn,{icon:"fa-link-slash",words:t,children:s}):Qe(Hn,{icon:"fa-magnifying-glass",words:D(e.hubv2_usage_nomatch,n),children:Qe("button",{type:"button",className:"btn btn-sm btn-outline-secondary",onClick:o,children:e.hubv2_usage_clear})});import{Fragment as yd,jsx as ye,jsxs as In}from"react/jsx-runtime";var Ha={courses:["central_usage_col_course","central_usage_col_shortname"],activities:["central_usage_col_activity","central_usage_col_course"],templates:["hubv2_usage_col_template","central_usage_col_status"]},kd=({labels:e,row:n})=>n.url===""?ye("bdi",{children:n.name}):In("a",{href:n.url,target:"_blank",rel:"noopener noreferrer",children:[ye("bdi",{children:n.name}),ye("i",{className:"fa fa-arrow-up-right-from-square local-dimensions-hubv2-newtab","aria-hidden":"true"}),In("span",{className:"visually-hidden",children:[" ",e["core:opensinnewwindow"]]})]}),wd=({labels:e,kind:n,row:t,whole:o})=>n==="templates"?ye("span",{className:t.visible?"local-dimensions-hubv2-status local-dimensions-hubv2-status--success":"local-dimensions-hubv2-status",children:e[t.visible?"tool_lp:visible":"tool_lp:hidden"]}):In(yd,{children:[o&&n==="activities"?In(yd,{children:[ye("bdi",{children:t.course})," "]}):null,ye("bdi",{className:"local-dimensions-hubv2-useshort",children:t.code})]}),sr=({labels:e,kind:n,rows:t,label:o,sort:s})=>{let[r,a]=Ha[n];return In("table",{role:"table","aria-label":o,"aria-busy":s?.busy?!0:void 0,className:"table-reboot local-dimensions-hubv2-usetable",children:[ye("thead",{role:"rowgroup",children:In("tr",{role:"row",children:[ye("th",{role:"columnheader",scope:"col","aria-sort":s?.order,children:s?s.head:e[r]}),ye("th",{role:"columnheader",scope:"col",children:e[a]})]})}),ye("tbody",{role:"rowgroup",children:t.map(i=>In("tr",{role:"row","data-id":i.id,children:[ye("td",{role:"cell",children:ye(kd,{labels:e,row:i})}),ye("td",{role:"cell",children:ye(wd,{labels:e,kind:n,row:i,whole:!0})})]},i.id))})]})},xd=({labels:e,kind:n,rows:t})=>ye("ul",{className:"local-dimensions-hubv2-uselines list-unstyled mb-0",children:t.map(o=>In("li",{"data-id":o.id,children:[ye("span",{className:"local-dimensions-hubv2-usename",children:ye(kd,{labels:e,row:o})}),ye("span",{className:"local-dimensions-hubv2-usedetail",children:ye(wd,{labels:e,kind:n,row:o,whole:!1})})]},o.id))}),et=({labels:e,lines:n})=>In("div",{"aria-busy":"true",children:[ye("div",{className:"local-dimensions-sk local-dimensions-hubv2-usesk","aria-hidden":"true",children:Array.from({length:n},(t,o)=>ye("span",{className:"local-dimensions-sk-block local-dimensions-hubv2-sk-line"},o))}),ye("span",{className:"visually-hidden",children:e.hubv2_usage_loading})]});import{Fragment as Nd,jsx as Le,jsxs as nt}from"react/jsx-runtime";var Ld=dy(({labels:e,course:{id:n,name:t,code:o,url:s},link:r,writes:a=On,outcomes:i,actions:l,onSee:d})=>{let u={kind:"course",id:n},m=no(a,r?.outcome??0),c=my(),p=r!==null&&Jn(r,m),b=a.out?.kind==="remove"||a.next?.kind==="remove";return nt("li",{className:"local-dimensions-hubv2-linkrow","data-choice":n,children:[nt("div",{className:"local-dimensions-hubv2-linkmain",children:[Le("span",{className:"local-dimensions-hubv2-linkname",children:Le(to,{labels:e,name:t,url:s})}),r?Le(eo,{outcomes:i,value:m,label:D(e.hubv2_links_oncourse_of,t),heading:e.hubv2_links_oncourse,fixed:!r.canmanage,ending:b,warning:p?c:void 0,onChoose:f=>l.onOutcome(u,t,f)}):Le("span",{className:"local-dimensions-hubv2-linkoutcome local-dimensions-hubv2-linkoutcome--button",children:Le(Oa,{labels:e,name:t,writes:a,onLink:()=>l.onLink(u,t)})}),nt("span",{className:"local-dimensions-hubv2-linkmeta",children:[Le("bdi",{children:o}),r?nt(Nd,{children:[nt("span",{className:"local-dimensions-hubv2-linksaved",children:[Le("i",{className:"fa fa-check","aria-hidden":"true"}),e.hubv2_links_islinked]}),p?nt("span",{id:c,className:"local-dimensions-hubv2-linknever",children:[Le("i",{className:"fa fa-triangle-exclamation","aria-hidden":"true"}),e.hubv2_links_never]}):null,Le("button",{type:"button",className:"local-dimensions-hubv2-linksee","aria-label":D(e.hubv2_links_see_of,t),onClick:()=>d(n),children:e.hubv2_links_see})]}):null]}),r?Le(Zt,{labels:e,writes:a}):null]}),Le(Zn,{labels:e,writes:a,onAgain:()=>l.onResend(u)})]})});Ld.displayName="LinkableRow";var py=e=>{let{labels:n,id:t,list:o,linked:s,writes:r,outcomes:a,actions:i,next:l,boxRef:d,onType:u,onMore:m,onSee:c}=e,p={id:`${t}-list-add`,className:"local-dimensions-hubv2-uselist",role:"tabpanel",tabIndex:0,"aria-labelledby":`${t}-add`};if(s.canlink===!1)return Le("div",{ref:d,...p,children:Le(Hn,{icon:"fa-eye-slash",words:n.hubv2_links_hiddenfw})});let b=`${t}-search-add`,f=o.reading==="first"||o.total===null&&!o.failed;return nt(Nd,{children:[Le(so,{id:b,label:n.hubv2_links_findnew,text:o.typed,onType:u}),nt("div",{ref:d,...p,"aria-busy":o.reading?!0:void 0,children:[o.rows.length>0?Le(tr,{labels:n}):null,o.rows.length>0?Le("ul",{className:"list-unstyled mb-0","aria-label":n.hubv2_links_add,children:o.rows.map(h=>Le(Ld,{labels:n,course:h,outcomes:a,actions:i,link:cn(s,h.id)?s.links[h.id]:null,onSee:c,writes:r[Ke({kind:"course",id:h.id})]},h.id))}):null,f?Le(et,{labels:n,lines:6}):null,!f&&!o.failed&&o.rows.length===0&&l===0?Le(ro,{labels:n,query:o.query,words:n.hubv2_links_nochoice,onClear:()=>{u(""),document.getElementById(b)?.focus()}}):null,f?null:Le(or,{labels:n,reading:o.reading,failed:o.failed,next:l,onMore:m})]})]})},Ed=py;import{memo as by,useEffect as hy,useId as fy,useRef as Rd}from"react";import{jsx as Se,jsxs as yt}from"react/jsx-runtime";var vy=({labels:e,id:n,link:t,seesall:o,warning:s})=>yt("span",{id:n,className:"local-dimensions-hubv2-linkmeta",children:[Se("bdi",{children:t.code}),t.count===null?null:Se("span",{children:t.count>0?Q(e,"hubv2_links_count",t.count):e[o?"hubv2_links_whole":"hubv2_links_noneseen"]}),t.hidden?Se("span",{className:"local-dimensions-hubv2-status",children:e.hubv2_links_hidden}):null,s!==null?yt("span",{id:s,className:"local-dimensions-hubv2-linknever",children:[Se("i",{className:"fa fa-triangle-exclamation","aria-hidden":"true"}),e.hubv2_links_never]}):null]}),Pd=by(e=>{let{labels:n,link:t,opened:o,own:s=On,writes:r,courseoutcomes:a,moduleoutcomes:i,seesall:l,actions:d}=e,u=fy(),{id:m,name:c,canmanage:p}=t,b={kind:"course",id:m},f=no(s,t.outcome),h=Rd(null),g=o!==void 0&&o.status!=="loading",P=Rd(g);if(hy(()=>{g&&!P.current&&h.current?.contains(document.activeElement)&&h.current.scrollIntoView?.({block:"nearest"}),P.current=g},[g]),t.gone)return yt("li",{className:"local-dimensions-hubv2-linkrow","data-course":m,children:[yt("div",{className:"local-dimensions-hubv2-linkmain",children:[Se("span",{className:"local-dimensions-hubv2-linkname local-dimensions-hubv2-linkname--gone",children:Se("bdi",{children:c})}),Se("span",{className:"local-dimensions-hubv2-linkmeta",children:Se("bdi",{children:t.code})})]}),Se(Zn,{labels:n,writes:{...On,told:{kind:"gone"}},onAgain:()=>{}})]});let k=s.out?.kind==="remove"||s.next?.kind==="remove",E=Jn(t,f)?`${u}-never`:void 0;return yt("li",{ref:h,className:"local-dimensions-hubv2-linkrow","data-course":m,children:[yt("div",{className:"local-dimensions-hubv2-linkmain",children:[yt("span",{className:"local-dimensions-hubv2-linkname",children:[Se("button",{type:"button",className:"local-dimensions-hubv2-linktoggle","data-control":"course","aria-expanded":o!==void 0,"aria-controls":o?`${u}-inside`:void 0,"aria-label":D(n.hubv2_links_activities_of,c),title:n.hubv2_links_activities,"aria-describedby":`${u}-facts`,onClick:()=>d.onToggle(m),children:Se("i",{className:`fa ${o?"fa-chevron-down":"fa-chevron-right"} local-dimensions-hubv2-chevron`,"aria-hidden":"true"})}),Se(to,{labels:n,name:c,url:t.url})]}),Se(eo,{outcomes:a,value:f,label:D(n.hubv2_links_oncourse_of,c),heading:n.hubv2_links_oncourse,fixed:!p,ending:k,warning:E,onChoose:L=>d.onOutcome(b,c,L)}),p?Se("button",{type:"button",className:"local-dimensions-hubv2-iconbtn","aria-disabled":k?!0:void 0,"aria-label":D(n.hubv2_links_remove_of,c),title:n.hubv2_links_remove,onClick:()=>d.onRemove(b,c),children:Se("i",{className:"fa fa-xmark","aria-hidden":"true"})}):null,Se(vy,{labels:n,id:`${u}-facts`,link:t,seesall:l,warning:o?null:E??null}),Se(Zt,{labels:n,writes:s})]}),Se(Zn,{labels:n,writes:s,onAgain:()=>d.onResend(b)}),o?Se(gd,{labels:n,id:`${u}-inside`,course:t,warning:E,opened:o,writes:r??{},outcomes:i,actions:d}):null]})});Pd.displayName="CourseRow";var Sd=Pd;import{Fragment as gy,jsx as Nn,jsxs as Ia}from"react/jsx-runtime";var _y=e=>{let{labels:n,id:t,linked:o,writes:s,outcomes:r,moduleoutcomes:a,seesall:i,actions:l,next:d,boxRef:u,endRef:m,onType:c,onMore:p,onAdd:b}=e,f=o.reading==="first"||o.whole===null&&o.query===""&&!o.failed,h=!f&&!o.failed&&_n(o).length===0&&Jt(o).left===0,g=`${t}-search-linked`,P=[{ids:er(o),label:n.hubv2_links_now},{ids:o.rows,label:n.hubv2_links_linked}].filter(({ids:E})=>E.length>0),k=er(o).length>0;return Ia(gy,{children:[Nn(so,{id:g,label:n.hubv2_links_find,text:o.typed,onType:c}),Ia("div",{ref:u,id:`${t}-list-linked`,className:"local-dimensions-hubv2-uselist",role:"tabpanel",tabIndex:0,"aria-labelledby":`${t}-linked`,"aria-busy":o.reading?!0:void 0,children:[P.length>0?Nn(tr,{labels:n}):null,P.map(({ids:E,label:L})=>Ia("div",{children:[k?Nn("p",{className:"local-dimensions-hubv2-linkgroup","aria-hidden":"true",children:L}):null,Nn("ul",{className:"list-unstyled mb-0","aria-label":L,children:E.map(T=>Nn(Sd,{labels:n,link:o.links[T],opened:o.open[T],own:s[Ke({kind:"course",id:T})],writes:o.open[T]?s:null,courseoutcomes:r,moduleoutcomes:a,seesall:i,actions:l},T))})]},L)),f?Nn(et,{labels:n,lines:6}):null,h?Nn(ro,{labels:n,query:o.query,words:n.central_links_nocourses,onClear:()=>{c(""),document.getElementById(g)?.focus()},children:o.canlink===!1?null:Nn("button",{type:"button",className:"btn btn-sm btn-outline-secondary",onClick:b,children:n.hubv2_links_add})}):null,f?null:Nn("div",{ref:m,children:Nn(or,{labels:n,reading:o.reading,failed:o.failed,next:d,onMore:p})})]})]})},Td=_y;import{jsx as ky,jsxs as Cd}from"react/jsx-runtime";var rr='[role="tab"][aria-selected="true"]',yy=({id:e,label:n,tabs:t,chosen:o,rtl:s,panelOf:r,onChoose:a})=>ky("div",{className:"local-dimensions-hubv2-usetabs",role:"tablist","aria-label":n,onKeyDown:l=>{let d=t.findIndex(({key:b})=>b===o),u=t.length,c={Home:0,End:u-1,[s?"ArrowLeft":"ArrowRight"]:(d+1)%u,[s?"ArrowRight":"ArrowLeft"]:(d+u-1)%u}[l.key];if(c===void 0)return;l.preventDefault(),a(t[c].key);let p=l.currentTarget.querySelectorAll('[role="tab"]')[c];p.focus(),p.scrollIntoView?.({block:"nearest",inline:"nearest"})},children:t.map(({key:l,label:d,count:u})=>Cd("button",{type:"button",role:"tab",id:`${e}-${l}`,"aria-selected":l===o,"aria-controls":r(l),tabIndex:l===o?0:-1,className:"local-dimensions-hubv2-usetab",onClick:()=>a(l),children:[d,u===void 0?null:Cd("span",{className:"local-dimensions-hubv2-usetab-count",children:[" ",u]})]},l))}),ar=yy;var ir=(e,n)=>[...e.querySelectorAll(`[data-${n}]`)].map(t=>Number(t.dataset[n])),Ad=e=>{let n={courses:[],activities:{},offers:{}};return e&&(n.courses=ir(e,"course"),e.querySelectorAll("[data-course]").forEach(t=>{let o=Number(t.dataset.course);n.activities[o]=ir(t,"activity"),n.offers[o]=ir(t,"offer")})),n},Md=e=>{let n=t=>{let o=e.closest(`[data-${t}]`)?.dataset[t];return o===void 0?null:Number(o)};return{course:n("course"),activity:n("activity"),offer:n("offer"),choice:n("choice"),control:e.dataset.control??null,tab:e.getAttribute("role")==="tab"}},tt=(e,n,t)=>e?.querySelector(`[data-course="${n}"] ${t}`)??null,wy=({linked:e},n,...t)=>t.reduce((o,s)=>o??tt(e,n,s),null),xy=({course:e,activity:n,offer:t},o)=>{let{linked:s,before:r}=o,a=e,[i,l]=t===null?["activity",n]:["offer",t],d=i==="offer"?"button":"select",u=tt(s,a,""),m=ir(u??document.createElement("div"),i).filter(p=>tt(s,a,`[data-${i}="${p}"] ${d}`)),c=m.includes(l)?l:Ca((i==="offer"?r.offers:r.activities)[a]??[],l,m);return wy(o,a,`[data-${i}="${c}"] ${d}`,...i==="offer"?['[data-region="offer-field"]']:[],'[data-control="addactivity"]','[data-control="course"]')},Od=(e,n)=>{let{course:t,choice:o,control:s}=e,{list:r,linked:a,before:i,courses:l}=n;if(e.tab)return r?.closest('[role="dialog"]')?.querySelector(rr)??null;if(o!==null)return r?.querySelector(`[data-choice="${o}"] :is(select, button)`)??null;if(t===null)return s===null?null:r?.querySelector(`[data-control="${s}"]`)??null;if((e.activity!==null||e.offer!==null)&&l.includes(t))return xy(e,n);if(s==="resend"&&l.includes(t))return tt(a,t,"select");let d=l.includes(t)?t:Ca(i.courses,t,l);return tt(a,d,'[data-control="course"]')};var kt=e=>e?.closest(`.${Po} > [role="dialog"]`)??e;import{Fragment as Dd,jsx as Ce,jsxs as wt}from"react/jsx-runtime";var Id='[data-control="more"]',Py=({canlink:e},{rows:n})=>e===!1?0:n.length,Sy=({words:e})=>e?wt("div",{className:"local-dimensions-hubv2-dialog-note local-dimensions-hubv2-linknote",children:[Ce("i",{className:"fa fa-circle-info","aria-hidden":"true"}),Ce("p",{className:"mb-0",children:e})]}):null,Ty=e=>{let{labels:n,rtl:t,name:o,session:s,access:r,courseoutcomes:a,moduleoutcomes:i,note:l,onClose:d,onLostFocus:u}=e,{first:m="linked"}=e,c=Ly(),{linked:p,linkable:b,writes:f,said:h}=Ry(s.subscribe,s.state),[g,P]=Ny(m),k=dn(null),E=dn(null),L=dn(null),T={linked:E,add:L},M=dn(null),W=dn({linked:0,add:0}),v=dn(null),w=dn({courses:[],activities:{},offers:{}}),N=dn(null),C=dn(!1),H=Gt(n,()=>k.current?.focus()),{words:S,announce:_}=Bt(),R=r.courses==="none",x=r.activities==="all";ao(()=>{R||s.start(m)},[]);let O=(g==="linked"?p:b).stale;ao(()=>{O&&s.show(g)},[O,g,s]),ao(()=>{h.words!==""&&_(h.words)},[h,_]),zo(p.typed,()=>s.find("linked")),zo(b.typed,()=>s.find("add")),ao(()=>{let j=()=>{C.current&&document.visibilityState==="visible"&&(C.current=!1,s.again("linked"))};return window.addEventListener("focus",j),document.addEventListener("visibilitychange",j),()=>{window.removeEventListener("focus",j),document.removeEventListener("visibilitychange",j)}},[s]);let K=_n(p),A=Jt(p),y=fs(b,j=>cn(p,j)),I=Math.min(Xt,A.left),U=Math.min(So,y.left),$=g==="linked"&&I>0&&!p.reading&&!p.failed;ao(()=>{let j=M.current;if(!j||!$||typeof IntersectionObserver>"u")return;let ie=new IntersectionObserver(Ne=>{Ne.some(Te=>Te.isIntersecting)&&s.more("linked")},{root:null});return ie.observe(j),()=>ie.disconnect()},[$,K.length,s]);let G=()=>document.getElementById(`${c}-search-${g}`),V=()=>{let j=N.current;if(j?.kind!=="row")return null;let ie=T[j.tab].current;return(j.tab==="linked"?p:b).reading?ie:(N.current=null,ie?.querySelectorAll("[data-course], [data-choice]")[j.at]?.querySelector("button, select")??ie?.querySelector(Id)??ie)},Z=jn(j=>{if(j.isConnected)return T[g].current;let ie=V();return ie||((v.current&&Od(v.current,{list:T[g].current,linked:T.linked.current,before:w.current,courses:K.filter(Ne=>cn(p,Ne))}))??(R?k.current:G())??T[g].current)});lr(()=>{let j=kt(T[g].current);j&&(j.scrollTop=W.current[g])},[g]),lr(()=>{let j=N.current;if(j?.kind==="outcome"){let ie=tt(T.linked.current,j.course,"select")??tt(T.linked.current,j.course,'[data-control="course"]');ie&&g==="linked"&&(N.current=null,ie.focus({preventScroll:!0}),ie.closest("[data-course]")?.scrollIntoView?.({block:"nearest"}))}else if(j?.kind==="field"&&g===j.tab)N.current=null,G()?.focus();else if(j?.kind==="row"){let ie=T[j.tab].current,Ne=document.activeElement,Te=V();Te&&(Ne===ie||Ne===ie?.querySelector(Id))&&Te.focus()}w.current=Ad(T.linked.current)});let te=j=>{W.current[g]=kt(T[g].current)?.scrollTop??0,P(j),s.show(j)},[F,q]=[p.reading==="first",b.reading==="first"];lr(()=>{let j=kt(T.linked.current);F&&j&&(j.scrollTop=0)},[F]),lr(()=>{let j=kt(T.add.current);q&&j&&(j.scrollTop=0)},[q]);let X=j=>{let ie=j==="linked"?p:b;ie.reading||(N.current={kind:"row",tab:j,at:j==="linked"?K.length:b.rows.length},ie.failed?s.retry(j):s.more(j))},re=Hd((j,ie)=>{let Ne=j.kind,{out:Te,next:Pn}=s.state().writes[Ke(j)]??{};Te?.kind==="remove"||Pn?.kind==="remove"||H.ask({title:D(n[`hubv2_links_remove${Ne}_title`],ie),body:[n[`hubv2_links_remove${Ne}`],...Ne==="course"&&!x?[n.hubv2_links_removeunseen]:[]].join(" "),yes:n.hubv2_links_remove,danger:!0}).then(Ze=>Ze?s.remove(j,ie):void 0).catch(B)},[n,H.ask,x,s]),Y=dn(!1);ao(()=>{Y.current&&s.unsettled().length===0&&(Y.current=!1,H.drop())},[f]);let ae=dn(re);ae.current=re;let Ie=Ey(()=>({onToggle:s.toggle,onReopen:s.reopen,onLink:s.link,onOutcome:s.outcome,onRemove:(j,ie)=>ae.current(j,ie),onResend:s.resend,onFollow:()=>{C.current=!0},onSay:_}),[s,_]),Fe=dn(te);Fe.current=te;let Tt=Hd(j=>{N.current={kind:"outcome",course:j},s.lead(j),Fe.current("linked"),W.current.linked=0},[s]),Ct=()=>{let j=s.unsettled();if(j.length===0){d();return}let{shown:ie,more:Ne}=jc(j);Y.current=!0,H.ask({title:n.hubv2_links_leave_title,body:D(n.hubv2_links_leave,[...ie,...Ne>0?[D(n.hubv2_bulk_more,String(Ne))]:[]].join("; ")),yes:n.hubv2_form_leave_button}).then(Te=>{let Pn=Y.current;return Y.current=!1,Te&&Pn?d():void 0}).catch(B)},At=()=>{let j=document.activeElement,Ne=g==="linked"?[...T.linked.current?.querySelectorAll('[data-control="addactivity"][aria-expanded="true"]')??[]]:[],Te=Ne.find(ut=>ut.closest("[data-course]")?.contains(j)),Pn=G();if(!Te&&(g==="linked"?p:b).typed!==""&&(Ne.length===0||j===Pn))return s.type(g,""),!0;let Ze=Te??Ne.at(-1);return Ze?.click(),Te?.focus(),Ze!==void 0},Ar=()=>{N.current={kind:"field",tab:"add"},te("add")},_o={labels:n,id:c,outcomes:a,actions:Ie},Ee=g==="linked"?{shown:A.shown,total:A.total}:y,We=!!(p.reading||g==="add"&&b.reading),rs=!((g==="linked"?p:b).reading==="first")&&(g==="linked"?K.length:Py(p,b))>0?`${le(n.hubv2_usage_shown,{shown:String(Ee.shown),total:String(Ee.total)})}. `:"",Mr=wt(nn,{labelledby:`${c}-title`,initialFocus:k,returnTo:"opener",onClose:Ct,onEscape:At,onLostFocus:u,className:"local-dimensions-hubv2-dialog local-dimensions-hubv2-usagewin local-dimensions-hubv2-linkswin",held:{...Z,onFocus:j=>{v.current=Md(j.target),Z.onFocus(j)}},children:[wt("div",{className:"local-dimensions-hubv2-dialog-head",children:[Ce("h2",{id:`${c}-title`,ref:k,tabIndex:-1,className:"local-dimensions-hubv2-dialog-title","data-region":"title",children:D(n.hubv2_links_title,o)}),R?null:Ce("button",{type:"button",className:"local-dimensions-hubv2-iconbtn","aria-label":n["core:refresh"],title:n["core:refresh"],"aria-disabled":We?!0:void 0,onClick:We?void 0:()=>s.again(g),children:Ce("i",{className:`fa fa-rotate-right${p.reading==="again"?" fa-spin":""}`,"aria-hidden":"true"})}),Ce("button",{type:"button",className:"local-dimensions-hubv2-iconbtn","aria-label":n["core:closebuttontitle"],onClick:Ct,children:Ce("i",{className:"fa fa-xmark","aria-hidden":"true"})})]}),R?Ce("div",{className:"local-dimensions-hubv2-uselist",children:Ce(Hn,{icon:"fa-lock",words:n.hubv2_usage_noaccess_courses})}):wt(Dd,{children:[Ce(ar,{id:c,label:D(n.hubv2_links_title,o),chosen:g,rtl:t,onChoose:te,panelOf:j=>`${c}-list-${j}`,tabs:[{key:"linked",label:n.hubv2_links_linked,count:p.whole??void 0},{key:"add",label:n.hubv2_links_add}]}),Ce("div",{className:"local-dimensions-hubv2-linkpanel",hidden:g!=="linked",children:Ce(Td,{..._o,linked:p,writes:f,moduleoutcomes:i,seesall:x,next:I,boxRef:T.linked,endRef:M,onMore:()=>X("linked"),onAdd:Ar,onType:j=>s.type("linked",j)})}),Ce("div",{className:"local-dimensions-hubv2-linkpanel",hidden:g!=="add",children:Ce(Ed,{..._o,list:b,linked:p,writes:f,next:U,boxRef:T.add,onMore:()=>X("add"),onSee:Tt,onType:j=>s.type("add",j)})}),Ce(Sy,{words:l})]}),wt("div",{className:"local-dimensions-hubv2-usefoot",children:[R?null:wt("p",{className:"mb-0",children:[rs,n.hubv2_links_atonce,r.courses==="some"?` ${n.hubv2_usage_scoped}`:""]}),Ce("span",{className:"visually-hidden",role:"status",children:S}),Ce("button",{type:"button",className:"btn btn-outline-secondary",onClick:Ct,children:n["core:closebuttontitle"]})]})]});return wt(Dd,{children:[Mr,H.layer]})},Kd=Ty;import{useId as Uy,useRef as By}from"react";var Cy='[role="treeitem"], .react-flow__node, [data-region="hub-bar"]',Wd=(e,n)=>uu(e,"map")==="shortcuts"&&!vt(n)&&n.closest(Cy)!==null,Da=["walk","item","pick","find","panes","link"],Ay=[{id:"step",group:"walk",words:"hubv2_keys_step",heard:"keyAction",chords:[{key:"ArrowUp"},{key:"ArrowDown"}]},{id:"open",group:"walk",words:"hubv2_keys_open",heard:"keyAction",turns:!0,chords:[{key:"ArrowRight"}]},{id:"close",group:"walk",words:"hubv2_keys_close",heard:"keyAction",turns:!0,chords:[{key:"ArrowLeft"}]},{id:"ends",group:"walk",words:"hubv2_keys_ends",heard:"keyAction",chords:[{key:"Home"},{key:"End"}]},{id:"blocks",group:"walk",words:"hubv2_keys_blocks",heard:"keyAction",chords:[{key:"PageDown"},{key:"PageUp"}]},{id:"letters",group:"walk",words:"hubv2_keys_typeahead",heard:"isTypeAheadKey",chords:[{gesture:"letters"}]},{id:"show",group:"walk",words:"hubv2_keys_show",heard:"keyAction",who:"manager",chords:[{key:"Enter"}]},{id:"showspace",group:"walk",words:"hubv2_keys_show",heard:"keyAction",who:"reader",chords:[{key:"Enter"},{key:" "}]},{id:"mark",group:"walk",words:"hubv2_keys_mark",heard:"keyAction",chords:[{key:"Enter"},{key:" "}]},{id:"menu",group:"item",words:"hubv2_keys_menu",heard:"shortcutAction",who:"manager",chords:[{key:"F10",shift:!0},{key:"ContextMenu"},{gesture:"rightclick"}]},{id:"move",group:"item",words:"hubv2_keys_move",of:"hubv2_cmd_moveto",heard:"pointer",who:"manager",chords:[{gesture:"drag"}]},{id:"pick",group:"pick",words:"hubv2_keys_pick",heard:"pickGesture",who:"manager",chords:[{key:" "},{gesture:"click",mod:!0}]},{id:"pickon",group:"pick",words:"hubv2_keys_pickon",heard:"pickGesture",who:"manager",chords:[{key:"ArrowUp",shift:!0},{key:"ArrowDown",shift:!0}]},{id:"pickto",group:"pick",words:"hubv2_keys_pickto",heard:"pointer",who:"manager",chords:[{gesture:"click",shift:!0}]},{id:"picklevel",group:"pick",words:"hubv2_keys_picklevel",heard:"pickGesture",who:"manager",chords:[{key:"A",mod:!0}]},{id:"pickarea",group:"pick",words:"hubv2_keys_pickarea",heard:"pointer",who:"manager",chords:[{gesture:"drag",shift:!0}]},{id:"palette",group:"find",words:"hubv2_commands",heard:"shortcutAction",chords:[du]},{id:"zoom",group:"panes",words:"hubv2_keys_zoom",heard:"pointer",chords:[{gesture:"wheel",mod:!0}]},{id:"resize",group:"panes",words:"hubv2_keys_resize",heard:"keyWidth",chords:[{key:"ArrowLeft"},{key:"ArrowRight"}]},{id:"widest",group:"panes",words:"hubv2_keys_widest",heard:"keyWidth",chords:[{key:"Home"},{key:"End"}]},{id:"firstwidth",group:"panes",words:"hubv2_keys_firstwidth",heard:"Splitter",chords:[{gesture:"doubleclick"}]},{id:"hide",group:"panes",words:"hubv2_keys_hide",heard:"Splitter",chords:[{key:"Enter"}]},{id:"escape",group:"panes",words:"hubv2_keys_escape",heard:"escapeUse",chords:[{key:"Escape"}]},{id:"choose",group:"link",words:"hubv2_keys_choose",heard:"keyAction",who:"manager",chords:[{key:"Enter"},{key:" "}]},{id:"connect",group:"link",words:"hubv2_keys_connect",heard:"pointer",who:"manager",chords:[{gesture:"drag"}]}],My={edit:[{gesture:"doubleclick"}],quicksibling:[{key:"Insert"}]},Oy=["Insert","ContextMenu"],Hy={ArrowLeft:"ArrowRight",ArrowRight:"ArrowLeft"},Iy=e=>"key"in e?{...e,key:Hy[e.key]??e.key}:e,Dy=e=>({node:{id:2,parentid:1,canmanage:e,haschildren:!0},frameworkcanmanage:e,linking:null,first:!1,last:!1,layout:"both",empty:!1,expanding:!1,undoable:e,findings:null}),Fd=e=>({id:e.id,group:e.scope==="node"||e.id==="undomove"?"item":"find",...e.outlineonly?{words:"hubv2_keys_intree",of:e.label}:{words:e.label},chords:[e.shortcut,...My[e.id]??[]],heard:"shortcutAction"}),Ky=(e,{mac:n,pointer:t})=>"gesture"in e?t||e.gesture==="letters":!n||!Oy.includes(e.key),Ud=e=>{let n=Dy(e.canmanage),t=ea.filter(r=>r.shortcut&&lu(r.id,n)!=="hidden"),o=Ay.filter(({who:r})=>r===void 0||r==="manager"===e.canmanage).map(r=>({id:r.id,group:r.group,words:r.words,of:r.of,heard:r.heard,chords:r.turns&&e.rtl?r.chords.map(Iy):r.chords})),s=[...t.filter(r=>r.scope==="node").map(Fd),...o,...t.filter(r=>r.scope!=="node").map(Fd)].map(r=>({...r,chords:r.chords.filter(a=>Ky(a,e))}));return Da.flatMap(r=>s.filter(a=>a.group===r&&a.chords.length>0))},Fy={letters:"hubv2_keys_letters",click:"hubv2_keys_click",doubleclick:"hubv2_keys_doubleclick",rightclick:"hubv2_keys_rightclick",drag:"hubv2_keys_drag",wheel:"hubv2_keys_wheel"},Wy=(e,n)=>"gesture"in e?{key:n[Fy[e.gesture]],mod:e.mod,shift:e.shift}:e.key===" "?{...e,key:n.hubv2_keys_space}:e,Bd=(e,n,t)=>{let o=Wy(e,t);return{caps:Io(o,n),said:Ft(o,n)}};import{jsx as Oe,jsxs as io}from"react/jsx-runtime";var $y=({labels:e,row:n,mac:t})=>io("tr",{role:"row",children:[Oe("th",{scope:"row",role:"rowheader",children:n.of?D(e[n.words],e[n.of]):e[n.words]}),Oe("td",{role:"cell",children:Oe("span",{className:"local-dimensions-hubv2-keyways",children:n.chords.map((o,s)=>{let{caps:r,said:a}=Bd(o,t,e);return io("span",{className:"local-dimensions-hubv2-keyway",children:[s>0?Oe("span",{children:e.hubv2_keys_or}):null,Oe(Hs,{caps:r}),Oe("span",{className:"visually-hidden",children:a})]},a)})})})]}),qy=e=>{let n=Ud(e);return Da.filter(t=>n.some(o=>o.group===t)).map(t=>({id:t,words:`hubv2_keys_group_${t}`,rows:n.filter(o=>o.group===t)}))},Gy=e=>{let{labels:n,viewer:t,groups:o=qy(t),where:s="hubv2_keys_where",onClose:r,onLostFocus:a}=e,i=By(null),l=Uy();return io(nn,{labelledby:`${l}-title`,className:"local-dimensions-hubv2-dialog local-dimensions-hubv2-keyswin",initialFocus:i,returnTo:"opener",onClose:r,onLostFocus:a,children:[io("div",{className:"local-dimensions-hubv2-dialog-head",children:[Oe("h2",{id:`${l}-title`,ref:i,tabIndex:-1,className:"local-dimensions-hubv2-dialog-title","data-region":"title",children:n.hubv2_keys}),Oe("button",{type:"button",className:"local-dimensions-hubv2-iconbtn","aria-label":n["core:closebuttontitle"],onClick:r,children:Oe("i",{className:"fa fa-xmark","aria-hidden":"true"})})]}),io("div",{className:"local-dimensions-hubv2-keysbody",role:"group","aria-labelledby":`${l}-title`,tabIndex:0,children:[Oe("div",{className:"local-dimensions-hubv2-keyscolumns",children:o.map(d=>io("section",{className:"local-dimensions-hubv2-keysgroup",children:[Oe("h3",{id:`${l}-${d.id}`,className:"local-dimensions-hubv2-keyshead",children:n[d.words]}),Oe("table",{className:"table-reboot",role:"table","aria-labelledby":`${l}-${d.id}`,children:Oe("tbody",{role:"rowgroup",children:d.rows.map(u=>Oe($y,{labels:n,row:u,mac:t.mac},u.id))})})]},d.id))}),Oe("p",{className:"local-dimensions-hubv2-keysnote",children:n[s]}),t.mac?Oe("p",{className:"local-dimensions-hubv2-keysnote",children:n.hubv2_keys_fn}):null]})]})},$d=Gy;var Ka=["courses","activities","templates"];var Yo=5,Fa=(e,n,t)=>e==="courses"?n.courses.map(({id:o,name:s,shortname:r,url:a})=>({id:o,name:s,code:r,course:"",url:en(a,t),visible:!0})):e==="activities"?n.activities.map(({cmid:o,name:s,coursename:r,courseshortname:a,url:i})=>({id:o,name:s,code:a,course:r,url:en(i,t),visible:!0})):n.templates.map(({id:o,name:s,visible:r})=>({id:o,name:s,code:"",course:"",url:"",visible:r})),gn=({coursesread:e,coursestotal:n})=>(e??0)<(n??0),yn=e=>Ka.filter(n=>e[n]!=="none"),qd=e=>({competencyid:null,ask:0,access:e,cells:{}}),Gd=(e,n,t)=>{if(e.access[n]===t)return e;let o={...e.cells};return t==="none"&&delete o[n],{...e,access:{...e.access,[n]:t},cells:o}},jy=(e,n,t,o)=>{let s=t?.summary[n];if(!t||!s){let i=e.cells[n]?.list??null;return{...e,cells:{...e.cells,[n]:{status:"failed",list:i}}}}let r=Gd(e,n,s.access);if(s.access==="none")return r;let a={total:s.total,partial:gn(s),rows:Fa(n,t,o)};return{...r,cells:{...r.cells,[n]:{status:"ready",list:a}}}},jd=(e,n)=>{switch(n.type){case"select":{let t=n.competencyid===e.competencyid,o={};return yn(e.access).forEach(s=>{o[s]={status:"loading",list:t?e.cells[s]?.list??null:null}}),{...e,ask:n.ask,competencyid:n.competencyid,cells:o}}case"retry":{let t={...e.cells};return Wa(e).forEach(o=>{t[o]={status:"loading",list:t[o]?.list??null}}),{...e,cells:t}}case"answer":return n.ask===e.ask?jy(e,n.kind,n.answer,n.origin):e;case"access":return Gd(e,n.kind,n.access);case"clear":return{...e,ask:n.ask,competencyid:null,cells:{}};default:return e}};var Wa=e=>Ka.filter(n=>e.cells[n]?.status==="failed"),Vd=(e,n)=>yn(e.access).filter(t=>e.cells[t]!==void 0&&(e.cells[t].status!=="failed"||e.cells[t].list)).map(t=>{let o=e.cells[t]?.list??null,s=o?.total??(t==="courses"?n:null),r=o?.partial??!1;if(s===null)return{kind:t,form:"loading",total:0,partial:!1,rows:null};let a=s===0?"zero":"list";return{kind:t,form:r||s>Yo?"window":a,total:s,partial:r,rows:o?.rows??null}}),zd=(e,n)=>e.find(t=>t.kind===n&&t.form==="list"),Vy=[["courses","hubv2_usage_noaccess_courses"],["templates","hubv2_usage_noaccess_templates"]],ur=e=>yn(e).length===0?["hubv2_usage_noaccess"]:Vy.filter(([n])=>e[n]==="none").map(([,n])=>n),cr=e=>yn(e).some(n=>e[n]==="some");import{useCallback as tk,useEffect as xt,useId as ok,useLayoutEffect as Zd,useReducer as sk,useRef as ot,useState as rk}from"react";var $a=100,zy={coursefrom:0,limitfrom:0},Yy={from:0,shown:0,total:0,matching:0},Ua={rows:[],mixed:!1,group:Yy,before:{total:0,matching:0},coursesread:0,coursestotal:0,stale:!1},Ba=e=>({...e,status:"loading",ask:e.ask+1,request:{...zy,kind:e.kind,query:e.query,descending:e.descending},said:null}),dr=e=>Ba({...e,...Ua,access:null}),Yd=e=>dr({kind:e,typed:"",query:"",descending:!1,ask:0}),mr=e=>e.kind==="activities"&&e.request.query===""&&e.status==="ready"&&!gn(e)&&e.rows.length>=e.before.total+e.group.total,Qy=e=>e.group.shown<e.group.matching?{coursefrom:e.group.from,limitfrom:e.group.shown}:gn(e)?{coursefrom:e.coursesread,limitfrom:0}:null,Qd=e=>{let n=e.group.matching-e.group.shown;if(n>0)return{step:"rows",count:Math.min($a,n)};if(!gn(e))return null;let t=e.coursesread-e.group.from,o=e.coursestotal-e.coursesread;return{step:"courses",count:t>0?Math.min(t,o):o}},Xy=(e,n)=>e.name.localeCompare(n.name,document.documentElement.lang||void 0)||e.id-n.id,Qo=e=>{let n=Kt(e.query.trim());return!mr(e)||n===""?e.rows:e.rows.filter(t=>[t.name,t.course,t.code].some(o=>Kt(o).includes(n)))},pr=e=>({total:e.before.total+e.group.total,matching:mr(e)?Qo(e).length:e.before.matching+e.group.matching}),Xd=({mixed:e,stale:n,descending:t})=>e?"other":n===t?"ascending":"descending",Jy=(e,n,t)=>{let{coursefrom:o,limitfrom:s,query:r}=e.request,a=n.summary[e.kind];if(!a)return{...e,status:"failed",said:"failed"};if(a.access==="none")return{...e,...Ua,status:"loading",access:"none",said:null};let i=e.stale?{...e,...Ua}:e,{total:l,matching:d,coursesread:u=0,coursestotal:m=0}=a,c=i.rows.length===0&&i.coursesread===0,p=s>0;if(p&&(l!==i.group.total||d!==i.group.matching)||!c&&m!==i.coursestotal)return dr(i);let f=Fa(i.kind,n,t),h=new Set(i.rows.map(E=>E.id)),g=f.filter(E=>!h.has(E.id)),P=f.length===0?d:s+f.length,k=r===""?null:"found";return c||(k=p?"page":"courses"),{...i,rows:[...i.rows,...g],mixed:i.mixed||!p&&i.rows.length>0&&g.length>0,group:{from:o,shown:P,total:l,matching:d},before:p?i.before:{total:i.before.total+i.group.total,matching:i.before.matching+i.group.matching},coursesread:u,coursestotal:m,access:a.access,status:"ready",said:k}},Zy=e=>{let n=e.typed.trim();return n===e.query?e:mr(e)?{...e,query:n,said:n===""?null:"found"}:dr({...e,query:n})},ek=e=>{if(e.stale)return e.status==="failed"?Ba(e):e;if(!mr(e))return Ba({...e,stale:!0,descending:!e.descending});let n=e.mixed?e.descending:!e.descending,t=[...e.rows].sort(Xy);return{...e,descending:n,mixed:!1,rows:n?t.reverse():t}},nk=e=>{let n=Qy(e);return n&&e.status==="ready"?{...e,status:"more",ask:e.ask+1,request:{...n,kind:e.kind,query:e.query,descending:e.descending}}:e},Jd=(e,n)=>{switch(n.type){case"tab":return n.kind===e.kind?e:dr({...e,kind:n.kind,typed:"",query:"",descending:!1});case"type":return{...e,typed:n.text};case"find":return Zy(e);case"sort":return ek(e);case"more":return nk(e);case"again":return e.status==="failed"?{...e,status:e.rows.length>0&&!e.stale?"more":"loading",ask:e.ask+1,said:null}:e;case"answer":return n.ask!==e.ask?e:n.answer?Jy(e,n.answer,n.origin):{...e,status:"failed",said:"failed"};default:return e}};import{Fragment as em,jsx as de,jsxs as Ge}from"react/jsx-runtime";var ak=300,ik=50,lk={courses:"central_links_nocourses",activities:"central_usage_noactivities",templates:"central_usage_noplans"},ja=({labels:e,total:n,partial:t})=>Ge(em,{children:[n,t?Ge(em,{children:[de("span",{"aria-hidden":"true",children:"+"}),Ge("span",{className:"visually-hidden",children:[" ",e.hubv2_usage_ormore]})]}):null]}),qa=(e,n)=>{let{matching:t}=pr(n);if(!gn(n))return Q(e,"hubv2_searchresults",t);let o={read:String(n.coursesread),total:String(n.coursestotal)};return t===0?le(e.hubv2_usage_nothingyet,o):le(e.hubv2_usage_foundsofar,{...o,count:String(t)})},uk=(e,n)=>{let{matching:t}=pr(n),o=gn(n),s={read:String(n.coursesread),total:String(n.coursestotal)};switch(n.said){case"found":return qa(e,n);case"page":return le(e.hubv2_usage_shown,{shown:String(Qo(n).length),total:o?`${t} ${e.hubv2_usage_ormore}`:String(t)});case"courses":return n.query===""?le(e.hubv2_usage_read,s):o?qa(e,n):`${le(e.hubv2_usage_read,s)} ${qa(e,n)}`;case"failed":return e.hubv2_usage_failed;default:return""}},ck=(e,n)=>{let{total:t,matching:o}=pr(n),s=le(e.hubv2_usage_shown,{shown:String(Qo(n).length),total:`${n.query===""?t:o}${gn(n)?"+":""}`});return n.kind==="templates"?`${s}.`:`${s}. ${e.hubv2_usage_newtab}`},dk=({labels:e,state:n,onward:t,onClear:o})=>{let s=n.query!=="",r=s?D(e.hubv2_usage_nomatch,n.query):e[lk[n.kind]];return gn(n)&&(r=le(e.hubv2_usage_nothingyet,{read:String(n.coursesread),total:String(n.coursestotal)})),Ge("div",{className:"local-dimensions-hubv2-oempty",children:[de("span",{className:"local-dimensions-hubv2-oempty-icon",children:de("i",{className:`fa ${s?"fa-magnifying-glass":"fa-link-slash"}`,"aria-hidden":"true"})}),de("p",{className:"local-dimensions-hubv2-oempty-title",children:r}),Ge("div",{className:"d-flex flex-wrap justify-content-center gap-2",children:[t,s?de("button",{type:"button",className:"btn btn-sm btn-outline-secondary",onClick:o,children:e.hubv2_usage_clear}):null]})]})},Ga="data-control",mk=e=>{let[n,t]=rk({}),o=ot({}),{courses:s,activities:r,templates:a}=e;xt(()=>{let l={courses:s,activities:r,templates:a};Object.keys(l).forEach(d=>{let[u,m]=[o.current[d],l[d]];m&&(o.current[d]=m,u&&(u.total!==m.total||u.partial!==m.partial)&&t(c=>({...c,[d]:void 0})))})},[s,r,a]);let i=tk((l,d)=>t(u=>({...u,[l]:d})),[]);return[{courses:n.courses??s,activities:n.activities??r,templates:n.templates??a},i]},pk=e=>{let{labels:n,rtl:t,competency:o,kinds:s,withheld:r,scoped:a,onCount:i,onAccess:l,onClose:d,onLostFocus:u}=e,m=ok(),[c,p]=sk(Jd,e.kind,Yd),[b,f]=mk(e.counts),h=ot(null),g=ot(null),P=ot(null),k=ot(null),E=ot(null),L=ot(0),T=ot({onCount:i,onAccess:l,onClose:d});T.current={onCount:i,onAccess:l,onClose:d};let M=Qo(c),W=gn(c),v=Qd(c),w=v?.step,N=c.status==="loading"||c.status==="more",{ask:C,request:H}=c;xt(()=>{z("usagewindow",ht([{competencyid:o.id,...H,limitnum:$a}]).then(([Y])=>(p({type:"answer",ask:C,answer:Y,origin:window.location.origin}),null))).catch(()=>null)},[C,H,o.id]);let{kind:S,status:_,group:R,before:x}=c,O=x.total+R.total,K=R.from===0,A=H.query==="";xt(()=>{_!=="ready"||!A||(f(S,{total:O,partial:W}),K&&T.current.onCount(S,{total:O,partial:W}))},[_,A,S,O,W,K,f]);let{access:y}=c;xt(()=>{y!==null&&T.current.onAccess(S,y)},[y,S]);let[I]=s,U=s.includes(S);xt(()=>{U||(I?p({type:"tab",kind:I}):T.current.onClose())},[U,I]);let{typed:$}=c;xt(()=>{let Y=()=>{};return z("usagewindow",new Promise(ae=>{let Ie=window.setTimeout(()=>{p({type:"find"}),window.setTimeout(ae,ik)},$===""?0:ak);Y=()=>{window.clearTimeout(Ie),ae()}})).catch(()=>null),()=>Y()},[$]),xt(()=>{let Y=k.current;if(!Y||_!=="ready"||w!=="rows"||typeof IntersectionObserver>"u")return;let ae=new IntersectionObserver(Ie=>{Ie.some(Fe=>Fe.isIntersecting)&&p({type:"more"})},{root:null});return ae.observe(Y),()=>ae.disconnect()},[_,w,M.length]);let G=Y=>{let ae=P.current;if(Y.getAttribute("role")==="tab")return ae?.closest('[role="dialog"]')?.querySelector(rr);let Ie=Y.getAttribute(Ga);return Ie===null?null:ae?.querySelector(`[${Ga}="${Ie}"]`)},V=(Y,ae)=>G(Y)??P.current?.querySelectorAll("tbody tr")[ae]?.querySelector("a[href]")??P.current?.querySelector(`[${Ga}="again"]`)??P.current,Z=jn(Y=>{if(Y.isConnected)return P.current;let ae=Math.min(L.current,M.length);return N?(E.current={gone:Y,row:ae},G(Y)??P.current):V(Y,ae)});Zd(()=>{let Y=E.current;Y&&_==="loading"&&(Y.row=0),Y&&!N&&(E.current=null,document.activeElement===P.current&&V(Y.gone,Y.row)?.focus()),L.current=M.length}),Zd(()=>{let Y=kt(P.current);_==="loading"&&Y&&(Y.scrollTop=0)},[_,C]);let te=()=>{p({type:"type",text:""}),g.current?.focus()},F=Xd(c),q=n[Ha[c.kind][0]],X=()=>v?de("button",{type:"button",className:"btn btn-sm btn-outline-secondary","data-control":v.step,"aria-disabled":N?!0:void 0,onClick:()=>p({type:"more"}),children:v.step==="rows"?D(n.hubv2_loadmore,String(v.count)):Q(n,"hubv2_usage_readnext",v.count)},v.step):null,re={read:String(c.coursesread),total:String(c.coursestotal)};return Ge(nn,{labelledby:`${m}-title`,className:"local-dimensions-hubv2-dialog local-dimensions-hubv2-usagewin",initialFocus:h,returnTo:"opener",onClose:d,onEscape:()=>{let Y=c.typed!=="";return Y&&p({type:"type",text:""}),Y},onLostFocus:u,held:Z,children:[Ge("div",{className:"local-dimensions-hubv2-dialog-head",children:[de("h2",{id:`${m}-title`,ref:h,tabIndex:-1,className:"local-dimensions-hubv2-dialog-title","data-region":"title",children:D(n.hubv2_usage_title,o.shortname)}),de("button",{type:"button",className:"local-dimensions-hubv2-iconbtn","aria-label":n["core:closebuttontitle"],onClick:d,children:de("i",{className:"fa fa-xmark","aria-hidden":"true"})})]}),de(ar,{id:m,label:n.hubv2_usage,chosen:c.kind,rtl:t,panelOf:()=>`${m}-list`,onChoose:Y=>p({type:"tab",kind:Y}),tabs:s.map(Y=>{let ae=b[Y];return{key:Y,label:n[`hubv2_usage_${Y}${ae?.total===1&&!ae.partial?"_one":""}`],count:ae?de(ja,{labels:n,total:ae.total,partial:ae.partial}):void 0}})}),Ge("div",{className:"local-dimensions-hubv2-usebar",children:[r.map(Y=>de("p",{className:"text-muted small mb-0",children:n[Y]},Y)),de("label",{className:"visually-hidden",htmlFor:`${m}-search`,children:n[`hubv2_usage_search_${c.kind}`]}),Ge("span",{className:"local-dimensions-hubv2-usefield",children:[de("i",{className:"fa fa-magnifying-glass","aria-hidden":"true"}),de("input",{ref:g,id:`${m}-search`,type:"search",className:"form-control",autoComplete:"off",maxLength:100,placeholder:n[`hubv2_usage_find_${c.kind}`],value:c.typed,onChange:Y=>p({type:"type",text:Y.target.value})})]})]}),Ge("div",{ref:P,id:`${m}-list`,className:"local-dimensions-hubv2-uselist",role:"tabpanel",tabIndex:0,"aria-labelledby":`${m}-${c.kind}`,"aria-busy":N?!0:void 0,children:[M.length>0?de(sr,{labels:n,kind:c.kind,rows:M,label:n[`hubv2_usage_${c.kind}`],sort:{order:F,busy:c.stale&&N,head:Ge("button",{type:"button",className:"local-dimensions-hubv2-usesort","data-control":"sort",onClick:()=>p({type:"sort"}),children:[q,F==="other"?null:de("i",{className:`fa ${F==="descending"?"fa-chevron-down":"fa-chevron-up"}`,"aria-hidden":"true"})]})}}):null,N&&M.length===0?de(et,{labels:n,lines:6}):null,c.status==="ready"&&M.length===0?de(dk,{labels:n,state:c,onward:X(),onClear:te}):null,c.status==="failed"?Ge("div",{className:"local-dimensions-hubv2-usefailed",children:[de("p",{className:"mb-2",children:n.hubv2_usage_failed}),de("button",{type:"button",className:"btn btn-sm btn-outline-secondary","data-control":"again",onClick:()=>p({type:"again"}),children:n.hubv2_insights_retry})]}):null,M.length>0&&v&&c.status!=="failed"?Ge("div",{ref:k,className:"local-dimensions-hubv2-useend",children:[v.step==="courses"?de("span",{children:le(n.hubv2_usage_read,re)}):null,X()]}):null]}),Ge("div",{className:"local-dimensions-hubv2-usefoot",children:[M.length>0?de("p",{className:"mb-0",children:ck(n,c)}):null,a?de("p",{className:"mb-0",children:n.hubv2_usage_scoped}):null,de("span",{className:"visually-hidden",role:"status",children:uk(n,c)})]})]})},nm=pk;var tm="hubplans_keys_where",bk=["ContextMenu"],hk={walk:[{id:"step",words:"hubv2_keys_step",heard:"walk",chords:[{key:"ArrowUp"},{key:"ArrowDown"}]},{id:"ends",words:"hubv2_keys_ends",heard:"walk",chords:[{key:"Home"},{key:"End"}]},{id:"letters",words:"hubplans_keys_letters",heard:"walk",chords:[{gesture:"letters"}]},{id:"show",words:"hubplans_keys_show",heard:"keyCommand",chords:[{key:"Enter"},{key:" "}]},{id:"into",words:"hubplans_keys_into",heard:"keyCommand",turns:!0,chords:[{key:"ArrowRight"}]},{id:"courses",words:"hubplans_keys_courses",heard:"keyCommand",told:!0,turns:!0,chords:[{key:"ArrowRight"}]},{id:"follow",words:"hubplans_keys_follow",heard:"keyCommand",told:!0,chords:[{key:"Enter"},{key:" "}]},{id:"back",words:"hubplans_keys_back",heard:"keyCommand",told:!0,turns:!0,chords:[{key:"ArrowLeft"}]},{id:"out",words:"hubplans_keys_out",heard:"keyCommand",turns:!0,chords:[{key:"ArrowLeft"},{key:"Escape"}]}],item:[{id:"drag",words:"hubplans_keys_drag",heard:"pointer",manager:!0,chords:[{gesture:"drag"}]},{id:"menu",words:"hubv2_keys_menu",heard:"keyCommand",chords:[{key:"F10",shift:!0},{key:"ContextMenu"},{gesture:"rightclick"}]},{id:"undo",words:"hubplans_keys_undo",heard:"keyCommand",manager:!0,chords:[{key:"Z",mod:!0}]}],panes:[{id:"resize",words:"hubv2_keys_resize",heard:"keyWidth",chords:[{key:"ArrowLeft"},{key:"ArrowRight"}]},{id:"widest",words:"hubv2_keys_widest",heard:"keyWidth",chords:[{key:"Home"},{key:"End"}]},{id:"firstwidth",words:"hubv2_keys_firstwidth",heard:"Splitter",chords:[{gesture:"doubleclick"}]},{id:"hide",words:"hubv2_keys_hide",heard:"Splitter",chords:[{key:"Enter"}]},{id:"keys",words:"hubv2_keys",heard:"keyCommand",chords:[{key:"?"}]}]},fk={ArrowLeft:"ArrowRight",ArrowRight:"ArrowLeft"},vk=({canmanage:e,canedit:n,courses:t})=>{let o=[{kind:"template",visible:!0,canmanage:e},{kind:"competency",canmanage:e,canedit:n,at:1,count:3,inplan:!0,putback:!0,courses:t}];return[_a,Gs].flatMap((s,r)=>s.flatMap(a=>a.shortcut&&ge(a.id,o[r])==="enabled"?[{id:a.id,words:a.label,heard:"keyCommand",chords:[a.shortcut,...Object.values(Yn).includes(a.id)?[{gesture:"doubleclick"}]:[]]}]:[]))},om=e=>{let{canmanage:n,courses:t,mac:o,rtl:s,pointer:r}=e,a=(l,d=!1)=>({id:l.id,words:l.words,heard:l.heard,chords:l.chords.filter(u=>"gesture"in u?r||u.gesture==="letters":!o||!bk.includes(u.key)).map(u=>d&&s&&"key"in u?{...u,key:fk[u.key]??u.key}:u)});return Object.entries(hk).map(([l,d])=>({id:l,rows:d.filter(({manager:u,told:m})=>(!u||n)&&(!m||t!=="none")).map(u=>a(u,u.turns))})).map(({id:l,rows:d})=>({id:l,words:l==="panes"?"hubplans_keys_panes":`hubv2_keys_group_${l}`,rows:[...l==="item"?vk(e).map(u=>a(u)):[],...d].filter(({chords:u})=>u.length>0)}))};import{useEffect as mo,useId as ew,useLayoutEffect as nw,useRef as co,useState as Qm}from"react";import{useRef as _k}from"react";var sm=(e,n)=>{let{ask:t,drop:o,open:s,layer:r}=Gt(e),a=_k(null);return{ask:async i=>{if(!i)return t({title:e.hubv2_form_unsaved_title,body:e.hubv2_form_unsaved,yes:e.hubv2_form_discard});let l=t({title:n?.title??e.hubv2_form_leave_title,body:n?.body??e.hubv2_form_leave,yes:e.hubv2_form_leave_button,no:e.hubv2_form_keepwaiting});return a.current=l,await l&&a.current===l},answered:async()=>{let i=a.current;return a.current=null,!i||!s()?!1:(o(),await i,!0)},layer:r}};import{useId as gk,useRef as yk}from"react";import{jsx as Dn,jsxs as Va}from"react/jsx-runtime";var kk={small:"local-dimensions-hubv2-window--small",medium:"local-dimensions-hubv2-window--medium"},wk=e=>{let{labels:n,title:t,busy:o,fits:s=!1,width:r,onDismiss:a,onLostFocus:i,fault:l,warning:d,warningid:u,foot:m,children:c}=e,p=yk(null),b=gk();return Va(nn,{labelledby:`${b}-title`,className:["local-dimensions-hubv2-dialog local-dimensions-hubv2-window",...s?["local-dimensions-hubv2-window--fits"]:[],...r?[kk[r]]:[]].join(" "),initialFocus:p,returnTo:"opener",holds:"form",onClose:a,onLostFocus:i,children:[Va("div",{className:"local-dimensions-hubv2-dialog-head",children:[Dn("h2",{id:`${b}-title`,ref:p,tabIndex:-1,className:"local-dimensions-hubv2-dialog-title","data-region":"title",children:t}),Dn("button",{type:"button",className:"local-dimensions-hubv2-iconbtn","aria-label":n["core:closebuttontitle"],"aria-disabled":o?!0:void 0,onClick:a,children:Dn("i",{className:"fa fa-xmark","aria-hidden":"true"})})]}),Dn("div",{className:"local-dimensions-hubv2-window-body",children:c}),l?Dn("div",{className:"local-dimensions-hubv2-window-fault",children:l}):null,d?Va("div",{className:"local-dimensions-hubv2-dialog-note local-dimensions-hubv2-dialog-loss",children:[Dn("i",{className:"fa fa-triangle-exclamation","aria-hidden":"true"}),Dn("p",{id:u,className:"mb-0",children:d})]}):null,Dn("div",{className:"local-dimensions-hubv2-dialog-foot",children:m}),Dn("div",{className:"toast-wrapper mx-auto py-0 fixed-top",role:"status","aria-live":"polite"})]})},br=wk;var hr=25,am=2,Xe=100,za={items:[],given:0,total:null,reading:!1,failed:null},je=e=>e.kind==="level"?`level:${e.structure}:${e.parent}`:`search:${e.structure}:${e.query}`,Ya=({total:e,given:n})=>Math.max(0,(e??0)-n),im=(e,n)=>{let t=e.given+n.items.length;return{items:[...e.items,...n.items.filter(({id:o})=>!e.items.some(s=>s.id===o))],given:t,total:n.items.length===0?t:n.total,reading:!1,failed:null}},lm=(e,n)=>{let t=e.map(({id:o})=>({id:o,count:n.filter(({frameworkid:s})=>s===o).length}));return t.reduce((o,s)=>s.count>o.count?s:o,t[0]??{id:0,count:0}).id},rm=e=>`choice:${e}`,Qa=(e,n,t,o=1,s=null)=>{let r=s?rm(s.id):null,a=e[je(n)]??za,i=a.items.flatMap((u,m)=>{let c=n.kind==="level"&&u.haschildren,p=c&&t.has(u.id);return[{kind:"choice",key:rm(u.id),choice:u,level:o,at:m+1,of:a.total??a.items.length,parent:r,open:c?p:null},...p?Qa(e,{kind:"level",structure:n.structure,parent:u.id},t,o+1,u):[]]}),l=`end:${je(n)}`,d=Ya(a);return a.total===null&&a.failed===null?[...i,{kind:"wait",key:l,level:o}]:d>0||a.failed!==null?[...i,{kind:"more",key:l,asked:n,level:o,parent:r,left:Math.min(hr,d),reading:a.reading,failed:a.failed,whose:a.total===null?s?.shortname??"":null}]:i},um=(e,n)=>e.flatMap(t=>t.kind==="choice"&&!n.has(t.choice.id)?[{key:t.key,parent:t.parent??"",kind:"competency",id:t.choice.id,expandable:!1,expanded:!1}]:[]),cm=(e,n,t)=>n===null||t==="none"?"":n>0?Q(e,"hubplans_coursecount",n):t==="all"?e.hubplans_nocourse:e.hubplans_nocourse_yours,Xo=(e,{added:n,found:t,not:o,unknown:s})=>{let r=n.length+t.length;return s?e.hubplans_add_unknown:o>0?le(e.hubplans_added_some,{added:String(r),not:String(o)}):Q(e,"hubplans_added",r)},xk={already:"hubplans_add_already",hidden:"hubplans_add_hidden",gone:"hubplans_add_gone"},dm=(e,n)=>e[xk[n]],mm=({name:e,place:n})=>n===""?e:`${e} \xB7 ${n}`,pm=(e,n)=>n>0?Q(e,"hubplans_add_effect_plans",n):e.hubplans_add_effect,bm=(e,n)=>n>Xe?D(e.hubplans_add_most,String(Xe)):n>0?D(e.hubplans_add_go,String(n)):e["core:add"];import{useEffect as Lk,useState as Ek}from"react";import{Fragment as vm,jsx as Je,jsxs as Kn}from"react/jsx-runtime";var lo="local-dimensions-plans-competency",hm=e=>{let n=new Map;return e.forEach(({frameworkid:t})=>n.set(t,(n.get(t)??0)+1)),[...n].reduce((t,o)=>o[1]>t[1]?o:t,[0,0])[0]},Fn=e=>hs(e)?{className:"local-dimensions-hubv2-mark local-dimensions-hubv2-band",style:{backgroundColor:e}}:{className:"local-dimensions-hubv2-mark",style:void 0},Nk=({place:e,grips:n})=>Kn("span",{className:"local-dimensions-plans-cplace","aria-hidden":"true",children:[Je("span",{className:"local-dimensions-plans-cnumber",children:e}),n?Je("i",{className:"fa fa-grip-vertical local-dimensions-plans-cgrip"}):null]}),Rk=({labels:e,competency:{id:n,shortname:t},end:o,open:s,onEnd:r})=>{if(o===null)return null;let a=o.kind==="some",i=!a&&o.alert;return Kn("button",{type:"button",tabIndex:-1,"data-action":a?"courses":"link-courses","aria-expanded":a?s:void 0,"aria-haspopup":a?void 0:"dialog",className:`local-dimensions-plans-cend${i?" local-dimensions-plans-cend--alert":""}`,onClick:l=>{l.stopPropagation(),r(n,l)},onDoubleClick:l=>l.stopPropagation(),children:[i?Je("i",{className:"fa fa-triangle-exclamation","aria-hidden":"true"}):null,Je("span",{id:`${lo}-${n}-courses`,children:a?Q(e,"hubplans_coursecount",o.count):e[o.words]}),a?Je("i",{className:`fa fa-chevron-${s?"up":"down"}`,"aria-hidden":"true"}):Kn(vm,{children:[Kn("span",{className:"visually-hidden",children:[". ",D(e.hubplans_nocourse_of,t)]}),Je("i",{className:"fa-regular fa-window-maximize","aria-hidden":"true"})]})]})},Pk=(e,n,t)=>[...n?[`${lo}-${e}-facts`]:[],...t?[`${lo}-${e}-courses`]:[]].join(" ")||void 0,Sk=({selected:e,open:n,grips:t,dragging:o,inhand:s})=>["local-dimensions-plans-crow",...e?["local-dimensions-plans-crow--selected"]:[],...n?["local-dimensions-plans-crow--open"]:[],...t&&!o?["local-dimensions-plans-crow--grips"]:[],...s?["local-dimensions-plans-crow--inhand"]:[]].join(" "),Tk=e=>{let{labels:n,competency:t,item:o,foreign:s,selected:r,active:a,usable:i,menuopen:l,coarse:d,stacked:u,rtl:m,grips:c,dragging:p,end:b,open:f,onGrab:h,onPress:g,onDouble:P,onContext:k,onTool:E}=e,{id:L,shortname:T,idnumber:M}=t,[W,v]=Ek(!1);Lk(()=>{p&&v(!1)},[p]);let w=s?t.frameworkname:"",N=M!==""||w!=="",C=Fn(t.bgcolor),H=Vs(o),S=i&&!p&&(d?!u:W||r||l);return Kn("div",{role:"treeitem","data-key":L,tabIndex:a?0:-1,"aria-level":1,"aria-setsize":o.count,"aria-posinset":o.at+1,"aria-selected":r,"aria-labelledby":`${lo}-${L}-name`,"aria-describedby":Pk(L,N,b),"aria-expanded":b?.kind==="some"?f:void 0,className:Sk(e),onPointerDown:c?_=>h(L,_):void 0,onClick:_=>{_.currentTarget.focus({preventScroll:!0}),g(L)},onDoubleClick:()=>P(L),onContextMenu:_=>k(L,_),onMouseEnter:()=>v(!0),onMouseLeave:()=>v(!1),children:[Je(Nk,{place:o.at+1,grips:c}),Je("span",{className:`${C.className} local-dimensions-plans-cband`,style:C.style,"aria-hidden":"true"}),Kn("span",{className:"local-dimensions-plans-cwords",children:[Je("span",{id:`${lo}-${L}-name`,className:"local-dimensions-plans-cname",title:T,children:T}),N?Kn("span",{id:`${lo}-${L}-facts`,className:"local-dimensions-plans-cfacts",title:[M,w].filter(_=>_!=="").join(" \xB7 "),children:[M===""?null:Kn(vm,{children:[Kn("span",{className:"visually-hidden",children:[n["core:idnumber"]," "]}),Je("bdi",{children:M})]}),M!==""&&w!==""?" \xB7 ":null,w===""?null:Je("bdi",{children:w})]}):null]}),S?Je(Ys,{labels:n,name:T,tools:d?{...H,actions:[]}:H,row:!0,tipbelow:o.at===0,menuopen:l,rtl:m,onPress:(..._)=>E(L,..._)}):null,Je(Rk,{...e})]})},fm=Tk;import{Fragment as Ak,jsx as Wn,jsxs as uo}from"react/jsx-runtime";var _m=({labels:e,choice:n,reason:t,still:o,onLetGo:s})=>{let{id:r,shortname:a,idnumber:i,structurename:l,bgcolor:d}=n,u=Fn(d);return uo("li",{className:"local-dimensions-plans-addrow local-dimensions-plans-addpick",children:[Wn("span",{className:`${u.className} local-dimensions-plans-cband`,style:u.style,"aria-hidden":"true"}),uo("span",{className:"local-dimensions-plans-addtext",children:[Wn("span",{className:"local-dimensions-plans-addname",children:a}),uo("span",{className:"local-dimensions-plans-addfacts",children:[i===""?null:uo(Ak,{children:[Wn("bdi",{children:i})," \xB7 "]}),Wn("bdi",{children:l})]}),t===""?null:uo("span",{className:"local-dimensions-plans-addreason",children:[Wn("i",{className:"fa fa-triangle-exclamation","aria-hidden":"true"})," ",t]})]}),Wn("button",{type:"button",className:"local-dimensions-hubv2-iconbtn","data-control":"letgo","aria-disabled":o||void 0,"aria-label":D(e.hubv2_bulk_unselect,a),title:D(e.hubv2_bulk_unselect,a),onClick:()=>s(r),children:Wn("i",{className:"fa fa-xmark","aria-hidden":"true"})})]})},Ck=({labels:e,id:n,name:t,picked:o,known:s,refused:r,still:a,onLetGo:i})=>uo("ul",{id:n,"aria-label":t,className:"list-unstyled mb-0",children:[r.map(l=>Wn(_m,{labels:e,choice:s[l.id],reason:dm(e,l.why),still:a,onLetGo:i},l.id)),o.ids.map(l=>Wn(_m,{labels:e,choice:s[l],reason:"",still:a,onLetGo:i},l))]}),gm=Ck;import{useEffect as Pm,useLayoutEffect as Hk,useRef as Nm,useState as Sm}from"react";var ym={ids:[],anchor:null,base:[]};var Mk=e=>e.filter(n=>n.kind==="competency").map(n=>n.id),km=(e,n)=>{let t=e.ids.includes(n)?e.ids.filter(o=>o!==n):[...e.ids,n];return{ids:t,anchor:n,base:t}},wm=(e,n,t,o)=>{let s=Mk(n),r=e.anchor!==null&&s.includes(e.anchor),a=r?e.anchor:t??o,i=r?e.base:e.ids,l=s.indexOf(a),d=s.indexOf(o);if(l<0||d<0)return e;let u=s.slice(Math.min(l,d),Math.max(l,d)+1);return{ids:[...i,...u.filter(c=>!i.includes(c))],anchor:a,base:i}},Ok=(e,n)=>{let t=n.filter(s=>!e.ids.includes(s));if(t.length===0)return e;let o=[...e.ids,...t];return{ids:o,anchor:e.anchor,base:o}},xm=(e,n,t)=>{let o=n.find(r=>r.key===t);if(!o||o.parent===null)return e;let s=n.filter(r=>r.kind==="competency"&&r.parent===o.parent).map(r=>r.id);return Ok(e,s)},fr=(e,n)=>e.ids.some(t=>n.includes(t))?{ids:e.ids.filter(t=>!n.includes(t)),anchor:e.anchor!==null&&n.includes(e.anchor)?null:e.anchor,base:e.base.filter(t=>!n.includes(t))}:e;var Lm=e=>{let n=!!(e.ctrlKey||e.metaKey);return e.altKey?null:e.key===" "&&!n&&!e.shiftKey?"toggle":e.shiftKey&&!n&&(e.key==="ArrowUp"||e.key==="ArrowDown")?e.key==="ArrowUp"?"up":"down":n&&!e.shiftKey&&e.key.toLowerCase()==="a"?"level":null},Em=(e,n=!1)=>e.shiftKey&&!e.altKey?"extend":n||!e.altKey&&(e.ctrlKey||e.metaKey)?"toggle":null;import{Fragment as qk,jsx as we,jsxs as Un}from"react/jsx-runtime";var st="local-dimensions-plans-add",Ik="--local-dimensions-plans-add-level",Rm=(e,n,t)=>{let o=e.kind==="choice"?e.open:null;if(e.kind==="choice"&&o===!t)return{kind:"branch"};let s=e.kind==="wait"?null:e.parent;return{kind:"go",to:t?o&&n||void 0:s??void 0}},Dk=(e,n,t,o)=>{let s=Lm(e);if(s==="up"||s==="down")return{kind:"extend",by:s==="up"?-1:1};if(s==="level")return{kind:"pick",how:"level"};if(e.ctrlKey||e.metaKey||e.altKey)return null;if(e.key===" "||e.key==="Enter")return{kind:"pick",how:e.shiftKey?"range":"one"};let r={ArrowDown:{kind:"go",to:n[t+1]?.key},ArrowUp:{kind:"go",to:n[t-1]?.key},Home:{kind:"go",to:n[0].key},End:{kind:"go",to:n[n.length-1].key},ArrowRight:Rm(n[t],n[t+1]?.key,!o),ArrowLeft:Rm(n[t],n[t+1]?.key,o)};return e.shiftKey?null:r[e.key]??null},Xa=e=>({[Ik]:e-1}),Kk=({open:e,onPress:n})=>e===null?we("span",{className:"local-dimensions-hubv2-otoggle","aria-hidden":"true"}):we("span",{className:"local-dimensions-hubv2-otoggle local-dimensions-hubv2-otoggle-on","aria-hidden":"true","data-control":"branch",onClick:t=>{t.stopPropagation(),n()},children:we("i",{className:`fa ${e?"fa-chevron-down":"fa-chevron-right local-dimensions-hubv2-chevron"}`})}),Fk=({labels:e,id:n,idnumber:t,way:o})=>t===""&&o===""?null:Un("span",{id:n,className:"local-dimensions-plans-addfacts",children:[t===""?null:Un(qk,{children:[Un("span",{className:"visually-hidden",children:[e["core:idnumber"]," "]}),we("bdi",{children:t})]}),t!==""&&o!==""?" \xB7 ":null,o===""?null:we("bdi",{children:o})]}),Wk=e=>{let{labels:n,row:t,inside:o,picked:s,access:r,still:a,active:i,found:l,onPress:d,onChevron:u}=e,{choice:{id:m,shortname:c,idnumber:p,path:b,bgcolor:f,coursecount:h},level:g,at:P,of:k,open:E}=t,L=o.has(m),T=s.includes(m),M=Fn(f),W=l?b:"",v=L?n.hubplans_add_already:cm(n,h,r),w=[...p+W===""?[]:[`${st}-${m}-facts`],...v===""?[]:[`${st}-${m}-end`]];return Un("div",{role:"treeitem","data-key":t.key,tabIndex:i?0:-1,"aria-level":g,"aria-posinset":P,"aria-setsize":k,"aria-expanded":E??void 0,"aria-selected":L?void 0:T,"aria-disabled":L||a?!0:void 0,"aria-labelledby":`${st}-${m}-name`,"aria-describedby":w.join(" ")||void 0,style:Xa(g),onClick:d,className:["local-dimensions-plans-addrow",...L?["local-dimensions-plans-addrow--in"]:[]].join(" "),children:[l?null:we(Kk,{open:E,onPress:u}),we("input",{type:"checkbox",className:"form-check-input local-dimensions-plans-addbox",tabIndex:-1,"aria-hidden":"true",checked:L||T,disabled:L,readOnly:!0}),we("span",{className:`${M.className} local-dimensions-plans-cband`,style:M.style,"aria-hidden":"true"}),Un("span",{className:"local-dimensions-plans-addwords",children:[Un("span",{className:"local-dimensions-plans-addtext",children:[we("span",{id:`${st}-${m}-name`,className:"local-dimensions-plans-addname",children:c}),we(Fk,{labels:n,id:`${st}-${m}-facts`,idnumber:p,way:W})]}),v===""?null:we("span",{id:`${st}-${m}-end`,className:"local-dimensions-plans-addend",children:v})]})]})},Uk=({labels:e,row:n,active:t,endRef:o,onPress:s})=>{let{failed:r,whose:a,left:i,reading:l,level:d}=n,u=a?D(e.hubv2_branch_failed,a):e.hubv2_more_failed,m=r===null?D(e.hubv2_loadmore,String(i)):e.hubv2_insights_retry;return Un("div",{ref:o,role:"treeitem","data-key":n.key,tabIndex:t?0:-1,"aria-level":d,style:Xa(d),"aria-disabled":l?!0:void 0,className:"local-dimensions-plans-addrow local-dimensions-plans-addmore",onClick:s,children:[r===null?null:Un("span",{className:"local-dimensions-plans-addlost",children:[we("i",{className:"fa fa-triangle-exclamation","aria-hidden":"true"})," ",r===""?u:r," "]}),l?we("span",{className:"spinner-border spinner-border-sm","aria-hidden":"true"}):null,we("span",{className:"local-dimensions-plans-addway",children:m})]})},Ja=({level:e,lines:n})=>{let[t,o]=Sm(!1);return Pm(()=>{let s=window.setTimeout(()=>o(!0),zr);return()=>window.clearTimeout(s)},[]),t?we("div",{className:"local-dimensions-sk local-dimensions-plans-addgrey","aria-hidden":"true","aria-busy":"true",style:Xa(e),children:Array.from({length:n},(s,r)=>we("span",{className:"local-dimensions-sk-block"},r))}):null},Bk=e=>e.reduce((n,t)=>{let o=n[n.length-1];return o&&(t.kind!=="choice"||t.choice.structure===o.structure)?o.rows.push(t):t.kind==="choice"&&n.push({structure:t.choice.structure,name:t.choice.structurename,rows:[t]}),n},[]),$k=e=>{let{labels:n,name:t,rows:o,asked:s,picked:r,inside:a,access:i,rtl:l,still:d,old:u,listRef:m,onPick:c,onToggle:p,onMore:b}=e,f=s.kind==="search",h=je(s),[g,P]=Sm({}),k=Nm(null),E=Nm(null),L=o.filter(x=>x.kind!=="wait"),T=L.find(({key:x})=>x===g[h])?.key??L[0]?.key,M=um(o,a),W=o.flatMap(x=>x.kind==="choice"?[x.choice]:[]),v=x=>m.current?.querySelector(`[data-key="${CSS.escape(x??"")}"]`)??null,w=x=>{x&&(P(O=>({...O,[h]:x})),v(x)?.focus())},N=x=>{x.reading||(x.whose!==null?w(x.parent??void 0):k.current={list:x.key,after:L[L.indexOf(x)-1].key},b(x.asked))};Hk(()=>{let x=k.current;if(!x)return;let O=L[L.findIndex(({key:A})=>A===x.after)+1],K=document.activeElement;K!==v(x.list)&&K!==document.body&&K!==null?k.current=null:O&&O.key!==x.list?(k.current=null,w(O.key)):O||(k.current=null,w(L[L.length-1]?.key))});let C=o[o.length-1],H=C?.kind==="more"&&C.level===1&&!C.reading&&C.failed===null&&!u;Pm(()=>{if(!H||!E.current||typeof IntersectionObserver>"u")return;let x=new IntersectionObserver(O=>{O.some(({isIntersecting:K})=>K)&&b(s)},{root:null});return x.observe(E.current),()=>x.disconnect()},[H,o.length,h]);let S=(x,O)=>{let K=L[O],A=K.kind==="choice"&&!a.has(K.choice.id)?K.choice.id:null;if(x.kind==="go")w(x.to);else if(x.kind==="extend"){let y=L[O+x.by];w(y?.key),y?.kind==="choice"&&c({kind:"range",id:y.choice.id,from:A},M,W)}else K.kind==="more"?N(K):x.kind==="branch"&&K.kind==="choice"?p(K.choice):x.kind==="pick"&&A!==null&&c(x.how==="range"?{kind:"range",id:A,from:null}:{kind:x.how,id:A},M,W)},_=x=>{let O=x.target.closest("[data-key]")?.dataset.key,K=L.findIndex(y=>y.key===O),A=K<0||Be(x)?null:Dk(x,L,K,l);A&&(x.preventDefault(),S(A,K))},R=x=>{if(x.kind==="wait")return we(Ja,{level:x.level,lines:x.level===1?8:3},x.key);if(x.kind==="more")return we(Uk,{labels:n,row:x,active:x.key===T,endRef:x===C?E:void 0,onPress:()=>{w(x.key),N(x)}},x.key);let{id:O}=x.choice;return we(Wk,{labels:n,row:x,picked:r,inside:a,access:i,still:d,active:x.key===T,found:f,onPress:K=>{w(x.key),c(Em(K,!0)==="extend"?{kind:"range",id:O,from:null}:{kind:"one",id:O},M,W)},onChevron:()=>{w(x.key),p(x.choice)}},x.key)};return we("div",{role:"tree","aria-label":t,"aria-multiselectable":"true",onKeyDown:_,onMouseDown:x=>x.shiftKey?x.preventDefault():void 0,className:["local-dimensions-plans-addtree",...u?["local-dimensions-plans-addtree--old"]:[]].join(" "),children:f?Bk(o).map(x=>Un("div",{role:"group","aria-labelledby":`${st}-of-${x.structure}`,children:[we("div",{id:`${st}-of-${x.structure}`,className:"local-dimensions-plans-addgroup",children:x.name}),x.rows.map(R)]},x.structure)):o.map(R)})},Tm=$k;import{useEffect as Cm,useMemo as Gk,useRef as Jo,useState as jk}from"react";var Vk=(e,n,t)=>n.kind==="range"?wm(e,t,n.from,n.id):n.kind==="one"?km(e,n.id):xm(e,t,t.find(({id:o})=>o===n.id)?.key??""),Am=e=>{let[n,t]=jk(()=>({picked:ym,known:{},inside:new Set(e.inside),refused:[],stand:"idle",fault:null,told:null})),o=Jo(n),s=Jo(e);s.current=e;let r=Jo({added:[],found:[],order:null,left:!1}),a=Jo([]),i=Gk(()=>{let u=h=>{o.current={...o.current,...h},t(o.current)},m=(h,g)=>({added:r.current.added,found:r.current.found,not:h,unknown:g,order:r.current.order}),c=h=>u({inside:new Set(h),picked:fr(o.current.picked,h)}),p=async(h,g,P,k,E=[])=>{let{added:L,found:T}=r.current;r.current={...r.current,added:[...L,...h],found:[...T,...E],order:k};let M=g.length+P;if(r.current.left||await s.current.answered(),r.current.left){s.current.onLate(m(M,!1));return}c(k),u({picked:fr(o.current.picked,g.map(({id:W})=>W)),refused:g,stand:"idle",fault:null,told:{added:h.length+E.length,not:M}}),M===0?s.current.onDone(m(0,!1)):s.current.onChanged(k)},b=async h=>{let{templateid:g,requests:P}=s.current,k=await P.current(g).catch(()=>null);if(k){let E=h.filter(L=>k.includes(L));await p([],[],h.length-E.length,k,E)}else r.current.left?s.current.onLate(m(0,!0)):u({stand:"unknown",fault:null,told:null})},f=async h=>{let{templateid:g,requests:P}=s.current,k;try{k=await P.add(g,h)}catch(E){if(!ke(E)){await b(h);return}if(r.current.left){await B(E),r.current.added.length+r.current.found.length>0&&s.current.onLate(m(0,!1));return}await s.current.answered(),u({stand:"idle",fault:Dt(E)});return}await p(k.results.filter(({status:E})=>E==="added").map(({id:E})=>E),k.results.flatMap(({id:E,status:L})=>L==="added"?[]:[{id:E,why:L}]),0,k.order)};return{pick:(h,g,P)=>{let{stand:k,picked:E,known:L,refused:T}=o.current;if(k!=="idle"||!g.some(({id:v})=>v===h.id))return;let M=Vk(E,h,g),W=P.filter(({id:v})=>M.ids.includes(v));u({picked:M,known:{...L,...Object.fromEntries(W.map(v=>[v.id,v]))},refused:T.filter(({id:v})=>!M.ids.includes(v))})},letGo:h=>{o.current.stand==="idle"&&u({picked:fr(o.current.picked,[h]),refused:o.current.refused.filter(g=>g.id!==h)})},send:()=>{let{stand:h,picked:{ids:g}}=o.current;h==="idle"&&g.length>0&&g.length<=Xe&&(u({stand:"out",fault:null,told:null,refused:[]}),a.current=g,z("planadding",f(g)).catch(B))},readAgain:()=>{o.current.stand==="unknown"&&(u({stand:"out"}),z("planadding",b(a.current)).catch(B))},end:()=>{let{stand:h,refused:g}=o.current;return h==="unknown"?m(0,!0):r.current.added.length+r.current.found.length>0?m(g.length,!1):null},has:c}},[]),l=e.inside.join(),d=Jo(!0);return Cm(()=>{d.current||i.has(s.current.inside),d.current=!1},[l,i]),Cm(()=>(r.current.left=!1,()=>{r.current.left=!0}),[]),{...n,...i}};import{useEffect as yr,useMemo as Jk,useRef as ei,useState as Zk}from"react";import{useCallback as Bm,useEffect as zk,useRef as Yk,useState as $m}from"react";var vr=e=>he("local_dimensions_list_templates",e),Mm=e=>he("local_dimensions_search_templates",e),_r=(e,n)=>he("local_dimensions_get_template",{templateid:e,contextid:n}),Om=(e,n)=>he("local_dimensions_set_template_visibility",{templateid:e,visible:n}),Hm=e=>he("local_dimensions_duplicate_template",{templateid:e}),Im=(e,n,{after:t,before:o},s)=>he("local_dimensions_place_template_competency",{templateid:e,competencyid:n,afterid:t,beforeid:o,expected:s.join()}),gr=(e,n)=>he("local_dimensions_remove_template_competencies",{templateid:e,competencyids:n}),Dm=(e,n)=>he("local_dimensions_add_template_competencies",{templateid:e,competencyids:n}),Km=(e,n,{after:t,before:o})=>he("local_dimensions_add_template_competencies",{templateid:e,competencyids:[n],afterid:t,beforeid:o}),Fm=e=>he("local_dimensions_list_template_structures",{templateid:e}),Wm=e=>he("local_dimensions_browse_competencies",e),Um=e=>he("local_dimensions_search_competencies",e);var Za=300,Qk=2,qm={status:"idle",found:null},Xk=e=>e!==null&&e.templates.length+e.competencies.length>0,Gm=({scope:e,withhidden:n},t)=>{let[o,s]=$m(qm),[r,a]=$m(0),i=Yk(null),l=t.trim(),d=Me(e),u=e.kind==="locked";zk(()=>{if(i.current=null,[...l].length<Qk){s(qm);return}let b=!1;s(({found:h})=>({status:"waiting",found:Xk(h)?h:null}));let f=window.setTimeout(()=>{z("plansearch",Mm({contextid:d,children:u,query:l,showhidden:n})).then(h=>{if(!b){let g={...h,query:l};s({status:"found",found:g});let P=i.current;i.current=null,P?.(g)}return null},h=>(b||(s({status:"failed",found:null}),ke(h)&&B(h)),null)).catch(B)},Za);return()=>{b=!0,window.clearTimeout(f)}},[l,d,u,n,r]);let m=Bm(()=>a(b=>b+1),[]),c=Bm(()=>{i.current=null},[]);return{...o,again:m,enter:b=>{o.status==="found"&&o.found?.query===l?b(o.found):o.status==="waiting"&&(i.current=b)},leave:c}};var rt=e=>[...e.trim()].length<am?"":e.trim(),jm=e=>ke(e)?Dt(e):"",Vm=({query:e,narrowed:n,structure:t})=>e!==""?{kind:"search",structure:n,query:e}:t>0?{kind:"level",structure:t,parent:0}:null,zm=(e,n,t)=>{let[o,s]=Zk({structures:null,structuresfailed:null,text:"",query:"",narrowed:0,structure:0,lists:{},open:new Set}),r=ei(o),a=ei({requests:e,competencies:t});a.current={requests:e,competencies:t};let i=Jk(()=>{let h=L=>{r.current={...r.current,...L},s(r.current)},g=(L,T)=>h({lists:{...r.current.lists,[L]:T}}),P=async(L,T)=>{let{browse:M,search:W}=a.current.requests,v=new Map((r.current.structures??[]).map(({id:C,name:H})=>[C,H]));if(L.kind==="search"&&L.structure===0){let C=await W({templateid:n,query:L.query,limitfrom:T,limitnum:hr});return{...C,items:C.items.map(({frameworkid:H,frameworktag:S,..._})=>({..._,haschildren:!1,structure:H,structurename:v.get(H)??S}))}}let w=L.kind==="search"?{parentid:0,query:L.query}:{parentid:L.parent,query:""},N=await M({frameworkid:L.structure,...w,limitfrom:T,limitnum:hr});return{...N,items:N.items.map(C=>({...C,structure:L.structure,structurename:v.get(L.structure)??""}))}},k=L=>{let T=je(L),M=r.current.lists[T]??za;M.reading||M.total!==null&&Ya(M)===0||(g(T,{...M,reading:!0,failed:null}),z("planadd",P(L,M.given)).then(W=>g(T,im(r.current.lists[T],W)),W=>g(T,{...r.current.lists[T],reading:!1,failed:jm(W)})).catch(B))};return{type:L=>{let{query:T,narrowed:M,structure:W}=r.current;h({text:L,query:rt(L)===""?"":T,...rt(L)===""&&M>0?{structure:M,narrowed:0}:{narrowed:M,structure:W}})},rest:()=>{let{query:L,text:T}=r.current;rt(T)!==L&&h({query:rt(T)})},enter:()=>{let L=rt(r.current.text);h({query:L});let T=Vm(r.current);L!==""&&T&&typeof r.current.lists[je(T)]?.failed=="string"&&k(T)},choose:L=>h(rt(r.current.text)===""?{structure:L}:{narrowed:L}),start:L=>{(r.current.lists[je(L)]?.total??null)===null&&k(L)},more:k,toggle:L=>{let T=new Set(r.current.open);T.delete(L.id)||T.add(L.id),h({open:T});let M={kind:"level",structure:L.structure,parent:L.id};T.has(L.id)&&(r.current.lists[je(M)]?.total??null)===null&&k(M)},again:()=>{h({structuresfailed:null}),z("planadd",a.current.requests.structures(n)).then(({items:L})=>{r.current.structures===null&&h({structures:L,structure:lm(L,a.current.competencies)})},L=>r.current.structures===null?h({structuresfailed:jm(L)}):void 0).catch(B)}}},[n]);yr(()=>{i.again()},[i]);let{text:l}=o;yr(()=>{let h=window.setTimeout(i.rest,Za);return()=>window.clearTimeout(h)},[l,i]);let d=Vm(o),u=d?je(d):"";yr(()=>{d&&i.start(d)},[u,i]);let m=ei(null),c=o.lists[u],p=c!==void 0&&(c.total!==null||c.failed!==null),b=d?.kind==="search"&&!p?m.current??d:d;yr(()=>{m.current=b});let f=rt(l)!=="";return{structures:o.structures,structuresfailed:o.structuresfailed,text:l,searching:f,structure:f?o.narrowed:o.structure,lists:o.lists,open:o.open,shown:b,waiting:f&&(rt(l)!==o.query||!p),...i}};import{Fragment as Jm,jsx as ue,jsxs as kn}from"react/jsx-runtime";var Ym=()=>window.matchMedia?.("(pointer: coarse)").matches??!1,tw=({labels:e,id:n,lists:t,onType:o})=>kn("div",{className:"local-dimensions-plans-addbar",onKeyDown:s=>{s.key==="Enter"&&s.target.id===`${n}-find`&&!Be(s)&&(s.preventDefault(),t.enter())},children:[ue(so,{id:`${n}-find`,label:e.hubplans_add_find,text:t.text,onType:o}),kn("div",{className:"local-dimensions-plans-addof",children:[ue("label",{className:"visually-hidden",htmlFor:`${n}-of`,children:e.hubplans_add_structure}),kn("select",{id:`${n}-of`,className:"form-select",value:t.structure,disabled:!t.structures,onChange:s=>t.choose(Number(s.target.value)),children:[t.searching||!t.structures?ue("option",{value:0,children:e.hubplans_add_every}):null,(t.structures??[]).map(s=>ue("option",{value:s.id,children:mm(s)},s.id))]})]})]}),ow=({labels:e,lists:n,onClear:t,onStructures:o})=>{let{structures:s,shown:r,structure:a}=n;if(s?.length===0)return ue(Hn,{icon:"fa-sitemap",words:e.hubplans_add_nostructure,children:o?ue("button",{type:"button",className:"btn btn-sm btn-outline-secondary",onClick:o,children:e.hubplans_add_tostructures}):null});let i=r?n.lists[je(r)]:void 0,l=r?i?.failed??null:n.structuresfailed;if(l!==null){let d=s?.find(({id:m})=>m===a)?.name??"",u=r?.kind==="search"?e.hubv2_search_failed:D(e.hubv2_branch_failed,d);return ue(Hn,{icon:"fa-triangle-exclamation",words:l||(r?u:e.hubplans_add_unread),children:ue("button",{type:"button",className:"btn btn-sm btn-outline-secondary",onClick:()=>r?n.more(r):n.again(),children:e.hubv2_insights_retry})})}return i&&i.total!==null?ue(ro,{labels:e,query:r?.kind==="search"?r.query:"",words:e.hubv2_empty_title,onClear:t}):ue(Ja,{level:1,lines:8})},sw=e=>{let{labels:n,listid:t,effectid:o,chosenRef:s,count:r,listed:a,islisting:i,stand:l,offers:d,onList:u,onCancel:m,onAdd:c}=e,p=l==="idle"&&r>0&&r<=Xe;return kn(Jm,{children:[a>0?kn("button",{ref:s,type:"button",className:"local-dimensions-plans-addchosen","aria-expanded":i,"aria-controls":i?t:void 0,onClick:u,children:[Q(n,"hubplans_add_chosen",a),ue("i",{className:`fa ${i?"fa-chevron-down":"fa-chevron-up"}`,"aria-hidden":"true"})]}):null,ue("button",{type:"button",className:"btn btn-outline-secondary",onClick:m,children:n["core:cancel"]}),d?kn("button",{type:"button",className:"btn btn-primary","aria-disabled":p?void 0:!0,"aria-describedby":o,onKeyDown:Be,onClick:c,children:[l==="out"?ue("span",{className:"spinner-border spinner-border-sm me-2","aria-hidden":"true"}):null,bm(n,r)]}):null]})},rw=({labels:e,words:n,lost:t,onAgain:o})=>n===""?null:kn("div",{className:`local-dimensions-plans-addsaid${t?" local-dimensions-plans-addsaid--lost":""}`,children:[ue("i",{className:"fa fa-triangle-exclamation","aria-hidden":"true"}),ue("span",{children:n}),o?ue("button",{type:"button",className:"btn btn-sm btn-outline-secondary",onClick:o,children:e.hubv2_move_readagain}):null]}),aw=(e,{stand:n,fault:t,told:o})=>n==="unknown"?e.hubplans_add_unknown:o&&o.not>0?Xo(e,{added:Array.from({length:o.added},()=>0),found:[],not:o.not,unknown:!1,order:null}):t===""?e.hubplans_add_refused:t??"",iw=(e,n,t)=>{let{shown:o,waiting:s}=n,r=o?je(o):"",a=o?.kind==="search"&&!s?n.lists[r]?.total??null:null,i=Object.values(n.lists).some(({reading:d,total:u})=>d&&u===null),l=$e(s?e.hubv2_search_waiting:i&&e["core:loading"]||"");mo(()=>{a!==null&&t(Q(e,"hubv2_searchresults",a))},[r,a]),mo(()=>{l!==""&&t(l)},[l])},lw=e=>{let[n,t]=Qm(!1);return It(()=>t(e.current?.closest(`.${Po}`)!==null)),n},uw=e=>{let{labels:n,rtl:t,template:o,access:s,requests:r,onClose:a,onChanged:i,onLate:l,onStructures:d,onLostFocus:u}=e,m=ew(),c=co(null),p=co(null),b=co(null),f=lw(c),[h,g]=Qm(!1),P=sm(n),{words:k,announce:E}=Bt(),L=zm(r,o.id,o.competencies),T=Am({templateid:o.id,requests:r,inside:o.competencies.map(F=>F.id),onChanged:i,onDone:a,onLate:l,answered:P.answered}),{structures:M,shown:W}=L,{picked:v,refused:w,stand:N}=T,C=v.ids.length,H=C+w.length,S=W?je(W):"",_=M!==null&&M.length===0,R=h&&H>0;iw(n,L,E);let x=()=>document.getElementById(`${m}-find`),O=()=>c.current?.closest('[role="dialog"]')?.querySelector('[data-region="title"]')??null;mo(()=>{Ym()||x()?.focus()},[]);let K=aw(n,T);mo(()=>{K!==""&&E(K)},[K,T.told,E]),mo(()=>{w.length>0&&g(!0)},[T.told]);let A=co(0);mo(()=>{Math.abs(C-A.current)>1&&C>0&&E(Q(n,"hubplans_add_chosen",C)+(C>Xe?`. ${D(n.hubplans_add_most,String(Xe))}`:"")),A.current=C},[C]);let y=co({});nw(()=>{p.current&&!R&&(p.current.scrollTop=y.current[S]??0)},[S,R]);let I=co(0),U=jn(F=>{let q=c.current?.querySelectorAll('[data-control="letgo"]')??[];return(F.dataset.control==="letgo"?q[I.current]??q[I.current-1]:null)??(R?b.current:p.current?.querySelector('[role="treeitem"][tabindex="0"]'))??(Ym()?null:x())??O()}),$=()=>{if(N==="idle"&&C===0){a(T.end());return}P.ask(N!=="idle").then(F=>F?a(T.end()):void 0).catch(B)},G=()=>{L.type(""),x()?.focus()},V=F=>{F.key!=="Escape"||!(R||L.text!=="")||(F.preventDefault(),F.stopPropagation(),R?(g(!1),b.current?.focus()):G())},Z=W?Qa(L.lists,W,L.open):[],te=`${m}-effect`;return kn(Jm,{children:[ue("div",{hidden:!0,...U,onKeyDownCapture:V,children:ue(br,{labels:n,title:D(n.hubplans_add_title,o.name),busy:!1,width:"medium",fits:f,onDismiss:$,onLostFocus:u,fault:_?void 0:kn("div",{className:"local-dimensions-plans-addlines",children:[ue(rw,{labels:n,words:K,lost:N==="idle"&&T.fault!==null,onAgain:N==="unknown"?T.readAgain:void 0}),kn("p",{id:te,className:"local-dimensions-plans-addeffect",children:[ue("i",{className:"fa fa-plus","aria-hidden":"true"}),ue("span",{children:pm(n,o.activeplans)})]})]}),foot:ue(sw,{labels:n,listid:`${m}-chosen`,effectid:te,chosenRef:b,count:C,listed:H,islisting:R,stand:N,offers:!_,onList:()=>g(!R),onCancel:$,onAdd:T.send}),children:kn("div",{ref:c,className:`local-dimensions-plans-add${f?" local-dimensions-plans-add--low":""}`,children:[_?null:ue(tw,{labels:n,id:m,lists:L,onType:F=>{g(!1),L.type(F)}}),ue("div",{ref:p,className:"local-dimensions-hubv2-uselist local-dimensions-plans-addlist",hidden:R,onScroll:F=>{y.current[S]=F.currentTarget.scrollTop},children:W&&Z.some(F=>F.kind==="choice")?ue(Tm,{labels:n,rows:Z,asked:W,picked:v.ids,inside:T.inside,name:n["core_competency:competencies"],access:s,rtl:t,still:N!=="idle",old:L.waiting,listRef:p,onPick:T.pick,onToggle:L.toggle,onMore:L.more}):ue(ow,{labels:n,lists:L,onClear:G,onStructures:d})}),R?ue("div",{className:"local-dimensions-hubv2-uselist local-dimensions-plans-addlist",children:ue(gm,{labels:n,id:`${m}-chosen`,picked:v,known:T.known,refused:w,name:Q(n,"hubplans_add_chosen",H),still:N!=="idle",onLetGo:F=>{I.current=[...w.map(q=>q.id),...v.ids].indexOf(F),T.letGo(F)}})}):null,ue("p",{className:"visually-hidden",role:"status",children:k})]})})}),P.layer]})},Xm=uw;import{useId as cw,useState as Zm}from"react";import{Fragment as mw,jsx as Zo,jsxs as ep}from"react/jsx-runtime";var dw=({labels:e,competencies:n,id:t,onMove:o,onClose:s,onLostFocus:r})=>{let a=cw(),[i]=Zm(n),l=i.findIndex(c=>c.id===t),[d,u]=Zm(l),m=()=>{let c=Bo(i.map(p=>p.id),t,d);s(),c&&o(c)};return ep(br,{labels:e,title:D(e.hubplans_position_title,i[l]?.shortname??""),busy:!1,fits:!0,width:"small",onDismiss:s,onLostFocus:r,foot:ep(mw,{children:[Zo("button",{type:"button",className:"btn btn-outline-secondary",onClick:s,children:e["core:cancel"]}),Zo("button",{type:"button",className:"btn btn-primary",disabled:d===l,onClick:m,children:e.hubplans_position_go})]}),children:[Zo("label",{className:"local-dimensions-hubv2-dialog-label",htmlFor:a,children:e.hubplans_position_field}),Zo("select",{id:a,className:"form-select w-100",value:d,onChange:c=>u(Number(c.target.value)),children:i.map((c,p)=>Zo("option",{value:p,children:`${p+1}. ${c.shortname}`},c.id))})]})},np=dw;import{useEffect as pw}from"react";import{jsx as hw}from"react/jsx-runtime";var bw=({labels:e,state:n,menu:t,stop:o,by:s,rtl:r,mac:a,actions:i,onClose:l})=>{let d=ce(n),u=d&&!d.waiting?d.detail:null,m=t?.kind==="competency"?u?.competencies.find(({id:k})=>k===t.id):void 0,c=t?.kind==="template"&&u?.template.id===t.id?u.template:m,p=t!==null&&c===void 0;if(pw(()=>{p&&l()},[p,l]),!t||!u||!c)return null;let{kind:b,id:f,anchor:h,at:g}=t,P=()=>{(b==="template"||!h.closest('[role="treeitem"]')||!o.focus(f))&&h.focus()};return hw(zn,{label:D(e.hubv2_actionsof,c.shortname),name:"plans-work",anchor:h,at:g,pane:null,rtl:r,mac:a,items:vn(e,b==="template"?En(u.template,u):sn(u,f,s)),onClose:k=>{l(),k||P()},onRun:k=>{l(),P(),b==="template"?i.template(k,f):i.competency(k,f)}})},tp=bw;import{Fragment as ww,jsx as Rn,jsxs as xw}from"react/jsx-runtime";var op=({labels:e,state:n,notice:t},o,s)=>{let r=ce(n),a=o!==null&&(r?.detail.template.id??0)===(o.templateid??n.detail.id)&&!r?.waiting,i=r?.detail.competencies.some(({id:u})=>u===o?.id)??!1,l=o!==null&&!(a&&i),d=vw({asked:o,own:a,notice:t,onClose:s});return d.current={asked:o,own:a,notice:t,onClose:s},fw(()=>{if(l){let{asked:u,own:m,notice:c,onClose:p}=d.current;p(),m&&u&&c.tell({text:D(e.hubplans_notin,u.name)})}},[l,e]),o!==null&&!l},_w=e=>{let{labels:n,viewer:{rtl:t},uses:o,links:{layer:s,close:r},outcomes:{courseoutcomes:a,moduleoutcomes:i},back:l}=e;return op(e,s,r)&&s?Rn(Kd,{labels:n,rtl:t,name:s.name,session:s.session,access:o.state.access,courseoutcomes:a,moduleoutcomes:i,first:s.first,note:n.hubplans_links_everywhere,onClose:r,onLostFocus:()=>l(s.id)},s.serial):null},gw=({labels:e,viewer:{rtl:n},uses:t,adding:{layer:o},toHome:s})=>o?Rn(Xm,{labels:e,rtl:n,access:t.state.access.courses,...o.given,onLostFocus:s},o.serial):null,yw=e=>{let{labels:n,state:t,layers:{layer:o,close:s},order:r,toHome:a}=e,i=o?.kind==="position"?o:null,l=()=>s("position");return op(e,i,l)&&i?Rn(np,{labels:n,competencies:ce(t)?.detail.competencies??[],id:i.id,onMove:d=>r.place(i.id,d),onClose:l,onLostFocus:a},i.id):null},kw=e=>{let{labels:n,state:t,layers:o,viewer:s,stop:r,by:a,uses:i,courses:l,actions:d,sheet:u,onSheetClose:m,onSheetReturn:c,panelname:p,toHome:b,questions:f}=e,{layer:h,close:g}=o,{mac:P,rtl:k}=s,E=ce(t)?.detail.competencies.find(({id:M})=>M===t.competency),{access:L,cells:T}=i.state;return xw(ww,{children:[Rn(tp,{labels:n,state:t,menu:h?.kind==="work"?h.menu:null,stop:r,by:a,rtl:k,mac:P,actions:d,onClose:()=>g("work")}),u?Rn(Ec,{labels:n,state:t,nameRef:p,onClose:m,onReturn:c,children:u}):null,h?.kind==="keys"?Rn($d,{labels:n,viewer:s,groups:om(s),where:tm,onClose:()=>g("keys"),onLostFocus:b}):null,h?.kind==="usage"&&E?Rn(nm,{labels:n,rtl:k,competency:E,kind:h.of,kinds:yn(L),withheld:ur(L),scoped:cr(L),counts:Object.fromEntries(yn(L).map(M=>[M,T[M]?.list??null])),onCount:(M,W)=>{i.confirm(M,W),M==="courses"&&l.take(E.id,W.total)},onAccess:i.tell,onClose:()=>g("usage"),onLostFocus:()=>p.current?.focus()},E.id):null,Rn(yw,{...e}),Rn(_w,{...e}),Rn(gw,{...e}),f]})},sp=kw;import{useId as Lw,useRef as Ew}from"react";import{Fragment as Pw,jsx as xe,jsxs as Bn}from"react/jsx-runtime";var Nw=({labels:e,box:n,open:t,listid:o,onPress:s})=>{if(n.form==="loading")return Bn("div",{className:"local-dimensions-hubv2-number","aria-busy":"true",children:[xe("span",{className:"local-dimensions-sk","aria-hidden":"true",children:xe("span",{className:"local-dimensions-sk-block local-dimensions-hubv2-sk-number"})}),xe("span",{className:"local-dimensions-hubv2-number-noun",children:e[`hubv2_usage_${n.kind}`]})]});let r=n.total===1&&!n.partial,a=Bn(Pw,{children:[xe("span",{className:"local-dimensions-hubv2-number-count",children:xe(ja,{labels:e,total:n.total,partial:n.partial})})," ",xe("span",{className:"local-dimensions-hubv2-number-noun",children:e[`hubv2_usage_${n.kind}${r?"_one":""}`]})]});return n.form==="zero"?xe("div",{className:"local-dimensions-hubv2-number",children:a}):n.form==="window"?Bn("button",{type:"button",className:"local-dimensions-hubv2-number local-dimensions-hubv2-number--opens","data-kind":n.kind,"aria-haspopup":"dialog",onClick:s,children:[a,Bn("span",{className:"visually-hidden",children:[", ",e.hubv2_usage_opens]}),xe("i",{className:"fa-regular fa-window-maximize local-dimensions-hubv2-number-icon","aria-hidden":"true"})]}):Bn("button",{type:"button",className:"local-dimensions-hubv2-number local-dimensions-hubv2-number--opens","data-kind":n.kind,"aria-expanded":t,"aria-controls":o,onClick:s,children:[a,xe("i",{className:`fa ${t?"fa-chevron-up":"fa-chevron-down"} local-dimensions-hubv2-number-icon`,"aria-hidden":"true"})]})},Rw=e=>{let{labels:n,state:t,coursecount:o,chosen:s,onChoose:r,onWindow:a,onRetry:i,asrows:l,astable:d,nameRef:u}=e,m=Lw(),c=Ew(null),p=Vd(t,o),b=zd(p,s),f=ur(t.access),h=b?.kind??null,g=Gn(k=>{let E=k.closest("[data-kind]")?.dataset.kind;return(E?c.current?.querySelector(`button[data-kind="${E}"]`):null)??u.current});if(p.length===0&&f.length===1&&f[0]==="hubv2_usage_noaccess")return Bn("section",{className:"local-dimensions-hubv2-sec","data-region":"usage",children:[xe("h4",{className:"local-dimensions-hubv2-sectitle",children:n.hubv2_usage}),xe("p",{className:"local-dimensions-hubv2-subfact",children:n.hubv2_usage_noaccess})]});let P=Object.values(t.cells).some(k=>k.status==="failed");return Bn("section",{ref:c,className:"local-dimensions-hubv2-sec local-dimensions-hubv2-numbersec","data-region":"usage","aria-label":n.hubv2_usage,...g,children:[p.length>0?xe("div",{className:l?"local-dimensions-hubv2-numbers local-dimensions-hubv2-numbers--rows":"local-dimensions-hubv2-numbers",children:p.map(k=>xe(Nw,{labels:n,box:k,open:k.kind===h,listid:`${m}-list`,onPress:()=>{k.form==="window"?a(k.kind):r(k.kind===h?null:k.kind)}},k.kind))}):null,b?Bn("div",{id:`${m}-list`,className:"local-dimensions-hubv2-few","data-region":"usage-list","data-kind":b.kind,children:[b.rows===null?xe(et,{labels:n,lines:Math.min(b.total,Yo)}):null,b.rows!==null&&d?xe(sr,{labels:n,kind:b.kind,rows:b.rows,label:n[`hubv2_usage_${b.kind}`]}):null,b.rows!==null&&!d?xe(xd,{labels:n,kind:b.kind,rows:b.rows}):null,xe("button",{type:"button",className:"btn btn-link btn-sm p-0 text-start",onClick:()=>a(b.kind),children:n.hubv2_usage_seewindow})]}):null,P?Bn("div",{className:"local-dimensions-hubv2-failed",role:"status",children:[xe("p",{className:"mb-0",children:n.hubv2_usage_failed}),xe("button",{type:"button",className:"btn btn-link btn-sm p-0 text-start",onClick:i,children:n.hubv2_insights_retry})]}):null,f.map(k=>xe("p",{className:"text-muted small mb-0",children:n[k]},k)),p.length>0&&cr(t.access)?xe("p",{className:"text-muted small mb-0",children:n.hubv2_usage_scoped}):null]})},rp=Rw;import{useId as Sw}from"react";var ap=(e,n)=>{let t=Xs(n.bgcolor),o=Xs(n.textcolor),s=t&&o?Bc(t,o):null,r=s===null?"":le(e.hubv2_appearance_contrast,{verdict:e[`contrast_${qc(s)}`],ratio:$c(s,2,e["core_langconfig:decsep"])}),a=[{key:"background",label:e.custombgcolor,value:t,colour:t},{key:"text",label:e.customtextcolor,value:o,colour:o},{key:"contrast",label:e.contrast_ratio,value:r,colour:""},{key:"tag1",label:e.hubv2_tag1,value:n.tag1,colour:""},{key:"tag2",label:e.hubv2_tag2,value:n.tag2,colour:""},{key:"type",label:e.hubv2_type,value:n.type,colour:""}].filter(d=>d.value!==""),i=a.filter(d=>d.key==="tag1"||d.key==="tag2"||d.key==="type"),l=t||o;return{value:r||l||i.map(d=>d.value).join(", "),code:r===""&&l!=="",colour:l,lines:a}};import{Fragment as at,jsx as ne,jsxs as me}from"react/jsx-runtime";var es=({labels:e,canhide:n,onClose:t,hideRef:o,actions:s})=>me(at,{children:[n?ne("button",{ref:o,type:"button","data-action":"hide-panel",className:"local-dimensions-hubv2-iconbtn local-dimensions-tip local-dimensions-tip-bottom","aria-label":e.hubv2_panel_hide,"data-dim-tip":e.hubv2_panel_hide,onClick:s.hide,children:ne("i",{className:"fa fa-angles-right local-dimensions-hubv2-chevron","aria-hidden":"true"})}):null,t?ne("button",{type:"button","data-action":"close-sheet",className:"local-dimensions-hubv2-iconbtn local-dimensions-tip local-dimensions-tip-bottom","aria-label":e["core:closebuttontitle"],"data-dim-tip":e["core:closebuttontitle"],onClick:t,children:ne("i",{className:"fa fa-xmark","aria-hidden":"true"})}):null]}),ip=({colour:e})=>e===""?null:ne("span",{className:"local-dimensions-hubv2-swatch","aria-hidden":"true",style:{backgroundColor:e}}),ni=({title:e,value:n,lines:t,open:o,name:s,onFold:r})=>{let a=Sw(),i=me(at,{children:[ne("span",{className:"local-dimensions-hubv2-fold-title",children:e})," ",ne("span",{className:"local-dimensions-hubv2-fold-value",children:n})]});return me("section",{className:"local-dimensions-hubv2-fold","aria-labelledby":`${a}-head`,children:[ne("h4",{id:`${a}-head`,className:"local-dimensions-hubv2-fold-head",children:t.length===0?ne("span",{className:"local-dimensions-hubv2-fold-row",children:i}):me("button",{type:"button",className:"local-dimensions-hubv2-fold-row","aria-expanded":o,"aria-controls":`${a}-body`,onClick:()=>r(s),children:[ne("i",{className:`fa ${o?"fa-chevron-down":"fa-chevron-right"} local-dimensions-hubv2-chevron`,"aria-hidden":"true"}),i]})}),o&&t.length>0?ne("dl",{id:`${a}-body`,className:"local-dimensions-plans-lines",children:t.map(l=>me("div",{children:[ne("dt",{children:l.label}),ne("dd",{children:l.value})]},l.key))}):null]})},ti=({labels:e,count:n,noun:t,off:o=!1,onOpen:s})=>{let r=me(at,{children:[ne("span",{className:"local-dimensions-hubv2-number-count",children:n})," ",ne("span",{className:"local-dimensions-hubv2-number-noun",children:e[n===1?`${t}_one`:t]})]});return s&&n>0?me("button",{type:"button",className:"local-dimensions-hubv2-number local-dimensions-hubv2-number--opens","aria-haspopup":"dialog","aria-disabled":o?!0:void 0,onClick:o?void 0:s,children:[r,me("span",{className:"visually-hidden",children:[", ",e.hubv2_usage_opens]}),ne("i",{className:"fa-regular fa-window-maximize local-dimensions-hubv2-number-icon","aria-hidden":"true"})]}):ne("div",{className:"local-dimensions-hubv2-number",children:r})},Tw=({labels:e,detail:n})=>{let{template:{duedate:t,duedatelong:o,past:s},counts:r}=n,a=s&&r.active>0,i=s?D(a?e.hubplans_late_on:e.hubplans_ended_on,o):o;return me("section",{className:"local-dimensions-hubv2-sec","data-region":"template-due",children:[ne("h4",{className:"local-dimensions-hubv2-sectitle",children:e.managetemplates_duedate}),me("p",{className:`local-dimensions-hubv2-mainfact${a?" local-dimensions-plans-latefact":""}`,children:[a?ne("i",{className:"fa fa-triangle-exclamation me-1","aria-hidden":"true"}):null,t===0?e.managetemplates_duedate_none:i]}),ne("p",{className:"local-dimensions-hubv2-subfact",children:Cc(e,n)})]})},Cw=({labels:e,detail:n,folds:t,actions:o})=>{let{template:s}=n,{value:r,code:a,colour:i,lines:l}=ap(e,{...s,tag1:"",tag2:"",type:""}),d=[s.tag1,s.tag2].filter(c=>c!=="").join(", "),u=s.behaviours.filter(({isdefault:c})=>!c).map(c=>c.value).join(", "),m=c=>({open:t.includes(c),name:c,onFold:o.fold});return me(at,{children:[l.length>0||s.canmanage?ne(ni,{title:e.hubv2_appearance,...m("appearance"),value:l.length===0?e.hubv2_nocolour:me(at,{children:[ne(ip,{colour:i}),ne("bdi",{dir:a?"ltr":void 0,children:r})]}),lines:l.map(c=>({key:c.key,label:c.label,value:c.colour===""?c.value:me(at,{children:[ne(ip,{colour:c.colour}),ne("bdi",{dir:"ltr",children:c.value})]})}))}):null,d!==""||s.canmanage?ne(ni,{title:e.hubplans_tags,...m("tags"),lines:[],value:d===""?e.hubv2_appearance_notset:ne("bdi",{children:d})}):null,s.behaviours.length>0?ne(ni,{title:e.hubplans_behaviour,...m("behaviour"),value:u===""?e["core:default"]:u,lines:s.behaviours.map(c=>({key:c.label,label:c.label,value:c.value}))}):null]})},Aw=e=>{let{labels:n,detail:t,usable:o,asrows:s,nameRef:r,actions:a}=e,{template:i,counts:l}=t,{kind:d,contextname:u,contextpath:m}=i,c=ge("people",En(i,t))==="enabled";return me(at,{children:[me("section",{className:"local-dimensions-hubv2-sec local-dimensions-hubv2-head local-dimensions-hubv2-head--joined",children:[me("div",{className:"local-dimensions-hubv2-head-top",children:[ne("h3",{ref:r,tabIndex:-1,className:"local-dimensions-hubv2-kicker local-dimensions-plans-kicker",children:n.hubplans_about}),ne(es,{...e})]}),me("p",{className:"local-dimensions-hubv2-place local-dimensions-plans-lives",children:[ne("i",{className:`${d==="system"?"fa fa-globe":"fa-regular fa-folder"} me-1`,"aria-hidden":"true"}),me("span",{className:"visually-hidden",children:[n.hubv2_fw_context,": "]}),ne("bdi",{children:d==="system"?n["core:coresystem"]:m||u}),i.idnumber===""?null:me(at,{children:[" \xB7 ",me("span",{className:"visually-hidden",children:[n["core:idnumber"]," "]}),ne("bdi",{children:i.idnumber})]})]})]}),ne("section",{className:"local-dimensions-hubv2-sec local-dimensions-hubv2-numbersec","data-region":"template-numbers","aria-label":n.hubplans_numbers,children:me("div",{className:s?"local-dimensions-hubv2-numbers local-dimensions-hubv2-numbers--rows":"local-dimensions-hubv2-numbers",children:[ne(ti,{labels:n,count:l.active,noun:"hubplans_activeplans",onOpen:null}),ne(ti,{labels:n,count:l.complete,noun:"hubplans_completed",onOpen:null}),ne(ti,{labels:n,count:l.cohorts,noun:"central_plans_countcohorts",off:!o,onOpen:c?()=>a.template("people",i.id):null})]})}),i.visible?null:me("section",{className:"local-dimensions-hubv2-sec","data-region":"template-hidden",children:[ne("h4",{className:"local-dimensions-hubv2-sectitle",children:n.hubv2_fw_visibility}),me("p",{className:"local-dimensions-hubv2-mainfact",children:[ne("i",{className:"fa fa-eye-slash me-1","aria-hidden":"true"}),n.hubplans_hidden]}),ne("p",{className:"local-dimensions-hubv2-subfact",children:n.hubplans_hidden_note})]}),ne(Tw,{labels:n,detail:t}),i.description===""?null:me("section",{className:"local-dimensions-hubv2-sec","data-region":"template-description",children:[ne("h4",{className:"local-dimensions-hubv2-sectitle",children:n.hubv2_description}),ne("div",{className:"local-dimensions-hubv2-description",dangerouslySetInnerHTML:{__html:i.description}})]}),me("section",{className:"local-dimensions-hubv2-sec","data-region":"template-seen",children:[ne("h4",{className:"local-dimensions-hubv2-sectitle",children:n.hubplans_howseen}),ne("p",{className:"local-dimensions-hubv2-mainfact",children:i.displaymode}),i.type===""?null:ne("p",{className:"local-dimensions-hubv2-subfact",children:D(n.hubplans_called,i.type)})]}),ne(Cw,{...e})]})},lp=Aw;import{Fragment as oi,jsx as Ve,jsxs as wn}from"react/jsx-runtime";var Mw=({labels:e,active:n,complete:t,putback:o})=>{let s=[n>0?Q(e,"hubplans_ifleaves_active",n):"",t>0?Q(e,"hubplans_ifleaves_done",t):""].filter(r=>r!=="");return s.length===0?null:wn("section",{className:"local-dimensions-hubv2-sec","data-region":"if-leaves",children:[Ve("h4",{className:"local-dimensions-hubv2-sectitle",children:e.hubplans_ifleaves}),Ve("p",{className:"local-dimensions-plans-effect",children:s.join(" ")}),Ve("p",{className:"local-dimensions-hubv2-subfact",children:e.hubplans_ifleaves_ratings}),o?null:Ve("p",{className:"local-dimensions-hubv2-subfact",children:e.hubplans_remove_forgood})]})},Ow=e=>{let{labels:n,detail:t,at:o,usage:s,list:r,asrows:a,astable:i,nameRef:l,onClose:d,actions:u}=e,{competencies:m,counts:c}=t,{id:p,shortname:b,idnumber:f,frameworkname:h,path:g,canputback:P}=m[o],k=[h,g].filter(E=>E!=="");return wn(oi,{children:[d?Ve("div",{className:"local-dimensions-hubv2-back",children:wn("button",{type:"button",className:"btn btn-link btn-sm","data-action":"about-template",onClick:u.about,children:[Ve("i",{className:"fa fa-arrow-left local-dimensions-hubv2-chevron","aria-hidden":"true"}),Ve("span",{children:n.hubplans_about})]})}):null,wn("section",{className:yn(s.access).length>0?"local-dimensions-hubv2-sec local-dimensions-hubv2-head local-dimensions-hubv2-head--joined":"local-dimensions-hubv2-sec local-dimensions-hubv2-head",children:[wn("div",{className:"local-dimensions-hubv2-head-top",children:[wn("p",{className:"local-dimensions-hubv2-kicker",children:[le(n.hubplans_position,{at:String(o+1),of:String(m.length)}),f===""?null:wn(oi,{children:[" \xB7 ",wn("span",{className:"visually-hidden",children:[n["core:idnumber"]," "]}),Ve("bdi",{children:f})]})]}),Ve(es,{...e})]}),Ve("h3",{ref:l,tabIndex:-1,className:"local-dimensions-hubv2-name",children:b}),k.length===0?null:wn("p",{className:"local-dimensions-hubv2-place local-dimensions-plans-lives",children:[wn("span",{className:"visually-hidden",children:[n.hubv2_path,": "]}),Ve("bdi",{children:k[0]}),k.length>1?wn(oi,{children:[" \u203A ",Ve("bdi",{children:k[1]})]}):null]})]}),Ve(rp,{labels:n,state:s,coursecount:null,chosen:r,onChoose:u.list,onWindow:u.window,onRetry:u.retryUsage,asrows:a,astable:i,nameRef:l}),ge("remove",sn(t,p))==="enabled"?Ve(Mw,{labels:n,active:c.active,complete:c.complete,putback:P}):null]})},up=Ow;import{useId as c2,useState as d2}from"react";import{Fragment as bi,useId as n2,useLayoutEffect as t2,useRef as o2}from"react";import{useLayoutEffect as Hw}from"react";import{jsx as po,jsxs as si}from"react/jsx-runtime";var Iw=(e,n)=>n===null?e.hubv2_drag_withsome:n===0?"":Q(e,"hubv2_drag_with",n),Dw=({labels:e,copy:n,words:t,refused:o,layerRef:s,place:r})=>{let a=n?Iw(e,n.children):"";return Hw(()=>r(),[r,t,a]),si("div",{ref:s,className:"local-dimensions-hubv2-drag","data-region":"drag-layer","aria-hidden":"true",children:[n?si("div",{className:"local-dimensions-hubv2-dragcopy",children:[po("span",{className:n.band.className,style:n.band.style}),po("span",{className:"local-dimensions-hubv2-dragcopy-name",children:n.name}),a?po("span",{className:"local-dimensions-hubv2-dragcopy-with",children:a}):null]}):null,t?po("div",{className:o?"local-dimensions-hubv2-dragwords local-dimensions-hubv2-dragwords--refused":"local-dimensions-hubv2-dragwords",children:t}):null]})},cp=({indent:e,boxed:n})=>si("li",{role:"none","aria-hidden":"true",className:n?"local-dimensions-hubv2-dropline local-dimensions-hubv2-dropline--boxed":"local-dimensions-hubv2-dropline",style:{paddingInlineStart:e},children:[po("span",{className:"local-dimensions-hubv2-dropline-ring"}),po("span",{className:"local-dimensions-hubv2-dropline-rule"})]}),ri=Dw;var dp=100,ns={status:"reading",rows:[],total:0},ai="all",ii="again",bo=(e,{coursecount:n,byrule:t})=>e==="none"||n===null?null:n>0?{kind:"some",count:n}:e==="some"?{kind:"none",words:"hubplans_nocourse_yours",alert:!1}:t?{kind:"none",words:"hubplans_nocourse_rule",alert:!1}:{kind:"none",words:"hubplans_nocourse",alert:!0},mp=({courses:e},n)=>e.map(({id:t,name:o,shortname:s,url:r,hidden:a=!1})=>({id:t,name:o,code:s,url:en(r,n),hidden:a})),Lt=(e,n)=>`${e}/${n}`,ho=e=>Number(e.split("/")[0]),fo=e=>e.includes("/"),vo=(e,{status:n,rows:t,total:o}=ns)=>[...t.map(({id:s})=>Lt(e,s)),...n==="failed"||n==="again"?[Lt(e,ii)]:[],...t.length>0&&o>t.length?[Lt(e,ai)]:[]];import{Fragment as bp,jsx as mn,jsxs as Et}from"react/jsx-runtime";var Kw=3,Fw=({id:e,at:n,of:t,active:o,children:s})=>mn("div",{role:"treeitem","data-key":e,tabIndex:o===e?0:-1,"aria-level":2,"aria-posinset":n,"aria-setsize":t,className:"local-dimensions-plans-course",onClick:r=>{gs(r.target)||r.currentTarget.focus({preventScroll:!0})},children:s}),Ww=({labels:e,course:{name:n,code:t,url:o,hidden:s},twin:r})=>Et(bp,{children:[mn("span",{className:"local-dimensions-plans-coursename",children:mn(to,{labels:e,name:n,url:o,tabIndex:-1})}),r?mn("bdi",{className:"local-dimensions-plans-coursecode",children:t}):null,s?Et("span",{className:"local-dimensions-hubv2-status",children:[mn("i",{className:"fa fa-eye-slash","aria-hidden":"true"}),e.hubv2_links_hidden]}):null]}),Uw=e=>{let{labels:n,competency:{id:t,shortname:o,coursecount:s},list:r=ns,active:a,onAll:i,onRetry:l}=e,{status:d,rows:u}=r,m=$e(d==="reading"&&u.length===0?n.hubv2_usage_loading:"")!=="",c=vo(t,r),p=u.map(({name:b})=>b);return Et("div",{role:"group","data-after":t,"aria-label":D(n.hubplans_courses_open,o),className:"local-dimensions-plans-courses",children:[c.map((b,f)=>{let h=u[f];return Et(Fw,{id:b,at:f+1,of:c.length,active:a,children:[h&&b===Lt(t,h.id)?mn(Ww,{labels:n,course:h,twin:p.filter(g=>g===h.name).length>1}):null,b===Lt(t,ii)?Et(bp,{children:[mn("i",{className:"fa fa-triangle-exclamation local-dimensions-plans-courseslost","aria-hidden":"true"}),mn("span",{children:n.hubplans_courses_failed}),Et("button",{type:"button",tabIndex:-1,className:"local-dimensions-hubv2-quiet","aria-disabled":d==="again"?!0:void 0,onClick:l,children:[d==="again"?mn("span",{className:"spinner-border spinner-border-sm","aria-hidden":"true"}):null,n.hubv2_insights_retry]})]}):null,b===Lt(t,ai)?Et("button",{type:"button",tabIndex:-1,className:"local-dimensions-hubv2-quiet","aria-haspopup":"dialog",onClick:i,children:[n.hubplans_courses_all,mn("i",{className:"fa-regular fa-window-maximize","aria-hidden":"true"})]}):null]},b)}),m?mn("div",{className:"local-dimensions-plans-coursessk local-dimensions-sk","aria-hidden":"true","aria-busy":"true",children:Array.from({length:Math.min(Kw,s??1)},(b,f)=>mn("span",{className:"local-dimensions-sk-block local-dimensions-hubv2-sk-line"},f))}):null]})},pp=Uw;import{useMemo as Xw,useRef as Ap}from"react";import{useEffect as ci,useState as di}from"react";var Bw=.3,$w=.7,qw=16,vp=600,hp=32,fp=10,_p=30,gp=250,Gw=18,kr=2,li=e=>e<Bw?"top":e<$w?"middle":"bottom",yp=(e,n,t,o)=>{if(li(t)!=="bottom")return{gap:null,pointed:{row:n,ratio:t,climb:0}};let s=e&&e.row===n?e:{row:n,inset:o};return{gap:s,pointed:{row:n,ratio:t,climb:s.inset-o}}},kp=(e,n)=>e.filter(t=>t!==n).pop()??null,it=({rows:e,tree:n,source:t},o,s,r)=>{if(o!==0&&ls(n,o,t))return{kind:"refused"};let a=n.branches[o]??{ids:[],total:0},i=a.ids.filter(p=>p!==t),l=a.ids.indexOf(t),d=a.total-(l<0?0:1),u=s==="last"?d:i.indexOf(s??t)+1;if(u===l)return{kind:"same"};let m=e.findIndex(p=>p.key===cs(o)),c=n.branches[o]?d:is(n,o);return{kind:"place",place:s==="last"?{parent:o,position:s,after:i[d-1]??null,before:null}:{parent:o,position:u,after:s,before:i[u]??null},line:r,inside:m<0?null:m,total:c===null?null:c+1}},jw=(e,n,t,o)=>{let{rows:s,tree:r,source:a}=e,{id:i,level:l}=s[n],d=s[n+1]?.level??kr,u=d>l;if(i===a&&(t!=="bottom"||u))return{kind:"same"};if(t==="middle")return it(e,i,"last",null);if(t==="top"){let p=r.nodes[i].parentid,b=r.branches[p].ids;return it(e,p,kp(b.slice(0,b.indexOf(i)),a),{row:n-1,level:l})}if(u)return it(e,i,null,{row:n,level:l+1});let m=Math.min(l,Math.max(d,l-Math.floor(o/qw))),c=[...pt(r,i),i][m-kr];return c===a?{kind:"same"}:it(e,r.nodes[c].parentid,c,{row:n,level:m})},wp=(e,n,t,o)=>{let s={rows:e,tree:n,source:t};if(o==="below")return it(s,0,"last",null);let r=o&&e[o.row];if(!r)return{kind:"none"};let a=li(o.ratio);return r.kind==="competency"?jw(s,o.row,a,o.climb):r.kind==="more"?n.branches[r.id]?it(s,r.id,kp(n.branches[r.id].ids,t),{row:o.row-1,level:r.level}):{kind:"none"}:a==="bottom"?it(s,0,null,{row:0,level:kr}):it(s,0,"last",null)},xp=(e,n,t)=>{let o=e.indexOf(n);if(t===null||o<0)return{kind:"none"};let s=t==="below"?e.length:t.row+(t.ratio<.5?0:1);if(s===o||s===o+1)return{kind:"same"};let r=s>o?s-1:s;return{kind:"place",place:{parent:0,position:r,after:e[s-1]??null,before:e[s]??null},line:{row:s-1,level:kr},inside:null,total:e.length}};var Lp=(e,n,t,o)=>{let s=o===null||o==="below"?void 0:e[o.row];return!s||o===null||o==="below"||s.kind==="framework"||ls(n,s.id,t)?null:s.kind==="more"?{kind:"more",parent:s.id}:s.expandable&&!s.expanded&&li(o.ratio)==="middle"?{kind:"open",parent:s.id}:null},ui=(e,n,t)=>{let o=n+hp-e,s=e-(t-hp);return o<=0&&s<=0?0:o>s?-fp:fp},Ep=(e,n,t,o)=>{let s=ui(n,t,o);return s!==0&&(s>0?n-e.high:e.low-n)>=Gw};var Np=(e,n,t,o,s)=>{let r=[e+n,e-n-t];return(s?r.reverse():r).find(i=>i>=0&&i+t<=o)??Math.max(0,Math.min(r[0],o-t))},Rp=(e,n,t,o)=>({left:Np(e.x,14,n.width,t.width,o),top:Np(e.y,10,n.height,t.height,!1)});var mi=200,Sp=e=>{let n=e.getBoundingClientRect();return{top:Math.max(0,n.top),bottom:Math.min(window.innerHeight,n.bottom)}},Vw=(e,n)=>{let t=0,o=e.children.length;for(;t<o;){let s=Math.floor((t+o)/2);e.children[s].getBoundingClientRect().bottom>n?o=s:t=s+1}return e.children[t]??null},zw=(e,{x:n,y:t},o)=>{let s=e.getBoundingClientRect(),r=Sp(e);if(n<s.left||n>s.right||t<r.top||t>r.bottom)return null;let a=Vw(e,t);if(!a)return"below";let{key:i=a.dataset.after,after:l}=a.dataset;if(i===void 0)return null;let d=a.getBoundingClientRect();return{key:i,ratio:l?1:Math.max(0,(t-d.top)/d.height),inset:o?s.right-n:n-s.left}},Yw=()=>{let e=n=>{n.preventDefault(),n.stopPropagation()};document.addEventListener("click",e,!0),window.setTimeout(()=>document.removeEventListener("click",e,!0),0)},Tp=(e,n)=>e.flat?e.flat.findIndex(t=>String(t)===n):e.rows.findIndex(t=>t.key===n),Pp=(e,n)=>Tp(e,e.flat?String(n):No(n))>=0,Qw=(e,n,t)=>e.flat?xp(e.flat,n,t):wp(e.rows,e.tree,n,t),Cp=(e,n,t,o,s)=>{let[r,a]=di(null),[i,l]=di(null),[d]=di(()=>{let p="none",b={id:0,pointerid:0,x:0,y:0,at:0},f={x:0,y:0},h=!1,g=null,P={kind:"none"},k=0,E=0,L=0,T={high:0,low:0},M=null,W=null,v={on:"",timer:0},w=[],N=()=>t.current,C=F=>{f={x:F.clientX,y:F.clientY},T={high:Math.min(T.high,f.y),low:Math.max(T.low,f.y)},W&&!Mo(W,f)&&(W.left=!0)},H=()=>{let F=n.current;if(F){let q={width:F.offsetWidth,height:F.offsetHeight},X={width:window.innerWidth,height:window.innerHeight},{left:re,top:Y}=Rp(f,q,X,N().rtl);F.style.left=`${re}px`,F.style.top=`${Y}px`}},S=()=>{window.clearTimeout(k),window.clearTimeout(v.timer),window.clearTimeout(E),k=0,E=0,v={on:"",timer:0},l(null),p==="dragging"&&(a(null),e.current?.hasPointerCapture?.(b.pointerid)&&e.current.releasePointerCapture(b.pointerid),N().ended())},_=()=>{S(),p="none",w.forEach(([F,q])=>document.removeEventListener(F,q,!0))},R=()=>{S(),p="spent"},x=F=>{let q=N();if(q.flat)return;let X=Lp(q.rows,q.tree,b.id,F),re=X?`${X.kind} ${X.parent}`:"";re!==v.on&&(window.clearTimeout(v.timer),v={on:re,timer:X?window.setTimeout(()=>{let Y=N();Y.flat||Y[X.kind](X.parent)},vp):0})},O=()=>{let F=e.current?zw(e.current,f,N().rtl):null,q=F===null||F==="below"?-1:Tp(N(),F.key),X=F==="below"?F:null;F!==null&&F!=="below"&&q>=0?{gap:g,pointed:X}=yp(g,q,F.ratio,F.inset):g=null;let re=Qw(N(),b.id,X);JSON.stringify(re)!==JSON.stringify(P)&&(P=re,a({id:b.id,target:P})),x(X)},K=()=>{let F=e.current;if(!F)return;let q=Os(F),{left:X,right:re}=F.getBoundingClientRect(),{top:Y,bottom:ae}=q===la()?{top:0,bottom:window.innerHeight}:Sp(q),Ie=ui(f.y,Y,ae);L=f.x<X||f.x>re||!Ep(T,f.y,Y,ae)?0:Ie;let Fe=()=>{q.scrollBy({top:L,behavior:"instant"}),O(),E=window.setTimeout(Fe,_p)};L===0?(window.clearTimeout(E),E=0):E===0&&(E=window.setTimeout(Fe,gp))},A=()=>{O(),K(),H()},y=()=>{k=0;let F=N().bar();if(F==="silent"||!e.current||!Pp(N(),b.id)){_();return}if(F!==null){p="barred",M=F,l(F);return}p="dragging",g=null,P={kind:"none"},e.current.setPointerCapture?.(b.pointerid),N().began(b.id),a({id:b.id,target:P}),A()},I=F=>{if(F.pointerId===b.pointerid){if(F.buttons!==1){p==="dragging"&&F.buttons%2===1?R():(p!=="spent"||F.buttons%2===0)&&_();return}if(C(F),p==="dragging")A();else if(p==="barred")H();else if(p==="pressed"&&k===0){h=h||!Mo(b,f);let q=mi-(F.timeStamp-b.at);h&&q<=0?y():h&&(k=window.setTimeout(y,q))}}},U=F=>{if(F.pointerId!==b.pointerid)return;let{id:q}=b,X=p,re=F.timeStamp-b.at<mi;X==="dragging"&&(C(F),O());let Y=W!==null&&(!W.left||F.timeStamp-W.at<mi),ae=P;_(),!(X==="barred"||X==="pressed"&&!h)&&(Yw(),!Y&&(X==="pressed"||X==="dragging"&&(re||ae.kind==="same")?N().select(q):X==="dragging"&&ae.kind==="place"&&N().drop(q,ae.place)))},$=()=>_(),G=()=>{p==="dragging"&&R()},V=F=>{if(p==="barred"&&F.key==="Escape"){R(),M==="moves"&&(F.stopPropagation(),F.preventDefault());return}p==="dragging"&&(F.stopPropagation(),!F.ctrlKey&&!F.metaKey&&F.preventDefault(),F.key==="Escape"&&(R(),N().cancelled()))},Z=F=>{(p==="dragging"||p==="spent")&&(F.preventDefault(),F.stopPropagation())},te=()=>{p==="dragging"&&O()};return w.push(["pointermove",I],["pointerup",U],["pointercancel",$],["lostpointercapture",G],["keydown",V],["contextmenu",Z],["scroll",te]),{place:H,stop:_,active:()=>p==="dragging",press:(F,q)=>{q.pointerType!=="mouse"||q.button!==0||q.ctrlKey||q.metaKey||q.shiftKey||q.altKey||gs(q.target)||N().bar()==="silent"||(_(),p="pressed",h=!1,W=null,f={x:q.clientX,y:q.clientY},T={high:f.y,low:f.y},b={id:F,pointerid:q.pointerId,...f,at:q.timeStamp},w.forEach(([X,re])=>document.addEventListener(X,re,!0)))},freed:()=>{p==="barred"&&(l(null),W={...f,at:performance.now(),left:!1},y())},redrawn:()=>{p==="dragging"&&(Pp(N(),b.id)?O():R())}}});ci(()=>d.redrawn(),[d,o]),ci(()=>{s||d.freed()},[d,s]),ci(()=>()=>d.stop(),[d]);let{active:u,press:m,place:c}=d;return{dragged:r,barred:i,active:u,press:m,place:c}};import{jsx as Mp}from"react/jsx-runtime";var Op=({plans:e,order:n,working:t,covered:o,say:s})=>{let r=()=>e.laneOf(e.now().detail.id).busy();return{covered:o,say:s,held:r,working:t&&r(),place:n.place}},Jw=()=>{},Zw=[],e2=(e,n)=>n.kind==="place"?le(e.hubplans_drag_at,{at:String(Number(n.place.position)+1),of:String(n.total)}):"",Hp=({labels:e,drawn:n,pane:t,rtl:o,order:s,by:r,describe:a})=>{let{detail:i,waiting:l}=n,{competencies:d}=i,u=Xw(()=>l?Zw:d.map(({id:E})=>E),[l,d]),m=u.length>0&&ge("movedown",sn(i,u[0],r))==="enabled",c=Ap(null),p=Ap(null),{dragged:b,barred:f,press:h,place:g}=Cp(t,c,p,u,s.working);p.current={flat:u,rtl:o,bar:()=>!m||s.covered()?"silent":s.held()?"moves":null,began:E=>{s.say(""),t.current?.querySelector(`[data-key="${E}"]`)?.focus({preventScroll:!0})},ended:Jw,select:a,drop:(E,L)=>{!s.covered()&&!s.held()&&s.place(E,{after:L.after??0,before:L.before})},cancelled:()=>s.say(e.hubv2_movecancelled)};let P=d.find(({id:E})=>E===b?.id),k=()=>b&&P?Mp(ri,{labels:e,layerRef:c,place:g,refused:!1,copy:{name:P.shortname,band:Fn(P.bgcolor),children:0},words:e2(e,b.target)}):f?Mp(ri,{labels:e,layerRef:c,place:g,refused:!1,copy:null,words:e.hubv2_moving}):null;return{dragged:b?.id??null,line:b?.target.kind==="place"?b.target.line?.row??null:null,offered:m,press:h,layer:k()}};var Ip=(e,n)=>{let t=new Map;return e.forEach(o=>t.set(n(o),[...t.get(n(o))??[],o])),[...t.values()]},pi=e=>Ip(e,({frameworkid:n})=>n).map(n=>{let t=Ip(n,({parentid:r,path:a})=>a===""?0:r).map(r=>({parentid:r[0].path===""?0:r[0].parentid,path:r[0].path,rows:r})),[{frameworkid:o,frameworkname:s}]=n;return{frameworkid:o,name:s,count:n.length,parts:[...t.filter(({parentid:r})=>r===0),...t.filter(({parentid:r})=>r!==0)]}}),Dp=(e,n)=>n==="plan"?e:pi(e).flatMap(({parts:t})=>t.flatMap(({rows:o})=>o));import{Fragment as Fp,jsx as $n,jsxs as Nt}from"react/jsx-runtime";var Kp=8,s2="0.5rem",r2={still:"local-dimensions-plans-rows",dragging:"local-dimensions-plans-rows local-dimensions-plans-rows--dragging"},a2=({structure:{name:e,count:n,parts:t},row:o})=>{let s=n2(),r=a=>a.map(i=>$n(bi,{children:o(i)},i.id));return Nt("div",{role:"group","aria-labelledby":s,className:"local-dimensions-plans-structure",children:[Nt("div",{id:s,className:"local-dimensions-plans-structurename",children:[$n("bdi",{children:e})," ",$n("span",{className:"local-dimensions-hubv2-count",children:n})]}),t.map(({parentid:a,path:i,rows:l})=>i===""?$n(bi,{children:r(l)},a):Nt("div",{role:"group","aria-labelledby":`${s}-${a}`,children:[$n("div",{id:`${s}-${a}`,className:"local-dimensions-plans-structurepath",title:i,children:i}),r(l)]},a))]})},i2=e=>{let{labels:n,state:t,plans:o,stop:s,pane:r,menu:a,coarse:i,stacked:l,rtl:d,actions:u,order:m,by:c,courses:p,onGoing:b,drawn:f}=e,{detail:h,waiting:g}=f,P=hm(h.competencies),k=(_,R)=>{!g&&ge(_,sn(h,R,c))==="enabled"&&u.competency(_,R)},E=_=>{g||o.describe(_)},L=Hp({labels:n,drawn:f,pane:r,rtl:d,order:m,by:c,describe:E}),T=L.dragged!==null,M=$n(cp,{indent:s2,boxed:!1}),W=(_,R,x)=>{g||u.menu({kind:"competency",id:_,anchor:R,...x?{at:x}:{}})},v=_=>p.opened.includes(_.id)&&bo(h.courseaccess,_)?.kind==="some",w=(_,R)=>{let x=ho(R),O=h.competencies.find(A=>A.id===x),K=O!==void 0&&v(O);_==="back"?fo(R)?s.focus(String(x)):K?p.toggle(x,!1):u.out():K?vo(x,p.lists[x]).slice(0,1).forEach(s.focus):O&&!g&&bo(h.courseaccess,O)?.kind==="some"&&p.toggle(x,!0)},N=_=>{let R=_.target.closest('[role="treeitem"]'),x=R?.dataset.key??"",O=Qt(_,fo(x)?"courses":"competencies",d);if(!R||O==="undo"||O==="keys")return;if(O===null){s.walk(_);return}_.preventDefault();let K=Number(x);O==="courses"||O==="back"?w(O,x):O==="follow"?R.querySelector("a[href], button")?.click():O==="select"?E(K):O==="menu"?W(K,R):O==="out"?(_.key==="Escape"&&(_.stopPropagation(),o.describe(null)),u.out()):O!=="held"&&O!=="into"&&(c==="structure"&&js.includes(O)&&!_.repeat&&ge(O,sn(h,K,c))==="disabled"&&u.notinplan(),k(O,K))},C=o2(c);t2(()=>{let _=r.current;if(C.current===c||!_)return;C.current=c;let R=[..._.querySelectorAll('[role="treeitem"]')].find(({dataset:x})=>x.key===s.active);if(R){let[x,O]=[_.getBoundingClientRect(),R.getBoundingClientRect()];_.scrollTop+=Math.min(0,O.top-x.top-Kp)||Math.max(0,O.bottom-x.bottom+Kp)}},[c,r,s.active]);let H=(_,R)=>{let{id:x}=_,O=bo(h.courseaccess,_),K=v(_);return Nt(Fp,{children:[$n(fm,{labels:n,competency:_,foreign:R,item:sn(h,x,c),selected:t.competency===x,active:s.active===String(x),usable:!g,menuopen:a?.kind==="competency"&&a.id===x,coarse:i,stacked:l,rtl:d,grips:L.offered,dragging:T,inhand:L.dragged===x,onGrab:L.press,end:O,open:K,onPress:E,onDouble:()=>k(Yn.competencies,x),onContext:(A,y)=>{y.preventDefault();let{left:I,top:U}=y.currentTarget.getBoundingClientRect();y.currentTarget.focus({preventScroll:!0}),W(A,y.currentTarget,{x:y.clientX-I,y:y.clientY-U})},onTool:(A,y,I)=>{I.currentTarget.closest('[role="treeitem"]')?.focus({preventScroll:!0}),y==="menu"?W(A,I.currentTarget):(y==="remove"&&b(I),k(y,A))},onEnd:(A,y)=>{y.currentTarget.parentElement?.focus({preventScroll:!0}),O?.kind==="none"?k("links",A):g||p.toggle(A)}}),K?$n(pp,{labels:n,competency:_,list:p.lists[x],active:s.active,onRetry:()=>p.retry(x),onAll:()=>{g||u.uses(x)}}):null]})},S=Nt("div",{ref:r,role:"tree","aria-label":D(n.hubplans_competencies,h.template.shortname),className:r2[T?"dragging":"still"],onFocus:s.onFocus,onBlur:s.onBlur,onKeyDown:N,children:[L.line===-1?M:null,c==="plan"?h.competencies.map((_,R)=>Nt(bi,{children:[H(_,_.frameworkid!==P),L.line===R?M:null]},_.id)):pi(h.competencies).map(_=>$n(a2,{structure:_,row:R=>H(R,!1)},_.frameworkid))]});return Nt(Fp,{children:[S,L.layer]})},Wp=i2;import{jsx as Up}from"react/jsx-runtime";var l2=[{by:"plan",label:"hubplans_order_plan"},{by:"structure",label:"hubplans_order_structure"}],u2=({labels:e,by:n,onBy:t})=>Up("div",{className:"local-dimensions-central-viewswitch local-dimensions-plans-order",role:"group","aria-label":e.hubplans_order,"data-by":n,children:l2.map(o=>Up("button",{type:"button",className:"local-dimensions-central-viewswitch-cell","data-by":o.by,"data-word":e[o.label],"aria-pressed":o.by===n,onClick:()=>t(o.by),children:e[o.label]},o.by))}),Bp=u2;import{Fragment as hi,jsx as oe,jsxs as pe}from"react/jsx-runtime";var fi=({detail:{id:e,status:n}})=>{let[t,o]=d2(se),s=n==="failed"||n==="reading"&&t===e?e:se;return s!==t&&o(s),s!==se},$p=({labels:e,onBack:n})=>oe("button",{type:"button","data-action":"back-to-list",className:"local-dimensions-hubv2-iconbtn","aria-label":e.hubplans_back,onClick:n,children:oe("i",{className:"fa fa-arrow-left local-dimensions-hubv2-chevron","aria-hidden":"true"})}),m2=()=>pe("div",{className:"local-dimensions-plans-worksk local-dimensions-sk","aria-hidden":"true","aria-busy":"true",children:[oe("span",{className:"local-dimensions-sk-block local-dimensions-hubv2-sk-line"}),oe("span",{className:"local-dimensions-sk-block local-dimensions-hubv2-sk-line"}),Array.from({length:5},(e,n)=>pe("span",{className:"local-dimensions-plans-workskrow",children:[oe("span",{className:"local-dimensions-sk-block local-dimensions-hubv2-sk-mark"}),oe("span",{className:"local-dimensions-sk-block local-dimensions-hubv2-sk-line"})]},n))]}),p2=({labels:e,asking:n,onRetry:t})=>pe("div",{className:"local-dimensions-hubv2-oempty","data-region":"template-failed",children:[oe("span",{className:"local-dimensions-hubv2-oempty-icon local-dimensions-hubv2-oempty-icon--warning","aria-hidden":"true",children:oe("i",{className:"fa fa-triangle-exclamation"})}),pe("div",{className:"local-dimensions-hubv2-emptysaid",role:"alert",children:[oe("p",{className:"local-dimensions-hubv2-oempty-title",children:e.hubplans_templatefailed}),oe("p",{className:"local-dimensions-hubv2-oempty-text",children:e.hubplans_failed_text})]}),pe("button",{type:"button",className:"btn btn-outline-secondary","aria-disabled":n?!0:void 0,onClick:n?void 0:t,children:[n?oe("span",{className:"spinner-border spinner-border-sm me-1","aria-hidden":"true"}):oe("i",{className:"fa fa-rotate-right me-1","aria-hidden":"true"}),e.hubv2_insights_retry]})]}),b2=({labels:e,drawn:{detail:n,busy:t}})=>{let{template:{visible:o,past:s},counts:r}=n,a=s&&r.active>0;return o&&!s&&!t?null:pe("span",{className:"local-dimensions-plans-statuses",children:[o?null:pe("span",{className:"local-dimensions-hubv2-status",children:[oe("i",{className:"fa fa-eye-slash","aria-hidden":"true"}),e.hubplans_hidden]}),s&&!a?oe("span",{className:"local-dimensions-hubv2-status",children:e.hubplans_ended_label}):null,a?pe("span",{className:"local-dimensions-hubv2-status local-dimensions-hubv2-status--warning",children:[oe("i",{className:"fa fa-triangle-exclamation","aria-hidden":"true"}),e.hubplans_late_label]}):null,t?oe("span",{className:"spinner-border spinner-border-sm","aria-hidden":"true"}):null]})},h2=e=>{let{labels:n,plans:t,name:o,menu:s,stacked:r,actions:a,drawn:i,item:l,run:d,titleid:u}=e,{detail:{template:m},waiting:c}=i,p=Fn(m.bgcolor),b=D(n.hubv2_actionsof,m.shortname);return pe("div",{className:"local-dimensions-plans-title",children:[pe("div",{className:"local-dimensions-plans-titlehead",children:[r?oe($p,{labels:n,onBack:a.out}):null,p.style?oe("span",{className:`${p.className} local-dimensions-plans-tband`,style:p.style,"aria-hidden":"true"}):null,pe("div",{className:"local-dimensions-plans-titlewords",children:[oe("h3",{ref:o,id:u,tabIndex:-1,className:"local-dimensions-plans-tname",onClick:()=>{c||t.describe(null)},children:m.shortname}),oe(b2,{labels:n,drawn:i})]})]}),pe("div",{className:"local-dimensions-plans-titletools",children:[!r&&ge("edit",l)==="enabled"?pe("button",{type:"button",className:"btn btn-outline-secondary btn-sm","data-action":"edit-template","aria-disabled":c?!0:void 0,onClick:()=>d("edit"),children:[oe("i",{className:"fa fa-pen me-1","aria-hidden":"true"}),n.hubplans_edit]}):null,vn(n,l).length>0?oe("button",{type:"button","data-action":"template-menu",className:"local-dimensions-hubv2-iconbtn local-dimensions-tip local-dimensions-tip-bottom","aria-label":b,"data-dim-tip":n.hubv2_moreactions,"aria-haspopup":"menu","aria-expanded":s?.kind==="template"&&s.id===m.id,"aria-disabled":c?!0:void 0,onClick:f=>{c||a.menu({kind:"template",id:m.id,anchor:f.currentTarget})},children:oe("i",{className:"fa fa-ellipsis-vertical","aria-hidden":"true"})}):null]})]})},f2=({labels:e,drawn:{detail:{competencies:{length:n}},waiting:t},item:o,run:s,by:r,onBy:a})=>pe(hi,{children:[pe("div",{className:"local-dimensions-plans-heading",children:[pe("h4",{className:"local-dimensions-plans-headingwords",children:[e["core_competency:competencies"]," ",oe("span",{className:"local-dimensions-hubv2-count",children:n})]}),ge("people",o)==="enabled"?pe("button",{type:"button",className:"local-dimensions-hubv2-quiet","data-action":"people","aria-haspopup":"dialog","aria-disabled":t?!0:void 0,onClick:()=>s("people"),children:[e.hubplans_people,oe("i",{className:"fa-regular fa-window-maximize","aria-hidden":"true"})]}):null]}),n>1||n>0&&ge("addcompetencies",o)==="enabled"?pe("div",{className:"local-dimensions-plans-adds",children:[n>1?oe(Bp,{labels:e,by:r,onBy:a}):null,ge("addcompetencies",o)==="enabled"?pe("button",{type:"button",className:"btn btn-outline-secondary btn-sm","data-action":"add-competencies","aria-haspopup":"dialog","aria-disabled":t?!0:void 0,onClick:()=>s("addcompetencies"),children:[oe("i",{className:"fa fa-plus me-1","aria-hidden":"true"}),e.hubplans_add]}):null]}):null]}),v2=({labels:e,drawn:{waiting:n},item:t,run:o})=>pe("div",{className:"local-dimensions-hubv2-oempty","data-region":"template-empty",children:[oe("span",{className:"local-dimensions-hubv2-oempty-icon","aria-hidden":"true",children:oe("i",{className:"fa fa-list-check"})}),oe("p",{className:"local-dimensions-hubv2-oempty-title",children:e.central_plans_nocompetencies}),ge("addcompetencies",t)==="enabled"?pe("button",{type:"button",className:"btn btn-primary","data-action":"add-competencies","aria-haspopup":"dialog","aria-disabled":n?!0:void 0,onClick:()=>o("addcompetencies"),children:[oe("i",{className:"fa fa-plus me-1","aria-hidden":"true"}),e.hubplans_addcompetencies]}):null]}),_2=e=>{let{labels:n,state:t,plans:o,name:s,stacked:r,actions:a}=e,i=c2(),l=ce(t),d=fi(t),u=t.detail.status==="reading"||!l&&!d&&t.list.status==="reading",m=$e(u?n.hubplans_loading:""),c=Gn(h=>h.closest('[role="treeitem"]')?null:s.current),p=l&&!(l.waiting&&(d||r))?l:null,b=h=>{p&&!p.waiting&&a.template(h,p.detail.template.id)},f=p&&{...e,drawn:p,item:En(p.detail.template,p.detail),run:b};return pe("section",{className:"local-dimensions-plans-work","data-region":"template","aria-busy":m!==""&&p?!0:void 0,...f?{"aria-labelledby":i}:{"aria-label":n.hubplans_about},...c,children:[oe("p",{className:"visually-hidden",role:"status",children:m}),f?pe(hi,{children:[oe(h2,{...f,titleid:i}),d?pe("div",{className:"local-dimensions-hubv2-failed local-dimensions-plans-stale",role:"status",children:[oe("p",{className:"mb-0",children:n.hubplans_templatefailed}),oe("button",{type:"button",className:"local-dimensions-hubv2-quiet",onClick:o.retry,children:n.hubv2_insights_retry})]}):null,oe(f2,{...f}),p.detail.competencies.length>0?oe(Wp,{...f}):oe(v2,{...f})]}):pe(hi,{children:[r?oe("div",{className:"local-dimensions-plans-titlehead local-dimensions-plans-titlealone",children:oe($p,{labels:n,onBack:a.out})}):null,d?oe(p2,{labels:n,asking:u,onRetry:o.retry}):null,u&&!d?oe(m2,{}):null]})]})},qp=_2;import{Fragment as k2,jsx as pn,jsxs as wr}from"react/jsx-runtime";var vi="local-dimensions-plans-panel",Gp=({labels:e,buttonRef:n,onShow:t})=>pn("div",{className:"local-dimensions-hubv2-rail",children:pn("button",{ref:n,type:"button","data-action":"show-panel",className:"local-dimensions-hubv2-iconbtn local-dimensions-tip local-dimensions-tip-bottom","aria-label":e.hubv2_panel_show,"data-dim-tip":e.hubv2_panel_show,onClick:t,children:pn("i",{className:"fa fa-angles-left local-dimensions-hubv2-chevron","aria-hidden":"true"})})}),g2=e=>{let{labels:n,state:t,nameRef:o}=e;return wr(k2,{children:[pn("div",{className:"local-dimensions-hubv2-sec local-dimensions-hubv2-head local-dimensions-hubv2-head--joined",children:wr("div",{className:"local-dimensions-hubv2-head-top",children:[pn("h3",{ref:o,tabIndex:-1,className:"local-dimensions-hubv2-kicker local-dimensions-plans-kicker",children:n.hubplans_about}),pn(es,{...e})]})}),t.detail.status==="reading"||t.list.status==="reading"?wr("div",{className:"local-dimensions-plans-panelsk local-dimensions-sk","aria-hidden":"true","aria-busy":"true",children:[pn("span",{className:"local-dimensions-sk-block local-dimensions-hubv2-sk-line"}),pn("span",{className:"local-dimensions-sk-block"}),pn("span",{className:"local-dimensions-sk-block local-dimensions-hubv2-sk-line"})]}):null]})},y2=e=>{let{labels:n,state:t}=e,o=ce(t),s=fi(t),r=o&&!(o.waiting&&s)?o.detail:null,a=r?.competencies.findIndex(({id:i})=>i===t.competency)??-1;return wr("aside",{id:vi,className:"local-dimensions-hubv2-panel","data-region":"panel","aria-label":r?.competencies[a]?.shortname??r?.template.shortname??n.hubplans_about,children:[r&&a>=0?pn(up,{...e,detail:r,at:a}):null,r&&a<0?pn(lp,{...e,detail:r,usable:!o?.waiting}):null,r?null:pn(g2,{...e})]})},jp=y2;var Vp=({template:e,uses:n,panes:t,folds:o,keep:s,layers:r,plans:a})=>({template:e,retryUsage:n.retry,hide:()=>t.hide("button"),fold:i=>s({folds:ku(o,i)}),list:i=>s({list:i}),window:i=>r.open({kind:"usage",of:i}),about:()=>a.describe(null)});import{useCallback as zp,useId as w2,useRef as Yp,useState as x2}from"react";import{jsx as _i,jsxs as E2}from"react/jsx-runtime";var Qp=({managestemplates:e,contextid:n})=>e===!0&&n!==void 0,L2=async({sitecontextid:e,offershidden:n})=>{if(e!==null)return"ask";let t=await z("categories",To("",n)).catch(()=>null),o=(t??[]).filter(Qp);return t===null||t.length>=bt||o.length>1?"ask":o[0]?.contextid??"none"},Xp=e=>{let{labels:n,sitecontextid:t,offershidden:o,rtl:s}=e,[r,a]=x2(null),i=w2(),l=Yp({host:e,asked:r});l.current={host:e,asked:r};let d=Yp(!1),u=zp(()=>a(null),[]),m=zp((f,h)=>{let{host:g,asked:P}=l.current;if(!d.current){if(P!==null){a(null);return}if(h.focus(),g.scope.kind!=="whole"){g.onPlace(f,Me(g.scope));return}d.current=!0,L2(g).then(k=>{if(d.current=!1,!h.isConnected||!Ye(h,document.activeElement))return null;let{onAsk:E,onPlace:L,onNowhere:T}=l.current.host;return k==="ask"?(E(),a({what:f,button:h})):k==="none"?T():L(f,k),null}).catch(B)}},[]),c=f=>{let h=f.type==="system"?t:f.category.contextid;a(null),r?.button.focus(),r&&h!==null&&h!==void 0&&e.onPlace(r.what,h)},b=r?_i(_s,{labels:n,context:{type:"coursecat",id:0,name:"",path:"",hidden:!1,locked:!1,needscategory:!0,cansystem:t!==null,offershidden:o},id:i,anchor:r.button,rtl:s,noun:"templates",offers:Qp,title:`${n.hubplans_new_where} ${n.hubplans_new_where_note}`,intro:E2("div",{className:"local-dimensions-plans-where","aria-hidden":"true",children:[_i("p",{className:"local-dimensions-plans-wheretitle",children:n.hubplans_new_where}),_i("p",{className:"local-dimensions-plans-wherenote",children:n.hubplans_new_where_note})]}),onClose:u,onChoose:c}):null;return{ask:m,open:r!==null,close:u,layer:b}};import{useEffect as N2,useId as yi,useRef as gi,useState as Jp}from"react";import{Fragment as P2,jsx as be,jsxs as Rt}from"react/jsx-runtime";var Zp=({title:e,hits:n,word:t,onChoose:o})=>{let s=yi();return n.length===0?null:Rt(P2,{children:[be("p",{id:s,className:"local-dimensions-plans-hitshead",children:e}),be("ul",{"aria-labelledby":s,className:"list-unstyled mb-0",children:n.map(r=>be("li",{children:Rt("button",{type:"button",className:"local-dimensions-hubv2-search-hit local-dimensions-plans-hit",onClick:a=>o(r,a.detail===0),children:[be(wa,{colour:r.colour}),be("bdi",{className:"local-dimensions-plans-hitname",children:r.name}),r.hidden?Rt("span",{className:"local-dimensions-hubv2-status",children:[be("i",{className:"fa fa-eye-slash","aria-hidden":"true"}),t]}):null,r.note?be("bdi",{className:"local-dimensions-plans-hitnote",children:r.note}):null]})},r.key))})]})},eb=({templates:e,moretemplates:n,competencies:t,morecompetencies:o})=>e.length+n+t.length+o,R2=e=>{let{labels:n,asked:t,fieldRef:o,onTemplate:s,onCompetency:r,onShowHidden:a,done:i}=e,[l,d]=Jp(""),[u,m]=Jp(!1),c=yi(),p=yi(),b=gi(null),f=gi(null),h=Gm(t,l),{status:g,found:P}=h,k=g==="waiting",E=$e(k?n.hubv2_search_waiting:""),L=u&&g!=="idle",T=()=>{m(!1),h.leave()},M=gi(T);M.current=T,N2(()=>{if(!L)return;let A=y=>{b.current?.contains(y.target)||M.current()};return document.addEventListener("pointerdown",A,!0),()=>document.removeEventListener("pointerdown",A,!0)},[L]);let W=()=>document.getElementById(c)?.focus(),v=(A,y)=>{y&&W(),T(),i?.(),A.kind==="template"?s(A.of.id):r({id:A.of.id,name:A.of.shortname})},w=A=>(A?.templates??[]).map(y=>({key:`t${y.id}`,name:y.shortname,note:y.idnumber,colour:y.bgcolor,hidden:!y.visible,of:y,kind:"template"})),N=A=>(A?.competencies??[]).map(y=>({key:`c${y.id}`,name:y.shortname,note:Q(n,"hubplans_count",y.templatecount),colour:y.bgcolor,hidden:!1,of:y,kind:"competency"})),C=A=>{A.key==="Escape"&&L?(A.preventDefault(),A.stopPropagation(),T()):A.key==="ArrowDown"&&L?(A.preventDefault(),f.current?.querySelector("button")?.focus()):A.key==="Enter"&&(A.preventDefault(),Be(A)||h.enter(y=>{let I=[...w(y),...N(y)][0];I&&v(I,!1)}))},H=A=>{if(Be(A))return;let y=[...f.current?.querySelectorAll("button")??[]],I=y.indexOf(document.activeElement);if(A.key==="ArrowDown"||A.key==="ArrowUp"){A.preventDefault();let U=A.key==="ArrowDown"?Math.min(I+1,y.length-1):I-1;(U<0?document.getElementById(c):y[U])?.focus()}else A.key==="Escape"&&(A.preventDefault(),A.stopPropagation(),W(),T())},S=A=>{A.relatedTarget&&!b.current?.contains(A.relatedTarget)&&T()},_=P?[...P.moretemplates>0?[Q(n,"hubplans_count",P.moretemplates)]:[],...P.morecompetencies>0?[Q(n,"hubv2_competencies",P.morecompetencies)]:[]].join(", "):"",R=P&&!t.withhidden?P.hiddenmatching:0,x=g==="found"&&P!==null&&eb(P)===0,O=()=>k?E:g==="failed"?n.hubv2_search_failed:g==="found"&&P?[Q(n,"hubv2_searchresults",eb(P)),...R>0?[Q(n,"hubplans_search_hidden",R)]:[]].join(", "):"",K=(A,y,I,U)=>Rt("div",{className:"local-dimensions-hubv2-oempty","data-region":"search-empty",children:[be("span",{className:"local-dimensions-hubv2-oempty-icon","aria-hidden":"true",children:be("i",{className:`fa ${A}`})}),be("p",{className:"local-dimensions-hubv2-oempty-title",children:y}),x?be("p",{className:"local-dimensions-hubv2-oempty-text",children:n.hubv2_search_nonehelp}):null,be("button",{type:"button",className:"btn btn-sm btn-outline-secondary",onClick:()=>{W(),U()},children:I})]});return Rt("div",{ref:b,className:"local-dimensions-hubv2-search",onBlur:S,children:[be("label",{className:"visually-hidden",htmlFor:c,children:n.hubplans_search}),k?be("span",{className:"local-dimensions-hubv2-search-spin","aria-hidden":"true",children:be("span",{className:"spinner-border spinner-border-sm"})}):be("i",{className:"fa fa-magnifying-glass local-dimensions-hubv2-search-icon","aria-hidden":"true"}),be("input",{ref:o,id:c,type:"search",className:"local-dimensions-hubv2-search-field",autoComplete:"off",placeholder:n.hubplans_search,value:l,"aria-expanded":L,"aria-controls":p,onChange:A=>{m(!0),d(A.target.value)},onFocus:()=>m(!0),onKeyDown:C}),be("div",{className:"visually-hidden","aria-live":"polite",children:O()}),L?Rt("div",{ref:f,id:p,onKeyDown:H,className:"local-dimensions-hubv2-search-results local-dimensions-plans-results",children:[g==="failed"?K("fa-triangle-exclamation",n.hubv2_search_failed,n.hubv2_insights_retry,h.again):null,k&&P===null?be("p",{className:"local-dimensions-hubv2-search-wait",children:n.hubv2_search_waiting}):null,x?K("fa-magnifying-glass",D(n.hubplans_search_none,P.query),n.hubv2_search_clear,()=>d("")):null,be(Zp,{title:n.hubplans_search_templates,hits:w(P),word:n.hubplans_hidden,onChoose:v}),be(Zp,{title:n.hubplans_search_competencies,hits:N(P),word:"",onChoose:v}),_?be("p",{className:"local-dimensions-plans-hitshead",children:D(n.hubplans_search_morefound,_)}):null,R>0?Rt("button",{type:"button",className:"local-dimensions-hubv2-search-hit local-dimensions-plans-hit",onClick:()=>{W(),a()},children:[be("i",{className:"fa fa-eye-slash local-dimensions-plans-hiticon","aria-hidden":"true"}),be("span",{className:"local-dimensions-plans-hitname",children:Q(n,"hubplans_search_hidden",R)}),be("span",{className:"local-dimensions-plans-hitnote",children:n.hubplans_show})]}):null]}):null]})},nb=R2;import{useMemo as S2,useRef as T2}from"react";var C2=e=>{let n=(o,s)=>{let{windows:r}=e();r.withTemplate(o,({template:a,links:i})=>{r.open(`people ${o}`,l=>l.manageParticipants({templateid:o,templatename:a.shortname,contextid:a.contextid,tab:s,rights:{...i,canmanageenrol:a.canmanage}})).catch(B)})},t=(o,s,r)=>{let{plans:a,windows:i,order:l,onPosition:d,onLinks:u,onFilter:m}=e(),{id:c,shortname:p,frameworkid:b}=r,f=s.template.id;switch(o){case"moveup":case"movedown":l.step(c,o==="moveup"?-1:1);return;case"moveto":d({templateid:f,id:c,name:p});return;case"links":u(r);return;case"editcompetency":i.open(`competency ${c}`,h=>h.openCompetency({templateid:f,competencyid:c,frameworkid:b})).catch(B);return;case"using":a.filterBy({id:c,name:p}),m();return;case"remove":l.remove(c)}};return{template:(o,s)=>{let{plans:r,windows:a,exports:i,writes:l,setVisible:d}=e(),{id:u,shortname:m}=s;switch(o){case"edit":{let c=r.token();a.open(`edit ${u}`,p=>p.openTemplate({templateid:u,token:c})).catch(B);return}case"addcompetencies":a.withTemplate(u,e().onAdd);return;case"people":case"courses":n(u,o==="people"?"cohorts":"enrol");return;case"hide":case"show":d({id:u,name:m},o==="show");return;case"duplicate":l.duplicate(u);return;case"export":i.one(s);return;case"delete":a.open(`delete ${u}`,c=>c.deleteTemplate({templateid:u,name:m})).catch(B)}},competency:(o,s)=>{let r=ce(e().plans.now()),a=r?.detail.competencies.find(i=>i.id===s);r&&!r.waiting&&a&&t(o,r.detail,a)}}},tb=e=>{let n=T2(e);return n.current=e,S2(()=>C2(()=>n.current),[])};import{useEffect as D2,useMemo as sb,useRef as xr,useState as K2}from"react";import{useMemo as A2,useRef as M2}from"react";var O2=1e3,H2="template_gone",ki=(e,n)=>({undo:n,more:D(e.hubv2_undo_key,Ft({key:"Z",mod:!0},Wt()))}),I2=e=>{let n=0,t=new Map,o=0,s=0,r=()=>{let v=ce(e().plans.now());return v&&!v.waiting?v.detail:null},a=v=>e().plans.now().detail.id===v,i=({templateid:v,id:w})=>()=>e().back(a(v)?w:null),l=(v,w)=>e().notice.tell({...w,back:i(v)}),d=v=>ki(e().labels,v),u=(v,w=null)=>({of:v,serial:++n,turn:e().notice.end(),sent:!1,passed:!1,told:null,move:w}),m=({of:{templateid:v,id:w},serial:N},C)=>e().plans.change({type:"lays",id:v,laid:{serial:N,id:w,...C}}),c=({of:v,serial:w},N)=>e().plans.change({type:"ordered",id:v.templateid,serial:w,order:N}),p=(v,w,N)=>{let{plans:C}=e(),{detail:H}=C.now();H.id===v&&(H.status==="reading"||H.serial!==w||H.detail?.competencies.length!==N)&&C.readTemplate(v).catch(B)},b=async(v,w)=>{c(v,null),v.move&&(v.move.burst.over=!0),w.errorcode!==H2&&B(w),await e().plans.readTemplate(v.of.templateid,!0)},f=async(v,{unknown:w,found:N})=>{if(v.move&&(v.move.burst.doubt=!0),v.passed){c(v,null);return}v.told=l(v.of,{text:w,failed:!0});let C=await e().plans.readTemplate(v.of.templateid,!0);c(v,null),!(C.kind==="lost"||v.passed)&&(e().notice.forget(v.told),C.kind==="read"&&e().notice.isLast(v.turn)&&l(v.of,N(C.detail.competencies.map(({id:H})=>H))))},h=()=>e().notice.wait(e().labels.hubv2_links_saving),g=(v,w)=>{let{plans:N,hold:C=_=>_}=e(),{templateid:H}=v.of,S=async _=>{if(!_()||v.move?.burst.over){c(v,null);return}v.sent=!0;let R=N.now().detail.serial,x=await w.send().then(O=>({answer:O}),O=>({error:O}));"answer"in x?(c(v,x.answer.order),p(H,R,x.answer.order.length),w.landed(x.answer)):ke(x.error)?await b(v,x.error):await f(v,w)};t.set(H,v),o++===0&&(s=window.setTimeout(h,O2)),C(z("planorder",N.laneOf(H).run(S,H))).catch(B).finally(()=>{t.get(H)===v&&t.delete(H),--o===0&&(window.clearTimeout(s),e().notice.waited())})},P=(v,w,N=null)=>{let{labels:C,stop:H}=e(),S=t.get(v.templateid),_=S?.move&&S.of.id===v.id&&!S.move.expected&&!N&&!S.move.burst.over?S:null;if(_?.move&&!_.sent){_.turn=e().notice.end(),_.move.spot=w,m(_,{does:"place",...w}),H.follow(v.id);return}let R=a(v.templateid)?r()?.competencies.map(({id:y})=>y)??[]:[],x=_?.move?.burst??{origin:Bo(R,v.id,R.indexOf(v.id)),placed:!1,doubt:!1,over:!1};_&&(_.passed=!0);let O={spot:w,burst:x,expected:N},K=u(v,O);m(K,{does:"place",...w}),a(v.templateid)&&H.follow(v.id);let A=(y,I)=>{let{origin:U}=x,$=le(C.hubplans_moved,{name:v.name,at:String(y.indexOf(v.id)+1),of:String(y.length)});return I&&!N&&U&&!ma(y,v.id,U)?{text:$,...d(()=>P(v,U,y))}:{text:$}};g(K,{send:()=>Im(v.templateid,v.id,O.spot,N??[]),unknown:D(C.hubplans_move_unknown,v.name),found:y=>y.includes(v.id)?A(y,!1):{text:D(C.hubplans_notin,v.name)},landed:({status:y,order:I})=>{let{notice:U,plans:$}=e();x.placed=x.placed||y==="placed",_?.told&&U.forget(_.told),x.doubt&&$.readTemplate(v.templateid).catch(B),y==="gone"?(x.over=!0,$.wrote(),l(v,{text:D(C.hubplans_notin,v.name)})):K.passed||(y==="changed"&&!x.placed?l(v,{text:D(C.hubplans_move_changed,v.name),failed:!0}):(x.placed||N)&&U.isLast(K.turn)&&l(v,A(I,!0)))}})},k=(v,w)=>{let{labels:N}=e();return w===0?D(N.hubplans_removed,v):w===1?D(N.hubplans_removed_plans_one,v):le(N.hubplans_removed_plans,{name:v,count:String(w)})},E=(v,w,N)=>{let{labels:C,stop:H}=e(),S={after:N.afterid,before:N.beforeid},_=u(v),R=document.activeElement;m(_,{does:"put",competency:w,...S}),a(v.templateid)&&H.bring(v.id,R);let x={text:D(C.hubplans_isback,v.name)},O={text:D(C.hubplans_removed,v.name)};g(_,{send:()=>Km(v.templateid,v.id,S),unknown:D(C.hubplans_putback_unknown,v.name),found:K=>K.includes(v.id)?x:O,landed:({results:[{status:K}],order:A})=>{e().plans.wrote(),K==="hidden"||K==="gone"?l(v,{text:`${O.text} ${C.hubplans_remove_forgood}`,failed:!0}):e().notice.isLast(_.turn)&&l(v,K==="added"&&ma(A,v.id,S)?{text:D(C.hubplans_putback,v.name)}:x)}})},L=({template:v,counts:{active:w}},N)=>{let{labels:C}=e(),H={templateid:v.id,id:N.id,name:N.shortname},S=u(H);m(S,{does:"remove"}),g(S,{send:()=>gr(H.templateid,[H.id]),unknown:D(C.hubplans_remove_unknown,H.name),found:_=>({text:_.includes(H.id)?D(C.hubplans_stillin,H.name):k(H.name,w)}),landed:({removed:[_]})=>{e().plans.wrote(),_?e().notice.isLast(S.turn)&&l(H,{text:k(H.name,w),...N.canputback?d(()=>E(H,N,_)):{}}):l(H,{text:D(C.hubplans_notin,H.name)})}})},T=(v,w)=>{let{labels:N}=e(),C={templateid:v,id:w[0],name:""},H=u(C);m(H,{does:"remove",others:w.slice(1)});let S=_=>{let R=w.filter(x=>_.includes(x)).length;return{text:R>0?Q(N,"hubplans_addundone_stillin",R):Q(N,"hubplans_addundone",w.length)}};g(H,{send:async()=>{let _=await gr(v,w.slice(0,Xe));for(let R=Xe;R<w.length;R+=Xe)_=await gr(v,w.slice(R,R+Xe));return _},unknown:Q(N,"hubplans_addundone_unknown",w.length),found:S,landed:({order:_})=>{e().plans.wrote(),e().notice.isLast(H.turn)&&l(C,S(_))}})},M=v=>{let w=r(),N=w?.competencies.find(C=>C.id===v);return w&&N?{detail:w,competency:N}:null},W=(v,w)=>{let N=M(v);N&&P({templateid:N.detail.template.id,id:v,name:N.competency.shortname},w)};return{place:W,takeBack:T,step:(v,w)=>{let N=r()?.competencies.map(H=>H.id)??[],C=Bo(N,v,N.indexOf(v)+w);C&&W(v,C)},remove:v=>{let{labels:w,ask:N}=e(),C=M(v);if(!C)return;let{detail:H,competency:S}=C;if(S.canputback){L(H,S);return}N({title:w.central_removecompetency,danger:!0,yes:w["core:remove"],body:`${D(w.central_removecompetency_confirm,S.shortname)} ${w.hubplans_remove_forgood}`}).then(_=>{let R=M(v);return _&&R?.detail.template.id===H.template.id&&L(R.detail,R.competency),null}).catch(B)}}},ob=e=>{let n=M2(e);return n.current=e,A2(()=>I2(()=>n.current),[])};var F2="template_gone",W2=0,rb={results:[],order:[]},U2=()=>document.querySelector('.dynamictabs [role="tab"][aria-controls="structure"]:not(.disabled)'),B2=e=>{e?.click(),e?.focus()},$2=(e,n,t)=>{let o=0,s=[],r=!1,a=async()=>{let u=await e().plans.readTemplate(n,!0);return u.kind==="read"?t.read(u.detail):u.kind==="gone"&&(r=!0,t.shut()),u},i=async u=>{let{plans:m,notice:c}=e();o=c.end(),s=u;try{let p=await m.laneOf(n).run(()=>Dm(n,u),n);return r=r||p===null,p??rb}catch(p){if(p.errorcode===F2&&(await a()).kind==="gone")return rb;throw p}},l=async()=>{let u=await a();return u.kind==="lost"?null:u.kind==="read"?u.detail.competencies.map(m=>m.id):[]},d=async(u,m)=>{let{labels:c,plans:p,notice:b,back:f}=e();if(r)return;let{added:h,found:g,not:P,unknown:k}=u,E=[...h,...g],L=()=>f(p.now().detail.id===n?E[0]??null:null);p.wrote(),u.order&&p.change({type:"ordered",id:n,serial:W2,order:u.order});let T=b.isLast(o),M=null;(T||k||P>0)&&(M=b.tell({text:Xo(c,u),failed:k||E.length===0,back:L,...T&&!k&&h.length>0&&g.length===0?ki(c,()=>e().order.takeBack(n,h)):{}}));let W=await a();if(W.kind==="read"){if(k&&M!==null){let v=W.detail.competencies.map(N=>N.id),w=s.filter(N=>v.includes(N));if(b.forget(M),b.isLast(o)){let N={...u,found:[...g,...w],not:s.length-w.length,unknown:!1};b.tell({text:Xo(c,N),back:L})}}E.length>0&&p.now().detail.id===n&&m?.(E[0])}};return{requests:{structures:Fm,browse:Wm,search:Um,add:(u,m)=>e().hold(i(m)),current:()=>e().hold(l())},onClose:u=>t.shut(u===null?void 0:()=>{let m=document.activeElement;e().hold(z("planadded",d(u,c=>e().stop.bring(c,m)))).catch(B)}),onChanged:()=>{r||z("planadded",a()).catch(B)},onLate:u=>{e().hold(z("planadded",d(u,null))).catch(B)}}},ab=e=>{let n=xr(e);n.current=e;let[t,o]=K2(null),s=xr(null),r=xr(0),a=xr(void 0),i=sb(()=>{let f=h=>{s.current=h,o(h)};return{put:f,open:()=>s.current!==null,show:h=>f({serial:++r.current,detail:h})}},[]),l=t?.serial??null,d=t?.detail.template.id??se,u=sb(()=>$2(()=>n.current,d,{shut:f=>{s.current?.serial===l&&(a.current=f,i.put(null))},read:f=>{s.current?.serial===l&&i.put({...s.current,detail:f})}}),[l,d,i]);D2(()=>{if(l===null){let f=a.current;a.current=void 0,f?.()}},[l]);let m=ce(e.plans.state)?.detail,c=m?.template.id===d?m:t?.detail;if(l===null||!c)return{layer:null,open:i.open,show:i.show};let p=U2();return{layer:{serial:l,given:{...u,onStructures:p?()=>{a.current=B2.bind(null,p),i.put(null)}:void 0,template:{id:d,name:c.template.shortname,competencies:c.competencies,activeplans:c.counts.active}}},open:i.open,show:i.show}};import{useEffect as G2,useRef as j2}from"react";var q2=async({plans:e,list:n},t)=>{e.select(t);let o=e.token();await e.arrive(t,o,e.now().list.rows.some(s=>s.id===t)),await e.listed(),e.now().serial===o&&n.bring(t,e.askedAt(o))},Lr=async(e,{id:n,token:t,filtered:o,words:s})=>{let{labels:r,plans:a,notice:i,list:l}=e,d=a.askedAt(t),{chosen:u,outcome:m}=await a.arrive(n,t,o),c=()=>u&&a.now().serial===t,p=()=>{q2(e,n).catch(B)},b=()=>l.focus(n);m.kind==="read"&&i.tell({text:s(m.detail.template.shortname),back:b,...c()?{}:{way:{word:r.hubplans_showit,go:p}}}),await a.listed(),m.kind!=="gone"&&c()&&l.bring(n,d)};var ib="local_dimensions:plans-changed",V2=(e,{what:n,templateid:t,created:o,token:s})=>{let{labels:r,plans:a,notice:i,list:l,competencies:d}=e,u=a.now().detail.id;switch(i.end(),n){case"saved":if(o){Lr(e,{id:t,token:s??-1,filtered:!1,words:m=>D(r.hubplans_created,m)}).catch(B);return}a.readList(),t===u&&a.readTemplate(u).catch(B);return;case"deleted":l.rescue(),a.remove(t);return;case"imported":a.refresh();return;case"competency":d.rescue(),a.readTemplate(t).catch(B);return;case"people":a.readTemplate(t).catch(B)}},lb=e=>{let n=j2(e);n.current=e,G2(()=>{let t=o=>V2(n.current,o.detail);return document.addEventListener(ib,t),()=>document.removeEventListener(ib,t)},[])};import{useEffect as ub,useMemo as cb,useRef as z2,useState as Y2}from"react";var Q2=(e,n)=>{let t={of:se,opened:[],lists:{}},o=0,s=new Map,r=m=>{t={...t,...m},n(t)},a=m=>ce(e().plans.now())?.detail.competencies.find(({id:c})=>c===m)?.coursecount??null,i=m=>{m.forEach(c=>s.delete(c)),r({opened:t.opened.filter(c=>!m.includes(c)),lists:Object.fromEntries(Object.entries(t.lists).filter(([c])=>!m.includes(Number(c))))})},l=(m,c)=>{let p=a(m);p!==null&&p!==c&&e().plans.change({type:"counted",id:e().plans.now().detail.id,competency:m,count:c})},d=async m=>{let c=++o,{of:p,lists:{[m]:b=ns}}=t,f=a(m);s.set(m,c),r({lists:{...t.lists,[m]:{...b,status:b.status==="failed"?"again":"reading"}}});let[h]=await z("plancourses",ht([{competencyid:m,kind:"courses",limitnum:dp}]));if(s.get(m)!==c)return;let{plans:g,uses:P,labels:k,say:E}=e(),L=h?.summary.courses;if(!h||!L){r({lists:{...t.lists,[m]:{...b,status:"failed"}}}),E(k.hubplans_courses_failed);return}let T=ce(g.now())?.detail;if(L.access!==T?.courseaccess){i([m]),await g.readTemplate(p);return}let M=a(m);if(M!==f&&M!==L.total){await d(m);return}r({lists:{...t.lists,[m]:{status:"ready",rows:mp(h,window.location.origin),total:L.total}}}),l(m,L.total),P.state.competencyid===m&&P.confirm("courses",{total:L.total,partial:!1})},u=m=>m.forEach(c=>{d(c).catch(B)});return{take:l,toggle:(m,c=!t.opened.includes(m))=>{if(!c){r({opened:t.opened.filter(p=>p!==m)});return}r({opened:[...t.opened.filter(p=>p!==m),m]}),(!t.lists[m]||t.lists[m].status==="failed")&&u([m])},retry:m=>{t.lists[m]?.status==="failed"&&u([m])},forget:()=>{i(Object.keys(t.lists).map(Number).filter(m=>!t.opened.includes(m))),u(t.opened)},compare:()=>{let m=ce(e().plans.now())?.detail.template.id??se;if(m!==t.of){s.clear(),r({of:m,opened:[],lists:{}});return}let c=Object.entries(t.lists).map(([f,h])=>({id:Number(f),list:h,count:a(Number(f))})),p=c.filter(({count:f})=>f===null||f===0).map(({id:f})=>f);p.length>0&&i(p);let b=c.filter(({id:f,list:h,count:g})=>!p.includes(f)&&h.status==="ready"&&h.total!==g).map(({id:f})=>f);b.length>0&&(i(b.filter(f=>!t.opened.includes(f))),u(b.filter(f=>t.opened.includes(f))))}}},db=e=>{let n=z2(e);n.current=e;let[{opened:t,lists:o},s]=Y2({of:se,opened:[],lists:{}}),r=cb(()=>Q2(()=>n.current,s),[]),{plans:{state:{detail:{detail:a},ordering:i}},uses:{state:{competencyid:l,cells:d}}}=e,{take:u,compare:m}=r;ub(()=>m(),[a,i,m]);let c=d.courses?.status==="ready"?d.courses.list:null;return ub(()=>{l!==null&&c&&u(l,c.total)},[c]),cb(()=>({opened:t,lists:o,...r}),[t,o,r])};import{useMemo as mb,useRef as pb,useState as X2}from"react";var Er=1e3,J2=async e=>{let{asked:{scope:n,has:t,withhidden:o,sort:s},currentid:r}=e,a=new Map(e.rows.map(d=>[d.id,d])),i=Vt(e),l=fn(e);for(;l>0&&a.size<Er;){let d=await vr({contextid:Me(n),children:n.kind==="locked",competencyids:t.map(({id:u})=>u).join(),showhidden:o,sort:s,currentid:r,limitfrom:i,limitnum:Ks});d.items.forEach(u=>a.set(u.id,u)),i+=d.items.length,l=d.items.length===0?0:d.total-i}return[...a.values()]},bb=e=>{let n=pb(e);n.current=e;let[t,o]=X2(!1),s=pb(!1),r=mb(()=>{let a=(l,d)=>{let{plans:u,windows:m}=n.current;m.open("export",c=>c.exportTemplates({contextid:Me(u.now().list.asked.scope)||(l[0]?.contextid??0),templates:l.map(({id:p,shortname:b,idnumber:f})=>({id:p,name:b,idnumber:f})),selectedids:d})).catch(B)},i=async()=>{let{plans:l,notice:d,windows:u,labels:m,say:c}=n.current,{list:p}=l.now(),b=document.activeElement;c(m.hubplans_reading);let f=await J2(p),h=()=>{a(f.slice(0,Er),[]),p.total>Er&&d.tell({text:D(m.hubplans_exportlimit,Er.toLocaleString(document.documentElement.lang||void 0))})};u.waits(b)?h():d.tell({text:m.hubplans_exportready,way:{word:m.hubplans_exportlist,go:h}})};return{all:()=>{let{plans:l,notice:d,labels:u}=n.current,{list:m}=l.now();if(!s.current){if(fn(m)===0){a(m.rows,[]);return}s.current=!0,o(!0),z("planexport",i()).catch(c=>{ke(c)?B(c):d.tell({text:u.hubplans_failed,failed:!0})}).finally(()=>{s.current=!1,o(!1)})}},one:l=>{let{rows:d}=n.current.plans.now().list;a(d.some(({id:u})=>u===l.id)?d:[l,...d],[l.id])}}},[]);return mb(()=>({reading:t,...r}),[t,r])};import{useEffect as hb,useRef as Z2}from"react";var fb=["wheel","touchstart","pointerdown","keydown","focusin"],vb=({list:e,open:n,rows:t})=>{let o=Z2(!1);hb(()=>{let s=()=>{o.current=!0},r={capture:!0,passive:!0};return fb.forEach(a=>window.addEventListener(a,s,r)),()=>fb.forEach(a=>window.removeEventListener(a,s,r))},[]),hb(()=>{if(o.current||t===0)return;o.current=!0;let s=e.current?.querySelector(`[role="treeitem"][data-key="${n}"]`),r=e.current?.parentElement;s&&r&&Xu(r,s,0,"never")})};import{useEffect as ex,useRef as _b}from"react";var nx='[data-region="move-toast"], [data-region="panel"], [data-region="peek"], [data-region="template"], [data-region="plans-list"]',gb=({place:e,onRegion:n,alone:t,words:o})=>{let s=_b(""),r=Gn(()=>(e(s.current),null)),a=_b(t);return ex(()=>{t&&!a.current&&Ye(null,document.activeElement)&&o.current?.focus(),a.current=t},[t,o]),{...r,onFocus:i=>{s.current=i.target.closest(nx)?.dataset.region??"",n(s.current),r.onFocus(i)}}};import{useEffect as tx,useMemo as yb,useRef as kb,useState as ox}from"react";var wb=(e,n)=>{let[t,o]=ox(null),s=kb(null),r=yb(()=>{let i=l=>{s.current=l,o(l)};return{open:l=>{n.current(),i(l)},close:l=>{s.current!==null&&(l===void 0||s.current.kind===l)&&i(null)},isOpen:()=>s.current!==null}},[n]),a=kb(e);return tx(()=>{a.current!==e&&(a.current=e,["bar","list","work"].forEach(r.close))},[e,r]),yb(()=>({layer:t,...r}),[t,r])};import{useRef as sx}from"react";var xb=({labels:e,plans:n,notice:t,courses:o})=>{let s=sx(null),r=async()=>{let{id:i}=n.now().detail;o.forget(),i!==se&&await n.readTemplate(i).catch(B)};s.current={reread:r,gone:(i,l)=>{t.tell({text:D(e.hubplans_notin,l)}),r().catch(B)}};let a=bd(e,{wrote:()=>t.end(),tell:({text:i})=>t.tell({text:i,failed:!0})},s);return{...a,show:i=>a.ask(i,!i.structurehidden,i.coursecount===0?"add":"linked")}};import{useEffect as rx,useState as ax}from"react";var Eb="--local-dimensions-hubv2-floats",ix=150,[lx,ux,Nr]=[176,112,16],cx=128,dx=8,mx='a[href], button, [role="button"], summary',px=e=>{let n=e;for(;n&&window.getComputedStyle(n).position!=="fixed";)n=n.parentElement;return n!==null&&n.offsetWidth<=cx},Lb=(e,n)=>{let{left:t,right:o}=e.getBoundingClientRect(),s=new Set;for(let a=Nr/2;a<ux;a+=Nr)for(let i=Nr/2;i<lx;i+=Nr){let d=document.elementFromPoint?.(n?t+a:o-a,window.innerHeight-i)?.closest(mx);d&&s.add(d)}let r=[...s].filter(px).map(a=>{let i=a.getBoundingClientRect();return Math.ceil(n?i.right-t:o-i.left)+dx});return Math.max(0,...r)},Nb=(e,n,t,o)=>{let[s,r]=ax(0);return rx(()=>{let a=e.current;if(!n||!a)return;let i=0,l=()=>{window.clearTimeout(i),i=window.setTimeout(()=>{let d=Lb(a,o);r(u=>Math.max(u,d))},ix)};return r(Lb(a,o)),l(),window.addEventListener("scroll",l,{passive:!0}),window.addEventListener("resize",l),()=>{window.clearTimeout(i),window.removeEventListener("scroll",l),window.removeEventListener("resize",l)}},[e,n,t,o]),n?s:0};var ts={list:"--local-dimensions-hubv2-outline-width",panel:"--local-dimensions-hubv2-panel-width",message:"--local-dimensions-hubv2-messagefoot",foot:"--local-dimensions-hubv2-coverroom",sitebar:"--local-dimensions-hubv2-sitebar"},bx=({stacked:e,expanded:n,turned:t,whole:o})=>["local-dimensions-hubv2-layout local-dimensions-hubv2-layout-both local-dimensions-plans",e?"local-dimensions-hubv2-stacked":"",n?"local-dimensions-hubv2-expanded":"",t?"local-dimensions-plans-turned":"",o?"local-dimensions-plans-whole":""].filter(s=>s!=="").join(" "),Rb=e=>{let{root:n,width:t,rtl:o,stacked:s,expanded:r,panes:a,footroom:i}=e,l=nc(s,r,t),d=Nb(n,s,t,o);return{className:bx(e),style:{[ts.list]:`${a.outline.width}px`,[ts.panel]:`${a.panel.width}px`,[ts.message]:`calc(0.5rem + ${i}px)`,[ts.foot]:`${i}px`,[ts.sitebar]:`${l}px`,[Eb]:`${d}px`}}};import{useCallback as wi,useEffect as hx,useLayoutEffect as fx,useRef as xi,useState as Li}from"react";var Pb="local_dimensions_plans_turned",vx='[data-action="back-to-list"]',_x='[data-region="template"]',gx=()=>{try{return Number(window.sessionStorage.getItem(Pb))||se}catch{return se}},yx=e=>{try{window.sessionStorage.setItem(Pb,String(e))}catch{}},Sb=e=>{let{stacked:n,open:t}=e,o=xi(e);o.current=e;let[s,r]=Li(gx),[a,i]=Li(!1),l=xi(s===t?"template":"list"),[d,u]=Li(n);d!==n?(u(n),n&&r(l.current==="template"?t:se)):n&&s!==se&&s!==t&&r(se);let m=n&&t!==se&&s===t,c=xi(m);return hx(()=>{n&&yx(m?t:se),m||i(!1)},[n,m,t]),fx(()=>{if(c.current===m)return;c.current=m;let{root:{current:p},name:b,list:f,open:h}=o.current;if(!n||!p)return;if(!m){f.bring(h,null);return}let g=Os(p),P=p.getBoundingClientRect().top-(p.contains(g)?0:Uo());p.contains(g)?g.scrollTo?.({top:0,behavior:"instant"}):P<0&&g.scrollBy?.({top:P,behavior:"instant"}),p.querySelector(_x)?.contains(document.activeElement)||(b.current??p.querySelector(vx))?.focus({preventScroll:!0})},[m,n]),{turned:m,sheet:a&&m,setSheet:i,toTemplate:wi(p=>{l.current="template",o.current.stacked&&r(p)},[]),toList:wi(()=>{l.current="list",r(se)},[]),actIn:wi(p=>{l.current=p},[])}};import{useEffect as kx,useMemo as Tb,useRef as os,useState as wx}from"react";var Cb=e=>{if(!e?.failed)return e?.standing??[];let{serial:n,text:t,said:o}=e;return[...e.standing.filter(s=>s.said!==o),{serial:n,text:t,said:o,flight:null}]},Rr=({standing:e})=>{let n=e[e.length-1];return n?{...n,failed:!0,undo:!1,standing:e.slice(0,-1)}:null},Ab=e=>{let[n,t]=wx(null),o=os(null),s=os(null),r=os(0),a=os(0),i=os(e);kx(()=>{i.current=e});let l=Tb(()=>{let d=c=>{o.current=c,t(c)},u=c=>{let p=o.current;s.current=null,d(Rr(p)),p.notice?.back(),c()},m=()=>o.current?.notice?.undo??null;return{tell:({text:c,more:p,failed:b=!1,undo:f,way:h,back:g=()=>{}})=>{let P=p?`${c} ${p}`:c;return s.current=h?.go??null,d({text:c,said:P,failed:b,whole:!0,serial:++r.current,flight:null,undo:f!==void 0||h!==void 0,notice:{undo:f??null,back:g,...h?{way:h.word}:{}},standing:Cb(o.current)}),i.current(P),r.current},forget:c=>{let{current:p}=o;p?.serial===c?d(Rr(p)):p?.standing.some(b=>b.serial===c)&&d({...p,standing:p.standing.filter(b=>b.serial!==c)})},wait:c=>{s.current=null,d({text:c,said:c,failed:!1,going:!0,whole:!0,serial:++r.current,flight:null,undo:!1,standing:Cb(o.current)}),i.current(c)},waited:()=>{o.current?.going&&d(Rr(o.current))},end:()=>(o.current?.notice&&m()&&d({...o.current,undo:!1,notice:{...o.current.notice,undo:null}}),++a.current),isLast:c=>c===a.current,press:()=>{let c=m()??s.current;c&&u(c)},close:()=>{let c=o.current?.notice?.back;s.current=null,d(null),c?.()},told:()=>{o.current&&(s.current=null,d(Rr(o.current)))},undo:()=>{let c=m();return c&&u(c),c!==null}}},[]);return Tb(()=>({toast:n,...l}),[n,l])};import{useCallback as Ei,useEffect as xx,useRef as Ni}from"react";var Mb=e=>{let n=Ni(e);n.current=e;let t=Ni(null),{plans:{state:o},name:s}=e,{id:r,status:a,detail:i}=o.detail,l=Ni(r);xx(()=>{if(a==="reading"||i?.template.id!==r){a==="failed"&&(t.current=null);return}let{labels:u,plans:m,competencies:c,say:p}=n.current,{shortname:b}=i.template,f=document.activeElement;l.current!==r&&(l.current=r,f!==s.current&&f?.getAttribute("data-key")!==String(r)&&p(`${b}, ${Q(u,"hubv2_competencies",i.competencies.length)}`));let h=t.current;if(t.current=null,h?.id!==r||m.now().serial!==h.token)return;let g=i.competencies[0];h.into&&g?c.bring(g.id,h.had):Ye(h.had,f)&&s.current?.focus()},[r,a,i,s]);let d=Ei((u,m)=>{let{plans:c,list:p,competencies:b,onChosen:f}=n.current,h=document.activeElement;c.select(u);let{list:{rows:g},detail:{detail:P,status:k}}=c.now(),E=g.some(L=>L.id===u);if(f(u),!m&&E){p.bring(u,h);return}P?.template.id!==u||k!=="ready"?t.current={id:u,token:c.now().serial,had:h,into:m}:m&&P.competencies.length>0?b.bring(P.competencies[0].id,h):n.current.name.current?.focus()},[]);return{show:Ei(u=>d(u,!1),[d]),enter:Ei(u=>d(u,!0),[d])}};import{useMemo as Lx,useRef as Ob}from"react";var Ex=({contextid:e,context:{id:n,name:t,path:o,hidden:s}},r)=>r.get(e)??{id:n,name:o||t,ownname:t,hidden:s,frameworkcount:-1,templatecount:-1,contextid:e},Hb=({context:e,sitecontextid:n,start:t})=>{let o=Ob(t.asked.scope),s=Ob(new Map);return Lx(()=>({scopeOf:r=>{if(r.type==="system")return{kind:"context",contextid:n,context:{...e,type:"system",id:0,name:"",path:"",hidden:!1,needscategory:!1}};let{id:a,ownname:i,name:l,hidden:d,contextid:u}=r.category;return u===void 0?null:(s.current.set(u,r.category),{kind:"context",contextid:u,context:{...e,type:"coursecat",id:a,name:i,path:l,hidden:d,needscategory:!1}})},keep:({detail:{id:r},list:{asked:{scope:a}}})=>{let i=!gt(a,o.current);o.current=a;let d=!i||a.kind==="locked"?{templateid:r}:a.kind==="whole"?{templateid:r,whole:!0}:{templateid:r,contexttype:a.context.type,category:a.context.type==="system"?null:Ex(a,s.current)};fe("local_dimensions/central/plans").then(u=>u.keepPlace(d)).catch(B)}}),[])};import{useEffect as Nx,useMemo as Db,useRef as Rx,useState as Px}from"react";var Ib=(e=()=>{})=>{let n=[],t=[],o=0,s=()=>{if(n.length>0)return;let m=t;t=[],e(),m.forEach(c=>c())},r=m=>{n[0]===m&&(n.shift(),n[0]?.start(),s())};return{run:(m,c)=>new Promise((p,b)=>{let f=o,h=()=>f===o,g=()=>{Promise.resolve().then(()=>m(h)).then(p,b).finally(()=>r(k))},k={id:c,start:g,drop:()=>p(null)};n.push(k),n.length===1&&g()}),busy:()=>n.length>0,holds:m=>n.some(c=>c.id===m),whenEmpty:()=>n.length===0?Promise.resolve():new Promise(m=>{t.push(m)}),empty:()=>{let m=n;o++,n=[],m.forEach(c=>c.drop()),m.length>0&&s()}}};var Sx=["invalidcontext","nopermissions"],Tx=e=>ke(e)&&Sx.includes(String(e.errorcode)),Cx=(e,n)=>(n.kind==="whole"?"":n.context.path||n.context.name)||e.hubplans_wholesite,Ri=e=>{ke(e)&&B(e)},Ax=(e,n)=>{let t=fa(e().start),o=!0,s=0,r=null,a=An,i=!1,l=!1,d=Promise.resolve(),u=0,m=new Map,c=new Map,p={token:-1,had:null},b=new Map,f=_=>{let R=t;t=dc(t,_),o&&t!==R&&(n(t),(R.detail.id!==t.detail.id||!gt(R.list.asked.scope,t.list.asked.scope))&&e().onKept?.(t))},h=(_,R,x,O)=>vr({contextid:Me(_.scope),children:_.scope.kind==="locked",competencyids:_.has.map(({id:K})=>K).join(),showhidden:_.withhidden,sort:_.sort,currentid:R,limitfrom:x,limitnum:Math.min(O,Ks)}),g=_=>{let R=!gt(t.list.asked.scope,_.asked.scope);r=null,i=!1,l=!1,f({type:"listed",list:_});let x=t.detail.id,O=R?mc(t):"there";if(x===se||O==="not"){let K=Fs(_);K!==se?w(K,!0).catch(B):x!==se&&f({type:"dropped",id:x})}else O==="ask"&&w(x,!0).catch(B)},P=(_,R)=>{let x=t.list.asked;if(l=!1,gt(_.scope,x.scope)||!Tx(R)){f({type:"liststatus",status:"failed"}),Ri(R);return}e().notice.tell({text:D(e().labels.hubplans_refused,Cx(e().labels,_.scope)),failed:!0});let O={..._,scope:x.scope};r=null,i||!$o(O,x)?k(O):f({type:"liststatus",status:"ready"})},k=_=>{let R=++s,x=t.detail.id,O=$o(_,t.list.asked)?Math.max(a,t.list.rows.length):An,K=()=>R===s,A=async()=>{if(await Promise.resolve(),!K())return;let y=ba(_,x,await h(_,x,0,O));for(;K()&&y.rows.length<O&&fn(y)>0;){let I=ha(y,await h(y.asked,x,Vt(y),O-y.rows.length));if(!I)break;y=I}K()&&(a=An,g(y))};r=_,a=O,l=!0,f({type:"liststatus",status:"reading"}),d=z("plans",A()).catch(y=>{K()&&P(_,y)})},E=_=>{i=i||t.list.status==="failed",k({...r??t.list.asked,..._})},L=()=>{i=!0,E({})},T=()=>{l&&L()},M=(_,R)=>{let x=t.list.rows.map(A=>A.id),O=t.detail.id===_;f({type:"dropped",id:_});let K=O?zt(x,t.list.rows.map(A=>A.id),_):null;K!==null&&w(K,!0).catch(B),R&&e().notice.tell({text:e().labels.hubplans_gone}),O&&K===null&&fn(t.list)>0?L():T()},W=async _=>{await Promise.resolve();let{turn:R,quiet:x}=c.get(_);c.delete(_);let O=()=>o&&m.get(_)===R;try{let K=await _r(_,Me(t.list.asked.scope));return K.found?(O()&&(f({type:"rowread",detail:K}),f({type:"opened",serial:R,detail:K})),{kind:"read",detail:K}):(O()&&M(_,!x),{kind:"gone"})}catch(K){return O()&&(f({type:"missed",serial:R}),Ri(K)),{kind:"lost"}}},v=(_,R)=>{let x=c.get(_);if(x)return x.quiet=x.quiet&&R,x;let O={turn:++u,quiet:R,answer:z("plan",W(_))};return m.set(_,O.turn),c.set(_,O),O},w=(_,R)=>{let{turn:x,answer:O}=v(_,R);return f({type:"opening",id:_,serial:x}),O},N=(_,R=!1)=>_===t.detail.id?w(_,!1):v(_,!R).answer,C=_=>{fe("local_dimensions/central/preferences").then(R=>R.saveDisplay(_)).catch(B)},H=_=>{f({type:"chose"}),E(_)},S=()=>(r??t.list.asked).has;return{now:()=>t,select:_=>{f({type:"chose"}),f({type:"described",competency:null}),(_!==t.detail.id||t.detail.status==="failed")&&w(_,!1).catch(B)},describe:_=>{f({type:"chose"}),f({type:"described",competency:_})},goTo:_=>H({scope:_}),filterBy:_=>H({has:[...S().filter(({id:R})=>R!==_.id),_].slice(-uc)}),unfilter:_=>H({has:S().filter(({id:R})=>R!==_)}),showHidden:_=>{H({withhidden:_}),C({plansshowdisabled:_})},sortBy:_=>{H({sort:_}),C({plans:{sort:_}})},more:()=>{let{list:_}=t;if(l||fn(_)===0)return;let R=++s;l=!0,a=_.rows.length+An,f({type:"liststatus",status:"more"}),z("plans",h(_.asked,_.currentid,Vt(_),An)).then(x=>{if(R!==s)return null;l=!1;let O=ha(t.list,x);return O?(a=An,f({type:"listed",list:O})):L(),null},x=>(R===s&&(l=!1,f({type:"liststatus",status:"morefailed"}),Ri(x)),null)).catch(B)},again:L,retry:()=>{t.detail.id!==se&&w(t.detail.id,!1).catch(B)},refresh:()=>{L(),t.detail.id!==se&&w(t.detail.id,!1).catch(B)},token:()=>(p={token:t.serial,had:document.activeElement},t.serial),askedAt:_=>p.token===_?p.had:null,readList:L,readTemplate:N,wrote:T,listed:async()=>{let _=null;for(;_!==d;)_=d,await _},remove:_=>{m.delete(_),M(_,!1),L()},arrive:async(_,R,x)=>{let O=R===t.serial,K=O?w(_,!1):N(_);return i=!0,E(O&&!x?{has:[]}:{}),{chosen:O,outcome:await K}},change:f,laneOf:_=>{let R=b.get(_)??Ib();return b.set(_,R),R},begin:()=>{o=!0;let{start:_,linkgone:R,notice:x,labels:O}=e();R&&(x.tell({text:O.hubplans_linkgone}),e().onKept?.(t)),_.page?t.detail.id===se&&Fs(t.list)!==se&&w(Fs(t.list),!0).catch(B):E({})},leave:()=>{o=!1,s++,b.forEach(_=>_.empty())}}},Kb=e=>{let n=Rx(e);n.current=e;let[t,o]=Px(()=>fa(e.start)),s=Db(()=>Ax(()=>n.current,o),[]);return Nx(()=>(s.begin(),s.leave),[s]),Db(()=>({...s,state:t}),[s,t])};import{useCallback as Mx,useState as Ox}from"react";var Fb="plan",Hx=e=>{Fb=e},Wb=()=>{let[e,n]=Ox(()=>Fb),t=Mx(o=>{Hx(o),n(o)},[]);return[e,t]};import{useCallback as bn,useLayoutEffect as Ix,useMemo as Dx,useRef as Pt,useState as Kx}from"react";var Fx=500,Pi='[role="treeitem"]',Ub=()=>Ye(null,document.activeElement),Wx=(e,n,t)=>{let o=n===null?-1:e.indexOf(n),s={ArrowDown:o+1,ArrowUp:o-1,Home:0,End:e.length-1};return e[s[t]]},Pr=(e,n=Number)=>{let{ids:t,selected:o}=e,s=Pt(e),[r,a]=Kx(null),i=Pt(null),l=Pt(null),d=Pt(null),u=Pt(t),m=Pt(null),c=Pt({text:"",when:0}),p=bn((w,N)=>{i.current=w,l.current=N,a(w)},[]),b=bn(w=>s.current.pane.current?.querySelector(`${Pi}[data-key="${w}"]`)??null,[]),f=bn(w=>{let N=b(w);return N?.focus(),N!==null},[b]),h=bn(()=>{let{ids:w,selected:N}=s.current;return[i.current,N].find(C=>C!==null&&w.includes(C))??w[0]??null},[]),g=bn(w=>{m.current=w()?null:w},[]);Ix(()=>{s.current=e;let w=u.current;u.current=e.ids;let N=m.current;if(m.current=null,N?.(),i.current===null||l.current?.isConnected)return;let C=e.above?.(i.current)??null,H=[i.current,C].find(S=>S!==null&&e.ids.includes(S))??zt(w,e.ids,i.current);(H===null||!Ub()||!f(H))&&p(null,null)});let P=bn((w,N)=>{let C=b(w);return C?.scrollIntoView({block:"nearest"}),C&&Ye(N,document.activeElement)&&C.focus({preventScroll:!0}),C!==null},[b]),k=bn((w,N)=>g(()=>P(w,N)),[P,g]),E=bn(w=>{m.current=P.bind(null,w,null)},[P]),L=bn(()=>{let w=s.current.ids.find(N=>N===d.current)??h();w!==null&&Ub()&&f(w)},[h,f]),T=bn(w=>{let{ids:N,nameOf:C}=s.current,H=h();if(!hl(w)&&["ArrowDown","ArrowUp","Home","End"].includes(w.key)){w.preventDefault();let x=Wx(N,H,w.key);return x!==void 0&&f(x),!0}if(!fl(w)||w.key==="?")return!1;let S=Date.now(),_=S-c.current.when>Fx?w.key:c.current.text+w.key;c.current={text:_,when:S};let R=ds(N.map(x=>({key:String(x),name:C(x)})),String(H),_);return R!==null&&f(n(R)),!0},[h,f,n]),M=bn(w=>{let N=w.target.closest(Pi);N&&w.currentTarget.contains(N)&&(d.current=n(N.dataset.key??""),p(d.current,N))},[p,n]),W=bn(w=>{let N=w.relatedTarget;document.activeElement!==w.target&&!(N&&w.currentTarget.contains(N)&&N.closest(Pi))&&p(null,null)},[p]),v=[r,o].find(w=>w!==null&&t.includes(w))??t[0]??null;return Dx(()=>({active:v,focus:f,bring:k,follow:E,rescue:L,walk:T,onFocus:M,onBlur:W}),[v,f,k,E,L,T,M,W])};import{useEffect as Ux,useRef as Bx}from"react";var Bb=e=>{let n=Bx(e);return n.current=e,Ux(()=>{let t=o=>{let{root:s,covered:r,undo:a}=n.current,i=o.target,l=i===document.body||s.current?.contains(i);!o.defaultPrevented&&l&&Qt(o,"list",!1)==="undo"&&xc(i,r())&&a()&&o.preventDefault()};return document.addEventListener("keydown",t),()=>document.removeEventListener("keydown",t)},[]),t=>{let{covered:o,keys:s}=n.current;!t.defaultPrevented&&!o()&&Wd(t,t.target)&&(t.preventDefault(),s())}};import{useEffect as zb,useLayoutEffect as Gx,useRef as jx}from"react";var $b="local-dimensions-hubv2-covered",qb=[".toast-wrapper",".modal",".moodle-dialogue-base",'[data-flexitour="container"]',".local-dimensions-hubv2-menu",".local-dimensions-hubv2-popover",".local-dimensions-hubv2-scrim"].join(", "),$x="script, style, link, template",Gb=(e,n,t)=>{for(let o of e.children)if(!(o===n||o.matches($x)||o.matches(qb)||o.hasAttribute("inert"))){if(o.querySelector(qb)!==null){Gb(o,null,t);continue}o.setAttribute("inert",""),t.push(o)}},jb=e=>{let{body:n}=document,t=[],o=e;for(;o!==n&&o.parentElement!==null;)Gb(o.parentElement,o,t),o=o.parentElement;return n.classList.add($b),()=>{t.forEach(s=>s.removeAttribute("inert")),n.classList.remove($b)}};var qx=["layer","field","line","first","mode","area","picks","branch","expanded"],Vb=e=>qx.find(n=>e[n])??null;var Vx=".tab-pane:not(.active)",Yb=(e,n,t)=>{let o=jx(t);o.current=t,Gx(()=>{if(!(!n||!e.current)){if(e.current.closest(Vx)){o.current.leave();return}return jb(e.current)}},[e,n]),zb(()=>{if(!n)return;let s=null,r=i=>{s=i.key==="Escape"&&!i.repeat?Vb({...o.current.uses(),expanded:!0}):null},a=i=>{s==="expanded"&&!i.defaultPrevented&&(i.preventDefault(),o.current.leave())};return document.addEventListener("keydown",r,!0),document.addEventListener("keydown",a),()=>{document.removeEventListener("keydown",r,!0),document.removeEventListener("keydown",a)}},[n])},Qb=e=>{zb(()=>{let n=e.current?.closest("[data-tab-content]")??null,t=$i(e.current);return()=>{n&&!n.querySelector(t)&&Rs({...Ns(),expanded:!1})}},[e])};import{useEffect as Jb,useMemo as zx,useRef as Yx,useState as Qx}from"react";var Xb=e=>{let n=null,t=()=>{let s=n;s&&!e()&&(n=null,s())};return{run:s=>{n=s,t()},settle:t}};var Zb=(e,n)=>{let t=Yx(e);t.current=e;let[o,s]=Qx(!1),r=zx(()=>Xb(()=>t.current.busy()),[]);return Jb(()=>r.settle(),[r,...n]),Jb(()=>{let a=i=>{i.preventDefault();let{task:l}=i.detail,[d,u]=[!1,!1];r.run(()=>{d=!0,u&&s(!1),t.current.before?.(),l()}),d||(u=!0,s(!0))};return document.addEventListener(ua,a),()=>document.removeEventListener(ua,a)},[r]),o};var Xx=e=>[...e?.standing??[],...e?.failed?[e]:[]].map(({text:n})=>n).join(" "),eh=({root:e,expanded:n,leave:t,covered:o,busy:s,toast:r},a)=>{Qb(e),Yb(e,n,{leave:t,uses:()=>{let i=document.activeElement,l=i!==null&&i!==document.body&&e.current?.contains(i)!==!0;return{layer:o()||l,field:i!==null&&vt(i),line:!1,first:!1,mode:!1,area:!1,picks:!1,branch:!1}}}),Zb({busy:s,before:()=>{let i=Xx(r);i!==""&&fe("local_dimensions/central/toast").then(l=>l.add(Rl(i),{type:"danger",autohide:!1})).catch(B)}},a)};import{useCallback as nL,useEffect as tL,useRef as oh}from"react";import{useCallback as St,useEffect as nh,useMemo as Jx,useReducer as Zx,useRef as Sr}from"react";var eL=250,th=(e,n)=>{let[t,o]=Zx(jd,e,qd),s=Sr(t);s.current=t;let r=Sr(0),a=Sr(null),i=Sr(null),l=St(()=>{let f=i.current;return i.current=null,f?.end(),f?.wanted??null},[]),d=St(({ask:f,competencyid:h,kinds:g})=>{g.length!==0&&z("usage",ht(g.map(P=>({competencyid:h,kind:P,limitnum:Yo}))).then(P=>(P.forEach((k,E)=>o({type:"answer",ask:f,kind:g[E],answer:k,origin:window.location.origin})),null))).catch(()=>null)},[]),u=St(f=>{if(d({...f,kinds:f.kinds.filter(g=>g!=="activities")}),!f.kinds.includes("activities"))return;let h={...f,kinds:["activities"]};z("usage",new Promise(g=>{let P=window.setTimeout(()=>{i.current=null,d(h),g()},eL);i.current={wanted:h,end:()=>{window.clearTimeout(P),g()}}})).catch(()=>null)},[d]);nh(()=>{if(!n){a.current=l()??a.current;return}let f=a.current;a.current=null,f&&u(f)},[n,t.ask,u,l]);let m=St(f=>{let h=++r.current;l(),a.current={ask:h,competencyid:f,kinds:yn(s.current.access)},o({type:"select",ask:h,competencyid:f})},[l]),c=St(()=>{let{competencyid:f}=s.current,h=Wa(s.current);f!==null&&h.length>0&&(o({type:"retry",ask:r.current}),u({ask:r.current,competencyid:f,kinds:h}))},[u]),p=St((f,h)=>o({type:"access",kind:f,access:h}),[]),b=St(()=>{l(),a.current=null,o({type:"clear",ask:++r.current})},[l]);return nh(()=>()=>{l()},[l]),Jx(()=>({state:t,read:m,retry:c,tell:p,clear:b}),[t,m,c,p,b])};var sh=(e,{competency:n,detail:{serial:t,status:o}},s)=>{let r=th(e,s),{read:a,clear:i}=r,l=oh({competency:null,serial:t});tL(()=>{let m=l.current;n===null?(l.current={competency:n,serial:t},m.competency!==null&&i()):(n!==m.competency||o==="ready"&&t!==m.serial)&&(l.current={competency:n,serial:o==="ready"?t:m.serial},a(n))},[n,t,o,a,i]);let d=oh(r.state);d.current=r.state;let u=nL((m,{total:c,partial:p})=>{let{competencyid:b,cells:f}=d.current,h=f[m];b!==null&&h?.status==="ready"&&h.list&&(h.list.total!==c||h.list.partial!==p)&&a(b)},[a]);return{...r,confirm:u}};import{useMemo as oL,useRef as sL}from"react";var rL="template_gone",aL=(e,n,t,o)=>{if(!t)return D(e.hubplans_nowhidden,n);let s=o!==null&&o.counts.cohorts>0&&!o.template.past;return D(e.hubplans_nowvisible,n)+(s?` ${e.hubplans_cohortsget}`:"")},iL=e=>{let n=0,t=async({id:s,name:r},a)=>{let{plans:i,notice:l,labels:d}=e();try{let u=await _r(s,Me(i.now().list.asked.scope));if(u.found&&u.template.visible!==a)return!0;u.found&&l.tell({text:D(d.hubplans_notundone,r),failed:!0})}catch(u){B(u)}return!1},o=(s,r,a)=>{let{id:i,name:l}=s,d=++n,{plans:u,notice:m,labels:c,back:p,hold:b=k=>k}=e(),f=m.end();u.change({type:"flies",id:i,visible:r,serial:d});let h=()=>{p(i)},g=()=>o(s,!r,!0),P=async k=>{if(a&&!await t(s,r)){u.change({type:"landed",id:i,serial:d,visible:null}),await u.readTemplate(i,!0);return}if(!k())return;let E=!1;try{E=(await Om(i,r)).success}catch(W){if(ke(W)){u.change({type:"landed",id:i,serial:d,visible:null}),W.errorcode!==rL&&B(W),await u.readTemplate(i,!0);return}e().notice.tell({text:D(c.hubplans_visibility_unknown,l),failed:!0,back:h}),await u.readTemplate(i,!0),u.change({type:"landed",id:i,serial:d,visible:null}),u.wrote();return}u.change({type:"landed",id:i,serial:d,visible:E?r:null}),u.wrote();let L=await u.readTemplate(i,!0);if(L.kind==="gone"||!e().notice.isLast(f)||!k())return;let T=L.kind==="read"?L.detail:null,M=T?.template.visible??r;e().notice.tell({text:aL(c,T?.template.shortname??l,M,T),back:h,...a||M!==r?{}:{undo:g,more:D(c.hubv2_undo_key,Ft({key:"Z",mod:!0},Wt()))}})};b(z("planvisibility",u.laneOf(i).run(P,i))).catch(B)};return(s,r)=>o(s,r,!1)},rh=e=>{let n=sL(e);return n.current=e,oL(()=>iL(()=>n.current),[])};import{useMemo as uL,useRef as cL}from"react";var dL=e=>{let n=new Map,t=0,o=s=>Ye(s,document.activeElement);return{waits:o,open:async(s,r)=>{let a=performance.now();if(a-(n.get(s)??-1/0)<8e3)return null;n.set(s,a);try{return await r(await fe("local_dimensions/central/plans_windows"))}catch(i){return B(i),null}finally{n.get(s)===a&&n.delete(s)}},withTemplate:(s,r)=>{let{plans:a,notice:i,labels:l}=e(),{detail:d}=a.now(),u=++t;if(d.detail?.template.id===s){r(d.detail);return}let m=document.activeElement;a.readTemplate(s,!0).then(c=>(u!==t||!o(m)||(c.kind==="read"?r(c.detail):c.kind==="lost"&&i.tell({text:l.hubplans_templatefailed,failed:!0})),null)).catch(B)}}},ah=e=>{let n=cL(e);return n.current=e,uL(()=>dL(()=>n.current),[])};import{useMemo as mL,useRef as pL,useState as bL}from"react";var ih=()=>{let[e,n]=bL(0),t=pL(0),o=mL(()=>{let s=r=>{t.current+=r,n(t.current)};return{busy:()=>t.current>0,hold:r=>(s(1),r.finally(()=>s(-1)))}},[]);return{working:e>0,...o}};import{useMemo as lh}from"react";var hL=[],fL=e=>({...e,active:e.active===null?null:ho(e.active),focus:n=>e.focus(String(n)),bring:(n,t)=>e.bring(String(n),t),follow:n=>e.follow(String(n))}),uh=(e,n,t,{opened:o,lists:s})=>{let r=ce(e)?.detail,a=r?.competencies??hL,i=r?.courseaccess??"none",l=lh(()=>Dp(a,t).flatMap(u=>[String(u.id),...o.includes(u.id)&&bo(i,u)?.kind==="some"?vo(u.id,s[u.id]):[]]),[a,t,i,o,s]),d=Pr({ids:l,pane:n,selected:e.competency===null?null:String(e.competency),nameOf:u=>{let m=ho(u);return fo(u)?s[m]?.rows.find(c=>u.endsWith(`/${c.id}`))?.name??"":a.find(c=>c.id===m)?.shortname??""},above:u=>fo(u)?String(ho(u)):null},String);return lh(()=>({keys:d,competencies:fL(d)}),[d])};import{useMemo as vL,useRef as _L}from"react";var gL=e=>{let n=new Set,t=async o=>{let{plans:s,notice:r,labels:a}=e(),i=s.token();r.end();try{let l=await Hm(o),d=l.duedatecleared?` ${a.hubplans_duplicated_nodate}`:"",u=m=>D(a.hubplans_duplicated,m)+d;await Lr(e(),{id:l.id,token:i,filtered:!0,words:u})}catch(l){B(l),s.readList()}};return{duplicate:o=>{if(n.has(o))return;n.add(o);let{hold:s=r=>r}=e();s(z("plancopy",t(o))).finally(()=>n.delete(o)).catch(B)}}},ch=e=>{let n=_L(e);return n.current=e,vL(()=>gL(()=>n.current),[])};import{Fragment as Tr,jsx as He,jsxs as lt}from"react/jsx-runtime";var yL=1180,kL=()=>Es("local_dimensions_plans_master_width"),Si=()=>{},wL=e=>n=>e.find(t=>t.id===n)?.shortname??"",xL=e=>({canedit:e?.detail.competencies.some(({canedit:n})=>n)??!1,courses:e?.detail.courseaccess??"none"}),LL=e=>{let{labels:n,context:t,sitecontextid:o,managessite:s,start:r,linkgone:a,rtl:i}=e,l=xn(null),d=xn(null),u=xn(null),m=xn(null),c=xn(null),p=xn(null),b=xn(null),f=xn(null),h=xn(null),g=xn(null),P={context:b,structure:g,menu:g,commands:g,view:f},k=ec(l,e.room),E=Ts(k),[L,T]=dh(()=>[Wt(),window.matchMedia?.("(pointer: coarse)").matches??!1],[]),{view:M,keep:W}=Zu(),{expanded:v,folds:w,list:N}=M,{words:C,announce:H}=Bt(),S=Ab(H),_=Hb({context:t,sitecontextid:o,start:r}),R=Kb({labels:n,start:r,linkgone:a,notice:S,onKept:_.keep}),{state:x}=R,{list:{asked:O,cancreate:K,rows:A},detail:{id:y}}=x,{scope:I}=O,U=ce(x),{lost:$,again:G}=Us(x.list.status),V=pc(x,$),Z=dh(()=>Kc(x),[x]),te=Pr({ids:Z,selected:y,pane:d,nameOf:wL(A)});vb({list:d,open:y,rows:A.length});let F=Sb({stacked:E,open:y,list:te,root:l,name:c}),q=Au({saved:e.panes,section:"plans",takeStored:kL,hidesbelow:yL,layout:"both",workspace:k,sheet:F.sheet,content:_u,panes:u,fallback:c,onHide:Si}),X=sh(e.usageaccess,x,q.describes),re=db({labels:n,plans:R,uses:X,say:H}),[Y,ae]=Wb(),{keys:Ie,competencies:Fe}=uh(x,m,Y,re),Tt=()=>{F.turned?c.current?.focus():(te.active===null||!te.focus(te.active))&&(c.current??p.current??b.current)?.focus()},Ct=J=>{te.focus(J)||Tt()},At=J=>{(J===null||!Fe.focus(J))&&(Ie.active===null||!Ie.focus(Ie.active))&&Tt()},Ar=gb({alone:V,words:p,place:J=>{J==="panel"?(q.refs.name.current??q.refs.rail.current??h.current??c.current)?.focus():J==="template"&&c.current?c.current.focus():(J!=="plans-list"||V)&&Tt()},onRegion:J=>{J==="plans-list"?F.actIn("list"):(J==="template"||J==="panel")&&F.actIn("template")}}),_o=xn(Si),Ee=wb(E,_o),{layer:We}=Ee,Mt=Gt(n,()=>At(null)),ss=()=>Ee.isOpen()||ct.open||Mt.open()||Ze.open()||ut.open()||F.sheet||fu()||vu(),{working:rs,busy:Mr,hold:j}=ih(),ie=rh({labels:n,plans:R,notice:S,back:Ct,hold:j}),Ne=ch({labels:n,plans:R,notice:S,list:te,hold:j}),Te=ob({labels:n,plans:R,notice:S,stop:Fe,back:At,ask:Mt.ask,hold:j}),Pn=ah({labels:n,plans:R,notice:S}),Ze=xb({labels:n,plans:R,notice:S,courses:re}),ut=ab({labels:n,plans:R,notice:S,order:Te,stop:Fe,back:At,hold:j}),Or=bb({labels:n,plans:R,notice:S,windows:Pn,say:H}),go=tb({plans:R,windows:Pn,exports:Or,writes:Ne,order:Te,setVisible:ie,onFilter:F.toList,onPosition:J=>Ee.open({kind:"position",...J}),onLinks:Ze.show,onAdd:ut.show});lb({labels:n,plans:R,notice:S,list:te,competencies:Fe});let Ci=Mb({labels:n,plans:R,list:te,competencies:Fe,name:c,say:H,onChosen:F.toTemplate}),ct=Xp({labels:n,scope:I,sitecontextid:s?o:null,offershidden:t.offershidden,rtl:i,onPlace:(J,Sn)=>{let Mh=R.token();Pn.open(J,Fi=>J==="new"?Fi.openTemplate({contextid:Sn,token:Mh}):Fi.importTemplates({contextid:Sn})).catch(B)},onNowhere:()=>S.tell({text:n.hubplans_new_nowhere,failed:!0}),onAsk:Ee.close});_o.current=ct.close;let Hr=J=>{U&&!U.waiting&&go.template(J,U.detail.template)},Ir=()=>Ee.open({kind:"keys"}),bh=Bb({root:l,covered:ss,undo:S.undo,keys:Ir});eh({root:l,expanded:v,covered:ss,toast:S.toast,leave:()=>W({expanded:!1}),busy:()=>Ee.isOpen()||ct.open||Mt.open()||Ze.open()||Ze.busy()||ut.open()||F.sheet||Mr()},[We,ct.open,Mt.layer,Ze.layer,Ze.working,ut.layer===null,F.sheet,rs]);let hh=()=>{R.refresh(),re.forget()},fh=()=>W({expanded:!v}),vh=()=>R.goTo({kind:"whole"}),Ai=$u(),[_h,gh]=mh(0),[yh,kh]=mh(0),wh=Rb({root:l,width:k,rtl:i,stacked:E,expanded:v,turned:F.turned,whole:I.kind==="whole",panes:q,footroom:yh}),Mi=S.toast?He(bu,{labels:n,toast:S.toast,onUndo:S.press,onAgain:Si,onClose:S.close,onTold:S.told,onRoom:gh,onPressed:Ai},(S.toast.standing[0]??S.toast).serial):null,Oi=He("div",{className:"local-dimensions-hubv2-treestand",children:He("div",{className:"local-dimensions-hubv2-messageslot",children:Mi})}),Hi=J=>ct.ask("new",J),Ii=J=>ct.ask("import",J),xh={...xL(U),canmanage:K||A.some(({canmanage:J})=>J),mac:L,rtl:i,pointer:!T},Lh=Vp({template:Hr,uses:X,panes:q,folds:w,keep:W,layers:Ee,plans:R}),Eh=J=>{R.select(J),F.toTemplate(J)},Di=()=>He(jp,{labels:n,state:x,usage:X.state,list:N,folds:w,canhide:!E,onClose:E?()=>F.setSheet(!1):void 0,asrows:Nu(q.panel.shown),astable:Ru(q.panel.shown),nameRef:q.refs.name,hideRef:q.refs.button,actions:Lh}),Nh=()=>q.drawn?lt(Tr,{children:[He(aa,{label:n.hubv2_resizepanel,controls:vi,side:"end",region:"panel-divider",rtl:i,width:q.panel.width,bounds:q.panel.bounds,onWidth:q.panel.resize,onReset:()=>q.panel.resize(0,!0),onToggle:()=>q.hide("divider"),dividerRef:q.refs.divider}),Di()]}):He(Gp,{labels:n,buttonRef:q.refs.rail,onShow:()=>q.show(!0)}),Rh=()=>He(Fc,{labels:n,state:x,stop:te,listRef:d,rtl:i,mac:L,message:Mi,room:_h,doing:Or.reading?n.hubplans_reading:"",onNew:Hi,onImport:Ii,onExport:Or.all,plans:{...R,select:Eh},menu:We?.kind==="list"?We.menu:null,onMenu:J=>J?Ee.open({kind:"list",menu:J}):Ee.close("list"),onAct:go.template,onKey:(J,Sn)=>{J==="into"?Ci.enter(Sn):J==="undo"?S.undo():Ir()}}),Ki=J=>Ee.open({kind:"work",menu:J}),Ph=()=>S.tell({text:n.hubplans_move_inplan}),Sh=J=>{R.describe(J),Ee.open({kind:"usage",of:"courses"})},Th=()=>{F.toList(),E||Ct(y)},Ch=()=>He(qp,{labels:n,state:x,plans:R,stop:Ie,pane:m,name:c,menu:We?.kind==="work"?We.menu:null,stacked:E,coarse:T,rtl:i,by:Y,onBy:ae,courses:re,actions:{template:Hr,competency:go.competency,menu:Ki,out:Th,uses:Sh,notinplan:Ph},order:Op({plans:R,order:Te,working:rs,covered:ss,say:H}),onGoing:Ai}),Ah=(J,Sn)=>He(nb,{labels:n,asked:O,fieldRef:J,done:Sn,onTemplate:Ci.show,onCompetency:R.filterBy,onShowHidden:()=>R.showHidden(!0)});return lt("div",{ref:l,...wh,...Ar,onKeyDown:bh,children:[He(tu,{labels:n,context:I.kind==="whole"?t:I.context,rtl:i,stacked:!1,buttons:P,weight:`${E} ${I.kind}`,layer:We?.kind==="bar"?We.bar:null,onLayer:J=>J?Ee.open({kind:"bar",bar:J}):Ee.close("bar"),onContext:J=>{let Sn=_.scopeOf(J);Sn&&R.goTo(Sn)},noun:"templates",whole:I.kind==="locked"?void 0:{label:n.hubplans_wholesite,current:I.kind==="whole",onChoose:vh},searchslot:{label:n.hubplans_search,draw:Ah},children:He(rc,{labels:n,stacked:E,expanded:v,buttonRef:f,rtl:i,mac:L,open:We?.kind==="bar"&&We.bar==="view",onOpen:J=>J?Ee.open({kind:"bar",bar:"view"}):Ee.close("bar"),run:{refresh:hh,keys:Ir,expand:fh}})}),V?lt(Tr,{children:[He(Bs,{labels:n,kind:$?"failed":"site",place:"",cancreate:K,busy:G,corepage:e.wayout.url,titleRef:p,onAgain:R.again,onNew:Hi,onImport:Ii}),Oi]}):lt("div",{className:"local-dimensions-hubv2-body",children:[lt("div",{className:"local-dimensions-hubv2-main",children:[lt("div",{ref:u,className:"local-dimensions-hubv2-panes",children:[F.turned?null:Rh(),E?null:He(aa,{label:n.hubplans_resizelist,controls:La,side:"start",rtl:i,width:q.outline.width,bounds:q.outline.bounds,onWidth:q.outline.resize,onReset:()=>q.outline.resize(0,!0)}),E&&!F.turned?null:Ch()]}),F.turned?lt(Tr,{children:[Oi,He(Nc,{labels:n,state:x,openRef:h,onRoom:kh,menuopen:We?.kind==="work"&&We.menu.kind==="competency",onOpen:()=>F.setSheet(!0),onMenu:Ki,onRemove:J=>go.competency("remove",J)})]}):null]}),E?null:Nh()]}),He("div",{className:"visually-hidden","aria-live":"polite",children:C}),He(sp,{labels:n,state:x,layers:Ee,viewer:xh,notice:S,stop:Fe,order:Te,by:Y,uses:X,courses:re,links:Ze,adding:ut,outcomes:e,back:At,actions:{template:Hr,competency:go.competency},sheet:F.sheet?Di():null,onSheetClose:()=>F.setSheet(!1),onSheetReturn:()=>(h.current??q.refs.name.current??c.current)?.focus(),panelname:q.refs.name,toHome:Tt,questions:lt(Tr,{children:[ct.layer,Mt.layer]})})]})},ph=LL;import{jsx as Cr}from"react/jsx-runtime";var RL=e=>{let[n,t]=Ti(null),[o,s]=Ti(!1),[r,a]=Ti(0),i=NL(null),l=Zi(i,Ji(n!==null,o));EL(()=>{i.current?.isConnected&&z("strings",nl()).then(m=>(l(),a(i.current?.clientWidth??0),t(m),null)).catch(()=>{l(),s(!0)})},[l]);let{wayout:d,frame:u}=e;return n?Cr(as,{labels:n,wayout:d,frame:u,children:Cr(ph,{...e,labels:n,room:r})}):o?Cr(zi,{wayout:d,frame:u}):Cr(ko,{wayout:d,frame:u,place:i})},S1=RL;export{S1 as default};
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
 * What is said of a deletion, of a competency or of a structure: what goes with it, and why core refuses it.
 *
 * Core deletes every descendant of a competency with it, and refuses, answering false with no reason, when
 * the competency or any of them is in use (competency::can_all_be_deleted(): a template, a plan, a course, a
 * user's record or rating, a badge criterion). local_dimensions_competency_delete_check answers the same
 * decision with its reasons; the counts in it are exact only for a site-level manager, and otherwise say
 * which reasons apply. Of a structure the server says yes or no, and how many competencies go with it.
 *
 * Plain words, a name in them as it is: React draws them as text (DeletionQuestion.tsx).
 *
 * @module     local_dimensions/hubv2/deletion
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * What the bulk dock's three actions decide before they ask the server: which competencies an action acts on, in
 * which order, what the appearance window sends, what the delete confirmation says, and the words of each outcome. What runs
 * them is usebulkruns.ts.
 *
 * A move and a delete act on the picked competencies none of whose ancestors is picked too (topmost): core moves and
 * deletes a competency with its descendants, so a descendant would move twice or be deleted with its ancestor. The
 * order is the tree's (depth first, the server's sort), so the same set always runs in the same order. The server
 * decides every write again; these decisions only keep the dock from asking what it knows core refuses.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/bulk
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The courses a competency is linked to, as the window of the links holds them: the rows in their order, the pages read of them,
 * the courses that are open with their activities, and what a change made here or by somebody else does to all that.
 *
 * A page leaves out the courses on screen and not a number of rows, since links are made and removed meanwhile
 * (get_competency_links). How many there are is the server's count, moved by what is done here until the next reading.
 *
 * A course linked in the other tab stands first, under a heading of its own, until the list is read again: it may belong to a page
 * nobody read. With a text in the search the list shows what the server finds for it, so the new ones wait there for the text to
 * go, and the list is known to be old (`stale`).
 *
 * `links` has every course known to be linked, whichever tab learnt it, so that the two say the same of one.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/courselinks
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * What completing a course or an activity does for the competency, and what is said of its link: that it is being saved, that it
 * is, or why it is not.
 *
 * The outcomes and their numbers are the page's, a list for the courses and one for the activities: they are not those of a
 * competency's own rule, where the same number means another outcome.
 *
 * @module     local_dimensions/hubv2/OutcomeSelect
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * What is being written of one link: made, given another outcome, or removed.
 *
 * One request at a time for a link, so that two answers never cross. What is asked meanwhile waits, and only the last of it is
 * sent: a browser that changes a select at each press of an arrow sends two requests and not five. A removal takes the place of the
 * outcome that waited, and nothing is taken after it.
 *
 * A request nobody answered may still be carried out, over what is written after it. So what is stored is read before anything is
 * said of it, and once more after every later write of the same link (`doubt`).
 *
 * Pure: Jest pins it without a server.
 *
 * @module     local_dimensions/hubv2/rowwrites
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The links of one competency, from the press to the last answer: every request of the window "Link courses and activities"
 * (LinksWindow.tsx), what is written of each link (rowwrites.ts) and what the two lists hold (courselinks.ts, linkables.ts).
 *
 * Each change is written at once. What is read and what is written may cross, so a reading of the list is asked again when a link
 * was made or removed after it was asked for, and one that is of before an outcome does not take it back.
 *
 * It outlives its window: a write that is out when the window closes goes on, with what waited after it, and what went wrong with
 * it is told where the person is. Once the last has ended, and only when something was written, the competency is read again.
 *
 * What was written ends the offer to undo the last move, at the first write and once: a later one may come when the window is gone
 * and somebody has moved something since.
 *
 * @module     local_dimensions/hubv2/uselinks
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * Runs a search once the text in its field has rested.
 *
 * @module     local_dimensions/hubv2/userested
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * What a linked course shows once it is open: what it lacks for its outcome to happen, its linked activities with what completing
 * each does, and the ones that can be linked.
 *
 * The search of the activities is in the page: all of a course's are here. Escape closes it before the window, which does it by
 * its button (LinksWindow.tsx). An activity that is linked goes up into the list, and the focus to the next that can be. The list
 * may be out of sight by then, so the search says what was linked last.
 *
 * @module     local_dimensions/hubv2/CourseActivities
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * What the two lists of the window of the links have alike: the search over the rows, what stands in their place when there are
 * none, and the button at their end.
 *
 * @module     local_dimensions/hubv2/ListParts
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
 * The courses a competency can still be linked to, a row each. One that is linked from here keeps its place and has its outcome in
 * place of the button, so several can be linked and set in a row; its activities are in the other list, a press away.
 *
 * @module     local_dimensions/hubv2/LinkableCourses
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * A course a competency is linked to: what opens the row, its name, which leads to the course in another tab, what completing it
 * does, and what removes it. Four stops for the Tab key while it is closed; the ways to its other pages are inside.
 *
 * What can never happen is seen while it is closed, and said whole once it is open. What it holds is brought into sight as it
 * opens, which at the list's end would change nothing one sees but the chevron. One that somebody unlinked meanwhile says so and
 * has nothing to press; it leaves with the next reading.
 *
 * @module     local_dimensions/hubv2/CourseRow
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The list of the courses a competency is linked to, with its search: those linked while the window is open first, under a heading
 * of their own, and the pages read of the others.
 *
 * @module     local_dimensions/hubv2/LinkedCourses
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
 * Where the focus goes in the window of the links from a control that is gone. It is told by the row it was in and not by the
 * element, which may be out of the page with nothing around it: from a row that left to the one after it, from an activity that was
 * linked to the next that can be, from a button whose place another took to that one.
 *
 * @module     local_dimensions/hubv2/linksfocus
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
 * "Link courses and activities": what a competency is linked to and what completing it does, and what else can be linked. A tab
 * for each, which keeps its text, its rows and its scrolling while the window is open.
 *
 * It draws and gives the focus; what is read and written is uselinks.ts's. Every change is saved at once, so nothing waits for a
 * button. What is asked first is what nothing brings back, a removal, and a closing over something nobody knows the end of.
 *
 * The focus never falls on the page's body, where Escape is unheard (heldfocus.ts). What had it is noted by its row and not by the
 * element (linksfocus.ts). One line says what happened, with the name of the course or the activity in it.
 *
 * Whoever sets a course's completion does so in another tab of the browser: what is shown is read again when they are back.
 *
 * @module     local_dimensions/hubv2/LinksWindow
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
 * The question before a window is closed over what it holds: what was changed and not saved, or a save nobody has answered yet.
 *
 * It is the window's own: core's dialogues with a form have none. It is drawn over the window that asks, which draws it beside
 * itself and stays what is open.
 *
 * What is waited for may have words of its own, as an import has, which goes on for minutes.
 *
 * Whether to stop waiting is asked only while there is something to wait for. Once the save was answered the question goes and a
 * yes to it counts no more, or the window would go with an answer nobody saw.
 *
 * @module     local_dimensions/hubv2/askleave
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
 * The lists of the window that adds competencies to a template: a structure's tree, read level by level, and what a text finds in
 * every structure or in one.
 *
 * Each list, a level of a tree or the hits of a text, has its own place and its own count of what the server gave. So a late answer
 * goes where it was asked for or nowhere, and never into what is shown by then.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/plans/addlists
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * A competency of the open template: its place, its colour, its name, its ID number and, when it is of another structure than most
 * of the others, that structure's name; and at its end its courses (courses.ts).
 *
 * It is named by the competency alone and described by the line under its name and by what its end says; its place is told by the
 * tree. Its toolbar is
 * the pointer's (Toolbar.tsx): it comes as the row is pointed at, stays on the one the panel describes, and never takes the
 * focus. For a finger every row has its menu's button, and nothing else, but on a narrow page, whose foot has it.
 *
 * The end is a button of the same kind and always there, so nothing of it moves as the toolbar comes: a number opens the courses
 * under the row, and where there is none it opens the window that links some.
 *
 * Whoever orders the competencies takes the row by any part of it that is no control (RowDrag.tsx). The grip that stands for its
 * number under the pointer is the sign of it, and no handle.
 *
 * @module     local_dimensions/plans/CompetencyRow
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The chosen, in the place of the rows they were picked from: those an adding left out first, each with its reason, and then the
 * others, with the structure each is of. Each has a cross that lets go of it.
 *
 * @module     local_dimensions/plans/AddPicks
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The workspace's multi-selection: the competencies a manager picked for the bulk dock, beside the one competency
 * the panel shows (selection.ts).
 *
 * A set of competency ids, never the framework and never a "load more" item, with an anchor: the last competency
 * toggled, from which Shift+Up and Shift+Down extend. `base` is the set as it stood when the anchor was set, so a
 * range drawn from the anchor replaces the previous range instead of piling ranges up (the APG multi-select
 * listbox's Shift+arrow). The set survives opening and closing branches (it names ids, not rows) and loses the ids
 * that leave the tree (prune): a deleted competency, or one forgotten after a move.
 *
 * One rule says who may pick (mayPick), and every way of picking asks it: the box, the keys, a click held with a key, the area
 * and what a reload gives back.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/multiselect
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The rows of the window that adds competencies: a structure's tree, whose levels are read as they are opened, or what a text
 * found, by structure and with the way to each.
 *
 * It is a tree with one Tab stop that picks several, as the Competencies tab's is for a manager: a press on a row, Space and Enter
 * pick it, with Shift the rows from the last one, and the arrows open and close its branches. One the template has is there, off,
 * and says so. The box is a picture of what the row says by itself.
 *
 * What reads on at a list's end is a row, so that the keys reach it; the first level's goes on by itself as it comes into sight.
 *
 * @module     local_dimensions/plans/AddTree
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * What the window that adds competencies to a template has picked, and the one request that adds them.
 *
 * The picks outlive the list they were made in: another text or another structure takes none of them away, and the window lists
 * them. They are not changed while a request is out, or the answer would be about others.
 *
 * Each ending has its answer here. Some refused: the window stays, with a reason for each. Refused whole: it stays with what was
 * picked, and says why. No answer: the template is read, and those that are there by then were added; when that reading is lost
 * too nobody knows, and it can be read again. An answer that comes after the window was left is handed to the page.
 *
 * @module     local_dimensions/plans/useadd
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
 * What the window that adds competencies reads: the structures offered, the open levels of each one's tree, and what a text finds.
 *
 * A text of two characters or more is looked for once it has rested, or at once by Enter; until its answer comes what was shown
 * stays. Every tree stays as it was left, with its open branches, while the window is open. An answer goes to the list it was asked
 * for: one that comes after its text was replaced changes nothing of what is shown.
 *
 * @module     local_dimensions/plans/useaddlists
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * "Add competencies to …": what a template may take, looked for in every structure or opened level by level in one, and added
 * several at a time.
 *
 * It draws and gives the focus; what is read is useaddlists.ts's, and what is picked and sent useadd.ts's. The picks stay whatever
 * is shown, and a button beside those of the window lists them in the place of the rows. The line over the buttons says what an
 * adding does to other people before it is done.
 *
 * It closes by itself once everything is in. With something picked, or a request out, it asks first.
 *
 * @module     local_dimensions/plans/AddWindow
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
 * What a competency's row says of its courses, and the rows of what is open under it.
 *
 * "No course" says something of the site, so it is said only to whom nothing can be left out. To whoever manages some courses the
 * words are of those, and are the same whether or not there are others. Whoever is told of none is told nothing, least of all a 0:
 * the word for that is of the viewer, and the panel says it once.
 *
 * A row under a competency has a key of its own, the competency's with what it is after a stroke: one course may be under two.
 *
 * Pure: Jest pins it.
 *
 * @module     local_dimensions/plans/courses
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The courses of a competency, under its row: the second level of the tree. Each row has one thing in it, a link or a button, which
 * the keyboard presses by the row's own Enter: none of them is a stop of the Tab key.
 *
 * What could not be read is said here, with the way to ask again, and is never "no course". The grey lines of a wait come after a
 * moment, or every row that is opened would flicker.
 *
 * @module     local_dimensions/plans/CourseRows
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
 * here: who may drag, which is asked of the command that moves one by a place, so nobody does where the list is not in the plan's
 * order; what waits, which is a row while anything of its
 * template is being written; and that a drop is one more way to the one door of every move (useorder.ts).
 *
 * All that is drawn is for the eye, and the command is the way for whoever uses no mouse.
 *
 * @module     local_dimensions/plans/RowDrag
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The competencies of a template under the structures they are of: each structure and, in it, each competency they stand under, in
 * the order in which the plan first comes to one of theirs. It is a way to look at the plan, and no order of its own.
 *
 * Those of a structure's first level stand right under its name, whatever comes first in the plan: after others they would be read
 * as of the one named over those.
 *
 * Pure: Jest pins it.
 *
 * @module     local_dimensions/plans/structures
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The competencies of the open template, in the middle of the Learning plans tab: in the plan's order, where they are dragged and
 * moved by key, or under their structures, where they are only looked at; and under each that is open its courses.
 *
 * What a row does, by a press or by a key, is asked of commands.ts first, so that no key does what the menu refuses.
 *
 * @module     local_dimensions/plans/Competencies
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The switch between the plan's order and the structures, over the competencies of a template: the Design System's segmented
 * control as a view switch, one pressed cell of two. Its thumb slides under the one that is pressed.
 *
 * @module     local_dimensions/plans/OrderSwitch
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The middle of the Learning plans tab: the open template's title with what can be done to it, and its competencies in the plan's
 * order.
 *
 * The rows are Competencies.tsx's. It decides nothing: what is offered is asked of commands.ts, for the title's buttons as for the
 * rows' toolbars and the keys, and what was asked for is told to the workspace, which has the menus and the windows. Only what the
 * panel describes is changed here.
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
 * What the panel asks of the workspace, of the workspace's own parts.
 *
 * @module     local_dimensions/plans/panelactions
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
 * What changes the competencies of the open template: their order, a removal, and the undo of either and of an adding, which is
 * useadding.ts's.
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
 * The window "Add competencies to …" on the Learning plans tab (AddWindow.tsx): what it asks of this tab, and what is done and
 * told once it ended.
 *
 * What it adds is written in the template's own lane, after what was asked before, and ends the offer to undo the last thing done.
 * All it added is one thing done, told once: as the window goes, with an Undo that takes those out and no other, or in a message
 * of its own when the answer comes after somebody left it. What nobody knows is said until the template was read, and then what
 * that has; whose doing it was nobody knows either, so nothing offers to undo it.
 *
 * The template may be another than the open one: it stays as it was, and nobody is taken to it.
 *
 * @module     local_dimensions/plans/useadding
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
 * The competencies of the open template whose courses are shown under them, and those courses.
 *
 * The number of a row came with the template and its courses are read as it is opened, by the same rule (competency_usage). One
 * that is another by then is put in the row; and courses read before the number changed are read again, so the two are never told
 * apart for long. So is what the panel and the window of the uses read: the last answer has the word, wherever it was asked.
 *
 * What was read is kept while the template stays open, until forget(): the person asked for all of it anew, or something was
 * linked. What is open then is read again under what it shows.
 *
 * @module     local_dimensions/plans/usecourses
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
 * The window "Link courses and activities" on the Learning plans tab: what its links need of this tab (hubv2/uselinks.ts).
 *
 * What is linked is the competency's and not the template's, so nothing here writes the template. Once something was written it is
 * read again all the same: the numbers of the rows, what is open under them and the panel all come from that. The first write
 * ends the offer to undo the last thing done, and what goes wrong after the window closed is told in the tab's message.
 *
 * @module     local_dimensions/plans/uselinkswindow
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
 * How the competencies of a template are drawn: in the plan's order, or under their structures. It is kept for the visit and
 * written in no preference: somebody who finds the drag gone the next day would not know why.
 *
 * @module     local_dimensions/plans/userowsby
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
 * The Tab stop of the competencies' pane (usestop.ts), where the courses of an open one are rows too, under keys of their own
 * (courses.ts): one of a competency is the competency's number.
 *
 * Whatever changes the competencies knows those alone, and is given the same stop by their numbers.
 *
 * @module     local_dimensions/plans/useworkstop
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
