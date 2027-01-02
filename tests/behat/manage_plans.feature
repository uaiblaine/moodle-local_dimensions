@local @local_dimensions @javascript @_file_upload
Feature: Manage learning plans from the Competency hub
  In order to maintain learning plan templates without leaving the hub
  As an administrator
  I need to create, edit, copy, move and delete templates in a modal

  Background:
    Given the following config values are set as admin:
      | enabled | 1 | core_competency |
    And the following "categories" exist:
      | name        | idnumber |
      | Engineering | ENG      |
    And I log in as "admin"
    # With less the panel stays hidden until it is asked for.
    And I change window size to "1800x1000"

  Scenario: Create a new learning plan template, asked first where it lives
    When I visit "/local/dimensions/central.php"
    And I click on "Learning plans" "link" in the "#dynamictabs-tabs" "css_element"
    And I should see "No plan template yet"
    And I click on "New" "button" in the "[data-region='plans-empty']" "css_element"
    Then the focused element is "Search categories" "field" in the "Where does the template live? It cannot be moved later." "local_dimensions > Hub popover"
    When I click on "Engineering" "button" in the "Where does the template live? It cannot be moved later." "local_dimensions > Hub popover"
    And I set the field "shortname" in the "New template" "dialogue" to "Induction plan"
    And I click on "Save changes" "button" in the "New template" "dialogue"
    Then "Induction plan" "local_dimensions > Plan template" should exist
    And I should see "“Induction plan” was created." in the "[data-region='move-toast']" "css_element"
    And I should see "Engineering" in the "[data-region='panel']" "css_element"

  Scenario: A new template is not asked where it lives in a context that was chosen
    Given the following "local_dimensions > templates" exist:
      | shortname     | category |
      | Workshop plan | ENG      |
    When I visit "/local/dimensions/central.php"
    And I click on "Learning plans" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Context: Whole site. Change" "button"
    And I click on "Engineering" "button" in the "[data-region='context-picker']" "css_element"
    And "Context: Engineering. Change" "button" should exist
    And I click on "New" "button" in the "[data-region='plans-list']" "css_element"
    Then "New template" "dialogue" should exist
    And "Where does the template live? It cannot be moved later." "local_dimensions > Hub popover" should not exist

  Scenario: The template just created is the one shown, and choosing another keeps the search
    Given the following "core_competency > frameworks" exist:
      | shortname       | idnumber |
      | Behat framework | BF1      |
    And the following "core_competency > competencies" exist:
      | shortname        | idnumber | competencyframework |
      | Alpha competency | AC1      | BF1                 |
    And the following "core_competency > templates" exist:
      | shortname    |
      | Alpha safety |
      | Beta safety  |
      | Gamma other  |
    And the following "core_competency > template_competencies" exist:
      | template     | competency |
      | Alpha safety | AC1        |
      | Beta safety  | AC1        |
    When I visit "/local/dimensions/central.php"
    And I click on "Learning plans" "link" in the "#dynamictabs-tabs" "css_element"
    And I open the learning plan template "Alpha safety"
    And I set the field "Search templates or competencies" to "Alpha"
    And I click on "Alpha competency" "button" in the "[data-region='hub-bar']" "css_element"
    And "Gamma other" "local_dimensions > Plan template" should not exist
    # Another one is chosen: the filter and the words stay.
    And I open the learning plan template "Beta safety"
    Then "Remove Alpha competency from the filter" "button" should exist
    And the field "Search templates or competencies" matches value "Alpha"
    And "Gamma other" "local_dimensions > Plan template" should not exist
    # A copy has the same competencies: it is shown and the filter stays.
    When I click on "Actions of Beta safety" "button" in the "[data-region='template']" "css_element"
    And I click on "Duplicate" "button" in the "Actions of Beta safety" "local_dimensions > Hub menu"
    Then I should see "Beta safety (copy)" in the ".local-dimensions-plans-tname" "css_element"
    And "Beta safety (copy)" "local_dimensions > Plan template" should exist
    And the focused element is "Beta safety (copy)" "local_dimensions > Plan template"
    And "Remove Alpha competency from the filter" "button" should exist
    And "Gamma other" "local_dimensions > Plan template" should not exist
    # A new one has none: it is shown all the same, so the filter goes and the words stay.
    When I click on "New" "button" in the "[data-region='plans-list']" "css_element"
    And I click on "System" "button" in the "[data-region='context-picker']" "css_element"
    And I set the field "shortname" in the "New template" "dialogue" to "Zulu safety"
    And I click on "Save changes" "button" in the "New template" "dialogue"
    Then I should see "Zulu safety" in the ".local-dimensions-plans-tname" "css_element"
    And I should see "This template has no competencies yet." in the "[data-region='template']" "css_element"
    And the focused element is "Zulu safety" "local_dimensions > Plan template"
    And "Gamma other" "local_dimensions > Plan template" should exist
    And "Remove Alpha competency from the filter" "button" should not exist
    And the field "Search templates or competencies" matches value "Alpha"

  Scenario: Edit a learning plan template
    Given the following "core_competency > templates" exist:
      | shortname |
      | Old name  |
    When I visit "/local/dimensions/central.php"
    And I click on "Learning plans" "link" in the "#dynamictabs-tabs" "css_element"
    And I open the learning plan template "Old name"
    And I click on "Edit…" "button" in the "[data-region='template']" "css_element"
    And I set the field "shortname" in the "Edit learning plan template" "dialogue" to "New name"
    And I click on "Save changes" "button" in the "Edit learning plan template" "dialogue"
    Then I should see "New name" in the ".local-dimensions-plans-tname" "css_element"
    And "New name" "local_dimensions > Plan template" should exist
    And "Old name" "local_dimensions > Plan template" should not exist

  Scenario: The CSV transfer options open their modals
    Given the following "core_competency > templates" exist:
      | shortname |
      | Induction |
      | Follow up |
    When I visit "/local/dimensions/central.php"
    And I click on "Learning plans" "link" in the "#dynamictabs-tabs" "css_element"
    And I open the learning plan template "Induction"
    # Import first: its modal has a Cancel button to close, the export one is header-close only.
    When I click on "List options" "button"
    And I click on "Import…" "button" in the "List options" "local_dimensions > Hub menu"
    And I click on "System" "button" in the "Where does the template live? It cannot be moved later." "local_dimensions > Hub popover"
    Then I should see "CSV file" in the "Import learning plan templates from CSV" "dialogue"
    And I click on "Cancel" "button" in the "Import learning plan templates from CSV" "dialogue"
    When I click on "List options" "button"
    And I click on "Export…" "button" in the "List options" "local_dimensions > Hub menu"
    Then I should see "Templates to export" in the "Export learning plan templates to CSV" "dialogue"
    # The whole list is offered, and none of it is chosen.
    And the "Templates to export" select box should contain "Induction"
    And the "Templates to export" select box should contain "Follow up"
    And the field "Templates to export" matches value ""
    And I click on "Close" "button" in the "Export learning plan templates to CSV" "dialogue"
    # From a template's own menu, that one is.
    When I click on "Actions of Induction" "button" in the "[data-region='template']" "css_element"
    And I click on "Export as CSV…" "button" in the "Actions of Induction" "local_dimensions > Hub menu"
    Then the field "Templates to export" matches value "Induction"

  Scenario: The rows that are ticked are imported, with their competencies, and the list has them
    Given the following "core_competency > frameworks" exist:
      | shortname       | idnumber |
      | Behat framework | BF1      |
    And the following "core_competency > competencies" exist:
      | shortname        | idnumber | competencyframework |
      | Alpha competency | AC1      | BF1                 |
    And the following "core_competency > templates" exist:
      | shortname |
      | Induction |
    When I visit "/local/dimensions/central.php"
    And I click on "Learning plans" "link" in the "#dynamictabs-tabs" "css_element"
    And I open the learning plan template "Induction"
    And I click on "List options" "button"
    And I click on "Import…" "button" in the "List options" "local_dimensions > Hub menu"
    And I click on "Engineering" "button" in the "Where does the template live? It cannot be moved later." "local_dimensions > Hub popover"
    And I upload "local/dimensions/tests/fixtures/templates.csv" file to "CSV file" filemanager
    And I click on "Save changes" "button" in the "Import learning plan templates from CSV" "dialogue"
    Then I should see "Nothing has been written yet." in the "Import preview" "dialogue"
    And I click on "Create" "button" in the "Import preview" "dialogue"
    And the field "Select Imported plan" matches value "1"
    When I set the field "Select Left out plan" to ""
    And I click on "Apply the selected rows" "button" in the "Import preview" "dialogue"
    Then I should see "1 written, 0 not applied, 0 failed." in the "Import preview" "dialogue"
    And I click on "Close" "button" in the ".modal.show .modal-footer" "css_element"
    And "Imported plan" "local_dimensions > Plan template" should exist
    And "Left out plan" "local_dimensions > Plan template" should not exist
    # What was open stays so, and the new one lives where it was asked to.
    And I should see "Induction" in the ".local-dimensions-plans-tname" "css_element"
    When I open the learning plan template "Imported plan"
    Then "Alpha competency" "local_dimensions > Template competency" should exist
    And I should see "Engineering" in the "[data-region='panel']" "css_element"

  Scenario: Delete a template that has no plans
    Given the following "core_competency > templates" exist:
      | shortname  |
      | Disposable |
      | Keeper     |
    When I visit "/local/dimensions/central.php"
    And I click on "Learning plans" "link" in the "#dynamictabs-tabs" "css_element"
    And I open the learning plan template "Disposable"
    And I click on "Actions of Disposable" "button" in the "[data-region='template']" "css_element"
    And I click on "Delete…" "button" in the "Actions of Disposable" "local_dimensions > Hub menu"
    And I should see "Delete learning plan template 'Disposable'?" in the "Delete" "dialogue"
    And I click on "Delete" "button" in the "Delete" "dialogue"
    Then "Disposable" "local_dimensions > Plan template" should not exist
    And "Keeper" "local_dimensions > Plan template" should exist

  Scenario: Deleting a template names how many learner plans it has now
    Given the following "users" exist:
      | username | firstname | lastname |
      | learner1 | Lea       | Rner     |
    And the following "core_competency > templates" exist:
      | shortname |
      | Used once |
      | Keeper    |
    And I visit "/local/dimensions/central.php"
    And I click on "Learning plans" "link" in the "#dynamictabs-tabs" "css_element"
    And I open the learning plan template "Used once"
    # Created after the page was drawn: the question counts it all the same.
    And the following "local_dimensions > template plans" exist:
      | template  | user     |
      | Used once | learner1 |
    When I click on "Actions of Used once" "button" in the "[data-region='template']" "css_element"
    And I click on "Delete…" "button" in the "Actions of Used once" "local_dimensions > Hub menu"
    Then I should see "This template is used in 1 learner plan." in the "Delete template" "dialogue"
    And I should see "The plan will continue to exist, without a template." in the "Delete template" "dialogue"
    When I click on "Delete" "button" in the "Delete template" "dialogue"
    Then "Used once" "local_dimensions > Plan template" should not exist
    And "Keeper" "local_dimensions > Plan template" should exist

  Scenario: A template with a completed plan is deleted only with its plans, once that is chosen
    Given the following "users" exist:
      | username | firstname | lastname |
      | learner1 | Lea       | Rner     |
      | learner2 | Leo       | Rned     |
    And the following "core_competency > templates" exist:
      | shortname |
      | Finished  |
      | Keeper    |
    And the following "local_dimensions > template plans" exist:
      | template | user     | status   |
      | Finished | learner1 | active   |
      | Finished | learner2 | complete |
    And I visit "/local/dimensions/central.php"
    And I click on "Learning plans" "link" in the "#dynamictabs-tabs" "css_element"
    And I open the learning plan template "Finished"
    When I click on "Actions of Finished" "button" in the "[data-region='template']" "css_element"
    And I click on "Delete…" "button" in the "Actions of Finished" "local_dimensions > Hub menu"
    Then I should see "1 plan is completed" in the "Delete template" "dialogue"
    And the "input[name='local-dimensions-delete-template-choice'][value='unlink']" "css_element" should be disabled
    # Nothing is chosen: Delete says so, and the dialogue stays.
    When I click on "Delete" "button" in the "Delete template" "dialogue"
    Then I should see "Nothing was deleted." in the "Delete template" "dialogue"
    When I click on "input[name='local-dimensions-delete-template-choice'][value='delete']" "css_element"
    Then I should not see "Nothing was deleted." in the "Delete template" "dialogue"
    When I click on "Delete" "button" in the "Delete template" "dialogue"
    Then "Finished" "local_dimensions > Plan template" should not exist
    And "Keeper" "local_dimensions > Plan template" should exist
