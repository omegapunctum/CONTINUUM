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

CONT-007 brings the first cross-topic example from the concept Site into the React atlas. The Chartres west rose appears in the art lane below the two cathedral campaigns. A single circa-1215 installation claim appears on the shared axis and in both object histories. The cathedral's [visitor guide](https://www.cathedrale-chartres.org/wp-content/uploads/2025/11/Fiche-KT-Francais.pdf) supports the installation and its setting. The artwork uses the concept Site ID. An editorial Airtable crosswalk for it is still pending.

Type checking, lint, all 12 tests, production and repository-path builds passed locally. Chromium checks at 320 and 390 px with emulated touch and at 1200 px with keyboard input covered related-object navigation, source dating, focus return and preservation of the atlas range. Physical iOS testing remains open.

## Next task — Compare a second documented building and artwork

Bring the Hall of Mirrors and its ceiling from the concept Site into the same two lanes. Check their separate dates and verify that readers can navigate from the Gothic period to Versailles without losing their place when inspecting either object.
