import { describeDating, type Dating } from '../domain/dating.ts';

export type TimelineEntry = {
  id: string;
  label: string;
  shortLabel?: string;
  dating: Dating;
  source?: { url: string; locator: string; originalDate: string; displayDate?: string };
};

export type AtlasObject = {
  artwork?: { hostId: string; medium: string };
  id: string;
  label: string;
  entries: readonly [TimelineEntry, ...TimelineEntry[]];
};

export function entryDate(entry: TimelineEntry): string {
  return entry.source?.displayDate ?? describeDating(entry.dating).text;
}
