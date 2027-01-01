@local @local_dimensions @javascript
Feature: Simulate a rule in the Competency hub's workspace
  In order to know whether the rules of a framework complete what they should before anybody is rated by them
  As a person who works with the framework's competencies
  I need to mark competencies as if somebody were proficient in them, and see what follows with no mark saved

  Background:
    Given the following config values are set as admin:
      | enabled | 1 | core_competency |
    And the following "categories" exist:
      | name        | idnumber |
      | Engineering | ENG      |
    And the following "users" exist:
      | username | firstname | lastname |
      | reader   | Rea       | Der      |
    And the following "local_dimensions > frameworks" exist:
      | shortname       | idnumber | category |
      | Behat framework | BF1      | ENG      |
    # Domain A and Theme A1 are completed by their rules; that of Theme A2 asks for a review.
    And the following "core_competency > competencies" exist:
      | shortname | idnumber | competencyframework | ruletype                            | ruleoutcome |
      | Domain A  | DA       | BF1                 | core_competency\competency_rule_all | 2           |
    And the following "core_competency > competencies" exist:
      | shortname | idnumber | competencyframework | parent | ruletype                            | ruleoutcome |
      | Theme A1  | TA1      | BF1                 | DA     | core_competency\competency_rule_all | 2           |
      | Theme A2  | TA2      | BF1                 | DA     | core_competency\competency_rule_all | 3           |
    And the following "core_competency > competencies" exist:
      | shortname | idnumber | competencyframework | parent |
      | Leaf 1    | L1       | BF1                 | TA1    |
      | Leaf 2    | L2       | BF1                 | TA1    |
      | Leaf 3    | L3       | BF1                 | TA2    |
    And I change window size to "1600x1000"

  Scenario: Marked children complete a parent, and the chain stops where a rule asks for a review
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    And I click on "Expand all" "button" in the ".local-dimensions-hubv2-outline" "css_element"
    And I should see "Leaf 3" in the ".local-dimensions-hubv2-tree" "css_element"
    And I click on "//li[@role='treeitem']//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Theme A1']" "xpath_element"
    And I should see "Theme A1" in the "aside.local-dimensions-hubv2-panel h3" "css_element"
    When I click on ".local-dimensions-hubv2-lensbtn" "css_element"
    And I click on "//*[@role='menu'][@aria-label='Lens']//button[@role='menuitemcheckbox'][normalize-space(.)='Simulate a rule']" "xpath_element"
    Then I should see "marks not saved" in the "[data-region='sim-about']" "css_element"
    And I should see "Lens: rules" in the ".local-dimensions-hubv2-lensbtn" "css_element"
    When I click on "//li[@role='treeitem']//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Leaf 1']" "xpath_element"
    Then I should see "“Theme A1”: 1 of 2 children so far." in the "[data-region='sim-says']" "css_element"
    When I click on "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Leaf 2,')]" "xpath_element"
    Then I should see "Completes “Theme A1” (2 of 2 children). “Domain A”: 1 of 2 children so far." in the "[data-region='sim-says']" "css_element"
    # A press marks and does not select: the panel still describes the parent, and tells what became of it.
    And I should see "Theme A1" in the "aside.local-dimensions-hubv2-panel h3" "css_element"
    And I should see "Completed by its rule" in the "aside.local-dimensions-hubv2-panel [data-region='simulation']" "css_element"
    And the "aria-label" attribute of "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Theme A1,')]" "xpath_element" should contain "Completed by its rule, 2 of 2 children"
    And the "aria-label" attribute of "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Leaf 2,')]" "xpath_element" should contain "Marked, counts for the rule of Theme A1"
    When I click on "//li[@role='treeitem']//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Leaf 3']" "xpath_element"
    Then I should see "Stops at “Theme A2”: its rule asks for a review (1 of 1 child)." in the "[data-region='sim-says']" "css_element"
    And the "aria-label" attribute of "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Theme A2,')]" "xpath_element" should contain "the chain stops here, Asks for a review"
    And I should see "1" in the ".local-dimensions-hubv2-canvas .local-dimensions-hubv2-legend [data-entry='stops']" "css_element"
    # What gets past it is in the list of what follows.
    When I click on "What follows (3)" "button" in the "[data-region='sim-capsule']" "css_element"
    And I click on "Mark as rated proficient" "button" in the "[data-region='sim-list']" "css_element"
    Then I should see "Completes “Domain A” (2 of 2 children)." in the "[data-region='sim-says']" "css_element"
    # The same button takes it off again, and has the focus.
    And the focused element is "Take the mark off" "button" in the "[data-region='sim-list']" "css_element"
    And the "aria-label" attribute of "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Domain A,')]" "xpath_element" should contain "Completed by its rule"
    # None of it is there once the page is drawn again.
    When I reload the page
    Then I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    And "[data-region='sim-capsule']" "css_element" should not exist
    And "[data-sign]" "css_element" should not exist

  Scenario: The keyboard alone marks, leaves and comes back to its marks, in the tree alone
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    And I click on "Expand all" "button" in the ".local-dimensions-hubv2-outline" "css_element"
    And I should see "Leaf 3" in the ".local-dimensions-hubv2-tree" "css_element"
    And I click on "//li[@role='treeitem']//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Theme A1']" "xpath_element"
    When I press the ctrl k key
    And I type "Simulate a rule"
    And I press the enter key
    Then the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Theme A1']]" "xpath_element"
    And I should see "Choose a child of “Theme A1” with the arrows; Enter marks it. Esc leaves." in the "[data-region='sim-says']" "css_element"
    When I press the down key
    And I press the enter key
    And I press the down key
    And I press the space key
    Then I should see "Completes “Theme A1” (2 of 2 children)." in the "[data-region='sim-says']" "css_element"
    When I press the space key
    Then I should see "“Theme A1”: 1 of 2 children so far." in the "[data-region='sim-says']" "css_element"
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Leaf 2']]" "xpath_element"
    When I press the escape key
    Then "[data-region='sim-capsule']" "css_element" should not exist
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Leaf 2']]" "xpath_element"
    When I press the ctrl k key
    And I type "Simulate a rule"
    And I press the enter key
    Then I should see "1 mark is back." in the "[data-region='sim-says']" "css_element"

  Scenario: The rule that stops the chain is changed from the list, and the chain goes on
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    And I click on "Expand all" "button" in the ".local-dimensions-hubv2-outline" "css_element"
    And I should see "Leaf 3" in the ".local-dimensions-hubv2-tree" "css_element"
    When I click on ".local-dimensions-hubv2-lensbtn" "css_element"
    And I click on "//*[@role='menu'][@aria-label='Lens']//button[@role='menuitemcheckbox'][normalize-space(.)='Simulate a rule']" "xpath_element"
    And I click on "//li[@role='treeitem']//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Leaf 1']" "xpath_element"
    And I click on "//li[@role='treeitem']//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Leaf 2']" "xpath_element"
    And I click on "//li[@role='treeitem']//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Leaf 3']" "xpath_element"
    Then I should see "Stops at “Theme A2”" in the "[data-region='sim-says']" "css_element"
    When I click on "What follows (3)" "button" in the "[data-region='sim-capsule']" "css_element"
    And I click on "Set the rule of “Theme A2”" "button" in the "[data-region='sim-list']" "css_element"
    Then "[data-region='sim-list']" "css_element" should not exist
    And I should see "This changes the rule for everybody." in the "Rule of “Theme A2”" "dialogue"
    When I set the field "When it is met" in the "Rule of “Theme A2”" "dialogue" to "Mark as complete"
    And I click on "Save changes" "button" in the "Rule of “Theme A2”" "dialogue"
    Then I should see "Completes “Domain A” and 1 more below it." in the "[data-region='sim-says']" "css_element"
    And the focused element is "//button[@data-action='sim-list']" "xpath_element"
    And I should see "Rule of “Theme A2” saved." in the "[data-region='move-toast']" "css_element"

  Scenario: A reader simulates, and sets no rule
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "reader"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    And I click on "Expand all" "button" in the ".local-dimensions-hubv2-outline" "css_element"
    And I should see "Leaf 3" in the ".local-dimensions-hubv2-tree" "css_element"
    When I click on ".local-dimensions-hubv2-lensbtn" "css_element"
    And I click on "//*[@role='menu'][@aria-label='Lens']//button[@role='menuitemcheckbox'][normalize-space(.)='Simulate a rule']" "xpath_element"
    And I click on "//li[@role='treeitem']//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Leaf 3']" "xpath_element"
    Then I should see "Stops at “Theme A2”" in the "[data-region='sim-says']" "css_element"
    When I click on "What follows (1)" "button" in the "[data-region='sim-capsule']" "css_element"
    Then "Mark as rated proficient" "button" should exist in the "[data-region='sim-list']" "css_element"
    And "Set the rule of" "button" should not exist in the "[data-region='sim-list']" "css_element"

  Scenario: On a narrow page it is begun from the view options, and left by its button
    Given I change viewport size to "375x700"
    And I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    When I click on "View options" "button"
    And I click on "Lens" "button" in the "//*[@role='menu'][@aria-label='View options']" "xpath_element"
    And I click on "//button[@role='menuitemcheckbox'][normalize-space(.)='Simulate a rule']" "xpath_element"
    Then "[data-region='peek']" "css_element" should not exist
    When I click on "//li[@role='treeitem']//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain A']" "xpath_element"
    Then I should see "“Domain A” is at the top level: nothing follows." in the "[data-region='sim-says']" "css_element"
    When I click on "Start again" "button" in the "[data-region='sim-capsule']" "css_element"
    Then the "aria-disabled" attribute of "[data-action='sim-clear']" "css_element" should contain "true"
    When I click on "Leave the simulation" "button" in the "[data-region='sim-capsule']" "css_element"
    Then "[data-region='sim-capsule']" "css_element" should not exist
    And I should see "Behat framework" in the "[data-region='peek']" "css_element"

  Scenario: Relating two takes its place, and gives it back with its marks
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    And I click on "Expand all" "button" in the ".local-dimensions-hubv2-outline" "css_element"
    And I should see "Leaf 3" in the ".local-dimensions-hubv2-tree" "css_element"
    When I click on ".local-dimensions-hubv2-lensbtn" "css_element"
    And I click on "//*[@role='menu'][@aria-label='Lens']//button[@role='menuitemcheckbox'][normalize-space(.)='Simulate a rule']" "xpath_element"
    And I click on "//li[@role='treeitem']//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Leaf 1']" "xpath_element"
    Then I should see "“Theme A1”: 1 of 2 children so far." in the "[data-region='sim-says']" "css_element"
    When I click on "Relate competencies" "button" in the ".local-dimensions-hubv2-maptools" "css_element"
    Then "[data-region='sim-capsule']" "css_element" should not exist
    And "[data-region='link-capsule']" "css_element" should exist
    And "[data-sign]" "css_element" should not exist
    When I click on "Done" "button" in the "[data-region='link-capsule']" "css_element"
    And I click on ".local-dimensions-hubv2-lensbtn" "css_element"
    And I click on "//*[@role='menu'][@aria-label='Lens']//button[@role='menuitemcheckbox'][normalize-space(.)='Simulate a rule']" "xpath_element"
    Then I should see "1 mark is back." in the "[data-region='sim-says']" "css_element"
