// Pagina di una categoria: griglia degli articoli pubblicati filtrati.
import { notFound } from 'next/navigation';
import { getCategoryBySlug, getPublishedArticles } from '@/db';
import ArticleCard from '@/components/ArticleCard';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const category = await getCategoryBySlug(params.slug);
  if (!category) return { title: 'Categoria non trovata — Liberonnicomprensivo' };
  return { title: `${category.name} — Liberonnicomprensivo` };
}

export default async function CategoryPage({ params }) {
  const category = await getCategoryBySlug(params.slug);
  if (!category) notFound();

  const articles = await getPublishedArticles({ categoria: category.slug });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <header className="mb-8 border-b-2 border-neutral-800 pb-4">
        <p className="font-sans text-xs uppercase tracking-widest text-neutral-500">Sezione</p>
        <h1 className="mt-1 font-display font-black text-4xl sm:text-5xl text-ink">
          {category.name}
        </h1>
      </header>

      {articles.length === 0 ? (
        <p className="py-16 text-center font-serif text-lg text-neutral-500">
          Non ci sono ancora articoli in questa sezione.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10">
          {articles.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      )}
    </div>
  );
}
