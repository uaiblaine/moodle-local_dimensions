@local @local_dimensions @javascript
Feature: Arrange the Competency hub's map as a board, a column for each domain
  In order to see a whole competency framework at once
  As anybody who opens it
  I need a map that shows what is under each domain with nothing to open first, chosen by one button and kept for my next visit

  Background:
    Given the following config values are set as admin:
      | enabled | 1 | core_competency |
    And the following "core_competency > frameworks" exist:
      | shortname       | idnumber |
      | Behat framework | BF1      |
    # Domain B has nothing under it: its column is its own card.
    And the following "core_competency > competencies" exist:
      | shortname | idnumber | competencyframework |
      | Domain A  | DA       | BF1                 |
      | Domain B  | DB       | BF1                 |
    And the following "core_competency > competencies" exist:
      | shortname | idnumber | competencyframework | parent |
      | Leaf A1   | LA1      | BF1                 | DA     |
      | Leaf A2   | LA2      | BF1                 | DA     |
    And the following "core_competency > competencies" exist:
      | shortname | idnumber | competencyframework | parent |
      | Part A1a  | PA1a     | BF1                 | LA1    |
    And I change window size to "1600x1000"
    And I log in as "admin"
    And I visit "/local/dimensions/central.php"

  Scenario: The board shows what the tree has closed and leaves the tree as it is, until a competency on it is selected
    Given I click on "Both" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Domain A" in the ".local-dimensions-hubv2-canvas" "css_element"
    And I should not see "Part A1a" in the ".local-dimensions-hubv2-canvas" "css_element"
    When I click on "Map arrangement: Columns" "button"
    And I click on "//*[@role='menu'][@aria-label='Map arrangement']//button[@role='menuitemradio'][normalize-space(.)='Board by domain']" "xpath_element"
    Then the focused element is "Map arrangement: Board by domain" "button"
    And I should see "Part A1a" in the ".local-dimensions-hubv2-canvas" "css_element"
    And I should see "Leaf A2" in the ".local-dimensions-hubv2-canvas" "css_element"
    # The tree beside it has nothing more open than it had.
    And I should not see "Leaf A1" in the ".local-dimensions-hubv2-tree" "css_element"
    # Selecting one opens the way to it there; its tools are at the map's foot, and not over the rows.
    When I click on "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Part A1a,')]" "xpath_element"
    Then I should see "Part A1a" in the "aside.local-dimensions-hubv2-panel h3" "css_element"
    And I should see "Part A1a" in the ".local-dimensions-hubv2-tree" "css_element"
    And "[role='toolbar']" "css_element" should exist in the ".local-dimensions-hubv2-fartools" "css_element"
    # Back in columns the map draws what the tree has open, the current one with it.
    When I click on "Map arrangement: Board by domain" "button"
    And I click on "//*[@role='menu'][@aria-label='Map arrangement']//button[@role='menuitemradio'][normalize-space(.)='Columns']" "xpath_element"
    Then I should see "Part A1a" in the ".local-dimensions-hubv2-canvas" "css_element"
    And the "aria-current" attribute of "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Part A1a,')]" "xpath_element" should contain "true"

  Scenario: The arrangement is kept for the next visit, and so is the way back
    Given I click on "Map" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Domain A" in the ".local-dimensions-hubv2-canvas" "css_element"
    And I click on "Map arrangement: Columns" "button"
    And I click on "//*[@role='menu'][@aria-label='Map arrangement']//button[@role='menuitemradio'][normalize-space(.)='Board by domain']" "xpath_element"
    And I should see "Part A1a" in the ".local-dimensions-hubv2-canvas" "css_element"
    When I reload the page
    Then I should see "Part A1a" in the ".local-dimensions-hubv2-canvas" "css_element"
    And "Map arrangement: Board by domain" "button" should exist
    # With the map alone nothing on the board opens or closes, so what does that is away.
    When I click on "Map arrangement: Board by domain" "button"
    Then "Expand all" "button" should not exist in the "//*[@role='menu'][@aria-label='Map arrangement']" "xpath_element"
    When I click on "//*[@role='menu'][@aria-label='Map arrangement']//button[@role='menuitemradio'][normalize-space(.)='Columns']" "xpath_element"
    And I click on "Map arrangement: Columns" "button"
    Then "Expand all" "button" should exist in the "//*[@role='menu'][@aria-label='Map arrangement']" "xpath_element"
    When I press the escape key
    And I reload the page
    Then I should see "Domain A" in the ".local-dimensions-hubv2-canvas" "css_element"
    And I should not see "Part A1a" in the ".local-dimensions-hubv2-canvas" "css_element"
    And "Map arrangement: Columns" "button" should exist

  Scenario: The board is chosen and walked by keyboard alone
    Given I click on "Map" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Domain A" in the ".local-dimensions-hubv2-canvas" "css_element"
    And I set the focus on the "Expand the workspace" "button"
    And I press the tab key
    And I press the tab key
    And the focused element is "Zoom out" "button"
    And I press the end key
    And I press the left key
    And the focused element is "Map arrangement: Columns" "button"
    When I press the down key
    Then the focused element is "//*[@role='menu'][@aria-label='Map arrangement']//button[@role='menuitemradio'][normalize-space(.)='Columns']" "xpath_element"
    When I press the down key
    And I press the enter key
    Then the focused element is "Map arrangement: Board by domain" "button"
    And I should see "Part A1a" in the ".local-dimensions-hubv2-canvas" "css_element"
    # The board is one Tab stop too, entered where the map was.
    When I press the shift tab key
    And I press the home key
    Then the focused element is "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Behat framework,')]" "xpath_element"
    When I press the down key
    Then the focused element is "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Domain A,')]" "xpath_element"
    # Down goes through everything; Page Down goes to the next column.
    When I press the page_down key
    Then the focused element is "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Domain B,')]" "xpath_element"
    When I press the page_up key
    Then the focused element is "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Domain A,')]" "xpath_element"
    When I press the right key
    Then the focused element is "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Leaf A1,')]" "xpath_element"
    When I press the down key
    Then the focused element is "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Part A1a,')]" "xpath_element"
    # Left goes to the parent and closes nothing.
    When I press the left key
    And I press the left key
    Then the focused element is "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Domain A,')]" "xpath_element"
    And I should see "Part A1a" in the ".local-dimensions-hubv2-canvas" "css_element"

  Scenario: Two competencies of different domains are related on the board
    Given I click on "Map" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Domain A" in the ".local-dimensions-hubv2-canvas" "css_element"
    And I click on "Map arrangement: Columns" "button"
    And I click on "//*[@role='menu'][@aria-label='Map arrangement']//button[@role='menuitemradio'][normalize-space(.)='Board by domain']" "xpath_element"
    And I should see "Part A1a" in the ".local-dimensions-hubv2-canvas" "css_element"
    And I click on "Relate competencies" "button" in the ".local-dimensions-hubv2-maptools" "css_element"
    When I drag a line from the card "Part A1a" to the card "Domain B"
    And I let go of the line
    Then I should see "\"Part A1a\" and \"Domain B\" are now related." in the "[data-region='move-toast']" "css_element"
    And I should see "Domain B" in the "[data-region='related']" "css_element"

  Scenario: On a narrow page the arrangement is among the view options
    Given I change viewport size to "375x700"
    And I reload the page
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"
    # With no map drawn there is nothing to arrange.
    And I click on "View options" "button"
    And "Arrangement" "button" should not exist in the "//*[@role='menu'][@aria-label='View options']" "xpath_element"
    And I press the escape key
    When I click on "Map" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I click on "View options" "button"
    And I click on "Arrangement" "button" in the "//*[@role='menu'][@aria-label='View options']" "xpath_element"
    And I click on "//*[@role='menu'][@aria-label='Map arrangement']//button[@role='menuitemradio'][normalize-space(.)='Board by domain']" "xpath_element"
    Then I should see "Domain A" in the ".local-dimensions-hubv2-canvas" "css_element"
    And "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Part A1a,')]" "xpath_element" should exist
    And the focused element is "View options" "button"

  Scenario: One branch stands alone on the map, and every way out of it leads back
    Given I click on "Both" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Domain B" in the ".local-dimensions-hubv2-canvas" "css_element"
    And I set the focus on the "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Domain A,')]" "xpath_element"
    When I press Shift+F10
    And I click on "//*[@role='menu'][@aria-label='Actions of Domain A']//button[@role='menuitem'][normalize-space(.)='Show only this branch']" "xpath_element"
    Then I should see "Only Domain A" in the "[data-region='branch-capsule']" "css_element"
    And I should see "Leaf A1" in the ".local-dimensions-hubv2-canvas" "css_element"
    And I should not see "Domain B" in the ".local-dimensions-hubv2-canvas" "css_element"
    And the focused element is "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Domain A,')]" "xpath_element"
    # The tree beside it is whole, and as it was: the map has the branch open by itself.
    And I should see "Domain B" in the ".local-dimensions-hubv2-tree" "css_element"
    And I should not see "Leaf A1" in the ".local-dimensions-hubv2-tree" "css_element"
    # An Escape ends it, and the focus stays.
    When I press the escape key
    Then I should see "Domain B" in the ".local-dimensions-hubv2-canvas" "css_element"
    And the focused element is "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Domain A,')]" "xpath_element"
    And I should see "Showing the whole structure." in the "[data-region='branch-left']" "css_element"
    When I click on "Show only Domain A again" "button" in the "[data-region='branch-left']" "css_element"
    Then I should see "Only Domain A" in the "[data-region='branch-capsule']" "css_element"
    And I should not see "Domain B" in the ".local-dimensions-hubv2-canvas" "css_element"
    # One selected in it, which the tree had closed, keeps its card in the whole.
    When I click on "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Leaf A2,')]" "xpath_element"
    Then I should see "Leaf A2" in the "aside.local-dimensions-hubv2-panel h3" "css_element"
    And I should see "Leaf A2" in the ".local-dimensions-hubv2-tree" "css_element"
    When I click on "Show the whole structure" "button" in the "[data-region='branch-capsule']" "css_element"
    Then I should see "Domain B" in the ".local-dimensions-hubv2-canvas" "css_element"
    And the focused element is "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Domain A,')]" "xpath_element"
    And the "aria-current" attribute of "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Leaf A2,')]" "xpath_element" should contain "true"

  Scenario: A row of another branch leaves the one that stands alone as it is, and a search hit leads out of it and says so
    Given I click on "Both" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Domain B" in the ".local-dimensions-hubv2-canvas" "css_element"
    And I set the focus on the "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Domain A,')]" "xpath_element"
    And I press Shift+F10
    And I click on "//*[@role='menu'][@aria-label='Actions of Domain A']//button[@role='menuitem'][normalize-space(.)='Show only this branch']" "xpath_element"
    And I should see "Only Domain A" in the "[data-region='branch-capsule']" "css_element"
    When I click on "//li[@role='treeitem']//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain B']" "xpath_element"
    Then I should see "Domain B" in the "aside.local-dimensions-hubv2-panel h3" "css_element"
    And I should see "\"Domain B\" is not in this branch." in the "[data-region='branch-capsule']" "css_element"
    And I should not see "Domain B" in the ".local-dimensions-hubv2-canvas .react-flow" "css_element"
    When I set the focus on the "Search the tree" "field"
    And I type "Domain B"
    And I should see "Domain B" in the ".local-dimensions-hubv2-search-results" "css_element"
    And I press the down key
    And I press the enter key
    Then I should see "Showing the whole structure: \"Domain B\" is not in that branch." in the "[data-region='branch-left']" "css_element"
    And I should see "Domain B" in the ".local-dimensions-hubv2-canvas .react-flow" "css_element"
    And "Show only Domain A again" "button" should exist in the "[data-region='branch-left']" "css_element"

  Scenario: The network has who is related, whatever the tree has open, and is walked along its relations
    Given the following "core_competency > related_competencies" exist:
      | competency | relatedcompetency |
      | LA2        | PA1a              |
    And I reload the page
    And I click on "Both" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Domain B" in the ".local-dimensions-hubv2-canvas" "css_element"
    When I click on "Map arrangement: Columns" "button"
    And I click on "//*[@role='menu'][@aria-label='Map arrangement']//button[@role='menuitemradio'][normalize-space(.)='Network of relations']" "xpath_element"
    Then the focused element is "Map arrangement: Network of relations" "button"
    And I should see "Leaf A2" in the ".local-dimensions-hubv2-canvas" "css_element"
    And I should see "Part A1a" in the ".local-dimensions-hubv2-canvas" "css_element"
    And I should not see "Domain B" in the ".local-dimensions-hubv2-canvas" "css_element"
    # The tree opens nothing for it.
    And I should not see "Leaf A2" in the ".local-dimensions-hubv2-tree" "css_element"
    # Each side of the keyboard follows a relation, and the other one goes back.
    When I set the focus on the "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Leaf A2,')]" "xpath_element"
    And I press the home key
    Then the focused element is "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Part A1a,')]" "xpath_element"
    When I press the right key
    Then the focused element is "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Leaf A2,')]" "xpath_element"
    When I press the left key
    Then the focused element is "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Part A1a,')]" "xpath_element"
    # Selecting one the tree had not read opens the way to it there.
    When I press the enter key
    Then I should see "Part A1a" in the "aside.local-dimensions-hubv2-panel h3" "css_element"
    And I should see "Part A1a" in the ".local-dimensions-hubv2-tree" "css_element"
    And the focused element is "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Part A1a,')]" "xpath_element"
    # A row of somebody with no relation leaves the map as it is, which says so; a search hit leads out of it, with the way back.
    When I click on "//li[@role='treeitem']//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Domain B']" "xpath_element"
    Then I should see "\"Domain B\" has no relation, so it is not on the map." in the "[data-region='map-note']" "css_element"
    When I set the focus on the "Search the tree" "field"
    And I type "Domain B"
    And I should see "Domain B" in the ".local-dimensions-hubv2-search-results" "css_element"
    And I press the down key
    And I press the enter key
    Then I should see "Showing \"Columns\": \"Domain B\" has no relation." in the "[data-region='branch-left']" "css_element"
    And I should see "Domain B" in the ".local-dimensions-hubv2-canvas .react-flow" "css_element"
    When I click on "Back to the network" "button" in the "[data-region='branch-left']" "css_element"
    Then I should not see "Domain B" in the ".local-dimensions-hubv2-canvas .react-flow" "css_element"
    And I should see "Leaf A2" in the ".local-dimensions-hubv2-canvas" "css_element"
    # It lasts for the visit: the next one opens as the map was kept.
    When I reload the page
    Then "Map arrangement: Columns" "button" should exist

  Scenario: From the lens of relations the network is one press away, and with nobody related it offers to relate
    Given the following "core_competency > related_competencies" exist:
      | competency | relatedcompetency |
      | LA2        | DB                |
    And I reload the page
    And I click on "Map" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I should see "Domain A" in the ".local-dimensions-hubv2-canvas" "css_element"
    And I click on "Lens" "button"
    And I click on "//*[@role='menu'][@aria-label='Lens']//button[@role='menuitemradio'][normalize-space(.)='Relations']" "xpath_element"
    When I click on "See as a network" "button" in the ".local-dimensions-hubv2-legend" "css_element"
    Then I should see "Leaf A2" in the ".local-dimensions-hubv2-canvas" "css_element"
    And I should not see "Domain A" in the ".local-dimensions-hubv2-canvas .local-dimensions-hubv2-card-title" "css_element"
    And "See as a network" "button" should not exist in the ".local-dimensions-hubv2-legend" "css_element"
    And the focused element is "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')]" "xpath_element"
    # The last relation undone takes both away, and what can be done about it has the focus.
    When I press the enter key
    And I should see "Domain B" in the "[data-region='related']" "css_element"
    And I press the relation line between "Leaf A2" and "Domain B" on the map
    And I click on "Undo relation" "button"
    Then I should see "No competency is related to another yet." in the "[data-region='network-state']" "css_element"
    When I click on "Relate competencies" "button" in the "[data-region='network-state']" "css_element"
    Then "[data-region='link-capsule']" "css_element" should exist
    And I should see "Domain A" in the ".local-dimensions-hubv2-canvas" "css_element"
    And "Map arrangement: Columns" "button" should exist

  Scenario: Whoever may only view competencies has one branch alone and the network by the commands, and nothing to relate with
    Given the following "categories" exist:
      | name        | idnumber |
      | Engineering | ENG      |
    And the following "users" exist:
      | username | firstname | lastname |
      | reader   | Rea       | Der      |
    And the following "local_dimensions > frameworks" exist:
      | shortname         | idnumber | category |
      | Reading framework | BF2      | ENG      |
    And the following "core_competency > competencies" exist:
      | shortname | idnumber | competencyframework |
      | Topic A   | TA       | BF2                 |
      | Topic B   | TB       | BF2                 |
    And the following "core_competency > competencies" exist:
      | shortname | idnumber | competencyframework | parent |
      | Topic A1  | TA1      | BF2                 | TA     |
    And I log out
    And I am on the "ENG" "local_dimensions > Competency hub" page logged in as "reader"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Map" "button" in the ".local-dimensions-central-viewswitch" "css_element"
    And I click on "//div[contains(concat(' ', @class, ' '), ' react-flow__node ')][starts-with(@aria-label, 'Topic A,')]" "xpath_element"
    And I should see "Topic A" in the "aside.local-dimensions-hubv2-panel h3" "css_element"
    When I press the ctrl k key
    And I click on "//*[@role='option'][contains(normalize-space(.), 'Show only this branch')]" "xpath_element"
    Then I should see "Only Topic A" in the "[data-region='branch-capsule']" "css_element"
    And I should not see "Topic B" in the ".local-dimensions-hubv2-canvas" "css_element"
    When I press the escape key
    Then I should see "Topic B" in the ".local-dimensions-hubv2-canvas" "css_element"
    When I press the ctrl k key
    And I click on "//*[@role='option'][contains(normalize-space(.), 'Arrangement: network of relations')]" "xpath_element"
    Then I should see "No competency is related to another yet." in the "[data-region='network-state']" "css_element"
    And "Relate competencies" "button" should not exist in the ".local-dimensions-hubv2-canvas" "css_element"
