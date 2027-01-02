# Core 5.3: what a learning plan template change does to existing plans

Read from source on 2027-01-01; nothing was run (no PHPUnit, no queries). [I] = inferred, not read.
Paths: CORE = public ; PLUG = the plugin
api = CORE/competency/classes/api.php ; tests = CORE/competency/tests/api_test.php unless said.
Plan statuses: draft 0, active 1, complete 2, waiting review 3, in review 4 (competency/classes/plan.php:42-54).

## 0. Which statuses a template-based plan can have
- Created ACTIVE only: api:2557 (single), api:2632 (cohort). create_plan refuses a templateid (api:2511).
- Review and (un)approve refuse template plans: api:2877, 2912, 2948, 2984, 3023, 3061. update_plan refuses them (api:2747).
- reopen_plan sets ACTIVE (api:3138-3200).
- So through the API a template plan is only ACTIVE or COMPLETE; draft / waiting / in review exist only for individual or unlinked plans. [I: conclusion over those lines; a direct DB write or the test generator can still make others.]

## 1. Add / remove / reorder a template competency
- A non-complete template plan stores no competency list: plan::get_competencies reads competency_templatecomp live (plan.php:213-228). The change shows at once in every active plan of the template.
- A complete plan reads its archive competency_usercompplan (plan.php:216-218), so it does not change. Test: test_completed_plan_doesnot_change (tests:2940).
- add: api:2185-2213. Refuses a hidden-framework competency (api:2199-2201); duplicate returns false. New sortorder = current count, so it goes last (template_competency.php:236-240).
- remove: api:2221-2243. Only the templatemanage check; no refusal for plans, ratings or completion, and no transaction with anything else. Deletes the link row and closes the sortorder gap (template_competency.php:274-283).
- reorder: api:2254-2297, rewrites sortorder only; archives keep their own sortorder (api:4123-4165). Test for permissions: test_reorder_template_competencies_permissions (tests:1866).
- usercompetency (rating) and evidence: none of the three functions touches them (lines above). A rating is per user+competency (unique index useridcompetency on competency_usercomp). An active plan with no rating row shows a blank relation (api:3289-3345).
- None of the three updates template.timemodified, plans, or fires an event (api:2185-2297).
- Adding back: rating and evidence are still there and reappear; the position is lost (goes last). Completed archives are unaffected.
- Reopening a completed plan deletes its archive (api:3166-3169) and it reads the CURRENT template again, so the completion snapshot is lost. Test: test_update_plan_manage_archived_competencies (tests:1468) shows the archive rows going to 0.
- Related: a competency used by a template, plan, course, rating, archive or badge cannot be deleted (competency.php:774-808).

## 2. Due date
- update_template (api:1906-1953): if duedate, shortname, description or descriptionformat differ, plan::update_multiple_from_template runs one UPDATE of all four on every plan with templateid = template and status != COMPLETE (plan.php:581-607). No plan validation, no plan events, plan.timemodified untouched. Test: test_update_template_updates_plans (tests:648).
- Excluded: COMPLETE plans; unlinked plans (templateid null).
- Template validation (template.php:174-194): an unchanged value always passes; a new non-zero value must be > now - 600 s. Older past dates are refused. Test: template_test.php test_validate_duedate.
- A date in (now-600, now] is accepted and copied to open plans, which the next complete task run completes [I: from task criteria plan.php:549-553]. A date in (now, now+600] also passes, unlike the plan's own "too soon" rule, which template plans skip (plan.php:634-667).
- A past template or plan date can be changed to a future one or to 0. Plans past due but still ACTIVE get the new value. Plans already completed by the task stay complete with the old date.
- Set to 0: open plans get 0 and are never auto-completed (plan.php:551).
- reopen_plan keeps the plan's own date unless it is <= now+600, then sets 0 (api:3172-3174); it does not take the template's current date until the next template update that changes one of the four fields. Test: plan_test.php test_validate_duedate.

