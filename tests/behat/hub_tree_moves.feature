@local @local_dimensions @javascript
Feature: Move a competency in the tree of the Competency hub, and undo it
  In order to put a competency framework in order without losing anything
  As a manager of the framework's competencies
  I need to drag a row to its place or to give the place by keyboard, to be asked before a rule is erased, and to take a move back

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
      | shortname | idnumber | competencyframework | ruletype                            | ruleoutcome |
      | Domain A  | DA       | BF1                 | core_competency\competency_rule_all | 1           |
    And the following "core_competency > competencies" exist:
      | shortname | idnumber | competencyframework |
      | Domain B  | DB       | BF1                 |
      | Domain C  | DC       | BF1                 |
    And the following "core_competency > competencies" exist:
      | shortname | idnumber | competencyframework | parent |
      | Leaf A1   | LA1      | BF1                 | DA     |
      | Leaf A2   | LA2      | BF1                 | DA     |
      | Leaf C1   | LC1      | BF1                 | DC     |
      | Leaf C2   | LC2      | BF1                 | DC     |
      | Leaf C3   | LC3      | BF1                 | DC     |
    # Every row has to be in the window: the mouse goes from one to another.
    And I change window size to "1600x1000"

  Scenario: A drop inside another competency moves at once, and Undo puts it back
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    And I click on "Expand all" "button"
    And I should see "Leaf C3" in the ".local-dimensions-hubv2-tree" "css_element"
    When I drag the competency row "Leaf C1" over the "middle" of the competency row "Domain B"
    Then I should see "Child of Domain B, last" in the "[data-region='drag-layer']" "css_element"
    And I let go of the competency row
    And I should see "Moved to Domain B, position 1" in the "[data-region='move-toast']" "css_element"
    And I should see "\"Leaf C1\" moved to \"Domain B\", position 1 of 1." in the ".local-dimensions-hubv2-layout > [aria-live='polite']" "css_element"
    And "[data-region='drag-layer']" "css_element" should not exist
    And ".local-dimensions-hubv2-movedialog" "css_element" should not exist
    And "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain B']]/following-sibling::li[1][@aria-level='3'][.//span[.='Leaf C1']]" "xpath_element" should exist
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Leaf C1']]" "xpath_element"
    # The message is one Tab after the tree.
    When I press the tab key
    Then the focused element is "Undo" "button" in the "[data-region='move-toast']" "css_element"
    And I press the enter key
    And I should see "\"Leaf C1\" is back in \"Domain C\", position 1 of 3." in the ".local-dimensions-hubv2-layout > [aria-live='polite']" "css_element"
    And "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain C']]/following-sibling::li[1][@aria-level='3'][.//span[.='Leaf C1']]" "xpath_element" should exist
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Leaf C1']]" "xpath_element"
    And "Undo" "button" should not exist in the "[data-region='move-toast']" "css_element"

  Scenario: A drop between two rows gives the place the line shows, and Escape gives a drag up
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    And I click on "Expand all" "button"
    And I should see "Leaf C3" in the ".local-dimensions-hubv2-tree" "css_element"
    When I drag the competency row "Leaf C1" over the "bottom" of the competency row "Leaf C2"
    Then I should see "In Domain C, position 2 of 3" in the "[data-region='drag-layer']" "css_element"
    And ".local-dimensions-hubv2-dropline" "css_element" should exist
    And I press the escape key
    And I should see "Move cancelled." in the ".local-dimensions-hubv2-layout > [aria-live='polite']" "css_element"
    And "[data-region='drag-layer']" "css_element" should not exist
    And I let go of the competency row
    And "[data-region='move-toast']" "css_element" should not exist
    And "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain C']]/following-sibling::li[1][@aria-level='3'][.//span[.='Leaf C1']]" "xpath_element" should exist
    When I drag the competency row "Leaf C1" over the "bottom" of the competency row "Leaf C2"
    And I let go of the competency row
    Then I should see "Moved to position 2" in the "[data-region='move-toast']" "css_element"
    And "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain C']]/following-sibling::li[1][@aria-level='3'][.//span[.='Leaf C2']]" "xpath_element" should exist
    And "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain C']]/following-sibling::li[2][@aria-level='3'][.//span[.='Leaf C1']]" "xpath_element" should exist
    # A competency does not go inside itself.
    When I drag the competency row "Domain C" over the "middle" of the competency row "Leaf C3"
    Then I should see "It cannot go inside itself" in the "[data-region='drag-layer']" "css_element"
    And I let go of the competency row
    And "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain B']]/following-sibling::li[1][@aria-level='2'][.//span[.='Domain C']]" "xpath_element" should exist

  Scenario: A drop that would erase a rule asks first, and offers no Undo
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    And I click on "Expand all" "button"
    And I should see "Leaf C3" in the ".local-dimensions-hubv2-tree" "css_element"
    When I drag the competency row "Leaf A1" over the "middle" of the competency row "Domain B"
    And I let go of the competency row
    Then I should see "The rule of \"Domain A\", the current parent, will be erased." in the ".local-dimensions-hubv2-movedialog" "css_element"
    And I should see "This move cannot be undone." in the ".local-dimensions-hubv2-movedialog" "css_element"
    And I click on "Cancel" "button" in the ".local-dimensions-hubv2-movedialog" "css_element"
    And ".local-dimensions-hubv2-movedialog" "css_element" should not exist
    And "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain A']]/following-sibling::li[1][@aria-level='3'][.//span[.='Leaf A1']]" "xpath_element" should exist
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Leaf A1']]" "xpath_element"
    When I drag the competency row "Leaf A1" over the "middle" of the competency row "Domain B"
    And I let go of the competency row
    And I press "Move under Domain B"
    Then I should see "Moved to Domain B, position 1" in the "[data-region='move-toast']" "css_element"
    And "Undo" "button" should not exist in the "[data-region='move-toast']" "css_element"
    And "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain B']]/following-sibling::li[1][@aria-level='3'][.//span[.='Leaf A1']]" "xpath_element" should exist
    And "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain A']]//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-ometa-rule ')]" "xpath_element" should not exist

  Scenario: "Move to" gives a position by keyboard alone, and Ctrl+Z takes it back
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    And I click on "Expand all" "button"
    And I should see "Leaf C3" in the ".local-dimensions-hubv2-tree" "css_element"
    And I click on "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Leaf C1']]" "xpath_element"
    And I press Shift+F10
    And I press the m key
    And I press the enter key
    And the "aria-selected" attribute of "//*[contains(@class, 'local-dimensions-hubv2-movedialog')]//li[@role='treeitem'][contains(., 'Domain C')]" "xpath_element" should contain "true"
    And the field "Position" matches value "1: at the start"
    When I set the field "Position" to "3: after Leaf C3"
    And I click on "Move" "button" in the ".local-dimensions-hubv2-movedialog" "css_element"
    Then ".local-dimensions-hubv2-movedialog" "css_element" should not exist
    And I should see "\"Leaf C1\" is now in position 3 of 3. Press Ctrl+Z to undo." in the ".local-dimensions-hubv2-layout > [aria-live='polite']" "css_element"
    And "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain C']]/following-sibling::li[3][@aria-level='3'][.//span[.='Leaf C1']]" "xpath_element" should exist
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Leaf C1']]" "xpath_element"
    When I press the ctrl z key
    Then I should see "\"Leaf C1\" is back in \"Domain C\", position 1 of 3." in the ".local-dimensions-hubv2-layout > [aria-live='polite']" "css_element"
    And "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain C']]/following-sibling::li[1][@aria-level='3'][.//span[.='Leaf C1']]" "xpath_element" should exist

  Scenario: A drop on the structure's row goes to the top level
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    And I click on "Expand all" "button"
    And I should see "Leaf C3" in the ".local-dimensions-hubv2-tree" "css_element"
    When I drag the competency row "Leaf C2" over the "middle" of the competency row "Behat framework"
    Then I should see "At the top level, last" in the "[data-region='drag-layer']" "css_element"
    And I let go of the competency row
    And I should see "Moved to the top level, position 4" in the "[data-region='move-toast']" "css_element"
    And I should see "\"Leaf C2\" moved to the top level, position 4 of 4." in the ".local-dimensions-hubv2-layout > [aria-live='polite']" "css_element"
    And "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Leaf C2']][@aria-level='2'][@aria-posinset='4']" "xpath_element" should exist

  Scenario: A row does not drag while something is picked, and says why
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    And I click on "Expand all" "button"
    And I should see "Leaf C3" in the ".local-dimensions-hubv2-tree" "css_element"
    # A box shows on its row's hover until something is picked.
    And I hover "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Leaf C3']]" "xpath_element"
    And I click on "Select Leaf C3" "checkbox"
    # Over a row beside it: near the window's end the tree scrolls under the pointer, as it should.
    When I drag the competency row "Leaf C1" over the "middle" of the competency row "Leaf C2"
    Then I should see "Clear the selection to drag, or use Move under…" in the "[data-region='drag-layer']" "css_element"
    And I let go of the competency row
    And "[data-region='drag-layer']" "css_element" should not exist
    And "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain C']]/following-sibling::li[1][@aria-level='3'][.//span[.='Leaf C1']]" "xpath_element" should exist
    # Control: with the selection cleared the same drag moves it.
    When I click on "Clear selection" "button" in the "[data-region='bulk-dock']" "css_element"
    And I drag the competency row "Leaf C1" over the "middle" of the competency row "Leaf C2"
    And I let go of the competency row
    Then I should see "Moved to Leaf C2, position 1" in the "[data-region='move-toast']" "css_element"

  Scenario: The rule's mark can be turned off, and stays off
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    And I click on "Expand all" "button"
    And I should see "Leaf C3" in the ".local-dimensions-hubv2-tree" "css_element"
    And ".local-dimensions-hubv2-ometa-rule" "css_element" should exist
    When I click on "Display options" "button"
    And I click on "Show competency rule" "button"
    Then ".local-dimensions-hubv2-ometa-rule" "css_element" should not exist
    And I reload the page
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    And ".local-dimensions-hubv2-ometa-rule" "css_element" should not exist

  Scenario: A reader cannot drag a row
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "reader"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    And I click on "Expand all" "button"
    And I should see "Leaf C3" in the ".local-dimensions-hubv2-tree" "css_element"
    When I drag the competency row "Leaf C1" over the "middle" of the competency row "Domain B"
    Then "[data-region='drag-layer']" "css_element" should not exist
    And I let go of the competency row
    And "[data-region='move-toast']" "css_element" should not exist
    And "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain C']]/following-sibling::li[1][@aria-level='3'][.//span[.='Leaf C1']]" "xpath_element" should exist
    And "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain B']]/following-sibling::li[1][@aria-level='2'][.//span[.='Domain C']]" "xpath_element" should exist

  Scenario: The narrowest tree draws a count whole or not at all
    Given the following "core_competency > competencies" exist:
      | shortname                                      | idnumber | competencyframework |
      | Domain with a name much longer than its own row | DL       | BF1                 |
    And the following "core_competency > competencies" exist:
      | shortname | idnumber | competencyframework | parent |
      | Leaf L1   | LL1      | BF1                 | DL     |
    And I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Both" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    And I click on "Expand all" "button"
    And I should see "Leaf C3" in the ".local-dimensions-hubv2-tree" "css_element"
    When I set the focus on the ".local-dimensions-hubv2-splitter" "css_element"
    And I press the home key
    Then the "aria-valuenow" attribute of ".local-dimensions-hubv2-splitter" "css_element" should contain "200"
    And "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain with a name much longer than its own row']]//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')]" "xpath_element" should be visible
    And "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain with a name much longer than its own row']]//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-ometa-count ')]" "xpath_element" should not be visible
    # Control: a short name leaves its count the room.
    And "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain C']]//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-ometa-count ')]" "xpath_element" should be visible
