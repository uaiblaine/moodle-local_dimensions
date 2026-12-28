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

  Scenario: One is related to two others by pressing them, the current one among them
    Given the following "core_competency > competencies" exist:
      | shortname | idnumber | competencyframework |
      | Foxtrot   | FO       | BF1                 |
    And I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Map" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I click on "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Bravo,')]" "xpath_element"
    And I should see "Alpha" in the "[data-region='related']" "css_element"
    When I click on "Relate competencies" "button" in the ".local-dimensions-hubv2-maptools" "css_element"
    Then the "aria-pressed" attribute of "[data-tool='relate']" "css_element" should contain "true"
    And I should see "Drag from one card to another, or press the two" in the "[data-region='link-says']" "css_element"
    # It is current already, and the press counts all the same.
    When I click on "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Bravo,')]" "xpath_element"
    Then I should see "Now press the one to relate to \"Bravo\"" in the "[data-region='link-says']" "css_element"
    When I click on "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Charlie,')]" "xpath_element"
    Then I should see "\"Bravo\" and \"Charlie\" are now related." in the "[data-region='move-toast']" "css_element"
    And I should see "Charlie" in the "[data-region='related']" "css_element"
    When I click on "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Bravo,')]" "xpath_element"
    And I should see "Now press the one to relate to \"Bravo\"" in the "[data-region='link-says']" "css_element"
    And I click on "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Foxtrot,')]" "xpath_element"
    Then I should see "\"Bravo\" and \"Foxtrot\" are now related." in the "[data-region='move-toast']" "css_element"
    And "Relate another to \"Bravo\"" "button" should exist in the "[data-region='link-capsule']" "css_element"
    # The last thing done is undone by its key with the mode on.
    When I press the ctrl z key
    Then I should see "\"Bravo\" and \"Foxtrot\" are no longer related." in the "[data-region='move-toast']" "css_element"
    When I click on "Done" "button" in the "[data-region='link-capsule']" "css_element"
    Then "[data-region='link-capsule']" "css_element" should not exist
    And the "aria-pressed" attribute of "[data-tool='relate']" "css_element" should contain "false"
    And the focused element is "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Bravo,')]" "xpath_element"
    # It is what is stored: a press selects again.
    When I reload the page
    And I click on "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Bravo,')]" "xpath_element"
    Then I should see "Charlie" in the "[data-region='related']" "css_element"
    And I should not see "Foxtrot" in the "[data-region='related']" "css_element"

  Scenario: Two are related by keyboard, and an old relation undone, each Escape ending one thing
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Map" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I click on "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Alpha,')]" "xpath_element"
    And I should see "Bravo" in the "[data-region='related']" "css_element"
    And I click on "Relate competencies" "button" in the ".local-dimensions-hubv2-maptools" "css_element"
    And the focused element is "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Alpha,')]" "xpath_element"
    When I press the enter key
    Then I should see "Now press Enter on the one to relate to \"Alpha\"." in the "[data-region='link-says']" "css_element"
    # They are related already: the line opens, with what undoes it in focus.
    When I press the down key
    And I press the enter key
    Then the focused element is "Undo relation" "button" in the "[data-region='line-tools']" "css_element"
    When I press the escape key
    Then "[data-region='line-tools']" "css_element" should not exist
    And the focused element is "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Bravo,')]" "xpath_element"
    And I should see "\"Alpha\"" in the "[data-region='link-says']" "css_element"
    When I press the enter key
    And the focused element is "Undo relation" "button" in the "[data-region='line-tools']" "css_element"
    And I press the enter key
    Then I should see "\"Alpha\" and \"Bravo\" are no longer related." in the "[data-region='move-toast']" "css_element"
    And "Relate another to \"Alpha\"" "button" should exist in the "[data-region='link-capsule']" "css_element"
    # And related again, from the second to the first.
    When I press the enter key
    And I press the up key
    And I press the enter key
    Then I should see "\"Bravo\" and \"Alpha\" are now related." in the "[data-region='move-toast']" "css_element"
    # The structure is refused, and says so.
    When I press the home key
    And I press the enter key
    Then I should see "Only competencies can be related" in the "[data-region='link-says']" "css_element"
    # With one chosen the first Escape lets go of it, and the next one ends the mode.
    When I press the down key
    And I press the enter key
    And I press the escape key
    Then "Relate another to \"Bravo\"" "button" should exist in the "[data-region='link-capsule']" "css_element"
    When I press the escape key
    Then "[data-region='link-capsule']" "css_element" should not exist

  Scenario: An item's menu begins with it chosen, and the relation is made and undone with the keyboard alone
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Map" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I click on "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Bravo,')]" "xpath_element"
    And I should see "Alpha" in the "[data-region='related']" "css_element"
    When I press Shift+F10
    And I click on "//*[@role='menu'][@aria-label='Actions of Bravo']//button[@role='menuitem'][normalize-space(.)='Relate to another competency']" "xpath_element"
    Then the focused element is "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Bravo,')]" "xpath_element"
    And I should see "to relate to \"Bravo\"" in the "[data-region='link-says']" "css_element"
    When I press the down key
    And I press the enter key
    Then I should see "\"Bravo\" and \"Charlie\" are now related." in the "[data-region='move-toast']" "css_element"
    And the focused element is "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Charlie,')]" "xpath_element"
    # The same two again: they are related, so their line opens.
    When I press the up key
    And I press the enter key
    And I press the down key
    And I press the enter key
    Then the focused element is "Undo relation" "button" in the "[data-region='line-tools']" "css_element"
    When I press the enter key
    Then I should see "\"Bravo\" and \"Charlie\" are no longer related." in the "[data-region='move-toast']" "css_element"
    And I should not see "Charlie" in the "[data-region='related']" "css_element"
    # Undoing let go of the one chosen, so one Escape is enough.
    When I press the escape key
    Then "[data-region='link-capsule']" "css_element" should not exist

  Scenario: A line is drawn from a card to another, and one that ends on nobody asks for a name
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Map" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I click on "Relate competencies" "button" in the ".local-dimensions-hubv2-maptools" "css_element"
    # Given up with Escape, the last key pressed, it relates nobody as the button goes up.
    When I drag a line from the card "Bravo" to the card "Charlie"
    Then I should see "Release to relate" in the "[data-region='link-line']" "css_element"
    When I press the escape key
    Then I should see "The arrows and Enter choose the two." in the "[data-region='link-says']" "css_element"
    When I let go of the line
    Then "[data-region='link-line']" "css_element" should not exist
    And "[data-region='move-toast']" "css_element" should not exist
    # A press during which a key was pressed is the key's: the bar goes on speaking to it.
    And I should see "The arrows and Enter choose the two." in the "[data-region='link-says']" "css_element"
    When I drag a line from the card "Bravo" to the card "Charlie"
    And I let go of the line
    Then I should see "\"Bravo\" and \"Charlie\" are now related." in the "[data-region='move-toast']" "css_element"
    And "[data-region='link-line']" "css_element" should not exist
    And I should see "Charlie" in the "[data-region='related']" "css_element"
    # On nobody: the search hangs from the end of the line, and finds one in a branch that is closed.
    When I drag a line from the card "Bravo" to the empty map
    Then I should see "Release to search" in the "[data-region='link-line']" "css_element"
    When I let go of the line
    Then the "aria-label" attribute of "[data-region='link-search']" "css_element" should contain "Relate \"Bravo\" to"
    When I set the field "Search the tree" in the "[data-region='link-search']" "css_element" to "Delt"
    And I click on "Delta" "button" in the "[data-region='link-search']" "css_element"
    Then I should see "\"Bravo\" and \"Delta\" are now related." in the "[data-region='move-toast']" "css_element"
    And I should see "Already related" in the "[data-region='link-search']" "css_element"
    When I press the escape key
    Then "[data-region='link-search']" "css_element" should not exist
    And "[data-region='link-line']" "css_element" should not exist
    And "Relate another to \"Bravo\"" "button" should exist in the "[data-region='link-capsule']" "css_element"
    # Its branch was not opened for it.
    And "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Delta,')]" "xpath_element" should not exist

  Scenario: Several are related by their names alone, and a wrong one is undone from the list of those of this visit
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    When I press the ctrl k key
    And I type "Relate comp"
    And I press the enter key
    Then I should see "The arrows and Enter choose the two." in the "[data-region='link-says']" "css_element"
    # With nobody chosen a hit is the first, and the search stays for the second.
    When I click on "Search…" "button" in the "[data-region='link-capsule']" "css_element"
    And I set the field "Search the tree" in the "[data-region='link-search']" "css_element" to "Brav"
    And I click on "Bravo" "button" in the "[data-region='link-search']" "css_element"
    Then the "aria-label" attribute of "[data-region='link-search']" "css_element" should contain "Relate \"Bravo\" to"
    When I set the field "Search the tree" in the "[data-region='link-search']" "css_element" to "Echo"
    And I click on "Echo" "button" in the "[data-region='link-search']" "css_element"
    Then I should see "\"Bravo\" and \"Echo\" are now related." in the "[data-region='move-toast']" "css_element"
    When I set the field "Search the tree" in the "[data-region='link-search']" "css_element" to "Charl"
    And I click on "Charlie" "button" in the "[data-region='link-search']" "css_element"
    Then I should see "\"Bravo\" and \"Charlie\" are now related." in the "[data-region='move-toast']" "css_element"
    When I press the escape key
    And I click on "2 made" "button" in the "[data-region='link-capsule']" "css_element"
    And I click on "Undo the relation between \"Bravo\" and \"Echo\"" "button" in the "[data-region='made-list']" "css_element"
    Then I should see "\"Bravo\" and \"Echo\" are no longer related." in the "[data-region='move-toast']" "css_element"
    And I should not see "Echo" in the "[data-region='made-list']" "css_element"
    And I should see "Charlie" in the "[data-region='made-list']" "css_element"
    When I press the escape key
    Then "[data-region='made-list']" "css_element" should not exist
    And the focused element is "1 made" "button" in the "[data-region='link-capsule']" "css_element"
    When I press the ctrl k key
    And I type "Stop rel"
    And I press the enter key
    Then "[data-region='link-capsule']" "css_element" should not exist

  Scenario: A search that finds nobody to relate is cleared, and the one chosen stays chosen
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    When I click on "Relate competencies" "button" in the ".local-dimensions-hubv2-maptools" "css_element"
    And I click on "//li[@role='treeitem']//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Bravo']" "xpath_element"
    And I click on "Search…" "button" in the "[data-region='link-capsule']" "css_element"
    And I set the field "Search the tree" in the "[data-region='link-search']" "css_element" to "zzz"
    Then I should see "No competency with “zzz”" in the "[data-region='link-search']" "css_element"
    When I click on "Clear the search" "button" in the "[data-region='link-search']" "css_element"
    Then the "aria-label" attribute of "[data-region='link-search']" "css_element" should contain "Relate \"Bravo\" to"
    And "[data-region='search-empty']" "css_element" should not exist
    # The field has the focus again: what is typed goes there.
    When I type "Echo"
    And I click on "Echo" "button" in the "[data-region='link-search']" "css_element"
    Then I should see "\"Bravo\" and \"Echo\" are now related." in the "[data-region='move-toast']" "css_element"

  Scenario: Another structure asked for ends the mode, and the tree alone relates too
    # Its name comes after the other's, which is the one the hub opens on then.
    Given the following "local_dimensions > frameworks" exist:
      | shortname    | idnumber | category |
      | Second place | BF2      | ENG      |
    And I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    When I click on "Relate competencies" "button" in the ".local-dimensions-hubv2-maptools" "css_element"
    And "[data-region='link-capsule']" "css_element" should exist
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I click on "//li[@role='treeitem']//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Bravo']" "xpath_element"
    Then I should see "Now press the one to relate to \"Bravo\"" in the "[data-region='link-says']" "css_element"
    When I click on "//li[@role='treeitem']//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Charlie']" "xpath_element"
    Then I should see "\"Bravo\" and \"Charlie\" are now related." in the "[data-region='move-toast']" "css_element"
    # The line of two that are related stands at the tree's foot, where no map is drawn.
    When I click on "//li[@role='treeitem']//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Bravo']" "xpath_element"
    And I click on "//li[@role='treeitem']//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Charlie']" "xpath_element"
    Then the focused element is "Undo relation" "button" in the "[data-region='line-tools']" "css_element"
    And ".local-dimensions-hubv2-canvas" "css_element" should not exist
    When I press the escape key
    And I click on "Structure: Behat framework" "button"
    And I click on "Second place" "button" in the "[data-region='structure-picker']" "css_element"
    Then "[data-region='link-capsule']" "css_element" should not exist
    And I should see "Second place" in the "[data-region='hub-bar']" "css_element"

  Scenario: Two are related by two presses on a narrow page
    Given I change viewport size to "375x700"
    And I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Map" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    When I click on "Relate competencies" "button" in the ".local-dimensions-hubv2-maptools" "css_element"
    Then "[data-region='peek']" "css_element" should not exist
    And I should see "Drag from one card to another, or press the two" in the "[data-region='link-says']" "css_element"
    # The current card, which is brought clear of what says so as that comes.
    When I click on "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Alpha,')]" "xpath_element"
    # Another view leaves it on, with the one chosen.
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Now press the one to relate to \"Alpha\"" in the "[data-region='link-says']" "css_element"
    And I click on "//li[@role='treeitem']//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Charlie']" "xpath_element"
    Then I should see "\"Alpha\" and \"Charlie\" are now related." in the "[data-region='move-toast']" "css_element"
    When I click on "Done" "button" in the "[data-region='link-capsule']" "css_element"
    Then "[data-region='link-capsule']" "css_element" should not exist
    And I should see "Alpha" in the "[data-region='peek']" "css_element"

  Scenario: A reader has nothing to relate with
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "reader"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Map" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I click on "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Alpha,')]" "xpath_element"
    And I should see "Bravo" in the "[data-region='related']" "css_element"
    Then "[data-tool='fit']" "css_element" should exist
    And "Relate competencies" "button" should not exist in the ".local-dimensions-hubv2-maptools" "css_element"
