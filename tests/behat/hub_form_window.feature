@local @local_dimensions @javascript @editor_tiny @_file_upload
Feature: Edit a competency in the workspace's window
  In order to edit a competency without leaving the tree or losing what I typed
  As a manager of the framework's competencies
  I need Moodle's own form, with the editor, the files and the fields my site added, in a window that keeps it safe

  Background:
    Given the following config values are set as admin:
      | enabled | 1 | core_competency |
    And the following "core_competency > frameworks" exist:
      | shortname       | idnumber |
      | Behat framework | BF1      |
    And the following "core_competency > competencies" exist:
      | shortname | idnumber | competencyframework | ruletype                            | ruleoutcome |
      | Domain A  | DA       | BF1                 | core_competency\competency_rule_all | 1           |
    # Without a description of its own a competency gets one from core's generator, and the editor would open on it.
    And the following "core_competency > competencies" exist:
      | shortname | idnumber | competencyframework | description |
      | Twin B    | TB       | BF1                 |             |
      | Twin C    | TC       | BF1                 |             |
    And the following "core_competency > competencies" exist:
      | shortname | idnumber | competencyframework | parent |
      | Leaf A1   | LA1      | BF1                 | DA     |
    # Of the field types core has, the plugin's code names neither "date" nor "number".
    And the following "custom field categories" exist:
      | name        | component        | area       | itemid |
      | Site fields | local_dimensions | competency | 0      |
    And the following "custom fields" exist:
      | name        | category    | type | shortname  |
      | Review date | Site fields | date | reviewdate |
    And I log in as "admin"
    And I visit "/local/dimensions/central.php"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Twin B" in the ".local-dimensions-hubv2-tree" "css_element"
    # The keyboard's way to the row of Twin B: into the tree, to its first child, to the next one.
    And I set the focus on the "Display options" "button"
    And I press the tab key
    And I press the right key
    And I press the down key
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Twin B']]" "xpath_element"

  Scenario: The editor's own windows open over the form's window, take the focus and give it back to the editor
    Given I press the alt enter key
    And the keyboard focus should be inside the "Edit competency" "dialogue"
    And I switch to the "Description" TinyMCE editor iframe
    And I click on "body" "css_element"
    And I switch to the main frame
    # One that Moodle draws: the link's.
    When I click on the "Link" button for the "Description" TinyMCE editor
    Then the keyboard focus should be inside the "Create link" "dialogue"
    And I press the escape key
    And "Create link" "dialogue" should not exist
    # Escape closed that window alone, and nothing was asked.
    And "Edit competency" "dialogue" should exist
    And "Close without saving?" "dialogue" should not exist
    And I switch to the "Description" TinyMCE editor iframe
    And the focused element is "body" "css_element"
    And I switch to the main frame
    And the keyboard focus should be inside the "Edit competency" "dialogue"
    # What it writes reaches the form.
    And I click on the "Link" button for the "Description" TinyMCE editor
    And I set the field "Text to display" in the "Create link" "dialogue" to "Handbook"
    And I set the field "Enter a URL" in the "Create link" "dialogue" to "https://example.com/handbook"
    And I click on "Create link" "button" in the "Create link" "dialogue"
    And the field "Description" matches value "<p><a href=\"https://example.com/handbook\">Handbook</a></p>"
    # One that the editor draws itself: its help.
    And I click on the "Help > Help" menu item for the "Description" TinyMCE editor
    And the keyboard focus should be inside the ".tox-dialog" "css_element"
    And I press the escape key
    And ".tox-dialog" "css_element" should not exist
    And "Edit competency" "dialogue" should exist
    And "Close without saving?" "dialogue" should not exist
    And I switch to the "Description" TinyMCE editor iframe
    And the focused element is "body" "css_element"
    And I switch to the main frame

  Scenario: The file picker opens over the form's window, takes the focus and gives it back to the button that opened it
    Given I press the alt enter key
    And I expand all fieldsets
    When I click on "Add..." "button" in the "//fieldset[legend[normalize-space(.)='Card image']]" "xpath_element"
    Then "File picker" "dialogue" should exist
    And the keyboard focus should be inside the "File picker" "dialogue"
    And I click on "Close" "button" in the "File picker" "dialogue"
    And "File picker" "dialogue" should not exist
    And the focused element is "Add..." "button" in the "//fieldset[legend[normalize-space(.)='Card image']]" "xpath_element"
    And "Edit competency" "dialogue" should exist
    # Nothing was chosen, so nothing would be lost.
    And I click on "Cancel" "button" in the "Edit competency" "dialogue"
    And "Close without saving?" "dialogue" should not exist
    And "Edit competency" "dialogue" should not exist
    # A file chosen is something to lose.
    And I press the alt enter key
    And I expand all fieldsets
    And I upload "lib/tests/fixtures/gd-logo.png" file to "Card image" filemanager
    And "Edit competency" "dialogue" should exist
    And I should see "gd-logo.png" in the "Edit competency" "dialogue"
    And I click on "Cancel" "button" in the "Edit competency" "dialogue"
    And "Close without saving?" "dialogue" should exist

  Scenario: Closing an untouched form asks nothing, and the focus goes back to its row
    Given I press the alt enter key
    # Looking into the editor and leaving it changes nothing.
    And I switch to the "Description" TinyMCE editor iframe
    And I click on "body" "css_element"
    And I switch to the main frame
    And I set the focus on the "Short name" "field"
    When I press the escape key
    Then "Edit competency" "dialogue" should not exist
    And "Close without saving?" "dialogue" should not exist
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Twin B']]" "xpath_element"
    And I press the alt enter key
    And I click on "Close" "button" in the "Edit competency" "dialogue"
    And "Edit competency" "dialogue" should not exist
    And "Close without saving?" "dialogue" should not exist
    And I press the alt enter key
    And I click on "Cancel" "button" in the "Edit competency" "dialogue"
    And "Edit competency" "dialogue" should not exist
    And "Close without saving?" "dialogue" should not exist
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Twin B']]" "xpath_element"

  Scenario: Closing with something typed asks first, by Escape, by the cross and by Cancel, and saving asks nothing
    Given I press the alt enter key
    # Escape is pressed in the field itself, before it has reported any change.
    And I set the focus on the "Short name" "field"
    And I press the end key
    And I type " typed"
    When I press the escape key
    Then I should see "What you changed here has not been saved." in the "Close without saving?" "dialogue"
    And the keyboard focus should be inside the "Close without saving?" "dialogue"
    # The window under it is out of reach, and the keys walk the question alone.
    And the "inert" attribute of ".local-dimensions-hubv2-scrim.moodle-has-zindex" "css_element" should be set
    And I press the shift tab key
    And the focused element is "Discard changes" "button" in the "Close without saving?" "dialogue"
    And I press the tab key
    And the focused element is "Close" "button" in the "Close without saving?" "dialogue"
    # Escape answers no: the form is as it was, and the focus is back where it was.
    And I press the escape key
    And "Close without saving?" "dialogue" should not exist
    And the "inert" attribute of ".local-dimensions-hubv2-scrim.moodle-has-zindex" "css_element" should not be set
    And the field "Short name" in the "Edit competency" "dialogue" matches value "Twin B typed"
    And the focused element is "Short name" "field"
    And I click on "Close" "button" in the "Edit competency" "dialogue"
    And I click on "Cancel" "button" in the "Close without saving?" "dialogue"
    And the field "Short name" in the "Edit competency" "dialogue" matches value "Twin B typed"
    And I click on "Cancel" "button" in the "Edit competency" "dialogue"
    And I click on "Discard changes" "button" in the "Close without saving?" "dialogue"
    And "Edit competency" "dialogue" should not exist
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Twin B']]" "xpath_element"
    # What was written in the editor counts as well, once the editor has lost the focus.
    And I press the alt enter key
    And I switch to the "Description" TinyMCE editor iframe
    And I click on "body" "css_element"
    And I type "Written here"
    And I switch to the main frame
    And I click on "Cancel" "button" in the "Edit competency" "dialogue"
    And I click on "Cancel" "button" in the "Close without saving?" "dialogue"
    # Saved, there is nothing to ask about.
    And I click on "Save changes" "button" in the "Edit competency" "dialogue"
    And "Edit competency" "dialogue" should not exist
    And "Close without saving?" "dialogue" should not exist
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Twin B']]" "xpath_element"
    And I press the alt enter key
    And the field "Description" matches value "<p>Written here</p>"

  Scenario: An error of the server's shows on its field, which takes the focus, and nothing typed is lost
    Given I press the alt enter key
    And I set the following fields in the "Edit competency" "dialogue" to these values:
      | Short name  | Twin B renamed           |
      | ID number   | TC                       |
      | Description | <p>Typed before that</p> |
    When I click on "Save changes" "button" in the "Edit competency" "dialogue"
    Then I should see "This ID number is already in use" in the "Edit competency" "dialogue"
    And the focused element is "ID number" "field"
    And the following fields in the "Edit competency" "dialogue" match these values:
      | Short name  | Twin B renamed           |
      | ID number   | TC                       |
      | Description | <p>Typed before that</p> |
    # The form is a new one, and still not saved.
    And I press the escape key
    And I click on "Cancel" "button" in the "Close without saving?" "dialogue"
    And I set the field "ID number" in the "Edit competency" "dialogue" to "TB2"
    And I click on "Save changes" "button" in the "Edit competency" "dialogue"
    And "Edit competency" "dialogue" should not exist
    And "Close without saving?" "dialogue" should not exist
    And I should see "Twin B renamed" in the ".local-dimensions-hubv2-tree" "css_element"

  Scenario: A form drawn again after a refusal configures its scale and says which rule its save resets
    Given a competency scale "Behat scale" with values "Bad,Good" exists
    And I press the alt enter key
    And I set the following fields in the "Edit competency" "dialogue" to these values:
      | parentid  | Domain A    |
      | ID number | TC          |
      | Scale     | Behat scale |
    And I should see "The rule of \"Domain A\", the new parent, will be erased." in the "[data-region='parent-rule-notice']" "css_element"
    When I click on "Save changes" "button" in the "Edit competency" "dialogue"
    Then I should see "This ID number is already in use" in the "Edit competency" "dialogue"
    And the focused element is "ID number" "field"
    And the field "parentid" in the "Edit competency" "dialogue" matches value "Domain A"
    And I should see "The rule of \"Domain A\", the new parent, will be erased." in the "[data-region='parent-rule-notice']" "css_element"
    # The panel is there, once.
    And ".local-dimensions-contrast" "css_element" should exist in the "Edit competency" "dialogue"
    And "(//section[contains(concat(' ', @class, ' '), ' local-dimensions-contrast ')])[2]" "xpath_element" should not exist
    # One press opens one dialogue: closed, no second one is behind it.
    And I click on "Configure scale" "button" in the "Edit competency" "dialogue"
    And I should see "Scale value" in the "Behat scale" "dialogue"
    And I click on "Cancel" "button" in the "Behat scale" "dialogue"
    And "Behat scale" "dialogue" should not exist
    And the focused element is "Configure scale" "button" in the "Edit competency" "dialogue"

  Scenario: A field of a type the plugin does not know is drawn in the window and saved
    Given I press the alt enter key
    And I expand all fieldsets
    And I should see "Review date" in the "Edit competency" "dialogue"
    When I set the following fields in the "Edit competency" "dialogue" to these values:
      | customfield_reviewdate[enabled] | 1     |
      | customfield_reviewdate[day]     | 15    |
      | customfield_reviewdate[month]   | March |
      | customfield_reviewdate[year]    | 2027  |
      | customfield_reviewdate[hour]    | 10    |
      | customfield_reviewdate[minute]  | 30    |
    And I click on "Save changes" "button" in the "Edit competency" "dialogue"
    And "Edit competency" "dialogue" should not exist
    # Opened again, the form is what the server has.
    And I press the alt enter key
    And I expand all fieldsets
    Then the following fields in the "Edit competency" "dialogue" match these values:
      | customfield_reviewdate[enabled] | 1     |
      | customfield_reviewdate[day]     | 15    |
      | customfield_reviewdate[month]   | March |
      | customfield_reviewdate[year]    | 2027  |
      | customfield_reviewdate[hour]    | 10    |
      | customfield_reviewdate[minute]  | 30    |

  Scenario: A day picked in the calendar is something to lose, though the calendar reports no change
    Given I press the alt enter key
    And I expand all fieldsets
    And I set the following fields in the "Edit competency" "dialogue" to these values:
      | customfield_reviewdate[enabled] | 1     |
      | customfield_reviewdate[day]     | 15    |
      | customfield_reviewdate[month]   | March |
      | customfield_reviewdate[year]    | 2027  |
    And I click on "Save changes" "button" in the "Edit competency" "dialogue"
    And "Edit competency" "dialogue" should not exist
    And I press the alt enter key
    And I expand all fieldsets
    When I click on "Date picker" "button" in the "Edit competency" "dialogue"
    And I click on "//*[@id='dateselector-calendar-panel']//td[contains(concat(' ', @class, ' '), ' yui3-calendar-day ')][normalize-space(.)='20']" "xpath_element"
    And the field "customfield_reviewdate[day]" in the "Edit competency" "dialogue" matches value "20"
    And I click on "Cancel" "button" in the "Edit competency" "dialogue"
    Then I should see "What you changed here has not been saved." in the "Close without saving?" "dialogue"

  Scenario: A dialogue of Moodle's that keeps the focus to itself as it closes gives it back to the button that opened it
    Given a competency scale "Behat scale" with values "Bad,Good" exists
    And I press the alt enter key
    And I set the field "Scale" in the "Edit competency" "dialogue" to "Behat scale"
    When I click on "Configure scale" "button" in the "Edit competency" "dialogue"
    And I should see "Scale value" in the "Behat scale" "dialogue"
    And I click on "Cancel" "button" in the "Behat scale" "dialogue"
    Then the focused element is "Configure scale" "button" in the "Edit competency" "dialogue"
    # The window's keys work again.
    And I press the escape key
    And I should see "What you changed here has not been saved." in the "Close without saving?" "dialogue"

  Scenario: The window keeps the focus and the page behind it still, and says what became of a save
    Given I press the alt enter key
    # From the title backwards: to the last button, and not out of the window.
    When I press the shift tab key
    Then the focused element is "Save changes" "button" in the "Edit competency" "dialogue"
    And "body.local-dimensions-hubv2-held" "css_element" should exist
    And I set the field "Short name" in the "Edit competency" "dialogue" to "Twin B renamed"
    And I click on "Save changes" "button" in the "Edit competency" "dialogue"
    And "Edit competency" "dialogue" should not exist
    And "body.local-dimensions-hubv2-held" "css_element" should not exist
    And I should see "Changes saved" in the ".local-dimensions-hubv2-layout > [aria-live='polite']" "css_element"

  Scenario: A new competency saved under another parent than the one it was asked for is shown there
    Given I press the up key
    And I press the right key
    And I should see "Leaf A1" in the ".local-dimensions-hubv2-tree" "css_element"
    And I hover over the "//li[@role='treeitem'][.//span[.='Twin C']]" "xpath_element" in the ".local-dimensions-hubv2-tree" "css_element"
    When I click on "Add child" "button" in the "//li[@role='treeitem'][.//span[.='Twin C']]" "xpath_element"
    And I set the following fields in the "Add competency" "dialogue" to these values:
      | parentid   | Domain A |
      | Short name | Leaf A2  |
      | ID number  | LA2      |
    And I click on "Save changes" "button" in the "Add competency" "dialogue"
    Then "Add competency" "dialogue" should not exist
    And "//li[@role='treeitem'][.//span[.='Leaf A1']]/following-sibling::li[1][@aria-level='3'][.//span[.='Leaf A2']]" "xpath_element" should exist
    And I should see "Leaf A2" in the "aside.local-dimensions-hubv2-panel h3" "css_element"
    And I should see "\"Leaf A2\" added." in the ".local-dimensions-hubv2-layout > [aria-live='polite']" "css_element"

  Scenario: The window and Moodle's own dialogue, given the same input, leave the same data, custom fields and files
    Given the following "core_competency > templates" exist:
      | shortname |
      | Induction |
    And the following "core_competency > template_competencies" exist:
      | template  | competency |
      | Induction | TC         |
    # Two paragraphs: the editor puts a line end between them, which the two could send differently. The time of the
    # date is given too: left alone, it is the minute each form was opened in.
    And I press the alt enter key
    And the field "ID number" in the "Edit competency" "dialogue" matches value "TB"
    And I expand all fieldsets
    And I set the following fields in the "Edit competency" "dialogue" to these values:
      | Short name                                    | Twin                                     |
      | Description                                   | <p>First line</p><p>Second & last</p>    |
      | customfield_local_dimensions_custombgcolor    | #1d7a46                                  |
      | customfield_local_dimensions_enrollmentfilter | Show only courses with active enrolments |
      | customfield_reviewdate[enabled]               | 1                                        |
      | customfield_reviewdate[day]                   | 15                                       |
      | customfield_reviewdate[month]                 | March                                    |
      | customfield_reviewdate[year]                  | 2027                                     |
      | customfield_reviewdate[hour]                  | 10                                       |
      | customfield_reviewdate[minute]                | 30                                       |
    And I upload "lib/tests/fixtures/gd-logo.png" file to "Card image" filemanager
    And I click on "Save changes" "button" in the "Edit competency" "dialogue"
    And "Edit competency" "dialogue" should not exist
    # The Learning plans tab opens the same form in core_form/modalform.
    When I click on "Learning plans" "link" in the "#dynamictabs-tabs" "css_element"
    And I open the learning plan template "Induction"
    And I hover "Twin C" "local_dimensions > Template competency"
    And I click on "Actions of Twin C" "button" in the "Twin C" "local_dimensions > Template competency"
    And I click on "Edit the competency…" "button" in the "Actions of Twin C" "local_dimensions > Hub menu"
    And ".modal.show .modal-form-dialogue" "css_element" should exist
    And the field "ID number" in the "Edit competency" "dialogue" matches value "TC"
    And I expand all fieldsets
    And I set the following fields in the "Edit competency" "dialogue" to these values:
      | Short name                                    | Twin                                     |
      | Description                                   | <p>First line</p><p>Second & last</p>    |
      | customfield_local_dimensions_custombgcolor    | #1d7a46                                  |
      | customfield_local_dimensions_enrollmentfilter | Show only courses with active enrolments |
      | customfield_reviewdate[enabled]               | 1                                        |
      | customfield_reviewdate[day]                   | 15                                       |
      | customfield_reviewdate[month]                 | March                                    |
      | customfield_reviewdate[year]                  | 2027                                     |
      | customfield_reviewdate[hour]                  | 10                                       |
      | customfield_reviewdate[minute]                | 30                                       |
    And I upload "lib/tests/fixtures/gd-logo.png" file to "Card image" filemanager
    And I click on "Save changes" "button" in the "Edit competency" "dialogue"
    And "Edit competency" "dialogue" should not exist
    Then competencies "TB" and "TC" should hold the same data, custom fields and files

  Scenario: Every way to the form opens the same window, one at a time, and the focus goes back to the item
    # The toolbar's button, which goes with the pointer.
    Given I hover over the "//li[@role='treeitem'][.//span[.='Twin C']]" "xpath_element" in the ".local-dimensions-hubv2-tree" "css_element"
    When I click on "Edit" "button" in the "//li[@role='treeitem'][.//span[.='Twin C']]" "xpath_element"
    Then the field "Short name" in the "Edit competency" "dialogue" matches value "Twin C"
    # The keys are the window's while it is open: no palette, no second window.
    And I press the ctrl k key
    And ".local-dimensions-hubv2-palette" "css_element" should not exist
    And I press the alt enter key
    And "(//div[@role='dialog'][contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-window ')])[2]" "xpath_element" should not exist
    And I press the escape key
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Twin C']]" "xpath_element"
    # The menu.
    And I hover over the "//li[@role='treeitem'][.//span[.='Twin C']]" "xpath_element" in the ".local-dimensions-hubv2-tree" "css_element"
    And I click on "Actions of Twin C" "button"
    And I click on "//*[@role='menu']//button[@role='menuitem'][starts-with(normalize-space(.), 'Edit')]" "xpath_element"
    And the field "Short name" in the "Edit competency" "dialogue" matches value "Twin C"
    And I click on "Cancel" "button" in the "Edit competency" "dialogue"
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Twin C']]" "xpath_element"
    # The command palette, on the selected competency.
    And I press the enter key
    And I press the ctrl k key
    And I click on "//div[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-palette ')]//*[@role='option'][.//span[.='Edit']]" "xpath_element"
    And the field "Short name" in the "Edit competency" "dialogue" matches value "Twin C"
    And I press the escape key
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Twin C']]" "xpath_element"
    # A card of the map.
    And I click on "Map" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I set the focus on the "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Twin C,')]" "xpath_element"
    And I press the alt enter key
    And the field "Short name" in the "Edit competency" "dialogue" matches value "Twin C"
    And I press the escape key
    And the focused element is "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Twin C,')]" "xpath_element"

  Scenario: A new competency under a parent with a rule is asked about before its window, and shown once saved
    Given I press the up key
    And I press the right key
    And I should see "Leaf A1" in the ".local-dimensions-hubv2-tree" "css_element"
    And I hover over the "//li[@role='treeitem'][.//span[.='Domain A']]" "xpath_element" in the ".local-dimensions-hubv2-tree" "css_element"
    When I click on "Add child" "button" in the "//li[@role='treeitem'][.//span[.='Domain A']]" "xpath_element"
    Then I should see "Adding a new competency will remove the rule set on 'Domain A'" in the "Add competency" "dialogue"
    And ".local-dimensions-hubv2-window" "css_element" should not exist
    And I click on "Continue" "button" in the "Add competency" "dialogue"
    And ".local-dimensions-hubv2-window" "css_element" should exist
    And I set the following fields in the "Add competency" "dialogue" to these values:
      | Short name | Leaf A2 |
      | ID number  | LA2     |
    And I click on "Save changes" "button" in the "Add competency" "dialogue"
    And "Add competency" "dialogue" should not exist
    # The branch stays open, with the new competency in it, selected.
    And I should see "Leaf A1" in the ".local-dimensions-hubv2-tree" "css_element"
    And I should see "Leaf A2" in the ".local-dimensions-hubv2-tree" "css_element"
    And I should see "Leaf A2" in the "aside.local-dimensions-hubv2-panel h3" "css_element"

  Scenario: On a phone's width the form scrolls and its buttons stay within reach
    Given I change window size to "375x700"
    And I set the focus on the "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Twin B']]" "xpath_element"
    When I press the alt enter key
    And I expand all fieldsets
    And I set the field "customfield_local_dimensions_custombgcolor" in the "Edit competency" "dialogue" to "#1d7a46"
    # Pressed where it is: at the foot of the window, with the form scrolled far down.
    And I click on "Save changes" "button" in the "Edit competency" "dialogue"
    Then "Edit competency" "dialogue" should not exist
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Twin B']]" "xpath_element"
