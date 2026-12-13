import type { Language } from '../domain/time.ts';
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
  evidenceGroup?: string;
  role?: string;
  subject?: string;
  otherAccounts?: readonly DatedAccount[];
};

export type Building = {
  id: string;
  label: string;
  entries: readonly [TimelineEntry, ...TimelineEntry[]];
};

export type Artwork = Building & { hostId?: string; medium: string };

export function entryDate(entry: TimelineEntry, language: Language = 'ru'): string {
  return [entry, ...(entry.otherAccounts ?? [])]
    .map(({source, dating}) => {
      if (language === 'ru' && source?.displayDate) return source.displayDate;
      if (source?.originalDate && /^\d{4}-\d{2}-\d{2}$/.test(source.originalDate)) {
        return new Intl.DateTimeFormat(language === 'en' ? 'en-GB' : language, {
          day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
        }).format(new Date(source.originalDate));
      }
      const prefix = entry.role === 'attested_by' ? { ru: 'К ', en: 'By ', es: 'Para ' }[language] : '';
      return prefix + describeDating(dating, language, describeDating(dating).first < 1000).text;
    })
    .join({ ru: ' или ', en: ' or ', es: ' o ' }[language]);
}
