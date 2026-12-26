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
      | Gamma competency  | GC3      | OF2                 |
    And the following "core_competency > templates" exist:
      | shortname    |
      | Skills plan  |
    And the following "core_competency > template_competencies" exist:
      | template    | competency |
      | Skills plan | AC1        |
      | Skills plan | BC2        |
      | Skills plan | GC3        |
    And I log in as "admin"

  Scenario: A template's competencies span frameworks and can be removed
    When I visit "/local/dimensions/central.php"
    And I click on "Learning plans" "link"
    And I click on "Skills plan" "button"
    Then I should see "Alpha competency"
    And I should see "Beta competency"
    And I should see "Gamma competency"
    And I should see "OF2"
    And I click on "Actions" "button" in the "Beta competency" "list_item"
    And I click on "Remove competency" "button" in the "Beta competency" "list_item"
    And I click on "Remove" "button" in the "Remove competency" "dialogue"
    Then I should not see "Beta competency"

  Scenario: The Add competency button opens the structure browser
    When I visit "/local/dimensions/central.php"
    And I click on "Learning plans" "link"
    And I click on "Skills plan" "button"
    And I click on "Add competency" "button"
    Then I should see "Add selected"
    And I should see "Alpha competency"

  Scenario: A competency's card says a dash, never a zero, to who has no access to its courses and activities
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
    And I am on the "ENG" "local_dimensions > Competency hub" page logged in as "reader"
    And I click on "Learning plans" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Workshop plan" "button"
    When I click on "Alpha competency" "button"
    Then I should see "-" in the "[data-region='detail-activities']" "css_element"
    And I should see "-" in the "[data-region='detail-courses']" "css_element"
    # Not by its name: the dialogue's own header, which is not shown, has a "Close" too.
    And I click on "[data-action='close-related-modal']" "css_element"
    And ".modal.show" "css_element" should not exist
    # The next one is not asked about: the word is the viewer's.
    And I click on "Beta competency" "button"
    # The first card is still in the page, hidden.
    And I should see "Beta competency" in the ".modal.show [data-region='detail-title']" "css_element"
    And I should see "-" in the ".modal.show [data-region='detail-activities']" "css_element"
    And I should see "-" in the ".modal.show [data-region='detail-courses']" "css_element"