## 3. Hidden template (visible = 0)
- create_plan_from_template and create_plans_from_template_cohort throw (api:2548-2550, 2617-2619). Test: test_hidden_template (tests:2912); a hidden template can still be linked to a cohort (same test).
- Sync task filters t.visible = 1 (template_cohort.php:204-206). Test: task/task_test.php test_sync_plans_from_cohorts_task. Plugin task refuses too (PLUG classes/task/sync_template_cohort.php:145-165).
- Existing plans do not change: visible is not in the propagation list (api:1924-1929); test_update_template_updates_plans asserts this with visible=0.
- Learners: plan.php get_competencies, list_plan_competencies (api:3289) and list_user_plans (api:2373-2397) never read template.visible, so plans stay listed and readable [I: "no check in these paths"; UI not run]. PLUG plan_access/view_plan_summary_page/view-plan.php: grep for "visible" found no template check.
- Managers: list_templates shows hidden ones unless onlyvisible (api:1997-2030); count/list_templates_using_competency filter visible for viewers without templatemanage (api:2065-2107). The core list marks "(hidden)" and the template plans page replaces the create form with a notice (admin/tool/lp/template_plans.php:77-79).
- Re-showing: update_template bumps timemodified, so the next task run creates missing plans (template_cohort.php:192-195); same task test.

## 4. Name / description
Propagates to every non-complete linked plan (plan.name = shortname, description, descriptionformat): api:1924-1948, plan.php:581-607. Complete and unlinked plans keep theirs. Same test as 2. A reopened plan keeps its old text until the next template edit of those fields [I].

## 5. Delete
api:1838-1895, one delegated transaction: (1) cohort links deleted; (2) every plan of templateid is deleted (deleteplans=true, default) or unlinked; (3) template_competency rows; (4) template; event competency_template_deleted.
- Tests: test_delete_template (tests:1931), test_delete_template_delete_plans (3244), test_delete_template_unlink_plans (3283).
- Delete plans, ACTIVE: plancomp rows and plan (api:2823-2855). COMPLETE: also its archive (api:2844-2846). usercompetency and evidence stay. Test: test_delete_plan_manage_archived_competencies (1666). Plan comments: delete_plan does not delete them (no such call in it); cleanup elsewhere not shown.
- Unlink, ACTIVE: competencies copied to the plan, origtemplateid set (section 7). COMPLETE: unlink throws coding_exception (api:2690-2692), so deleting a template with any completed plan in unlink mode fails as a whole [I: rollback on uncaught exception; no core test of this case].
- Each plan also needs planmanage on that user (api:2683, 2829); one refusal aborts the delete [I: same rollback].
- Plans unlinked earlier are not touched; their origtemplateid then points to a deleted id [I: the delete selects only templateid, api:1869].
- template.has_plans / template_has_related_data (api:3706) counts only templateid plans; test_template_has_related_data (3224).
- Plugin: local_dimensions_template_delete_check returns plancount (all statuses) and completedcount (PLUG classes/external/template_delete_check.php:70-84). The hub modal shows counts, does not offer unlink when completed > 0, and requires a choice (PLUG amd/src/central/plans.js:253-318). It then calls core_competency_delete_template. It is a UI pre-check only: core itself is unchanged. Observer on template_deleted removes the template's custom field data, built-in images and caches (PLUG classes/observer.php:121-140).

## 6. Cohort link
- create_template_cohort (api:2308-2335) only inserts the relation. No event observer in core creates plans on cohort_member_added (lib/db/events.php:61-62 is badges).
- Task core\task\sync_plans_from_template_cohorts_task: minute 'R' every hour (lib/db/tasks.php:341-349). It picks members with no plan where templateid OR origtemplateid = template, AND (cm.timeadded, tc.timecreated or t.timemodified >= last run), template visible, duedate 0 or future (template_cohort.php:189-232; lib/classes/task/sync_plans_from_template_cohorts_task.php). Errors per user are swallowed into debugging().
- Manual/plugin path create_plans_from_template_cohort (api:2600-2665): ALL members with no linked plan, no timestamp filter and NO duedate filter (template_cohort.php:102-122); members the caller cannot manage are skipped silently (api:2649-2652).
- Core page template_cohorts.php creates at most 50 at once and none if the due date has passed (lines 37, 71-90).
- Plugin: add_template_cohort and sync_template_cohort queue an adhoc task (PLUG classes/external/add_template_cohort.php:82; sync_template_cohort.php:81; classes/task/sync_template_cohort.php:82-113) with recreateunlinked always false (no caller passes true), a lock, and refusal() that checks enabled, readable, visible, cohort visibility, but NOT the due date (:145-165). So a plugin attach or sync on a template with a past due date creates ACTIVE plans already past due (create validates nothing for template plans, plan.php:637), which the complete task then completes [I]. add_template_user_plan.php:85 has no due-date check either; core's page blocks creation when duedate < now+900 (template_plans.php:80-82).
- Member leaves cohort: plans stay (task_test.php test_sync_plans_from_cohorts_task). Cohort unlinked: only the relation is deleted (api:2344-2362), plans stay. Cohort deleted: relations deleted (api:4824-4827), hooks_test.php test_hook_cohort_deleted.
- UNLINKED plan of a member: never recreated by the task or the default manual path (origtemplateid match). Same task test. Only recreateunlinked=true would.
- DELETED plan of a member: nothing records the deletion.
  * Task: not recreated while the three timestamps are older than the last run (task test, "Test a user plan deleted will not be recreated").
  * Task WILL recreate it after any update_template (even name or visibility, it bumps timemodified), after unlink+relink of the cohort (new tc.timecreated), or after the member is removed and re-added (new timeadded). Read from the SQL at template_cohort.php:192-195; the deleted-then-edited case has no core test.
  * Any manual create/sync (core cohort page for a newly added cohort, plugin sync button or attach) recreates it at once (no timestamp filter).

