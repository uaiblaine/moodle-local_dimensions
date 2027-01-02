# Inventory: what the Learning plans tab does today

Read from the source at `55ca9e23` (`origin/main`, 2026100588) on 2027-01-01. Paths are the plugin's; core paths are under
`public/` of Moodle 5.3. Where the page was opened too, `README.md` says so. Where each thing goes in the proposal: `parity.md`.

Abbreviations: T = `templates/central/plans.mustache`; P = `classes/output/dynamictabs/plans.php`; J = `amd/src/central/plans.js`; TR = `amd/src/central/plans_transfer.js`; EM = `amd/src/central/enrol_methods.js`; PU = `amd/src/central/participants_users.js`; CM = `amd/src/central/cohort_manager.js`; RM = `amd/src/central/roles_manager.js`; PM = `amd/src/central/participants_manager.js`; S = `lang/en/local_dimensions.php`; X = `classes/external`.

## 1. Surfaces

| Surface | Shows | When | Empty / loading / error | Source |
|---|---|---|---|---|
| Tab strip entry "Learning plans" (graduation-cap icon) | Second tab of the hub | `template::can_read_context()` of the chosen context | Only the active tab is rendered server side; switching loads it by AJAX | central.php (`$tabs` loop, `$tabicons`); P:72-79 |
| Context bar: "Context" switch (System / Course category), category autocomplete | Governs both tabs; System button only if the viewer may read at site | Always on this tab (covered only by the Competencies workspace) | Category picker placeholder "Select a course category" (S:1651) | templates/central/contextbar.mustache:86-116; amd/src/central/context.js:369-383 |
| Context bar: counter | "N plans in this context" (it counts visible TEMPLATES) | Hidden while no category is chosen | none | contextbar.mustache:119-124; S:243; classes/output/central/contextbar.php (`export_for_template`); classes/helper.php:2430-2445 |
| Context bar: "Refresh" | Reloads the active tab | Always | Icon spins, button disabled | contextbar.mustache:126-128; context.js:243-272 |
| Context bar: "Show hidden categories" switch | Affects the category search | Course-category mode, not locked, viewer has `moodle/category:viewhiddencategories` at site | none | contextbar.mustache:99-103; contextbar.php `offers_hidden()` |
| Context bar: locked label | "Course category" + name, no switch or picker | Entered from a category's More menu | none | contextbar.mustache:80-85 |
| Need-a-category notice (replaces the whole tab) | "Choose the course category first, then select the competency structure stored in that category context." | coursecat mode with no valid category | This is the empty state | T:140-142; S:1664 |
| Toolbar line | "Templates listed: N"; "Import templates"; "Export templates" | Import: manager. Export: list not empty and `templateview` | N includes hidden templates | T:149-165; P:127-129 |
| "Show hidden templates" switch (above the toolbar) | Reveals hidden rows (client side) | Only when the list holds at least one hidden template | none | T:145-147; P:323-328 of export array; J:177-191 |
| Left panel "Templates": title + gear | Gear shows/hides the two list switches | Always | Panel open by default | T:170-178; J:769-777 |
| List switches | "Show identifiers", "Show due date" | Gear panel open | Off by default | T:180-195; J:451-482 |
| Search box | "Search by name or ID number"; client side, lower-case substring, no accent folding | Always | "No templates match the current search." | T:197-205, 268-270; J:151-169 |
| "New template" button | Opens template form | Manager | none | T:206-210 |
| Competency filter | Label "Filter by competencies", chips with x, "Add to filter", "Clear competency filter" (only when filtered) | Always | Picker is hidden until "Add to filter"; server search returns 25, over that "Too many matches. Refine your search..." | T:213-246; amd/src/central/competency_datasource.js:36-51; S:1764 |
| Template row | Icon, name, ID number (switch), due date (switch), competency count, "Hidden" badge | Per template; selected row highlighted | Row hidden if template hidden and switch off | T:250-266; styles.css:7692-7721 |
| List empty state | "No learning plans found." or, filtered, "No learning plans contain this competency." | No templates | The detail pane, the resizer and the footer are all absent | T:271-278, 283; S:1705, 218 |
| Resizer between panels | Drag, ArrowLeft/Right 24px, double-click resets; 300-1200px, reserves 382px | When templates exist | Width kept in localStorage `local_dimensions_plans_master_width` | T:284-288; J:909-918; amd/src/central/pane_resizer.js:47-142 |
| Template head | Gradient in the template's colours (default #0f6cbf / white); title; "Enabled" or "Hidden"; counts "Competencies", "Plans" (learner plans with this templateid), "Cohorts" | Template selected | Server picks the first visible template when none is named | T:292-323; P:163-176, 253-259 |
| Head gear | Opens the three detail switches | Template selected | Open by default | T:325-330; J:760-768 |
| Detail switches | "Show taxonomy", "Show paths", "Show identifiers" | Gear panel open | Off by default | T:333-354; J:376-427 |
| Chips | "Display format: X" (eye, accent); "Competency label: X"; "Due date: X"; tag1; tag2 | Each only when set (display format is shown for any selected template, default tracker) | none | T:356-378; P:229-236; S:252, 386 |
| Description | Collapsible (capped at 30% of viewport), "See more" toggle only if it overflows | Description has text after strip_tags, so an image-only or embed-only description is not shown | none | T:383-389; templates/collapsible_description.mustache:41-58; P:237-243, `selectedtemplatehasdescription` |
| List header | "{Type} of the plan" or "Plan competencies"; "Structure"; "Actions" | Template selected | "Actions" header also shows to non-managers | T:391-398; S:247-248 |
| Competency row | Name button, "– taxonomy", ID number, path (switches), structure tag (ID number, else name); manager: kebab menu and drag handle | Per competency in template order; can span several structures | Empty: "No competencies in this structure" | T:401-478; P:185-222; S:1703 |
| Sticky footer | "Edit details", "Add competency", "Manage participants", "Duplicate template", "Delete template" | Manager, a template selected, tab active | Hidden otherwise | T:482-513; J:851-859; amd/src/central/action_footer.js:66-92 |
| Tab reload states | Loading overlay + live region "Loading"; template selection and post-edit reloads are quiet | reloadPane | Failure: core error dialogue through notifyError | amd/src/central/tabs.js:113-161; J:95-111, 730 |
| Window: template form (New / Edit) | See section 4 | Buttons above | core modalform loading; field errors inline | J:202-210, 782-795 |
| Window: delete template, no plans | Title "Delete", body "Delete learning plan template 'X'?" | plancount 0 | none | J:321-326; core admin/tool/lp/lang/en/tool_lp.php:91 |
| Window: delete template, with plans | "Template: X", "used in N learner plans", radios Unlink / Delete the plans | plancount > 0 | "Nothing was deleted. Choose \"Delete the plans\" to go on, or cancel." | J:277-319; templates/delete_template_modal.mustache:51-94; S:1676-1689 |
| Window: remove competency | Title "Remove competency", "Remove \"X\" from this template?", button "Remove" | Menu item | none | J:337-352; S:395-396 |
| Window: move to position | Select "New position" listing "n. name"; Save/Cancel | Menu item or handle click, 2+ competencies (else nothing happens) | none | J:603-662; templates/central/move_competency_modal.mustache:37-46 |
| Window: "Browse structures" (Add competency) | "Structure" select, "Filter competencies", "Show paths" switch, lazy tree with checkboxes, "Load more" (25 per page), infinite scroll; "Add selected" disabled until something is checked | Footer "Add competency" | "No competency structures available."; "No competencies in this structure."; already linked rows are disabled with "(Already on this plan)". No spinner. Search starts at 2 characters and locks "Show paths" on. Changing structure clears the checks | amd/src/central/competency_browser.js:80-150; competency_tree_browser.js:45-47, 262-334, 396-408; S:96-104 |
| Window: competency card (large) | Gradient header (name, taxonomy, chips: rule, label, ID number, scale, tag1, tag2), numbers of linked courses, activities and plans, description; own close button | Click on a competency name | "-" when the viewer has no access to activities or the count fails; "N+" when not all courses were read; nothing opens if the competency is not found | amd/src/central/competency_detail.js:324-355, 200-233; templates/central/structure_detail_content.mustache:29-78 |
| Window: core competency form ("Edit competency") | Plugin competency dynamic form | Menu item | Same modalform pattern | J:796-802 |
| Window: Export | Multi-select (size 8), "Select every template", "Export templates" button, note on what is not carried, then "Referenced structures" download buttons | Toolbar | Spinner "Exporting…"; toast "Select at least one learning plan template to export." | templates/central/plans_export.mustache:35-72; TR:176-239 |
| Window: Import upload | See section 6 | Toolbar | Field errors inline | TR:542-563 |
| Window: Import preview (large, header Refresh) | See section 6 | After upload closes | "Reading the file…" spinner | TR:498-529 |
| Window: Manage participants (xl; header Refresh, Expand/Restore, close) | Template name; tabs Cohorts, Users, Assign roles (`role:manage` at system), Enrolment methods (`templatemanage`); footer link to the matching core page (new tab) for the active tab | Footer button | Each tab mounts on first open; a failed mount shows an error and retries on the next click | templates/central/participants_manager.mustache:37-136; PM:58-68, 166-296 |
| Footer admin links | "Open cohorts page" (`cohort:view` or `manage` in context), "Open users page" (`user:update` or `delete` at system), "Open roles page" (`role:manage`), "Manage enrol plugins" (`site:config`) | Per active tab | Footer collapsed when none | PM:58-137; P:226-240; S:233-236 |
| Window: course details (from an enrolment row) | Full name, short name, Category, Visible Yes/No, Competency, one status line per method, "Open course" (new tab) | Row "Details" button | none | EM:891-951; templates/central/enrol_detail.mustache:48-81 |

