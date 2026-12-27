@local @local_dimensions @javascript
Feature: Run the Competency hub's commands from the keyboard
  In order to restructure a competency framework without a pointer
  As a manager of the framework's competencies
  I need every action of the workspace in a node's menu, behind keys in the outline, and nothing of it for a reader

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
    And the following "core_competency > competencies" exist:
      | shortname | idnumber | competencyframework | parent |
      | Leaf A1   | LA1      | BF1                 | DA     |
      | Leaf A2   | LA2      | BF1                 | DA     |

  Scenario: The node menu, opened from the keyboard, moves a competency under another parent through "Move to"
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    And I set the focus on the "Display options" "button"
    And I press the tab key
    And the focused element is "//li[@role='treeitem'][@aria-level='1']" "xpath_element"
    And I press the right key
    And I press the right key
    And I press the right key
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Leaf A1']]" "xpath_element"
    And I press the enter key
    # A menu opened with the pointer gives the focus back to the row on Escape.
    And I click on "Actions of Leaf A1" "button"
    And I press the escape key
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Leaf A1']]" "xpath_element"
    # The same from a row that is only hovered: its button goes with the pointer, the row takes the focus.
    And I hover over the "//li[@role='treeitem'][.//span[.='Leaf A2']]" "xpath_element" in the ".local-dimensions-hubv2-tree" "css_element"
    And I click on "Actions of Leaf A2" "button"
    And "//*[@role='menu'][@aria-label='Actions of Leaf A2']//button[@role='menuitem'][starts-with(normalize-space(.), 'Delete')]" "xpath_element" should exist
    And "(//*[@role='menu'][@aria-label='Actions of Leaf A2']//button[@role='menuitem'])[12]" "xpath_element" should exist
    And "(//*[@role='menu'][@aria-label='Actions of Leaf A2']//button[@role='menuitem'])[13]" "xpath_element" should not exist
    And I press the escape key
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Leaf A2']]" "xpath_element"
    # The panel describes and does not act: its buttons open lists and move the view.
    And "Hide the panel" "button" should exist in the "aside.local-dimensions-hubv2-panel" "css_element"
    And "Edit" "button" should not exist in the "aside.local-dimensions-hubv2-panel" "css_element"
    And "Add child" "button" should not exist in the "aside.local-dimensions-hubv2-panel" "css_element"
    And "Delete" "button" should not exist in the "aside.local-dimensions-hubv2-panel" "css_element"
    # The selected row carries the menu's button; Enter on it opens the menu on its first action.
    When I set the focus on the "Actions of Leaf A1" "button"
    And I press the enter key
    Then the focused element is "//*[@role='menu']//button[@role='menuitem'][starts-with(normalize-space(.), 'Edit')]" "xpath_element"
    # Type-ahead in the menu, then Enter runs the action.
    And I press the m key
    And the focused element is "//*[@role='menu']//button[@role='menuitem'][starts-with(normalize-space(.), 'Move to')]" "xpath_element"
    And I press the enter key
    # The workspace's own dialogue, by its class: the page may carry Moodle's own role="dialog" elements.
    And I should see "Move Leaf A1" in the ".local-dimensions-hubv2-movedialog[role='dialog']" "css_element"
    And I should see "Top level of Behat framework" in the ".local-dimensions-hubv2-movedialog [role='tree']" "css_element"
    And I should see "Current parent" in the "//*[contains(@class, 'local-dimensions-hubv2-movedialog')]//li[@role='treeitem'][contains(., 'Domain A')]" "xpath_element"
    # It opens on the parent and the place the competency has.
    And the "aria-selected" attribute of "//*[contains(@class, 'local-dimensions-hubv2-movedialog')]//li[@role='treeitem'][contains(., 'Domain A')]" "xpath_element" should contain "true"
    And the field "Position" matches value "1: at the start"
    # The tree of possible parents is one Tab stop after the search field, entered at that parent: Down reaches Domain B.
    And I press the tab key
    And I press the down key
    And I press the enter key
    And the "aria-selected" attribute of "//*[contains(@class, 'local-dimensions-hubv2-movedialog')]//li[@role='treeitem'][contains(., 'Domain B')]" "xpath_element" should contain "true"
    # Domain A has a rule, which core erases when it loses a child: the dialogue says so before its buttons.
    And I should see "The rule of \"Domain A\", the current parent, will be erased." in the ".local-dimensions-hubv2-movedialog" "css_element"
    And I press "Move under Domain B"
    And ".local-dimensions-hubv2-movedialog" "css_element" should not exist
    And I should see "Domain B" in the "aside.local-dimensions-hubv2-panel" "css_element"
    And "//li[@role='treeitem'][.//span[.='Domain B']]/following-sibling::li[1][@aria-level='3'][.//span[.='Leaf A1']]" "xpath_element" should exist

  Scenario: An item's menu sets its appearance, and leads to the whole form at the colours
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I click on "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain B']]" "xpath_element"
    And I press Shift+F10
    When I click on "//*[@role='menu']//button[@role='menuitem'][starts-with(normalize-space(.), 'Set appearance')]" "xpath_element"
    And I set the field "Background colour" in the "Appearance of “Domain B”" "dialogue" to "#c98a2b"
    And I set the field "Text colour" in the "Appearance of “Domain B”" "dialogue" to "#ffffff"
    Then I should see "2.93:1" in the ".local-dimensions-contrast" "css_element"
    When I click on "Apply: change the background colour to #9b6b21" "button" in the "Appearance of “Domain B”" "dialogue"
    Then I should see "4.64:1" in the ".local-dimensions-contrast" "css_element"
    When I click on "Save changes" "button" in the "Appearance of “Domain B”" "dialogue"
    Then "Appearance of “Domain B”" "dialogue" should not exist
    And I should see "Appearance of “Domain B” changed." in the "[data-region='move-toast']" "css_element"
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain B']]" "xpath_element"
    When I press Shift+F10
    And I click on "//*[@role='menu']//button[@role='menuitem'][starts-with(normalize-space(.), 'Set appearance')]" "xpath_element"
    And the field "Background colour" in the "Appearance of “Domain B”" "dialogue" matches value "#9b6b21"
    And I click on "Open the full form" "button" in the "Appearance of “Domain B”" "dialogue"
    Then the field "Background colour" in the "Edit competency" "dialogue" matches value "#9b6b21"
    And the focused element is "Background colour" "field" in the "Edit competency" "dialogue"
    And I click on "Cancel" "button" in the "Edit competency" "dialogue"
    And "Edit competency" "dialogue" should not exist

  Scenario: Alt+Enter edits the focused competency, and the focus comes back to its row
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    And I set the focus on the "Display options" "button"
    # One Tab stop: from the tree's header into the tree, and the toolbar's buttons are not stops.
    And I press the tab key
    And I press the right key
    And I press the down key
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain B']]" "xpath_element"
    When I press the alt enter key
    And I set the field "Short name" in the "Edit competency" "dialogue" to "Domain B edited"
    And I click on "Save changes" "button" in the "Edit competency" "dialogue"
    Then I should see "Domain B edited" in the ".local-dimensions-hubv2-tree" "css_element"
    And "Edit competency" "dialogue" should not exist
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain B edited']]" "xpath_element"
    # On the root the key opens the framework's form, and closing it gives the root's row the focus.
    And I press the home key
    And I press the alt enter key
    And "Edit structure" "dialogue" should exist
    And I click on "Cancel" "button" in the "Edit structure" "dialogue"
    And "Edit structure" "dialogue" should not exist
    And the focused element is "//li[@role='treeitem'][@aria-level='1']" "xpath_element"

  Scenario: Alt+Down moves the focused competency below its next sibling and keeps the focus on it
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    And I set the focus on the "Display options" "button"
    And I press the tab key
    And I press the right key
    And I press the right key
    And I press the right key
    And "//li[@role='treeitem'][.//span[.='Leaf A1']]/following-sibling::li[1][.//span[.='Leaf A2']]" "xpath_element" should exist
    When I press the alt down key
    Then "//li[@role='treeitem'][.//span[.='Leaf A2']]/following-sibling::li[1][.//span[.='Leaf A1']]" "xpath_element" should exist
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Leaf A1']]" "xpath_element"
    And I should see "\"Leaf A1\" moved down, now 2 of 2." in the ".local-dimensions-hubv2-layout > [aria-live='polite']" "css_element"
    # At the end nothing moves, and the live region says so.
    And I press the alt down key
    And I should see "\"Leaf A1\" is already the last." in the ".local-dimensions-hubv2-layout > [aria-live='polite']" "css_element"
    And "//li[@role='treeitem'][.//span[.='Leaf A2']]/following-sibling::li[1][.//span[.='Leaf A1']]" "xpath_element" should exist

  Scenario: Ctrl+Enter on a row types a new sibling right below it, with the next ID number offered
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    And I set the focus on the "Display options" "button"
    And I press the tab key
    And I press the right key
    And I press the right key
    And I press the right key
    And I press the down key
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Leaf A2']]" "xpath_element"
    When I press the ctrl enter key
    # Domain A has a rule, which core resets when it gains a child: the editor waits for the answer.
    And I should see "Adding a new competency will remove the rule set on 'Domain A'" in the "Add competency" "dialogue"
    And ".local-dimensions-hubv2-oeditor" "css_element" should not exist
    And I click on "Continue" "button" in the "Add competency" "dialogue"
    Then the focused element is "Name" "field"
    And the field "ID number" matches value "LA3"
    And I type "Leaf A3"
    And I press the enter key
    # Saved: the editor opens again for the next sibling, under the new one.
    And I should see "Leaf A3" in the ".local-dimensions-hubv2-tree" "css_element"
    And the field "ID number" matches value "LA4"
    And I press the escape key
    And ".local-dimensions-hubv2-oeditor" "css_element" should not exist
    And "//li[@role='treeitem'][.//span[.='Leaf A2']]/following-sibling::li[1][.//span[.='Leaf A3']]" "xpath_element" should exist
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Leaf A3']]" "xpath_element"

  Scenario: A reader sees no toolbar, and the command keys change nothing
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "reader"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    And I set the focus on the "Display options" "button"
    And I press the tab key
    And I press the right key
    And I press the enter key
    And I should see "Domain A" in the "aside.local-dimensions-hubv2-panel h3" "css_element"
    Then "Actions of Domain A" "button" should not exist
    And "[role='toolbar']" "css_element" should not exist in the ".local-dimensions-hubv2-layout" "css_element"
    And I hover over the "//li[@role='treeitem'][.//span[.='Domain B']]" "xpath_element" in the ".local-dimensions-hubv2-tree" "css_element"
    And "[role='toolbar']" "css_element" should not exist in the ".local-dimensions-hubv2-layout" "css_element"
    And "Edit" "button" should not exist in the ".local-dimensions-hubv2-layout" "css_element"
    And I press the alt enter key
    And "Edit competency" "dialogue" should not exist
    When I press the alt down key
    Then "//li[@role='treeitem'][.//span[.='Domain A']]/following-sibling::li[1][.//span[.='Domain B']]" "xpath_element" should exist
    And I press the ctrl enter key
    And ".local-dimensions-hubv2-oeditor" "css_element" should not exist
    # Delete runs nothing for a reader: no check, no confirmation (core's or the workspace's), the row stays.
    And I press the delete key
    And ".local-dimensions-hubv2-dialog" "css_element" should not exist
    And ".modal.show" "css_element" should not exist
    And "//li[@role='treeitem'][.//span[.='Domain A']]" "xpath_element" should exist
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain A']]" "xpath_element"
    # The palette opens for a reader too: it lists the view commands a reader may use and no action that writes.
    And I press the ctrl k key
    And I should see "Structure and view" in the ".local-dimensions-hubv2-palette" "css_element"
    And I should see "Show the map" in the ".local-dimensions-hubv2-palette" "css_element"
    And I should not see "On Domain A" in the ".local-dimensions-hubv2-palette" "css_element"
    And I should not see "Move to" in the ".local-dimensions-hubv2-palette" "css_element"
    And I should not see "Delete" in the ".local-dimensions-hubv2-palette" "css_element"

  Scenario: The keys are listed by the button, by a key on an item and by the commands, and the focus comes back
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    When I click on "Keyboard shortcuts" "button" in the "[data-region='hub-bar']" "css_element"
    Then I should see "Rename (outline)" in the "Keyboard shortcuts" "dialogue"
    And I should see "Pick its whole level" in the "Keyboard shortcuts" "dialogue"
    And I press the escape key
    And "Keyboard shortcuts" "dialogue" should not exist
    And the focused element is "Keyboard shortcuts" "button" in the "[data-region='hub-bar']" "css_element"
    # "?" is heard on the buttons of the bar.
    When I type "?"
    Then "Keyboard shortcuts" "dialogue" should exist
    And I press the escape key
    And "Keyboard shortcuts" "dialogue" should not exist
    And the focused element is "Keyboard shortcuts" "button" in the "[data-region='hub-bar']" "css_element"
    # And on every item of the panes, the structure's row among them, which is no competency.
    And I set the focus on the "Display options" "button"
    And I press the tab key
    And the focused element is "//li[@role='treeitem'][@aria-level='1']" "xpath_element"
    When I type "?"
    Then "Keyboard shortcuts" "dialogue" should exist
    And I press the escape key
    And "Keyboard shortcuts" "dialogue" should not exist
    And the focused element is "//li[@role='treeitem'][@aria-level='1']" "xpath_element"
    # The commands have it too.
    When I press the ctrl k key
    And I type "Keyboard"
    And I press the enter key
    Then "Keyboard shortcuts" "dialogue" should exist
    And ".local-dimensions-hubv2-palette" "css_element" should not exist
    And I press the escape key
    And "Keyboard shortcuts" "dialogue" should not exist
    And the focused element is "//li[@role='treeitem'][@aria-level='1']" "xpath_element"
    # In a field it is a character like any other.
    When I set the focus on the "Search the tree" "field"
    And I type "?"
    Then the field "Search the tree" matches value "?"
    And "Keyboard shortcuts" "dialogue" should not exist

  Scenario: A reader's list of the keys has no key that changes anything
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "reader"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    When I click on "Keyboard shortcuts" "button" in the "[data-region='hub-bar']" "css_element"
    Then I should see "Show its details" in the "Keyboard shortcuts" "dialogue"
    And I should see "Zoom the map" in the "Keyboard shortcuts" "dialogue"
    And I should not see "Rename" in the "Keyboard shortcuts" "dialogue"
    And I should not see "Delete" in the "Keyboard shortcuts" "dialogue"
    And I should not see "Pick" in the "Keyboard shortcuts" "dialogue"
    And I press the escape key
    And "Keyboard shortcuts" "dialogue" should not exist
    And the focused element is "Keyboard shortcuts" "button" in the "[data-region='hub-bar']" "css_element"

  Scenario: A search that finds nothing is cleared
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    And I set the focus on the "Search the tree" "field"
    When I type "zzz"
    Then I should see "No competency with “zzz”" in the "[data-region='search-empty']" "css_element"
    And I should see "0 results" in the ".local-dimensions-hubv2-search > [aria-live='polite']" "css_element"
    When I click on "Clear the search" "button" in the "[data-region='search-empty']" "css_element"
    Then the focused element is "Search the tree" "field"
    And the field "Search the tree" matches value ""
    And "[data-region='search-empty']" "css_element" should not exist
    # The commands look for competencies too, and say that there are none only once they know.
    When I press the ctrl k key
    And I type "zzz"
    Then I should see "No command or competency matches." in the ".local-dimensions-hubv2-palette" "css_element"
