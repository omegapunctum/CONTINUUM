# Reading a year

The year picker operates within a building card. Its arrows visit recorded dates, including the anchors of approximate dates and competing accounts. Entering a year inspects the interval between anchors. A locator for a dated record can be shared with `?object=<subject-id>&year=<year>`. A specific mark can also be selected with `entry`. Closing the dialog returns to the original selection and leaves the atlas range unchanged.

The indicator locates a year on the object axis. A date inside a period places that period in context. It does not assert work in every intervening year. The open part of the folded Chartres axis has no known record in this snapshot. No hiatus is inferred. A previous mark is shown as a chronological neighbor, never as proof that an earlier state persisted or caused a later event.

## Chartres

The [cathedral chronology](https://www.cathedrale-chartres.org/cathedrale/monument/lhistoire/les-grandes-dates/) distinguishes rebuilding in 1194 to around 1230 from use of the choir in 1221. The 1221 view links to the broader campaign and the separately dated rose installation. The local view retains both start dates for the north spire. The underlying pinned packet is unchanged.

## King’s College Chapel

Airtable Features UUID `4be29573-1d63-43ab-90da-0438d4b923dc` is linked to overview `recM233T9Bk8Y15xz`. The start precision field was empty on 13 December 2026. The independent evidence below supports a year anchor for this view. The displayed overview spans the foundation and completion of the main structure. It is not treated as an uninterrupted campaign on the local axis.

The five local entries are editorial additions in this review branch, separate from the shared export. All refer to [the College history](https://www.kings.cam.ac.uk/history-chapel), reviewed 13 December 2026.

| Locator | Reading |
| --- | --- |
| 25 July 1446 | Foundation stone laid, a dated event |
| First fifteen years through 1461 | Work on foundations and walls, a summarized phase |
| 1461–1483 | Little construction, distinct from a full stop |
| 1508 through completion by 1515 | Major work resumed in 1508. The end is an upper bound |
| By 1512 | The shell was already roofed, with no exact roofing date inferred |

The local selection is deliberately incomplete. For instance, the College describes additional work under Richard III. Absence of a rendered record is not a historical assertion. The chapel silhouette comes from the original Site.

## Canterbury Cathedral

Four editorial rows for object `81dce408-f483-4bf3-b1a2-2f4e52864517` yield five marks. The first three rows cover the [1174 fire](https://learning.canterbury-cathedral.org/how-did-they-build-that/building-the-cathedral/), [east-end masonry in 1175–1184 and rebuilding of the nave in 1378–1410](https://heritage.kent.gov.uk/Designation/DKE11095). The east end anchors the overview. The silhouette comes from the concept Site.

The fourth row, `recQAEu2o8yYMjuDE`, links two accounts of Bell Harry. The [cathedral archive](https://www.canterbury-cathedral.org/visit/what-will-you-discover/archives-library-and-collections/a-history-of-canterbury-cathedral-in-20-documents/7-the-later-medieval-cathedral-the-building-of-bell-harry/) places the start of work in 1491–1492. Its mark is a window for one event. The [Kent register](https://heritage.kent.gov.uk/Designation/DKE11095) dates construction to 1494–1503. Its mark is a period. Selecting either exposes the other account. The end year in the register does not supply an end for the archive account.

## Cologne Cathedral

Open `/atlas/?object=47080747-1fb1-4dff-aaa7-5d777ef079b2&year=1600`. The pinned architecture packet in this branch is identical to the one checked by [the read-only Airtable comparison](https://github.com/omegapunctum/CONTINUUM/actions/runs/49306113735). The browser reads the snapshot. The comparison covers three Features rows and seven dated records, including the two Amiens records and all four Cologne records. It does not cover every subject in the reader.

- The [cathedral workshop chronology](https://www.koelner-dom.de/downloads/daten-zur-dombauhuette.pdf) anchors the medieval campaign at 1248 and places the interruption around 1520. The choir consecration on 27 September 1322 remains a distinct event inside the campaign.
- Paired strokes mark the interruption in major construction from around 1520 until 1842. The record describes work toward completion. It does not establish a total absence of activity or a closure of the cathedral. Compare the [cathedral's account](https://www.koelner-dom.de/erleben/domgrabung). The [Nano-Cathedral report](https://www.nanocathedral.eu/wp-content/uploads/2017/02/Nanocathedral-D1.4-Report-on-decay-phenomena-min.pdf#page=40) associates 1473 with work on the west front, while work on the nave continued. The [nomination dossier](https://whc.unesco.org/uploads/nominations/292bis.pdf#page=16) gives 1560 for the western section. The rail follows the workshop's approximate date for the suspension of major work. The separate summary uses 1473 for the facade only.
- The [completion campaign](https://www.dombaumeisterev.de/en/cathedral/cologne-cathedral) runs from 1842 to 1880. Both adjoining periods remain selectable at a shared boundary. No point events are generated from boundaries. The full axis remains linear across the long interruption. By contrast, Chartres has a fold covering a gap between records.
- The schematic twin spires identify the building. They do not reconstruct its appearance in the selected year.

## Style context

The heading follows the middle of the visible range. Its two smooth transitions use 1130–1194 and 1420–1515 as editorial waypoints. Multiple styles coexist. A campaign receives a label only through an explicit assignment, never from a year, the current heading or a neighboring record.

The 18 records in `src/atlas/campaigns.json` are a checked subset of the architecture inventory. Tests compare all fields and require each of the five subjects to be complete. Refresh the packet from reviewed rows and check its dates, captions and sources together. Browser code has no access to the Airtable token.

- [Santiago](https://catedraldesantiago.es/en/cathedral/) — the bracket from 1075 to 1211 spans several campaigns. It does not assert continuous work. Select 1211 to see the dedication and its two overlapping intervals.
- [Durham](https://historicengland.org.uk/listing/the-list/list-entry/1161023) — Norman Romanesque for the main body and Early Gothic in England for the [Nine Altars](https://www.durhamcathedral.co.uk/explore/the-cathedral-building-and-grounds/the-chapel-of-the-nine-altars). The upper tower has no assigned style.
- [Saint-Denis](https://www.saint-denis-basilique.fr/en/discover/the-cradle-of-gothic-art) — the Gothic overview locates the choir, 1140–1144. The façade and consecrations have separate marks in detail.
- [Florence](https://duomo.firenze.it/en/discover/dome) and [La Rotonda](https://mediateca.palladiomuseum.org/palladio/opera.php?id=41) — the Renaissance selection covers the dome campaign and the villa. Events involving the lantern and sphere remain distinct.

The earlier Gothic assignments are retained. These assignments are an editorial navigation aid. A window in a building does not automatically inherit the substyle of the entire building.

- Cologne — High Gothic follows the reviewed Airtable substyle on the medieval campaign only.
- Canterbury — Early Gothic in England is the concept Site’s navigation category for the east-end campaign. It does not apply to the nave, tower or cathedral as a whole.
- Chartres and Amiens — High Gothic. See Robert Bork, [Great Spires, chapter 4](https://dsps.lib.uiowa.edu/geometriesofcreation/wp-content/uploads/sites/67/2020/06/8-Chapter4small.pdf#page=20), p. 95, discussion of Amiens and the design principles at Chartres.
- King’s College Chapel — Perpendicular Gothic. See the [description attributed to Historic England](https://www.ecclesiasticallawassociation.org.uk/judgments/roofing/cambridgekingscollegechapel2023eccely1.pdf#page=1), introduction, paragraph 1.
- The art classifications follow the original Site. The Winchester Bible belongs to the Romanesque family. The rose has a family but no assigned substyle. The fresco cycle has no assignment within this hierarchy.

The four substyles cover only the current examples. Other Gothic campaigns stay visible at lower emphasis. A different known family becomes a selectable dot. Changing emphasis does not change temporal coordinates.

## Compare staged events

[Compare the Cologne proposal](https://op-continuum-pr-11.onrender.com/atlas/?object=47080747-1fb1-4dff-aaa7-5d777ef079b2&year=1248&review=proposed) on the review branch. Switch between Current and Proposed without moving the date cursor. Current shows only the medieval construction campaign at 1248. Proposed adds the foundation ceremony on 15 August 1248. Select the construction period below it to inspect both sources separately. Closing the card exits comparison.

The [cathedral history](https://www.koelner-dom.de/erleben/geschichte) explicitly dates the event under Erste Bauzeit, 1248. The calendar day is transcribed from this source. The separate Airtable event records the year. It is not inferred from the existing construction interval.

[Compare Amiens in 1218](https://op-continuum-pr-11.onrender.com/atlas/?object=0e38f9d1-5c22-48ae-89dc-0937f48b1204&year=1218&review=proposed). The [Centre des monuments nationaux](https://www.cathedrale-amiens.fr/decouvrir/histoire-du-monument) places the fire in the previous cathedral in 1218. In Current the cursor stays at 1218 with no record. Proposed adds the event. In both versions construction begins in 1220. The comparison uses the union of year stops and the same bounds for both views.

The [architecture review](https://op-continuum-pr-11.onrender.com/review/) is a Russian editorial page on the same preview. Search by object, event or year. Select a record to see its source. Both rails use the same time coordinates within each object. A pilot rail appears only for buildings in the seven-claim import. Use [new buildings](https://op-continuum-pr-11.onrender.com/review/?filter=new) to compare Bourges with the Taj Mahal across six records. [Expanded buildings](https://op-continuum-pr-11.onrender.com/review/?filter=expanded) shows 17 records across Versailles, the Alhambra and the Paris Panthéon. The previous nine reviews remain accessible via the summary filter. At the [Taj Mahal](https://op-continuum-pr-11.onrender.com/review/?filter=new&object=c4f25a2d-d31d-4efc-a9c2-e8cfe272aa23), the summary covers the mausoleum. The timeline also marks the 1653 completion of the outer buildings and gardens. Records with an alternative start can only open an illustrated comparison if their claim is already in the illustrated atlas. The illustrated reader has separate coverage. The dates filter keeps the Canterbury and Chartres alternatives visible. The star marks the principal plotted value. The archive's start at Canterbury does not establish a completion date.

The [read-only workflow](https://github.com/omegapunctum/CONTINUUM/actions/runs/50489057406) checked all 40 card summaries and 128 timeline records and separately verified the seven pilot records and two proposals. The inventory includes both proposals. Structural checks do not establish historical accuracy. The review build checks both digests. Serve the static output of `CONTINUUM_REVIEW=1 npm run build` locally. Ordinary builds omit the proposals and review directory. Review links cannot approve changes or modify Airtable.
