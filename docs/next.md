# Development status

## Implemented

CONT-001 introduced the welcome screen, the atlas route, a linear year coordinate across the BCE/CE boundary, and automated checks.

CONT-002 gives the timeline a shared dating model. A solid bar represents a period of work. Hatching represents the possible date range of one event. Discrete candidate years have separate markers. An approximate event keeps a single year anchor, and each boundary of a period can independently be marked approximate. Selecting a mark exposes its date in text.

The demonstration uses synthetic fixtures. Domain tests cover matching numeric bounds with different meanings, approximate dates, invalid inputs, and historical year formatting. Run `npm ci` and `npm run check` on Node.js 22.16.0 to reproduce the repository checks.

CONT-003 adds a gallery card with one local axis for two explicitly linked records. Its extent fits their dates. Both views use the same mark renderer and dating model. The card opens at the selected atlas record and keeps subsequent selections local. On desktop it is centered. On small screens it sits at the bottom.

Browser checks against the production build covered 320, 390, and 1200 px, touch and keyboard selection, dismissal, focus restoration, unchanged page scroll and atlas ruler, and reopening from the active atlas mark.

CONT-004 introduces a bounded, movable atlas viewport. Wheel and drag pan the visible dates. Modifier-wheel and pinch zoom around the interaction point. Buttons support keyboard navigation. Mark positions and adaptive year ticks share the same projection. The renderer clips continuous intervals and only shows discrete candidates present in the viewport. The object card retains its own scale.

Ten tests cover date semantics, viewport limits, anchored zoom and responsive ruler density. Chromium interaction checks covered mouse-wheel and touch input, zoom, keyboard navigation, and reopening the atlas at the same range after inspecting the building at 320, 390 and 1200 px. The input checks used emulated touch, with physical iOS testing still open.

CONT-005 makes Chartres Cathedral the first historical subject at `/atlas`. The synthetic gallery remains available at `/atlas/demo`. This is a version-controlled read-only snapshot of two rows from the architecture table, both linked to ARTEMIS object `dc4b7dde-e7b6-4a71-8bf2-0b7056266635`. Both views read the same entries. Source links and locators belong to each assertion.

| Editorial row | Meaning | Dating decision |
| --- | --- | --- |
| `recrOgPC0vot999OS` | Rebuilding the main Gothic structure | 1194 to approximately 1230. The older Features range ends in 1252 with no established basis for this phase. UNESCO's overview describes 26 years of reconstruction. The published date here follows the cathedral's chronology linked by the editorial row. |
| `recvQL2KSWpE4jMNP` | Fire in the Romanesque cathedral | The editorial coordinate is 1194. The cathedral dates the fire to June 10. The caption preserves the day without implying within-year precision for the construction period. |

