# CONTINUUM

CONTINUUM is an interactive knowledge atlas built around a shared timeline. Architecture is the first subject. Readers enter through a welcome screen and compare ten architectural subjects and three artworks at `/atlas`. English is the default language. Choose Russian or Spanish in the header or link directly with `?lang=ru` or `?lang=es`. The browser remembers explicit choices when storage is available. The original [CONTINUUM site](https://continuum-atlas-vremeni.omegapunctum.chatgpt.site) is the product baseline and the reader-facing destination. This GitHub implementation currently covers a smaller set of interactions.

The repository build is available on [Render](https://op-continuum.onrender.com/atlas/). Render builds the main branch with `npm ci && npm run build` and serves `dist/`. The build writes entry pages for the atlas and the demo so direct links and refreshes work on static hosting.

## Run locally

Use Node.js 22.16.0, as pinned in `.nvmrc`.

```sh
npm ci
npm run dev
```

Open the address printed by Vite. You can also open `/atlas` directly and follow the CONTINUUM link to return to the welcome screen.

## Read the timeline

Hover over a symbol or focus it with Tab to preview its name, date, role and available classification. Click the symbol, press Enter or Space, or use the details button. Touch pins the preview first. Close the card with the close button, Escape or Back after opening it from the atlas. The selection remains visible and can be cleared separately.

The centered style follows the visible years. Select Romanesque, Gothic or Renaissance to emphasize a family without moving the ruler. A substyle leaves siblings visible while reducing other known families to points. Clear the selection with the × button. The heading and the selection are independent.

- `/atlas/?view=1000-1650` shows 13 selectable points. Each point represents a record, so its horizontal center is a navigation aid. Open the preview for the actual dates.
- `/atlas/?era=gothic` shows the principal campaigns and their silhouettes. Try `era=romanesque` or `era=renaissance` for context on either side.
- `/atlas/?view=1190-1235` reveals dated events and periods on the shared ruler. A selection opens the corresponding record on the local axis. The local key explains the marks in that view.

Over the atlas, scroll or drag horizontally through time. Use Ctrl/Command + wheel to zoom around the pointer. On touchscreens, swipe to pan and pinch to zoom. The four buttons under the ruler also work with a keyboard. Closing a building card returns to the current atlas range.

The default atlas compares the main structural campaigns on one ruler. The wider range reaches from Santiago’s construction and consecration span (1075–1211) to Villa La Rotonda (1567–1605). King’s College Chapel starts in 1446. Cologne’s medieval campaign extends to around 1520. Its later completion remains on the object axis. Select a building to inspect its own records, including the fire at Chartres or the roof frame at Amiens. The card links each record to its published source. Both views share the same records and dating. The Chartres card reads six claims from a pinned ARTEMIS snapshot. The fire and consecration retain day precision. Select the paired strokes at the north spire to compare both sourced periods. A labeled break folds the gap between displayed records.

The art lane runs from the approximate start of the Winchester Bible to the Scrovegni Chapel fresco cycle. It shows Chartres's west rose on the same ruler at its approximate installation date. Its card and the cathedral card link to each other at that shared event. The rose is an editorial supplement; the six imported records are unchanged.

![Chartres Cathedral with both north spire dates selected on its local timeline](docs/chartres-card.png)

### Inspect a year

[Read a year](docs/reading-a-year.md) in a building card by entering it or using the arrows to visit dated records. Direct links open that year, for example `/atlas/?object=dc4b7dde-e7b6-4a71-8bf2-0b7056266635&year=1221`. A year without a matching record shows the nearest entries on both sides. Compare Chartres in 1350 with Cologne in 1600, where paired strokes explicitly mark a documented interruption. The style row includes Norman Romanesque and three branches of Gothic.

### Synthetic examples

Open `/atlas/demo` to compare dating conventions on fictional records. Select a mark with a pointer, or use Tab and Enter. The details below the timeline show the selected item's name, temporal meaning, and date. The construction period, the portal's possible installation window, and the spire's two candidate foundation years use identical outer coordinates to demonstrate three different readings. All objects and dates in this example are fictional.

![Architecture timeline with a construction interval, event window, alternative years and single-year events](docs/atlas.png)

Select the gallery construction period or arch foundation, then open the building card. The card places both records on one axis. Selecting a mark changes its caption inside the card. Close the card to resume at the original atlas selection.

![Gallery card with its construction period and arch foundation on one axis](docs/object-card.png)

## Compare a change with the original atlas

Use the original site's welcome screen, architecture silhouettes, style hierarchy and compact object timeline to evaluate reader-facing changes. The illustrated overview in this repository exercises the shared time coordinate and source-backed dates. Use local builds to test that implementation. For a repository-path build, run `npm run build:pages`.

## Verify a change

Run `npm run check` for type checking, ESLint, domain tests, and a production build. Use `npm run preview` after building to serve the output locally.

## Development

- [Development status and next task](docs/next.md)
- [Chartres crosswalk with the shared ARTEMIS export](docs/chartres-crosswalk.md)
- [Application architecture and temporal model](docs/architecture.md)
- [Repository instructions](AGENTS.md)
- [Product concept](https://chatgpt.com/space/page_f28789fc18f481919b4e47013357f878) and [shared data architecture](https://chatgpt.com/space/page_4c04c65a847c8191894d6687b4d7afe3)
