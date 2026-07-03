// Dashboard redattore: elenco degli articoli con filtro per stato e azioni.
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/session';
import { getArticlesByAuthor } from '@/db';
import DeleteButton from '@/components/DeleteButton';

export const dynamic = 'force-dynamic';

function formatDate(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export default async function DashboardPage({ searchParams }) {
  const user = getCurrentUser();
  // Solo i redattori accedono alla dashboard.
  if (!user || user.role !== 'redattore') {
    redirect('/login');
  }

  const filter = searchParams?.stato || 'tutti';
  const all = await getArticlesByAuthor(user.id);
  const articles =
    filter === 'bozze'
      ? all.filter((a) => a.status === 'bozza')
      : filter === 'pubblicati'
        ? all.filter((a) => a.status === 'pubblicato')
        : all;

  const filters = [
    { key: 'tutti', label: 'Tutti' },
    { key: 'bozze', label: 'Bozze' },
    { key: 'pubblicati', label: 'Pubblicati' },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h1 className="font-display font-black text-3xl sm:text-4xl text-ink">I tuoi articoli</h1>
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/impostazioni"
            className="font-sans text-sm text-neutral-600 hover:underline"
          >
            Impostazioni
          </Link>
          <Link
            href="/dashboard/nuovo"
            className="font-sans text-sm font-semibold px-4 py-2 bg-accent text-white rounded hover:opacity-90"
          >
            + Nuovo articolo
          </Link>
        </div>
      </div>

      {/* Filtro rapido per stato */}
      <div className="flex gap-2 mb-6 font-sans text-sm">
        {filters.map((f) => (
          <Link
            key={f.key}
            href={`/dashboard?stato=${f.key}`}
            className={`px-3 py-1.5 rounded border transition-colors ${
              filter === f.key
                ? 'bg-neutral-800 text-white border-neutral-800'
                : 'border-neutral-300 text-neutral-600 hover:border-neutral-500'
            }`}
          >
            {f.label}
          </Link>
        ))}
      </div>

      {articles.length === 0 ? (
        <p className="py-16 text-center font-serif text-lg text-neutral-500">
          Nessun articolo{filter !== 'tutti' ? ' in questo stato' : ''}. Crea il tuo primo articolo.
        </p>
      ) : (
        <div className="overflow-x-auto border border-neutral-200 rounded">
          <table className="w-full text-left font-sans text-sm">
            <thead className="bg-neutral-50 text-neutral-500 uppercase text-xs tracking-wide">
              <tr>
                <th className="px-4 py-3">Titolo</th>
                <th className="px-4 py-3 hidden sm:table-cell">Categoria</th>
                <th className="px-4 py-3">Stato</th>
                <th className="px-4 py-3 hidden sm:table-cell">Data</th>
                <th className="px-4 py-3 text-right">Azioni</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {articles.map((a) => (
                <tr key={a.id} className="hover:bg-neutral-50">
                  <td className="px-4 py-3 font-serif font-semibold text-ink">
                    {a.status === 'pubblicato' ? (
                      <Link href={`/articolo/${a.slug}`} className="hover:underline">
                        {a.title}
                      </Link>
                    ) : (
                      a.title
                    )}
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell text-neutral-600">
                    {a.category_name || '—'}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                        a.status === 'pubblicato'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {a.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell text-neutral-500">
                    {formatDate(a.published_at || a.created_at)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-3">
                      <Link
                        href={`/dashboard/modifica/${a.id}`}
                        className="text-neutral-700 hover:underline"
                      >
                        Modifica
                      </Link>
                      <DeleteButton articleId={a.id} title={a.title} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
