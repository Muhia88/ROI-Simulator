import type { Metadata } from 'next';
import RoiSimulator from '@/components/roi/RoiSimulator';

export const metadata: Metadata = {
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
    images: [
      {
        url: '/opengraph-image',
        width: 1200,
        height: 630,
        alt: 'Infinira Legacy-to-Modern ROI Simulator',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Legacy-to-Modern ROI Simulator | Infinira',
    description:
      'Quantify your 3-year cost of operational inaction and download a 1-page boardroom modernization business case in under 60 seconds.',
    images: ['/opengraph-image'],
  },
};

export default function RoiSimulatorPage() {
  return <RoiSimulator />;
}
