@local @local_dimensions @javascript
Feature: The Competency hub remembers the last visited tab
  In order to resume where I left off
  As a competency manager
  I need the hub to reopen on the tab I last used

  Background:
    Given the following config values are set as admin:
      | enabled | 1 | core_competency |
    And I log in as "admin"

  Scenario: Reloading the hub restores the last active tab
    When I visit "/local/dimensions/central.php"
    And I click on "Learning plans" "link" in the "#dynamictabs-tabs" "css_element"
    Then I should see "No plan template yet"
    When I visit "/local/dimensions/central.php"
    Then I should see "No plan template yet"
