'use client';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { todayISO } from '@/lib/dates';

/* The server passes the date it rendered with, so hydration sees the same
   departures and date limits. After mount the browser's own Manila date wins
   (it differs only when a cached page was rendered on an earlier day). */
const TodayContext = createContext<string>('');

export function TodayProvider({ today, children }: { today: string; children: ReactNode }) {
  const [value, setValue] = useState(today);
  useEffect(() => {
    const now = todayISO();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-off sync with the browser clock after hydration
    if (now !== value) setValue(now);
  }, [value]);
  return <TodayContext.Provider value={value}>{children}</TodayContext.Provider>;
}

export const useToday = () => useContext(TodayContext) || todayISO();
