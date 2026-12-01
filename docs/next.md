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

## Next task — CONT-006: Compare two Gothic buildings on one axis

Choose a second cathedral with a sourced construction campaign in the editorial base. Display both buildings in the same time window and verify that each card opens only its own records. Use the comparison to decide which details belong on the global atlas and which belong inside a building.
