@local @local_dimensions @javascript
Feature: Switch the Competency hub's Competencies tab between the tree and the map
  In order to see a framework's competencies the way the work at hand needs
  As a manager of competencies
  I need to choose the tree, the map or both, and the hub to remember it

  Background:
    Given the following config values are set as admin:
      | enabled | 1 | core_competency |
    And the following "categories" exist:
      | name        | idnumber |
      | Engineering | ENG      |
    And the following "users" exist:
      | username   | firstname | lastname |
      | catmanager | Cat       | Manager  |
    And the following "role assigns" exist:
      | user       | role    | contextlevel | reference |
      | catmanager | manager | Category     | ENG       |
    And the following "local_dimensions > frameworks" exist:
      | shortname             | idnumber | category |
      | Engineering framework | ENGFW    | ENG      |
    And the following "core_competency > frameworks" exist:
      | shortname      | idnumber |
      | Site framework | SITEFW   |
    And the following "core_competency > competencies" exist:
      | shortname       | idnumber | competencyframework |
      | Circuit design  | CIRC     | ENGFW               |
      | Site competency | SITEC    | SITEFW              |

  Scenario: A category manager switches the Competencies tab to the map, and the map survives a reload
    Given I am on the "ENG" "category" page logged in as "catmanager"
    And I navigate to "Competency hub" in current page administration
    And I should see "Circuit design" in the ".local-dimensions-hubv2-tree" "css_element"
    And the "aria-pressed" attribute of ".local-dimensions-central-viewswitch [data-view='both']" "css_element" should contain "true"
    When I click on "Map" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    Then I should see "Circuit design" in the ".local-dimensions-hubv2-canvas" "css_element"
    And ".local-dimensions-hubv2-tree" "css_element" should not exist
    And the "aria-pressed" attribute of ".local-dimensions-central-viewswitch [data-view='map']" "css_element" should contain "true"
    When I reload the page
    Then I should see "Circuit design" in the ".local-dimensions-hubv2-canvas" "css_element"
    And the "aria-pressed" attribute of ".local-dimensions-central-viewswitch [data-view='map']" "css_element" should contain "true"
    When I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    Then I should see "Circuit design" in the ".local-dimensions-hubv2-tree" "css_element"
    And ".local-dimensions-hubv2-canvas" "css_element" should not exist

  Scenario: The chosen view is saved, so a visit whose address names none opens it
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "catmanager"
    And the "aria-pressed" attribute of ".local-dimensions-central-viewswitch [data-view='both']" "css_element" should contain "true"
    When I click on "Map" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    Then I should see "Circuit design" in the ".local-dimensions-hubv2-canvas" "css_element"
    # A save the server refuses shows as a lost connection.
    And I should not see "Connection lost"
    # This address names no view: only the saved preference can say "map".
    When I am on the "ENG" "local_dimensions > Competency hub" page
    Then I should see "Circuit design" in the ".local-dimensions-hubv2-canvas" "css_element"
    And the "aria-pressed" attribute of ".local-dimensions-central-viewswitch [data-view='map']" "css_element" should contain "true"

  Scenario: A kept link to the former map page opens the hub's map view
    Given I log in as "admin"
    When I visit "/local/dimensions/hubv2.php?contexttype=system"
    Then I should see "Site competency" in the "[data-region='hubv2']" "css_element"
    And the "aria-pressed" attribute of ".local-dimensions-central-viewswitch [data-view='map']" "css_element" should contain "true"

  Scenario: A structure with nothing in it says how to start, on the map too
    Given the following "categories" exist:
      | name    | idnumber |
      | Nursing | NUR      |
    And the following "local_dimensions > frameworks" exist:
      | shortname         | idnumber | category |
      | Nursing framework | NURFW    | NUR      |
    And I am on the "NUR" "local_dimensions > Competency hub" page logged in as "admin"
    And I should see "This structure has no competencies yet" in the "[data-region='structure-empty']" "css_element"
    And I should see "Start with the first level, which is called Competency here." in the "[data-region='structure-empty']" "css_element"
    And "Import from CSV" "button" should exist in the "[data-region='structure-empty']" "css_element"
    # It is said once, in the tree while that is drawn.
    And "[data-region='structure-empty']" "css_element" should not exist in the ".local-dimensions-hubv2-canvas" "css_element"
    When I click on "Map" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    Then I should see "This structure has no competencies yet" in the ".local-dimensions-hubv2-canvas" "css_element"
    # Its button opens the form, and has the focus again after it.
    And I click on "Add competency" "button" in the "[data-region='structure-empty']" "css_element"
    And "Add competency" "dialogue" should exist
    And I press the escape key
    And "Add competency" "dialogue" should not exist
    And the focused element is "Add competency" "button" in the "[data-region='structure-empty']" "css_element"
    # The first one takes the words' place.
    When I press the enter key
    And I set the following fields in the "Add competency" "dialogue" to these values:
      | Short name | Patient care |
      | ID number  | PC1          |
    And I click on "Save changes" "button" in the "Add competency" "dialogue"
    Then "Add competency" "dialogue" should not exist
    And I should see "Patient care" in the ".local-dimensions-hubv2-canvas" "css_element"
    And "[data-region='structure-empty']" "css_element" should not exist
