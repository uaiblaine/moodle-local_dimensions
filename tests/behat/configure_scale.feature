@local @local_dimensions @javascript
Feature: Configure a competency scale from the Competency hub edit modal
  In order to set up competency scales without leaving the Competency hub
  As an administrator
  I need the "Configure scale" button in the competency edit modal to open the scale dialogue

  Background:
    Given the following config values are set as admin:
      | enabled | 1 | core_competency |
    And a competency scale "Behat scale" with values "Bad,Good" exists
    And the following "core_competency > frameworks" exist:
      | shortname       | idnumber |
      | Behat framework | BF1      |
    And the following "core_competency > competencies" exist:
      | shortname        | idnumber | competencyframework |
      | Behat competency | BC1      | BF1                 |
    And I log in as "admin"

  Scenario: The Configure scale button opens the scale configuration dialogue inside the modal
    When I visit "/local/dimensions/central.php"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    Then I should see "Behat competency"
    When I click on "Behat competency" "button"
    And I click on "[data-action='edit']" "css_element"
    Then I should see "Edit competency"
    When I set the field "Scale" to "Behat scale"
    And I click on "Configure scale" "button"
    Then I should see "Scale value"
    And I should see "Good"

  # Moodle's own dialogue compares the scale by type: over a number it opens without the marks.
  Scenario: A scale stored by a number opens with its marks
    Given competency "BC1" has the scale "Behat scale" stored by a number
    When I visit "/local/dimensions/central.php"
    And I click on "Competencies" "link" in the "#dynamictabs-tabs" "css_element"
    And I click on "Behat competency" "button"
    And I click on "[data-action='edit']" "css_element"
    And I click on "Configure scale" "button" in the "Edit competency" "dialogue"
    Then "[data-field='tool_lp_scale_default_2'][checked]" "css_element" should exist
    And "[data-field='tool_lp_scale_proficient_2'][checked]" "css_element" should exist
    And "[data-field='tool_lp_scale_proficient_1']" "css_element" should exist
    And "[data-field='tool_lp_scale_proficient_1'][checked]" "css_element" should not exist

  Scenario: Edit an existing structure: header shortcut and scale reconfiguration
    When I visit "/local/dimensions/central.php"
    And I click on "Structures" "link"
    Then I should see "Behat framework"
    When I click on "Behat framework" "button"
    And I click on "Edit" "button" in the "#sticky-footer" "css_element"
    Then I should see "Scale" in the "Edit structure" "dialogue"
    And "Open scales page" "link" should exist in the "Edit structure" "dialogue"
    When I click on "Configure scale" "button" in the "Edit structure" "dialogue"
    Then I should see "Proficient" in the "Configure scale" "dialogue"
    When I click on "Save changes" "button" in the "Configure scale" "dialogue"
    Then "//input[@name='scaleconfiguration'][contains(@value, '\"scaleid\":\"')]" "xpath_element" should exist in the "Edit structure" "dialogue"
