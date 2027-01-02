@local @local_dimensions @javascript
Feature: Work on the learning plan templates of the whole site in the Competency hub's workspace
  In order to keep many templates in order, wherever they live
  As somebody who manages or reads them
  I need to find, open and change one with the keyboard or the mouse, on a desk or on a phone

  Background:
    Given the following config values are set as admin:
      | enabled | 1 | core_competency |
    And the following "categories" exist:
      | name        | idnumber |
      | Engineering | ENG      |
      | Health      | HEA      |
    And the following "users" exist:
      | username    | firstname | lastname |
      | reader      | Rea       | Der      |
      | sitemanager | Site      | Manager  |
    And the following "roles" exist:
      | name            | shortname      |
      | Template reader | templatereader |
    And the following "role capabilities" exist:
      | role           | moodle/competency:templateview |
      | templatereader | allow                          |
    And the following "role assigns" exist:
      | user        | role           | contextlevel | reference |
      | reader      | templatereader | Category     | ENG       |
      | sitemanager | manager        | System       |           |
    And the following "core_competency > frameworks" exist:
      | shortname       | idnumber |
      | Behat framework | BF1      |
    And the following "core_competency > competencies" exist:
      | shortname | idnumber | competencyframework |
      | Alpha     | AC1      | BF1                 |
      | Beta      | BC2      | BF1                 |
    And the following "local_dimensions > templates" exist:
      | shortname     | category |
      | Workshop plan | ENG      |
      | Welding plan  | ENG      |
      | Nursing plan  | HEA      |
    And the following "core_competency > template_competencies" exist:
      | template      | competency |
      | Workshop plan | AC1        |
      | Workshop plan | BC2        |
      | Nursing plan  | AC1        |
    # With less the panel stays hidden until it is asked for.
    And I change window size to "1800x1000"

  Scenario: A template is found, opened, walked, hidden and shown again by the keyboard alone
    Given I log in as "admin"
    And I visit "/local/dimensions/central.php?tab=plans"
    And "Nursing plan" "local_dimensions > Plan template" should exist
    When I press Tab until the focus is on the "Search templates or competencies" "field"
    And I type "Workshop"
    And I should see "Workshop plan" in the ".local-dimensions-plans-results" "css_element"
    And I press the down key
    And I press the enter key
    # The open one has the focus in the list, and the other rows are an arrow away.
    Then I should see "Workshop plan" in the ".local-dimensions-plans-tname" "css_element"
    And the focused element is "Workshop plan" "local_dimensions > Plan template"
    When I press the up key
    Then the focused element is "Welding plan" "local_dimensions > Plan template"
    And I should see "Workshop plan" in the ".local-dimensions-plans-tname" "css_element"
    When I press the enter key
    Then I should see "Welding plan" in the ".local-dimensions-plans-tname" "css_element"
    And the focused element is "Welding plan" "local_dimensions > Plan template"
    # Into the template, along its competencies, and back.
    When I press the down key
    And I press the right key
    Then the focused element is "Alpha" "local_dimensions > Template competency"
    When I press the down key
    And I press the enter key
    Then the focused element is "Beta" "local_dimensions > Template competency"
    And I should see "Competency 2 of 2" in the "[data-region='panel']" "css_element"
    When I press the left key
    Then the focused element is "Workshop plan" "local_dimensions > Plan template"
    # The menu, and what it does is undone by the key.
    When I press Shift+F10
    Then the keyboard focus should be inside the "Actions of Workshop plan" "local_dimensions > Hub menu"
    When I type "Hide"
    And I press the enter key
    Then I should see "“Workshop plan” is hidden." in the "[data-region='move-toast']" "css_element"
    And I should see "Hidden" in the ".local-dimensions-plans-statuses" "css_element"
    And the focused element is "Workshop plan" "local_dimensions > Plan template"
    When I press the ctrl z key
    Then I should see "“Workshop plan” is visible." in the "[data-region='move-toast']" "css_element"
    And I should not see "Hidden" in the "[data-region='template']" "css_element"
    And the focused element is "Workshop plan" "local_dimensions > Plan template"
    # A question that is left gives the focus back.
    When I press the delete key
    Then I should see "Delete learning plan template 'Workshop plan'?" in the "Delete" "dialogue"
    When I press the escape key
    Then "Delete" "dialogue" should not exist
    And the focused element is "Workshop plan" "local_dimensions > Plan template"

  Scenario: The templates of two categories are seen at once, and of one when it is chosen
    Given I log in as "admin"
    When I visit "/local/dimensions/central.php?tab=plans"
    Then "Workshop plan" "local_dimensions > Plan template" should exist in the "//*[@role='group'][contains(., 'Engineering')]" "xpath_element"
    And "Nursing plan" "local_dimensions > Plan template" should exist in the "//*[@role='group'][contains(., 'Health')]" "xpath_element"
    And I should see "3 templates" in the "[data-region='plans-list']" "css_element"
    When I click on "Context: Whole site. Change" "button"
    And I click on "Engineering" "button" in the "[data-region='context-picker']" "css_element"
    Then "Context: Engineering. Change" "button" should exist
    And I should see "2 templates" in the "[data-region='plans-list']" "css_element"
    And "Workshop plan" "local_dimensions > Plan template" should exist
    And "Nursing plan" "local_dimensions > Plan template" should not exist
    # The place is kept.
    When I reload the page
    Then "Context: Engineering. Change" "button" should exist
    And "Workshop plan" "local_dimensions > Plan template" should exist
    And "Nursing plan" "local_dimensions > Plan template" should not exist

  Scenario: A copied address opens the same template among the same ones for somebody else
    Given I log in as "admin"
    And I visit "/local/dimensions/central.php?tab=plans"
    And I click on "Context: Whole site. Change" "button"
    And I click on "Engineering" "button" in the "[data-region='context-picker']" "css_element"
    And "Nursing plan" "local_dimensions > Plan template" should not exist
    And I open the learning plan template "Workshop plan"
    And I copy the address of the page
    And I log out
    And I log in as "sitemanager"
    # The control: an address that names nothing opens the whole site, on the first of its templates.
    And I visit "/local/dimensions/central.php?tab=plans"
    And "Context: Whole site. Change" "button" should exist
    And "Nursing plan" "local_dimensions > Plan template" should exist
    And I should not see "Workshop plan" in the ".local-dimensions-plans-tname" "css_element"
    When I open the address copied
    Then I should see "Workshop plan" in the ".local-dimensions-plans-tname" "css_element"
    And "Context: Engineering. Change" "button" should exist
    And "Nursing plan" "local_dimensions > Plan template" should not exist

  Scenario: Hidden templates are listed when asked for, and the list is sorted by the due date
    Given the following "core_competency > templates" exist:
      | shortname  | visible | duedate       |
      | Site late  | 1       | ##+20 days##  |
      | Site soon  | 1       | ##+10 days##  |
      | Site never | 0       | 0             |
    And I log in as "admin"
    And I visit "/local/dimensions/central.php?tab=plans"
    And "Site late" "local_dimensions > Plan template" should exist
    And "Site never" "local_dimensions > Plan template" should not exist
    And I should see "1 hidden" in the "[data-region='plans-list']" "css_element"
    And "Site late" "text" should appear before "Site soon" "text" in the "[data-region='plans-list']" "css_element"
    When I click on "List options" "button"
    And I click on "Show hidden templates" "button" in the "List options" "local_dimensions > Hub menu"
    Then "Site never" "local_dimensions > Plan template" should exist
    When I click on "Due date" "button" in the "List options" "local_dimensions > Hub menu"
    Then "Site soon" "text" should appear before "Site late" "text" in the "[data-region='plans-list']" "css_element"

  Scenario: A template is hidden from its row's menu and the message's button takes it back
    Given I log in as "admin"
    And I visit "/local/dimensions/central.php?tab=plans"
    And I open the learning plan template "Nursing plan"
    When I click on "Actions of Nursing plan" "button" in the "Nursing plan" "local_dimensions > Plan template"
    And I click on "Hide" "button" in the "Actions of Nursing plan" "local_dimensions > Hub menu"
    Then I should see "It makes no new plans." in the "[data-region='panel']" "css_element"
    And I should see "Hidden" in the "Nursing plan" "local_dimensions > Plan template"
    When I click on "Undo" "button" in the "[data-region='move-toast']" "css_element"
    Then I should see "“Nursing plan” is visible." in the "[data-region='move-toast']" "css_element"
    And I should not see "It makes no new plans." in the "[data-region='panel']" "css_element"
    And I should not see "Hidden" in the "Nursing plan" "local_dimensions > Plan template"

  Scenario: Somebody who only reads the templates of a category is offered nothing else
    Given the following "local_dimensions > templates" exist:
      | shortname   | category | visible |
      | Secret plan | ENG      | 0       |
    And I am on the "ENG" "local_dimensions > Competency hub" page logged in as "reader"
    And I click on "Learning plans" "link" in the "#dynamictabs-tabs" "css_element"
    When I open the learning plan template "Workshop plan"
    Then "Welding plan" "local_dimensions > Plan template" should exist
    And "Nursing plan" "local_dimensions > Plan template" should not exist
    And "Secret plan" "local_dimensions > Plan template" should not exist
    And I should not see "hidden" in the "[data-region='plans-list']" "css_element"
    And "New" "button" should not exist in the "[data-region='plans-list']" "css_element"
    And "Edit…" "button" should not exist in the "[data-region='template']" "css_element"
    And "Add…" "button" should not exist in the "[data-region='template']" "css_element"
    And "People and cohorts…" "button" should not exist in the "[data-region='template']" "css_element"
    # The menus are there, with what is a reader's alone.
    When I click on "List options" "button"
    Then "Export…" "button" should exist in the "List options" "local_dimensions > Hub menu"
    And "Import…" "button" should not exist in the "List options" "local_dimensions > Hub menu"
    And "Show hidden templates" "button" should not exist in the "List options" "local_dimensions > Hub menu"
    And I press the escape key
    When I click on "Actions of Workshop plan" "button" in the "[data-region='template']" "css_element"
    Then "Export as CSV…" "button" should exist in the "Actions of Workshop plan" "local_dimensions > Hub menu"
    And "Hide" "button" should not exist in the "Actions of Workshop plan" "local_dimensions > Hub menu"
    And "Delete…" "button" should not exist in the "Actions of Workshop plan" "local_dimensions > Hub menu"
    When I press the escape key
    And I hover "Alpha" "local_dimensions > Template competency"
    And I click on "Actions of Alpha" "button" in the "Alpha" "local_dimensions > Template competency"
    Then "Show the templates that use it" "button" should exist in the "Actions of Alpha" "local_dimensions > Hub menu"
    And "Move to position…" "button" should not exist in the "Actions of Alpha" "local_dimensions > Hub menu"
    And "Remove from the template…" "button" should not exist in the "Actions of Alpha" "local_dimensions > Hub menu"
    # The control: the same entry, for who manages it.
    When I log out
    And I am on the "ENG" "local_dimensions > Competency hub" page logged in as "sitemanager"
    And I click on "Learning plans" "link" in the "#dynamictabs-tabs" "css_element"
    And I open the learning plan template "Workshop plan"
    Then I should see "1 hidden" in the "[data-region='plans-list']" "css_element"
    And "New" "button" should exist in the "[data-region='plans-list']" "css_element"
    And "Edit…" "button" should exist in the "[data-region='template']" "css_element"
    And "Add…" "button" should exist in the "[data-region='template']" "css_element"
    And "People and cohorts…" "button" should exist in the "[data-region='template']" "css_element"

  Scenario: The windows open over the workspace that covers the page, and give the focus back
    Given I log in as "admin"
    And I visit "/local/dimensions/central.php?tab=plans"
    And I open the learning plan template "Workshop plan"
    And I click on "Expand the workspace" "button"
    And the "aria-pressed" attribute of "[data-action='expand']" "css_element" should contain "true"
    When I click on "Edit…" "button" in the "[data-region='template']" "css_element"
    And I set the field "shortname" in the "Edit learning plan template" "dialogue" to "Renamed plan"
    And I click on "Cancel" "button" in the "Edit learning plan template" "dialogue"
    Then "Edit learning plan template" "dialogue" should not exist
    And the focused element is "[data-action='edit-template']" "css_element"
    And I should see "Workshop plan" in the ".local-dimensions-plans-tname" "css_element"
    And the "aria-pressed" attribute of "[data-action='expand']" "css_element" should contain "true"
    When I press the escape key
    Then the "aria-pressed" attribute of "[data-action='expand']" "css_element" should contain "false"

  Scenario: A page with less room hides the panel until it is asked for, and the choice is kept
    Given I log in as "admin"
    And I change window size to "1366x768"
    And I visit "/local/dimensions/central.php?tab=plans"
    And I open the learning plan template "Workshop plan"
    And "[data-region='panel']" "css_element" should not exist
    When I click on "Show the panel" "button"
    Then I should see "Active plans" in the "[data-region='panel']" "css_element"
    And I reload the page
    And I should see "Active plans" in the "[data-region='panel']" "css_element"
    When I click on "Hide the panel" "button" in the "[data-region='panel']" "css_element"
    Then "[data-region='panel']" "css_element" should not exist
    And "Show the panel" "button" should exist
    And I should see "Workshop plan" in the ".local-dimensions-plans-tname" "css_element"

  Scenario: On a phone the list, the template and its details are one page each, with a way back
    Given I log in as "admin"
    # The viewport and not the window, whose own bars would take some of it.
    And I change viewport size to "390x844"
    When I visit "/local/dimensions/central.php?tab=plans"
    Then "Workshop plan" "local_dimensions > Plan template" should exist
    And "[data-region='template']" "css_element" should not exist
    And "[data-region='panel']" "css_element" should not exist
    When I open the learning plan template "Workshop plan"
    Then "[data-region='plans-list']" "css_element" should not exist
    And I should see "About the template" in the "[data-region='peek']" "css_element"
    And the focused element is ".local-dimensions-plans-tname" "css_element"
    # A competency is named at the foot, and its details rise from there.
    When I click on "Beta" "local_dimensions > Template competency"
    Then I should see "Beta" in the "[data-region='peek']" "css_element"
    When I click on "See the details of Beta" "button" in the "[data-region='peek']" "css_element"
    Then I should see "Competency 2 of 2" in the "Beta" "dialogue"
    And the keyboard focus should be inside the "Beta" "dialogue"
    When I click on "About the template" "button" in the "Beta" "dialogue"
    Then I should see "Active plans" in the "Workshop plan" "dialogue"
    When I press the escape key
    Then "Workshop plan" "dialogue" should not exist
    And the focused element is "See the details of Workshop plan" "button" in the "[data-region='peek']" "css_element"
    # The page read again is the same one, and the way back leads to the row.
    When I reload the page
    Then I should see "Workshop plan" in the ".local-dimensions-plans-tname" "css_element"
    And "[data-region='plans-list']" "css_element" should not exist
    When I click on "Back to the templates" "button"
    Then the focused element is "Workshop plan" "local_dimensions > Plan template"
    And "[data-region='template']" "css_element" should not exist
    And "View options" "button" should exist in the "[data-region='hub-bar']" "css_element"
