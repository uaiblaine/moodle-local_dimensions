@local @local_dimensions @javascript
Feature: Order the competencies of a learning plan template, and take one out, by the keyboard and on a phone
  In order to put a template's competencies in the order the plan follows
  As whoever manages the template
  I need to move one, to take one out and to take back what I did, without a mouse

  Background:
    Given the following config values are set as admin:
      | enabled | 1 | core_competency |
    And the following "core_competency > frameworks" exist:
      | shortname       | idnumber |
      | Behat framework | BF1      |
    And the following "core_competency > competencies" exist:
      | shortname | idnumber | competencyframework |
      | Alpha     | AC1      | BF1                 |
      | Beta      | BC2      | BF1                 |
      | Gamma     | GC3      | BF1                 |
    And the following "core_competency > templates" exist:
      | shortname   |
      | Skills plan |
    And the following "core_competency > template_competencies" exist:
      | template    | competency |
      | Skills plan | AC1        |
      | Skills plan | BC2        |
      | Skills plan | GC3        |
    And I log in as "admin"

  Scenario: The order is changed, a competency leaves and both are taken back by the keyboard alone
    Given I change window size to "1800x1000"
    And I visit "/local/dimensions/central.php?tab=plans"
    And I should see "Gamma" in the "section[data-region='template']" "css_element"
    And I press Tab until the focus is on the "Skills plan" "local_dimensions > Plan template"
    And I press the right key
    And the focused element is "Alpha" "local_dimensions > Template competency"
    When I press the alt down key
    And I press the alt down key
    Then I should see "“Alpha” is now 3 of 3." in the "[data-region='move-toast']" "css_element"
    And the focused element is "Alpha" "local_dimensions > Template competency"
    And "Gamma" "text" should appear before "Alpha" "text" in the "[data-region='template']" "css_element"
    When I press the ctrl z key
    Then "Alpha" "text" should appear before "Gamma" "text" in the "[data-region='template']" "css_element"
    And the focused element is "Alpha" "local_dimensions > Template competency"
    # One that leaves gives its focus to the next, and has it again as it comes back.
    When I press the home key
    And I press the delete key
    Then I should see "left the template." in the "[data-region='move-toast']" "css_element"
    And the focused element is "//div[@role='treeitem'][@aria-posinset='1'][@aria-setsize='2']" "xpath_element"
    When I press the ctrl z key
    Then I should see "is back in its place." in the "[data-region='move-toast']" "css_element"
    And the focused element is "//div[@role='treeitem'][@aria-posinset='1'][@aria-setsize='3']" "xpath_element"
    # To a position, from the menu.
    When I press Shift+F10
    And I type "Change"
    And I press the enter key
    Then the keyboard focus should be inside the ".local-dimensions-hubv2-window" "css_element"
    When I press Tab until the focus is on the "New position" "field"
    And I press the end key
    And I press Tab until the focus is on the "//div[@role='dialog']//button[.='Move']" "xpath_element"
    And I press the enter key
    Then I should see "is now 3 of 3." in the "[data-region='move-toast']" "css_element"
    And the focused element is "//div[@role='treeitem'][@aria-posinset='3'][@aria-setsize='3']" "xpath_element"

  Scenario: On a phone the competency at the foot is taken out, and comes back
    # The viewport and not the window, whose own bars would take some of it.
    Given I change viewport size to "390x844"
    And I visit "/local/dimensions/central.php?tab=plans"
    And I open the learning plan template "Skills plan"
    When I click on "Beta" "local_dimensions > Template competency"
    And I click on "Remove from the template" "button" in the "[data-region='peek']" "css_element"
    Then I should see "“Beta” left the template." in the "[data-region='move-toast']" "css_element"
    And I should see "Gamma" in the "[data-region='peek']" "css_element"
    And "Beta" "local_dimensions > Template competency" should not exist
    When I click on "Undo" "button" in the "[data-region='move-toast']" "css_element"
    Then I should see "“Beta” is back in its place." in the "[data-region='move-toast']" "css_element"
    And the focused element is "Beta" "local_dimensions > Template competency"
    When I reload the page
    Then "Alpha" "text" should appear before "Beta" "text" in the "[data-region='template']" "css_element"
    And "Beta" "text" should appear before "Gamma" "text" in the "[data-region='template']" "css_element"
