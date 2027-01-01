@local @local_dimensions @javascript
Feature: Work on a competency framework in the Competency hub on a narrow page
  In order to find and change a competency on a phone, or on a page made as large as four times its size
  As an administrator
  I need one view at a time, the details a press away, and every tool within reach, by finger and by keyboard

  Background:
    Given the following config values are set as admin:
      | enabled | 1 | core_competency |
    And the following "courses" exist:
      | fullname      | shortname |
      | Linked course | LC1       |
    And the following "core_competency > frameworks" exist:
      | shortname       | idnumber |
      | Behat framework | BF1      |
    And the following "core_competency > competencies" exist:
      | shortname | idnumber | competencyframework | ruletype                            | ruleoutcome |
      | Domain A  | DA       | BF1                 | core_competency\competency_rule_all | 1           |
    # The one finding of the structure check: no course has it. Domain A has two children, since a rule over one alone is another.
    And the following "core_competency > competencies" exist:
      | shortname | idnumber | competencyframework |
      | Domain B  | DB       | BF1                 |
    And the following "core_competency > competencies" exist:
      | shortname | idnumber | competencyframework | parent |
      | Leaf A1   | LA1      | BF1                 | DA     |
      | Leaf A2   | LA2      | BF1                 | DA     |
    And the following "core_competency > course_competencies" exist:
      | course | competency |
      | LC1    | DA         |
      | LC1    | LA1        |
      | LC1    | LA2        |
    And I log in as "admin"
    # The viewport and not the window, whose own bars would leave the rows under what stands at the page's foot.
    And I change viewport size to "375x700"

  Scenario: A narrow page opens on the outline and leaves the desk its two panes
    Given I change window size to "1600x1000"
    And I visit "/local/dimensions/central.php"
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And ".local-dimensions-hubv2-canvas" "css_element" should not exist
    And I click on "Both" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And ".local-dimensions-hubv2-tree" "css_element" should exist
    And ".local-dimensions-hubv2-canvas" "css_element" should exist
    When I change viewport size to "375x700"
    And I reload the page
    Then I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    And ".local-dimensions-hubv2-canvas" "css_element" should not exist
    And "Both" "button" should not exist in the ".local-dimensions-central-viewswitch" "css_element"
    When I click on "Map" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    Then I should see "Domain A" in the ".local-dimensions-hubv2-canvas" "css_element"
    And ".local-dimensions-hubv2-tree" "css_element" should not exist
    # What was pressed there was written nowhere.
    When I change window size to "1600x1000"
    And I reload the page
    Then I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    And ".local-dimensions-hubv2-canvas" "css_element" should exist
    And the "aria-pressed" attribute of ".local-dimensions-central-viewswitch [data-view='both']" "css_element" should contain "true"

  Scenario: The details rise and give the focus back
    Given I visit "/local/dimensions/central.php"
    And I should see "Behat framework" in the "[data-region='peek']" "css_element"
    When I click on "//li[@role='treeitem']//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain A']" "xpath_element"
    Then I should see "Domain A" in the "[data-region='peek']" "css_element"
    And "Domain A" "dialogue" should not exist
    And I should not see "How it is completed"
    When I click on "See the details of Domain A" "button" in the "[data-region='peek']" "css_element"
    Then I should see "How it is completed" in the "Domain A" "dialogue"
    And the keyboard focus should be inside the "Domain A" "dialogue"
    When I press the escape key
    Then "Domain A" "dialogue" should not exist
    And the focused element is "See the details of Domain A" "button" in the "[data-region='peek']" "css_element"

  Scenario: A finding leads to its competency and back
    Given I visit "/local/dimensions/central.php"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    When I click on "View options" "button"
    And I click on "Check" "button" in the "//*[@role='menu'][@aria-label='View options']" "xpath_element"
    Then I should see "1 finding" in the "Structure check" "dialogue"
    When I click on "[data-region='checker'] [data-finding]" "css_element"
    Then "Structure check" "dialogue" should not exist
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain B']]" "xpath_element"
    And the "aria-current" attribute of "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain B']]" "xpath_element" should contain "true"
    When I click on "Back to the finding" "button" in the "[data-region='peek']" "css_element"
    Then I should see "1 finding" in the "Structure check" "dialogue"
    # Its cross ends it, and the focus goes to what opened it.
    When I click on "Close the check" "button" in the "[data-region='checker']" "css_element"
    Then "Structure check" "dialogue" should not exist
    And the focused element is "View options" "button"
    And "Back to the finding" "button" should not exist

  Scenario: Several are picked by pressing them
    Given I visit "/local/dimensions/central.php"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    When I click on "View options" "button"
    And I click on "Pick several" "button" in the "//*[@role='menu'][@aria-label='View options']" "xpath_element"
    Then I should see "Press a competency to pick it" in the "[data-region='bulk-dock']" "css_element"
    And "[data-region='peek']" "css_element" should not exist
    When I click on "//li[@role='treeitem']//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain A']" "xpath_element"
    And I click on "//li[@role='treeitem']//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain B']" "xpath_element"
    Then I should see "2 selected" in the "[data-region='bulk-dock']" "css_element"
    When I click on "Actions" "button" in the "[data-region='bulk-dock']" "css_element"
    And I click on "Clear selection" "button" in the "//*[@role='menu'][@aria-label='Act on the selected competencies']" "xpath_element"
    Then "[data-region='bulk-dock']" "css_element" should not exist
    # A press picked and selected nothing: the structure is the current one still. Control: once that is over, one selects.
    And I should see "Behat framework" in the "[data-region='peek']" "css_element"
    When I click on "//li[@role='treeitem']//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain B']" "xpath_element"
    Then I should see "Domain B" in the "[data-region='peek']" "css_element"
    And "[data-region='bulk-dock']" "css_element" should not exist

  Scenario: By keyboard alone
    Given I visit "/local/dimensions/central.php"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    And I set the focus on the "View options" "button"
    When I press the tab key
    Then the focused element is "//li[@role='treeitem'][@aria-level='1']" "xpath_element"
    And I press the down key
    And I press the enter key
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain A']]" "xpath_element"
    # The tree is one stop, and the way to the details is the next one.
    When I press the tab key
    Then the focused element is "See the details of Domain A" "button" in the "[data-region='peek']" "css_element"
    When I press the enter key
    Then the keyboard focus should be inside the "Domain A" "dialogue"
    When I press the escape key
    Then "Domain A" "dialogue" should not exist
    And the focused element is "See the details of Domain A" "button" in the "[data-region='peek']" "css_element"
    # And from the item itself its menu begins with it, and gives it the focus back.
    When I press the shift tab key
    And I press Shift+F10
    And the focused element is "See the details" "button" in the "//*[@role='menu'][@aria-label='Actions of Domain A']" "xpath_element"
    And I press the enter key
    Then I should see "How it is completed" in the "Domain A" "dialogue"
    When I press the escape key
    Then "Domain A" "dialogue" should not exist
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain A']]" "xpath_element"

  Scenario: The new parent of a competency is picked on a narrow page, and given up
    Given I visit "/local/dimensions/central.php"
    And I should see "Domain B" in the ".local-dimensions-hubv2-tree" "css_element"
    And I click on "//li[@role='treeitem']//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain B']" "xpath_element"
    And I click on "Map" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Domain B" in the ".local-dimensions-hubv2-canvas" "css_element"
    And I press the ctrl k key
    And I type "Pick the new parent"
    When I press the enter key
    Then I should see "the new parent of \"Domain B\"" in the "[data-region='link-says']" "css_element"
    # What says so has the peek's place, and the way out of it is there.
    And "[data-region='peek']" "css_element" should not exist
    And "Move to…" "button" should exist in the "[data-region='link-capsule']" "css_element"
    When I click on "Done" "button" in the "[data-region='link-capsule']" "css_element"
    Then "[data-region='link-capsule']" "css_element" should not exist
    And "[data-region='move-toast']" "css_element" should not exist
    And "See the details of Domain B" "button" should exist in the "[data-region='peek']" "css_element"

  Scenario: A page that is turned while a name is typed keeps the words
    Given I change window size to "1600x1000"
    And I visit "/local/dimensions/central.php"
    And I click on "Map" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And ".local-dimensions-hubv2-tree" "css_element" should not exist
    And I change viewport size to "375x700"
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I click on "//li[@role='treeitem']//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain A']" "xpath_element"
    And I click on "Actions of Domain A" "button" in the ".local-dimensions-hubv2-tree" "css_element"
    And I click on "//button[@role='menuitem'][starts-with(normalize-space(.), 'Rename')]" "xpath_element" in the "//*[@role='menu'][@aria-label='Actions of Domain A']" "xpath_element"
    And I set the field "Name" in the ".local-dimensions-hubv2-oeditor" "css_element" to "Domain A, reviewed"
    # The view chosen on a page as wide as this has no outline, and waits.
    When I change window size to "1600x1000"
    Then the field "Name" in the ".local-dimensions-hubv2-oeditor" "css_element" matches value "Domain A, reviewed"
    And ".local-dimensions-hubv2-canvas" "css_element" should not exist
    When I set the focus on the ".local-dimensions-hubv2-oeditor input" "css_element"
    And I press the enter key
    Then I should see "Domain A, reviewed" in the ".local-dimensions-hubv2-canvas" "css_element"
    And ".local-dimensions-hubv2-tree" "css_element" should not exist