## 7. Unlink a plan
api:2675-2722: needs planmanage; refuses COMPLETE; copies the current template competencies into competency_plancomp with sortorder 0..n-1; origtemplateid = old id, templateid = null. Name, description, due date, status, ratings, evidence kept. Afterwards: no template propagation; editable; reviewable; competencies can be added/removed (api:3353-3425). No relink: update_plan refuses setting a templateid (api:2732-2760). The (templateid/origtemplateid) match blocks a new plan from the cohort task. A manual create_plan_from_template for that user only checks templateid (api:2575-2579), so it DOES create a second plan.
Test: test_unlink_plan_from_template (tests:567).

## 8. Duplicate
- Core api:1798-1826: copies the template row (shortname with "copy" suffix, description, format, duedate, visible, context) and competencies in order. Not: cohorts, plans. Needs templatemanage.
- No transaction. [I] Two failure modes read from code, not run, no core test found for duplicate_template: (a) a template whose due date is more than 600 s past fails validation on create (template.php:187-191), so it cannot be duplicated; (b) a competency from a now-hidden framework throws at api:2199 after the new template exists, leaving a partial copy.
- Plugin local_dimensions_duplicate_template (PLUG classes/external/duplicate_template.php:65-92) calls core, then helper::copy_template_plugin_data (classes/helper.php:3986+): template custom fields except the ID number, their embedded files, the two built-in image areas, caches; fires template_duplicated. Does not copy cohorts or plans. It inherits (a) and (b). Cohort role rows or enrolment settings: not copied by that helper.

## 9. Completion
- Only two callers of api::complete_plan in core: the web service (competency/classes/external.php:2784) and complete_plans_task (lib/classes/task/complete_plans_task.php:63). Rating all competencies does not complete a plan.
- Task: hourly, random minute (lib/db/tasks.php:332-340); plans with duedate > 0 AND < now AND status ACTIVE (plan.php:549-553). Not draft/waiting/in review. Test: task_test.php test_complete_plans_task. A hidden template does not stop it.
- complete_plan (api:3083-3128): archives rating/proficiency of each current competency into competency_usercompplan (api:4123-4165; blank row when unrated), sets COMPLETE. Evidence is not copied; a completed plan lists evidence with timecreated <= plan.timemodified (api:4195-4240). Tests: test_complete_plan (741), test_complete_plan_doesnot_change_order (1576), test_add_evidence_complete (2065).
- Reopen: section 1. A reopened plan whose date was near/past has duedate 0.

## 10. Capabilities (lib/db/access.php:2287-2453)
| Operation | Capability, context | Code |
|---|---|---|
| add/remove/reorder competency, update (incl. due date, visibility, name), duplicate, delete template, unlink cohort | templatemanage, template context (system or category) | api:1798-2362 |
| link cohort | templatemanage + moodle/cohort:view if the cohort is hidden | api:2308-2327 |
| create one plan | templateview or templatemanage on template AND planmanage on the user | api:2535-2590 |
| create plans for cohort | template view + cohort:view if hidden; per member planmanage (skips) | api:2600-2665 |
| unlink / delete / complete / reopen plan | planmanage on the user context, or planmanageown on own (planmanagedraft/owndraft for draft) ; no template cap | plan.php:140-145, 383-411; api:2683, 2829, 3095, 3150 |
| delete template | templatemanage AND planmanage for every affected plan owner | api:1842, 1869-1871 |
| read template | templateview or templatemanage | template.php:125-137 |
Defaults: templatemanage, templateview, planmanage(draft), planview(draft): manager only. planmanageown, planmanageowndraft, planviewowndraft: nobody. planviewown: user. cohort:view: editingteacher, manager (access.php:783-791). The tasks run as the cron admin [I].

