@local @local_dimensions @javascript
Feature: Read a framework through the Competency hub's lenses and check its structure
  In order to see how a competency framework is used, ruled and built
  As an administrator
  I need lenses that answer one question in words on the map, a list of what each is about, and a checker that leads to each finding

  Background:
    Given the following config values are set as admin:
      | enabled | 1 | core_competency |
    And the following "courses" exist:
      | fullname      | shortname |
      | Linked course | LC1       |
    And the following "core_competency > frameworks" exist:
      | shortname       | idnumber |
      | Behat framework | BF1      |
    And the following "core_competency > competencies" exist:
      | shortname | idnumber | competencyframework | ruletype                            | ruleoutcome |
      | Domain A  | DA       | BF1                 | core_competency\competency_rule_all | 1           |
    And the following "core_competency > competencies" exist:
      | shortname   | idnumber | competencyframework | parent |
      | Leaf A1     | LA1      | BF1                 | DA     |
      | Linked leaf | LL       | BF1                 | DA     |
    And the following "core_competency > competencies" exist:
      | shortname   | idnumber | competencyframework |
      | Unused leaf | UL       | BF1                 |
    # A description of markup alone says nothing: the checker counts it as empty.
    And the following "core_competency > competencies" exist:
      | shortname | idnumber | competencyframework | description |
      | Bare leaf | BL       | BF1                 | <p></p>     |
    And the following "core_competency > course_competencies" exist:
      | course | competency |
      | LC1    | LL         |
    # Wide enough for the legend to be open on the map beside the tree and the panel.
    And I change window size to "1600x1000"
    And I log in as "admin"
    And I visit "/local/dimensions/central.php"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"

  Scenario: The Usage lens says "Not used" on a competency no course uses, and the count on one a course uses
    When I click on ".local-dimensions-hubv2-lensbtn" "css_element"
    And I click on "//*[@role='menu'][@aria-label='Lens']//button[@role='menuitemradio'][normalize-space(.)='Usage']" "xpath_element"
    Then I should see "Lens: usage" in the ".local-dimensions-hubv2-lensbtn" "css_element"
    And I should see "Not used" in the "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Unused leaf,')]" "xpath_element"
    And the "aria-label" attribute of "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Unused leaf,')]" "xpath_element" should contain "not used"
    # Its legend stands on the map, called after what is counted.
    And I should see "Courses" in the ".local-dimensions-hubv2-canvas .local-dimensions-hubv2-legend" "css_element"
    And I should see "6 or more" in the ".local-dimensions-hubv2-canvas .local-dimensions-hubv2-legend" "css_element"
    And ".local-dimensions-hubv2-outline .local-dimensions-hubv2-legend" "css_element" should not exist
    # The list of the unused ones, in words, is one press away, and closing it gives its button the focus back.
    And "[data-region='lens']" "css_element" should not exist
    And I click on "List the unused competencies" "button"
    And I should see "Unused leaf" in the "[data-region='lens']" "css_element"
    And I click on "Close the list" "button"
    And "[data-region='lens']" "css_element" should not exist
    And the focused element is "List the unused competencies" "button"
    # A competency a course uses shows its count, once its branch is open. Selecting it in the tree brings its card into sight.
    And I click on "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain A']]//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-otoggle-on ')]" "xpath_element"
    And I click on "//li[@role='treeitem']//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Linked leaf']" "xpath_element"
    And I should see "1 course" in the "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Linked leaf,')]" "xpath_element"
    # The lens is kept in the address.
    And I reload the page
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    And I should see "Lens: usage" in the ".local-dimensions-hubv2-lensbtn" "css_element"

  Scenario: A measure turns the Usage lens on with it, and the legend is called after it
    When I click on ".local-dimensions-hubv2-lensbtn" "css_element"
    And I click on "//*[@role='menu'][@aria-label='Lens']//button[@role='menuitemradio'][normalize-space(.)='Activities']" "xpath_element"
    Then I should see "Lens: usage" in the ".local-dimensions-hubv2-lensbtn" "css_element"
    And I should see "Activities" in the ".local-dimensions-hubv2-canvas .local-dimensions-hubv2-legend" "css_element"

  Scenario: The lens's menu is walked with the keyboard, opens on the lens in force and gives its button the focus back
    Given I set the focus on the "Lens" "button"
    When I press the down key
    Then the focused element is "//button[@role='menuitemradio'][normalize-space(.)='None']" "xpath_element"
    And I press the down key
    And I press the enter key
    And I should see "Lens: usage" in the ".local-dimensions-hubv2-lensbtn" "css_element"
    And the focused element is ".local-dimensions-hubv2-lensbtn" "css_element"
    And I press the down key
    And the focused element is "//button[@role='menuitemradio'][normalize-space(.)='Usage']" "xpath_element"
    And I press the escape key
    And "[role='menu'][aria-label='Lens']" "css_element" should not exist
    And the focused element is ".local-dimensions-hubv2-lensbtn" "css_element"

  Scenario: A saved lens survives a later display choice and a visit whose address names no lens
    When I click on ".local-dimensions-hubv2-lensbtn" "css_element"
    And I click on "//*[@role='menu'][@aria-label='Lens']//button[@role='menuitemradio'][normalize-space(.)='Usage']" "xpath_element"
    Then I should see "Lens: usage" in the ".local-dimensions-hubv2-lensbtn" "css_element"
    # A display save that carries no lens: the server keeps the stored one, and must not refuse the save.
    When I click on "Outline" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    Then the "aria-pressed" attribute of ".local-dimensions-central-viewswitch [data-view='outline']" "css_element" should contain "true"
    # With the tree alone the legend stands at its foot.
    And I should see "Courses" in the ".local-dimensions-hubv2-outline .local-dimensions-hubv2-legend" "css_element"
    And I should not see "Connection lost"
    When I visit "/local/dimensions/central.php"
    Then I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    And the "aria-pressed" attribute of ".local-dimensions-central-viewswitch [data-view='outline']" "css_element" should contain "true"
    When I click on "Both" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    Then I should see "Lens: usage" in the ".local-dimensions-hubv2-lensbtn" "css_element"

  Scenario: The Rules lens names the rule on a parent, on the map and in its list, which is left and come back to
    When I click on ".local-dimensions-hubv2-lensbtn" "css_element"
    And I click on "//*[@role='menu'][@aria-label='Lens']//button[@role='menuitemradio'][normalize-space(.)='Rules']" "xpath_element"
    Then I should see "All children" in the "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Domain A,')]" "xpath_element"
    And I should see "Counts for a rule" in the ".local-dimensions-hubv2-canvas .local-dimensions-hubv2-legend" "css_element"
    When I click on "List the rules" "button"
    Then the focused element is "[data-region='lens'] h4" "css_element"
    And I should see "Domain A" in the "[data-region='lens']" "css_element"
    And I should see "All children are complete" in the "[data-region='lens']" "css_element"
    And "Set the rule…" "button" should not exist in the "[data-region='lens']" "css_element"
    # A name leads to its competency, which the panel describes, with the way back to that name.
    When I click on "Domain A" "button" in the "[data-region='lens']" "css_element"
    Then I should see "Domain A" in the "aside.local-dimensions-hubv2-panel h3" "css_element"
    And I should see "How it is completed" in the "aside.local-dimensions-hubv2-panel" "css_element"
    And "[data-region='lens']" "css_element" should not exist
    When I click on "Back to the list" "button"
    Then the focused element is "//*[@data-region='lens']//button[starts-with(normalize-space(.), 'Domain A')]" "xpath_element"
    # The legend's button goes back to the same place while there is a way back.
    When I click on "Domain A" "button" in the "[data-region='lens']" "css_element"
    And I should see "How it is completed" in the "aside.local-dimensions-hubv2-panel" "css_element"
    And I click on "List the rules" "button"
    Then the focused element is "//*[@data-region='lens']//button[starts-with(normalize-space(.), 'Domain A')]" "xpath_element"
    # What is selected anywhere else is what the panel describes, and there is no way back to the list then.
    When I click on "//li[@role='treeitem']//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Unused leaf']" "xpath_element"
    Then I should see "Unused leaf" in the "aside.local-dimensions-hubv2-panel h3" "css_element"
    And "[data-region='lens']" "css_element" should not exist
    And "Back to the list" "button" should not exist
    # Without a lens there is no word of the rule on the card, and no list.
    When I click on "List the rules" "button"
    And I click on ".local-dimensions-hubv2-lensbtn" "css_element"
    And I click on "//*[@role='menu'][@aria-label='Lens']//button[@role='menuitemradio'][normalize-space(.)='None']" "xpath_element"
    Then "[data-region='lens']" "css_element" should not exist
    And I should see "Unused leaf" in the "aside.local-dimensions-hubv2-panel h3" "css_element"
    And I should not see "All children" in the ".local-dimensions-hubv2-canvas" "css_element"

  Scenario: "Check" leads to the competency of a finding in both panes, and has a way back
    When I click on "Check" "button" in the ".local-dimensions-hubv2-bar" "css_element"
    Then I should see "5 findings" in the "[data-region='checker']" "css_element"
    # A part for each kind, the first open: its findings by branch, and what mends one in the competency's own menu.
    And I should see "Domain A · 2" in the "[data-part='unused']" "css_element"
    And I should see "use “Link courses and activities…” in its menu" in the "[data-part='unused']" "css_element"
    And I should not see "Bare leaf" in the "[data-part='description_empty']" "css_element"
    When I click on "No description" "button" in the "[data-region='checker']" "css_element"
    And I click on "//*[@data-region='checker']//*[@data-part='description_empty']//li//button[starts-with(normalize-space(.), 'Bare leaf')]" "xpath_element"
    Then the "aria-current" attribute of "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Bare leaf']]" "xpath_element" should contain "true"
    And the "aria-current" attribute of "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Bare leaf,')]" "xpath_element" should contain "true"
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Bare leaf']]" "xpath_element"
    # The checker stays open on it.
    And the "aria-current" attribute of "//*[@data-region='checker']//*[@data-part='description_empty']//li//button[starts-with(normalize-space(.), 'Bare leaf')]" "xpath_element" should contain "true"
    # Another competency is described, with the way back over its name, to where the list was left.
    When I click on "//li[@role='treeitem']//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Unused leaf']" "xpath_element"
    Then I should see "Unused leaf" in the "aside.local-dimensions-hubv2-panel h3" "css_element"
    When I click on "Back to the 5 findings" "button"
    Then the focused element is "//*[@data-region='checker']//*[@data-part='description_empty']//li//button[starts-with(normalize-space(.), 'Bare leaf')]" "xpath_element"
    # Its close button ends it: what is selected is described, and nothing leads back.
    When I click on "Close the check" "button" in the "[data-region='checker']" "css_element"
    Then "[data-region='checker']" "css_element" should not exist
    And I should see "Unused leaf" in the "aside.local-dimensions-hubv2-panel h3" "css_element"
    And "Back to the 5 findings" "button" should not exist

  Scenario: The findings are walked and one is mended by keyboard alone
    Given I click on "//li[@role='treeitem']//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Unused leaf']" "xpath_element"
    # Back from the first finding is the last one.
    When I press Shift+F8
    Then I should see "Finding 5 of 5: No description, Bare leaf" in the ".local-dimensions-hubv2-layout > [aria-live='polite']" "css_element"
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Bare leaf']]" "xpath_element"
    When I press Shift+F10
    And I press the enter key
    And I set the field "Description" in the "Edit competency" "dialogue" to "Says what is expected."
    And I click on "Save changes" "button" in the "Edit competency" "dialogue"
    Then "Edit competency" "dialogue" should not exist
    # The list is read again and stays open, with nothing chosen in the place of the one mended.
    And I should see "4 findings" in the "[data-region='checker']" "css_element"
    And "[data-part='description_empty']" "css_element" should not exist
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Bare leaf']]" "xpath_element"
    # The walk goes on from there: after the last, the first.
    When I press F8
    Then I should see "Finding 1 of 4: Not used, Domain A" in the ".local-dimensions-hubv2-layout > [aria-live='polite']" "css_element"
    And the focused element is "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain A']]" "xpath_element"
    # From the tree back to the finding, through the commands.
    When I press the ctrl k key
    And I type "Back to the findings"
    And I press the enter key
    Then the focused element is "//*[@data-region='checker']//*[@data-part='unused']//li//button[starts-with(normalize-space(.), 'Domain A')]" "xpath_element"
