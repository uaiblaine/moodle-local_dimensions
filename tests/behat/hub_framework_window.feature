@local @local_dimensions @javascript
Feature: Edit a structure in the workspace's window
  In order to edit a structure without leaving its tree or losing what I typed
  As a manager of competencies
  I need Moodle's own form in the same window that edits a competency, opened where I asked

  Background:
    Given the following config values are set as admin:
      | enabled | 1 | core_competency |
    And the following "core_competency > frameworks" exist:
      | shortname       | idnumber |
      | Behat framework | BF1      |
      | Other framework | BF2      |
    And the following "core_competency > competencies" exist:
      | shortname | idnumber | competencyframework |
      | Domain A  | DA       | BF1                 |
      | Domain B  | DB       | BF1                 |
    And the following "core_competency > competencies" exist:
      | shortname | idnumber | competencyframework | parent |
      | Leaf A1   | LA1      | BF1                 | DA     |
    And I log in as "admin"
    And I visit "/local/dimensions/central.php"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    # The keyboard's way to the root's row: into the tree, and to its first item.
    And I set the focus on the "Display options" "button"
    And I press the tab key
    And I press the home key
    And the focused element is "//li[@role='treeitem'][@aria-level='1']" "xpath_element"

  Scenario: Closing asks before something typed is lost, and the focus goes back to the root's row
    Given I press the alt enter key
    And ".local-dimensions-hubv2-window" "css_element" should exist
    And ".modal.show" "css_element" should not exist
    When I press the escape key
    Then "Edit structure" "dialogue" should not exist
    And "Close without saving?" "dialogue" should not exist
    And the focused element is "//li[@role='treeitem'][@aria-level='1']" "xpath_element"
    And I press the alt enter key
    And I set the field "Name" in the "Edit structure" "dialogue" to "Typed and lost"
    And I press the escape key
    And I click on "Discard changes" "button" in the "Close without saving?" "dialogue"
    And "Edit structure" "dialogue" should not exist
    And the focused element is "//li[@role='treeitem'][@aria-level='1']" "xpath_element"
    And I should see "Behat framework" in the "//li[@role='treeitem'][@aria-level='1']" "xpath_element"

  Scenario: A refused ID number keeps what was typed, and once saved the tab shows the structure with the focus on it
    Given I press the alt enter key
    And "Open scales page" "link" should exist in the "Edit structure" "dialogue"
    And I set the following fields in the "Edit structure" "dialogue" to these values:
      | Name      | Renamed framework |
      | ID number | BF2               |
    When I click on "Save changes" "button" in the "Edit structure" "dialogue"
    Then I should see "This ID number is already in use" in the "Edit structure" "dialogue"
    And the focused element is "ID number" "field"
    And the field "Name" in the "Edit structure" "dialogue" matches value "Renamed framework"
    And I set the field "ID number" in the "Edit structure" "dialogue" to "BF3"
    And I click on "Save changes" "button" in the "Edit structure" "dialogue"
    # Before the next step, which waits its whole time out: the message goes by itself.
    And I should see "Structure saved."
    And "Edit structure" "dialogue" should not exist
    And I should see "Renamed framework" in the "//li[@role='treeitem'][@aria-level='1']" "xpath_element"
    And "Structure: Renamed framework" "button" should exist
    And the focused element is "//li[@role='treeitem'][@aria-level='1']" "xpath_element"

  Scenario: Saving keeps the branches that were open and what was selected, and the focus on the structure
    Given I press the down key
    And I press the right key
    And I should see "Leaf A1" in the ".local-dimensions-hubv2-tree" "css_element"
    And I press the down key
    And I press the down key
    And I press the enter key
    And I should see "Domain B" in the "aside.local-dimensions-hubv2-panel h3" "css_element"
    And I press the home key
    And the focused element is "//li[@role='treeitem'][@aria-level='1']" "xpath_element"
    And I press the alt enter key
    And I set the field "Name" in the "Edit structure" "dialogue" to "Renamed framework"
    When I click on "Save changes" "button" in the "Edit structure" "dialogue"
    Then "Edit structure" "dialogue" should not exist
    And I should see "Renamed framework" in the "//li[@role='treeitem'][@aria-level='1']" "xpath_element"
    And I should see "Leaf A1" in the ".local-dimensions-hubv2-tree" "css_element"
    And I should see "Domain B" in the "aside.local-dimensions-hubv2-panel h3" "css_element"
    And "//li[@role='treeitem'][@aria-current='true'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain B']]" "xpath_element" should exist
    And the focused element is "//li[@role='treeitem'][@aria-level='1']" "xpath_element"

  Scenario: "Configure scale" opens the form at its scale, and what is configured there is something to lose
    Given I change window size to "1366x500"
    And I click on "Actions of Behat framework" "button" in the "//li[@role='treeitem'][@aria-level='1']" "xpath_element"
    When I click on "//*[@role='menu']//button[@role='menuitem'][starts-with(normalize-space(.), 'Configure scale')]" "xpath_element"
    Then the focused element is "Scale" "field"
    And "Configure scale" "button" should be visible
    And I click on "Configure scale" "button" in the "Edit structure" "dialogue"
    # The marks the form holds, in the workspace's own window over the form's.
    And the field with xpath "//input[@aria-label='C: Default']" matches value "1"
    And the field with xpath "//input[@aria-label='D: Proficient']" matches value "1"
    And the field with xpath "//input[@aria-label='B: Proficient']" matches value ""
    And ".modal.show" "css_element" should not exist
    And I click on "Cancel" "button" in the "Configure scale: Test scale 1" "dialogue"
    And "Configure scale: Test scale 1" "dialogue" should not exist
    And the focused element is "Configure scale" "button" in the "Edit structure" "dialogue"
    And I click on "Configure scale" "button" in the "Edit structure" "dialogue"
    And I click on "[aria-label='B: Proficient']" "css_element" in the "Configure scale: Test scale 1" "dialogue"
    And I click on "Apply" "button" in the "Configure scale: Test scale 1" "dialogue"
    And "Configure scale: Test scale 1" "dialogue" should not exist
    And the focused element is "Configure scale" "button" in the "Edit structure" "dialogue"
    And I should see "Configured" in the "Edit structure" "dialogue"
    And I click on "Cancel" "button" in the "Edit structure" "dialogue"
    And I should see "What you changed here has not been saved." in the "Close without saving?" "dialogue"

  Scenario: Marks missing are said in the scale's window, and each layer over the form closes alone
    Given I press the alt enter key
    And I should see "Configured" in the "[data-region='scaleconfig-summary']" "css_element"
    # The marks of one scale mean nothing on another.
    When I set the field "Scale" in the "Edit structure" "dialogue" to "Default competence scale"
    Then I should not see "Configured" in the "Edit structure" "dialogue"
    And I click on "Configure scale" "button" in the "Edit structure" "dialogue"
    And I click on "Apply" "button" in the "Configure scale: Default competence scale" "dialogue"
    And I should see "Choose the default value." in the "Configure scale: Default competence scale" "dialogue"
    And I should see "Tick at least one proficient value." in the "Configure scale: Default competence scale" "dialogue"
    And the focused element is "//input[@aria-label='Not yet competent: Default']" "xpath_element"
    And I click on "[aria-label='Not yet competent: Default']" "css_element" in the "Configure scale: Default competence scale" "dialogue"
    And I should not see "Choose the default value." in the "Configure scale: Default competence scale" "dialogue"
    And I click on "Apply" "button" in the "Configure scale: Default competence scale" "dialogue"
    And the focused element is "//input[@aria-label='Not yet competent: Proficient']" "xpath_element"
    And I press the escape key
    And I should see "What you changed here has not been saved." in the "Close without saving?" "dialogue"
    And I press the escape key
    And "Close without saving?" "dialogue" should not exist
    And the focused element is "//input[@aria-label='Not yet competent: Proficient']" "xpath_element"
    # A default that is not proficient is warned of, and let be.
    And I click on "[aria-label='Competent: Proficient']" "css_element" in the "Configure scale: Default competence scale" "dialogue"
    And I should see "The default value is not proficient" in the "Configure scale: Default competence scale" "dialogue"
    And I press the escape key
    And I click on "Discard changes" "button" in the "Close without saving?" "dialogue"
    And "Configure scale: Default competence scale" "dialogue" should not exist
    And "Edit structure" "dialogue" should exist
    And the focused element is "Configure scale" "button" in the "Edit structure" "dialogue"
    And I should not see "Configured" in the "Edit structure" "dialogue"

  Scenario: On the map the focus goes back to the structure's card
    Given I click on "Map" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I set the focus on the "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][@data-id='f']" "xpath_element"
    And I press the alt enter key
    And I set the field "Name" in the "Edit structure" "dialogue" to "Renamed on the map"
    When I click on "Save changes" "button" in the "Edit structure" "dialogue"
    Then "Edit structure" "dialogue" should not exist
    And "Structure: Renamed on the map" "button" should exist
    And the focused element is "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][@data-id='f']" "xpath_element"

  Scenario: "New structure" and the import open in the same window, each with its own button
    When I click on "Structure: Behat framework" "button"
    And I click on "New structure" "button" in the "[data-region='structure-picker']" "css_element"
    Then ".local-dimensions-hubv2-window" "css_element" should exist
    And ".modal.show" "css_element" should not exist
    And "[data-region='structure-picker']" "css_element" should not exist
    And "Open scales page" "link" should exist in the "New structure" "dialogue"
    And I press the escape key
    And "New structure" "dialogue" should not exist
    And the focused element is "Structure: Behat framework" "button"
    When I press the enter key
    And I click on "Import from CSV" "button" in the "[data-region='structure-picker']" "css_element"
    Then ".local-dimensions-hubv2-window" "css_element" should exist
    And ".modal.show" "css_element" should not exist
    And I should see "CSV file" in the "Import structure from CSV" "dialogue"
    And "Import" "button" should exist in the "Import structure from CSV" "dialogue"
    And "Save changes" "button" should not exist in the "Import structure from CSV" "dialogue"
    And I press the escape key
    And "Import structure from CSV" "dialogue" should not exist
    And "Close without saving?" "dialogue" should not exist
    And the focused element is "Structure: Behat framework" "button"

  Scenario: A new structure that was refused still says that its scale is configured, and is saved with it
    Given I click on "Structure: Behat framework" "button"
    And I click on "New structure" "button" in the "[data-region='structure-picker']" "css_element"
    And I set the following fields in the "New structure" "dialogue" to these values:
      | Name      | Third framework |
      | ID number | BF2             |
    And I set the field "Scale" in the "New structure" "dialogue" to "Default competence scale"
    And I click on "Configure scale" "button" in the "New structure" "dialogue"
    And I click on "[aria-label='Competent: Default']" "css_element" in the "Configure scale: Default competence scale" "dialogue"
    And I click on "[aria-label='Competent: Proficient']" "css_element" in the "Configure scale: Default competence scale" "dialogue"
    And I click on "Apply" "button" in the "Configure scale: Default competence scale" "dialogue"
    And I should see "Configured" in the "[data-region='scaleconfig-summary']" "css_element"
    When I click on "Save changes" "button" in the "New structure" "dialogue"
    Then I should see "This ID number is already in use" in the "New structure" "dialogue"
    And I should see "Configured" in the "[data-region='scaleconfig-summary']" "css_element"
    And I set the field "ID number" in the "New structure" "dialogue" to "BF3"
    And I click on "Save changes" "button" in the "New structure" "dialogue"
    And I should see "Structure saved."
    And "Structure: Third framework" "button" should exist
    And the focused element is "Structure: Third framework" "button"
