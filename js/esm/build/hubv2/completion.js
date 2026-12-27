import{readRule as d}from"./rulefacts";import{weakDefault as p}from"./scalefacts";import{fill as a,fillCount as l}from"./strings";/**
 * How a competency is completed, in the panel's words: what its rule asks of its children, and what happens when they
 * give it.
 *
 * The rule is read from the framework's insights once they are there, since they know which children still exist, and
 * from the competency's own configuration before. A competency without a rule is not said to be assessed by hand: what a
 * course or an activity does on its completion can still complete it. Nor is one said to be completed by a rule that gives a value
 * which is not proficient.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/completion
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const _=["none","evidence","complete","recommend"],h={none:"hubv2_done_nothing",evidence:"hubv2_done_evidence",complete:"hubv2_done_complete",recommend:"hubv2_done_recommend"},s=r=>{const{type:o,outcome:n,needed:i,listed:e}=d(r);return{type:o,outcome:_[n]??"",required:i,available:e.reduce((t,u)=>t+u.points,0),requiredchildren:e.filter(t=>t.required).length}},g=(r,o,n,i)=>{if(!o.ruletype)return{main:r.managecompetencies_norule,more:o.haschildren?[r.hubv2_done_norule]:[],never:!1};const e=n??s(o),t=e.outcome==="complete"?p(i):null,u=t===null?r[h[e.outcome]??""]??"":a(r.hubv2_rule_notproficient,t),c=n!==null&&!n.canfire;return e.type==="points"?{main:l(r,"hubv2_done_points",e.required),more:[l(r,"hubv2_done_available",e.available),e.requiredchildren>0?l(r,"hubv2_done_required",e.requiredchildren):"",u].filter(m=>m!==""),never:c}:{main:e.type==="all"?r.hubv2_done_all:o.rulelabel,more:u===""?[]:[u],never:c}};export{g as completionOf};
