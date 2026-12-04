import { describeDating, type Dating } from '../domain/dating.ts';

export type DatedAccount = {
  dating: Dating;
  source: { url: string; locator: string; title?: string; originalDate: string; displayDate?: string };
};

export type TimelineEntry = {
  id: string;
  label: string;
  shortLabel?: string;
  dating: Dating;
  source?: DatedAccount['source'];
  claimId?: string;
  role?: string;
  subject?: string;
  otherAccounts?: readonly DatedAccount[];
};

export type Building = {
  id: string;
  label: string;
  entries: readonly [TimelineEntry, ...TimelineEntry[]];
};

export type Artwork = Building & { hostId: string };
export type AtlasObject = Building | Artwork;

export function entryDate(entry: TimelineEntry): string {
  return [entry, ...(entry.otherAccounts ?? [])]
    .map(account => account.source?.displayDate ?? describeDating(account.dating).text)
    .join(' или ');
}
