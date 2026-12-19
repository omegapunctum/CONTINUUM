# KB-08 · Architecture snapshot

Reviewed on 13 December 2026 against the linked Airtable Features and CONTINUUM architecture rows and the [ARTEMIS Features export](https://github.com/omegapunctum/ARTEMIS/blob/main/data/features.json). This is an offline, curated snapshot. The application does not contact Airtable. The review checked row identity, parent UUID, object of work, date meaning, kind, bounds, precision and primary URL for all seven rows. It did not re-audit the historical sources.

| Subject | Shared record | Interpretation |
| --- | --- | --- |
| Amiens | rec4hR92QrsId6aUH | The two claims describe the main structure and the roof frame. The map uses the approximate Features point. The earlier UNESCO point remains a separately attributed alternative in the snapshot. |
| Cologne | recVumBiBORgMCqvj | The legacy Features interval ends in 1473. The four detailed records include a different boundary around 1520 and an explicit hiatus in major construction until 1842. Neither end date is substituted for the other. The 1473 date is now scoped to the west front. See the 18 December comparison below. |
| Maison Carrée | reck9qzEmWLIKlKxW | The first century CE bounds a dating window. ICOMOS gives a narrower 2–5 CE account. DRAC starts at 10 BCE (coordinate −9) with an unspecified upper year. Keep these accounts separate. |

## Replay and rollback

Use Node 22.16.0 and run `node scripts/export-architecture-pilot.mjs /tmp/continuum-kb08` in a clean checkout. Use a fresh directory per revision. Compare the output hashes with `manifest.json`. The current packet digest is `6b37bdc996aa3410989b746da5e0ee463cb43b16433d34af065dd9154f2e115a`. The release ID hashes the formatted input snapshot. Each output file has its own checksum.

To roll back, regenerate from the previously reviewed Git revision into another directory and verify its tests and digests before switching consumers. The manifest is written last. No automated publication or production data changes are included.

The map contains modern reference points. The timeline preserves the same claims without inheriting map geometry or legacy summary dates. Cologne and Nîmes are export fixtures only. The reader uses the Amiens packet. Previous UI keys are retained in the packet for crosswalks.

## Check Airtable snapshot

Run the read-only comparison with `node scripts/check-airtable.mjs` on Node 22.16.0. Supply AIRTABLE_TOKEN and AIRTABLE_BASE through the process environment. In GitHub Actions use repository secrets. The token only needs data.records:read on KNOWLEDGE_BASE. Keep it outside Vite and Render.

The check selects three known Features records and seven dated rows by record ID. It compares identifiers, labels, points, coordinate confidence, parent links, dating types, work subjects, normalized timeline bounds, precision and primary source URLs. This pilot comparison excludes the summary years, which are checked separately below. The check covers the reviewed subset only. It cannot certify new rows, underlying sources or translations.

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

The inventory contains 40 subjects and 128 records (65 periods, 60 events and three dating windows). It is an editorial reference, separate from the seven-claim release. Negative values in this table are historical BCE labels. Preserve them in the comparison. Four start precisions initially appeared empty. Re-reading by record ID confirmed all four exact markers. Three qualified starts remain flagged for editorial review. Structural checks cannot verify historical interpretation or source availability.

The second batch on 19 December added 20 records without replacing any of the previous 108. The [Bourges plan](https://whc.unesco.org/document/190948#page=15) dates the structural work to 1195–1230. The independent dedication and tower records remain visible. For the [Taj Mahal](https://whc.unesco.org/en/list/252/), the statement of outstanding universal value gives 1632 while the short text gives 1631. The inventory preserves the alternative and distinguishes the 1648 mausoleum from the 1653 outbuildings. The [Lions Palace](https://www.alhambra-patronato.es/edificios-lugares/patio-de-los-leones) is dated within Muhammad V's second reign. Its limits form a dating window. The Versailles summary spans the program under Louis XIV. The Paris Panthéon summary starts at the formal laying of the first stone.

In the first batch on 19 December, five new subjects added 25 records. Four earlier subjects gained 14 records and revised summary text. All previous 69 timeline records were preserved. The check now reads more than one page of architecture rows. The [new subjects](https://op-continuum-pr-11.onrender.com/review/?filter=new) and [expanded subjects](https://op-continuum-pr-11.onrender.com/review/?filter=expanded) filters now show the second batch. The first batch remains in the summary comparison. In Durham the Norman nave and Early English chapel share an object. In Salisbury the foundation day and spire dates differ by source. In Reims work on the ambulatory is nested within the choir campaign. Do not sum those intervals.

The second 17 December review added five rows to the 64-row inventory. The Chartres Royal Portal predates the 1194 fire. The two Canterbury west towers were built centuries apart. The Cambridge restart in 1508 is distinct from the main structure being complete by 1515 and from glazing in 1515–1531. Two Villa Savoye references now point to the CMN chronology and the Ur reference points to Penn Museum. These three URL changes preserve the prior temporal fields. No rows were removed.

The candidate packet now has nine claims. Alongside Cologne it adds the [1218 fire at the previous cathedral in Amiens](https://www.cathedrale-amiens.fr/decouvrir/histoire-du-monument). This event predates the 1220 main campaign. Approval remains separate from the comparison. An Airtable edit alone does not dispatch the workflow.

## Feature summary comparison · 18 December 2026

The whole-table check fingerprints each linked Feature's date_start, date_end, title_short and description in that order. The keys are reviewed UUIDs. The file scripts/architecture-inventory.summaries.json contains only hashes keyed by those UUIDs. A missing or changed summary fails the job even when every timeline row is unchanged. The job reports affected reviewed IDs without copying edited text. New objects are covered by the inventory check. The guard does not compare the two date ranges for equality.

- Chartres uses the 1194 fire and 1260 consecration as overview events. The [cathedral chronology](https://www.cathedrale-chartres.org/cathedrale/monument/lhistoire/les-grandes-dates/) places the end of the main construction campaign around 1230.
- Cologne retains 1473 for work on the [west front](https://www.nanocathedral.eu/wp-content/uploads/2017/02/Nanocathedral-D1.4-Report-on-decay-phenomena-min.pdf#page=40). The separate timeline follows the workshop's estimate around 1520. The [nomination file](https://whc.unesco.org/uploads/nominations/292bis.pdf#page=16) also records 1560 for the western part. No uninterrupted construction interval is implied.
- The Roman Pantheon uses the [museum account](https://direzionemuseiroma.cultura.gov.it/pantheon/cenni-storici/) for Hadrian’s work in 118–125 CE. The [brick stamp interpretation](https://ajaonline.org/book-review/3535/) suggests a start under Trajan.
- The [Colosseum chronology](https://colosseo.it/sito/wp-content/uploads/2018/11/Colosseo_carta-dei-servizi.pdf#page=3) distinguishes construction in 72–82 CE from inauguration in 80 CE.

For a reviewed change, run summaryDigests from scripts/architecture-inventory.mjs on an authorized local Features response (the records array with field names). Verify the individual changes against their sources before updating the matching hashes. Keep raw responses private. Re-run the workflow and check the independent preview annotations in #11. Reverting the baseline does not revert Airtable.
