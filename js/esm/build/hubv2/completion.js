import{readRule as s}from"./rulefacts";import{weakDefault as p}from"./scalefacts";import{fill as b,fillCount as m}from"./strings";/**
 * How a competency is completed, in the panel's words: what its rule asks of its children, and what happens when they
 * give it.
 *
 * The rule is the one of the newest reading (ruleAt()), for the panel and for whatever else says something of it.
 *
 * A competency without a rule is not said to be assessed by hand: what a course or an activity does on its completion can still
 * complete it. Nor is one said to be completed by a rule that gives a value which is not proficient.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/completion
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const a=["none","evidence","complete","recommend"],v={none:"hubv2_done_nothing",evidence:"hubv2_done_evidence",complete:"hubv2_done_complete",recommend:"hubv2_done_recommend"},d=t=>a.find(n=>n===t)??"none",f=t=>{if(!t.ruletype)return null;const{type:n,outcome:e,needed:l,listed:o}=s(t),r=o.reduce((u,i)=>u+i.points,0);return{type:n,label:t.rulelabel,outcome:d(a[e]),needed:l,available:r,listed:o,never:n==="points"&&(o.length===0||r<l)||n==="all"&&!t.haschildren}},y=(t,n)=>{if(n===null||(t.readat??0)>(n.answer.readat??0))return f(t);const e=n.rules.get(t.id);return e?{type:e.type,label:e.label,outcome:d(e.outcome),needed:e.required,available:e.available,listed:e.children,never:!e.canfire}:null},O=(t,n,e,l)=>{if(e===null)return{main:t.managecompetencies_norule,more:n.haschildren?[t.hubv2_done_norule]:[],never:!1};const o=e.outcome==="complete"?p(l):null,r=o===null?t[v[e.outcome]]??"":b(t.hubv2_rule_notproficient,o),{never:u}=e,i=e.listed.filter(c=>c.required).length;return e.type==="points"?{main:m(t,"hubv2_done_points",e.needed),more:[m(t,"hubv2_done_available",e.available),i>0?m(t,"hubv2_done_required",i):"",r].filter(c=>c!==""),never:u}:{main:e.type==="all"?t.hubv2_done_all:e.label,more:r===""?[]:[r],never:u}};export{O as completionOf,y as ruleAt};
