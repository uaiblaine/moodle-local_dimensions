@local @local_dimensions @javascript
Feature: Act on several competencies at once from the Competency hub's bulk dock
  In order to restyle and tidy a competency framework without opening each competency
  As a manager of the framework's competencies
  I need to pick competencies in the outline and act on them from a dock, and a reader needs none of it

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
      | fullname      | shortname |
      | Linked course | LINK1     |
    And the following "local_dimensions > frameworks" exist:
      | shortname       | idnumber | category |
      | Behat framework | BF1      | ENG      |
    And the following "core_competency > competencies" exist:
      | shortname | idnumber | competencyframework |
      | Domain A  | DA       | BF1                 |
      | Domain B  | DB       | BF1                 |
      | Domain C  | DC       | BF1                 |
    And the following "core_competency > course_competencies" exist:
      | course | competency |
      | LINK1  | DB         |

  Scenario: A manager picks two competencies with the keyboard and sets their tag 1 from the dock
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    And "[data-region='bulk-dock']" "css_element" should not exist
    And I set the focus on the "Display options" "button"
    And I press the tab key
    And I press the down key
    # Space picks the focused row; Shift+Down extends the picks from it.
    When I press the space key
    And I press the shift down key
    Then I should see "2 selected" in the "[data-region='bulk-dock']" "css_element"
    And the "aria-selected" attribute of "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain A']]" "xpath_element" should contain "true"
    And the "aria-selected" attribute of "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain B']]" "xpath_element" should contain "true"
    And the "aria-selected" attribute of "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain C']]" "xpath_element" should contain "false"
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain B']]" "xpath_element"
    When I click on "Set appearance…" "button" in the "[data-region='bulk-dock']" "css_element"
    And I should see "Now: none on 2" in the "Set the appearance of 2 competencies" "dialogue"
    And I set the field "Tag 1" to "Edit me 2"
    And I press "Apply to 2 competencies"
    Then "Set the appearance of 2 competencies" "dialogue" should not exist
    And I should see "Appearance changed on 2 competencies." in the "[data-region='move-toast']" "css_element"
    # The picks stay for the next field, and so does the focus.
    And I should see "2 selected" in the "[data-region='bulk-dock']" "css_element"
    And the focused element is "Set appearance…" "button" in the "[data-region='bulk-dock']" "css_element"
    When I press the enter key
    And I should see "Now: Edit me 2 on 2" in the "Set the appearance of 2 competencies" "dialogue"
    And I set the field "Tag 1" to "Clear"
    And I should see "Removes a value from 2." in the "Set the appearance of 2 competencies" "dialogue"
    And I set the field "Tag 1" to "Leave as it is"
    And I set the field "Tag 2" to "Edit me 1"
    And I press "Apply to 2 competencies"
    Then "Set the appearance of 2 competencies" "dialogue" should not exist
    And I should see "2 selected" in the "[data-region='bulk-dock']" "css_element"
    When I click on "//li[@role='treeitem']//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain A']" "xpath_element"
    Then I should see "Edit me 2" in the "aside.local-dimensions-hubv2-panel" "css_element"
    When I click on "//li[@role='treeitem']//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain B']" "xpath_element"
    Then I should see "Domain B" in the "aside.local-dimensions-hubv2-panel h3" "css_element"
    And I should see "Edit me 2" in the "aside.local-dimensions-hubv2-panel" "css_element"
    When I click on "//li[@role='treeitem']//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain C']" "xpath_element"
    Then I should not see "Edit me 2" in the "aside.local-dimensions-hubv2-panel" "css_element"

  Scenario: One text colour for two with different backgrounds is measured on each before it is applied
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I click on "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain A']]" "xpath_element"
    And I press Shift+F10
    And I click on "//*[@role='menu']//button[@role='menuitem'][starts-with(normalize-space(.), 'Set appearance')]" "xpath_element"
    And I set the field "Background colour" in the "Appearance of “Domain A”" "dialogue" to "#4fae86"
    And I click on "Save changes" "button" in the "Appearance of “Domain A”" "dialogue"
    And "Appearance of “Domain A”" "dialogue" should not exist
    And I press the down key
    And I press Shift+F10
    And I click on "//*[@role='menu']//button[@role='menuitem'][starts-with(normalize-space(.), 'Set appearance')]" "xpath_element"
    And I set the field "Background colour" in the "Appearance of “Domain B”" "dialogue" to "#c98a2b"
    And I click on "Save changes" "button" in the "Appearance of “Domain B”" "dialogue"
    And "Appearance of “Domain B”" "dialogue" should not exist
    And I hover "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain A']]" "xpath_element"
    And I click on "Select Domain A" "checkbox"
    And I click on "Select Domain B" "checkbox"
    And I click on "Select Domain C" "checkbox"
    When I click on "Set appearance…" "button" in the "[data-region='bulk-dock']" "css_element"
    And I should see "None of them has both colours." in the "Set the appearance of 3 competencies" "dialogue"
    And I set the field "Text colour" to "Set a colour"
    And I set the field with xpath "//input[@type='text'][@aria-label='Text colour']" to "#ffffff"
    Then I should see "The lowest of 2: Domain A" in the ".local-dimensions-contrast-result" "css_element"
    And I should see "0 of 2 pass" in the ".local-dimensions-contrast-levels" "css_element"
    And I should see "1 does not have both colours" in the ".local-dimensions-contrast" "css_element"
    And I should see "Domain C" in the ".local-dimensions-hubv2-looklacking" "css_element"
    When I click on "//button[starts-with(@aria-label, 'Apply: change the text colour to')]" "xpath_element"
    Then I should see "2 of 2 pass" in the ".local-dimensions-contrast-levels" "css_element"
    When I press "Apply to 3 competencies"
    Then "Set the appearance of 3 competencies" "dialogue" should not exist
    # What was left as it is has the value each had.
    When I click on "Clear selection" "button" in the "[data-region='bulk-dock']" "css_element"
    And I click on "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain B']]" "xpath_element"
    And I press Shift+F10
    And I click on "//*[@role='menu']//button[@role='menuitem'][starts-with(normalize-space(.), 'Set appearance')]" "xpath_element"
    Then the field "Background colour" in the "Appearance of “Domain B”" "dialogue" matches value "#c98a2b"

  Scenario: Three moved to the start of a branch keep their order
    Given the following "core_competency > competencies" exist:
      | shortname | idnumber | competencyframework |
      | Domain D  | DD       | BF1                 |
      | Leaf 1    | L1       | BF1                 |
      | Leaf 2    | L2       | BF1                 |
    And the competency "L1" is a child of "DA"
    And the competency "L2" is a child of "DA"
    And I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I hover "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain D']]" "xpath_element"
    # Whatever they are picked in, they land in the tree's order.
    And I click on "Select Domain D" "checkbox"
    And I click on "Select Domain B" "checkbox"
    And I click on "Select Domain C" "checkbox"
    When I click on "Move under…" "button" in the "[data-region='bulk-dock']" "css_element"
    And I click on "//*[contains(@class, 'local-dimensions-hubv2-movedialog')]//li[@role='treeitem'][contains(., 'Domain A')]" "xpath_element"
    And the field "Position" matches value "At the end"
    And I set the field "Position" to "1: at the start"
    And I press "Move 3 under Domain A"
    Then I should see "Moved 3 competencies." in the "[data-region='move-toast']" "css_element"
    And "//li[@role='treeitem'][.//span[.='Domain B']][@aria-level='3']/following-sibling::li[1][.//span[.='Domain C']]" "xpath_element" should exist
    And "//li[@role='treeitem'][.//span[.='Domain C']]/following-sibling::li[1][.//span[.='Domain D']]" "xpath_element" should exist
    And "//li[@role='treeitem'][.//span[.='Domain D']]/following-sibling::li[1][.//span[.='Leaf 1']]" "xpath_element" should exist
    And "[data-region='bulk-dock']" "css_element" should not exist

  Scenario: Cancelling "Move under…" hands the focus back to the dock's button
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    # A box shows on its row's hover until something is picked.
    And I hover "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain A']]" "xpath_element"
    When I click on "Select Domain A" "checkbox"
    And I click on "Select Domain C" "checkbox"
    And I click on "Move under…" "button" in the "[data-region='bulk-dock']" "css_element"
    Then I should see "Move 2 competencies" in the ".local-dimensions-hubv2-movedialog[role='dialog']" "css_element"
    When I click on "Cancel" "button" in the ".local-dimensions-hubv2-movedialog[role='dialog']" "css_element"
    Then "[role='dialog'].local-dimensions-hubv2-movedialog" "css_element" should not exist
    And I should see "2 selected" in the "[data-region='bulk-dock']" "css_element"
    And the focused element is "Move under…" "button" in the "[data-region='bulk-dock']" "css_element"

  Scenario: Deleting two competencies deletes the one core allows and names the one it refuses
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Domain B" in the ".local-dimensions-hubv2-tree" "css_element"
    # A box shows on its row's hover until something is picked.
    And I hover "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain B']]" "xpath_element"
    When I click on "Select Domain B" "checkbox"
    And I click on "Select Domain C" "checkbox"
    Then I should see "2 selected" in the "[data-region='bulk-dock']" "css_element"
    When I click on "Delete…" "button" in the "[data-region='bulk-dock']" "css_element"
    Then I should see "Delete 2 competencies" in the ".local-dimensions-hubv2-bulkdialog[role='dialog']" "css_element"
    And I should see "1 competency can be deleted." in the ".local-dimensions-hubv2-bulkdialog[role='dialog']" "css_element"
    And I should see "Core will refuse 1 of them:" in the ".local-dimensions-hubv2-bulkdialog[role='dialog']" "css_element"
    And I should see "Domain B: Linked to 1 course." in the ".local-dimensions-hubv2-bulkdialog[role='dialog']" "css_element"
    When I press "Delete 1"
    Then "[role='dialog'].local-dimensions-hubv2-bulkdialog" "css_element" should not exist
    And I should not see "Domain C" in the ".local-dimensions-hubv2-tree" "css_element"
    And I should see "Domain B" in the ".local-dimensions-hubv2-tree" "css_element"
    And I should see "Deleted 1 competency. Not deleted: Domain B." in the ".local-dimensions-hubv2-layout > [aria-live='polite']" "css_element"
    # What core refused stays picked.
    And I should see "1 selected" in the "[data-region='bulk-dock']" "css_element"

  Scenario: Picking never moves the panel's competency, and clearing gives the focus back to the tree
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I click on "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain A']]" "xpath_element"
    And I should see "Domain A" in the "aside.local-dimensions-hubv2-panel h3" "css_element"
    # The picks fill the panel in its place, and it stays the current one.
    When I press the down key
    And I press the space key
    And I press the shift down key
    Then I should see "2 selected" in the "[data-region='picks'] h4" "css_element"
    And I should see "Domain C" in the "[data-region='picks']" "css_element"
    And I should see "Current: “Domain A”" in the "[data-region='picks']" "css_element"
    And the "aria-current" attribute of "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain A']]" "xpath_element" should contain "true"
    When I click on "Clear selection" "button" in the "[data-region='bulk-dock']" "css_element"
    Then "[data-region='bulk-dock']" "css_element" should not exist
    # The tree's one Tab stop goes back to the current competency once the focus leaves the tree.
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain A']]" "xpath_element"
    And I should see "Domain A" in the "aside.local-dimensions-hubv2-panel h3" "css_element"
    # What was cleared is had back from the message.
    And I should see "Selection cleared." in the "[data-region='move-toast']" "css_element"
    When I click on "Undo" "button" in the "[data-region='move-toast']" "css_element"
    Then I should see "2 selected" in the "[data-region='bulk-dock']" "css_element"

  Scenario: The panel lists the selected, a name goes to it and the way comes back
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "admin"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I hover "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain A']]" "xpath_element"
    And I click on "Select Domain A" "checkbox"
    And I click on "Select Domain B" "checkbox"
    And I click on "Select Domain C" "checkbox"
    When I click on "Unselect Domain B" "button" in the "[data-region='picks']" "css_element"
    Then I should see "2 selected" in the "[data-region='bulk-dock']" "css_element"
    And I should not see "Domain B" in the "[data-region='picks']" "css_element"
    And the focused element is "Unselect Domain C" "button" in the "[data-region='picks']" "css_element"
    When I click on "//*[@data-region='picks']//button[@data-name][contains(., 'Domain C')]" "xpath_element"
    Then I should see "Domain C" in the "aside.local-dimensions-hubv2-panel h3" "css_element"
    And the "aria-current" attribute of "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain C']]" "xpath_element" should contain "true"
    When I click on "Back to the 2 selected" "button" in the "aside.local-dimensions-hubv2-panel" "css_element"
    Then I should see "Domain A" in the "[data-region='picks']" "css_element"
    And the focused element is "//*[@data-region='picks']//button[@data-name][contains(., 'Domain C')]" "xpath_element"

  Scenario: A reader gets no box, no dock and no picking key
    Given I am on the "ENG" "local_dimensions > Competency hub" page logged in as "reader"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    Then "Select Domain A" "checkbox" should not exist
    And "//ul[@role='tree'][@aria-multiselectable]" "xpath_element" should not exist
    And I set the focus on the "Display options" "button"
    And I press the tab key
    And I press the down key
    And I press the space key
    And "[data-region='bulk-dock']" "css_element" should not exist
    # Space still chooses the row for the panel, as in a single-select tree.
    And I should see "Domain A" in the "aside.local-dimensions-hubv2-panel h3" "css_element"
