@local @local_dimensions @javascript
Feature: Add and delete competencies in the Competency hub
  In order to keep a structure up to date without leaving the Competency hub
  As an administrator
  I need what I add to go where the page says, whatever I deleted before

  Background:
    Given the following config values are set as admin:
      | enabled | 1 | core_competency |
    And the following "core_competency > frameworks" exist:
      | shortname       | idnumber |
      | Behat framework | BF1      |
    And the following "core_competency > competencies" exist:
      | shortname      | idnumber | competencyframework |
      | Leaving Behat  | BC1      | BF1                 |
      | Staying Behat  | BC2      | BF1                 |
    And I log in as "admin"

  Scenario: A competency is added after the selected one is deleted, and a refused form keeps its panel
    When I visit "/local/dimensions/central.php"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Leaving Behat" "button"
    And I click on "Delete" "button" in the "#sticky-footer" "css_element"
    And I click on "Delete" "button" in the ".modal.show" "css_element"
    Then I should not see "Leaving Behat"
    When I click on "Add competency" "button"
    And I set the following fields in the ".modal.show" "css_element" to these values:
      | Short name | Added Behat |
      | ID number  | BC2         |
    And I click on "Save changes" "button" in the ".modal.show" "css_element"
    Then I should see "This ID number is already taken" in the ".modal.show" "css_element"
    And "[data-region='contrast-panel']" "css_element" should exist in the ".modal.show" "css_element"
    When I set the following fields in the ".modal.show" "css_element" to these values:
      | ID number | BC3 |
    And I click on "Save changes" "button" in the ".modal.show" "css_element"
    Then I should see "Added Behat" in the "[data-region='tree-pane']" "css_element"
    And I should see "Staying Behat" in the "[data-region='tree-pane']" "css_element"

  Scenario: A competency moved to the top level is where the next one is added
    Given the competency "BC1" is a child of "BC2"
    When I visit "/local/dimensions/central.php"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Staying Behat" "button"
    And I click on "Leaving Behat" "button"
    And I click on "[data-action='edit']" "css_element"
    And I set the field "parentid" to "No parent (top-level competency)"
    And I click on "Save changes" "button" in the ".modal.show" "css_element"
    Then "[aria-current='true'][data-name='Leaving Behat'][data-parentid='0']" "css_element" should exist
    And I should see "Leaving Behat" in the "[data-region='add-hint']" "css_element"
    When I click on "Add competency" "button"
    Then the field "parentid" matches value "Leaving Behat"
