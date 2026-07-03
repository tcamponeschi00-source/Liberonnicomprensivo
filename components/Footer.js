// Footer — Server Component semplice con anno corrente e link di sezione.
import Link from 'next/link';
import { getCategories } from '@/db';

export const dynamic = 'force-dynamic';

export default async function Footer() {
  const categories = await getCategories();
  return (
    <footer className="mt-16 border-t-4 border-neutral-800 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-6">
          <div>
            <p className="font-display font-black text-2xl text-ink">Liberonnicomprensivo</p>
            <p className="mt-1 font-sans text-sm text-neutral-500">
              Notizie e approfondimenti, ogni giorno.
            </p>
          </div>
          <nav className="flex flex-wrap gap-x-5 gap-y-2 font-sans text-sm text-neutral-600">
            {categories.map((cat) => (
              <Link key={cat.id} href={`/categoria/${cat.slug}`} className="hover:underline">
                {cat.name}
              </Link>
            ))}
          </nav>
        </div>
        <p className="mt-8 font-sans text-xs text-neutral-400">
          © {new Date().getFullYear()} Liberonnicomprensivo. Testata dimostrativa.
        </p>
      </div>
    </footer>
  );
}
