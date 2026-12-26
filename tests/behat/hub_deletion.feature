@local @local_dimensions @javascript
Feature: Delete a competency from the Competency hub's workspace
  In order to take a competency out of a structure without losing more than I meant to
  As a manager of the structure's competencies
  I need one question that says what goes, or why it is kept and what I can do instead

  Background:
    Given the following config values are set as admin:
      | enabled | 1 | core_competency |
    And the following "users" exist:
      | username | firstname | lastname |
      | student1 | Stu       | Dent     |
    And the following "courses" exist:
      | fullname      | shortname |
      | Linked course | LINK1     |
    And the following "core_competency > frameworks" exist:
      | shortname       | idnumber |
      | Behat framework | BF1      |
    And the following "core_competency > competencies" exist:
      | shortname | idnumber | competencyframework |
      | Domain A  | DA       | BF1                 |
      | Domain B  | DB       | BF1                 |
      | Rated     | RT       | BF1                 |
      | Linked    | LK       | BF1                 |
    And the following "core_competency > competencies" exist:
      | shortname | idnumber | competencyframework | parent |
      | Leaf A1   | LA1      | BF1                 | DA     |
      | Leaf A2   | LA2      | BF1                 | DA     |
    And the following "core_competency > user_competency" exist:
      | user     | competency | proficiency | grade |
      | student1 | RT         | 1           | D     |
    And the following "core_competency > course_competencies" exist:
      | course | competency |
      | LINK1  | LK         |
    And I log in as "admin"
    And I visit "/local/dimensions/central.php"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    # The keyboard's way to the row of Domain A: into the tree, to its first child.
    And I set the focus on the "Display options" "button"
    And I press the tab key
    And I press the right key
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain A']]" "xpath_element"

  Scenario: A competency with children is deleted by keyboard, and the focus goes to its neighbour
    When I press the delete key
    Then I should see "The 2 competencies below it are deleted too" in the "Delete “Domain A”?" "dialogue"
    # The title has the focus and no button: an Enter pressed out of habit deletes nothing.
    And the focused element is "//h2[.='Delete “Domain A”?']" "xpath_element"
    And I press the enter key
    And "Delete “Domain A”?" "dialogue" should exist
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    # The cross, Cancel, the button that deletes.
    And I press the tab key
    And I press the tab key
    And I press the tab key
    And the focused element is "Delete 3 competencies" "button" in the "Delete “Domain A”?" "dialogue"
    When I press the enter key
    Then I should see "Deleted “Domain A” and the 2 competencies below it." in the "[data-region='move-toast']" "css_element"
    And "Delete “Domain A”?" "dialogue" should not exist
    And I should not see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain B']]" "xpath_element"
    # Nothing brings it back, so nothing offers to.
    And "Undo" "button" should not exist in the "[data-region='move-toast']" "css_element"
    And I reload the page
    And I should see "Domain B" in the ".local-dimensions-hubv2-tree" "css_element"
    And I should not see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"

  Scenario: Escape and Cancel keep the competency, and the focus on its row
    When I press the delete key
    And I should see "The 2 competencies below it are deleted too" in the "Delete “Domain A”?" "dialogue"
    And I press the escape key
    Then "Delete “Domain A”?" "dialogue" should not exist
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain A']]" "xpath_element"
    When I press the delete key
    And I should see "The 2 competencies below it are deleted too" in the "Delete “Domain A”?" "dialogue"
    And I click on "Cancel" "button" in the "Delete “Domain A”?" "dialogue"
    Then "Delete “Domain A”?" "dialogue" should not exist
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain A']]" "xpath_element"
    And "[data-region='move-toast']" "css_element" should not exist
    And I reload the page
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"

  Scenario: What somebody else added while the question was open is asked about before anything is deleted
    Given I press the delete key
    And I should see "The 2 competencies below it are deleted too" in the "Delete “Domain A”?" "dialogue"
    And the following "core_competency > competencies" exist:
      | shortname | idnumber | competencyframework | parent |
      | Leaf A3   | LA3      | BF1                 | DA     |
    When I click on "Delete 3 competencies" "button" in the "Delete “Domain A”?" "dialogue"
    Then I should see "Something changed meanwhile: this is what deleting it involves now." in the "Delete “Domain A”?" "dialogue"
    And I should see "The 3 competencies below it are deleted too" in the "Delete “Domain A”?" "dialogue"
    # A second Enter, pressed for the first number, agrees to nothing.
    And the focused element is "//h2[.='Delete “Domain A”?']" "xpath_element"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    When I click on "Delete 4 competencies" "button" in the "Delete “Domain A”?" "dialogue"
    Then I should see "Deleted “Domain A” and the 3 competencies below it." in the "[data-region='move-toast']" "css_element"
    And I should not see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"

  Scenario: A competency that people have records for is kept, and the structure can be hidden from there
    Given I press the down key
    And I press the down key
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Rated']]" "xpath_element"
    When I press the delete key
    Then I should see "1 user has a record or rating" in the "“Rated” cannot be deleted" "dialogue"
    And I should see "You can hide the structure instead" in the "“Rated” cannot be deleted" "dialogue"
    # No list of courses or templates has a person's record.
    And "See where it is used" "button" should not exist in the "“Rated” cannot be deleted" "dialogue"
    When I click on "Hide structure" "button" in the "“Rated” cannot be deleted" "dialogue"
    Then "“Rated” cannot be deleted" "dialogue" should not exist
    And "Undo" "button" should exist in the "[data-region='move-toast']" "css_element"
    And I press the home key
    And I press the enter key
    And I should see "Hidden" in the "[data-region='framework-visibility']" "css_element"
    And I should see "Rated" in the ".local-dimensions-hubv2-tree" "css_element"
    When I click on "Undo" "button" in the "[data-region='move-toast']" "css_element"
    Then I should see "Visible" in the "[data-region='framework-visibility']" "css_element"

  Scenario: A competency that a course uses is kept, and its uses are one press away
    Given I press the end key
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Linked']]" "xpath_element"
    When I press the delete key
    Then I should see "Linked to 1 course." in the "“Linked” cannot be deleted" "dialogue"
    # A link can be removed: hiding would take every other competency out of linking for nothing.
    And "Hide structure" "button" should not exist in the "“Linked” cannot be deleted" "dialogue"
    When I click on "See where it is used" "button" in the "“Linked” cannot be deleted" "dialogue"
    Then I should see "Linked course" in the "Where “Linked” is used" "dialogue"
    And "“Linked” cannot be deleted" "dialogue" should not exist
    And I press the escape key
    And "Where “Linked” is used" "dialogue" should not exist
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Linked']]" "xpath_element"
