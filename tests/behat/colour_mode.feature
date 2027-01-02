@local @local_dimensions @javascript
Feature: The plugin's colours follow the host page and nothing else
  In order that a learner never sees a dark panel on a light page
  As a site administrator
  The plugin's surfaces must track the host, and only the host

  # The first three scenarios assert a relative invariant (the plugin surface equals the page
  # surface), so they hold on every supported branch with no skip and no branch tag. Only the last
  # needs a real dark palette, and it detects one at runtime rather than from the version number.
  #
  # These scenarios do not prove that styles.css carries no prefers-color-scheme block: headless
  # Chrome reports light, so such a scenario would pass vacuously.
  # colour_tokens_test::test_no_prefers_color_scheme_block covers it instead.

  # themedesignermode is on because Behat saves the compiled theme CSS when the site is initialised
  # and restores it before every JavaScript scenario (behat_util::restore_saved_themes()), so
  # without it these scenarios would read styles.css as it was at Behat init rather than the file
  # in the tree. Designer mode compiles the CSS per request.
  Background:
    Given the following config values are set as admin:
      | enabled          | 1 | core_competency |
      | themedesignermode | 1 |                 |
    And the following "core_competency > frameworks" exist:
      | shortname       | idnumber |
      | Behat framework | BF1      |
    And the following "core_competency > templates" exist:
      | shortname |
      | Induction |
    And I log in as "admin"
    # With less the Learning plans tab hides its panel.
    And I change window size to "1800x1000"

  Scenario: The hub stays light when the host says nothing
    When I visit "/local/dimensions/central.php"
    Then I should see "Behat framework" in the ".local-dimensions-hubv2-tree" "css_element"
    And I remember the page background colour
    And the ".local-dimensions-hubv2-panel" element background should still match the page
    And the "local-dimensions-shadow" colour token should resolve to "rgba(0, 0, 0, 0.1)"

  Scenario: The hub follows the host into dark mode and never diverges from it, in both of its tabs
    When I visit "/local/dimensions/central.php"
    Then I should see "Behat framework" in the ".local-dimensions-hubv2-tree" "css_element"
    And I remember the page background colour
    When the page colour mode is "dark"
    Then the ".local-dimensions-hubv2-panel" element background should still match the page
    When I click on "Learning plans" "link" in the "#dynamictabs-tabs" "css_element"
    Then "Induction" "local_dimensions > Plan template" should exist
    And the ".local-dimensions-plans-work" element background should still match the page
    And the "[data-region='panel']" element background should still match the page

  Scenario: A hub dialogue follows the page into dark mode
    When I visit "/local/dimensions/central.php"
    And I click on "Learning plans" "link" in the "#dynamictabs-tabs" "css_element"
    Then "Induction" "local_dimensions > Plan template" should exist
    And I remember the page background colour
    When the page colour mode is "dark"
    And I click on "List options" "button"
    And I click on "Import…" "button" in the "List options" "local_dimensions > Hub menu"
    And I click on "System" "button" in the "Where does the template live? It cannot be moved later." "local_dimensions > Hub popover"
    Then I should see "CSV file" in the "Import learning plan templates from CSV" "dialogue"
    And the ".modal.show .modal-content" element background should still match the page

  # The star is the control: it keeps its hue in dark mode (Design System D198). Its dark colour is the family
  # theme's --dimensions-favourite, which Boost does not declare, so here it resolves to the light fallback.
  Scenario: The plugin's own decorative tokens flip with the host
    Given the site has a host colour mode
    When I visit "/local/dimensions/central.php"
    Then I should see "Behat framework" in the ".local-dimensions-hubv2-tree" "css_element"
    When the page colour mode is "dark"
    Then the "local-dimensions-shadow" colour token should resolve to "rgba(0, 0, 0, 0.55)"
    And the "local-dimensions-scrim" colour token should resolve to "rgba(29, 33, 37, 0.72)"
    And the "local-dimensions-favourite" colour token should resolve to "#e8590c"

  # Core parses the whole stylesheet for such a page and drops what it cannot read. That its own parser takes every colour of the
  # sheet is colour_tokens_test's; that the page asks for the sheet it makes of them is seen here alone.
  Scenario: The veil and the shadow stay on a page written right to left
    Given the following "language customisations" exist:
      | component       | stringid      | value |
      | core_langconfig | thisdirection | rtl   |
    When I visit "/local/dimensions/central.php"
    Then I should see "Behat framework" in the ".local-dimensions-hubv2-tree" "css_element"
    And "html[dir='rtl']" "css_element" should exist
    And the "local-dimensions-scrim" colour token should resolve to "rgba(255, 255, 255, 0.72)"
    And the "local-dimensions-shadow" colour token should resolve to "rgba(0, 0, 0, 0.1)"
