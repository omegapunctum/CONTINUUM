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
