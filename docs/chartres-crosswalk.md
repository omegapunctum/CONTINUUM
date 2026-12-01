# Chartres temporal crosswalk

The ARTEMIS v1 packet contains six claims about one building. The integrated architecture pilot displays two of them. Use the packet as the offline input for the next implementation and keep its edition pinned. [ARTEMIS fixture at the merge of #495](https://github.com/omegapunctum/ARTEMIS/blob/bd0f119122773e774eae4420fea89c7a10ecb1ab/fixtures/chartres_export/v1/claims.json)

| Claim | Editorial row | Reading | Current capability |
| --- | --- | --- | --- |
| fire | recvQL2KSWpE4jMNP | Fire on June 10, 1194 | Present. The axis uses 1194 and the caption preserves the day. |
| gothic-rebuild | recrOgPC0vot999OS | Main rebuilding campaign from 1194 to about 1230 | Present. Only the end has approximate precision. |
| choir-in-use | recg8JJeyGgX4x4Ly | Use of the choir attested in 1221 | A point fits the axis. The adapter must retain the attestation role and the choir as its subject. First use and completion remain undetermined. |
| gables | rechS0k3eG0VWRKV0 | Construction of three gables, 1245–1250 | A bounded work interval fits the current model. Its subject is part of the building. |
| consecration | recOWKV5HUimmjetA | Consecration on October 17, 1260 | A point with a day-precision caption fits the current model. The event places no bound on construction. |
| north-spire | recX6HfgpFsuVOxAT | Two accounts of a construction interval, 1506–1513 and 1507–1513 | One claim has two source-linked versions of its start. The current alternatives type describes discrete event years and the entry has only one source slot. Both the shared end and each account's evidence must survive projection. |

## Minimum projection contract

- Retain the packet's subject UUID, claim ID and input record ID. The two existing reader entry IDs equal their editorial row IDs. Keep those stable when generating the reader projection.
- Carry each claim's subject and role separately from its label and visual mark. Keep year coordinates for layout. Preserve the source date string, day precision and the precision of each boundary independently.
- Attach the URL and locator to each dated account. For the spire, show one selectable construction claim with two attributed versions. A date window would assign the wrong temporal meaning.
- Keep the main Gothic campaign on the global overview. Put the other assertions inside the object card. Preserve the current source for each displayed record and keep unknown dates unbounded.

## Acceptance check for the adapter

Load the pinned packet offline. Assert one subject, six distinct claim IDs, six distinct input records and seven dated accounts. Verify both full day dates, the approximate rebuilding end, the attested use role, the subject of the gables claim and the two independently sourced spire intervals. Replaying the same input must preserve IDs and ordering. Exercise both source choices in the card and restore the atlas viewport on close.