## 11. Core template pages vs the plugin hub
Core (admin/tool/lp): learningplans.php list (cohort and plan counts linking to their pages; edit, duplicate, delete); templatecompetencies.php (add/remove/reorder, linked courses list per competency, "no linked courses" badge, related competencies, statistics: competencies linked to courses %, plans completed %, proficiency % over archived ratings, 3 least proficient — classes/template_statistics.php, output/template_competencies_page.php); template_plans.php (pageable, sortable table with identity fields and each plan name linking to plan.php; add users); template_cohorts.php (add, stop syncing; warnings for hidden / past due).
Plugin (grep of classes, amd/src, templates, js/esm/src):
- Links to core template pages: only the report builder entity to templatecompetencies.php (classes/reportbuilder/local/entities/template.php:168). No link to learningplans.php, edittemplate.php, template_plans.php, template_cohorts.php.
- No equivalent found for the statistics block (no call to count_user_competency_plans_for_template or least_proficient).
- Participants grid returns no plan URL and no identity fields (classes/external/list_template_participants.php returns); plan.php is linked only from the reportbuilder plan entity and the plan summary page.
- Template competency rows in templates/central/plans.mustache show no linked courses (grep "course" = 0); whether the detail opened from a row lists them: not checked.
- No due-date warning in the hub's cohort/user creation (see 6). Has: edit, duplicate, delete, add/remove/reorder, cohorts, users add/unlink/delete.

## 12. Cheap per-template queries (shape only, not run)
Indexes (lib/db/install.xml): competency_plan (userid,status), (templateid), (status,duedate); none on origtemplateid. competency_templatecomp: foreign keys templateid, competencyid ([I] XMLDB indexes foreign keys). competency_templatecohort (templateid), unique (templateid,cohortid). cohort_members unique (cohortid,userid), FK userid. competency_coursecomp unique (courseid,competencyid), FK competencyid.

a) plans by status:
 SELECT templateid, status, COUNT(1) FROM {competency_plan} WHERE templateid :in GROUP BY templateid, status
 Unlinked (scan, no index): same on origtemplateid with templateid IS NULL.
b) past due, still open:
 SELECT templateid, COUNT(1) FROM {competency_plan} WHERE templateid :in AND status = 1 AND duedate > 0 AND duedate < :now GROUP BY templateid
c) competencies with no course:
 SELECT tc.templateid, COUNT(tc.id) FROM {competency_templatecomp} tc WHERE tc.templateid :in AND NOT EXISTS (SELECT 1 FROM {competency_coursecomp} cc WHERE cc.competencyid = tc.competencyid) GROUP BY tc.templateid
 (core's version: template_competency.php:149-164; neither looks at course visibility.)
d) members without a plan:
 SELECT tc.templateid, COUNT(DISTINCT cm.userid) FROM {competency_templatecohort} tc JOIN {cohort_members} cm ON cm.cohortid = tc.cohortid WHERE tc.templateid :in AND NOT EXISTS (SELECT 1 FROM {competency_plan} p WHERE p.userid = cm.userid AND (p.templateid = tc.templateid OR p.origtemplateid = tc.templateid)) GROUP BY tc.templateid
 (inner probe uses userid index.)
e) plan holders in no linked cohort:
 SELECT p.templateid, COUNT(p.id) FROM {competency_plan} p WHERE p.templateid :in AND NOT EXISTS (SELECT 1 FROM {competency_templatecohort} tc JOIN {cohort_members} cm ON cm.cohortid = tc.cohortid AND cm.userid = p.userid WHERE tc.templateid = p.templateid) GROUP BY p.templateid
Counts are not filtered by per-user capability or deleted users; add JOIN {user} u ... u.deleted = 0 if shown as people. (hook_user_deleted removes plans, api:4834+.)

## Source mismatches seen
- Core page refuses creation for a past due date; the API manual path and the plugin do not (6).
- Template due-date validation allows (now-600, now+600]; plan validation would refuse it (2).
- The core test "deleted plan will not be recreated" holds only while nothing bumps the three timestamps (6).
