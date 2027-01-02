@local @local_dimensions @javascript
Feature: Drag a competency to another place of a learning plan template in the Competency hub
  In order to put a template's competencies in the order the plan follows
  As whoever manages the template
  I need to take a competency by its row and let it go between two others

  Background:
    Given the following config values are set as admin:
      | enabled | 1 | core_competency |
    And the following "core_competency > frameworks" exist:
      | shortname       | idnumber |
      | Behat framework | BF1      |
    And the following "core_competency > competencies" exist:
      | shortname        | idnumber | competencyframework |
      | Alpha competency | AC1      | BF1                 |
      | Beta competency  | BC2      | BF1                 |
      | Gamma competency | GC3      | BF1                 |
    And the following "core_competency > templates" exist:
      | shortname   |
      | Skills plan |
    And the following "core_competency > template_competencies" exist:
      | template    | competency |
      | Skills plan | AC1        |
      | Skills plan | BC2        |
      | Skills plan | GC3        |
    # Every row has to be in the window, since the mouse goes from one to another, and the panel is there from some width on.
    And I change window size to "1800x1000"
    And I log in as "admin"
    And I visit "/local/dimensions/central.php?tab=plans"
    And I should see "Gamma competency" in the "section[data-region='template']" "css_element"

  Scenario: A competency let go of between two others is stored there
    When I drag the template competency "Alpha competency" over the "bottom" of "Beta competency"
    Then I should see "Position 2 of 3" in the "[data-region='drag-layer']" "css_element"
    And I let go of the competency row
    And "[data-region='drag-layer']" "css_element" should not exist
    And I should see "“Alpha competency” is now 2 of 3." in the ".local-dimensions-plans > [aria-live='polite']" "css_element"
    And the focused element is "//div[@role='treeitem'][@aria-posinset='2'][.//span[.='Alpha competency']]" "xpath_element"
    # And upwards, over the first one.
    When I drag the template competency "Gamma competency" over the "top" of "Beta competency"
    Then I should see "Position 1 of 3" in the "[data-region='drag-layer']" "css_element"
    And I let go of the competency row
    And I should see "“Gamma competency” is now 1 of 3." in the ".local-dimensions-plans > [aria-live='polite']" "css_element"
    And I reload the page
    And "//div[@role='treeitem'][@aria-posinset='1'][.//span[.='Gamma competency']]" "xpath_element" should exist
    And "//div[@role='treeitem'][@aria-posinset='2'][.//span[.='Beta competency']]" "xpath_element" should exist
    And "//div[@role='treeitem'][@aria-posinset='3'][.//span[.='Alpha competency']]" "xpath_element" should exist

  Scenario: A press that trembles shows the competency and moves nothing
    When I press the template competency "Beta competency" with a trembling hand
    Then I should see "Beta competency" in the "[data-region='panel'] h3" "css_element"
    And I reload the page
    And "//div[@role='treeitem'][@aria-posinset='2'][.//span[.='Beta competency']]" "xpath_element" should exist
