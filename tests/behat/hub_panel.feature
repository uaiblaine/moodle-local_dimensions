@local @local_dimensions @javascript
Feature: Read what is selected in the Competency hub's panel
  In order to know what a competency is, how it is completed and where it is used without leaving its tree
  As anybody who opens a competency framework
  I need a panel I can size and hide, whose numbers open their lists and never show what I may not see

  Background:
    Given the following config values are set as admin:
      | enabled | 1 | core_competency |
    And the following "categories" exist:
      | name        | idnumber |
      | Engineering | ENG      |
    And the following "users" exist:
      | username | firstname | lastname |
      | reader   | Rea       | Der      |
    And the following "courses" exist:
      | fullname | shortname |
      | Course 1 | C1        |
      | Course 2 | C2        |
      | Course 3 | C3        |
      | Course 4 | C4        |
      | Course 5 | C5        |
      | Course 6 | C6        |
    And the following "local_dimensions > frameworks" exist:
      | shortname       | idnumber | category | description                   |
      | Behat framework | BF1      | ENG      | <p>Reviewed by the staff.</p> |
      | Other framework | BF2      | ENG      | <p>Kept for the archives.</p> |
    And the following "core_competency > competencies" exist:
      | shortname | idnumber | competencyframework | ruletype                            | ruleoutcome |
      | Domain A  | DA       | BF1                 | core_competency\competency_rule_all | 1           |
    And the following "core_competency > competencies" exist:
      | shortname | idnumber | competencyframework | parent |
      | Leaf A1   | LA1      | BF1                 | DA     |
      | Leaf A2   | LA2      | BF1                 | DA     |
    And the following "core_competency > competencies" exist:
      | shortname | idnumber | competencyframework |
      | Archive Z | AZ       | BF2                 |
    And the following "core_competency > course_competencies" exist:
      | course | competency |
      | C1     | LA1        |
      | C2     | LA1        |
      | C1     | LA2        |
      | C2     | LA2        |
      | C3     | LA2        |
      | C4     | LA2        |
      | C5     | LA2        |
      | C6     | LA2        |
    And I change window size to "1600x1000"

  Scenario: The panel's divider moves it by the keyboard, hides it, and its width is there on the next visit
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    When I set the focus on the "[data-region='panel-divider']" "css_element"
    Then the "aria-valuenow" attribute of "[data-region='panel-divider']" "css_element" should contain "360"
    And I press the left key
    And the "aria-valuenow" attribute of "[data-region='panel-divider']" "css_element" should contain "384"
    And I press the home key
    And the "aria-valuenow" attribute of "[data-region='panel-divider']" "css_element" should contain "280"
    And I press the end key
    And the "aria-valuenow" attribute of "[data-region='panel-divider']" "css_element" should contain "640"
    # Enter hides the panel, and Enter again, on the button that took the focus, shows it.
    When I press the enter key
    Then the focused element is "Show the panel" "button"
    And "aside.local-dimensions-hubv2-panel" "css_element" should not exist
    And "[data-region='panel-divider']" "css_element" should not exist
    When I press the enter key
    Then the focused element is "[data-region='panel-divider']" "css_element"
    And "aside.local-dimensions-hubv2-panel" "css_element" should exist
    And I reload the page
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    And the "aria-valuenow" attribute of "[data-region='panel-divider']" "css_element" should contain "640"

  Scenario: A hidden panel stays hidden on the next visit, and in the next framework
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    When I click on "Hide the panel" "button"
    And I reload the page
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    Then "Show the panel" "button" should exist
    And I click on "Show the panel" "button"
    And the focused element is "Hide the panel" "button"
    # Another framework draws the tab again.
    When I click on "Hide the panel" "button"
    And I click on "Structure: Behat framework" "button"
    And I click on "Other framework" "button" in the "[data-region='structure-picker']" "css_element"
    And I should see "Archive Z" in the ".local-dimensions-hubv2-tree" "css_element"
    Then "Show the panel" "button" should exist
    And "aside.local-dimensions-hubv2-panel" "css_element" should not exist

  Scenario: Up to five courses are listed under their number
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    And I click on "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain A']]//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-otoggle-on ')]" "xpath_element"
    When I click on "//li[@role='treeitem']//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Leaf A1']" "xpath_element"
    And I should see "Leaf A1" in the "aside.local-dimensions-hubv2-panel h3" "css_element"
    And I click on "2 Courses" "button" in the "aside.local-dimensions-hubv2-panel" "css_element"
    Then I should see "Course 1" in the "aside.local-dimensions-hubv2-panel" "css_element"
    And I should see "C1" in the "aside.local-dimensions-hubv2-panel" "css_element"
    And the "aria-expanded" attribute of "2 Courses" "button" should contain "true"
    And ".local-dimensions-hubv2-usagewin" "css_element" should not exist
    # The list closes with a second press.
    And I click on "2 Courses" "button" in the "aside.local-dimensions-hubv2-panel" "css_element"
    And I should not see "Course 1" in the "aside.local-dimensions-hubv2-panel" "css_element"

  Scenario: More than five courses open in a window with a search, and the focus comes back to their number
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    And I click on "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain A']]//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-otoggle-on ')]" "xpath_element"
    When I click on "//li[@role='treeitem']//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Leaf A2']" "xpath_element"
    And I should see "Leaf A2" in the "aside.local-dimensions-hubv2-panel h3" "css_element"
    And I click on "6 Courses" "button" in the "aside.local-dimensions-hubv2-panel" "css_element"
    Then I should see "Where “Leaf A2” is used" in the ".local-dimensions-hubv2-usagewin" "css_element"
    And I should see "Course 1" in the ".local-dimensions-hubv2-usagewin" "css_element"
    # The heading that sorts keeps the focus, and the keys of the window with it.
    When I set the focus on the ".local-dimensions-hubv2-usagewin .local-dimensions-hubv2-usesort" "css_element"
    And I press the enter key
    Then the "aria-sort" attribute of ".local-dimensions-hubv2-usagewin th[aria-sort]" "css_element" should contain "descending"
    And the focused element is ".local-dimensions-hubv2-usagewin .local-dimensions-hubv2-usesort" "css_element"
    When I set the field "Search the courses by name or short name" to "C4"
    Then I should see "Course 4" in the ".local-dimensions-hubv2-usagewin" "css_element"
    And I should not see "Course 1" in the ".local-dimensions-hubv2-usagewin" "css_element"
    # Escape clears the search first, and closes the window after.
    When I press the escape key
    Then I should see "Course 1" in the ".local-dimensions-hubv2-usagewin" "css_element"
    And I press the escape key
    And ".local-dimensions-hubv2-usagewin" "css_element" should not exist
    And the focused element is "6 Courses" "button"

  Scenario: A reader is told that they have no access to the usage, never a zero, and has the panel's own controls
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "reader"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    And I click on "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain A']]//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-otoggle-on ')]" "xpath_element"
    When I click on "//li[@role='treeitem']//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Leaf A1']" "xpath_element"
    Then I should see "Leaf A1" in the "aside.local-dimensions-hubv2-panel h3" "css_element"
    And I should see "You have no access to the usage of this competency." in the "aside.local-dimensions-hubv2-panel" "css_element"
    And I should not see "Course 1" in the "aside.local-dimensions-hubv2-panel" "css_element"
    And "Courses" "button" should not exist in the "aside.local-dimensions-hubv2-panel" "css_element"
    And I should not see "Courses" in the "aside.local-dimensions-hubv2-panel" "css_element"
    And "Hide the panel" "button" should exist in the "aside.local-dimensions-hubv2-panel" "css_element"

  Scenario: With nothing selected the panel describes the framework, and a number leads to its lens's list
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    Then I should see "Reviewed by the staff." in the "aside.local-dimensions-hubv2-panel" "css_element"
    When I click on "with a rule, in the Rules lens" "button" in the "aside.local-dimensions-hubv2-panel" "css_element"
    Then I should see "Domain A" in the "[data-region='lens']" "css_element"
    And I should see "Lens: rules" in the ".local-dimensions-hubv2-lensbtn" "css_element"
    And the focused element is "[data-region='lens'] h4" "css_element"
    # Closed, it gives the focus back to the summary, which is there again.
    When I click on "Close the list" "button"
    Then the focused element is "//aside//h4[normalize-space(.)='Framework summary']" "xpath_element"

  Scenario: A lens leaves a hidden panel hidden, and its list shows it for as long as it is open
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    And I click on "Hide the panel" "button"
    When I click on ".local-dimensions-hubv2-lensbtn" "css_element"
    And I click on "//*[@role='menu'][@aria-label='Lens']//button[@role='menuitemradio'][normalize-space(.)='Rules']" "xpath_element"
    # Its legend stands at the tree's foot, where no map is drawn.
    Then I should see "With a rule" in the ".local-dimensions-hubv2-outline .local-dimensions-hubv2-legend" "css_element"
    And "aside.local-dimensions-hubv2-panel" "css_element" should not exist
    # A visit that opens with the lens on leaves it hidden too.
    And I reload the page
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I should see "With a rule" in the ".local-dimensions-hubv2-outline .local-dimensions-hubv2-legend" "css_element"
    And "aside.local-dimensions-hubv2-panel" "css_element" should not exist
    # The list, and what it leads to, are read in the panel, which goes again with them.
    When I click on "List the rules" "button"
    Then I should see "Domain A" in the "[data-region='lens']" "css_element"
    And I click on "Domain A" "button" in the "[data-region='lens']" "css_element"
    And I should see "How it is completed" in the "aside.local-dimensions-hubv2-panel" "css_element"
    And I click on "Back to the list" "button"
    And I click on "Close the list" "button"
    And "aside.local-dimensions-hubv2-panel" "css_element" should not exist
    And "Show the panel" "button" should exist
    And the focused element is "List the rules" "button"
