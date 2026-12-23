@local @local_dimensions @javascript
Feature: Manage competency structures from the Competency hub
  In order to maintain competency structures without leaving the hub
  As an administrator
  I need a Structures tab that lists structures with management actions

  Background:
    Given the following config values are set as admin:
      | enabled | 1 | core_competency |
    And the following "core_competency > frameworks" exist:
      | shortname        | idnumber |
      | Behat framework  | BF1      |
    # The classic hub (the Structures tab and the classic list), kept one release behind the context bar's link.
    And the following "user preferences" exist:
      | user       | preference                       | value            |
      | admin      | local_dimensions_central_display | {"classic":true} |
    And I log in as "admin"

  Scenario: The Structures tab lists structures with management actions
    When I visit "/local/dimensions/central.php"
    And I click on "Structures" "link"
    Then I should see "Behat framework"
    And I should see "New structure"
    When I click on "Behat framework" "button"
    Then I should see "Edit" in the "#sticky-footer" "css_element"

  Scenario: Import and export open their modals from the Structures tab
    When I visit "/local/dimensions/central.php"
    And I click on "Structures" "link"
    Then I should see "Import"
    And I should see "Export"
    When I click on "Import" "button"
    Then I should see "CSV file" in the "Import structure from CSV" "dialogue"
    And I should see "Update the existing structure with the same ID number" in the "Import structure from CSV" "dialogue"
    And I click on "Cancel" "button" in the "Import structure from CSV" "dialogue"
    When I click on "Export" "button"
    Then I should see "Structure to export" in the "Export structure to CSV" "dialogue"

  Scenario: Deleting a structure names how many competencies go now, and asks again after the question is closed
    Given the following "core_competency > competencies" exist:
      | shortname | idnumber | competencyframework |
      | First     | C1       | BF1                 |
      | Second    | C2       | BF1                 |
    And I visit "/local/dimensions/central.php"
    And I click on "Structures" "link"
    And I click on "Behat framework" "button"
    And I should see "2" in the "[data-name='Behat framework']" "css_element"
    # Added after the page was drawn: the question counts it all the same.
    And the following "core_competency > competencies" exist:
      | shortname | idnumber | competencyframework |
      | Third     | C3       | BF1                 |
    When I click on "Delete" "button" in the "#sticky-footer" "css_element"
    Then I should see "all 3 of its competencies" in the "Delete" "dialogue"
    # Closed without either of its buttons, which core's own promise does not report.
    When I press the escape key
    Then "Delete" "dialogue" should not exist
    And "[data-name='Behat framework']" "css_element" should exist
    When I click on "Delete" "button" in the "#sticky-footer" "css_element"
    And I click on "Delete" "button" in the "Delete" "dialogue"
    Then "[data-name='Behat framework']" "css_element" should not exist

  Scenario: A structure with a competency in use is not deleted, and says why
    Given the following "courses" exist:
      | fullname | shortname |
      | Course 1 | C1        |
    And the following "core_competency > competencies" exist:
      | shortname | idnumber | competencyframework |
      | Used      | USED     | BF1                 |
    And the following "core_competency > course_competencies" exist:
      | course | competency |
      | C1     | USED       |
    And I visit "/local/dimensions/central.php"
    And I click on "Structures" "link"
    And I click on "Behat framework" "button"
    When I click on "Delete" "button" in the "#sticky-footer" "css_element"
    Then I should see "This structure can't be deleted: one or more of its competencies are in use"
    And "Delete" "dialogue" should not exist
    When I reload the page
    And I click on "Structures" "link"
    Then "[data-name='Behat framework']" "css_element" should exist
