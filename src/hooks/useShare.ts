'use client';
import { useCallback } from 'react';
import { useToast } from '@/components/providers/ToastProvider';

/** Native share sheet where available, otherwise copy the link. */
export function useShare() {
  const toast = useToast();
  return useCallback(async (title: string, url: string) => {
    try {
      if (navigator.share) { await navigator.share({ title, url }); return; }
    } catch { return; /* cancelled */ }
    try { await navigator.clipboard.writeText(url); toast('Link copied to clipboard.'); } catch { toast('Copy this link: ' + url); }
  }, [toast]);
}
