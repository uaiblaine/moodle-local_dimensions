@local @local_dimensions @javascript
Feature: See a competency's related competencies in the Competency hub
  In order to connect competencies within a framework
  As an administrator
  I need to open the Related competencies modal and see the current relations

  Background:
    Given the following config values are set as admin:
      | enabled | 1 | core_competency |
    And the following "core_competency > frameworks" exist:
      | shortname       | idnumber |
      | Behat framework | BF1      |
    And the following "core_competency > competencies" exist:
      | shortname        | idnumber | competencyframework |
      | Alpha competency | AC1      | BF1                 |
      | Bravo competency | BC1      | BF1                 |
    And the following "core_competency > related_competencies" exist:
      | competency | relatedcompetency |
      | AC1        | BC1               |
    And I log in as "admin"

  Scenario: A competency's menu opens the Related competencies dialogue, which has the one it is related to
    When I visit "/local/dimensions/central.php"
    And I click on "//li[@role='treeitem'][.//span[contains(concat(' ', @class, ' '), ' local-dimensions-hubv2-oname ')][.='Alpha competency']]" "xpath_element"
    And I press Shift+F10
    And I click on "//*[@role='menu'][@aria-label='Actions of Alpha competency']//button[@role='menuitem'][starts-with(normalize-space(.), 'Relate to other competencies')]" "xpath_element"
    Then I should see "Bravo competency" in the ".modal.show .local-dimensions-central-related" "css_element"