Historical references: [cathedral chronology](https://www.cathedrale-chartres.org/cathedrale/monument/lhistoire/les-grandes-dates/) and [UNESCO overview](https://whc.unesco.org/en/list/81/).

Eleven tests, type checking, lint and production build passed locally. Chromium at 320, 390 and 1200 px covered both dates, selection of the coincident point and period, source link, dialog return and the synthetic route. Touch input was emulated.

CONT-006 compares Chartres and Amiens on one linear axis. The overview uses only the two main construction campaigns. Selecting a building opens its own chronology. Amiens currently uses source-backed local IDs: the architecture table has no Amiens row in this snapshot. Its structural campaign (1220–1269) and roof frame (1284–1305) follow the [Centre des monuments nationaux](https://www.cathedrale-amiens.fr/decouvrir/histoire-du-monument). The approximately ten years of calendar overlap do not establish uninterrupted work at either site.

## Integrated architecture baseline

PRs #2–6 are integrated in dependency order. The architecture atlas compares Chartres and Amiens. The synthetic dating examples remain available at `/atlas/demo/`. Node 22.16.0 verification covers a clean install, type checking, lint, 11 tests, and both build commands. Chromium smoke checks at 320, 390 and 1200 px cover direct route reload, both cathedral cards, the selected record's source link, return to the same viewport and focus, and the demo. Mobile input was emulated.

The [six-claim crosswalk](chartres-crosswalk.md) records the field mapping from ARTEMIS. The art layer in #7 is a separate experiment. Amiens uses temporary identifiers pending editorial reconciliation.

## Shared Chartres chronology

KB-03 connects the card to the pinned ARTEMIS v1 packet. All six claims and seven dated accounts retain their identities and evidence. The overview still selects the main campaign. The local scale folds the gap between 1260 and 1506 and uses one selectable pair of strokes for the spire. This projection supports alternative starts with a shared end. Other interval disagreements need a separate design.

On Node 22.16.0, type checking, lint, 13 tests and both builds passed. Chromium checks covered all six selections at 320 and 390 px with emulated touch and at 1200 px with keyboard input, plus both source links, focus and viewport restoration, Amiens and the demo. Physical phone testing remains open.

## Static hosting

The root build now includes static entries for the welcome page, atlas and demo. The GitHub Pages build uses the same generator with the repository base path.

## Chartres west rose review

PR #11 integrates the artwork with the Gothic overview from #14. Both cathedrals and the rose share one ruler. The approximate installation is one sourced event shared with Chartres, alongside its six imported claims. The rose card shows a single qualified date. Following the link to the cathedral selects the same installation on its folded chronology.

Use `/atlas/?object=chartres-west-rose` to preselect the work. Select its symbol again or use the details button to inspect the card. The current reader also preserves the visible range in the URL.

Node 22.16.0 checks cover types, lint, 14 tests and both static builds. Chromium checks cover both silhouettes, style focus, direct entry, dismissal, both spire sources, the synthetic route and independent hit targets for 1215 and 1221 at 320, 390 and 1200 px. Physical iOS testing remains open.

## Multilingual reader and art lane

The welcome page, timelines and object cards open in English. Readers can select Russian or Spanish without losing the visible range or current selection. The art lane adds the approximate start of the Winchester Bible and the Scrovegni Chapel painting period from the concept Site. These are editorial records with source links. Only the rose shares a record with Chartres.

Node 22.16.0 type checking, lint and all 15 tests passed. Chromium at 320, 390 and 1200 px covered English startup, Spanish artwork cards, Russian persistence and the linked Chartres cards. Touch input was emulated.

## Local timeline key

The object card offers a collapsible key in English, Russian and Spanish. It uses the symbols present in the current chronology. Chartres distinguishes an approximate installation, the gap between displayed records and two spire accounts. Amiens shows periods and the selected mark. A single event without a rail has no key. The Amiens reader slug also works when the separate editorial import assigns its shared UUID.

Node 22.16.0 type checking, lint, 17 tests and both builds passed. A local combination with the KB-08 review branch passed all 21 tests and the production build. Chromium covered the linked rose, timeline key, spire sources, preservation of selection and the Amiens link in Spanish at 320 px, Russian at 390 px and English at 1200 px. Physical iOS testing remains open.

## Selected years and the Cambridge comparison

A building card can open on a particular year. The 1221 Chartres view separates the choir record, rebuilding span and nearby rose installation. The same reader supports both spire accounts, folded gaps, and a choice between records at a shared date. The new [Cambridge review](reading-a-year.md) distinguishes a slowdown from a complete interruption and a completion bound from a dated event. Five local records supplement one existing Airtable overview. No editorial rows were written.

Three Gothic branches can be emphasized without moving the date anchors. The desktop choices occupy one row. A mobile selector uses the same state. Other known families turn into selectable dots at the second level. Unassigned works and neighboring Gothic branches retain their symbols.

On Node 22.16.0, type checking, lint, 24 tests and both static builds passed. A local combination with PR #12 passed 28 tests and the production build. Chromium checks covered Spanish at 320 px, Russian at 390 px and English at 1200 px, direct year links, reload, year gaps, alternate dates, selection, the style hierarchy, source access and the shared ruler. Mobile input was emulated. Physical iOS testing and editorial publication of the Cambridge supplements remain open.

## Canterbury and competing evidence

The fourth building uses four Airtable rows. The [source review](reading-a-year.md) separates the archive’s start window from the register’s construction period for Bell Harry. Selecting either account links to the other. The overview style belongs to the east-end campaign. No style is inferred for later phases. The three-way style selector keeps neighboring campaigns visible.

After adding Canterbury, type checking, lint, 25 tests and both builds passed. A temporary combination with #12 passed 29 tests and the production build. Chromium at 320, 390 and 1200 px verified the tower sources, switching between both dates, restoring the east-end style only on its campaign and selecting all seven overview symbols. Mobile input was emulated.

## Cologne and the shared packet

The five-building overview now uses the same pinned packet as #12 for Amiens and Cologne. The original Amiens link remains valid. The local axis distinguishes a sourced interruption from a missing record and from slower construction. The shared ruler retains its medieval range. Collision rows use the projected intervals and symbol footprints. See [the review notes](reading-a-year.md) for scope and evidence.

Node 22.16.0 passed type checking, lint, 29 tests and both builds. A temporary combination with #12 passed 36 tests and a production build. Chromium covered English at 1200 px, Russian at 390 px and Spanish at 320 px, the four records, the key, embedded year links, reopening a shared boundary and retaining all eight selectable symbols. Mobile input was emulated. Physical iOS testing remains open. See the 18 December review below for 1473.

## Comparing an editorial proposal

The [Cologne review](reading-a-year.md) keeps the foundation ceremony separate from the construction interval. The review branch verifies the staged packet against the digest from the read-only workflow in #12. The default build excludes the new record. The current snapshot is unchanged.

Node 22.16.0 passed type checking, lint, 31 tests and production build. A temporary combination with #12 passed 43 tests, the root and Pages builds, and the review build. Browser checks at 320, 390 and 1200 px covered alignment, record switching, URL reload, dismissal, the ordinary view, the source link and the standalone comparison. Mobile input was emulated. The interactive comparison covers this staged event only. Automatic publication is disabled.

## Architecture review across the linked inventory · 18 December 2026

The [preview](https://op-continuum-pr-11.onrender.com/review/) now uses the [checked inventory](https://github.com/omegapunctum/CONTINUUM/actions/runs/50344233065) of 33 subjects and 69 rows. The [four summary comparisons](https://op-continuum-pr-11.onrender.com/review/?filter=reviews) include separate evidence for the summary dates of Chartres, Cologne, the Roman Pantheon and the Colosseum. The reviewed notes in scripts/date-reviews.json are a manually curated snapshot of Features, the editorial records and their evidence on 18 December. They must be reviewed again if the summary fields change. The inventory checksum covers the timeline projection only. The companion workflow in #12 checks the summary dates, short title and description separately for each linked object. On 18 December it reported zero differences for both sets.

In the proposed version the 1218 Amiens fire affects the previous cathedral. The main campaign still begins in 1220. In Cologne the ceremony on 15 August 1248 remains distinct from the period beginning in the same year. The 1600 reading shows the documented pause. The seven-claim pilot and ordinary builds retain their original scope.

Local Node 24.24.0 type checking, lint, 34 tests, root, Pages and preview builds passed. Chromium checked all 69 entry IDs and source targets at desktop width, plus filters, search, shared links, both versions and the two timeline readings at 320, 390 and 1200 px. A temporary local combination of the preview and the inventory scripts from #12 passed 52 tests and all three builds. Physical iOS and historical verification of the full inventory remain open.

## Design system v0.3 · 18 December 2026

Compared the 623eb2a reader at 1440 and 390 CSS pixels with the interaction requirements. The old caption sat at the center of the whole row. Opening a card required an extra selection and the family selector shifted the tracks vertically. The preview now follows the anchor, supports mouse, focus and touch, and docks below the canvas on phones with enough space. The native dialog restores the selection after Back, Escape or closing. The intro uses a finite wave transition and supports reduced motion.

The preview uses the same [69-row editorial inventory](https://github.com/omegapunctum/CONTINUUM/actions/runs/50344233065) as cbe4261 in #12. All 33 subjects are available to editors. The illustrated reader retains the five buildings and three artworks. No release packet or Airtable changes.

| Check | Evidence |
| --- | --- |
| INT-01, INT-03 | Chromium exercised pointer transfer into the preview, a one-click desktop open, touch preview and explicit open, keyboard and focus return. |
| INT-05, INT-06 | The same eight marks retain their positions under family and branch focus. The manuscript becomes a selectable dot. The neutral fresco remains visible. Strict exclusion filters are outside this slice. |
| INT-08, INT-09 | The Chartres fire center and rebuilding start align within one pixel. The key distinguishes alterations from construction. Canterbury shows a hatched start window. Separate claims retain their sources. |
| INT-11, INT-12 | Checked 320, 390, 768, 1024 and 1440 px, 844 × 390 landscape, plus a 640 px view at 200% root text size. On a 320 × 568 view all art marks fit above the ruler. Muted text on the raised surface measures 5.28 to 1. This is a token check, not an exhaustive audit. |
| INT-13 | Node 22.16.0 passed type checking, lint, 36 tests, root, Pages and preview builds. A temporary combination with #12 passed 54 tests and all three builds. Touch was emulated. Physical iOS, full browser zoom, and usability with readers remain unverified. |

Promotion of the two staged events remains a separate decision.

## Illustrated reader before zoom changes

[New buildings](https://op-continuum-pr-11.onrender.com/review/?filter=new) and [expanded buildings](https://op-continuum-pr-11.onrender.com/review/?filter=expanded) have their own links, source notes and scope labels. Pair the pilot and Airtable rails only when the pilot has records. The review build passed 36 tests, type checking, lint, root and Pages builds. Local Chromium checked all 108 entries and their source targets at desktop width, all nine revised cards at 320, 390 and 1200 px, saved selection, both staged comparisons and scope notes. Physical iOS remains untested.

## Semantic zoom and style context · 19 December 2026

The [wide overview](https://op-continuum-pr-11.onrender.com/atlas/?view=1000-1650) contains ten architectural subjects and three artworks. [Gothic detail](https://op-continuum-pr-11.onrender.com/atlas/?view=1190-1235) opens a particular dated record. [Renaissance](https://op-continuum-pr-11.onrender.com/atlas/?era=renaissance) includes the Florence dome and La Rotonda. The style heading follows the viewport while explicit emphasis survives navigation. See [Reading a year](reading-a-year.md) for the scope of each classification.

The reader projects 18 existing records for five additional subjects. A read-only comparison covered all 108 architecture records and 38 linked summaries in the editorial snapshot. Neither staged proposal was promoted. The transition dates are navigation choices. Additional campaigns, including nineteenth-century Cologne, can extend past the bounds of the shared view and remain available on local axes.

The reader passed type checking, lint, 42 tests and root, Pages and review builds. Chromium checked placement, style emphasis, date targeting, zoom and Back at 320, 390, 768 and 1440 px, with emulated touch at the two smaller widths. Physical iOS testing remains open.

## Gothic overview

The site prototype's Chartres symbol and a flat-towered Amiens variant identify the two campaigns. Both are schematic building identifiers. The line beneath each symbol retains the visible work interval. The centered Gothic heading toggles emphasis for this shared style. Hover and keyboard focus reveal the caption. Selection opens the existing reader flow on touch and desktop.

Type checking, lint, 13 tests and both static builds passed. Chromium checks at 320, 390 and 1200 px covered symbol loading, stable interval positions when toggling emphasis, both building cards, return to the same range, and the synthetic demo. Desktop hover and emulated touch were checked. Physical iOS testing remains open.

## Summary comparison · 18 December 2026

All 33 linked Features now have an independent fingerprint for the start and end strings, short title and description. The 69 timeline rows retain their existing digest. Replaying the prior and current Airtable reads returned four changed summaries and then zero, with no timeline differences. Type checking, lint, 31 tests and the production build passed locally on Node 24.24.0. The comparison detects edits but cannot establish historical correctness. No reader release changed.

## Architecture review · 19 December 2026

The editorial set contains 38 buildings and 108 records. Saint-Denis, Reims, Notre-Dame de Paris, Salisbury and Durham add 25 records. Santiago, St Peter's, the Florence dome and Hagia Sophia add 14 records to their four existing entries. All 69 previous rows are unchanged. The five new UUIDs and the four revised summaries have a separate comparison in #12. There are 15 buildings with one entry. A single record can be sufficient if there is no evidence for another phase.

The local replay found exactly 39 additions with zero missing precision values. It verified the links to the reviewed sources for each of the nine buildings. Node 24 passed type checking, lint, 32 tests and a root build. The inventory validates structure and detects drift. Human review of source interpretations remains open.

A temporary local combination of both branches passed 55 tests and all three builds. Neither staged event was promoted. The illustrated reader remains unchanged.

## Catalog A01 and A05 · 19 December 2026

The second batch brings the editorial inventory to 40 subjects and 128 records. Bourges and the Taj Mahal add six entries. Versailles, the Alhambra and the Paris Panthéon gain 14 entries and three revised summaries. The 108 earlier records are unchanged. The Taj Mahal adds a third source-dependent start. The catalog has 11 more researched candidates. Their draft evidence stays outside the reader.

The local export replay accepted all 40 Features and kept all six comparison cohorts. Classification tags are populated across the set. Eleven warnings remain, including three missing primary images. The shared ARTEMIS pilot currently expects 30 to 40 Features. Adding another active subject would fail its size check. No change was made to that check, the seven-claim reader snapshot or the two staged additions.

Both branch checks passed on Node 24 (32 inventory branch tests and 43 preview branch tests). A combined local check passed 62 tests and root, Pages and review builds. The editorial page passed Chromium checks at 320, 390 and 1200 px, including all 128 source links at desktop width. The tests verify reference targets and layout, not external availability or the preferred historical interpretation.

## Next task — Separate the comparison cohort from catalog growth

Specify a reversible selection of the 40 pilot UUIDs for ARTEMIS. Test the selection against the current export and a synthetic 41st subject before proposing any change to the shared export.
