@local @local_dimensions @javascript
Feature: Reach the Competency hub from a course category
  In order to manage the competencies of my own course category
  As a manager holding the competency capabilities in that category only
  I need the hub in the category's menu, locked to the category

  Background:
    Given the following config values are set as admin:
      | enabled | 1 | core_competency |
    And the following "categories" exist:
      | name        | idnumber |
      | Engineering | ENG      |
      | Elsewhere   | ELSE     |
    And the following "users" exist:
      | username   | firstname | lastname |
      | catmanager | Cat       | Manager  |
    And the following "role assigns" exist:
      | user       | role    | contextlevel | reference |
      | catmanager | manager | Category     | ENG       |
    And the following "local_dimensions > frameworks" exist:
      | shortname             | idnumber | category |
      | Engineering framework | ENGFW    | ENG      |
      | Elsewhere framework   | ELSEFW   | ELSE     |
    And the following "local_dimensions > templates" exist:
      | shortname            | category |
      | Engineering template | ENG      |

  Scenario: A category manager opens the hub from the category page, locked to that category
    Given I am on the "ENG" "category" page logged in as "catmanager"
    When I navigate to "Competency hub" in current page administration
    Then I should see "Engineering framework" in the ".local-dimensions-hubv2-tree" "css_element"
    And I should not see "Elsewhere framework"
    # The workspace's bar names the category, and is no button.
    And I should see "Engineering" in the "[data-region='bar-context']" "css_element"
    And "Context: " "button" should not exist
    # So does the other tab's.
    When I click on "Learning plans" "link" in the "#dynamictabs-tabs" "css_element"
    Then "Engineering template" "local_dimensions > Plan template" should exist
    And I should see "Engineering" in the "[data-region='bar-context']" "css_element"
    And "Context: " "button" should not exist
    And "[data-region='locked-context']" "css_element" should not be visible