## 2. Actions

| Action | Control | Calls | Capability gate | Confirmation (words) | Undo | Source |
|---|---|---|---|---|---|---|
| Change context / category | Context bar | reloadPane; saves nav | read access | none | choose again; template selection, filter and `competencyid` are reset | context.js:194-211, 317-324, 452-466 |
| Select template | Row | reloadPane; saves `templateid` | read | none | select another | J:726-731 |
| Search templates | Search box | client only | none | none | clear | J:898-901 |
| Add / remove / clear competency filter | Picker, chip x, clear link | reloadPane with CSV `competencyids`; `local_dimensions_search_competencies`; server uses `api::list_templates_using_competency` (intersection) | `competencyview`; core's list needs `templateview`/`templatemanage` at SYSTEM (core competency/classes/api.php:2090-2106) | none | yes | J:732-757, 878-896; P:138-161 |
| Show hidden templates | Switch | preference only | shown by data | none | toggle | J:177-191 |
| New template | Button | dynamic form `local_dimensions\form\template_dynamic_form` | `templatemanage` in context (form) | Save in form | delete it | J:782-788 |
| Edit details | Footer | same form with id; core `api::update_template`, which updates plans built from it (`plan::update_multiple_from_template`, core api.php:1948) | `templatemanage` | none about the effect on plans | edit again | J:789-795; template_dynamic_form.php:300-318 |
| Add competencies | Footer > browser > "Add selected" | `core_competency_add_competency_to_template`, one call per id in one request; structures from `core_competency_list_competency_frameworks` (context + parents, visible only) | core `can_manage` of the template | none | remove one by one | competency_browser.js:60-71, 88-91 |
| Open competency card | Name | `local_dimensions_get_structure_node`, `..._competency_usage` | service's own (not checked) | n/a | n/a | J:811-812 |
| Edit competency | Kebab | competency dynamic form | Item shown on `templatemanage`; form requires `competencymanage` (classes/form/competency_dynamic_form.php:160-162) | Save | edit again | T:429-434 |
| Move up / Move down | Kebab (disabled at ends) | `core_competency_reorder_template_competency` | `templatemanage` | none | reverse | J:692-717 |
| Move to position | Kebab item or handle click | same | same | Save/Cancel | reverse | J:603-662 |
| Drag to reorder | Handle (pointer only) | same; on error reloads | same | none | reverse | J:494-590 |
| Remove competency | Kebab | `core_competency_remove_competency_from_template` | same | "Remove \"X\" from this template?" | add again (position is lost) | J:337-352 |
| Duplicate template | Footer | `local_dimensions_duplicate_template`: core duplicate (name gets core's copy suffix, competencies copied) plus custom fields and files, template ID number excluded; selects the copy | `templatemanage` | none, and no guard against a second press | delete the copy | J:671-682; X/duplicate_template.php:63-90; helper.php:3986-4014; core api.php:1798-1826 |
| Delete template | Footer | `local_dimensions_template_delete_check`, then `core_competency_delete_template(id, deleteplans)`; core also deletes the template's cohort links (api.php:1855-1860), which the dialogue does not mention | `templatemanage` | See section 1. Default radio is Unlink; with a completed plan Unlink is disabled ("Not available: N plans are completed, and Moodle does not unlink a completed plan.") and nothing is preselected. One press at a time | no | J:265-327; S:1677-1689 |
| Export templates | Toolbar > window | `local_dimensions_export_templates`; framework buttons `local_dimensions_export_framework` (only structures the viewer manages) | `templateview` per template; hidden ones only for managers; framework `competencymanage` | none | n/a | TR:155-205; X/export_templates.php:74-118 |
| Import templates | Toolbar > upload > preview > "Apply the selected rows" | `import_templates_dynamic_form`, `..._preview_import_templates`, `..._apply_import_templates` | `templatemanage` | none; the preview line says "Nothing has been written yet..." (S:298) | no | TR:454-485 |
| Manage participants | Footer | opens window | footer is manager only | n/a | n/a | J:781 |
| Attach cohort | Autocomplete in Cohorts tab (choosing is the action) | `core_cohort_search_cohorts`, `local_dimensions_add_template_cohort` (attach + queue sync) | `templatemanage`; core `cohort:view` for hidden cohort | none; toast "Sync queued — plans will be created on the next cron run." | Remove cohort (created plans stay) | CM:166-181 |
| Sync cohort | Row button "Sync" | `local_dimensions_sync_template_cohort` | `templatemanage`, cohort linked | none; same toast | no | CM:152-157 |
| Remove cohort | Row button "Remove cohort" | `local_dimensions_remove_template_cohort` | `templatemanage` | Title "Remove cohort", "Detach \"X\" from this template? Existing plans are kept.", button "Remove" | attach again | CM:112-134; S:112-113 |
| Assign plan to user | Users tab autocomplete "Assign to user" | `local_dimensions_search_assignable_users`, `..._add_template_user_plan` | `templatemanage` + `planmanage` over the user | none; toast "Plan assigned." | Remove plan | PU:263-277; X/add_template_user_plan.php:64-92 |
| Unlink plan | Row button "Unlink" (not on completed plans) | `..._unlink_template_user_plan` | core `plan::can_manage` | NONE | none offered in this tab | PU:195-198; X/unlink_template_user_plan.php:60-72 |
| Remove (delete) plan | Row button "Remove plan" | `..._delete_template_user_plan` | same | Title/button "Remove plan": "Remove X's plan? If they belong to an attached cohort it returns on the next sync." | no | PU:171-181; S:228-229 |
| Assign role | Roles tab button "Assign role" | `..._add_cohort_role` (tool_cohortroles), queues sync | `role:manage` (system) + `templateview` | none; toast "Role sync queued." | Remove | RM:155-178; X/add_cohort_role.php:67-124 |
| Remove role assignment | Row button | `..._remove_cohort_role` | same, cohort must be linked | "Remove the role \"X\" assignment?" (no user or cohort named) | add again | RM:187-210; S:411 |
| Apply method | Enrol tab footer "Apply · <method>" | `..._queue_enrol_action` action apply | `templatemanage`; per course `course:enrolconfig`, `enrol/cohort:config`, `enrol/self:config`, may enter, may assign the role | none | "Remove ·" | EM:713-753; X/queue_enrol_action.php:97-181 |
| Remove method | Enrol tab footer "Remove · <method>" | same, action remove; task deletes the matching instances | same | Title "Remove enrolment method": "Remove {method} from {n} course(s)? Users enrolled through it are unenrolled according to the method's settings." | apply again (new instance; enrolments are not restored by this) | EM:720-730; S:125-126; classes/task/process_enrol_method.php |
| Enable / disable an instance | Row toggle "Enrolment enabled/disabled" (configured rows) | `..._set_enrol_instance_status` | as above | none; toast | toggle back | EM:668-704 |
| Preferences and layout actions | Gears, switches, resizer, Expand/Restore | preference / localStorage | none | none | yes | section 7 |

## 3. What must be pressed first

| To see | Press | Source |
|---|---|---|
| Anything in coursecat mode | Choose "Course category", then pick one | T:140 |
| List switches / detail switches | The gear (open by default, the closed state is remembered) | T:172, 325; J:399-408 |
| Identifiers, due dates in rows; taxonomy, paths, IDs in competencies | The matching switch (all off by default) | styles.css:7703-7757 |
| Hidden templates | "Show hidden templates" | J:177 |
| Competency filter picker | "Add to filter" | T:233-245 |
| Full description | "See more" | collapsible_description.mustache:48-57 |
| Row actions | Kebab; the drag handle appears on row hover (J:487 comment) | T:423 |
| Due date / ID / path of a competency | switches above | |
| Users, roles, enrolment | "Manage participants", then the tab | PM:232-295 |
| User filters (cohort, name search, "Show individual plans") | "Filters" dropdown button | participants_manager.mustache:88-124 |
| Courses in the enrolment tab | Expand a competency group (collapsed, lazy) | EM:617-638; enrol_group.mustache:38-47 |
| Referenced structures download | Run an export first | TR:196 |
| Import rows | Expand verdict groups: only Blocked and Conflict start open | classes/output/central/template_import_preview.php:112-115 |
| Conditional form fields | Change "Display mode" (section 4) | |

## 4. Template form (`classes/form/template_dynamic_form.php`)

Titles: "New template" (S:1675) or core "Edit learning plan template" (while the button says "Edit details"). Buttons are core modalform's. After save the tab reloads quietly; a new template is NOT selected by the code (J:208 reloads only; `pane.dataset.templateid` is unchanged).

| # | Field | Core / plugin | Notes | Source |
|---|---|---|---|---|
| 1 | Name (required, max 100) | core field | unique per context: "This name is already used in this context." | :140-143, :328-337 |
| 2 | Description (editor; external files only, no file management) | core | | :146-152 |
| 3 | Visible (yes/no, default yes, help) | core | | :155-157 |
| 4 | Due date (optional date-time, help) | core | | :159-160 |
| 5+ | Custom fields of area `lp`, one header section per category; any admin-created category comes first, then "Feel", then "Look" | plugin (customfield) | order is set at provisioning; an admin can reorder | :162-166; helper.php:604-641 |
| Feel | Display mode (Competency tracker / Full plan overview); Accordion subline source; Template ID number (max 100); "Where these values come from" explainer with help; Enrolments; Redirect to course when single active enrolment; Locked card display mode; Show availability date; Show related competencies; Link related competencies | plugin | explainer is inserted before "Enrolments" (:170-194) | helper.php:524-536 |
| Look | Background colour, Text colour (text, with pickers and contrast panel); Tag 1; Tag 2; Competency label; Custom SCSS (only with setting `enablecustomscss` and `local/dimensions:editcustomscss`); Background image and Card image (built-in image mode: file managers, up to 10 MB each per help; external mode: picture fields) | plugin | | helper.php:546-557, 503-505; picture_manager.php:164-172; lp_handler.php:163-168, 263-265; S:520-533 |

| Conditional | Rule | Source |
|---|---|---|
| Redirect to course | hidden when Display mode = Full plan overview | :199-204 |
| Show related, Link related | hidden when Display mode = Competency tracker | :206-217 |
| Link related | also hidden when Show related = No | :219-224 |
| Save refusals | custom field rules, invalid SCSS ("Invalid SCSS syntax: ...") | :340-343 |

Template ID number has no uniqueness rule in this form's validation (helper creates lp fields with `uniquevalues` 0, helper.php:145); whether core's custom field settings were changed on a site is not determined.

### Contrast panel (`classes/local/colour_fields.php`, `js/esm/src/hubv2/ColourFields.tsx`, `ContrastPanel.tsx`)

| Behaviour | Source (cited by symbol, not line) |
|---|---|
| Laid out as two columns: colours + panel on one side, Tag 1 / Tag 2 / Competency label on the other | colour_fields.php `lay_out()` |
| Each colour field gets a native colour picker swatch, a clear "x" button, and a "not a valid code" status | ColourFields.tsx |
| A partly typed value keeps the last valid colour until the field is left | ColourFields.tsx `readField()` |
| Panel appears only if both colour fields exist and are editable | ColourFields.tsx `both` |
| Shows "Accessibility contrast", "WCAG 2.2", the ratio, verdict Excellent / Pass / Needs attention / Fail with a sentence, AA and AAA rows with minimums; live region | ContrastPanel.tsx |
| Without both colours: "Choose both colours to measure"; invalid code names which | S:486-495 |
| Suggestions to reach 4.5:1 for either colour, each with "Apply" (writes into the field) | ContrastPanel.tsx `suggestionsFor` |
| It never blocks saving | colour_fields/ColourFields: no validation hook; repo CLAUDE.md states it |

## 5. Participants

Common: header Refresh calls the active tab's handle; Expand/Restore is remembered (`modalexpanded`); toasts inside the dialogue. Closing the window does not reload the tab behind it (no `reloadPane` in PM, PU, CM, RM, EM: 0 matches), so the head's "Plans" and "Cohorts" counts stay stale.

### Cohorts tab
| Step / fact | Source |
|---|---|
| 1. "Add cohort" autocomplete (25 results, search context = hub context, already attached excluded). Choosing attaches at once and queues the task, then the body is redrawn | CM:166-198; amd/src/central/cohort_datasource.js:39-63 |
| 2. Table: Cohort, Members, Plans (members holding a plan of this template), Actions "Sync", "Remove cohort"; no paging | cohort_manager.mustache:38-49; CM:52-103; X/list_template_cohorts.php |
| Empty: "No cohorts attached." No loading indicator, no status column, nothing polled | CM:92-101 |
| Task `sync_template_cohort` (adhoc, as the pressing user, deduplicated, per-template lock) creates missing plans; it silently skips (mtrace only) when competencies are off, the template is unreadable or HIDDEN, the cohort is gone or hidden from the user | classes/task/sync_template_cohort.php:48-165 |

### Users tab
| Step / fact | Source |
|---|---|
| "Assign to user": server search (25; one extra row detects "Too many matches"), active users without a plan from this template and over whom the viewer has `planmanage`; shows identity fields | X/search_assignable_users.php; user_datasource.js:42-80 |
| "Filters" dropdown: cohort ("All cohorts" or an attached one), "Search by name" (250 ms debounce, accent-insensitive on name), "Show individual plans" (adds unlinked plans originating from the template, only readable ones) | participants_manager.mustache:88-124; PU:234-260; X/list_template_participants.php |
| Columns: User, Status (core plan status), Template, Cohort, Individual (badge), Actions. Sorted by last name, first name | PU:57-90 |
| Paging: 25 per page (server max 100), infinite scroll on a sentinel; no "load more" button, no total shown, no loading indicator | PU:36, 98-130, 325-330 |
| Empty: "No participants." | PU:121-129 |
| Actions appear only where `plan::can_manage_user`; Unlink is absent on completed plans | PU:81-87 |
| Cohort filter options are filled once at mount; Refresh does not refill them | PU:210-225, 322, 336 |

### Assign roles tab
| Step / fact | Source |
|---|---|
| Gates: "No roles are assignable at user context..." and/or "Link a cohort to this plan (Cohorts tab) before assigning roles."; the form and table are hidden and existing rows are not drawn | RM:120-128; S:406-408 |
| Form: User autocomplete, Role select (roles assignable at user context), Cohort select (linked cohorts), "Assign role" (does nothing until all three are set, with no message) | roles_manager.mustache:38-59; RM:155-161 |
| Table: User, Role, Cohort, Status "Pending sync" or "Synced (x/y)", remove. Empty "No role assignments yet." No paging | RM:74-147 |
| Notes: "Role changes are applied by a background sync and may take a few minutes..." and "An assignment applies to the cohort wherever it is used, not only in this plan." | roles_manager.mustache:74-75 |
| Task `sync_cohort_roles` runs `tool_cohortroles` sync for all assignments. No polling; Refresh re-reads | classes/task/sync_cohort_roles.php |

### Enrolment methods tab
| Step / fact | Source |
|---|---|
| States: "Cohort sync and self enrolment are both disabled on this site..."; "No cohort is linked to this plan. Add one on the Cohorts tab first."; "Enrolment methods act on the courses linked to this plan's competencies, and none is linked yet..."; "Couldn't load the enrolment methods. Try again." No spinner while first loading | EM:998-1094; S:119-145 |
| Config: "Plan cohort", "Method" (Cohort sync / Self enrolment; disabled plugin = disabled button), "Assigned role" (gradebook roles among default enrol roles; default student). A sentence explains the method; with `enrol_self/requirepassword` it adds that a key is generated | enrol_methods.mustache:49-79; EM:248-251, 960-988; classes/local/enrol_methods.php `eligible_roles` |
| Filters: "Search competencies" (server, 300 ms, accent-insensitive, competency name only), category select ("All categories"), "Show hidden courses" switch, "N courses shown" | EM:1146-1172; X/list_enrol_competencies.php:118-177 |
| Competency groups: 20 per page with "Load more" (max 100); only competencies with at least one permitted course | EM:40, 515-556 |
| Courses per group: 25 per page with "Load more"; columns select, course (short · full, eye-slash if hidden), Category, Role, Status (Configured / Processing / Not configured), toggle + "Details". A course can appear under several competencies, selection mirrors | EM:407-505, 566-608 |
| Selection: per row, per group checkbox (loaded rows only); footer "N selected", "N processing"; Apply/Remove disabled at 0 | EM:314-334, 1176-1183 |
| Queue: one adhoc task `process_enrol_method` per course+method+cohort; skipped courses (not permitted) get no task; already pending not re-queued. Toast "N action(s) queued — they run in the background." | X/queue_enrol_action.php:139-181; EM:743-752 |
| Apply does nothing if an instance for that cohort exists; self instance is enabled, open, restricted to cohort, with a 20-char key if required. The task re-checks permissions and returns silently otherwise | classes/task/process_enrol_method.php `execute`, `apply` |
| Polling: `get_enrol_queue_status` every 5 s for the processing course ids of the selected method; finished rows flip and flash; stops when none pending, on error (spinners stay), or when the pane leaves the DOM | EM:42, 761-829 |
| Switching method repaints from row data; changing cohort, category, search or hidden reloads and clears the selection; changing role does not reload | EM:839-879, 1159-1171 |

## 6. CSV export / import

| Step / item | Facts | Source |
|---|---|---|
| Export choice | Options are all rendered rows (`Name (idnumber)`), current one preselected; includes hidden and search-filtered rows even when not visible | TR:82-97 |
| File columns | rowtype, template_idnumber, shortname, description, descriptionformat, visible, duedate, sourcecontext, framework_idnumber, framework_shortname, competency_idnumber, competency_shortname, sortorder (plus parent keys, not all listed here) and cf_displaymode, cf_subline_source, cf_showrelated, cf_showrelatedlink, cf_bgcolor, cf_textcolor, cf_tag1, cf_tag2, cf_type, cf_enrollmentfilter, cf_singlecourseredirect, cf_lockedcardmode, cf_showlockeddate, cf_customscss (only if the setting is on). Not carried: images, cohort links, role rules, embedded files | classes/local/template_csv_serializer.php:57-93; S:257 |
| Upload form | "CSV file" (.csv/.txt, required), "CSV separator" (default from language listsep), "Encoding" (UTF-8), "Update templates that already exist here" (off, long help). Writes nothing. Refuses unreadable file, framework CSV, unknown format, no template row | classes/form/import_templates_dynamic_form.php:85-205 |
| Also accepted | Legacy "Learning Plan Template Manager" export | S:306 |
| Preview top | Badges Rows + per verdict; "Nothing has been written yet..." line; warning listing missing structures; notices list; truncation notice (max 500 rows) | templates/central/plans_import_preview.mustache:106-133; template_import_preview.php:48, 95-99 |
| Verdict groups (order) | Create, Update, In sync, Skip, Conflict, Blocked, Orphan link, each with help text; only Blocked and Conflict expanded | template_import_verdict.php `verdicts()`; template_import_preview.php:104-116; S:371-384 |
| Row | checkbox, verdict badge, name, ID number, "Row n", outcome badge; reason(s) + detail ("alsoreasons" lists every other pending decision); differences "field from → to" (raw tokens such as `shortname`, `visible` 1/0, `cf_bgcolor`); "How to resolve" radios; remap selects; competencies with own checkbox, status badge and detail; "Affects N open plans and N completed plans · N cohorts · N competencies added, N kept" | templates/central/plans_import_row.mustache:96-191 |
| Decisions | Shorten name to 100 (truncate); Update the template using this name / Create a separate one (adopt / createhere); Import only the competencies that exist here (partial); Clear due date / Move forward by whole years / Keep stored date | template_import_analyser.php:366-397, 690-705, 1294-1312; S:339-345 |
| Remaps | tag1, tag2, Competency label values with no option here: "Clear this value" or a site option | template_import_analyser.php:1166-1195 |
| Blocked reasons | missing name, bad due date, invalid format, no capability, fields not set up / not writable / too long, core validation, duplicate row, no competency resolvable, due date past, name too long, orphan | template_import_verdict.php; analyser:267-325, 510-586 |
| Link statuses | Matched, Matched by name, Already on the template, Structure not found, Competency not found, Hidden structure, Ambiguous, No competency named | S:285-292 |
| Identity | by ID number in context, else by name | analyser:643-709 |
| Apply | Only ticked rows in the DOM are sent (rows past 500 cannot be applied from this window). No confirmation. Nothing ticked: toast "Tick at least one row to apply it." Button disabled while running and when no row is tickable | TR:264-267, 357-387, 454-485 |
| Locks and staleness | Site-wide lock `template_import` (10 s); the file is re-analysed under it; a row whose verdict or fingerprint moved is "Changed since the preview, nothing written"; one transaction per row; outcomes Created, Updated, Not applied, Changed, No longer in the file, Failed (with the exception message) | template_csv_importer.php:112-305 |
| Merge rule | Updating keeps competencies the file does not mention; file order first, then the kept ones | template_csv_importer.php:436-470; S:360 |
| After | Rows repaint in opened groups; line "{w} written, {s} not applied, {f} failed."; "Cancel" becomes "Close"; tab behind reloads; window stays open. Refresh re-reads the file: "Templates written from this file so far: N..." | TR:296-315, 397-485 |

## 7. Preferences, storage, URL

| Store | Members (this tab's in bold) | Source |
|---|---|---|
| `local_dimensions_central_nav` (JSON) | **tab**, **contexttype**, **categoryid**, frameworkid, **templateid**, **showhiddencats** | classes/constants.php:109; amd/src/central/preferences.js:61-63; helper.php:2699-2706 |
| `local_dimensions_central_display` (JSON) | **planslist{id,duedate}**, **plansdetail{tax,path,id}**, **panels{planslist,plansdetail}** (default true), **plansshowdisabled**, **modalexpanded**; structure{...} and classicgone belong to the other tab | constants.php:112; preferences.js:65-75; helper.php:2708-2765 |
| Writing | debounced 400 ms through `core_user_set_user_preferences`; a locked entry keeps the stored context | preferences.js:57, 117-148, 225-233 |
| localStorage | `local_dimensions_plans_master_width` | J:914 |
| URL | `pagecontextid` (locked entry), `contexttype`, `categoryid` (ignored when locked), `templateid`, `tab=plans` (fragment `#plans` also picks the tab); `frameworkid`, `view`, `competencyid`, `lens` are the other tab's | central.php (optional_param block); templates/central/tab_hash.mustache:46-61 |
| URL writes | Context change removes competencyid, frameworkid, contexttype, categoryid (not templateid). Selecting a template does not update the URL | context.js:210; J:726-731 |
| Not persisted | search text, competency filter (pane data only), participants filters, enrolment config | J:139-142; PU:301-320; EM:1200-1217 |

## 8. Viewer without manage rights; category-locked entry

| Topic | Facts | Source |
|---|---|---|
| Reader (`templateview`, no `templatemanage`) sees | list of visible templates only, search, filter, gears and switches, head, chips, description, competencies, competency card, Export | P:121-137; T:159-163 |
| Reader lacks | Import, New template, kebab menu, drag handle, sticky footer (so no Edit, Add, Duplicate, Delete and NO way into Manage participants, although list_template_cohorts and list_template_participants accept `templateview`); no "Show hidden templates", no "Hidden" badge | T:154, 206, 421, 482; X/list_template_participants.php |
| No `templateview` | tab not available | P:72-79 |
| Locked entry: layout | page heading "Competency hub", admin layout in the category; static category label; no hidden-categories switch | central.php; contextbar.mustache:80-85 |
| Locked entry: list | category AND descendants (`children`); elsewhere only the context itself | P:115-121 |
| Locked entry: counter | visible templates of the subtree | contextbar.php |
| Locked entry: rights | Buttons follow `templatemanage` at the ENTRY context, not the selected template's category; hidden templates are filtered per template context | P:101, 132-135 |
| Locked entry: creation, cohort search, structure picker, import | use the entry context, so a subcategory template is offered the entry's and parents' structures and cohorts, not its own category's (cohort part inferred from core's default `includes=parents`, not checked) | J:785; PM:189-192; competency_browser.js:90 |
| Navigation node | only where the viewer can manage frameworks or templates in the category | lib.php:147-171 |
| Site admin-tree entry | requires `moodle/competency:competencymanage` | settings.php:339-344 |

## 9a. Differences between two places doing the same job

| Difference | Evidence |
|---|---|
| "plans" means templates in "N plans in this context", "Filter plans by competency", "No learning plans found/contain", but learner plans in the head count "Plans" and the delete dialogue; the list beside it says "Templates listed" | S:243, 419, 1705, 218, 251, 388 |
| Context counter counts visible templates; "Templates listed" includes hidden ones | helper.php:2438; P `templatecount` |
| "Hidden" badge vs head "Enabled"/"Hidden" vs switch "Show hidden templates" vs form field "Visible" vs preference `plansshowdisabled` | T:265, 301-306; S:254, 392 |
| Field "Display mode" vs chip "Display format: X" | S:551, 252 |
| Button "Edit details" vs window "Edit learning plan template"; button "Add competency" vs window "Browse structures" vs button "Add selected" | S:253, 94, 96-97 |
| "Detach" in the body of a dialogue titled "Remove cohort" | S:112-113 |
| Confirmations: remove competency/cohort/role ask; Unlink, Apply method, Duplicate, disable enrolment, Sync, attach cohort do not | section 2 |
| Confirm styles: Save/Cancel with "Remove" (competency, cohort, role, enrol), Delete/Cancel (template), Save/Cancel with "Remove plan" (plan) | question.js:74-88; J, CM, RM, PU |
| Paging: infinite scroll (users), "Load more" (enrolment), both (competency browser), none (cohorts, roles, template list) | PU:325; EM:545; competency_tree_browser.js:179, 514 |
| Search: template list client-side without accent folding; enrolment and user searches fold accents | J:154; X/list_enrol_competencies.php:175-177; X/search_assignable_users.php (`sql_like_ai`) |
| Refresh reloads filter options on Enrolment and Roles but not the Users cohort filter | EM:1226; RM:251; PU:336 |
| Progress of background work: polled with per-row status (enrolment), status column without polling (roles), toast only (cohort sync) | EM:761; RM:91; CM:156 |
| Move competency: up/down and menu do not reload; add/remove reload; only drag and move-to restore on error | J:692-717, 578-588 |
| `deleteTemplate` is guarded against double press, `duplicateTemplate` is not | J:265, 671 |

## 9b. Defects

From reading the code. D1, D2 and D3 were then reproduced on m503 on 2027-01-01 (`README.md`, section 5).

| # | Defect | Evidence | Confidence |
|---|---|---|---|
| D1 | The Assign roles user picker returns nobody: `user_datasource` reads `data-templateid` from the select, the roles select has none and RM never sets it, so the service gets templateid 0 and returns an empty list. Only PU sets it. Requirement arrived in 554cde87 (2026-07-03); RM used the datasource since 2026-06-29. No Behat scenario mentions "Assign role" | user_datasource.js:43-48; roles_manager.mustache:43; RM:228-250; PU:299; X/search_assignable_users.php:104-106; `grep -o 'dataset\.[a-zA-Z]*' amd/build/central/roles_manager.min.js` gives only assignmentid and rolename | high |
| D1b | Even with an id, that picker would exclude users who already have a plan from the template, which has nothing to do with holding a role | X/search_assignable_users.php NOT EXISTS clause | high (design consequence) |
| D2 | Group "Select all courses of X" does nothing on a group never expanded, and covers only loaded pages otherwise | EM:1176-1183, 617-638 | high |
| D3 | The search box is emptied by every selection of a template (the pane is re-rendered, only scroll is kept) | J:726-731, 95-111, 898-901 | high |
| D4 | "Edit competency" is offered to a template manager without `competencymanage`, whose form refuses | T:421-434; competency_dynamic_form.php:160-162 | high |
| D5 | On a hidden template the window says plans will be created but the sync task skips it; "Assign to user" is offered but core refuses a plan from a hidden template | S:115; sync_template_cohort.php:154-156; core api.php:2548-2549 | high |
| D6 | Empty competency list of a template says "No competencies in this structure" | T:477; S:1703 | high |
| D7 | Queue answer "skipped" courses are never reported; a task that returns early just flips the row back to "Not configured" with no message | EM:743-752, 780-793; process_enrol_method.php `execute` | high |
| D8 | "Unlink" is also shown on individual (already unlinked) rows, where core returns without doing anything | PU:82-85; core api.php:2694-2697 | high |
| D9 | Users grid has no stale-response guard: a filter change while a page is loading resets `loading`, and the old response still appends its rows | PU:98-143 | medium |
| D10 | With no participants, a later intersection of the sentinel can append "No participants." again | PU:99, 121-129 | low to medium |
| D11 | With every listed template hidden and the switch off, the list is blank with no message while the detail shows a hidden template (the empty notice is only computed on search input or toggle) | J:177-191, 898-901; P `templateid` fallback | medium |
| D12 | One failed add in "Add selected" stops the reload, leaving the earlier additions invisible until refresh | competency_browser.js:70 | medium |
| D13 | A newly created template is not selected after saving (Duplicate selects its copy) | J:208 vs 678-680 | high |
| D14 | Roles "flash" targets the last row of a list sorted by user and role, not necessarily the new one | RM:170-175; X/list_template_cohort_roles.php:121 | high, cosmetic |

## Not determined

- Anything visual or at run time: no browser, no tests run.
- Capabilities of `get_structure_node` and `competency_usage` services (not read).
- The exact markup and labels core draws for modalform buttons, date selector and autocomplete.
- `template_csv_importer::write_core_row` / `write_customfields` details, and the parent-key columns of the CSV.
- Whether a Behat feature covers each action (only grepped for "Assign role"); features present: manage_plans, manage_template_cohorts, manage_template_competencies, manage_template_participants, manage_enrol_methods, search_plans_by_competency, hub_contrast_panel, central_category.
- pt_br wording was not compared.
