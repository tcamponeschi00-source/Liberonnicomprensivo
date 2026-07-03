import './globals.css';
import { Playfair_Display, Source_Serif_4, Inter } from 'next/font/google';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

// Testata/logo: Playfair Display 900 (broadsheet autorevole).
const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['700', '900'],
  variable: '--font-playfair',
  display: 'swap',
});

// Corpo articoli e titoli: Source Serif 4.
const sourceSerif = Source_Serif_4({
  subsets: ['latin'],
  weight: ['400', '600', '700'],
  variable: '--font-source-serif',
  display: 'swap',
});

// UI (label, nav, badge): Inter.
const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata = {
  title: 'Liberonnicomprensivo — Il quotidiano che comprende tutto',
  description:
    'Liberonnicomprensivo: notizie e approfondimenti di politica, geopolitica, esteri, cultura e sport.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="it" className={`${playfair.variable} ${sourceSerif.variable} ${inter.variable}`}>
      <body className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 w-full">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
