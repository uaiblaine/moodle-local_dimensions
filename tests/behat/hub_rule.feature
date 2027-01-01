@local @local_dimensions @javascript
Feature: Set the rule of a competency in the Competency hub's workspace
  In order to say when the children of a competency complete it without losing what a colleague or I typed
  As a manager of the structure's competencies
  I need one window that shows the rule the server has now, says what is wrong on its field and can be taken back

  Background:
    Given the following config values are set as admin:
      | enabled | 1 | core_competency |
    And the following "core_competency > frameworks" exist:
      | shortname       | idnumber |
      | Behat framework | BF1      |
    And the following "core_competency > competencies" exist:
      | shortname | idnumber | competencyframework | ruletype                            | ruleoutcome |
      | Domain A  | DA       | BF1                 | core_competency\competency_rule_all | 2           |
    And the following "core_competency > competencies" exist:
      | shortname | idnumber | competencyframework | parent |
      | Leaf A1   | LA1      | BF1                 | DA     |
      | Leaf A2   | LA2      | BF1                 | DA     |

  Scenario: Points are set by keyboard, shown in the panel, and put back by Undo
    Given I log in as "admin"
    And I visit "/local/dimensions/central.php"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    # The keyboard's way to the row of Domain A, which Enter selects: into the tree, to its first child.
    And I set the focus on the "Display options" "button"
    And I press the tab key
    And I press the right key
    And I press the enter key
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain A']]" "xpath_element"
    And I should see "Complete every child competency" in the "aside.local-dimensions-hubv2-panel [data-region='completion']" "css_element"
    And I should see "When met, it completes the competency for whoever has no rating yet." in the "aside.local-dimensions-hubv2-panel [data-region='completion']" "css_element"
    When I press Shift+F10
    And I press the s key
    And the focused element is "//*[@role='menu'][@aria-label='Actions of Domain A']//button[@role='menuitem'][starts-with(normalize-space(.), 'Set the rule')]" "xpath_element"
    And I press the enter key
    # The title has the focus, and nothing was changed yet.
    Then the focused element is "//h2[.='Rule of “Domain A”']" "xpath_element"
    And the field "Rule" in the "Rule of “Domain A”" "dialogue" matches value "All children are complete"
    And the field "When it is met" in the "Rule of “Domain A”" "dialogue" matches value "Mark as complete"
    And the "aria-disabled" attribute of "//div[@data-region='modal'][.//h2[.='Rule of “Domain A”']]//button[normalize-space(.)='Save changes']" "xpath_element" should contain "true"
    When I set the field "Rule" in the "Rule of “Domain A”" "dialogue" to "Points required are met"
    # From the rule: what it does, the points needed, then each child's points and its box.
    And I set the focus on the "Rule" "select"
    And I press the tab key
    And I press the tab key
    And the focused element is "Points needed" "field" in the "Rule of “Domain A”" "dialogue"
    And I type "3"
    And I press the tab key
    And the focused element is "//input[@type='text'][starts-with(@aria-label, 'Points given for')][contains(@aria-label, 'Leaf A1')]" "xpath_element"
    And I type "3"
    And I press the tab key
    And I press the space key
    Then I should see "The children give 3; 3 needed" in the "[data-region='rule-sum']" "css_element"
    And I press the tab key
    And I press the tab key
    And I press the tab key
    And the focused element is "Cancel" "button" in the "Rule of “Domain A”" "dialogue"
    And I press the tab key
    And the focused element is "Save changes" "button" in the "Rule of “Domain A”" "dialogue"
    When I press the enter key
    Then I should see "Rule of “Domain A” saved." in the "[data-region='move-toast']" "css_element"
    And "Rule of “Domain A”" "dialogue" should not exist
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain A']]" "xpath_element"
    And I should see "Reach 3 points in its children" in the "aside.local-dimensions-hubv2-panel [data-region='completion']" "css_element"
    And I should see "1 child is required." in the "aside.local-dimensions-hubv2-panel [data-region='completion']" "css_element"
    # The way back, over an unchanged rule.
    When I click on "Undo" "button" in the "[data-region='move-toast']" "css_element"
    Then I should see "The rule of “Domain A” is back as it was." in the "[data-region='move-toast']" "css_element"
    And I should see "Complete every child competency" in the "aside.local-dimensions-hubv2-panel [data-region='completion']" "css_element"
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain A']]" "xpath_element"
    And I reload the page
    And I should see "rule: All children are complete" in the "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain A']]" "xpath_element"

  Scenario: A mistake is said on its field, which takes the focus
    Given I log in as "admin"
    And I visit "/local/dimensions/central.php"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    # The keyboard's way to the row of Domain A, which Enter selects: into the tree, to its first child.
    And I set the focus on the "Display options" "button"
    And I press the tab key
    And I press the right key
    And I press the enter key
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain A']]" "xpath_element"
    And I press Shift+F10
    And I click on "//*[@role='menu'][@aria-label='Actions of Domain A']//button[@role='menuitem'][starts-with(normalize-space(.), 'Set the rule')]" "xpath_element"
    And I set the field "Rule" in the "Rule of “Domain A”" "dialogue" to "Points required are met"
    And I set the field "Points needed" in the "Rule of “Domain A”" "dialogue" to "3"
    And I set the field with xpath "//input[@type='text'][starts-with(@aria-label, 'Points given for')][contains(@aria-label, 'Leaf A1')]" to "2-"
    And I should not see "Enter a whole number" in the "Rule of “Domain A”" "dialogue"
    When I click on "Save changes" "button" in the "Rule of “Domain A”" "dialogue"
    Then I should see "Enter a whole number, 0 or more." in the "Rule of “Domain A”" "dialogue"
    And the focused element is "//input[@type='text'][starts-with(@aria-label, 'Points given for')][contains(@aria-label, 'Leaf A1')]" "xpath_element"
    And I set the field with xpath "//input[@type='text'][starts-with(@aria-label, 'Points given for')][contains(@aria-label, 'Leaf A1')]" to "2"
    And I should not see "Enter a whole number" in the "Rule of “Domain A”" "dialogue"
    When I click on "Save changes" "button" in the "Rule of “Domain A”" "dialogue"
    Then I should see "The children give fewer points (2) than are needed (3)." in the "Rule of “Domain A”" "dialogue"
    And the focused element is "Points needed" "field" in the "Rule of “Domain A”" "dialogue"
    And I set the field "Points needed" in the "Rule of “Domain A”" "dialogue" to "2"
    And I should not see "The children give fewer points" in the "Rule of “Domain A”" "dialogue"
    When I click on "Save changes" "button" in the "Rule of “Domain A”" "dialogue"
    Then I should see "Rule of “Domain A” saved." in the "[data-region='move-toast']" "css_element"
    And I should see "Reach 2 points in its children" in the "aside.local-dimensions-hubv2-panel [data-region='completion']" "css_element"

  Scenario: A child added meanwhile is shown as new, and nothing is saved before it was seen
    Given I log in as "admin"
    And I visit "/local/dimensions/central.php"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    # The keyboard's way to the row of Domain A, which Enter selects: into the tree, to its first child.
    And I set the focus on the "Display options" "button"
    And I press the tab key
    And I press the right key
    And I press the enter key
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain A']]" "xpath_element"
    And I press Shift+F10
    And I click on "//*[@role='menu'][@aria-label='Actions of Domain A']//button[@role='menuitem'][starts-with(normalize-space(.), 'Set the rule')]" "xpath_element"
    And I set the field "Rule" in the "Rule of “Domain A”" "dialogue" to "Points required are met"
    And I set the field with xpath "//input[@type='text'][starts-with(@aria-label, 'Points given for')][contains(@aria-label, 'Leaf A1')]" to "4"
    And the following "core_competency > competencies" exist:
      | shortname | idnumber | competencyframework | parent |
      | Leaf A3   | LA3      | BF1                 | DA     |
    When I click on "Save changes" "button" in the "Rule of “Domain A”" "dialogue"
    Then I should see "Somebody changed this rule or its child competencies meanwhile." in the "[data-region='rule-changed']" "css_element"
    And the focused element is "[data-region='rule-changed']" "css_element"
    And I should see "New" in the "//tr[.//th[contains(., 'Leaf A3')]]" "xpath_element"
    And I should not see "New" in the "//tr[.//th[contains(., 'Leaf A1')]]" "xpath_element"
    And the field with xpath "//input[@type='text'][starts-with(@aria-label, 'Points given for')][contains(@aria-label, 'Leaf A1')]" matches value "4"
    # Nothing was written. The generator adds the child without core's API, which would empty the rule, so the panel still tells it.
    And I should see "Complete every child competency" in the "aside.local-dimensions-hubv2-panel [data-region='completion']" "css_element"
    When I set the field with xpath "//input[@type='text'][starts-with(@aria-label, 'Points given for')][contains(@aria-label, 'Leaf A3')]" to "2"
    And I click on "Save changes" "button" in the "Rule of “Domain A”" "dialogue"
    Then I should see "Rule of “Domain A” saved." in the "[data-region='move-toast']" "css_element"
    And I should see "Its children give up to 6 points." in the "aside.local-dimensions-hubv2-panel [data-region='completion']" "css_element"

  Scenario: Typed points are not lost by Escape
    Given I log in as "admin"
    And I visit "/local/dimensions/central.php"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    # The keyboard's way to the row of Domain A, which Enter selects: into the tree, to its first child.
    And I set the focus on the "Display options" "button"
    And I press the tab key
    And I press the right key
    And I press the enter key
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain A']]" "xpath_element"
    And I press Shift+F10
    And I click on "//*[@role='menu'][@aria-label='Actions of Domain A']//button[@role='menuitem'][starts-with(normalize-space(.), 'Set the rule')]" "xpath_element"
    And I should see "Saving completes nobody by itself" in the "Rule of “Domain A”" "dialogue"
    # Nothing was changed: nothing is asked.
    When I press the escape key
    Then "Rule of “Domain A”" "dialogue" should not exist
    And "Close without saving?" "dialogue" should not exist
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain A']]" "xpath_element"
    When I press Shift+F10
    And I click on "//*[@role='menu'][@aria-label='Actions of Domain A']//button[@role='menuitem'][starts-with(normalize-space(.), 'Set the rule')]" "xpath_element"
    And I set the field "Rule" in the "Rule of “Domain A”" "dialogue" to "Points required are met"
    And I set the field with xpath "//input[@type='text'][starts-with(@aria-label, 'Points given for')][contains(@aria-label, 'Leaf A1')]" to "4"
    And I press the escape key
    Then "Close without saving?" "dialogue" should exist
    When I click on "Cancel" "button" in the "Close without saving?" "dialogue"
    Then "Close without saving?" "dialogue" should not exist
    And the field with xpath "//input[@type='text'][starts-with(@aria-label, 'Points given for')][contains(@aria-label, 'Leaf A1')]" matches value "4"
    When I click on "Cancel" "button" in the "Rule of “Domain A”" "dialogue"
    And I click on "Discard changes" "button" in the "Close without saving?" "dialogue"
    Then "Rule of “Domain A”" "dialogue" should not exist
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain A']]" "xpath_element"
    And I should see "Complete every child competency" in the "aside.local-dimensions-hubv2-panel [data-region='completion']" "css_element"

  Scenario: A scale whose default value is not proficient is said, in the window and in the panel
    Given the default scale value of framework "BF1" is not proficient
    And I log in as "admin"
    And I visit "/local/dimensions/central.php"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    # The keyboard's way to the row of Domain A, which Enter selects: into the tree, to its first child.
    And I set the focus on the "Display options" "button"
    And I press the tab key
    And I press the right key
    And I press the enter key
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain A']]" "xpath_element"
    And I should see "Completing gives the scale’s default value, “A”, which is not proficient" in the "aside.local-dimensions-hubv2-panel [data-region='completion']" "css_element"
    And I should not see "When met, it completes the competency for whoever has no rating yet." in the "aside.local-dimensions-hubv2-panel [data-region='completion']" "css_element"
    When I press Shift+F10
    And I click on "//*[@role='menu'][@aria-label='Actions of Domain A']//button[@role='menuitem'][starts-with(normalize-space(.), 'Set the rule')]" "xpath_element"
    Then I should see "Completing gives the scale’s default value, “A”, which is not proficient" in the "Rule of “Domain A”" "dialogue"
    When I set the field "When it is met" in the "Rule of “Domain A”" "dialogue" to "Recommend the competency"
    Then I should not see "which is not proficient" in the "Rule of “Domain A”" "dialogue"
    When I click on "Save changes" "button" in the "Rule of “Domain A”" "dialogue"
    Then I should see "Rule of “Domain A” saved." in the "[data-region='move-toast']" "css_element"
    And I should see "When met, it adds an evidence and asks for a review. It does not complete it." in the "aside.local-dimensions-hubv2-panel [data-region='completion']" "css_element"
    And I should not see "which is not proficient" in the "aside.local-dimensions-hubv2-panel [data-region='completion']" "css_element"
