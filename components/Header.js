// Header — Server Component: legge site_settings e le categorie dal database.
// Mostra la testata "Liberonnicomprensivo", la barra utility e la navigazione.

import Link from 'next/link';
import { getSettings, getCategories } from '@/db';
import { getCurrentUser } from '@/lib/session';
import LogoutButton from '@/components/LogoutButton';

export const dynamic = 'force-dynamic';

function todayLabel() {
  return new Date().toLocaleDateString('it-IT', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export default async function Header() {
  const [settings, categories] = await Promise.all([getSettings(), getCategories()]);
  const user = getCurrentUser();
  const accent = settings?.accent_color || '#a1271f';
  const tagline = settings?.tagline || '';

  return (
    <header style={{ '--accent': accent }}>
      {/* Barra utility: data a sinistra, account a destra */}
      <div className="border-b border-neutral-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-1.5 flex items-center justify-between text-xs font-sans text-neutral-600">
          <span className="capitalize">{todayLabel()}</span>
          <nav className="flex items-center gap-3">
            {user ? (
              <>
                <span className="hidden sm:inline">Ciao, {user.name}</span>
                {user.role === 'redattore' && (
                  <Link href="/dashboard" className="hover:underline font-medium">
                    Dashboard
                  </Link>
                )}
                <LogoutButton />
              </>
            ) : (
              <>
                <Link href="/login" className="hover:underline">Accedi</Link>
                <Link href="/registrati" className="hover:underline">Registrati</Link>
              </>
            )}
          </nav>
        </div>
      </div>

      {/* Testata con logo Playfair Display 900 */}
      <div
        className="bg-paper"
        style={{ borderTop: `4px solid ${accent}` }}
      >
        {/* Filetto sottile separato (doppio filetto broadsheet) */}
        <div className="border-t border-neutral-300" />
        <div className="mx-auto max-w-6xl px-4 py-6 text-center">
          <Link href="/">
            <h1 className="font-display font-black tracking-tight text-4xl sm:text-6xl text-ink leading-none">
              Liberonnicomprensivo
            </h1>
          </Link>
          {tagline && (
            <p className="mt-2 font-sans italic text-sm text-neutral-500">{tagline}</p>
          )}
        </div>
      </div>

      {/* Navigazione categorie con doppio filetto */}
      <div
        className="bg-white"
        style={{ borderTop: `1px solid ${accent}`, borderBottom: `1px solid ${accent}` }}
      >
        <nav className="mx-auto max-w-6xl px-4 py-2 flex flex-wrap items-center justify-center gap-x-6 gap-y-1 font-sans text-sm uppercase tracking-wide">
          <Link
            href="/"
            className="py-1 font-semibold hover:opacity-70 transition-opacity"
          >
            Prima Pagina
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/categoria/${cat.slug}`}
              className="py-1 hover:opacity-70 transition-opacity"
            >
              {cat.name}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
