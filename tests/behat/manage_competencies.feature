@local @local_dimensions @javascript
Feature: Add, move and delete competencies in the classic list
  In order to keep a structure up to date without leaving the Competency hub
  As an administrator
  I need what I add to go where the page says, and a form that was refused to be as whole as the first one

  Background:
    Given the following config values are set as admin:
      | enabled | 1 | core_competency |
    And the following "core_competency > frameworks" exist:
      | shortname       | idnumber |
      | Behat framework | BF1      |
    And the following "core_competency > competencies" exist:
      | shortname     | idnumber | competencyframework |
      | Leaving Behat | BC1      | BF1                 |
      | Staying Behat | BC2      | BF1                 |
    And the following "core_competency > competencies" exist:
      | shortname   | idnumber | competencyframework | ruletype                            | ruleoutcome |
      | Ruled Behat | BC3      | BF1                 | core_competency\competency_rule_all | 1           |
    # The classic hub (the Structures tab and the classic list), kept one release behind the context bar's link.
    And the following "user preferences" exist:
      | user  | preference                       | value            |
      | admin | local_dimensions_central_display | {"classic":true} |

  Scenario: A competency is added after the selected one is deleted, and a refused form keeps its panel
    Given I log in as "admin"
    And I visit "/local/dimensions/central.php"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Leaving Behat" "button"
    And I click on "Delete" "button" in the "#sticky-footer" "css_element"
    When I click on "Delete" "button" in the ".modal.show" "css_element"
    Then I should not see "Leaving Behat"
    And I click on "Add competency" "button"
    And I set the following fields in the "Add competency" "dialogue" to these values:
      | Short name | Added Behat |
      | ID number  | BC2         |
    And I click on "Save changes" "button" in the "Add competency" "dialogue"
    And I should see "This ID number is already in use" in the "Add competency" "dialogue"
    And ".local-dimensions-contrast" "css_element" should exist in the "Add competency" "dialogue"
    And I set the field "ID number" in the "Add competency" "dialogue" to "BC9"
    And I click on "Save changes" "button" in the "Add competency" "dialogue"
    And I should see "Added Behat" in the "[data-region='tree-pane']" "css_element"
    And I should see "Staying Behat" in the "[data-region='tree-pane']" "css_element"

  Scenario: A competency moved to the top level is where the next one is added
    Given the competency "BC1" is a child of "BC2"
    And I log in as "admin"
    And I visit "/local/dimensions/central.php"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Staying Behat" "button"
    And I click on "Leaving Behat" "button"
    And I click on "[data-action='edit']" "css_element"
    And I set the field "parentid" in the "Edit competency" "dialogue" to "No parent (top-level competency)"
    When I click on "Save changes" "button" in the "Edit competency" "dialogue"
    Then "[aria-current='true'][data-name='Leaving Behat'][data-parentid='0']" "css_element" should exist
    And I should see "Leaving Behat" in the "[data-region='add-hint']" "css_element"
    # Its actions are still offered.
    And I should see "Delete" in the "#sticky-footer" "css_element"
    And I click on "Add competency" "button"
    And the field "parentid" in the "Add competency" "dialogue" matches value "Leaving Behat"

  Scenario: A form drawn again after a refusal configures its scale and says which rule its save resets
    Given a competency scale "Behat scale" with values "Bad,Good" exists
    And I log in as "admin"
    And I visit "/local/dimensions/central.php"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Staying Behat" "button"
    And I click on "[data-action='edit']" "css_element"
    And I set the following fields in the "Edit competency" "dialogue" to these values:
      | parentid  | Ruled Behat |
      | ID number | BC1         |
      | Scale     | Behat scale |
    And I should see "The rule of \"Ruled Behat\", the new parent, will be erased." in the "[data-region='parent-rule-notice']" "css_element"
    When I click on "Save changes" "button" in the "Edit competency" "dialogue"
    Then I should see "This ID number is already in use" in the "Edit competency" "dialogue"
    And the field "parentid" in the "Edit competency" "dialogue" matches value "Ruled Behat"
    And I should see "The rule of \"Ruled Behat\", the new parent, will be erased." in the "[data-region='parent-rule-notice']" "css_element"
    # The panel is there, once.
    And ".local-dimensions-contrast" "css_element" should exist in the "Edit competency" "dialogue"
    And "(//section[contains(concat(' ', @class, ' '), ' local-dimensions-contrast ')])[2]" "xpath_element" should not exist
    # One press opens one dialogue: closed, no second one is behind it.
    And I click on "Configure scale" "button" in the "Edit competency" "dialogue"
    And I should see "Scale value" in the "Behat scale" "dialogue"
    And I click on "Cancel" "button" in the "Behat scale" "dialogue"
    And "Behat scale" "dialogue" should not exist

  Scenario: A reader without access to the usage reads a dash, never a zero, and why
    Given the following "categories" exist:
      | name        | idnumber |
      | Engineering | ENG      |
    And the following "users" exist:
      | username | firstname | lastname |
      | reader   | Rea       | Der      |
    And the following "local_dimensions > frameworks" exist:
      | shortname        | idnumber | category |
      | Reader framework | RF1      | ENG      |
    And the following "core_competency > competencies" exist:
      | shortname    | idnumber | competencyframework |
      | First Behat  | RC1      | RF1                 |
      | Second Behat | RC2      | RF1                 |
    And the following "user preferences" exist:
      | user   | preference                       | value            |
      | reader | local_dimensions_central_display | {"classic":true} |
    And I am on the "ENG" "local_dimensions > Competency hub" page logged in as "reader"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    When I click on "First Behat" "button"
    Then I should see "-" in the "[data-region='detail-activities']" "css_element"
    And I should see "-" in the "[data-region='detail-courses']" "css_element"
    And I click on "Second Behat" "button"
    And I should see "Second Behat" in the "[data-region='detail-title']" "css_element"
    And I should see "-" in the "[data-region='detail-activities']" "css_element"
    And I should see "-" in the "[data-region='detail-courses']" "css_element"
    And I click on "[data-region='detail-activities']" "css_element"
    And I should see "You have no access to the courses and activities that use it." in the ".modal.show" "css_element"
