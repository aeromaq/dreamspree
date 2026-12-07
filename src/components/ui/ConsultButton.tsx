'use client';
import type { ReactNode } from 'react';
import { useActions } from '@/components/providers/ActionsProvider';
import type { EnquiryPrefill } from '@/types';

/** Opens the consultant enquiry (optionally pre-filled). Replaces [data-consult] / [data-enquiry]. */
export function ConsultButton({ className = 'btn btn--primary', pre, children }: { className?: string; pre?: EnquiryPrefill; children: ReactNode }) {
  const { openConsult, openEnquiry } = useActions();
  return <button type="button" className={className} onClick={() => (pre ? openEnquiry(pre) : openConsult())}>{children}</button>;
}
