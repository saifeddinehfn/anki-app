import localFont from 'next/font/local';
import './globals.css';

const manrope = localFont({ src: './fonts/Manrope.ttf', variable: '--font-latin', display: 'swap', weight: '200 800' });
const arabic = localFont({ src: [
  { path: './fonts/IBMPlexSansArabic-Regular.woff2', weight: '400' },
  { path: './fonts/IBMPlexSansArabic-Medium.woff2', weight: '500' },
  { path: './fonts/IBMPlexSansArabic-SemiBold.woff2', weight: '600' },
], variable: '--font-arabic', display: 'swap' });

export const metadata = {
  title: 'Learn French · Un peu chaque jour',
  description: 'Écoutez, imitez, mémorisez et prenez la parole. Votre parcours de français, avec une aide en arabe.',
  applicationName: 'Learn French',
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, title: 'Learn French', statusBarStyle: 'default' },
  icons: { icon: '/learn-french-logo.png', apple: '/learn-french-logo.png' },
};
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#ffffff' };

export default function RootLayout({ children }) {
  return <html lang="fr" className={`${manrope.variable} ${arabic.variable}`}><body>{children}</body></html>;
}

