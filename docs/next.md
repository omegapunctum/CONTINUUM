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

## KB-08 · Shared architecture snapshot

The [pilot](architecture-pilot.md) now tracks the three current Features records and seven dated claims. Amiens uses its shared UUID. Cologne retains the documented hiatus and the 1473 summary applies to the west front. The Maison Carrée evidence preserves three accounts, including an unknown upper year. Map and timeline exports are independently reproducible from the pinned input. The read-only comparison now checks reviewed fields against Airtable without changing the export. On 14 December the connector returned all ten expected rows and the comparison matched the pinned release. Node 22.16.0 passed type checking, lint, 20 tests and the production build. These checks do not prove GitHub secret access.

Type checking, lint, 17 tests, the root build and the Pages build passed on Node 22.16.0. Chromium checks covered both Amiens entries, the source link and return to the same ruler at 320, 390 and 1200 px. Touch was emulated.

The [staged comparison](architecture-pilot.md) adds an evidence-backed foundation event for visual review. The previous seven-claim release remains intact. Unknown links block the export and valid, unreviewed date changes produce an explicitly blocked comparison. Type checking, lint, 25 tests and a production build passed on Node 22.16.0. The comparison replayed three objects and eight linked records. Its review state is pending, with one addition.

The full architecture inventory now covers 33 linked subjects and 69 records. The latest review added five Gothic rows and replaced three source URLs. An initial read lacked four precision values. A fresh lookup by ID recovered all four and two qualified starts remain visible. The candidate adds the 1218 Amiens fire alongside the 1248 Cologne foundation. The approved export still has seven records. Type checking, lint, 29 tests and a root build passed locally. Historical validation for the full inventory remains open.

## Static hosting

The root build now includes static entries for the welcome page, atlas and demo. The GitHub Pages build uses the same generator with the repository base path.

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
