# Development status

## Implemented

CONT-001 introduced the welcome screen, the atlas route, a linear year coordinate across the BCE/CE boundary, and automated checks.

CONT-002 gives the timeline a shared dating model. A solid bar represents a period of work. Hatching represents the possible date range of one event. Discrete candidate years have separate markers. An approximate event keeps a single year anchor, and each boundary of a period can independently be marked approximate. Selecting a mark exposes its date in text.

The demonstration uses synthetic fixtures. Domain tests cover matching numeric bounds with different meanings, approximate dates, invalid inputs, and historical year formatting. Run `npm ci` and `npm run check` on Node.js 22.16.0 to reproduce the repository checks.

CONT-003 adds a gallery card with one local axis for two explicitly linked records. Its extent fits their dates. Both views use the same mark renderer and dating model. The card opens at the selected atlas record and keeps subsequent selections local. On desktop it is centered. On small screens it sits at the bottom.

Browser checks against the production build covered 320, 390, and 1200 px, touch and keyboard selection, dismissal, focus restoration, unchanged page scroll and atlas ruler, and reopening from the active atlas mark.

CONT-004 introduces a bounded, movable atlas viewport. Wheel and drag pan the visible dates. Modifier-wheel and pinch zoom around the interaction point. Buttons support keyboard navigation. Mark positions and adaptive year ticks share the same projection. The renderer clips continuous intervals and only shows discrete candidates present in the viewport. The object card retains its own scale.

Ten tests cover date semantics, viewport limits, anchored zoom and responsive ruler density. Chromium interaction checks covered mouse-wheel and touch input, zoom, keyboard navigation, and reopening the atlas at the same range after inspecting the building at 320, 390 and 1200 px. The input checks used emulated touch, with physical iOS testing still open.

## Next task — CONT-005: Trace one real building from source to card

Use the editorial Airtable records for Chartres Cathedral to identify one documented construction phase and one separately dated event. Preserve stable identifiers, original dating, and source references. Check the records against the source before including a small read-only fixture. The atlas and card must agree on each date and communicate any uncertainty in the same way.
