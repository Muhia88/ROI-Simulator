import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, DM_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-dm-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://infinira.org'),
  title: 'Legacy-to-Modern ROI Simulator | Infinira — The Infinite Era',
  description:
    'Calculate your 3-year cost of legacy operational friction, manual handoffs, and disconnected tools in 60 seconds. Export a board-ready ROI business case with Infinira.',
  openGraph: {
    title: 'Legacy-to-Modern ROI Simulator | Infinira',
    description:
      'Quantify your 3-year cost of operational inaction and download a 1-page boardroom modernization business case in under 60 seconds.',
    url: 'https://infinira.org/roi-simulator',
    siteName: 'Infinira',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Legacy-to-Modern ROI Simulator | Infinira',
    description:
      'Quantify your 3-year cost of operational inaction and download a 1-page boardroom modernization business case in under 60 seconds.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen enterprise-grid-bg text-slate-50 print:bg-white print:text-slate-900"
      >
        {children}
      </body>
    </html>
  );
}
