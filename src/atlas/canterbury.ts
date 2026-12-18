import type { Building, TimelineEntry } from './records.ts';

const register = 'https://heritage.kent.gov.uk/Designation/DKE11095';
const archive = 'https://www.canterbury-cathedral.org/visit/what-will-you-discover/archives-library-and-collections/a-history-of-canterbury-cathedral-in-20-documents/7-the-later-medieval-cathedral-the-building-of-bell-harry/';
const period = (start: number, end: number): TimelineEntry['dating'] => ({
  kind: 'period', start: { year: start, precision: 'exact' }, end: { year: end, precision: 'exact' },
});

// The register dates a period. The archive only dates its start. The two
// readings share an editorial claim, not an asserted common end date.
const towerClaim = 'recQAEu2o8yYMjuDE';
export const canterbury: Building = {
  id: '81dce408-f483-4bf3-b1a2-2f4e52864517',
  label: 'Кентерберийский собор',
  entries: [
    { id: 'recIFXmRya8O3pDu3', label: 'Основная кладка восточной части', dating: period(1175, 1184),
      source: { url: register, locator: 'Kent · DKE11095 · East side', originalDate: '1175-84' } },
    { id: 'rec5vqLHUQITIdaUe', label: 'Пожар в соборе',
      dating: { kind: 'event', when: { year: 1174, precision: 'exact' } },
      source: { url: 'https://learning.canterbury-cathedral.org/how-did-they-build-that/building-the-cathedral/',
        locator: 'Canterbury Cathedral · 1174', originalDate: '1174' } },
    { id: 'recJrQLh2ovbajINe', label: 'Перестройка нефа', role: 'remodelling', dating: period(1378, 1410),
      source: { url: register, locator: 'Kent · DKE11095 · Nave', originalDate: '1378–1410' } },
    { id: towerClaim + '-archive', evidenceGroup: towerClaim, label: 'Начало работ над башней Белл-Гарри',
      dating: { kind: 'window', earliest: 1491, latest: 1492 },
      source: { url: archive, locator: 'Canterbury Cathedral · Bell Harry', originalDate: '1491-2' } },
    { id: towerClaim, evidenceGroup: towerClaim, label: 'Строительство башни Белл-Гарри', dating: period(1494, 1503),
      source: { url: register, locator: 'Kent · DKE11095 · Bell Harry', originalDate: '1494–1503' } },
  ],
};
