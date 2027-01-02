@local @local_dimensions @javascript
Feature: Filter learning plans by competency in the Competency hub
  In order to find which plans use a competency
  As an administrator
  I need to search a competency and see only the plans that contain it

  Background:
    Given the following config values are set as admin:
      | enabled | 1 | core_competency |
    And the following "core_competency > frameworks" exist:
      | shortname       | idnumber |
      | Behat framework | BF1      |
    And the following "core_competency > competencies" exist:
      | shortname        | idnumber | competencyframework |
      | Alpha competency | AC1      | BF1                 |
    And the following "core_competency > templates" exist:
      | shortname    |
      | Plan with    |
      | Plan without |
    And the following "core_competency > template_competencies" exist:
      | template  | competency |
      | Plan with | AC1        |
    And I log in as "admin"

  Scenario: Searching a competency filters the plan list
    When I visit "/local/dimensions/central.php"
    And I click on "Learning plans" "link" in the "#dynamictabs-tabs" "css_element"
    And "Plan without" "local_dimensions > Plan template" should exist
    And I set the field "Search templates or competencies" to "Alpha"
    And I click on "Alpha competency" "button" in the "[data-region='hub-bar']" "css_element"
    Then "Plan without" "local_dimensions > Plan template" should not exist
    And "Plan with" "local_dimensions > Plan template" should exist
    And I should see "1 template" in the "[data-region='plans-list']" "css_element"
    When I click on "Remove Alpha competency from the filter" "button"
    Then "Plan without" "local_dimensions > Plan template" should exist
    And "Plan with" "local_dimensions > Plan template" should exist
    And "Remove Alpha competency from the filter" "button" should not exist

  Scenario: The list is filtered from a competency's own menu too
    When I visit "/local/dimensions/central.php"
    And I click on "Learning plans" "link" in the "#dynamictabs-tabs" "css_element"
    And I open the learning plan template "Plan with"
    And I hover "Alpha competency" "local_dimensions > Template competency"
    And I click on "Actions of Alpha competency" "button" in the "Alpha competency" "local_dimensions > Template competency"
    And I click on "Show the templates that use it" "button" in the "Actions of Alpha competency" "local_dimensions > Hub menu"
    Then "Plan without" "local_dimensions > Plan template" should not exist
    And "Plan with" "local_dimensions > Plan template" should exist
    And "Remove Alpha competency from the filter" "button" should exist
