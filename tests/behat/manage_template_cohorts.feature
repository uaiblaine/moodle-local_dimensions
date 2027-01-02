@local @local_dimensions @javascript
Feature: Manage a learning plan template's cohorts in the Competency hub
  In order to assign a learning plan to groups of users
  As an administrator
  I need to attach and detach cohorts on a template

  Background:
    Given the following config values are set as admin:
      | enabled | 1 | core_competency |
    And the following "cohorts" exist:
      | name      | idnumber |
      | Marketing | C1       |
    And the following "core_competency > templates" exist:
      | shortname   |
      | Skills plan |
    And I log in as "admin"
    # With less the panel stays hidden until it is asked for.
    And I change window size to "1800x1000"

  Scenario: Attach and detach a cohort, each told by the panel's number once the window closes
    When I visit "/local/dimensions/central.php"
    And I click on "Learning plans" "link" in the "#dynamictabs-tabs" "css_element"
    And I open the learning plan template "Skills plan"
    And I should see "0 Cohorts" in the "[data-region='template-numbers']" "css_element"
    And I click on "People and cohorts…" "button" in the "[data-region='template']" "css_element"
    And I set the field "Add cohort" to "Marketing"
    Then I should see "Marketing" in the "Manage participants" "dialogue"
    And I click on "Close" "button" in the "Manage participants" "dialogue"
    And I should see "1 Cohort" in the "[data-region='template-numbers']" "css_element"
    And I should not see "Cohorts" in the "[data-region='template-numbers']" "css_element"
    # The number leads to the window that lists them.
    When I click on "1 Cohort" "button" in the "[data-region='template-numbers']" "css_element"
    And I click on "Remove cohort" "button" in the "Marketing" "table_row"
    And I click on "Remove" "button" in the "Remove cohort" "dialogue"
    Then I should not see "Marketing" in the "Manage participants" "dialogue"
    And I click on "Close" "button" in the "Manage participants" "dialogue"
    And I should see "0 Cohorts" in the "[data-region='template-numbers']" "css_element"
