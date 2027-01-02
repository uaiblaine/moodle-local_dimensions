@local @local_dimensions @javascript
Feature: Go from structure to structure, and from place to place, in the bar of the Competency hub's workspace
  In order to work on every competency structure without leaving the workspace
  As anybody who opens it
  I need one bar that names where I am, lists where I can go, and lets me act on a structure from its row

  Background:
    Given the following config values are set as admin:
      | enabled | 1 | core_competency |
    And the following "categories" exist:
      | name        | idnumber |
      | Engineering | ENG      |
      | Elsewhere   | ELSE     |
    And the following "users" exist:
      | username    | firstname | lastname |
      | reader      | Rea       | Der      |
      | catmanager  | Cat       | Manager  |
      | sitemanager | Site      | Manager  |
    And the following "role assigns" exist:
      | user        | role    | contextlevel | reference |
      | catmanager  | manager | Category     | ENG       |
      | sitemanager | manager | System       |           |
    And the following "core_competency > frameworks" exist:
      | shortname       | idnumber | visible |
      | Behat framework | BF1      | 1       |
      | Other framework | BF2      | 1       |
      | Old framework   | BF0      | 0       |
    And the following "local_dimensions > frameworks" exist:
      | shortname             | idnumber | category | visible |
      | Engineering framework | ENGFW    | ENG      | 1       |
      | Workshop framework    | WORKFW   | ENG      | 1       |
      | Engineering draft     | DRAFTFW  | ENG      | 0       |
    And the following "core_competency > competencies" exist:
      | shortname | idnumber | competencyframework |
      | Domain A  | DA       | BF1                 |
      | Archive Z | AZ       | BF2                 |
      | Circuits  | CIRC     | ENGFW               |
      | Welding   | WELD     | WORKFW              |
    And the following "core_competency > competencies" exist:
      | shortname | idnumber | competencyframework | parent |
      | Leaf A1   | LA1      | BF1                 | DA     |

  Scenario: Another structure is found by the keyboard, and its name has the focus once it is shown
    Given I log in as "admin"
    And I visit "/local/dimensions/central.php"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    And I set the focus on the "Structure: Behat framework" "button"
    When I press the enter key
    Then the focused element is "Search structures" "field"
    # The rows are there: until they are read, the list has the open one alone.
    And I should see "Other framework" in the "[data-region='structure-picker']" "css_element"
    And I should not see "Old framework" in the "[data-region='structure-picker']" "css_element"
    And I press the down key
    And the focused element is "Behat framework" "button" in the "[data-region='structure-picker']" "css_element"
    And I press the down key
    And the focused element is "Other framework" "button" in the "[data-region='structure-picker']" "css_element"
    And I press the enter key
    And I should see "Archive Z" in the ".local-dimensions-hubv2-tree" "css_element"
    And "[data-region='structure-picker']" "css_element" should not exist
    And the focused element is "Structure: Other framework" "button"
    # Escape closes the list and changes nothing.
    And I press the enter key
    And "[data-region='structure-picker']" "css_element" should exist
    And I press the escape key
    And "[data-region='structure-picker']" "css_element" should not exist
    And the focused element is "Structure: Other framework" "button"
    # Enter in the search takes what answers the text typed, even pressed before the answer comes.
    And I press the enter key
    And I type "Behat"
    And I press the enter key
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    And the focused element is "Structure: Behat framework" "button"

  Scenario: A row's buttons are walked with the arrows, and an edit from one gives the focus back to the bar
    Given I log in as "admin"
    And I visit "/local/dimensions/central.php"
    And I set the focus on the "Structure: Behat framework" "button"
    And I press the enter key
    And I should see "Other framework" in the "[data-region='structure-picker']" "css_element"
    When I press the down key
    And I press the down key
    And I press the right key
    Then the focused element is "Edit structure: Other framework" "button"
    And I press the right key
    And the focused element is "Hide structure: Other framework" "button"
    # The same button of the row above.
    And I press the up key
    And the focused element is "Hide structure: Behat framework" "button"
    And I press the down key
    When I press the alt enter key
    Then "Edit structure" "dialogue" should exist
    And "[data-region='structure-picker']" "css_element" should not exist
    And the field "Name" in the "Edit structure" "dialogue" matches value "Other framework"
    And I press the escape key
    And "Edit structure" "dialogue" should not exist
    And the focused element is "Structure: Behat framework" "button"

  Scenario: The menu of another structure leaves out what only the one shown has
    Given I log in as "admin"
    And I visit "/local/dimensions/central.php"
    And I set the focus on the "Structure: Behat framework" "button"
    And I press the enter key
    And I should see "Other framework" in the "[data-region='structure-picker']" "css_element"
    And I press the down key
    And I press the down key
    When I press Shift+F10
    Then "//*[@role='menu'][@aria-label='Actions of Other framework']" "xpath_element" should exist
    And "//*[@role='menu']//button[@role='menuitem'][starts-with(normalize-space(.), 'Duplicate')]" "xpath_element" should exist
    And "//*[@role='menu']//button[@role='menuitem'][starts-with(normalize-space(.), 'Export to CSV')]" "xpath_element" should not exist
    And "//*[@role='menu']//button[@role='menuitem'][starts-with(normalize-space(.), 'Add competency')]" "xpath_element" should not exist
    # Escape closes the menu alone, and gives its row the focus.
    And I press the escape key
    And "//*[@role='menu'][@aria-label='Actions of Other framework']" "xpath_element" should not exist
    And the focused element is "Other framework" "button" in the "[data-region='structure-picker']" "css_element"
    # The control: the one shown has both.
    And I press the up key
    And I press Shift+F10
    And "//*[@role='menu'][@aria-label='Actions of Behat framework']" "xpath_element" should exist
    And "//*[@role='menu']//button[@role='menuitem'][starts-with(normalize-space(.), 'Export to CSV')]" "xpath_element" should exist
    And "//*[@role='menu']//button[@role='menuitem'][starts-with(normalize-space(.), 'Add competency')]" "xpath_element" should exist

  Scenario: Deleting a structure from its menu names how many competencies go now, and asks again once the question was closed
    Given I log in as "admin"
    And I visit "/local/dimensions/central.php"
    And I click on "Structure: Behat framework" "button"
    And I should see "Other framework" in the "[data-region='structure-picker']" "css_element"
    # Added after the list was read: the question counts it all the same.
    And the following "core_competency > competencies" exist:
      | shortname | idnumber | competencyframework |
      | Archive Y | AY       | BF2                 |
    And I press the down key
    And I press the down key
    And I press Shift+F10
    When I click on "//*[@role='menu'][@aria-label='Actions of Other framework']//button[@role='menuitem'][starts-with(normalize-space(.), 'Delete structure')]" "xpath_element"
    Then I should see "Its 2 competencies are deleted with it." in the "Delete “Other framework”?" "dialogue"
    # Closed without either of its buttons.
    And I press the escape key
    And "Delete “Other framework”?" "dialogue" should not exist
    And I click on "Structure: Behat framework" "button"
    And I should see "Other framework" in the "[data-region='structure-picker']" "css_element"
    And I press the down key
    And I press the down key
    And I press Shift+F10
    When I click on "//*[@role='menu'][@aria-label='Actions of Other framework']//button[@role='menuitem'][starts-with(normalize-space(.), 'Delete structure')]" "xpath_element"
    And I click on "Delete structure" "button" in the "Delete “Other framework”?" "dialogue"
    Then I should see "Structure deleted."
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    And I reload the page
    And I click on "Structure: Behat framework" "button"
    # Said by the server: until the list is read it has the open one alone.
    And I type "Other"
    And I should see "No structure matches in System." in the "[data-region='structure-picker']" "css_element"

  Scenario: A structure with a competency in use is not deleted, and says why
    Given the following "courses" exist:
      | fullname | shortname |
      | Course 1 | C1        |
    And the following "core_competency > course_competencies" exist:
      | course | competency |
      | C1     | AZ         |
    And I log in as "admin"
    And I visit "/local/dimensions/central.php"
    And I click on "Structure: Behat framework" "button"
    And I should see "Other framework" in the "[data-region='structure-picker']" "css_element"
    And I press the down key
    And I press the down key
    And I press Shift+F10
    When I click on "//*[@role='menu'][@aria-label='Actions of Other framework']//button[@role='menuitem'][starts-with(normalize-space(.), 'Delete structure')]" "xpath_element"
    Then I should see "One or more of its competencies are in use" in the "“Other framework” cannot be deleted" "dialogue"
    And "Delete structure" "button" should not exist in the "“Other framework” cannot be deleted" "dialogue"
    # The way out: it goes on as it is, and out of what can be linked.
    And I click on "Hide structure" "button" in the "“Other framework” cannot be deleted" "dialogue"
    And "“Other framework” cannot be deleted" "dialogue" should not exist
    And I should see "“Other framework” is hidden" in the "[data-region='move-toast']" "css_element"
    And I click on "Undo" "button" in the "[data-region='move-toast']" "css_element"
    When I reload the page
    And I click on "Structure: Behat framework" "button"
    Then I should see "Other framework" in the "[data-region='structure-picker']" "css_element"

  Scenario: A structure is hidden from its row, which stays, and the message undoes it
    Given I log in as "admin"
    And I visit "/local/dimensions/central.php"
    And I click on "Structure: Behat framework" "button"
    And I should see "Other framework" in the "[data-region='structure-picker']" "css_element"
    And I should not see "Hidden" in the "//*[@data-region='structure-picker']//*[@role='row'][.//*[@title='Other framework']]" "xpath_element"
    # A row's buttons are drawn for the pointer that is on it.
    When I hover over the "Other framework" "button" in the "[data-region='structure-picker']" "css_element"
    And I click on "Hide structure: Other framework" "button" in the "[data-region='structure-picker']" "css_element"
    Then I should see "Hidden" in the "//*[@data-region='structure-picker']//*[@role='row'][.//*[@title='Other framework']]" "xpath_element"
    And I should see "“Other framework” is hidden" in the "[data-region='move-toast']" "css_element"
    When I click on "Undo" "button" in the "[data-region='move-toast']" "css_element"
    Then I should not see "Hidden" in the "//*[@data-region='structure-picker']//*[@role='row'][.//*[@title='Other framework']]" "xpath_element"
    And I should see "“Other framework” is visible" in the "[data-region='move-toast']" "css_element"
    And the focused element is "Hide structure: Other framework" "button"

  Scenario: A hidden structure that is looked for is said to exist, and is listed from then on
    Given I log in as "admin"
    And I visit "/local/dimensions/central.php"
    And I click on "Structure: Behat framework" "button"
    And I should see "Other framework" in the "[data-region='structure-picker']" "css_element"
    When I type "Old"
    Then I should see "No structure matches in System." in the "[data-region='structure-picker']" "css_element"
    And I should see "1 hidden structure matches." in the "[data-region='structure-picker']" "css_element"
    And I click on "Show hidden structures" "button" in the "[data-region='structure-picker']" "css_element"
    And I should see "Hidden" in the "//*[@data-region='structure-picker']//*[@role='row'][.//*[@title='Old framework']]" "xpath_element"
    And the focused element is "Search structures" "field"
    And I press the escape key
    And I reload the page
    And I click on "Structure: Behat framework" "button"
    And I should see "Old framework" in the "[data-region='structure-picker']" "css_element"
    And I click on "Show hidden structures" "checkbox" in the "[data-region='structure-picker']" "css_element"
    And I should not see "Old framework" in the "[data-region='structure-picker']" "css_element"

  Scenario: "Level names" in the bar's menu opens the form at them, and the focus comes back to the bar
    Given I log in as "admin"
    And I visit "/local/dimensions/central.php"
    When I click on "Actions of Behat framework" "button" in the "[data-region='hub-bar']" "css_element"
    And I click on "//*[@role='menu']//button[@role='menuitem'][starts-with(normalize-space(.), 'Level names')]" "xpath_element"
    Then the focused element is "Level 1" "field" in the "Edit structure" "dialogue"
    And I press the escape key
    And "Edit structure" "dialogue" should not exist
    And the focused element is "Structure: Behat framework" "button"

  Scenario: A reader is offered no action, and is told nothing of what is hidden
    When I am on the "ENG" "local_dimensions > Competency hub" page logged in as "reader"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Structure: Engineering framework" "button"
    Then I should see "Workshop framework" in the "[data-region='structure-picker']" "css_element"
    And I should not see "Engineering draft" in the "[data-region='structure-picker']" "css_element"
    And "Show hidden structures" "checkbox" should not exist
    And "Edit structure" "button" should not exist in the "[data-region='structure-picker']" "css_element"
    And "More actions" "button" should not exist in the "[data-region='structure-picker']" "css_element"
    And "New structure" "button" should not exist in the "[data-region='structure-picker']" "css_element"
    And "Actions of Engineering framework" "button" should not exist
    # The entry is locked to its category: the bar names it, and is no button.
    And I should see "Engineering" in the "[data-region='bar-context']" "css_element"
    And "Context: " "button" should not exist
    # The control: the category's manager, on the same entry.
    When I log out
    And I am on the "ENG" "local_dimensions > Competency hub" page logged in as "catmanager"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Structure: Engineering framework" "button"
    Then I should see "Workshop framework" in the "[data-region='structure-picker']" "css_element"
    And "Show hidden structures" "checkbox" should exist in the "[data-region='structure-picker']" "css_element"
    And "Edit structure: Workshop framework" "button" should exist in the "[data-region='structure-picker']" "css_element"
    And "New structure" "button" should exist in the "[data-region='structure-picker']" "css_element"
    And "Actions of Engineering framework" "button" should exist in the "[data-region='hub-bar']" "css_element"
    And "Context: " "button" should not exist
    And I should not see "Behat framework"

  Scenario: Another context is chosen in the bar, and the Learning plans tab keeps to the whole site
    Given I log in as "admin"
    And I visit "/local/dimensions/central.php"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    And "[data-region='contextbar']" "css_element" should not be visible
    When I click on "Context: System. Change" "button"
    Then the focused element is "Search categories" "field"
    And I click on "Engineering" "button" in the "[data-region='context-picker']" "css_element"
    And I should see "Circuits" in the ".local-dimensions-hubv2-tree" "css_element"
    And "Structure: Engineering framework" "button" should exist
    And the focused element is "Context: Engineering. Change" "button"
    And I reload the page
    And I should see "Circuits" in the ".local-dimensions-hubv2-tree" "css_element"
    And "Context: Engineering. Change" "button" should exist
    # The other tab opens on the whole site, in a bar of its own: the page's line stays covered.
    When I click on "Learning plans" "link" in the "#dynamictabs-tabs" "css_element"
    Then "Context: Whole site. Change" "button" should exist
    And "Context: Engineering. Change" "button" should not exist
    And "[data-region='contextbar']" "css_element" should not be visible
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I should see "Circuits" in the ".local-dimensions-hubv2-tree" "css_element"
    And "[data-region='contextbar']" "css_element" should not be visible

  Scenario: A copied address opens the same structure for somebody whose own context is another
    Given I log in as "admin"
    And I visit "/local/dimensions/central.php"
    And I click on "Context: System. Change" "button"
    And I click on "Engineering" "button" in the "[data-region='context-picker']" "css_element"
    And I should see "Circuits" in the ".local-dimensions-hubv2-tree" "css_element"
    And I click on "Structure: Engineering framework" "button"
    And I click on "Workshop framework" "button" in the "[data-region='structure-picker']" "css_element"
    And I should see "Welding" in the ".local-dimensions-hubv2-tree" "css_element"
    # An address that names nothing opens the place this person was left at, and then names it.
    And I visit "/local/dimensions/central.php"
    And I should see "Welding" in the ".local-dimensions-hubv2-tree" "css_element"
    And I copy the address of the page
    And I log out
    And I log in as "sitemanager"
    And I visit "/local/dimensions/central.php"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    And "Context: System. Change" "button" should exist
    When I open the address copied
    Then I should see "Welding" in the ".local-dimensions-hubv2-tree" "css_element"
    And "Structure: Workshop framework" "button" should exist
    And "Context: Engineering. Change" "button" should exist

  Scenario: Another structure waits for a name that is being typed
    Given I log in as "admin"
    And I visit "/local/dimensions/central.php"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    And I click on "//li[@role='treeitem']//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain A']" "xpath_element"
    And I click on "Actions of Domain A" "button" in the ".local-dimensions-hubv2-tree" "css_element"
    And I click on "//*[@role='menu']//button[@role='menuitem'][starts-with(normalize-space(.), 'Rename')]" "xpath_element"
    And I type "Typed"
    When I click on "Structure: Behat framework" "button"
    And I click on "Other framework" "button" in the "[data-region='structure-picker']" "css_element"
    Then "[data-region='structure-picker']" "css_element" should not exist
    And "Structure: Behat framework" "button" should exist
    And the field with xpath "//input[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oeditor-name ')]" matches value "Typed"
    # Closing the name lets go of what waited.
    And I set the focus on the ".local-dimensions-hubv2-oeditor-name" "css_element"
    And I press the escape key
    And I should see "Archive Z" in the ".local-dimensions-hubv2-tree" "css_element"
    And "Structure: Other framework" "button" should exist

  Scenario: The workspace covers the page, and Escape gives it back once nothing else has a use for the key
    Given I log in as "admin"
    And I visit "/local/dimensions/central.php"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    And the "inert" attribute of "#dynamictabs-tabs" "css_element" should not be set
    When I click on "Expand the workspace" "button"
    Then ".local-dimensions-hubv2-expanded" "css_element" should exist
    And the "aria-pressed" attribute of "Expand the workspace" "button" should contain "true"
    And the focused element is "Expand the workspace" "button"
    # Nothing under it can be reached.
    And the "inert" attribute of "#dynamictabs-tabs" "css_element" should be set
    And the "inert" attribute of "nav.navbar.fixed-top" "css_element" should be set
    # The first Escape lets go of the picks alone.
    # A box shows on its row's hover until something is picked.
    And I hover "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain A']]" "xpath_element"
    And I click on "Select Domain A" "checkbox"
    And I should see "1 selected" in the "[data-region='bulk-dock']" "css_element"
    And I press the escape key
    And "[data-region='bulk-dock']" "css_element" should not exist
    And ".local-dimensions-hubv2-expanded" "css_element" should exist
    # A question stands over it, and its Escape is its own.
    And I click on "Actions of Behat framework" "button" in the "[data-region='hub-bar']" "css_element"
    And I click on "//*[@role='menu']//button[@role='menuitem'][starts-with(normalize-space(.), 'Delete structure')]" "xpath_element"
    And "Delete “Behat framework”?" "dialogue" should exist
    And I press the escape key
    And "Delete “Behat framework”?" "dialogue" should not exist
    And ".local-dimensions-hubv2-expanded" "css_element" should exist
    # Another structure keeps it.
    And I click on "Structure: Behat framework" "button"
    And I click on "Other framework" "button" in the "[data-region='structure-picker']" "css_element"
    And I should see "Archive Z" in the ".local-dimensions-hubv2-tree" "css_element"
    And ".local-dimensions-hubv2-expanded" "css_element" should exist
    And the focused element is "Structure: Other framework" "button"
    When I press the escape key
    Then ".local-dimensions-hubv2-expanded" "css_element" should not exist
    And the "inert" attribute of "#dynamictabs-tabs" "css_element" should not be set
    And the focused element is "Structure: Other framework" "button"

  Scenario: A context with no structure has its first one made there
    Given I log in as "admin"
    And I visit "/local/dimensions/central.php"
    And I click on "Context: System. Change" "button"
    When I click on "Elsewhere" "button" in the "[data-region='context-picker']" "css_element"
    Then I should see "No competency structures found" in the "[data-region='hub-empty']" "css_element"
    And the focused element is "Context: Elsewhere. Change" "button"
    And "Refresh" "button" should exist in the "[data-region='hub-empty']" "css_element"
    And "Import from CSV" "button" should exist in the "[data-region='hub-empty']" "css_element"
    And I click on "New structure" "button" in the "[data-region='hub-empty']" "css_element"
    And "New structure" "dialogue" should exist
    And ".local-dimensions-hubv2-window" "css_element" should exist
    And I press the escape key
    And "New structure" "dialogue" should not exist
    And the focused element is "New structure" "button" in the "[data-region='hub-empty']" "css_element"

  Scenario: The search finds a competency by its ID number, and says where it is
    Given I log in as "admin"
    And I visit "/local/dimensions/central.php"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    And I set the focus on the "Search the tree" "field"
    When I type "LA1"
    Then I should see "LA1 · Domain A" in the ".local-dimensions-hubv2-search-results" "css_element"
    And I press the down key
    And I press the enter key
    And I should see "Leaf A1" in the "aside.local-dimensions-hubv2-panel h3" "css_element"

  Scenario: An address to a competency of another structure says that it is not here
    When I am on the "BF1 > AZ" "local_dimensions > Competency hub link" page logged in as "admin"
    Then I should see "This competency could not be found: it was deleted, or you no longer have access to it."
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    And "Structure: Behat framework" "button" should exist
    # It is told once: the address has forgotten it.
    When I reload the page
    Then I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    And I should not see "This competency could not be found"
    # One that is here is led to, and nothing is said.
    When I am on the "BF1 > LA1" "local_dimensions > Competency hub link" page
    Then I should see "Leaf A1" in the "aside.local-dimensions-hubv2-panel h3" "css_element"
    And I should not see "This competency could not be found"

  Scenario: An old address of the classic hub opens the workspace, with the structures' list open
    Given I log in as "admin"
    When I visit "/local/dimensions/central.php?tab=frameworks&classic=1&view=list"
    Then I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    And I should see "Other framework" in the "[data-region='structure-picker']" "css_element"
    And "Structures" "link" should not exist in the "#dynamictabs-tabs" "css_element"
    And "(//*[@id='dynamictabs-tabs']//a)[2]" "xpath_element" should exist
    And "(//*[@id='dynamictabs-tabs']//a)[3]" "xpath_element" should not exist
    And I should not see "Classic view"
    And I should not see "The classic view is gone"

  Scenario: An address that ends in the Structures tab of before opens one tab, the one used last
    Given the following "user preferences" exist:
      | user  | preference                   | value           |
      | admin | local_dimensions_central_nav | {"tab":"plans"} |
    And I log in as "admin"
    When I visit "/local/dimensions/central.php#frameworks"
    Then "//*[@id='dynamictabs-tabs']//a[@id='plans-tab' and contains(@class, 'active')]" "xpath_element" should exist
    And "//*[@id='dynamictabs-tabs']//a[@id='structure-tab' and contains(@class, 'active')]" "xpath_element" should not exist
    And I should not see "Domain A"
    When I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    Then I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"

  Scenario: Whoever had the classic view is told once where its things are now
    Given the following "user preferences" exist:
      | user  | preference                       | value                |
      | admin | local_dimensions_central_display | {"classicgone":true} |
    And I log in as "admin"
    When I visit "/local/dimensions/central.php"
    Then I should see "The classic view is gone." in the "[data-region='classic-gone']" "css_element"
    When I click on "Close" "button" in the "[data-region='classic-gone']" "css_element"
    Then "[data-region='classic-gone']" "css_element" should not exist
    And the focused element is "Structure: Behat framework" "button"
    # Another view is a later write of the same preference, which keeps what the first one took away.
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should not see "Connection lost"
    When I visit "/local/dimensions/central.php"
    Then I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    And the "aria-pressed" attribute of ".local-dimensions-central-viewswitch [data-view='outline']" "css_element" should contain "true"
    And "[data-region='classic-gone']" "css_element" should not exist
