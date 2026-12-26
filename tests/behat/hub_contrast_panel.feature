@local @local_dimensions @javascript
Feature: Measure the colours of a competency and of a learning plan template
  In order to choose colours whose text can be read
  As a manager of competencies
  I need their contrast beside the colour fields, and a colour that would do, wherever the form opens

  Background:
    Given the following config values are set as admin:
      | enabled | 1 | core_competency |
    And the following "core_competency > frameworks" exist:
      | shortname       | idnumber |
      | Behat framework | BF1      |
    And the following "core_competency > competencies" exist:
      | shortname | idnumber | competencyframework | description |
      | Twin B    | TB       | BF1                 |             |
    And the following "core_competency > templates" exist:
      | shortname |
      | Induction |
    And I log in as "admin"
    And I visit "/local/dimensions/central.php"

  Scenario: In the workspace's window
    Given I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Twin B" in the ".local-dimensions-hubv2-tree" "css_element"
    And I set the focus on the "Display options" "button"
    And I press the tab key
    And I press the right key
    And I press the alt enter key
    And ".local-dimensions-hubv2-window" "css_element" should exist
    And I expand all fieldsets
    And I should see "Choose both colours to measure" in the ".local-dimensions-contrast" "css_element"
    When I set the following fields in the "Edit competency" "dialogue" to these values:
      | Background colour | #c98a2b |
      | Text colour       | #ffffff |
    Then I should see "2.93:1" in the ".local-dimensions-contrast" "css_element"
    And I should see "Fail" in the ".local-dimensions-contrast-result" "css_element"
    And I should see "hard to read" in the ".local-dimensions-contrast-result" "css_element"
    And I click on "Apply: change the text colour to #2e2e2e" "button" in the "Edit competency" "dialogue"
    And the field "Text colour" in the "Edit competency" "dialogue" matches value "#2e2e2e"
    And the focused element is "Text colour" "field"
    And I should see "4.62:1" in the ".local-dimensions-contrast" "css_element"
    And I should see "Pass" in the ".local-dimensions-contrast-result" "css_element"
    And I should not see "Suggestions to reach" in the "Edit competency" "dialogue"
    And I click on "Save changes" "button" in the "Edit competency" "dialogue"
    And "Edit competency" "dialogue" should not exist
    # Opened again, the form is what the server has.
    And I press the alt enter key
    And I expand all fieldsets
    And I should see "4.62:1" in the ".local-dimensions-contrast" "css_element"

  Scenario: In the classic list's dialogue
    Given I click on "Structure: Behat framework" "button"
    And I click on "Classic view" "button" in the "[data-region='structure-picker']" "css_element"
    And "Structures" "link" should exist in the "#dynamictabs-tabs" "css_element"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Classic" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I click on "[data-action='select'][data-idnumber='TB']" "css_element"
    And I click on "[data-action='edit']" "css_element"
    And ".modal.show .modal-form-dialogue" "css_element" should exist
    And I expand all fieldsets
    And I should see "Choose both colours to measure" in the ".local-dimensions-contrast" "css_element"
    When I set the following fields in the "Edit competency" "dialogue" to these values:
      | Background colour | #c98a2b |
      | Text colour       | #ffffff |
    Then I should see "2.93:1" in the ".local-dimensions-contrast" "css_element"
    And I should see "Fail" in the ".local-dimensions-contrast-result" "css_element"
    And I should see "hard to read" in the ".local-dimensions-contrast-result" "css_element"
    And I click on "Apply: change the text colour to #2e2e2e" "button" in the "Edit competency" "dialogue"
    And the field "Text colour" in the "Edit competency" "dialogue" matches value "#2e2e2e"
    And the focused element is "Text colour" "field"
    And I should see "4.62:1" in the ".local-dimensions-contrast" "css_element"
    And I should see "Pass" in the ".local-dimensions-contrast-result" "css_element"
    And I should not see "Suggestions to reach" in the "Edit competency" "dialogue"
    And I click on "Save changes" "button" in the "Edit competency" "dialogue"
    And "Edit competency" "dialogue" should not exist
    # Opened again, the form is what the server has.
    And I click on "[data-action='select'][data-idnumber='TB']" "css_element"
    And I click on "[data-action='edit']" "css_element"
    And I expand all fieldsets
    And I should see "4.62:1" in the ".local-dimensions-contrast" "css_element"

  Scenario: In the Learning plans tab's dialogue
    Given I click on "Learning plans" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Induction" "button"
    And I click on "Edit" "button" in the "#sticky-footer" "css_element"
    And ".modal.show .modal-form-dialogue" "css_element" should exist
    And I expand all fieldsets
    And I should see "Choose both colours to measure" in the ".local-dimensions-contrast" "css_element"
    When I set the following fields in the "Edit learning plan template" "dialogue" to these values:
      | Background colour | #c98a2b |
      | Text colour       | #ffffff |
    Then I should see "2.93:1" in the ".local-dimensions-contrast" "css_element"
    And I should see "Fail" in the ".local-dimensions-contrast-result" "css_element"
    And I should see "hard to read" in the ".local-dimensions-contrast-result" "css_element"
    And I click on "Apply: change the text colour to #2e2e2e" "button" in the "Edit learning plan template" "dialogue"
    And the field "Text colour" in the "Edit learning plan template" "dialogue" matches value "#2e2e2e"
    And the focused element is "Text colour" "field"
    And I should see "4.62:1" in the ".local-dimensions-contrast" "css_element"
    And I should see "Pass" in the ".local-dimensions-contrast-result" "css_element"
    And I should not see "Suggestions to reach" in the "Edit learning plan template" "dialogue"
    And I click on "Save changes" "button" in the "Edit learning plan template" "dialogue"
    And "Edit learning plan template" "dialogue" should not exist
    # Opened again, the form is what the server has.
    And I click on "Induction" "button"
    And I click on "Edit" "button" in the "#sticky-footer" "css_element"
    And I expand all fieldsets
    And I should see "4.62:1" in the ".local-dimensions-contrast" "css_element"

  Scenario: A colour applied, cleared or mistyped beside its field is the form's own, and asked about before it is lost
    Given I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Twin B" in the ".local-dimensions-hubv2-tree" "css_element"
    And I set the focus on the "Display options" "button"
    And I press the tab key
    And I press the right key
    And I press the alt enter key
    And I expand all fieldsets
    And I set the following fields in the "Edit competency" "dialogue" to these values:
      | Background colour | #1d7a46 |
      | Text colour       | #ffffff |
    And I should see "5.35:1" in the ".local-dimensions-contrast" "css_element"
    And I should see "easy to read for most people" in the ".local-dimensions-contrast-result" "css_element"
    # What is no colour is said at its field and in the panel, which then has nothing to measure.
    When I set the field "Background colour" in the "Edit competency" "dialogue" to "green"
    Then I should see "Use a code such as #1d7a46" in the "Edit competency" "dialogue"
    And I should see "The background colour is not a valid code" in the ".local-dimensions-contrast" "css_element"
    And I should not see "5.35:1" in the ".local-dimensions-contrast" "css_element"
    And I click on "Clear the background colour" "button" in the "Edit competency" "dialogue"
    And the field "Background colour" in the "Edit competency" "dialogue" matches value ""
    And the focused element is "Background colour" "field"
    And I should not see "Use a code such as #1d7a46" in the "Edit competency" "dialogue"
    And I should see "Choose both colours to measure" in the ".local-dimensions-contrast" "css_element"
    And I click on "Cancel" "button" in the "Edit competency" "dialogue"
    And I should see "What you changed here has not been saved." in the "Close without saving?" "dialogue"

  Scenario: On a phone's width the panel is right under the colours and a suggestion is within reach
    Given I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Twin B" in the ".local-dimensions-hubv2-tree" "css_element"
    And I change window size to "375x700"
    And I set the focus on the "Display options" "button"
    And I press the tab key
    And I press the right key
    And I press the alt enter key
    And I expand all fieldsets
    And ".local-dimensions-contrast" "css_element" should appear after "Text colour" "field"
    And ".local-dimensions-contrast" "css_element" should appear before "Tag 1" "field"
    When I set the following fields in the "Edit competency" "dialogue" to these values:
      | Background colour | #c98a2b |
      | Text colour       | #ffffff |
    And I click on "Apply: change the background colour to #9b6b21" "button" in the "Edit competency" "dialogue"
    Then the field "Background colour" in the "Edit competency" "dialogue" matches value "#9b6b21"
