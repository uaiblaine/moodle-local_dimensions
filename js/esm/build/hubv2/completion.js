import{fillCount as u}from"./strings";/**
 * How a competency is completed, in the panel's words: what its rule asks of its children, and what happens when they
 * give it.
 *
 * The rule is read from the framework's insights once they are there, since they know which children still exist, and
 * from the competency's own configuration before. A competency without a rule is not said to be assessed by hand: what a
 * course or an activity does on its completion can still complete it.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/completion
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const s=["none","evidence","complete","recommend"],m={none:"hubv2_done_nothing",evidence:"hubv2_done_evidence",complete:"hubv2_done_complete",recommend:"hubv2_done_recommend"},l=e=>{const n=Number(e);return Number.isFinite(n)?Math.trunc(n):0},p=e=>{let n=null;try{n=JSON.parse(e||"null")}catch{}const r=(Array.isArray(n?.competencies)?n.competencies:[]).filter(t=>typeof t=="object"&&t!==null);return{required:l(n?.base?.points),available:r.reduce((t,i)=>t+l(i.points),0),requiredchildren:r.filter(t=>l(t.required)!==0).length}},a=e=>{const o=((e.ruletype??"").split("\\").pop()??"").replace(/^competency_rule_(?=(?:all|points)$)/,""),r={required:0,available:0,requiredchildren:0};return{type:o,outcome:s[e.ruleoutcome]??"",...o==="points"?p(e.ruleconfig):r}},h=(e,n,o)=>{if(!n.ruletype)return{main:e.managecompetencies_norule,more:n.haschildren?[e.hubv2_done_norule]:[],never:!1};const r=o??a(n),t=e[m[r.outcome]??""]??"",i=o!==null&&!o.canfire;return r.type==="points"?{main:u(e,"hubv2_done_points",r.required),more:[u(e,"hubv2_done_available",r.available),r.requiredchildren>0?u(e,"hubv2_done_required",r.requiredchildren):"",t].filter(c=>c!==""),never:i}:{main:r.type==="all"?e.hubv2_done_all:n.rulelabel,more:t===""?[]:[t],never:i}};export{h as completionOf};
