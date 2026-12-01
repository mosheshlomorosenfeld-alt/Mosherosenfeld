import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/bodoni-moda/opsz.css';
import '@fontsource-variable/instrument-sans/wdth.css';
import './globals.css';
import { AudioProvider } from '../components/AudioProvider';
import { AudioPlayer } from '../components/AudioPlayer';
import { SiteHeader } from '../components/SiteHeader';
import { Footer } from '../components/Footer';

export const metadata: Metadata = {
  title: 'Moshe Rosenfeld — Mind Games, out now',
  description:
    'Music production, songwriting, vocals and event production by Moshe Rosenfeld, out of TABC Studio 1600 in New Jersey.',
  openGraph: {
    title: 'Rosenfeld Productions',
    description: 'Make sound move. Production, songwriting, vocals and events by Moshe Rosenfeld.',
  },
};

export const viewport: Viewport = { themeColor: '#cfe6f7' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AudioProvider>
          <a className="skip" href="#main">Skip to content</a>
          <SiteHeader />
          <main id="main">{children}</main>
          <Footer />
          <AudioPlayer />
        </AudioProvider>
      </body>
    </html>
  );
}
