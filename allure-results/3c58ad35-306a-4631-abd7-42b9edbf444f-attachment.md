# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: UpcomingBeat.spec.js >> GMAG - Upcoming Beats >> TC_UPCOMING_001 - Answer only the upcoming beats that are inside the answer window
- Location: tests\UpcomingBeat.spec.js:12:7

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('navigation').getByText('Beat Management', { exact: true })
Expected: visible
Timeout: 15000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('navigation').getByText('Beat Management', { exact: true }) with timeout 15000ms
  - waiting for getByRole('navigation').getByText('Beat Management', { exact: true })

```

```yaml
- img
- text: GMag
- button "Minimize sidebar"
- text: Godrej Properties Pul-e Khumrī
- button "Back to all properties"
- text: Project All Projects (6)
- navigation:
  - img "Scout icon"
  - text: Scout
  - img "Reference icon"
  - text: Reference
  - img "Brochure icon"
  - text: Brochure
  - img "Hub icon"
  - text: Hub
  - img "Boq icon"
  - text: Boq
  - img "Spec Sheet icon"
  - text: Spec Sheet
  - img "Budget icon"
  - text: Budget
  - img "Quotation icon"
  - text: Quotation
  - img "Orders icon"
  - text: Orders
  - img "Schedule icon"
  - text: Schedule
  - img "Progress icon"
  - text: Progress
  - img "Payments icon"
  - text: Payments
  - img "Task icon"
  - text: Task
  - img "Vault icon"
  - text: Vault
  - img "Inspections icon"
  - text: Inspections
  - img "Quality Tracker icon"
  - text: Quality Tracker
  - img "Incidents icon"
  - text: Incidents
  - img "Minutes icon"
  - text: Minutes
- region "Business summary":
  - img "SKYLINE"
  - heading "SKYLINE" [level=6]
  - button "Switch business"
  - text: Add New Business
- heading "SKYLINE" [level=1]
- button "Switch to dark mode":
  - img
- button "Open notifications": "207"
- button "aswathy Admin"
- heading "Godrej Properties" [level=1]
- button
- button "Property details"
- text: 0 Total Units Open Status
- heading "General Information" [level=3]
- text: Property Name
- strong: Godrej Properties
- text: Reference No
- strong: "1793427261827"
- text: City
- strong: Pul-e Khumrī
- text: State
- strong: Baghlan
- heading "Units & Sub-units" [level=3]
- paragraph: Blocks, floors, flats and the projects linked to them
- button "Add units"
- heading "No units yet" [level=4]
- paragraph: Add this property's units first. Floors, flats, rooms and other sub-units can then be added under each unit here.
- button "Add units"
- heading "Projects (6)" [level=3]
- button "Add Project"
- textbox "Search projects by name, type or status..."
- text: 1–6 of 6
- strong: Taj project
- text: Phase Active Completed On Time 100%
- button "View more"
- button
- button "Edit"
- button "Project Plan"
- strong: Painting Work
- text: Tower Planning In Progress 43%
- button "View more"
- button
- button "Edit"
- button "Project Plan"
- strong: Roof Maintenance
- text: Tower Planning No Plan 0%
- button "View more"
- button
- button "Edit"
- button "Project Plan"
- strong: Interior Renovation
- text: Tower Planning No Plan 0%
- button "View more"
- button
- button "Edit"
- button "Project Plan"
- strong: Foundation Strengthening
- text: Tower Planning No Plan 0%
- button "View more"
- button
- button "Edit"
- button "Project Plan"
- strong: External Development
- text: Tower Planning No Plan 0%
- button "View more"
- button
- button "Edit"
- button "Project Plan"
- heading "Record" [level=3]
- text: Created
- strong: 31/10/2026
- button "Close"
- heading "Property Gallery" [level=3]
- text: Add Images to Gallery Click to browse or drag file(s) here
- paragraph: No gallery images uploaded for this property yet.
- button "Close"
- heading "Project Timeline" [level=3]
- paragraph: Completion progress of each project under this property
- textbox "Search projects..."
- button "Sort by %"
- text: Completed on time Completed late Delayed (overdue tasks) On track In progress Not started Project Nov 26 Taj project 32 100% Painting Work 16 43% Roof Maintenance No plan yet 0% Interior Renovation No plan yet 0% Foundation Strengthening No plan yet 0% External Development No plan yet 0% 100% 43% 0% 0% 0% 0%
- heading "Budgets OnTrack" [level=3]
- paragraph: Approved vs committed vs paid, project by project
- text: On Track 0% of committed paid Paid ⁦؋⁩ 0 Committed, unpaid ⁦؋⁩ 64 K Uncommitted ⁦؋⁩ 4.8 L Approved budget ⁦؋⁩ 5,39,359 across 5 budgets Committed ⁦؋⁩ 63,646 12% of approved Payments done ⁦؋⁩ 0 0% of committed Pending payment ⁦؋⁩ 63,646 committed but not yet paid Project Approved Committed Paid Approved Committed Paid Pending
- strong: Taj project
- text: On track 3 budgets 3.6 L 59 K 0 ⁦؋⁩ 3,60,000 ⁦؋⁩ 59,000 16% ⁦؋⁩ 0 0% ⁦؋⁩ 59,000
- strong: External Development
- text: On track 2 budgets 1.8 L 4.6 K 0 ⁦؋⁩ 1,79,359 ⁦؋⁩ 4,646 3% ⁦؋⁩ 0 0% ⁦؋⁩ 4,646
- strong: Painting Work
- text: No budget No budget raised for this project — — — —
- strong: Roof Maintenance
- text: No budget No budget raised for this project — — — —
- strong: Interior Renovation
- text: No budget No budget raised for this project — — — —
- strong: Foundation Strengthening
- text: No budget No budget raised for this project — — — —
- heading "Key Project Updates" [level=3]
- paragraph: Design, approvals and tender status for each project
- text: 6 projects 100
- strong: Taj project
- text: Phase aswathy Tasks done 32/32 Target 26/11/2026 Completed On Time 43
- strong: Painting Work
- text: Tower aswathy Tasks done 16/37 Target 20/11/2026 In Progress –
- strong: Roof Maintenance
- text: Tower aswathy Target 20/11/2026 No Plan –
- strong: Interior Renovation
- text: Tower aswathy Target 20/11/2026 No Plan –
- strong: Foundation Strengthening
- text: Tower aswathy Target 20/11/2026 No Plan –
- strong: External Development
- text: Tower aswathy Target 20/11/2026 No Plan
- button "Sticky Notes":
  - img
