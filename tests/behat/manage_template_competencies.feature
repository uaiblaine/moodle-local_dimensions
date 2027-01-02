@local @local_dimensions @javascript
Feature: Manage a learning plan template's competencies in the Competency hub
  In order to curate what a learning plan bundles
  As an administrator
  I need to add, remove and reorder a template's competencies across frameworks

  Background:
    Given the following config values are set as admin:
      | enabled | 1 | core_competency |
    And the following "core_competency > frameworks" exist:
      | shortname        | idnumber |
      | Behat framework  | BF1      |
      | Other framework  | OF2      |
    And the following "core_competency > competencies" exist:
      | shortname         | idnumber | competencyframework |
      | Alpha competency  | AC1      | BF1                 |
      | Beta competency   | BC2      | BF1                 |
      | Delta competency  | DC4      | BF1                 |
      | Gamma competency  | GC3      | OF2                 |
      | Delta of others   | DO5      | OF2                 |
    And the following "core_competency > templates" exist:
      | shortname    |
      | Skills plan  |
      | Other plan   |
    And the following "core_competency > template_competencies" exist:
      | template    | competency |
      | Skills plan | AC1        |
      | Skills plan | BC2        |
      | Skills plan | GC3        |
    And I log in as "admin"
    # With less the panel stays hidden until it is asked for.
    And I change window size to "1800x1000"

  Scenario: A template's competencies span frameworks and can be removed
    When I visit "/local/dimensions/central.php"
    And I click on "Learning plans" "link" in the "#dynamictabs-tabs" "css_element"
    And I open the learning plan template "Skills plan"
    Then "Alpha competency" "local_dimensions > Template competency" should exist
    And "Beta competency" "local_dimensions > Template competency" should exist
    # The one of another structure than most names it.
    And I should see "Other framework" in the "Gamma competency" "local_dimensions > Template competency"
    And I should not see "Behat framework" in the "Alpha competency" "local_dimensions > Template competency"
    When I hover "Beta competency" "local_dimensions > Template competency"
    And I click on "Actions of Beta competency" "button" in the "Beta competency" "local_dimensions > Template competency"
    And I click on "Remove from the template" "button" in the "Actions of Beta competency" "local_dimensions > Hub menu"
    Then I should see "“Beta competency” left the template." in the "[data-region='move-toast']" "css_element"
    And "Beta competency" "local_dimensions > Template competency" should not exist
    And "Alpha competency" "local_dimensions > Template competency" should exist
    And "Gamma competency" "local_dimensions > Template competency" should exist
    # It was done without a question, and is taken back.
    When I click on "Undo" "button" in the "[data-region='move-toast']" "css_element"
    Then I should see "“Beta competency” is back in its place." in the "[data-region='move-toast']" "css_element"
    When I reload the page
    Then "Alpha competency" "text" should appear before "Beta competency" "text" in the "[data-region='template']" "css_element"
    And "Beta competency" "text" should appear before "Gamma competency" "text" in the "[data-region='template']" "css_element"

  Scenario: A competency of a hidden structure is asked about before it leaves, since it could not come back
    Given the following "core_competency > frameworks" exist:
      | shortname        | idnumber | visible |
      | Hidden framework | HF3      | 0       |
    And the following "core_competency > competencies" exist:
      | shortname          | idnumber | competencyframework |
      | Epsilon competency | EC5      | HF3                 |
    And the following "core_competency > template_competencies" exist:
      | template   | competency |
      | Other plan | AC1        |
      | Other plan | EC5        |
    When I visit "/local/dimensions/central.php?tab=plans"
    And I open the learning plan template "Other plan"
    And I hover "Epsilon competency" "local_dimensions > Template competency"
    And I click on "Remove from the template…" "button" in the "Epsilon competency" "local_dimensions > Template competency"
    Then I should see "it cannot be added back while that is so" in the "Remove competency" "dialogue"
    When I click on "Cancel" "button" in the "Remove competency" "dialogue"
    Then "Epsilon competency" "local_dimensions > Template competency" should exist
    When I hover "Epsilon competency" "local_dimensions > Template competency"
    And I click on "Remove from the template…" "button" in the "Epsilon competency" "local_dimensions > Template competency"
    And I click on "Remove" "button" in the "Remove competency" "dialogue"
    Then I should see "“Epsilon competency” left the template." in the "[data-region='move-toast']" "css_element"
    And "Undo" "button" should not exist in the "[data-region='move-toast']" "css_element"
    And "Epsilon competency" "local_dimensions > Template competency" should not exist

  Scenario: Competencies of a structure are added, and those the template has are not offered again
    When I visit "/local/dimensions/central.php"
    And I click on "Learning plans" "link" in the "#dynamictabs-tabs" "css_element"
    And I open the learning plan template "Skills plan"
    And "Delta competency" "local_dimensions > Template competency" should not exist
    And I click on "Add…" "button" in the "[data-region='template']" "css_element"
    # It opens on the structure most of them are of.
    Then the field "Structure" matches value "Behat framework"
    And "//*[@role='treeitem'][@aria-disabled='true'][contains(., 'Alpha competency')][contains(., 'Already in this template')]" "xpath_element" should exist in the "Add competencies to “Skills plan”" "dialogue"
    And "//*[@role='treeitem'][@aria-disabled='true'][contains(., 'Delta competency')]" "xpath_element" should not exist in the "Add competencies to “Skills plan”" "dialogue"
    When I click on "Delta competency" "text" in the "Add competencies to “Skills plan”" "dialogue"
    And I click on "Add 1" "button" in the "Add competencies to “Skills plan”" "dialogue"
    Then "Add competencies to “Skills plan”" "dialogue" should not exist
    And I should see "1 competency was added." in the "[data-region='move-toast']" "css_element"
    And "Delta competency" "local_dimensions > Template competency" should exist
    And "Delta competency" "text" should appear after "Gamma competency" "text" in the "[data-region='template']" "css_element"
    # It is the server's: the page read again has it.
    When I reload the page
    Then "Delta competency" "local_dimensions > Template competency" should exist

  Scenario: Competencies of two structures are added at once by one text, and the adding is undone
    When I visit "/local/dimensions/central.php?tab=plans"
    And I open the learning plan template "Skills plan"
    And I click on "Add…" "button" in the "[data-region='template']" "css_element"
    And I set the field "Search in every structure" to "delta"
    And I click on "Delta competency" "text" in the "Add competencies to “Skills plan”" "dialogue"
    And I click on "Delta of others" "text" in the "Add competencies to “Skills plan”" "dialogue"
    # The picks outlive the text they were found by.
    And I set the field "Search in every structure" to "alpha"
    And "Delta of others" "text" should not exist in the "Add competencies to “Skills plan”" "dialogue"
    And I click on "Add 2" "button" in the "Add competencies to “Skills plan”" "dialogue"
    Then "Add competencies to “Skills plan”" "dialogue" should not exist
    And I should see "2 competencies were added." in the "[data-region='move-toast']" "css_element"
    And "Gamma competency" "text" should appear before "Delta competency" "text" in the "[data-region='template']" "css_element"
    And "Delta competency" "text" should appear before "Delta of others" "text" in the "[data-region='template']" "css_element"
    And the focused element is "Delta competency" "local_dimensions > Template competency"
    When I click on "Undo" "button" in the "[data-region='move-toast']" "css_element"
    Then I should see "2 competencies left the template." in the "[data-region='move-toast']" "css_element"
    And "Delta competency" "local_dimensions > Template competency" should not exist
    And "Delta of others" "local_dimensions > Template competency" should not exist
    # It is the server's: the page read again has those there were.
    When I reload the page
    Then "Gamma competency" "local_dimensions > Template competency" should exist
    And "Delta competency" "local_dimensions > Template competency" should not exist
    And "Delta of others" "local_dimensions > Template competency" should not exist

  Scenario: A template without a competency offers to add the first one
    When I visit "/local/dimensions/central.php"
    And I click on "Learning plans" "link" in the "#dynamictabs-tabs" "css_element"
    And I open the learning plan template "Other plan"
    And I click on "Add competencies…" "button" in the "[data-region='template']" "css_element"
    And I click on "Alpha competency" "text" in the "Add competencies to “Other plan”" "dialogue"
    And I click on "Add 1" "button" in the "Add competencies to “Other plan”" "dialogue"
    Then "Alpha competency" "local_dimensions > Template competency" should exist
    And "Add competencies…" "button" should not exist in the "[data-region='template']" "css_element"

  Scenario: A competency is moved to a position, and a step up and down, from its menu
    When I visit "/local/dimensions/central.php"
    And I click on "Learning plans" "link" in the "#dynamictabs-tabs" "css_element"
    And I open the learning plan template "Skills plan"
    And "Alpha competency" "text" should appear before "Beta competency" "text" in the "[data-region='template']" "css_element"
    And "Beta competency" "text" should appear before "Gamma competency" "text" in the "[data-region='template']" "css_element"
    And I hover "Alpha competency" "local_dimensions > Template competency"
    And I click on "Actions of Alpha competency" "button" in the "Alpha competency" "local_dimensions > Template competency"
    And I click on "Change position…" "button" in the "Actions of Alpha competency" "local_dimensions > Hub menu"
    And the field "New position" matches value "1. Alpha competency"
    And I set the field "New position" to "3. Gamma competency"
    And I click on "Move" "button" in the "Change the position of “Alpha competency”" "dialogue"
    Then "Gamma competency" "text" should appear before "Alpha competency" "text" in the "[data-region='template']" "css_element"
    And "Beta competency" "text" should appear before "Gamma competency" "text" in the "[data-region='template']" "css_element"
    When I hover "Alpha competency" "local_dimensions > Template competency"
    And I click on "Actions of Alpha competency" "button" in the "Alpha competency" "local_dimensions > Template competency"
    And I click on "Move up" "button" in the "Actions of Alpha competency" "local_dimensions > Hub menu"
    Then "Alpha competency" "text" should appear before "Gamma competency" "text" in the "[data-region='template']" "css_element"
    And "Beta competency" "text" should appear before "Alpha competency" "text" in the "[data-region='template']" "css_element"
    # It is the server's order.
    When I reload the page
    Then "Alpha competency" "text" should appear before "Gamma competency" "text" in the "[data-region='template']" "css_element"
    And "Beta competency" "text" should appear before "Alpha competency" "text" in the "[data-region='template']" "css_element"

  Scenario: The panel says no access, never a zero, to who has none to a competency's courses and activities
    Given the following "categories" exist:
      | name        | idnumber |
      | Engineering | ENG      |
    And the following "users" exist:
      | username | firstname | lastname |
      | reader   | Rea       | Der      |
    And the following "roles" exist:
      | name            | shortname      |
      | Template reader | templatereader |
    And the following "role capabilities" exist:
      | role           | moodle/competency:templateview |
      | templatereader | allow                          |
    And the following "role assigns" exist:
      | user   | role           | contextlevel | reference |
      | reader | templatereader | Category     | ENG       |
    And the following "local_dimensions > templates" exist:
      | shortname     | category |
      | Workshop plan | ENG      |
    And the following "core_competency > template_competencies" exist:
      | template      | competency |
      | Workshop plan | AC1        |
      | Workshop plan | BC2        |
    And the following "courses" exist:
      | fullname | shortname |
      | Anatomy  | ANA       |
    And the following "core_competency > course_competencies" exist:
      | course | competency |
      | ANA    | AC1        |
    And I am on the "ENG" "local_dimensions > Competency hub" page logged in as "reader"
    And I click on "Learning plans" "link" in the "#dynamictabs-tabs" "css_element"
    And I open the learning plan template "Workshop plan"
    # No number of courses in the rows, for one that has a course as for one that has none.
    And I should see "AC1" in the "Alpha competency" "local_dimensions > Template competency"
    And I should not see "course" in the "Alpha competency" "local_dimensions > Template competency"
    And I should not see "course" in the "Beta competency" "local_dimensions > Template competency"
    When I click on "Alpha competency" "local_dimensions > Template competency"
    Then I should see "Alpha competency" in the "[data-region='panel']" "css_element"
    And I should see "You have no access to the courses and activities that use it." in the "[data-region='usage']" "css_element"
    And I should not see "Courses" in the "[data-region='usage']" "css_element"
    And I should not see "Activities" in the "[data-region='usage']" "css_element"
    # The number this reader has access to is the control.
    And I should see "1 Plan template" in the "[data-region='usage']" "css_element"
    # The next one is not asked about: the word is the viewer's.
    When I click on "Beta competency" "local_dimensions > Template competency"
    Then I should see "Beta competency" in the "[data-region='panel']" "css_element"
    And I should see "You have no access to the courses and activities that use it." in the "[data-region='usage']" "css_element"
    And I should not see "Courses" in the "[data-region='usage']" "css_element"
    And I should not see "Activities" in the "[data-region='usage']" "css_element"
    # The number this reader has access to is the control.
    And I should see "1 Plan template" in the "[data-region='usage']" "css_element"
