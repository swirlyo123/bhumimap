import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'BhumiMap — Land Records Intelligence Platform',
  description: 'Interactive land records platform for Devanahalli and Bangalore Urban districts, Karnataka',
  icons: { icon: '/favicon.ico' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
