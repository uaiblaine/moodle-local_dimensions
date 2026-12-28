@local @local_dimensions @javascript
Feature: Give competencies another parent on the Competency hub by pressing one and then its parent
  In order to put the competencies of a framework where they belong, one after another
  As a manager of the framework's competencies
  I need to choose a competency and then its parent, by mouse and by keyboard, and to be told why one cannot be the parent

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
      | shortname | idnumber | competencyframework | ruletype                            | ruleoutcome |
      | Domain A  | DA       | BF1                 | core_competency\competency_rule_all | 1           |
    And the following "core_competency > competencies" exist:
      | shortname | idnumber | competencyframework | parent |
      | Delta     | DE       | BF1                 | CH     |
      | Echo      | EC       | BF1                 | CH     |
      | Leaf A1   | LA1      | BF1                 | DA     |
      | Leaf A2   | LA2      | BF1                 | DA     |
    And I change window size to "1600x1000"

  Scenario: A competency gets another parent with the keyboard
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Map" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I click on "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Bravo,')]" "xpath_element"
    And I should see "Bravo" in the "aside.local-dimensions-hubv2-panel h3" "css_element"
    And I click on "Relate competencies" "button" in the ".local-dimensions-hubv2-maptools" "css_element"
    And the focused element is "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Bravo,')]" "xpath_element"
    # Back over what stands before the cards: the way out, the search, and what linking two does, which is one stop.
    When I press the shift tab key
    And I press the shift tab key
    And I press the shift tab key
    Then the focused element is "Relate" "button" in the "[data-region='link-kinds']" "css_element"
    When I press the right key
    Then the focused element is "Change parent" "button" in the "[data-region='link-kinds']" "css_element"
    And I should see "Changing parents is on." in the ".local-dimensions-hubv2-layout > [aria-live='polite']" "css_element"
    And "Search…" "button" should not exist in the "[data-region='link-capsule']" "css_element"
    When I press the tab key
    And I press the tab key
    Then the focused element is "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Bravo,')]" "xpath_element"
    When I press the enter key
    Then I should see "Now press Enter on the new parent of \"Bravo\"." in the "[data-region='link-says']" "css_element"
    # What Enter does is in the name of the card that has the focus.
    When I press the down key
    Then the "aria-label" attribute of "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Charlie,')]" "xpath_element" should contain "Enter makes it the parent of \"Bravo\""
    When I press the enter key
    Then I should see "\"Bravo\" moved to \"Charlie\", position 3 of 3." in the "[data-region='move-toast']" "css_element"
    And I should see "\"Bravo\" moved to \"Charlie\", position 3 of 3." in the ".local-dimensions-hubv2-layout > [aria-live='polite']" "css_element"
    And the focused element is "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Bravo,')]" "xpath_element"
    And I should see "Charlie" in the "aside.local-dimensions-hubv2-panel" "css_element"
    # It goes on, with nobody chosen, and the last thing done is undone by its key meanwhile.
    And I should see "The arrows and Enter choose the competency, then its new parent." in the "[data-region='link-says']" "css_element"
    When I press the ctrl z key
    Then I should see "\"Bravo\" is back at the top level, position 2 of 4." in the ".local-dimensions-hubv2-layout > [aria-live='polite']" "css_element"
    And "[data-region='link-capsule']" "css_element" should exist
    When I press the escape key
    Then "[data-region='link-capsule']" "css_element" should not exist
    And the "aria-pressed" attribute of "[data-tool='relate']" "css_element" should contain "false"

  Scenario: Two in a row get a parent by presses, and one that cannot be the parent says why
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Both" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I click on "Expand all" "button"
    And I should see "Echo" in the ".local-dimensions-hubv2-tree" "css_element"
    And I click on "Relate competencies" "button" in the ".local-dimensions-hubv2-maptools" "css_element"
    When I click on "Change parent" "button" in the "[data-region='link-capsule']" "css_element"
    Then I should see "Drag a competency to its new parent, or press it and then the parent" in the "[data-region='link-says']" "css_element"
    When I click on "//li[@role='treeitem']//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Behat framework']" "xpath_element"
    Then I should see "The structure has no parent" in the "[data-region='link-says']" "css_element"
    When I click on "//li[@role='treeitem']//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Charlie']" "xpath_element"
    Then I should see "Now press the new parent of \"Charlie\"" in the "[data-region='link-says']" "css_element"
    And I should see "Child" in the "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Charlie']]" "xpath_element"
    # Its own child cannot be its parent, nor what it is under already; and it stays chosen.
    When I click on "//li[@role='treeitem']//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Delta']" "xpath_element"
    Then I should see "It cannot go inside itself" in the "[data-region='link-says']" "css_element"
    When I click on "//li[@role='treeitem']//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Behat framework']" "xpath_element"
    Then I should see "It is at the top level already" in the "[data-region='link-says']" "css_element"
    And "Make it a top-level competency" "button" should not exist in the "[data-region='link-capsule']" "css_element"
    When I click on "//li[@role='treeitem']//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Charlie']" "xpath_element"
    And I click on "//li[@role='treeitem']//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Echo']" "xpath_element"
    And I click on "//li[@role='treeitem']//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Charlie']" "xpath_element"
    Then I should see "It is a child of Charlie already" in the "[data-region='link-says']" "css_element"
    And "[data-region='move-toast']" "css_element" should not exist
    # The press after a refusal is the correction.
    When I click on "//li[@role='treeitem']//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Bravo']" "xpath_element"
    Then I should see "\"Echo\" moved to \"Bravo\", position 1 of 1." in the "[data-region='move-toast']" "css_element"
    And I should see "Drag a competency to its new parent, or press it and then the parent" in the "[data-region='link-says']" "css_element"
    When I click on "//li[@role='treeitem']//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Delta']" "xpath_element"
    And I click on "//li[@role='treeitem']//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Bravo']" "xpath_element"
    Then I should see "\"Delta\" moved to \"Bravo\", position 2 of 2." in the "[data-region='move-toast']" "css_element"
    And "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Bravo']]/following-sibling::li[1][@aria-level='3'][.//span[.='Echo']]" "xpath_element" should exist
    And "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Bravo']]/following-sibling::li[2][@aria-level='3'][.//span[.='Delta']]" "xpath_element" should exist
    # The top level is a button too, for a structure whose card is far away.
    When I click on "//li[@role='treeitem']//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Delta']" "xpath_element"
    And I click on "Make it a top-level competency" "button" in the "[data-region='link-capsule']" "css_element"
    Then I should see "\"Delta\" moved to the top level, position 5 of 5." in the "[data-region='move-toast']" "css_element"
    When I click on "Done" "button" in the "[data-region='link-capsule']" "css_element"
    Then "[data-region='link-capsule']" "css_element" should not exist
    # It is what is stored.
    When I reload the page
    Then I should see "Bravo" in the ".local-dimensions-hubv2-tree" "css_element"
    And "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Delta']][@aria-level='2'][@aria-posinset='5']" "xpath_element" should exist

  Scenario: A line is drawn from a competency to its new parent, and one that ends on nobody opens "Move to"
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Map" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I click on "Relate competencies" "button" in the ".local-dimensions-hubv2-maptools" "css_element"
    And I click on "Change parent" "button" in the "[data-region='link-capsule']" "css_element"
    When I drag a line from the card "Bravo" to the card "Charlie"
    Then I should see "Child of Charlie, last" in the "[data-region='link-line']" "css_element"
    # Given up with Escape, it moves nobody as the button goes up.
    When I press the escape key
    And I let go of the line
    Then "[data-region='link-line']" "css_element" should not exist
    And "[data-region='move-toast']" "css_element" should not exist
    When I drag a line from the card "Bravo" to the card "Charlie"
    And I let go of the line
    Then I should see "\"Bravo\" moved to \"Charlie\", position 3 of 3." in the "[data-region='move-toast']" "css_element"
    # On nobody it makes nothing: "Move to" has the search, and every place. From there back to the map, with the same one chosen.
    When I drag a line from the card "Alpha" to the empty map
    Then I should see "Release to open “Move to…”" in the "[data-region='link-line']" "css_element"
    When I let go of the line
    Then I should see "Move Alpha" in the ".local-dimensions-hubv2-movedialog" "css_element"
    When I click on "Pick on the map" "button" in the ".local-dimensions-hubv2-movedialog" "css_element"
    Then ".local-dimensions-hubv2-movedialog" "css_element" should not exist
    And the focused element is "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Alpha,')]" "xpath_element"
    And I should see "the new parent of \"Alpha\"" in the "[data-region='link-says']" "css_element"
    When I click on "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Charlie,')]" "xpath_element"
    Then I should see "\"Alpha\" moved to \"Charlie\", position 4 of 4." in the "[data-region='move-toast']" "css_element"

  Scenario: A parent with a rule asks first, and what erased a rule is not undone
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Map" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I click on "Relate competencies" "button" in the ".local-dimensions-hubv2-maptools" "css_element"
    And I click on "Change parent" "button" in the "[data-region='link-capsule']" "css_element"
    When I click on "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Bravo,')]" "xpath_element"
    And I click on "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Domain A,')]" "xpath_element"
    Then I should see "The rule of \"Domain A\", the new parent, will be erased." in the ".local-dimensions-hubv2-movedialog" "css_element"
    And I should see "This move cannot be undone." in the ".local-dimensions-hubv2-movedialog" "css_element"
    When I click on "Cancel" "button" in the ".local-dimensions-hubv2-movedialog" "css_element"
    Then ".local-dimensions-hubv2-movedialog" "css_element" should not exist
    And I should see "\"Bravo\" was not moved." in the "[data-region='move-toast']" "css_element"
    And the focused element is "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Bravo,')]" "xpath_element"
    When I click on "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Bravo,')]" "xpath_element"
    And I click on "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Domain A,')]" "xpath_element"
    And I click on "Move under Domain A" "button" in the ".local-dimensions-hubv2-movedialog" "css_element"
    Then I should see "\"Bravo\" moved to \"Domain A\", position 3 of 3." in the "[data-region='move-toast']" "css_element"
    And "Undo" "button" should not exist in the "[data-region='move-toast']" "css_element"
    # The mode goes on for the next one.
    And "[data-region='link-capsule']" "css_element" should exist

  Scenario: Picked from the commands, it ends with the move
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Map" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I click on "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Bravo,')]" "xpath_element"
    And I should see "Bravo" in the "aside.local-dimensions-hubv2-panel h3" "css_element"
    And I press the ctrl k key
    And I type "Pick the new parent"
    When I press the enter key
    Then I should see "Now press Enter on the new parent of \"Bravo\". Esc gives it up." in the "[data-region='link-says']" "css_element"
    And the focused element is "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Bravo,')]" "xpath_element"
    # One Escape gives it up, and nothing moved.
    When I press the escape key
    Then "[data-region='link-capsule']" "css_element" should not exist
    And "[data-region='move-toast']" "css_element" should not exist
    When I press the ctrl k key
    And I type "Pick the new parent"
    And I press the enter key
    And I click on "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Charlie,')]" "xpath_element"
    Then I should see "Moved to Charlie, position 3" in the "[data-region='move-toast']" "css_element"
    And "[data-region='link-capsule']" "css_element" should not exist

  Scenario: The tree alone changes parents, begun and ended from the commands
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Charlie" in the ".local-dimensions-hubv2-tree" "css_element"
    When I press the ctrl k key
    And I type "Change par"
    And I press the enter key
    Then I should see "The arrows and Enter choose the competency, then its new parent." in the "[data-region='link-says']" "css_element"
    When I click on "//li[@role='treeitem']//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Bravo']" "xpath_element"
    And I click on "Move to…" "button" in the "[data-region='link-capsule']" "css_element"
    Then I should see "Move Bravo" in the ".local-dimensions-hubv2-movedialog" "css_element"
    # Closed with nothing done, it leaves the same one chosen, and the focus on its button.
    When I press the escape key
    Then ".local-dimensions-hubv2-movedialog" "css_element" should not exist
    And the focused element is "Move to…" "button" in the "[data-region='link-capsule']" "css_element"
    And I should see "the new parent of \"Bravo\"" in the "[data-region='link-says']" "css_element"
    When I click on "//li[@role='treeitem']//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Charlie']" "xpath_element"
    Then I should see "\"Bravo\" moved to \"Charlie\", position 3 of 3." in the "[data-region='move-toast']" "css_element"
    And "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Charlie']]/following-sibling::li[3][@aria-level='3'][.//span[.='Bravo']]" "xpath_element" should exist
    When I press the ctrl k key
    And I type "Stop changing"
    And I press the enter key
    Then "[data-region='link-capsule']" "css_element" should not exist

  Scenario: A reader changes nobody's parent
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "reader"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Map" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Alpha" in the ".local-dimensions-hubv2-canvas" "css_element"
    And "Relate competencies" "button" should not exist in the ".local-dimensions-hubv2-maptools" "css_element"
    And I click on "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Alpha,')]" "xpath_element"
    When I press the ctrl k key
    And I type "Change par"
    Then I should see "No command or competency matches." in the ".local-dimensions-hubv2-palette" "css_element"
