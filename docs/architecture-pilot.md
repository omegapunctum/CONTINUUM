# KB-08 · Architecture snapshot

Reviewed on 13 December 2026 against the linked Airtable Features and CONTINUUM architecture rows and the [ARTEMIS Features export](https://github.com/omegapunctum/ARTEMIS/blob/main/data/features.json). This is an offline, curated snapshot. The application does not contact Airtable. The review checked row identity, parent UUID, object of work, date meaning, kind, bounds, precision and primary URL for all seven rows. It did not re-audit the historical sources.

| Subject | Shared record | Interpretation |
| --- | --- | --- |
| Amiens | rec4hR92QrsId6aUH | The two claims describe the main structure and the roof frame. The map uses the approximate Features point. The earlier UNESCO point remains a separately attributed alternative in the snapshot. |
| Cologne | recVumBiBORgMCqvj | The legacy Features interval ends in 1473. The four detailed records include a different boundary around 1520 and an explicit hiatus in major construction until 1842. Neither end date is substituted for the other. The legacy summary requires editorial review. |
| Maison Carrée | reck9qzEmWLIKlKxW | The first century CE bounds a dating window. ICOMOS gives a narrower 2–5 CE account. DRAC starts at 10 BCE (coordinate −9) with an unspecified upper year. Keep these accounts separate. |

## Replay and rollback

Use Node 22.16.0 and run `node scripts/export-architecture-pilot.mjs /tmp/continuum-kb08` in a clean checkout. Use a fresh directory per revision. Compare the output hashes with `manifest.json`. The current packet digest is `6b37bdc996aa3410989b746da5e0ee463cb43b16433d34af065dd9154f2e115a`. The release ID hashes the formatted input snapshot. Each output file has its own checksum.

To roll back, regenerate from the previously reviewed Git revision into another directory and verify its tests and digests before switching consumers. The manifest is written last. No automated publication or production data changes are included.

The map contains modern reference points. The timeline preserves the same claims without inheriting map geometry or legacy summary dates. Cologne and Nîmes are export fixtures only. The reader uses the Amiens packet. Previous UI keys are retained in the packet for crosswalks.

## Check Airtable snapshot

Run the read-only comparison with `node scripts/check-airtable.mjs` on Node 22.16.0. Supply AIRTABLE_TOKEN and AIRTABLE_BASE through the process environment. In GitHub Actions use repository secrets. The token only needs data.records:read on KNOWLEDGE_BASE. Keep it outside Vite and Render.

The check selects three known Features records and seven dated rows by record ID. It compares identifiers, labels, points, coordinate confidence, parent links, dating types, work subjects, normalized timeline bounds, precision and primary source URLs. It deliberately ignores the older summary years. The check covers the reviewed subset only. It cannot certify new rows, underlying sources or translations.

Failures report configuration, HTTP status or the affected reviewed IDs and field names. Check the source before editing the packet, then regenerate the release and review the diff. A failed check leaves the last reviewed export intact. No automatic changes to the site, Git history or Airtable are made.

## Staged comparison · 15 December 2026

The approved snapshot has seven claims. The separate proposal adds one Cologne event from [the cathedral history](https://www.koelner-dom.de/erleben/geschichte), Erste Bauzeit, 1248. The foundation stone was laid on 15 August. The existing medieval construction period has a different identity and source. No event is inferred from that period. The source transcription and day are curated separately from the Airtable year.

Run `node scripts/check-airtable.mjs /tmp/architecture-review` with a fresh output directory and the environment described above. Without an output path the strict command still checks only the approved snapshot and reports drift while an addition is pending. The workflow runs on relevant pushes to the pilot branch. Use manual dispatch after it is on main. Editing Airtable alone does not trigger a workflow.

1. Read the Features backlinks as an unordered set for each scoped subject. Unknown additions, deletions or changed parent links halt the comparison. Review identity and evidence before staging an addition in `src/atlas/architecture-proposal.json`. Its base must match the pinned release digest.
2. Compare the staged projection to the two Airtable tables. Only reviewed fields are requested. Unknown precision, invalid dates, relinking and source changes stop the run. A valid but unstaged date change produces a blocked comparison without reusing the old citation. Investigate it in the editorial base before revising the snapshot.
3. Open the Actions artifact's index.html and review.json. The two rails use the same extent for each change. Pending means the proposal matches the scoped records and still needs approval. Blocked means do not promote. Matched means no staged differences. Public reports contain approved labels, staged sources and validated years and precision only. No raw responses or secret values are included.
4. Approval and publication are separate. After source and visual review, apply the accepted claim to the pinned packet in a reviewed change, update its review date, clear the proposal and point its base at the new release digest. Update affected reader mappings, run tests and check the new release. Rollback uses the prior reviewed revision. No workflow writes to the base or deploys the proposal.

## Whole-table inventory · 17 December 2026

The read-only workflow now pages through the architecture table, then reads Features in batches of 25 linked records. It verifies one parent per claim, unique identities, reverse links, supported date shapes, bounds and HTTPS source syntax. It compares a sorted editorial projection with the checked-in inventory and reports additions, removals and changed rows. A mismatch fails the job. The smaller evidence comparison still runs independently. No raw fields from future changes are logged or uploaded.

The inventory contains 33 subjects and 69 records (42 periods, 25 events and two dating windows). It is an editorial reference, separate from the seven-claim release. Negative values in this table are historical BCE labels. Preserve them in the comparison. Four start precisions initially appeared empty. Re-reading by record ID confirmed all four exact markers. Two qualified starts remain flagged for editorial review. Structural checks cannot verify historical interpretation or source availability.

The second 17 December review added five rows to the 64-row inventory. The Chartres Royal Portal predates the 1194 fire. The two Canterbury west towers were built centuries apart. The Cambridge restart in 1508 is distinct from the main structure being complete by 1515 and from glazing in 1515–1531. Two Villa Savoye references now point to the CMN chronology and the Ur reference points to Penn Museum. These three URL changes preserve the prior temporal fields. No rows were removed.

The candidate packet now has nine claims. Alongside Cologne it adds the [1218 fire at the previous cathedral in Amiens](https://www.cathedrale-amiens.fr/decouvrir/histoire-du-monument). This event predates the 1220 main campaign. Approval remains separate from the comparison. An Airtable edit alone does not dispatch the workflow.
