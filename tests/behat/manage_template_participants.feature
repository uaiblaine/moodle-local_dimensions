@local @local_dimensions @javascript
Feature: Manage a learning plan template's participants in the Competency hub
  In order to assign a learning plan to specific people
  As an administrator
  I need an individual-user participants grid on a template

  Background:
    Given the following config values are set as admin:
      | enabled | 1 | core_competency |
    And the following "users" exist:
      | username | firstname | lastname |
      | learner1 | Dana      | Scully   |
    And the following "core_competency > templates" exist:
      | shortname   |
      | Skills plan |
    And I log in as "admin"

  Scenario: Assign a template to an individual user
    When I visit "/local/dimensions/central.php"
    And I click on "Learning plans" "link"
    And I click on "Skills plan" "button"
    And I press "Manage participants"
    And I click on "Users" "button"
    And I set the field "Assign to user" to "Dana Scully"
    Then I should see "Dana Scully"

  Scenario: Give a role over the cohort to someone who already has a plan of the template
    Given the following "cohorts" exist:
      | name      | idnumber |
      | Marketing | C1       |
    And the following "roles" exist:
      | name            | shortname  |
      | Plan supervisor | supervisor |
    And the following "local_dimensions > template plans" exist:
      | template    | user     |
      | Skills plan | learner1 |
    When I visit "/local/dimensions/central.php"
    And I click on "Learning plans" "link"
    And I click on "Skills plan" "button"
    And I press "Manage participants"
    And I set the field "Add cohort" to "Marketing"
    And I should see "Marketing" in the "Manage participants" "dialogue"
    And I click on "Assign roles" "button" in the "Manage participants" "dialogue"
    And I should see "No role assignments yet." in the "Manage participants" "dialogue"
    And I set the field "User" in the "[data-region='roles']" "css_element" to "Dana Scully"
    And I set the field "Role" in the "[data-region='roles']" "css_element" to "Plan supervisor"
    And I click on "Assign role" "button" in the "[data-region='role-form']" "css_element"
    Then the following should exist in the "Assign roles" table:
      | User        | Role            | Cohort    |
      | Dana Scully | Plan supervisor | Marketing |
    And I should see "Pending sync" in the "Dana Scully" "table_row"
