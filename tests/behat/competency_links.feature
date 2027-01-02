@local @local_dimensions @javascript
Feature: Link a competency to courses and activities in the Competency hub's workspace
  In order to say which courses and activities develop a competency, and what completing each gives
  As a manager of competencies and of courses
  I need one window where each change is saved at once, that asks before a link goes and tells what I may not see

  Background:
    Given the following config values are set as admin:
      | enabled | 1 | core_competency |
    And the following "categories" exist:
      | name        | idnumber |
      | Engineering | ENG      |
    And the following "local_dimensions > frameworks" exist:
      | shortname       | idnumber | category |
      | Behat framework | BF1      | ENG      |
    And the following "core_competency > competencies" exist:
      | shortname        | idnumber | competencyframework |
      | Alpha competency | AC1      | BF1                 |
      | Beta competency  | BC1      | BF1                 |
    And the following "courses" exist:
      | fullname      | shortname | idnumber | category | enablecompletion |
      | Linked course | LINK1     | NUM-1    | ENG      | 1                |
      | Free course   | FREE1     | NUM-2    | ENG      | 1                |
      | Theirs        | OTHER1    | NUM-3    | 0        | 1                |
    And the following "activities" exist:
      | activity | name  | course | idnumber | completion |
      | assign   | Essay | FREE1  | essay    | 1          |
      | page     | Notes | FREE1  | notes    | 0          |
    And the following "core_competency > course_competencies" exist:
      | course | competency |
      | LINK1  | AC1        |
    # Every row has to be in the window: the mouse goes from one to another.
    And I change window size to "1600x1000"

  Scenario: A course and an activity are linked by keyboard, with what completing them gives
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Alpha competency" in the ".local-dimensions-hubv2-tree" "css_element"
    # The keyboard's way to the row, which Enter selects: into the tree, to its first child.
    And I set the focus on the "Display options" "button"
    And I press the tab key
    And I press the right key
    And I press the enter key
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Alpha competency']]" "xpath_element"
    And I should see "1 Course" in the "aside.local-dimensions-hubv2-panel button[data-kind='courses']" "css_element"
    When I press Shift+F10
    And I press the l key
    And the focused element is "//*[@role='menu'][@aria-label='Actions of Alpha competency']//button[@role='menuitem'][starts-with(normalize-space(.), 'Link courses and activities')]" "xpath_element"
    And I press the enter key
    Then the focused element is "//h2[.='Courses and activities: Alpha competency']" "xpath_element"
    And I should see "Linked course" in the "Courses and activities: Alpha competency" "dialogue"
    And I should see "Showing 1 of 1. Each change is saved at once." in the "Courses and activities: Alpha competency" "dialogue"
    And "//li[@data-course]//a[@target='_blank'][contains(@href, '/course/view.php?id=')][starts-with(normalize-space(.), 'Linked course')]" "xpath_element" should exist
    # What reads again, the cross, and the tabs, which are one stop: an arrow goes to the other list.
    When I press the tab key
    And I press the tab key
    And I press the tab key
    And I press the right key
    Then the focused element is "//button[@role='tab'][normalize-space(.)='Link courses']" "xpath_element"
    And I should see "Free course" in the "Courses and activities: Alpha competency" "dialogue"
    # The search, the list, the name of the first course that can be linked, which leads to it, and its button.
    When I press the tab key
    And I press the tab key
    And I press the tab key
    And the focused element is "//li[@data-choice]//a[@target='_blank'][starts-with(normalize-space(.), 'Free course')]" "xpath_element"
    And I press the tab key
    And the focused element is "Link “Free course”" "button" in the "Courses and activities: Alpha competency" "dialogue"
    And I press the enter key
    # The button gives its place, and the focus, to the outcome, which is set where the course was linked.
    Then the focused element is "//li[@data-choice]//select[@aria-label='When the course “Free course” is completed']" "xpath_element"
    And I should see "Completion not set" in the "//li[@data-choice][contains(., 'Free course')]" "xpath_element"
    When I set the field with xpath "//li[@data-choice]//select[@aria-label='When the course “Free course” is completed']" to "Complete the competency"
    Then I should see "Saved" in the "//li[@data-choice][contains(., 'Free course')]" "xpath_element"
    When I set the focus on the "//li[@data-choice]//select[@aria-label='When the course “Free course” is completed']" "xpath_element"
    And I press the tab key
    And the focused element is "See “Free course” in the list" "button" in the "Courses and activities: Alpha competency" "dialogue"
    And I press the enter key
    # In the other list it is first and open, and says whole what its outcome lacks.
    Then the focused element is "//li[@data-course]//select[@aria-label='When the course “Free course” is completed']" "xpath_element"
    And I should see "Linked now" in the "Courses and activities: Alpha competency" "dialogue"
    And I should see "Completion is not set, so this never happens." in the "//li[@data-course][contains(., 'Free course')]" "xpath_element"
    And the field with xpath "//li[@data-course]//select[@aria-label='When the course “Free course” is completed']" matches value "Complete the competency"
    When I set the focus on the "Link an activity" "button"
    And I press the enter key
    Then the focused element is "//input[@aria-label='Search the activities of “Free course”']" "xpath_element"
    And I press the tab key
    And the focused element is "Link “Essay”" "button" in the "Courses and activities: Alpha competency" "dialogue"
    When I press the enter key
    Then "//li[@data-activity][contains(., 'Essay')]//select[@aria-label='When the activity “Essay” is completed']" "xpath_element" should exist
    # It goes up into the list, and the focus to the next that can be linked.
    And the focused element is "Link “Notes”" "button" in the "Courses and activities: Alpha competency" "dialogue"
    When I press the escape key
    Then "[data-region='offer-field']" "css_element" should not exist
    And the focused element is "Link an activity" "button"
    When I press the escape key
    Then "Courses and activities: Alpha competency" "dialogue" should not exist
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Alpha competency']]" "xpath_element"
    And I should see "2 Courses" in the "aside.local-dimensions-hubv2-panel button[data-kind='courses']" "css_element"
    # What was saved is there for the next who opens it.
    When I press Shift+F10
    And I press the l key
    And I press the enter key
    Then the field with xpath "//li[@data-course]//select[@aria-label='When the course “Free course” is completed']" matches value "Complete the competency"
    And I should see "1 activity" in the "//li[@data-course][contains(., 'Free course')]" "xpath_element"
    And I should not see "Linked now" in the "Courses and activities: Alpha competency" "dialogue"

  Scenario: Removing a course asks first, and the focus goes on to the next
    Given the following "core_competency > course_competencies" exist:
      | course | competency |
      | FREE1  | AC1        |
    And I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I click on "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Alpha competency']]" "xpath_element"
    And I press Shift+F10
    And I click on "//*[@role='menu'][@aria-label='Actions of Alpha competency']//button[@role='menuitem'][starts-with(normalize-space(.), 'Link courses and activities')]" "xpath_element"
    And I should see "Showing 2 of 2." in the "Courses and activities: Alpha competency" "dialogue"
    When I click on "Remove “Free course”" "button" in the "Courses and activities: Alpha competency" "dialogue"
    Then I should see "Its activities stop being linked to this competency too." in the "Remove the course “Free course”?" "dialogue"
    # The administrator sees every activity: nothing is said of others.
    And I should not see "That includes any activity you cannot see." in the "Remove the course “Free course”?" "dialogue"
    When I click on "Cancel" "button" in the "Remove the course “Free course”?" "dialogue"
    Then "Remove the course “Free course”?" "dialogue" should not exist
    And I should see "Free course" in the "Courses and activities: Alpha competency" "dialogue"
    And the focused element is "Remove “Free course”" "button" in the "Courses and activities: Alpha competency" "dialogue"
    When I press the enter key
    And I click on "Remove" "button" in the "Remove the course “Free course”?" "dialogue"
    Then "//li[@data-course][contains(., 'Free course')]" "xpath_element" should not exist
    And I should see "Link removed: “Free course”." in the ".local-dimensions-hubv2-linkswin [role='status']" "css_element"
    And I should see "Showing 1 of 1." in the "Courses and activities: Alpha competency" "dialogue"
    And the focused element is "//li[@data-course][contains(., 'Linked course')]//button[@data-control='course']" "xpath_element"
    When I click on "//button[@role='tab'][normalize-space(.)='Link courses']" "xpath_element"
    Then "Link “Free course”" "button" should exist in the "Courses and activities: Alpha competency" "dialogue"

  Scenario: Escape closes the search of the activities, then empties the search of the courses, then closes the window
    Given the following "core_competency > course_competencies" exist:
      | course | competency |
      | FREE1  | AC1        |
    And I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I click on "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Alpha competency']]" "xpath_element"
    And I press Shift+F10
    And I click on "//*[@role='menu'][@aria-label='Actions of Alpha competency']//button[@role='menuitem'][starts-with(normalize-space(.), 'Link courses and activities')]" "xpath_element"
    # The number is found, and not shown.
    And I set the field "Search the linked courses" to "num-2"
    And I should see "Free course" in the "Courses and activities: Alpha competency" "dialogue"
    And I should not see "Linked course" in the "Courses and activities: Alpha competency" "dialogue"
    And I click on "//li[@data-course][contains(., 'Free course')]//button[@data-control='course']" "xpath_element"
    And I click on "Link an activity" "button" in the "Courses and activities: Alpha competency" "dialogue"
    And I set the field with xpath "//input[@aria-label='Search the activities of “Free course”']" to "nothing like it"
    And I should see "Nothing matches “nothing like it”." in the "Courses and activities: Alpha competency" "dialogue"
    When I press the escape key
    Then "[data-region='offer-field']" "css_element" should not exist
    And "Courses and activities: Alpha competency" "dialogue" should exist
    And the focused element is "Link an activity" "button"
    When I set the focus on the "Search the linked courses" "field"
    And I press the escape key
    Then "Courses and activities: Alpha competency" "dialogue" should exist
    And I should see "Linked course" in the "Courses and activities: Alpha competency" "dialogue"
    And the field "Search the linked courses" matches value ""
    When I press the escape key
    Then "Courses and activities: Alpha competency" "dialogue" should not exist

  Scenario: A course somebody unlinked meanwhile is said to be no longer linked
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I click on "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Alpha competency']]" "xpath_element"
    And I press Shift+F10
    And I click on "//*[@role='menu'][@aria-label='Actions of Alpha competency']//button[@role='menuitem'][starts-with(normalize-space(.), 'Link courses and activities')]" "xpath_element"
    And I should see "Showing 1 of 1." in the "Courses and activities: Alpha competency" "dialogue"
    And the competency "AC1" is no longer linked to course "LINK1"
    When I set the field with xpath "//li[@data-course]//select[@aria-label='When the course “Linked course” is completed']" to "Complete the competency"
    Then I should see "It is no longer linked." in the "//li[@data-course][contains(., 'Linked course')]" "xpath_element"
    And "//li[@data-course][contains(., 'Linked course')]//select" "xpath_element" should not exist
    And "Remove “Linked course”" "button" should not exist in the "Courses and activities: Alpha competency" "dialogue"
    # It leaves with the next reading.
    When I click on "Refresh" "button" in the "Courses and activities: Alpha competency" "dialogue"
    Then I should see "No courses linked." in the "Courses and activities: Alpha competency" "dialogue"
    And "//li[@data-course]" "xpath_element" should not exist

  Scenario: Who manages the courses of a category is told of no other, and that others may exist
    Given the following "users" exist:
      | username   | firstname | lastname |
      | catmanager | Cat       | Manager  |
    And the following "role assigns" exist:
      | user       | role    | contextlevel | reference |
      | catmanager | manager | Category     | ENG       |
    And the following "core_competency > course_competencies" exist:
      | course | competency |
      | OTHER1 | AC1        |
    And I am on the "ENG" "local_dimensions > Competency hub" page logged in as "catmanager"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I click on "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Alpha competency']]" "xpath_element"
    When I press Shift+F10
    And I click on "//*[@role='menu'][@aria-label='Actions of Alpha competency']//button[@role='menuitem'][starts-with(normalize-space(.), 'Link courses and activities')]" "xpath_element"
    Then I should see "Linked course" in the "Courses and activities: Alpha competency" "dialogue"
    And I should see "Showing 1 of 1. Each change is saved at once. Counts only what you have access to." in the "Courses and activities: Alpha competency" "dialogue"
    And I should not see "Theirs" in the "Courses and activities: Alpha competency" "dialogue"
    # The search would tell that it is linked.
    When I set the field "Search the linked courses" to "num-3"
    Then I should see "Nothing matches “num-3”." in the "Courses and activities: Alpha competency" "dialogue"
    When I click on "Clear the search" "button" in the "Courses and activities: Alpha competency" "dialogue"
    And I click on "Remove “Linked course”" "button" in the "Courses and activities: Alpha competency" "dialogue"
    Then I should see "That includes any activity you cannot see." in the "Remove the course “Linked course”?" "dialogue"

  Scenario: Opened and closed, the last move can still be undone; after a change it cannot
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Alpha competency" in the ".local-dimensions-hubv2-tree" "css_element"
    And I drag the competency row "Alpha competency" over the "bottom" of the competency row "Beta competency"
    And I let go of the competency row
    And I should see "Moved to position 2" in the "[data-region='move-toast']" "css_element"
    And "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Beta competency']]/following-sibling::li[1][.//span[.='Alpha competency']]" "xpath_element" should exist
    And I press Shift+F10
    And I press the l key
    And I press the enter key
    And I should see "Showing 1 of 1." in the "Courses and activities: Alpha competency" "dialogue"
    And I press the escape key
    And "Courses and activities: Alpha competency" "dialogue" should not exist
    When I press the ctrl z key
    Then "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Alpha competency']]/following-sibling::li[1][.//span[.='Beta competency']]" "xpath_element" should exist
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Alpha competency']]" "xpath_element"
    # The same again, with a change: what would be undone is not the last thing done.
    When I drag the competency row "Alpha competency" over the "bottom" of the competency row "Beta competency"
    And I let go of the competency row
    And "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Beta competency']]/following-sibling::li[1][.//span[.='Alpha competency']]" "xpath_element" should exist
    And I press Shift+F10
    And I press the l key
    And I press the enter key
    And I set the field with xpath "//li[@data-course]//select[@aria-label='When the course “Linked course” is completed']" to "Do nothing"
    And I should see "Saved" in the "//li[@data-course][contains(., 'Linked course')]" "xpath_element"
    And I press the escape key
    And "Courses and activities: Alpha competency" "dialogue" should not exist
    And I press the ctrl z key
    Then "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Beta competency']]/following-sibling::li[1][.//span[.='Alpha competency']]" "xpath_element" should exist
