# CONTINUUM

CONTINUUM is an interactive knowledge atlas built around a shared timeline. At `/atlas`, the architecture and art lanes share one ruler. Readers can compare the building campaigns at Chartres and Amiens with the installation of the west rose at Chartres. The reader interface is in Russian. The original [CONTINUUM site](https://continuum-atlas-vremeni.omegapunctum.chatgpt.site) is the product baseline and the reader-facing destination. This GitHub implementation currently covers a smaller set of interactions.

## Run locally

Use Node.js 22.16.0, as pinned in `.nvmrc`.

```sh
npm ci
npm run dev
```

Open the address printed by Vite. You can also open `/atlas` directly and follow the CONTINUUM link to return to the welcome screen.

## Read the timeline

Over the atlas, scroll or drag horizontally through time. Use Ctrl/Command + wheel to zoom around the pointer. On touchscreens, swipe to pan and pinch to zoom. The four buttons under the ruler also work with a keyboard. Closing a building card returns to the current atlas range.

The default atlas compares the main structural campaigns on one ruler, from 1194 to approximately 1230 at Chartres and from 1220 to 1269 at Amiens. Select a silhouette to inspect a building, or select the rose in the art lane to inspect the stained glass. Inside a card, follow the link between Chartres and its west rose. The installation is the same dated claim in both chronologies. Closing the card restores the original atlas position. The card links each record to its published source. Both views share the same records and dating. The day of the fire is shown in the caption while its mark stays on the year axis.

![Chartres Cathedral with the fire selected on its local timeline](docs/chartres-card.png)

### Synthetic examples

Open `/atlas/demo` to compare dating conventions on fictional records. Select a mark with a pointer, or use Tab and Enter. The details below the timeline show the selected item's name, temporal meaning, and date. The construction period, the portal's possible installation window, and the spire's two candidate foundation years use identical outer coordinates to demonstrate three different readings. All objects and dates in this example are fictional.

![Architecture timeline with a construction interval, event window, alternative years and single-year events](docs/atlas.png)

Select the gallery construction period or arch foundation, then open the building card. The card places both records on one axis. Selecting a mark changes its caption inside the card. Close the card to resume at the original atlas selection.

![Gallery card with its construction period and arch foundation on one axis](docs/object-card.png)

## Compare a change with the original atlas

Use the original site's welcome screen, architecture silhouettes, style hierarchy and compact object timeline to evaluate reader-facing changes. The architecture and art view in this repository exercises the shared time coordinate and source-backed dates. Use local builds to test that implementation. For a repository-path build, run `npm run build:pages`.

## Verify a change

Run `npm run check` for type checking, ESLint, domain tests, and a production build. Use `npm run preview` after building to serve the output locally.

## Development

- [Development status and next task](docs/next.md)
- [Application architecture and temporal model](docs/architecture.md)
- [Repository instructions](AGENTS.md)
- [Product concept](https://chatgpt.com/space/page_f28789fc18f481919b4e47013357f878) and [shared data architecture](https://chatgpt.com/space/page_4c04c65a847c8191894d6687b4d7afe3)
