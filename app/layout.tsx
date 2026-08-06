import type {Metadata} from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AdTrack Dashboard',
  description: 'Laporan Harian Iklan',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="id">
      <body className="bg-[#0A0A0A] m-0 p-0 overflow-hidden" suppressHydrationWarning>{children}</body>
    </html>
  );
}
