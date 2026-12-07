import type { Metadata } from 'next';
import { TravelCart } from '@/components/cart/TravelCart';

export const metadata: Metadata = {
  title: 'Travel Cart',
  description: 'Your Dreamspree Travel Cart: packages, visa assistance, flights, hotels, transport, cruises and insurance in one place, sent to a consultant as one quotation request.',
};

/* The cart lives in this browser's localStorage, so the page body renders on the client. */
export default function CartPage() {
  return <TravelCart />;
}
