'use client';
import Link from 'next/link';
import { useActions } from '@/components/providers/ActionsProvider';
import { Icon } from '@/components/ui/Icon';
import { serviceInSentence } from '@/lib/visa';

/** Apply online, add to the Travel Cart (visas), or ask a consultant. */
export function ServiceActions({ name, kind, cartId, country, applyHref, light }: {
  name: string; kind: 'visa' | 'passport'; cartId: string; country: string; applyHref: string | null; light?: boolean;
}) {
  const { openEnquiry, openCartNew } = useActions();
  const inSentence = serviceInSentence(name, kind);
  const ghost = light ? 'btn btn--ghost-light' : 'btn btn--ghost';
  return (
    <div className="service-actions">
      {applyHref ? <Link className={light ? 'btn btn--lime btn--lg' : 'btn btn--primary btn--lg'} href={applyHref}>Apply online <Icon name="arrowRight" /></Link> : null}
      {kind === 'visa' ? (
        <button type="button" className={ghost} onClick={() => openCartNew('visa', { country: cartId })}><Icon name="bagPlus" /> Add to Travel Cart</button>
      ) : null}
      <button type="button" className={ghost} onClick={() => openEnquiry({
        service: 'visa', destination: country || 'Other', title: `Ask about the ${inSentence}`,
        message: `I have a question about the ${inSentence}.`,
      })}><Icon name="headset" /> Ask a consultant</button>
    </div>
  );
}
