'use client';
/* Hands the CMS content loaded by the root layout to every client component. */
import { createContext, useContext, type ReactNode } from 'react';
import { setSiteContent, type SiteContent } from '@/lib/content';

const ContentContext = createContext<SiteContent | null>(null);

export function useSiteContent(): SiteContent {
  const ctx = useContext(ContentContext);
  if (!ctx) throw new Error('useSiteContent must be used inside ContentProvider');
  return ctx;
}

export function ContentProvider({ content, children }: { content: SiteContent; children: ReactNode }) {
  // Before children render, so plain helpers (catalog lookups, cart descriptions) see it too
  setSiteContent(content);
  return <ContentContext.Provider value={content}>{children}</ContentContext.Provider>;
}
