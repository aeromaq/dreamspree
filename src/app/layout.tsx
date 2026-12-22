import type { Metadata, Viewport } from 'next';
import { Bricolage_Grotesque, Manrope } from 'next/font/google';
import type { ReactNode } from 'react';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { PageMotion } from '@/components/layout/PageMotion';
import { SameRouteScroll } from '@/components/layout/SameRouteScroll';
import { ScrollRestore } from '@/components/layout/ScrollRestore';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { ActionsProvider } from '@/components/providers/ActionsProvider';
import { CartProvider } from '@/components/providers/CartProvider';
import { ContentProvider } from '@/components/providers/ContentProvider';
import { ModalHost, ModalProvider } from '@/components/providers/ModalProvider';
import { TodayProvider } from '@/components/providers/TodayProvider';
import { ToastProvider } from '@/components/providers/ToastProvider';
import { getSiteContent } from '@/lib/cms/content';
import { todayISO } from '@/lib/dates';
import '@/styles/styles.css';
import '@/styles/components.css';
import '@/styles/visa.css';
import '@/styles/responsive.css';

const manrope = Manrope({ subsets: ['latin'], weight: 'variable', variable: '--font-manrope', display: 'swap' });
// Display face for headings and prices: a grotesque with poster character, at its tighter optical sizes
const bricolage = Bricolage_Grotesque({ subsets: ['latin'], weight: 'variable', axes: ['opsz', 'wdth'], variable: '--font-bricolage', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://dreamspree.vercel.app'),
  title: {
    default: 'Your next great story starts here · Dreamspree Travel & Tours',
    template: '%s · Dreamspree Travel & Tours',
  },
  description: 'Curated travel packages, visa assistance and human travel consultants for Filipino travelers. Dreamspree stands behind your whole trip.',
  icons: {
    icon: [{ url: '/favicon.ico', sizes: '48x48' }, { url: '/assets/icons/favicon.svg', type: 'image/svg+xml' }],
    apple: '/assets/icons/apple-touch-icon.png',
  },
  manifest: '/site.webmanifest',
};

export const viewport: Viewport = { themeColor: '#14301C' };

export default async function RootLayout({ children }: { children: ReactNode }) {
  const content = await getSiteContent();
  return (
    // data-scroll-behavior: the CSS uses smooth scrolling for in-page links; this tells
    // Next.js to switch it off during route changes so each new page starts at the top
    // instantly (a slow smooth scroll was being cancelled by the scroll animations).
    <html lang="en" className={`${manrope.variable} ${bricolage.variable}`} data-scroll-behavior="smooth">
      <body className="page">
        <a className="skip-link" href="#main">Skip to content</a>
        <ContentProvider content={content}>
          <TodayProvider today={todayISO()}>
            <ToastProvider>
              <CartProvider>
                <ModalProvider>
                  <ActionsProvider>
                    <SiteHeader />
                    <main id="main">{children}</main>
                    <SiteFooter />
                    <CartDrawer />
                    <ModalHost />
                    <PageMotion />
                    <SameRouteScroll />
                    <ScrollRestore />
                  </ActionsProvider>
                </ModalProvider>
              </CartProvider>
            </ToastProvider>
          </TodayProvider>
        </ContentProvider>
      </body>
    </html>
  );
}
