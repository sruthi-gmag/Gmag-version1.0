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

Locator: getByRole('heading', { name: 'scout 68', exact: true })
Expected: visible
Error: strict mode violation: getByRole('heading', { name: 'scout 68', exact: true }) resolved to 2 elements:
    1) <h3 cdk-describedby-host="ng-1" _ngcontent-ng-c4170807331="" ng-reflect-message="scout 68" aria-describedby="cdk-describedby-message-ng-1-51" class="mat-mdc-tooltip-trigger app-card-title text-truncate">scout 68</h3> aka getByRole('heading', { name: 'scout' }).nth(1)
    2) <h3 cdk-describedby-host="ng-1" _ngcontent-ng-c4170807331="" ng-reflect-message="scout 68" aria-describedby="cdk-describedby-message-ng-1-51" class="mat-mdc-tooltip-trigger app-card-title text-truncate">scout 68</h3> aka getByRole('heading', { name: 'scout' }).nth(4)

Call log:
  - Expect "toBeVisible" getByRole('heading', { name: 'scout 68', exact: true }) with timeout 30000ms
  - waiting for getByRole('heading', { name: 'scout 68', exact: true })

```

# Page snapshot

```yaml
- generic [ref=e2]:
  - generic [ref=e3]:
    - generic [ref=e7]:
      - generic [ref=e8]:
        - generic [ref=e9]: GMag
        - button "Minimize sidebar" [ref=e13] [cursor=pointer]:
          - img [aria-hidden] [ref=e14]: menu_open
      - generic [ref=e17]:
        - generic [ref=e18]:
          - generic [ref=e20] [cursor=pointer]:
            - generic "Godrej Properties" [ref=e21]
            - generic [ref=e22]: Pul-e Khumrī
          - button "Back to all properties" [ref=e23] [cursor=pointer]:
            - img [aria-hidden] [ref=e24]: arrow_back
        - generic "Select Project" [ref=e28] [cursor=pointer]:
          - generic [ref=e29]:
            - img [aria-hidden] [ref=e31]: layers
            - generic [ref=e32]:
              - generic [ref=e33]: Project
              - generic "All Projects (6)" [ref=e34]
          - img [aria-hidden] [ref=e36]: unfold_more
      - navigation [ref=e37]:
        - generic [ref=e42] [cursor=pointer]:
          - img "Scout icon" [ref=e44]
          - generic [ref=e45]: Scout
        - generic [ref=e50] [cursor=pointer]:
          - img "Reference icon" [ref=e52]
          - generic [ref=e53]: Reference
        - generic [ref=e58] [cursor=pointer]:
          - img "Brochure icon" [ref=e60]
          - generic [ref=e61]: Brochure
        - generic [ref=e66] [cursor=pointer]:
          - img "Hub icon" [ref=e68]
          - generic [ref=e69]: Hub
        - generic [ref=e74] [cursor=pointer]:
          - img "Boq icon" [ref=e76]
          - generic [ref=e77]: Boq
        - generic [ref=e82] [cursor=pointer]:
          - img "Spec Sheet icon" [ref=e84]
          - generic [ref=e85]: Spec Sheet
        - generic [ref=e90] [cursor=pointer]:
          - img "Budget icon" [ref=e92]
          - generic [ref=e93]: Budget
        - generic [ref=e98] [cursor=pointer]:
          - img "Quotation icon" [ref=e100]
          - generic [ref=e101]: Quotation
        - generic [ref=e106] [cursor=pointer]:
          - img "Orders icon" [ref=e108]
          - generic [ref=e109]: Orders
        - generic [ref=e114] [cursor=pointer]:
          - img "Schedule icon" [ref=e116]
          - generic [ref=e117]: Schedule
        - generic [ref=e122] [cursor=pointer]:
          - img "Progress icon" [ref=e124]
          - generic [ref=e125]: Progress
        - generic [ref=e130] [cursor=pointer]:
          - img "Payments icon" [ref=e132]
          - generic [ref=e133]: Payments
        - generic [ref=e138] [cursor=pointer]:
          - img "Task icon" [ref=e140]
          - generic [ref=e141]: Task
        - generic [ref=e146] [cursor=pointer]:
          - img "Vault icon" [ref=e148]
          - generic [ref=e149]: Vault
        - generic [ref=e154] [cursor=pointer]:
          - img "Inspections icon" [ref=e156]
          - generic [ref=e157]: Inspections
        - generic [ref=e162] [cursor=pointer]:
          - img "Quality Tracker icon" [ref=e164]
          - generic [ref=e165]: Quality Tracker
        - generic [ref=e170] [cursor=pointer]:
          - img "Incidents icon" [ref=e172]
          - generic [ref=e173]: Incidents
        - generic [ref=e178] [cursor=pointer]:
          - img "Minutes icon" [ref=e180]
          - generic [ref=e181]: Minutes
      - region "Business summary" [ref=e182]:
        - generic [ref=e184]:
          - img "SKYLINE" [ref=e186]
          - generic [ref=e187]:
            - generic [ref=e188]:
              - heading "SKYLINE" [level=6] [ref=e189]
              - button "Switch business" [ref=e190] [cursor=pointer]:
                - img [aria-hidden] [ref=e191]: swap_horiz
            - generic [ref=e194] [cursor=pointer]: Add New Business
    - generic [ref=e196]:
      - generic [ref=e198]:
        - heading "SKYLINE" [level=1] [ref=e201] [cursor=pointer]
        - generic [ref=e202]:
          - button "Switch to dark mode" [ref=e203] [cursor=pointer]
          - button "Open notifications" [ref=e208] [cursor=pointer]:
            - generic [ref=e209]:
              - img [aria-hidden] [ref=e210]: notifications
              - generic [ref=e211]: "203"
          - button "aswathy Admin" [ref=e214] [cursor=pointer]:
            - generic [ref=e217]:
              - generic [ref=e218]: aswathy
              - generic [ref=e219]: Admin
      - generic [ref=e224]:
        - generic [ref=e225]:
          - generic [ref=e226]:
            - button "Go Back" [ref=e227] [cursor=pointer]:
              - img [aria-hidden] [ref=e228]: arrow_back
            - heading "Scout Reports" [level=3] [ref=e229]
          - generic [ref=e230]:
            - generic [ref=e231]:
              - img [aria-hidden] [ref=e232]: search
              - textbox "Search scouts by name, description, ref no, status, created by or assigned to" [ref=e233]:
                - /placeholder: Search name, ref no, status, creator, assignee…
            - button "Filters" [ref=e234] [cursor=pointer]:
              - img [aria-hidden] [ref=e235]: filter_list
            - generic [ref=e237]:
              - button [ref=e238] [cursor=pointer]:
                - img [aria-hidden] [ref=e239]: view_agenda
              - button [ref=e240] [cursor=pointer]:
                - img [aria-hidden] [ref=e241]: view_module
            - button "Add New Report" [active] [ref=e242] [cursor=pointer]:
              - img [aria-hidden] [ref=e243]: add
        - generic [ref=e247]:
          - generic [ref=e250] [cursor=pointer]:
            - generic [ref=e251]:
              - img [aria-hidden] [ref=e253]: assignment
              - generic [ref=e254]:
                - heading "scout 68" [level=3] [ref=e255]
                - generic [ref=e256]:
                  - img [aria-hidden] [ref=e257]: calendar_today
                  - generic [ref=e258]: 08/12/2026
              - button "More actions" [ref=e260]:
                - img [aria-hidden] [ref=e261]: more_vert
            - generic [ref=e265]:
              - generic [ref=e266]: Draft
              - generic [ref=e267]: 0% complete
            - paragraph [ref=e269]: No description provided
            - generic [ref=e271]:
              - generic [ref=e272]:
                - img [aria-hidden] [ref=e274]: help_outline
                - generic [ref=e275]:
                  - generic [ref=e276]: QUESTIONS
                  - generic [ref=e277]: "1"
              - generic [ref=e278]:
                - img [aria-hidden] [ref=e280]: task_alt
                - generic [ref=e281]:
                  - generic [ref=e282]: ANSWERED
                  - generic [ref=e283]: 0/1
              - generic [ref=e284]:
                - img [aria-hidden] [ref=e286]: person
                - generic [ref=e287]:
                  - generic [ref=e288]: CREATED BY
                  - generic [ref=e289]: aswathy
              - generic [ref=e290]:
                - img [aria-hidden] [ref=e292]: people
                - generic [ref=e293]:
                  - generic [ref=e294]: ASSIGNEES
                  - generic [ref=e295]: aswathy
            - button "Answer" [ref=e297]:
              - img [aria-hidden] [ref=e298]: edit_note
          - generic [ref=e302] [cursor=pointer]:
            - generic [ref=e303]:
              - img [aria-hidden] [ref=e305]: assignment
              - generic [ref=e306]:
                - heading "scout 68" [level=3] [ref=e307]
                - generic [ref=e308]:
                  - img [aria-hidden] [ref=e309]: calendar_today
                  - generic [ref=e310]: 08/12/2026
              - button "More actions" [ref=e312]:
                - img [aria-hidden] [ref=e313]: more_vert
            - generic [ref=e317]:
              - generic [ref=e318]: Draft
              - generic [ref=e319]: 0% complete
            - paragraph [ref=e321]: No description provided
            - generic [ref=e323]:
              - generic [ref=e324]:
                - img [aria-hidden] [ref=e326]: help_outline
                - generic [ref=e327]:
                  - generic [ref=e328]: QUESTIONS
                  - generic [ref=e329]: "1"
              - generic [ref=e330]:
                - img [aria-hidden] [ref=e332]: task_alt
                - generic [ref=e333]:
                  - generic [ref=e334]: ANSWERED
                  - generic [ref=e335]: 0/1
              - generic [ref=e336]:
                - img [aria-hidden] [ref=e338]: person
                - generic [ref=e339]:
                  - generic [ref=e340]: CREATED BY
                  - generic [ref=e341]: aswathy
              - generic [ref=e342]:
                - img [aria-hidden] [ref=e344]: people
                - generic [ref=e345]:
                  - generic [ref=e346]: ASSIGNEES
                  - generic [ref=e347]: aswathy
            - button "Answer" [ref=e349]:
              - img [aria-hidden] [ref=e350]: edit_note
          - generic [ref=e354] [cursor=pointer]:
            - generic [ref=e355]:
              - img [aria-hidden] [ref=e357]: assignment
              - generic [ref=e358]:
                - heading "scout 67" [level=3] [ref=e359]
                - generic [ref=e360]:
                  - img [aria-hidden] [ref=e361]: calendar_today
                  - generic [ref=e362]: 08/12/2026
              - button "More actions" [ref=e364]:
                - img [aria-hidden] [ref=e365]: more_vert
            - generic [ref=e369]:
              - generic [ref=e370]: Draft
              - generic [ref=e371]: 0% complete
            - paragraph [ref=e373]: No description provided
            - generic [ref=e375]:
              - generic [ref=e376]:
                - img [aria-hidden] [ref=e378]: help_outline
                - generic [ref=e379]:
                  - generic [ref=e380]: QUESTIONS
                  - generic [ref=e381]: "1"
              - generic [ref=e382]:
                - img [aria-hidden] [ref=e384]: task_alt
                - generic [ref=e385]:
                  - generic [ref=e386]: ANSWERED
                  - generic [ref=e387]: 0/1
              - generic [ref=e388]:
                - img [aria-hidden] [ref=e390]: person
                - generic [ref=e391]:
                  - generic [ref=e392]: CREATED BY
                  - generic [ref=e393]: aswathy
              - generic [ref=e394]:
                - img [aria-hidden] [ref=e396]: people
                - generic [ref=e397]:
                  - generic [ref=e398]: ASSIGNEES
                  - generic [ref=e399]: aswathy
            - button "Answer" [ref=e401]:
              - img [aria-hidden] [ref=e402]: edit_note
          - generic [ref=e406] [cursor=pointer]:
            - generic [ref=e407]:
              - img [aria-hidden] [ref=e409]: assignment
              - generic [ref=e410]:
                - heading "scout 69" [level=3] [ref=e411]
                - generic [ref=e412]:
                  - img [aria-hidden] [ref=e413]: calendar_today
                  - generic [ref=e414]: 20/11/2026
              - button "More actions" [ref=e416]:
                - img [aria-hidden] [ref=e417]: more_vert
            - generic [ref=e421]:
              - generic [ref=e422]: Draft
              - generic [ref=e423]: 0% complete
            - paragraph [ref=e425]: No description provided
            - generic [ref=e427]:
              - generic [ref=e428]:
                - img [aria-hidden] [ref=e430]: help_outline
                - generic [ref=e431]:
                  - generic [ref=e432]: QUESTIONS
                  - generic [ref=e433]: "111"
              - generic [ref=e434]:
                - img [aria-hidden] [ref=e436]: task_alt
                - generic [ref=e437]:
                  - generic [ref=e438]: ANSWERED
                  - generic [ref=e439]: 0/111
              - generic [ref=e440]:
                - img [aria-hidden] [ref=e442]: person
                - generic [ref=e443]:
                  - generic [ref=e444]: CREATED BY
                  - generic [ref=e445]: aswathy
              - generic [ref=e446]:
                - img [aria-hidden] [ref=e448]: people
                - generic [ref=e449]:
                  - generic [ref=e450]: ASSIGNEES
                  - generic [ref=e451]: aswathy
            - button "Answer" [ref=e453]:
              - img [aria-hidden] [ref=e454]: edit_note
          - generic [ref=e458] [cursor=pointer]:
            - generic [ref=e459]:
              - img [aria-hidden] [ref=e461]: assignment
              - generic [ref=e462]:
                - heading "scout 68" [level=3] [ref=e463]
                - generic [ref=e464]:
                  - img [aria-hidden] [ref=e465]: calendar_today
                  - generic [ref=e466]: 20/11/2026
              - button "More actions" [ref=e468]:
                - img [aria-hidden] [ref=e469]: more_vert
            - generic [ref=e473]:
              - generic [ref=e474]: Draft
              - generic [ref=e475]: 0% complete
            - paragraph [ref=e477]: No description provided
            - generic [ref=e479]:
              - generic [ref=e480]:
                - img [aria-hidden] [ref=e482]: help_outline
                - generic [ref=e483]:
                  - generic [ref=e484]: QUESTIONS
                  - generic [ref=e485]: "111"
              - generic [ref=e486]:
                - img [aria-hidden] [ref=e488]: task_alt
                - generic [ref=e489]:
                  - generic [ref=e490]: ANSWERED
                  - generic [ref=e491]: 0/111
              - generic [ref=e492]:
                - img [aria-hidden] [ref=e494]: person
                - generic [ref=e495]:
                  - generic [ref=e496]: CREATED BY
                  - generic [ref=e497]: aswathy
              - generic [ref=e498]:
                - img [aria-hidden] [ref=e500]: people
                - generic [ref=e501]:
                  - generic [ref=e502]: ASSIGNEES
                  - generic [ref=e503]: aswathy
            - button "Answer" [ref=e505]:
              - img [aria-hidden] [ref=e506]: edit_note
          - generic [ref=e510] [cursor=pointer]:
            - generic [ref=e511]:
              - img [aria-hidden] [ref=e513]: assignment
              - generic [ref=e514]:
                - heading "scout 77" [level=3] [ref=e515]
                - generic [ref=e516]:
                  - img [aria-hidden] [ref=e517]: calendar_today
                  - generic [ref=e518]: 20/11/2026
              - button "More actions" [ref=e520]:
                - img [aria-hidden] [ref=e521]: more_vert
            - generic [ref=e525]:
              - generic [ref=e526]: Draft
              - generic [ref=e527]: 0% complete
            - paragraph [ref=e529]: No description provided
            - generic [ref=e531]:
              - generic [ref=e532]:
                - img [aria-hidden] [ref=e534]: help_outline
                - generic [ref=e535]:
                  - generic [ref=e536]: QUESTIONS
                  - generic [ref=e537]: "111"
              - generic [ref=e538]:
                - img [aria-hidden] [ref=e540]: task_alt
                - generic [ref=e541]:
                  - generic [ref=e542]: ANSWERED
                  - generic [ref=e543]: 0/111
              - generic [ref=e544]:
                - img [aria-hidden] [ref=e546]: person
                - generic [ref=e547]:
                  - generic [ref=e548]: CREATED BY
                  - generic [ref=e549]: aswathy
              - generic [ref=e550]:
                - img [aria-hidden] [ref=e552]: people
                - generic [ref=e553]:
                  - generic [ref=e554]: ASSIGNEES
                  - generic [ref=e555]: aswathy
            - button "Answer" [ref=e557]:
              - img [aria-hidden] [ref=e558]: edit_note
          - generic [ref=e562] [cursor=pointer]:
            - generic [ref=e563]:
              - img [aria-hidden] [ref=e565]: assignment
              - generic [ref=e566]:
                - heading "scout 67" [level=3] [ref=e567]
                - generic [ref=e568]:
                  - img [aria-hidden] [ref=e569]: calendar_today
                  - generic [ref=e570]: 20/11/2026
              - button "More actions" [ref=e572]:
                - img [aria-hidden] [ref=e573]: more_vert
            - generic [ref=e577]:
              - generic [ref=e578]: Completed
              - generic [ref=e579]: 18% complete
            - paragraph [ref=e581]: No description provided
            - generic [ref=e583]:
              - generic [ref=e584]:
                - img [aria-hidden] [ref=e586]: help_outline
                - generic [ref=e587]:
                  - generic [ref=e588]: QUESTIONS
                  - generic [ref=e589]: "111"
              - generic [ref=e590]:
                - img [aria-hidden] [ref=e592]: task_alt
                - generic [ref=e593]:
                  - generic [ref=e594]: ANSWERED
                  - generic [ref=e595]: 20/111
              - generic [ref=e596]:
                - img [aria-hidden] [ref=e598]: person
                - generic [ref=e599]:
                  - generic [ref=e600]: CREATED BY
                  - generic [ref=e601]: aswathy
              - generic [ref=e602]:
                - img [aria-hidden] [ref=e604]: people
                - generic [ref=e605]:
                  - generic [ref=e606]: ASSIGNEES
                  - generic [ref=e607]: aswathy
            - button "Answer" [ref=e609]:
              - img [aria-hidden] [ref=e610]: edit_note
          - generic [ref=e614] [cursor=pointer]:
            - generic [ref=e615]:
              - img [aria-hidden] [ref=e617]: assignment
              - generic [ref=e618]:
                - heading "scout 001" [level=3] [ref=e619]
                - generic [ref=e620]:
                  - img [aria-hidden] [ref=e621]: calendar_today
                  - generic [ref=e622]: 13/11/2026
              - button "More actions" [ref=e624]:
                - img [aria-hidden] [ref=e625]: more_vert
            - generic [ref=e629]:
              - generic [ref=e630]: Completed
              - generic [ref=e631]: 100% complete
            - paragraph [ref=e633]: No description provided
            - generic [ref=e635]:
              - generic [ref=e636]:
                - img [aria-hidden] [ref=e638]: help_outline
                - generic [ref=e639]:
                  - generic [ref=e640]: QUESTIONS
                  - generic [ref=e641]: "111"
              - generic [ref=e642]:
                - img [aria-hidden] [ref=e644]: task_alt
                - generic [ref=e645]:
                  - generic [ref=e646]: ANSWERED
                  - generic [ref=e647]: 111/111
              - generic [ref=e648]:
                - img [aria-hidden] [ref=e650]: person
                - generic [ref=e651]:
                  - generic [ref=e652]: CREATED BY
                  - generic [ref=e653]: aswathy
              - generic [ref=e654]:
                - img [aria-hidden] [ref=e656]: people
                - generic [ref=e657]:
                  - generic [ref=e658]: ASSIGNEES
                  - generic [ref=e659]: aswathy
            - button "Answer" [ref=e661]:
              - img [aria-hidden] [ref=e662]: edit_note
          - generic [ref=e666] [cursor=pointer]:
            - generic [ref=e667]:
              - img [aria-hidden] [ref=e669]: assignment
              - generic [ref=e670]:
                - heading "scout 94" [level=3] [ref=e671]
                - generic [ref=e672]:
                  - img [aria-hidden] [ref=e673]: calendar_today
                  - generic [ref=e674]: 13/11/2026
              - button "More actions" [ref=e676]:
                - img [aria-hidden] [ref=e677]: more_vert
            - generic [ref=e681]:
              - generic [ref=e682]: Completed
              - generic [ref=e683]: 100% complete
            - paragraph [ref=e685]: No description provided
            - generic [ref=e687]:
              - generic [ref=e688]:
                - img [aria-hidden] [ref=e690]: help_outline
                - generic [ref=e691]:
                  - generic [ref=e692]: QUESTIONS
                  - generic [ref=e693]: "1"
              - generic [ref=e694]:
                - img [aria-hidden] [ref=e696]: task_alt
                - generic [ref=e697]:
                  - generic [ref=e698]: ANSWERED
                  - generic [ref=e699]: 1/1
              - generic [ref=e700]:
                - img [aria-hidden] [ref=e702]: person
                - generic [ref=e703]:
                  - generic [ref=e704]: CREATED BY
                  - generic [ref=e705]: aswathy
              - generic [ref=e706]:
                - img [aria-hidden] [ref=e708]: people
                - generic [ref=e709]:
                  - generic [ref=e710]: ASSIGNEES
                  - generic [ref=e711]: aswathy
            - button "Answer" [ref=e713]:
              - img [aria-hidden] [ref=e714]: edit_note
          - generic [ref=e718] [cursor=pointer]:
            - generic [ref=e719]:
              - img [aria-hidden] [ref=e721]: assignment
              - generic [ref=e722]:
                - heading "scout 93" [level=3] [ref=e723]
                - generic [ref=e724]:
                  - img [aria-hidden] [ref=e725]: calendar_today
                  - generic [ref=e726]: 13/11/2026
              - button "More actions" [ref=e728]:
                - img [aria-hidden] [ref=e729]: more_vert
            - generic [ref=e733]:
              - generic [ref=e734]: Completed
              - generic [ref=e735]: 99% complete
            - paragraph [ref=e737]: No description provided
            - generic [ref=e739]:
              - generic [ref=e740]:
                - img [aria-hidden] [ref=e742]: help_outline
                - generic [ref=e743]:
                  - generic [ref=e744]: QUESTIONS
                  - generic [ref=e745]: "111"
              - generic [ref=e746]:
                - img [aria-hidden] [ref=e748]: task_alt
                - generic [ref=e749]:
                  - generic [ref=e750]: ANSWERED
                  - generic [ref=e751]: 110/111
              - generic [ref=e752]:
                - img [aria-hidden] [ref=e754]: person
                - generic [ref=e755]:
                  - generic [ref=e756]: CREATED BY
                  - generic [ref=e757]: aswathy
              - generic [ref=e758]:
                - img [aria-hidden] [ref=e760]: people
                - generic [ref=e761]:
                  - generic [ref=e762]: ASSIGNEES
                  - generic [ref=e763]: aswathy
            - button "Answer" [ref=e765]:
              - img [aria-hidden] [ref=e766]: edit_note
          - generic [ref=e770] [cursor=pointer]:
            - generic [ref=e771]:
              - img [aria-hidden] [ref=e773]: assignment
              - generic [ref=e774]:
                - heading "scout 92" [level=3] [ref=e775]
                - generic [ref=e776]:
                  - img [aria-hidden] [ref=e777]: calendar_today
                  - generic [ref=e778]: 13/11/2026
              - button "More actions" [ref=e780]:
                - img [aria-hidden] [ref=e781]: more_vert
            - generic [ref=e785]:
              - generic [ref=e786]: Completed
              - generic [ref=e787]: 99% complete
            - paragraph [ref=e789]: No description provided
            - generic [ref=e791]:
              - generic [ref=e792]:
                - img [aria-hidden] [ref=e794]: help_outline
                - generic [ref=e795]:
                  - generic [ref=e796]: QUESTIONS
                  - generic [ref=e797]: "111"
              - generic [ref=e798]:
                - img [aria-hidden] [ref=e800]: task_alt
                - generic [ref=e801]:
                  - generic [ref=e802]: ANSWERED
                  - generic [ref=e803]: 110/111
              - generic [ref=e804]:
                - img [aria-hidden] [ref=e806]: person
                - generic [ref=e807]:
                  - generic [ref=e808]: CREATED BY
                  - generic [ref=e809]: aswathy
              - generic [ref=e810]:
                - img [aria-hidden] [ref=e812]: people
                - generic [ref=e813]:
                  - generic [ref=e814]: ASSIGNEES
                  - generic [ref=e815]: aswathy
            - button "Answer" [ref=e817]:
              - img [aria-hidden] [ref=e818]: edit_note
          - generic [ref=e822] [cursor=pointer]:
            - generic [ref=e823]:
              - img [aria-hidden] [ref=e825]: assignment
              - generic [ref=e826]:
                - heading "scout 91" [level=3] [ref=e827]
                - generic [ref=e828]:
                  - img [aria-hidden] [ref=e829]: calendar_today
                  - generic [ref=e830]: 13/11/2026
              - button "More actions" [ref=e832]:
                - img [aria-hidden] [ref=e833]: more_vert
            - generic [ref=e837]:
              - generic [ref=e838]: Completed
              - generic [ref=e839]: 99% complete
            - paragraph [ref=e841]: No description provided
            - generic [ref=e843]:
              - generic [ref=e844]:
                - img [aria-hidden] [ref=e846]: help_outline
                - generic [ref=e847]:
                  - generic [ref=e848]: QUESTIONS
                  - generic [ref=e849]: "111"
              - generic [ref=e850]:
                - img [aria-hidden] [ref=e852]: task_alt
                - generic [ref=e853]:
                  - generic [ref=e854]: ANSWERED
                  - generic [ref=e855]: 110/111
              - generic [ref=e856]:
                - img [aria-hidden] [ref=e858]: person
                - generic [ref=e859]:
                  - generic [ref=e860]: CREATED BY
                  - generic [ref=e861]: aswathy
              - generic [ref=e862]:
                - img [aria-hidden] [ref=e864]: people
                - generic [ref=e865]:
                  - generic [ref=e866]: ASSIGNEES
                  - generic [ref=e867]: aswathy
            - button "Answer" [ref=e869]:
              - img [aria-hidden] [ref=e870]: edit_note
          - generic [ref=e874] [cursor=pointer]:
            - generic [ref=e875]:
              - img [aria-hidden] [ref=e877]: assignment
              - generic [ref=e878]:
                - heading "scout 90" [level=3] [ref=e879]
                - generic [ref=e880]:
                  - img [aria-hidden] [ref=e881]: calendar_today
                  - generic [ref=e882]: 12/11/2026
              - button "More actions" [ref=e884]:
                - img [aria-hidden] [ref=e885]: more_vert
            - generic [ref=e889]:
              - generic [ref=e890]: Completed
              - generic [ref=e891]: 99% complete
            - paragraph [ref=e893]: No description provided
            - generic [ref=e895]:
              - generic [ref=e896]:
                - img [aria-hidden] [ref=e898]: help_outline
                - generic [ref=e899]:
                  - generic [ref=e900]: QUESTIONS
                  - generic [ref=e901]: "111"
              - generic [ref=e902]:
                - img [aria-hidden] [ref=e904]: task_alt
                - generic [ref=e905]:
                  - generic [ref=e906]: ANSWERED
                  - generic [ref=e907]: 110/111
              - generic [ref=e908]:
                - img [aria-hidden] [ref=e910]: person
                - generic [ref=e911]:
                  - generic [ref=e912]: CREATED BY
                  - generic [ref=e913]: aswathy
              - generic [ref=e914]:
                - img [aria-hidden] [ref=e916]: people
                - generic [ref=e917]:
                  - generic [ref=e918]: ASSIGNEES
                  - generic [ref=e919]: aswathy
            - button "Answer" [ref=e921]:
              - img [aria-hidden] [ref=e922]: edit_note
          - generic [ref=e926] [cursor=pointer]:
            - generic [ref=e927]:
              - img [aria-hidden] [ref=e929]: assignment
              - generic [ref=e930]:
                - heading "scout 34" [level=3] [ref=e931]
                - generic [ref=e932]:
                  - img [aria-hidden] [ref=e933]: calendar_today
                  - generic [ref=e934]: 12/11/2026
              - button "More actions" [ref=e936]:
                - img [aria-hidden] [ref=e937]: more_vert
            - generic [ref=e941]:
              - generic [ref=e942]: Completed
              - generic [ref=e943]: 99% complete
            - paragraph [ref=e945]: No description provided
            - generic [ref=e947]:
              - generic [ref=e948]:
                - img [aria-hidden] [ref=e950]: help_outline
                - generic [ref=e951]:
                  - generic [ref=e952]: QUESTIONS
                  - generic [ref=e953]: "111"
              - generic [ref=e954]:
                - img [aria-hidden] [ref=e956]: task_alt
                - generic [ref=e957]:
                  - generic [ref=e958]: ANSWERED
                  - generic [ref=e959]: 110/111
              - generic [ref=e960]:
                - img [aria-hidden] [ref=e962]: person
                - generic [ref=e963]:
                  - generic [ref=e964]: CREATED BY
                  - generic [ref=e965]: aswathy
              - generic [ref=e966]:
                - img [aria-hidden] [ref=e968]: people
                - generic [ref=e969]:
                  - generic [ref=e970]: ASSIGNEES
                  - generic [ref=e971]: aswathy
            - button "Answer" [ref=e973]:
              - img [aria-hidden] [ref=e974]: edit_note
          - generic [ref=e978] [cursor=pointer]:
            - generic [ref=e979]:
              - img [aria-hidden] [ref=e981]: assignment
              - generic [ref=e982]:
                - heading "scout 39" [level=3] [ref=e983]
                - generic [ref=e984]:
                  - img [aria-hidden] [ref=e985]: calendar_today
                  - generic [ref=e986]: 12/11/2026
              - button "More actions" [ref=e988]:
                - img [aria-hidden] [ref=e989]: more_vert
            - generic [ref=e993]:
              - generic [ref=e994]: In Progress
              - generic [ref=e995]: 18% complete
            - paragraph [ref=e997]: No description provided
            - generic [ref=e999]:
              - generic [ref=e1000]:
                - img [aria-hidden] [ref=e1002]: help_outline
                - generic [ref=e1003]:
                  - generic [ref=e1004]: QUESTIONS
                  - generic [ref=e1005]: "111"
              - generic [ref=e1006]:
                - img [aria-hidden] [ref=e1008]: task_alt
                - generic [ref=e1009]:
                  - generic [ref=e1010]: ANSWERED
                  - generic [ref=e1011]: 20/111
              - generic [ref=e1012]:
                - img [aria-hidden] [ref=e1014]: person
                - generic [ref=e1015]:
                  - generic [ref=e1016]: CREATED BY
                  - generic [ref=e1017]: aswathy
              - generic [ref=e1018]:
                - img [aria-hidden] [ref=e1020]: people
                - generic [ref=e1021]:
                  - generic [ref=e1022]: ASSIGNEES
                  - generic [ref=e1023]: aswathy
            - button "Answer" [ref=e1025]:
              - img [aria-hidden] [ref=e1026]: edit_note
          - generic [ref=e1030] [cursor=pointer]:
            - generic [ref=e1031]:
              - img [aria-hidden] [ref=e1033]: assignment
              - generic [ref=e1034]:
                - heading "scout 38" [level=3] [ref=e1035]
                - generic [ref=e1036]:
                  - img [aria-hidden] [ref=e1037]: calendar_today
                  - generic [ref=e1038]: 12/11/2026
              - button "More actions" [ref=e1040]:
                - img [aria-hidden] [ref=e1041]: more_vert
            - generic [ref=e1045]:
              - generic [ref=e1046]: Draft
              - generic [ref=e1047]: 0% complete
            - paragraph [ref=e1049]: No description provided
            - generic [ref=e1051]:
              - generic [ref=e1052]:
                - img [aria-hidden] [ref=e1054]: help_outline
                - generic [ref=e1055]:
                  - generic [ref=e1056]: QUESTIONS
                  - generic [ref=e1057]: "1"
              - generic [ref=e1058]:
                - img [aria-hidden] [ref=e1060]: task_alt
                - generic [ref=e1061]:
                  - generic [ref=e1062]: ANSWERED
                  - generic [ref=e1063]: 0/1
              - generic [ref=e1064]:
                - img [aria-hidden] [ref=e1066]: person
                - generic [ref=e1067]:
                  - generic [ref=e1068]: CREATED BY
                  - generic [ref=e1069]: aswathy
              - generic [ref=e1070]:
                - img [aria-hidden] [ref=e1072]: people
                - generic [ref=e1073]:
                  - generic [ref=e1074]: ASSIGNEES
                  - generic [ref=e1075]: aswathy
            - button "Answer" [ref=e1077]:
              - img [aria-hidden] [ref=e1078]: edit_note
          - generic [ref=e1082] [cursor=pointer]:
            - generic [ref=e1083]:
              - img [aria-hidden] [ref=e1085]: assignment
              - generic [ref=e1086]:
                - heading "scout 89" [level=3] [ref=e1087]
                - generic [ref=e1088]:
                  - img [aria-hidden] [ref=e1089]: calendar_today
                  - generic [ref=e1090]: 12/11/2026
              - button "More actions" [ref=e1092]:
                - img [aria-hidden] [ref=e1093]: more_vert
            - generic [ref=e1097]:
              - generic [ref=e1098]: Draft
              - generic [ref=e1099]: 0% complete
            - paragraph [ref=e1101]: No description provided
            - generic [ref=e1103]:
              - generic [ref=e1104]:
                - img [aria-hidden] [ref=e1106]: help_outline
                - generic [ref=e1107]:
                  - generic [ref=e1108]: QUESTIONS
                  - generic [ref=e1109]: "1"
              - generic [ref=e1110]:
                - img [aria-hidden] [ref=e1112]: task_alt
                - generic [ref=e1113]:
                  - generic [ref=e1114]: ANSWERED
                  - generic [ref=e1115]: 0/1
              - generic [ref=e1116]:
                - img [aria-hidden] [ref=e1118]: person
                - generic [ref=e1119]:
                  - generic [ref=e1120]: CREATED BY
                  - generic [ref=e1121]: aswathy
              - generic [ref=e1122]:
                - img [aria-hidden] [ref=e1124]: people
                - generic [ref=e1125]:
                  - generic [ref=e1126]: ASSIGNEES
                  - generic [ref=e1127]: Unassigned
            - button "Answer" [ref=e1129]:
              - img [aria-hidden] [ref=e1130]: edit_note
          - generic [ref=e1134] [cursor=pointer]:
            - generic [ref=e1135]:
              - img [aria-hidden] [ref=e1137]: assignment
              - generic [ref=e1138]:
                - heading "scout 7" [level=3] [ref=e1139]
                - generic [ref=e1140]:
                  - img [aria-hidden] [ref=e1141]: calendar_today
                  - generic [ref=e1142]: 12/11/2026
              - button "More actions" [ref=e1144]:
                - img [aria-hidden] [ref=e1145]: more_vert
            - generic [ref=e1149]:
              - generic [ref=e1150]: Completed
              - generic [ref=e1151]: 29% complete
            - paragraph [ref=e1153]: No description provided
            - generic [ref=e1155]:
              - generic [ref=e1156]:
                - img [aria-hidden] [ref=e1158]: help_outline
                - generic [ref=e1159]:
                  - generic [ref=e1160]: QUESTIONS
                  - generic [ref=e1161]: "97"
              - generic [ref=e1162]:
                - img [aria-hidden] [ref=e1164]: task_alt
                - generic [ref=e1165]:
                  - generic [ref=e1166]: ANSWERED
                  - generic [ref=e1167]: 28/97
              - generic [ref=e1168]:
                - img [aria-hidden] [ref=e1170]: person
                - generic [ref=e1171]:
                  - generic [ref=e1172]: CREATED BY
                  - generic [ref=e1173]: aswathy
              - generic [ref=e1174]:
                - img [aria-hidden] [ref=e1176]: people
                - generic [ref=e1177]:
                  - generic [ref=e1178]: ASSIGNEES
                  - generic [ref=e1179]: aswathy
            - button "Answer" [ref=e1181]:
              - img [aria-hidden] [ref=e1182]: edit_note
          - generic [ref=e1186] [cursor=pointer]:
            - generic [ref=e1187]:
              - img [aria-hidden] [ref=e1189]: assignment
              - generic [ref=e1190]:
                - heading "scout 6" [level=3] [ref=e1191]
                - generic [ref=e1192]:
                  - img [aria-hidden] [ref=e1193]: calendar_today
                  - generic [ref=e1194]: 12/11/2026
              - button "More actions" [ref=e1196]:
                - img [aria-hidden] [ref=e1197]: more_vert
            - generic [ref=e1201]:
              - generic [ref=e1202]: Completed
              - generic [ref=e1203]: 33% complete
            - paragraph [ref=e1205]: No description provided
            - generic [ref=e1207]:
              - generic [ref=e1208]:
                - img [aria-hidden] [ref=e1210]: help_outline
                - generic [ref=e1211]:
                  - generic [ref=e1212]: QUESTIONS
                  - generic [ref=e1213]: "111"
              - generic [ref=e1214]:
                - img [aria-hidden] [ref=e1216]: task_alt
                - generic [ref=e1217]:
                  - generic [ref=e1218]: ANSWERED
                  - generic [ref=e1219]: 37/111
              - generic [ref=e1220]:
                - img [aria-hidden] [ref=e1222]: person
                - generic [ref=e1223]:
                  - generic [ref=e1224]: CREATED BY
                  - generic [ref=e1225]: aswathy
              - generic [ref=e1226]:
                - img [aria-hidden] [ref=e1228]: people
                - generic [ref=e1229]:
                  - generic [ref=e1230]: ASSIGNEES
                  - generic [ref=e1231]: aswathy
            - button "Answer" [ref=e1233]:
              - img [aria-hidden] [ref=e1234]: edit_note
          - generic [ref=e1238] [cursor=pointer]:
            - generic [ref=e1239]:
              - img [aria-hidden] [ref=e1241]: assignment
              - generic [ref=e1242]:
                - heading "scout 5" [level=3] [ref=e1243]
                - generic [ref=e1244]:
                  - img [aria-hidden] [ref=e1245]: calendar_today
                  - generic [ref=e1246]: 12/11/2026
              - button "More actions" [ref=e1248]:
                - img [aria-hidden] [ref=e1249]: more_vert
            - generic [ref=e1253]:
              - generic [ref=e1254]: Completed
              - generic [ref=e1255]: 99% complete
            - paragraph [ref=e1257]: No description provided
            - generic [ref=e1259]:
              - generic [ref=e1260]:
                - img [aria-hidden] [ref=e1262]: help_outline
                - generic [ref=e1263]:
                  - generic [ref=e1264]: QUESTIONS
                  - generic [ref=e1265]: "111"
              - generic [ref=e1266]:
                - img [aria-hidden] [ref=e1268]: task_alt
                - generic [ref=e1269]:
                  - generic [ref=e1270]: ANSWERED
                  - generic [ref=e1271]: 110/111
              - generic [ref=e1272]:
                - img [aria-hidden] [ref=e1274]: person
                - generic [ref=e1275]:
                  - generic [ref=e1276]: CREATED BY
                  - generic [ref=e1277]: aswathy
              - generic [ref=e1278]:
                - img [aria-hidden] [ref=e1280]: people
                - generic [ref=e1281]:
                  - generic [ref=e1282]: ASSIGNEES
                  - generic [ref=e1283]: aswathy
            - button "Answer" [ref=e1285]:
              - img [aria-hidden] [ref=e1286]: edit_note
          - generic [ref=e1290] [cursor=pointer]:
            - generic [ref=e1291]:
              - img [aria-hidden] [ref=e1293]: assignment
              - generic [ref=e1294]:
                - heading "scout 4" [level=3] [ref=e1295]
                - generic [ref=e1296]:
                  - img [aria-hidden] [ref=e1297]: calendar_today
                  - generic [ref=e1298]: 12/11/2026
              - button "More actions" [ref=e1300]:
                - img [aria-hidden] [ref=e1301]: more_vert
            - generic [ref=e1305]:
              - generic [ref=e1306]: In Progress
              - generic [ref=e1307]: 10% complete
            - paragraph [ref=e1309]: No description provided
            - generic [ref=e1311]:
              - generic [ref=e1312]:
                - img [aria-hidden] [ref=e1314]: help_outline
                - generic [ref=e1315]:
                  - generic [ref=e1316]: QUESTIONS
                  - generic [ref=e1317]: "111"
              - generic [ref=e1318]:
                - img [aria-hidden] [ref=e1320]: task_alt
                - generic [ref=e1321]:
                  - generic [ref=e1322]: ANSWERED
                  - generic [ref=e1323]: 11/111
              - generic [ref=e1324]:
                - img [aria-hidden] [ref=e1326]: person
                - generic [ref=e1327]:
                  - generic [ref=e1328]: CREATED BY
                  - generic [ref=e1329]: aswathy
              - generic [ref=e1330]:
                - img [aria-hidden] [ref=e1332]: people
                - generic [ref=e1333]:
                  - generic [ref=e1334]: ASSIGNEES
                  - generic [ref=e1335]: aswathy
            - button "Answer" [ref=e1337]:
              - img [aria-hidden] [ref=e1338]: edit_note
          - generic [ref=e1342] [cursor=pointer]:
            - generic [ref=e1343]:
              - img [aria-hidden] [ref=e1345]: assignment
              - generic [ref=e1346]:
                - heading "scout 3" [level=3] [ref=e1347]
                - generic [ref=e1348]:
                  - img [aria-hidden] [ref=e1349]: calendar_today
                  - generic [ref=e1350]: 12/11/2026
              - button "More actions" [ref=e1352]:
                - img [aria-hidden] [ref=e1353]: more_vert
            - generic [ref=e1357]:
              - generic [ref=e1358]: Completed
              - generic [ref=e1359]: 50% complete
            - paragraph [ref=e1361]: No description provided
            - generic [ref=e1363]:
              - generic [ref=e1364]:
                - img [aria-hidden] [ref=e1366]: help_outline
                - generic [ref=e1367]:
                  - generic [ref=e1368]: QUESTIONS
                  - generic [ref=e1369]: "111"
              - generic [ref=e1370]:
                - img [aria-hidden] [ref=e1372]: task_alt
                - generic [ref=e1373]:
                  - generic [ref=e1374]: ANSWERED
                  - generic [ref=e1375]: 56/111
              - generic [ref=e1376]:
                - img [aria-hidden] [ref=e1378]: person
                - generic [ref=e1379]:
                  - generic [ref=e1380]: CREATED BY
                  - generic [ref=e1381]: aswathy
              - generic [ref=e1382]:
                - img [aria-hidden] [ref=e1384]: people
                - generic [ref=e1385]:
                  - generic [ref=e1386]: ASSIGNEES
                  - generic [ref=e1387]: aswathy
            - button "Answer" [ref=e1389]:
              - img [aria-hidden] [ref=e1390]: edit_note
          - generic [ref=e1394] [cursor=pointer]:
            - generic [ref=e1395]:
              - img [aria-hidden] [ref=e1397]: assignment
              - generic [ref=e1398]:
                - heading "scout 1" [level=3] [ref=e1399]
                - generic [ref=e1400]:
                  - img [aria-hidden] [ref=e1401]: calendar_today
                  - generic [ref=e1402]: 12/11/2026
              - button "More actions" [ref=e1404]:
                - img [aria-hidden] [ref=e1405]: more_vert
            - generic [ref=e1409]:
              - generic [ref=e1410]: Completed
              - generic [ref=e1411]: 99% complete
            - paragraph [ref=e1413]: No description provided
            - generic [ref=e1415]:
              - generic [ref=e1416]:
                - img [aria-hidden] [ref=e1418]: help_outline
                - generic [ref=e1419]:
                  - generic [ref=e1420]: QUESTIONS
                  - generic [ref=e1421]: "111"
              - generic [ref=e1422]:
                - img [aria-hidden] [ref=e1424]: task_alt
                - generic [ref=e1425]:
                  - generic [ref=e1426]: ANSWERED
                  - generic [ref=e1427]: 110/111
              - generic [ref=e1428]:
                - img [aria-hidden] [ref=e1430]: person
                - generic [ref=e1431]:
                  - generic [ref=e1432]: CREATED BY
                  - generic [ref=e1433]: aswathy
              - generic [ref=e1434]:
                - img [aria-hidden] [ref=e1436]: people
                - generic [ref=e1437]:
                  - generic [ref=e1438]: ASSIGNEES
                  - generic [ref=e1439]: aswathy
            - button "Answer" [ref=e1441]:
              - img [aria-hidden] [ref=e1442]: edit_note
        - group [ref=e1444]:
          - generic [ref=e1447]:
            - generic [ref=e1448]: 1 – 23 of 23
            - button "First page" [disabled] [ref=e1449]
            - button "Previous page" [disabled] [ref=e1454]
            - button "Next page" [disabled] [ref=e1459]
            - button "Last page" [disabled] [ref=e1464]
  - button "Sticky Notes" [ref=e1469] [cursor=pointer]
  - complementary [ref=e1476]:
    - generic [ref=e1477]:
      - generic [ref=e1484]:
        - heading "Sticky Notes" [level=2] [ref=e1485]
        - generic [ref=e1486]: 0 saved
      - generic [ref=e1487]:
        - button "New Note" [ref=e1488] [cursor=pointer]:
          - img [aria-hidden] [ref=e1489]: add
        - button "Close Sticky Notes" [ref=e1491] [cursor=pointer]:
          - img [aria-hidden] [ref=e1492]: close
    - generic [ref=e1494]:
      - img [aria-hidden] [ref=e1495]: search
      - textbox "Search your notes..." [ref=e1496]
    - generic [ref=e1497]:
      - button "All" [ref=e1498] [cursor=pointer]
      - button [ref=e1499] [cursor=pointer]
      - button [ref=e1500] [cursor=pointer]
      - button [ref=e1501] [cursor=pointer]
      - button [ref=e1502] [cursor=pointer]
      - button [ref=e1503] [cursor=pointer]
      - button [ref=e1504] [cursor=pointer]
      - button [ref=e1505] [cursor=pointer]
    - generic [ref=e1507]:
      - heading "No notes yet" [level=3] [ref=e1511]
      - paragraph [ref=e1512]: Capture quick thoughts, checklists, or reminders anytime.
      - button "Create Your First Note" [ref=e1513] [cursor=pointer]:
        - img [aria-hidden] [ref=e1514]: add
  - button "Our AI Assistant" [ref=e1516] [cursor=pointer]:
    - img [aria-hidden] [ref=e1518]: auto_awesome
    - img [aria-hidden] [ref=e1520]: close
```

# Test source

```ts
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
  110 |     await expect(projectOption).toBeVisible({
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
> 165 |     await expect(reportHeading).toBeVisible({
      |                                 ^ Error: expect(locator).toBeVisible() failed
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