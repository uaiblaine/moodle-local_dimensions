@local @local_dimensions @javascript
Feature: See the courses of a template's competencies, and link one where there is none
  In order that a learning plan leads somewhere
  As whoever manages a template
  I need to see which competency has no course, mend it on the spot, and look at the plan by its structures

  Background:
    Given the following config values are set as admin:
      | enabled | 1 | core_competency |
    And the following "core_competency > frameworks" exist:
      | shortname        | idnumber |
      | First structure  | FS1      |
      | Second structure | SS2      |
    And the following "core_competency > competencies" exist:
      | shortname | idnumber | competencyframework |
      | Alpha     | AC1      | FS1                 |
      | Beta      | BC2      | SS2                 |
      | Gamma     | GC3      | FS1                 |
    And the following "core_competency > templates" exist:
      | shortname   |
      | Skills plan |
    And the following "core_competency > template_competencies" exist:
      | template    | competency |
      | Skills plan | AC1        |
      | Skills plan | BC2        |
      | Skills plan | GC3        |
    And the following "courses" exist:
      | fullname     | shortname |
      | Anatomy      | ANA       |
      | Bedside care | CARE      |
    And the following "core_competency > course_competencies" exist:
      | course | competency |
      | ANA    | AC1        |
    And I log in as "admin"
    And I change window size to "1800x1000"

  Scenario: A competency with no course is given one from its own row, which then has it
    Given I visit "/local/dimensions/central.php?tab=plans"
    And I should see "1 course" in the "Alpha" "local_dimensions > Template competency"
    And I should see "No course" in the "Beta" "local_dimensions > Template competency"
    When I click on "No course" "button" in the "Beta" "local_dimensions > Template competency"
    Then "//button[@role='tab'][@aria-selected='true'][normalize-space(.)='Link courses']" "xpath_element" should exist
    And I should see "it counts in every template that uses it" in the "Courses and activities: Beta" "dialogue"
    When I click on "Link “Bedside care”" "button" in the "Courses and activities: Beta" "dialogue"
    And "//li[@data-course][contains(., 'Bedside care')]//select" "xpath_element" should exist
    And I press the escape key
    Then I should see "1 course" in the "Beta" "local_dimensions > Template competency"
    And I should not see "No course" in the "Beta" "local_dimensions > Template competency"
    And the focused element is "Beta" "local_dimensions > Template competency"
    # By the keyboard from there: its courses, the first of them, and back.
    When I press the right key
    And "//div[@role='group'][@aria-label='Courses of Beta']//a[@target='_blank'][contains(@href, '/course/view.php?id=')][starts-with(normalize-space(.), 'Bedside care')]" "xpath_element" should exist
    And I press the right key
    Then the focused element is "//div[@role='treeitem'][@aria-level='2'][contains(., 'Bedside care')]" "xpath_element"
    When I press the left key
    And I press the left key
    Then "//div[@role='group'][@aria-label='Courses of Beta']" "xpath_element" should not exist
    And the focused element is "Beta" "local_dimensions > Template competency"
    # It is the site's: the page read again has it.
    When I reload the page
    Then I should see "1 course" in the "Beta" "local_dimensions > Template competency"
    And I should see "No course" in the "Gamma" "local_dimensions > Template competency"

  Scenario: The links of a competency are in its menu, and a course taken off goes from its row
    Given I visit "/local/dimensions/central.php?tab=plans"
    When I hover "Alpha" "local_dimensions > Template competency"
    And I click on "Actions of Alpha" "button" in the "Alpha" "local_dimensions > Template competency"
    And I click on "Link courses and activities…" "button" in the "Actions of Alpha" "local_dimensions > Hub menu"
    Then "//button[@role='tab'][@aria-selected='true'][starts-with(normalize-space(.), 'Linked')]" "xpath_element" should exist
    When I click on "Remove “Anatomy”" "button" in the "Courses and activities: Alpha" "dialogue"
    And I click on "Remove" "button" in the "Remove the course “Anatomy”?" "dialogue"
    And I should see "Link removed: “Anatomy”." in the ".local-dimensions-hubv2-linkswin [role='status']" "css_element"
    And I press the escape key
    Then I should see "No course" in the "Alpha" "local_dimensions > Template competency"

  Scenario: The plan is looked at by structure, where its order is not changed by dragging
    Given I visit "/local/dimensions/central.php?tab=plans"
    And "Beta" "text" should appear before "Gamma" "text" in the "[data-region='template'] [role='tree']" "css_element"
    And I should see "Second structure" in the "Beta" "local_dimensions > Template competency"
    When I click on "By structure" "button" in the "[data-region='template']" "css_element"
    Then "Gamma" "text" should appear before "Beta" "text" in the "[data-region='template'] [role='tree']" "css_element"
    And I should see "First structure 2" in the "[data-region='template'] [role='tree']" "css_element"
    And I should see "Second structure 1" in the "[data-region='template'] [role='tree']" "css_element"
    And I should not see "Second structure" in the "Beta" "local_dimensions > Template competency"
    # Each has the number of the plan.
    And "//div[@role='treeitem'][@aria-posinset='3'][contains(., 'Gamma')]" "xpath_element" should exist
    When I click on "Gamma" "local_dimensions > Template competency"
    And I press the alt up key
    Then I should see "The order is changed in “Plan order”." in the "[data-region='move-toast']" "css_element"
    And "//div[@role='treeitem'][@aria-posinset='3'][contains(., 'Gamma')]" "xpath_element" should exist
    When I click on "Plan order" "button" in the "[data-region='template']" "css_element"
    Then "Beta" "text" should appear before "Gamma" "text" in the "[data-region='template'] [role='tree']" "css_element"
