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

export type Artwork = Building & { hostId: string; medium: string; description: string };

export function entryDate(entry: TimelineEntry): string {
  return [entry, ...(entry.otherAccounts ?? [])]
    .map(account => {
      if (account.source?.displayDate) return account.source.displayDate;
      const { first, text } = describeDating(account.dating);
      return first >= 1000 ? text.replaceAll(' н. э.', '') : text;
    })
    .join(' или ');
}
