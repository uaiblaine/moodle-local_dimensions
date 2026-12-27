@local @local_dimensions @javascript @_file_upload
Feature: Import a structure from a file in the Competency hub's workspace
  In order to bring in a structure that was made elsewhere
  As a manager of competencies
  I need the import to say what is wrong with my file, and to show me the structure it made

  Background:
    Given the following config values are set as admin:
      | enabled | 1 | core_competency |
    And the following "categories" exist:
      | name      | idnumber |
      | Elsewhere | ELSE     |
    And the following "core_competency > frameworks" exist:
      | shortname       | idnumber |
      | Behat framework | BF1      |
    And the following "core_competency > competencies" exist:
      | shortname | idnumber | competencyframework |
      | Domain A  | DA       | BF1                 |
    And I log in as "admin"
    And I visit "/local/dimensions/central.php"
    And I should see "Domain A" in the ".local-dimensions-hubv2-tree" "css_element"

  Scenario: A structure is imported from a file and shown, and a scale of its own has its marks in Moodle's dialogue
    Given I click on "Structure: Behat framework" "button"
    And I click on "Import from CSV" "button" in the "[data-region='structure-picker']" "css_element"
    And I upload "local/dimensions/tests/fixtures/structure.csv" file to "CSV file" filemanager
    When I click on "Import" "button" in the "Import structure from CSV" "dialogue"
    Then I should see "Import complete: 3 competencies processed."
    And "Import structure from CSV" "dialogue" should not exist
    And I should see "Imported domain" in the ".local-dimensions-hubv2-tree" "css_element"
    And the focused element is "Structure: Imported structure" "button"
    # Moodle's own dialogue compares the scale by type: over a number it opens without the marks.
    And I click on "//li[@role='treeitem'][.//span[.='Imported skill']]" "xpath_element"
    And I press the alt enter key
    And I click on "Configure scale" "button" in the "Edit competency" "dialogue"
    And I should see "High" in the "Competency scale: Imported skill" "dialogue"
    And "[data-field='tool_lp_scale_default_2'][checked]" "css_element" should exist in the "Competency scale: Imported skill" "dialogue"
    And "[data-field='tool_lp_scale_proficient_2'][checked]" "css_element" should exist in the "Competency scale: Imported skill" "dialogue"
    And "[data-field='tool_lp_scale_proficient_1'][checked]" "css_element" should not exist in the "Competency scale: Imported skill" "dialogue"

  Scenario: A wrong file is said on its field and nothing is imported, and the right one takes its place
    Given I click on "Structure: Behat framework" "button"
    And I click on "Import from CSV" "button" in the "[data-region='structure-picker']" "css_element"
    And I upload "admin/tool/uploadcourse/tests/fixtures/enrolment_role.csv" file to "CSV file" filemanager
    When I click on "Import" "button" in the "Import structure from CSV" "dialogue"
    Then I should see "The CSV has no structure row" in the "Import structure from CSV" "dialogue"
    And the keyboard focus should be inside the "[data-fieldtype='filepicker']" "css_element"
    And "Structure: Behat framework" "button" should exist
    And I upload "local/dimensions/tests/fixtures/structure.csv" file to "CSV file" filemanager
    And I click on "Import" "button" in the "Import structure from CSV" "dialogue"
    And I should see "Import complete: 3 competencies processed."
    And "Structure: Imported structure" "button" should exist

  Scenario: A structure that is already here is refused until the box that updates it is ticked
    Given the following "core_competency > frameworks" exist:
      | shortname     | idnumber |
      | Older version | IMPFW    |
    And I click on "Structure: Behat framework" "button"
    And I click on "Import from CSV" "button" in the "[data-region='structure-picker']" "css_element"
    And I upload "local/dimensions/tests/fixtures/structure.csv" file to "CSV file" filemanager
    When I click on "Import" "button" in the "Import structure from CSV" "dialogue"
    Then I should see "This structure is already here. Tick “Update the existing structure…” to update it" in the "Import structure from CSV" "dialogue"
    And I should not see "What the file leaves empty is erased" in the "Import structure from CSV" "dialogue"
    And I set the field "Update the existing structure with the same ID number" in the "Import structure from CSV" "dialogue" to "1"
    And I should see "What the file leaves empty is erased, rules included." in the "Import structure from CSV" "dialogue"
    And I click on "Import" "button" in the "Import structure from CSV" "dialogue"
    And I should see "Import complete: 3 competencies processed."
    And I should see "Imported domain" in the ".local-dimensions-hubv2-tree" "css_element"
    And I click on "Structure: Imported structure" "button"
    And I should see "Behat framework" in the "[data-region='structure-picker']" "css_element"
    And I should not see "Older version" in the "[data-region='structure-picker']" "css_element"

  Scenario: A context with no structure has its first one imported there
    Given I click on "Context: System. Change" "button"
    And I click on "Elsewhere" "button" in the "[data-region='context-picker']" "css_element"
    And I click on "Import from CSV" "button" in the "[data-region='hub-empty']" "css_element"
    And I upload "local/dimensions/tests/fixtures/structure.csv" file to "CSV file" filemanager
    When I click on "Import" "button" in the "Import structure from CSV" "dialogue"
    Then I should see "Import complete: 3 competencies processed."
    And "[data-region='hub-empty']" "css_element" should not exist
    And "Structure: Imported structure" "button" should exist
    And "Context: Elsewhere. Change" "button" should exist
    And I should see "Imported domain" in the ".local-dimensions-hubv2-tree" "css_element"
