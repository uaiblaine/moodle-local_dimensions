@local @local_dimensions @javascript
Feature: Read the cards of the Competency hub's map and use the tools at its foot
  In order to find my way in a competency framework drawn as a map
  As anybody who opens it
  I need cards that name their competency and its ID number, and one line of tools under them

  Background:
    Given the following config values are set as admin:
      | enabled | 1 | core_competency |
    And the following "core_competency > frameworks" exist:
      | shortname       | idnumber |
      | Behat framework | BF1      |
    And the following "core_competency > competencies" exist:
      | shortname | idnumber | competencyframework | ruletype                            | ruleoutcome |
      | Domain A  | DA       | BF1                 | core_competency\competency_rule_all | 1           |
    And the following "core_competency > competencies" exist:
      | shortname | idnumber | competencyframework | parent |
      | Leaf A1   | LA1      | BF1                 | DA     |
      | Leaf A2   | LA2      | BF1                 | DA     |
    And I change window size to "1600x1000"
    And I log in as "admin"
    And I visit "/local/dimensions/central.php"
    And I click on "Map" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Domain A" in the ".local-dimensions-hubv2-canvas" "css_element"

  Scenario: A card has its ID number and not its level, and says how many children it has before they are read
    Then I should see "DA" in the "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Domain A,')]" "xpath_element"
    And I should not see "Competency" in the "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Domain A,')]" "xpath_element"
    # The rule is a mark on the card, and its words are the Rules lens's.
    And I should not see "All children" in the ".local-dimensions-hubv2-canvas" "css_element"
    And the "aria-label" attribute of "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Domain A,')]" "xpath_element" should contain "ID number DA"
    And I should not see "Leaf A1" in the ".local-dimensions-hubv2-canvas" "css_element"
    When I click on "Expand Domain A, 2 children" "button"
    Then I should see "Leaf A1" in the ".local-dimensions-hubv2-canvas" "css_element"
    And "Collapse Domain A, 2 children" "button" should exist

  Scenario: The overview map is drawn only once it is asked for, from the tools under the map
    Then ".react-flow__minimap" "css_element" should not exist
    When I click on "Overview map" "button"
    Then ".react-flow__minimap" "css_element" should exist
    And the "aria-pressed" attribute of "Overview map" "button" should contain "true"
    # A tool keeps the focus, and the arrows go on from it.
    And the focused element is "Overview map" "button"
    And I press the left key
    And the focused element is "Fit everything" "button"
    When I click on "Overview map" "button"
    Then ".react-flow__minimap" "css_element" should not exist

  Scenario: An area on the map picks what it touches and leaves the current one
    Given I click on "Expand Domain A, 2 children" "button"
    And I should see "Leaf A2" in the ".local-dimensions-hubv2-canvas" "css_element"
    And I click on "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Domain A,')]" "xpath_element"
    And I should see "Domain A" in the "aside.local-dimensions-hubv2-panel h3" "css_element"
    When I click on "Pick by area" "button"
    And I draw a rectangle on the map from the card "Leaf A1" to the card "Leaf A2"
    Then I should see "2 selected" in the "[data-region='bulk-dock']" "css_element"
    And I should see "Leaf A1" in the "[data-region='picks']" "css_element"
    And I should see "Leaf A2" in the "[data-region='picks']" "css_element"
    And the "aria-current" attribute of "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Domain A,')]" "xpath_element" should contain "true"
    # The last thing turned on is the first turned off.
    When I press the escape key
    Then the "aria-pressed" attribute of "Pick by area" "button" should contain "false"
    And I should see "2 selected" in the "[data-region='bulk-dock']" "css_element"
    When I press the escape key
    Then "[data-region='bulk-dock']" "css_element" should not exist
    And I should see "Domain A" in the "aside.local-dimensions-hubv2-panel h3" "css_element"

  Scenario: The card stays in sight as the check opens
    # The panel is hidden first, so that it takes its width from the map as the check opens; and the whole tree is framed, so that the
    # card is in the last column, where the panel comes.
    Given I change window size to "1366x768"
    And I click on "Both" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    And I click on "Expand all" "button"
    And I click on "Hide the panel" "button"
    And I click on "Fit everything" "button"
    And I click on "//li[@role='treeitem']//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Leaf A2']" "xpath_element"
    And the card "Leaf A2" should be whole in the map
    When I click on ".local-dimensions-hubv2-checkbtn" "css_element"
    Then I should see "findings" in the "[data-region='checker']" "css_element"
    And the card "Leaf A2" should be whole in the map

  Scenario: From far away a card keeps its name, and then its colour
    Given I click on "Expand Domain A, 2 children" "button"
    And I should see "Leaf A1" in the ".local-dimensions-hubv2-canvas" "css_element"
    And I click on "[data-tool='percent']" "css_element"
    And I should see "100%" in the "[data-tool='percent']" "css_element"
    And I should see "DA" in the "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Domain A,')]" "xpath_element"
    # A step of the zoom is a sixth less.
    When I click on "Zoom out" "button"
    And I click on "Zoom out" "button"
    And I click on "Zoom out" "button"
    And I click on "Zoom out" "button"
    Then I should see "48%" in the "[data-tool='percent']" "css_element"
    And I should see "Domain A" in the "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Domain A,')]" "xpath_element"
    And I should not see "DA" in the "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Domain A,')]" "xpath_element"
    And I should see "Leaf A1" in the ".local-dimensions-hubv2-canvas" "css_element"
    And "Collapse Domain A, 2 children" "button" should exist in the "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Domain A,')]" "xpath_element"
    When I click on "Zoom out" "button"
    And I click on "Zoom out" "button"
    And I click on "Zoom out" "button"
    Then I should see "28%" in the "[data-tool='percent']" "css_element"
    And I should see "Domain A" in the ".local-dimensions-hubv2-card-far" "css_element"
    And I should not see "Leaf A1" in the ".local-dimensions-hubv2-canvas" "css_element"
    And "Collapse Domain A, 2 children" "button" should not exist
    # Its name is still said, and what was on the card is at the foot of the map once it is the current one.
    And the "aria-label" attribute of "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Domain A,')]" "xpath_element" should contain "ID number DA"
    When I click on "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Domain A,')]" "xpath_element"
    And I click on "Collapse Domain A, 2 children" "button" in the ".local-dimensions-hubv2-fartools" "css_element"
    Then "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Leaf A1,')]" "xpath_element" should not exist
    And "Expand Domain A, 2 children" "button" should exist in the ".local-dimensions-hubv2-fartools" "css_element"

  Scenario: Of a map of more than two hundred cards only those in sight are in the page, and the keys reach every one
    Given the framework "BF1" has "9" domains of "25" competencies
    And I reload the page
    And I click on "Map" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Domain 9" in the ".local-dimensions-hubv2-canvas" "css_element"
    # With the map alone it is in the menu of how that is arranged.
    When I click on "Map arrangement: Columns" "button"
    And I click on "Expand all" "button" in the "//*[@role='menu'][@aria-label='Map arrangement']" "xpath_element"
    And I set the focus on the ".local-dimensions-hubv2-canvas .react-flow__node[tabindex='0']" "css_element"
    And I press the home key
    Then the focused element is "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Behat framework,')]" "xpath_element"
    And "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Item 9.25,')]" "xpath_element" should not exist
    When I press the end key
    Then the focused element is "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Item 9.25,')]" "xpath_element"
    And the card "Item 9.25" should be whole in the map
    And "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Item 1.1,')]" "xpath_element" should not exist
    When I press the up key
    Then the focused element is "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Item 9.24,')]" "xpath_element"
