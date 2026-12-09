# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: AddScout.spec.js >> GMAG - Scout Report >> Create Scout reports using Excel test data
- Location: tests\AddScout.spec.js:9:7

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByText('Taj project', { exact: true })
Expected: visible
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByText('Taj project', { exact: true }) with timeout 15000ms
  - waiting for getByText('Taj project', { exact: true })
  - Target page, context or browser has been closed

```

```yaml
- dialog:
  - heading "Scout" [level=2]
  - button
  - text: Plan Title *
  - textbox: scout 67
  - text: Select Project Select a project
  - combobox [expanded]
  - listbox "Options List":
    - option "TAJ COORG Phase"
  - status
  - text: Select Template * Ultra-Luxury Resort Brand Conversion Assessment
  - combobox
  - status
  - text: Assigned To Select users to assign...
  - combobox
  - status
  - text: Property Location
  - textbox "Enter address/location"
  - text: Scope of Work
  - textbox
  - text: Access Choose who can view this scout Viewers 1
  - button "Clear all"
  - text: 1 selected
  - combobox
  - button "Clear all"
  - status
  - text: A aswathy
  - button "Remove aswathy": ×
  - button "Submit"
```

# Test source

```ts
  10  |       .getByRole('navigation')
  11  |       .getByText('Scout', { exact: true });
  12  | 
  13  |     // Add New Report
  14  |     this.addNewReportButton = page.getByRole('button', {
  15  |       name: 'Add New Report',
  16  |       exact: true,
  17  |     });
  18  | 
  19  |     // Add Report dialog
  20  |     this.dialog = page.getByRole('dialog');
  21  | 
  22  |     // Report name
  23  |     this.reportNameInput = this.dialog
  24  |       .getByRole('textbox')
  25  |       .first();
  26  | 
  27  |     // Project dropdown
  28  |     this.projectDropdown = this.dialog
  29  |       .locator('app-subproject-select')
  30  |       .getByRole('combobox');
  31  | 
  32  |     this.projectOption = (projectName) =>
  33  |       page.getByText(projectName, { exact: true });
  34  | 
  35  |     // Template dropdown
  36  |     // Combobox order in the dialog:
  37  |     // 0 - Project
  38  |     // 1 - Template
  39  |     // 2 - Assigned To
  40  |     this.templateDropdown = this.dialog
  41  |       .getByRole('combobox')
  42  |       .nth(1);
  43  | 
  44  |     // Select only the matching option from the dropdown list
  45  |     this.templateOption = (templateName) =>
  46  |       page
  47  |         .getByRole('listbox', { name: 'Options List' })
  48  |         .getByRole('option')
  49  |         .filter({ hasText: templateName });
  50  | 
  51  |     // User assignment dropdown
  52  |     this.userDropdown = this.dialog
  53  |       .locator('ng-select')
  54  |       .filter({
  55  |         hasText: 'Select users to assign...',
  56  |       })
  57  |       .getByRole('combobox');
  58  | 
  59  |     this.userOption = (userName) =>
  60  |       page
  61  |         .getByRole('listbox', { name: 'Options List' })
  62  |         .getByText(userName, { exact: true });
  63  | 
  64  |     // Submit
  65  |     this.submitButton = this.dialog.getByRole('button', {
  66  |       name: 'Submit',
  67  |       exact: true,
  68  |     });
  69  |   }
  70  | 
  71  |   // Open Scout module
  72  |   async openScout() {
  73  |     await expect(this.scoutLink).toBeVisible({
  74  |       timeout: 15000,
  75  |     });
  76  | 
  77  |     await this.scoutLink.click();
  78  | 
  79  |     await expect(this.addNewReportButton).toBeVisible({
  80  |       timeout: 15000,
  81  |     });
  82  |   }
  83  | 
  84  |   // Open Add New Report
  85  |   async openAddNewReport() {
  86  |     await expect(this.addNewReportButton).toBeVisible();
  87  | 
  88  |     await this.addNewReportButton.click();
  89  | 
  90  |     await expect(this.dialog).toBeVisible({
  91  |       timeout: 15000,
  92  |     });
  93  |   }
  94  | 
  95  |   // Enter report name
  96  |   async enterReportName(reportName) {
  97  |     await expect(this.reportNameInput).toBeVisible();
  98  | 
  99  |     await this.reportNameInput.fill(reportName);
  100 |   }
  101 | 
  102 |   // Select project
  103 |   async selectProject(projectName) {
  104 |     await expect(this.projectDropdown).toBeVisible();
  105 | 
  106 |     await this.projectDropdown.click();
  107 | 
  108 |     const projectOption = this.projectOption(projectName);
  109 | 
> 110 |     await expect(projectOption).toBeVisible({
      |                                 ^ Error: expect(locator).toBeVisible() failed
  111 |       timeout: 15000,
  112 |     });
  113 | 
  114 |     await projectOption.click();
  115 |   }
  116 | 
  117 |   // Select template
  118 |   async selectTemplate(templateName) {
  119 |     await expect(this.templateDropdown).toBeVisible();
  120 | 
  121 |     await this.templateDropdown.click();
  122 | 
  123 |     const templateOption = this.templateOption(templateName);
  124 | 
  125 |     await expect(templateOption).toHaveCount(1, {
  126 |       timeout: 15000,
  127 |     });
  128 | 
  129 |     await expect(templateOption).toBeVisible();
  130 | 
  131 |     await templateOption.click();
  132 |   }
  133 | 
  134 |   // Assign user
  135 |   async assignUser(userName) {
  136 |     await expect(this.userDropdown).toBeVisible();
  137 | 
  138 |     await this.userDropdown.click();
  139 | 
  140 |     const userOption = this.userOption(userName);
  141 | 
  142 |     await expect(userOption).toBeVisible({
  143 |       timeout: 15000,
  144 |     });
  145 | 
  146 |     await userOption.click();
  147 |   }
  148 | 
  149 |   // Submit report
  150 |   async submitReport() {
  151 |     await expect(this.submitButton).toBeVisible();
  152 | 
  153 |     await expect(this.submitButton).toBeEnabled();
  154 | 
  155 |     await this.submitButton.click();
  156 |   }
  157 | 
  158 |   // Verify report creation
  159 |   async verifyReportCreated(reportName) {
  160 |     const reportHeading = this.page.getByRole('heading', {
  161 |       name: reportName,
  162 |       exact: true,
  163 |     });
  164 | 
  165 |     await expect(reportHeading).toBeVisible({
  166 |       timeout: 30000,
  167 |     });
  168 | 
  169 |     console.log(`Scout report created: ${reportName}`);
  170 |   }
  171 | 
  172 |   // Complete Scout report creation
  173 |   async addScoutReport(
  174 |     reportName,
  175 |     projectName,
  176 |     templateName,
  177 |     userName
  178 |   ) {
  179 |     await this.openAddNewReport();
  180 | 
  181 |     await this.enterReportName(reportName);
  182 | 
  183 |     await this.selectProject(projectName);
  184 | 
  185 |     await this.selectTemplate(templateName);
  186 | 
  187 |     await this.assignUser(userName);
  188 | 
  189 |     await this.submitReport();
  190 | 
  191 |     await this.verifyReportCreated(reportName);
  192 |   }
  193 | }
  194 | 
```