- complementary:
  - img
  - heading "Sticky Notes" [level=2]
  - text: 0 saved
  - button "New Note"
  - button "Close Sticky Notes"
  - textbox "Search your notes..."
  - button "All"
  - button
  - button
  - button
  - button
  - button
  - button
  - button
  - img
  - heading "No notes yet" [level=3]
  - paragraph: Capture quick thoughts, checklists, or reminders anytime.
  - button "Create Your First Note"
- button "Our AI Assistant"
```

# Test source

```ts
  1   | import { expect } from '@playwright/test';
  2   | 
  3   | // Completes overdue beats from the Beat Management dashboard and verifies that the
  4   | // abnormalities / status counters on the dashboard follow the answers given.
  5   | export class OverdueBeatPage {
  6   |   constructor(page) {
  7   |     this.page = page;
  8   | 
  9   |     // Navigation
  10  |     this.propertyMenu = page.getByRole('navigation').getByText('Property', { exact: true });
  11  |     this.propertySearch = page.getByRole('textbox', { name: 'Search…', exact: true });
  12  |     this.beatMenu = page.getByRole('navigation').getByText('Beat Management', { exact: true });
  13  | 
  14  |     // Dashboard
  15  |     this.filterByStatusButton = page.getByRole('button', { name: 'Filter by status' });
  16  |     this.overdueCheckbox = page.getByRole('checkbox', { name: 'Overdue' });
  17  |     this.overlayBackdrop = page.locator('.cdk-overlay-backdrop').first();
  18  |     this.openAbnormalitiesButton = page.getByRole('button', { name: /Open abnormalities/i });
  19  | 
  20  |     // Beat rows always show a time such as "10:00 AM"; the header row does not.
  21  |     this.beatRows = page.getByRole('row').filter({ hasText: /\d{1,2}:\d{2}\s*(AM|PM)/i });
  22  | 
  23  |     // Beat execution form
  24  |     this.categoryHeadings = page.getByRole('heading', { name: /\(\d+\/\d+\)/ });
  25  |     this.optionsList = page.getByRole('listbox', { name: 'Options List' });
  26  |     this.completeButton = page.getByRole('button', { name: 'Complete', exact: true });
  27  |     this.confirmCompleteButton = page.getByRole('button', { name: 'Confirm Complete' });
  28  |     this.backToListButton = page.getByRole('button', { description: 'Back to list', exact: true });
  29  |     // The label and its number are separate elements, so match the deepest element that
  30  |     // holds both ("last" = the innermost match, descendants follow their ancestors).
  31  |     this.abnormalitiesDetectedText = page
  32  |       .locator('div, span, p')
  33  |       .filter({ hasText: /Abnormalities Detected\s*\d+/i })
  34  |       .last();
  35  |     this.abnormalitiesFoundText = page
  36  |       .locator('div, span, p')
  37  |       .filter({ hasText: /Abnormalities\s*\d+\s*found/i })
  38  |       .last();
  39  |   }
  40  | 
  41  |   // ---------------- NAVIGATION ----------------
  42  | 
  43  |   async openPropertyModule() {
  44  |     await expect(this.propertyMenu).toBeVisible({ timeout: 30000 });
  45  |     await this.propertyMenu.click();
  46  |     await expect(this.propertySearch).toBeVisible({ timeout: 15000 });
  47  |   }
  48  | 
  49  |   async searchAndOpenProperty(propertyName) {
  50  |     const name = String(propertyName ?? '').trim();
  51  |     if (!name) throw new Error('PropertyName is missing in OverdueBeat sheet.');
  52  | 
  53  |     await this.propertySearch.fill(name);
  54  |     const heading = this.page.getByRole('heading', { name, exact: true });
  55  |     await expect(heading).toBeVisible({ timeout: 15000 });
  56  |     await heading.click();
  57  |     console.log(`Property opened: ${name}`);
  58  |   }
  59  | 
  60  |   async openBeatManagement() {
> 61  |     await expect(this.beatMenu).toBeVisible({ timeout: 15000 });
      |                                 ^ Error: expect(locator).toBeVisible() failed
  62  |     await this.beatMenu.click();
  63  |     await this.ensureOnDashboard();
  64  |   }
  65  | 
  66  |   // The beat dashboard is where the status filter, counters and rows live.
  67  |   async ensureOnDashboard() {
  68  |     if (!/\/beat-management\/dashboard/.test(this.page.url())) {
  69  |       await this.page.goto('/beat-management/dashboard');
  70  |     }
  71  |     await expect(this.filterByStatusButton).toBeVisible({ timeout: 30000 });
  72  |   }
  73  | 
  74  |   // ---------------- OVERDUE LIST ----------------
  75  | 
  76  |   // Idempotent: re-applies the filter only when "Overdue" is not already ticked.
  77  |   async filterByOverdue() {
  78  |     await this.ensureOnDashboard();
  79  |     await this.filterByStatusButton.click();
  80  |     await expect(this.overdueCheckbox).toBeVisible({ timeout: 10000 });
  81  |     if (!(await this.overdueCheckbox.isChecked())) {
  82  |       await this.overdueCheckbox.check();
  83  |     }
  84  | 
  85  |     if (await this.overlayBackdrop.isVisible()) {
  86  |       await this.overlayBackdrop.click();
  87  |     } else {
  88  |       await this.page.keyboard.press('Escape');
  89  |     }
  90  |     await expect(this.overdueCheckbox).toBeHidden({ timeout: 10000 });
  91  |   }
  92  | 
  93  |   // Row count once the list stops changing (the table loads asynchronously).
  94  |   async countOverdueRows() {
  95  |     let previous = -1;
  96  |     for (let i = 0; i < 8; i++) {
  97  |       await this.page.waitForTimeout(1000);
  98  |       const current = await this.beatRows.count();
  99  |       if (current === previous) return current;
  100 |       previous = current;
  101 |     }
  102 |     return previous;
  103 |   }
  104 | 
  105 |   async getOverdueCount() {
  106 |     await this.filterByOverdue();
  107 |     return this.countOverdueRows();
  108 |   }
  109 | 
  110 |   // Title of a beat row. The row text is "<date> <time> <title> ...", split by cell.
  111 |   async getRowBeatTitle(row) {
  112 |     const parts = (await row.innerText())
  113 |       .split(/[\t\n]+/)
  114 |       .map((p) => p.trim())
  115 |       .filter(Boolean);
  116 |     const timeIndex = parts.findIndex((p) => /\d{1,2}:\d{2}\s*(AM|PM)$/i.test(p));
  117 |     return timeIndex >= 0 && parts[timeIndex + 1] ? parts[timeIndex + 1] : parts.join(' ');
  118 |   }
  119 | 
  120 |   async firstOverdueTitle() {
  121 |     const row = this.beatRows.first();
  122 |     await expect(row).toBeVisible({ timeout: 15000 });
  123 |     return this.getRowBeatTitle(row);
  124 |   }
  125 | 
  126 |   // Opens the first overdue beat and returns its title.
  127 |   async openFirstOverdue() {
  128 |     const row = this.beatRows.first();
  129 |     await expect(row).toBeVisible({ timeout: 15000 });
  130 |     const title = await this.getRowBeatTitle(row);
  131 |     await row.click();
  132 |     await expect(this.completeButton).toBeVisible({ timeout: 30000 });
  133 |     console.log(`Opened overdue beat: ${title}`);
  134 |     return title;
  135 |   }
  136 | 
  137 |   // ---------------- ANSWERING ----------------
  138 | 
  139 |   // "2|1|3" -> per radio group in order of appearance; the last value repeats.
  140 |   // Values: a 1-based position, "first" or "last".
  141 |   pickIndex(choices, groupNumber, optionCount) {
  142 |     const list = String(choices ?? '').split('|').map((c) => c.trim()).filter(Boolean);
  143 |     const raw = (list[groupNumber] ?? list[list.length - 1] ?? 'first').toLowerCase();
  144 | 
  145 |     if (raw === 'last') return optionCount - 1;
  146 |     if (raw === 'first') return 0;
  147 | 
  148 |     const position = Number(raw);
  149 |     if (!Number.isInteger(position) || position < 1) {
  150 |       throw new Error(`RadioChoice must be first, last or a 1-based number, received: "${raw}"`);
  151 |     }
  152 |     return Math.min(position, optionCount) - 1;
  153 |   }
  154 | 
  155 |   async categoryIds() {
  156 |     return this.page
  157 |       .locator('[id^="cat-"]')
  158 |       .evaluateAll((els) => els.map((e) => e.id).filter((id) => /^cat-\d+$/.test(id)));
  159 |   }
  160 | 
  161 |   // Categories are collapsible: open one only if nothing in it is visible yet.
```