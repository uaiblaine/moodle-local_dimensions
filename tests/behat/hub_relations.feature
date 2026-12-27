@local @local_dimensions @javascript
Feature: See the relations between competencies on the Competency hub's map, and undo one from its line
  In order to keep the relations of a competency framework right
  As a manager of the framework's competencies
  I need every relation to have a line, to a closed branch too, that names the two and undoes it, by mouse and by keyboard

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
    And the following "core_competency > competencies" exist:
      | shortname | idnumber | competencyframework |
      | Alpha     | AL       | BF1                 |
      | Bravo     | BR       | BF1                 |
      | Charlie   | CH       | BF1                 |
    And the following "core_competency > competencies" exist:
      | shortname | idnumber | competencyframework | parent |
      | Delta     | DE       | BF1                 | CH     |
      | Echo      | EC       | BF1                 | CH     |
    And the following "core_competency > related_competencies" exist:
      | competency | relatedcompetency |
      | AL         | BR                |
      | AL         | DE                |
    And I change window size to "1600x1000"

  Scenario: A relation is undone from its line, and brought back
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Map" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I click on "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Alpha,')]" "xpath_element"
    And I should see "Bravo" in the "[data-region='related']" "css_element"
    When I press the relation line between "Alpha" and "Bravo" on the map
    Then the "aria-label" attribute of "[data-region='line-tools']" "css_element" should contain "Relation between \"Alpha\" and \"Bravo\""
    And the focused element is "Undo relation" "button" in the "[data-region='line-tools']" "css_element"
    # A press on a line lets go of nobody.
    And I should see "Alpha" in the "aside.local-dimensions-hubv2-panel h3" "css_element"
    When I press the enter key
    Then I should see "\"Alpha\" and \"Bravo\" are no longer related." in the "[data-region='move-toast']" "css_element"
    And "[data-region='line-tools']" "css_element" should not exist
    And I should not see "Bravo" in the "[data-region='related']" "css_element"
    And I should see "Delta" in the "[data-region='related']" "css_element"
    When I click on "Undo" "button" in the "[data-region='move-toast']" "css_element"
    Then I should see "\"Alpha\" and \"Bravo\" are now related." in the "[data-region='move-toast']" "css_element"
    And I should see "Bravo" in the "[data-region='related']" "css_element"
    And "Undo" "button" should not exist in the "[data-region='move-toast']" "css_element"
    # It is what is stored, and not only what is shown.
    When I reload the page
    And I click on "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Alpha,')]" "xpath_element"
    Then I should see "Bravo" in the "[data-region='related']" "css_element"
    And I should see "Delta" in the "[data-region='related']" "css_element"

  Scenario: A line leads to a branch that is closed
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Map" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I click on "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Alpha,')]" "xpath_element"
    And I should see "Delta" in the "[data-region='related']" "css_element"
    And I should not see "Delta" in the ".local-dimensions-hubv2-canvas .react-flow__nodes" "css_element"
    When I press the relation line between "Alpha" and "Charlie" on the map
    Then the "aria-label" attribute of "[data-region='line-tools']" "css_element" should contain "Relation between \"Alpha\" and \"Delta\""
    When I click on "Open the branches" "button" in the "[data-region='line-tools']" "css_element"
    Then I should see "Delta" in the ".local-dimensions-hubv2-canvas .react-flow__nodes" "css_element"
    And "[data-region='line-tools']" "css_element" should not exist
    And the focused element is "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Alpha,')]" "xpath_element"
    # Its line now joins the two themselves.
    When I press the relation line between "Alpha" and "Delta" on the map
    Then "Open the branches" "button" should not exist in the "[data-region='line-tools']" "css_element"
    And I click on "Go to Delta" "button" in the "[data-region='line-tools']" "css_element"
    And I should see "Delta" in the "aside.local-dimensions-hubv2-panel h3" "css_element"

  Scenario: A line that stands for several relations lists them, and undoes one of them
    Given the following "core_competency > related_competencies" exist:
      | competency | relatedcompetency |
      | AL         | EC                |
    And I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Map" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I click on "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Alpha,')]" "xpath_element"
    And I should see "Echo" in the "[data-region='related']" "css_element"
    When I press the relation line between "Alpha" and "Charlie" on the map
    Then the focused element is "2 relations not on the map" "button" in the "[data-region='line-tools']" "css_element"
    And "Undo relation" "button" should not exist in the "[data-region='line-tools']" "css_element"
    When I press the enter key
    Then I should see "Delta" in the "[data-region='line-list']" "css_element"
    When I click on "Undo the relation between \"Alpha\" and \"Echo\"" "button" in the "[data-region='line-list']" "css_element"
    Then I should see "\"Alpha\" and \"Echo\" are no longer related." in the "[data-region='move-toast']" "css_element"
    # The one that is left has the toolbar for itself, and the focus.
    And "[data-region='line-list']" "css_element" should not exist
    And the "aria-label" attribute of "[data-region='line-tools']" "css_element" should contain "Relation between \"Alpha\" and \"Delta\""
    And the focused element is "Undo relation" "button" in the "[data-region='line-tools']" "css_element"

  Scenario: The relations of an item are walked and undone by keyboard, from the tree
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "//li[@role='treeitem']//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Alpha']" "xpath_element"
    And I should see "Bravo" in the "[data-region='related']" "css_element"
    When I press the ctrl k key
    And I type "Relations on the map"
    And I press the enter key
    Then the focused element is "Undo relation" "button" in the "[data-region='line-tools']" "css_element"
    And the "aria-label" attribute of "[data-region='line-tools']" "css_element" should contain "Relation between \"Alpha\" and \"Bravo\""
    When I press the end key
    Then the focused element is "Next relation" "button" in the "[data-region='line-tools']" "css_element"
    When I press the enter key
    Then the "aria-label" attribute of "[data-region='line-tools']" "css_element" should contain "Relation between \"Alpha\" and \"Delta\""
    And I should see "Relation between \"Alpha\" and \"Delta\"" in the ".local-dimensions-hubv2-layout > [aria-live='polite']" "css_element"
    # Escape gives the focus back to the item it was asked from, and lets go of nobody.
    When I press the escape key
    Then "[data-region='line-tools']" "css_element" should not exist
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Alpha']]" "xpath_element"
    And I should see "Alpha" in the "aside.local-dimensions-hubv2-panel h3" "css_element"
    # Its menu has it as well.
    When I press Shift+F10
    And I click on "//*[@role='menu'][@aria-label='Actions of Alpha']//button[@role='menuitem'][starts-with(normalize-space(.), 'Relations on the map')]" "xpath_element"
    Then the focused element is "Undo relation" "button" in the "[data-region='line-tools']" "css_element"
    When I press the enter key
    Then I should see "\"Alpha\" and \"Bravo\" are no longer related." in the "[data-region='move-toast']" "css_element"
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Alpha']]" "xpath_element"
    When I press the ctrl z key
    Then I should see "\"Alpha\" and \"Bravo\" are now related." in the "[data-region='move-toast']" "css_element"
    And I should see "Bravo" in the "[data-region='related']" "css_element"

  Scenario: On a narrow page the map is drawn for the relations asked for in the outline, and gives its place back
    Given I change viewport size to "375x700"
    And I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "//li[@role='treeitem']//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Alpha']" "xpath_element"
    And I should see "Alpha" in the "[data-region='peek']" "css_element"
    And ".local-dimensions-hubv2-canvas" "css_element" should not exist
    When I press Shift+F10
    And I click on "//*[@role='menu'][@aria-label='Actions of Alpha']//button[@role='menuitem'][starts-with(normalize-space(.), 'Relations on the map')]" "xpath_element"
    Then the focused element is "Undo relation" "button" in the "[data-region='line-tools']" "css_element"
    And ".local-dimensions-hubv2-tree" "css_element" should not exist
    # Escape goes back to where it was asked.
    When I press the escape key
    Then the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Alpha']]" "xpath_element"
    And ".local-dimensions-hubv2-canvas" "css_element" should not exist
    # So does undoing, whose message is told there, and is undone there with no map.
    When I press Shift+F10
    And I click on "//*[@role='menu'][@aria-label='Actions of Alpha']//button[@role='menuitem'][starts-with(normalize-space(.), 'Relations on the map')]" "xpath_element"
    And the focused element is "Undo relation" "button" in the "[data-region='line-tools']" "css_element"
    And I press the enter key
    Then I should see "\"Alpha\" and \"Bravo\" are no longer related." in the "[data-region='move-toast']" "css_element"
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Alpha']]" "xpath_element"
    When I click on "Undo" "button" in the "[data-region='move-toast']" "css_element"
    Then I should see "\"Alpha\" and \"Bravo\" are now related." in the "[data-region='move-toast']" "css_element"
    And ".local-dimensions-hubv2-canvas" "css_element" should not exist
    # The commands have it as well, by the bar alone, whose button has the focus back as they close.
    When I click on "View options" "button"
    And I click on "Commands" "button" in the "//*[@role='menu'][@aria-label='View options']" "xpath_element"
    And I type "Relations on the map"
    And I press the enter key
    Then the focused element is "Undo relation" "button" in the "[data-region='line-tools']" "css_element"
    When I press the escape key
    Then the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Alpha']]" "xpath_element"
    And ".local-dimensions-hubv2-canvas" "css_element" should not exist

  Scenario: A reader sees whom a line joins and cannot undo it
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "reader"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Map" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I click on "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Alpha,')]" "xpath_element"
    And I should see "Bravo" in the "[data-region='related']" "css_element"
    When I press the relation line between "Alpha" and "Bravo" on the map
    Then the "aria-label" attribute of "[data-region='line-tools']" "css_element" should contain "Relation between \"Alpha\" and \"Bravo\""
    And the focused element is "Go to Alpha" "button" in the "[data-region='line-tools']" "css_element"
    And "Undo relation" "button" should not exist in the "[data-region='line-tools']" "css_element"
    # The commands lead there too, and offer no more.
    When I press the escape key
    And I press the ctrl k key
    And I type "Relations on the map"
    And I press the enter key
    Then "Go to Bravo" "button" should exist in the "[data-region='line-tools']" "css_element"
    And "Undo relation" "button" should not exist in the "[data-region='line-tools']" "css_element"
