/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Su Vercel il file tracing include solo i file importati: forziamo
  // l'inclusione di db/schema.sql, letto a runtime per creare le tabelle.
  experimental: {
    outputFileTracingIncludes: {
      '/**/*': ['./db/schema.sql'],
    },
  },
  images: {
    // Le immagini sono servite da URL esterni (nessun upload locale).
    // Abilitiamo qualunque host remoto https per i field image_url.
    remotePatterns: [
      { protocol: 'https', hostname: '**' },
      { protocol: 'http', hostname: '**' },
    ],
  },
};

module.exports = nextConfig;
