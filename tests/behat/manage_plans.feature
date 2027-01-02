@local @local_dimensions @javascript
Feature: Manage learning plans from the Competency hub
  In order to maintain learning plan templates without leaving the hub
  As an administrator
  I need to create, edit and delete templates in a modal

  Background:
    Given the following config values are set as admin:
      | enabled | 1 | core_competency |
    And I log in as "admin"

  Scenario: Create a new learning plan template
    When I visit "/local/dimensions/central.php"
    And I click on "Learning plans" "link"
    And I click on "New template" "button"
    And I set the field "shortname" to "Induction plan"
    And I click on "Save changes" "button"
    Then I should see "Induction plan"

  Scenario: The template just created is the one shown, and choosing another keeps the search
    Given the following "core_competency > templates" exist:
      | shortname      |
      | Alpha safety   |
      | Beta safety    |
      | Gamma other    |
    When I visit "/local/dimensions/central.php"
    And I click on "Learning plans" "link"
    And I should see "Alpha safety" in the "[data-region='plan-detail-header']" "css_element"
    And I click on "New template" "button"
    And I set the field "shortname" to "Zulu safety"
    And I click on "Save changes" "button"
    Then I should see "Zulu safety" in the "[data-region='plan-detail-header']" "css_element"
    And I should see "This template has no competencies yet."
    When I set the field "Search by name or ID number" to "safety"
    And I click on "Beta safety" "button" in the "[data-region='template-rows']" "css_element"
    Then I should see "Beta safety" in the "[data-region='plan-detail-header']" "css_element"
    And the field "Search by name or ID number" matches value "safety"
    And I should see "Alpha safety" in the "[data-region='template-rows']" "css_element"
    And I should not see "Gamma other" in the "[data-region='template-rows']" "css_element"

  Scenario: Edit a learning plan template
    Given the following "core_competency > templates" exist:
      | shortname |
      | Old name  |
    When I visit "/local/dimensions/central.php"
    And I click on "Learning plans" "link"
    And I click on "Old name" "button"
    And I click on "Edit" "button"
    And I set the field "shortname" to "New name"
    And I click on "Save changes" "button"
    Then I should see "New name"
    And I should not see "Old name"

  Scenario: The CSV transfer buttons open their modals
    Given the following "core_competency > templates" exist:
      | shortname |
      | Induction |
    When I visit "/local/dimensions/central.php"
    And I click on "Learning plans" "link"
    Then I should see "Import templates"
    And I should see "Export templates"
    # Import first: its modal has a Cancel button to close, the export one is header-close only.
    When I click on "Import templates" "button"
    Then I should see "CSV file" in the "Import learning plan templates from CSV" "dialogue"
    And I click on "Cancel" "button" in the "Import learning plan templates from CSV" "dialogue"
    When I click on "Export templates" "button"
    Then I should see "Templates to export" in the "Export learning plan templates to CSV" "dialogue"

  Scenario: Delete a template that has no plans
    Given the following "core_competency > templates" exist:
      | shortname  |
      | Disposable |
    When I visit "/local/dimensions/central.php"
    And I click on "Learning plans" "link"
    And I click on "Disposable" "button"
    And I click on "Delete template" "button"
    And I click on "Delete" "button" in the "Delete" "dialogue"
    Then I should not see "Disposable"

  Scenario: Deleting a template names how many learner plans it has now
    Given the following "users" exist:
      | username | firstname | lastname |
      | learner1 | Lea       | Rner     |
    And the following "core_competency > templates" exist:
      | shortname |
      | Used once |
    And I visit "/local/dimensions/central.php"
    And I click on "Learning plans" "link"
    And I click on "Used once" "button"
    # Created after the page was drawn: the question counts it all the same.
    And the following "local_dimensions > template plans" exist:
      | template  | user     |
      | Used once | learner1 |
    When I click on "Delete template" "button"
    Then I should see "This template is used in 1 learner plan." in the "Delete template" "dialogue"
    And I should see "The plan will continue to exist, without a template." in the "Delete template" "dialogue"
    When I click on "Delete" "button" in the "Delete template" "dialogue"
    Then I should not see "Used once"

  Scenario: A template with a completed plan is deleted only with its plans, once that is chosen
    Given the following "users" exist:
      | username | firstname | lastname |
      | learner1 | Lea       | Rner     |
      | learner2 | Leo       | Rned     |
    And the following "core_competency > templates" exist:
      | shortname |
      | Finished  |
    And the following "local_dimensions > template plans" exist:
      | template | user     | status   |
      | Finished | learner1 | active   |
      | Finished | learner2 | complete |
    And I visit "/local/dimensions/central.php"
    And I click on "Learning plans" "link"
    And I click on "Finished" "button"
    When I click on "Delete template" "button"
    Then I should see "1 plan is completed" in the "Delete template" "dialogue"
    And the "input[name='local-dimensions-delete-template-choice'][value='unlink']" "css_element" should be disabled
    # Nothing is chosen: Delete says so, and the dialogue stays.
    When I click on "Delete" "button" in the "Delete template" "dialogue"
    Then I should see "Nothing was deleted." in the "Delete template" "dialogue"
    When I click on "input[name='local-dimensions-delete-template-choice'][value='delete']" "css_element"
    Then I should not see "Nothing was deleted." in the "Delete template" "dialogue"
    When I click on "Delete" "button" in the "Delete template" "dialogue"
    Then I should not see "Finished"
