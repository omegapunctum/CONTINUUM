import { useEffect, useRef, useState } from 'react';
import type { TimelineEntry } from './records';

export function usePreview() {
  const [peek, setPeek] = useState<TimelineEntry>();
  const timer = useRef<number | undefined>(undefined);
  function hold() { window.clearTimeout(timer.current); }
  function hide() { hold(); setPeek(undefined); }
  function leave() { hold(); timer.current = window.setTimeout(hide, 210); }
  function enter(entry: TimelineEntry) {
    hold();
    timer.current = window.setTimeout(() => setPeek(entry), 140);
  }
  function focus(entry: TimelineEntry) { hold(); setPeek(entry); }
  useEffect(() => hold, []);
  return { peek, hold, hide, leave, enter, focus };
}
