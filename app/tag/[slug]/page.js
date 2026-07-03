// Pagina di un tag: griglia degli articoli pubblicati con quel tag.
import { notFound } from 'next/navigation';
import { getTagBySlug, getPublishedArticles } from '@/db';
import ArticleCard from '@/components/ArticleCard';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const tag = await getTagBySlug(params.slug);
  if (!tag) return { title: 'Tag non trovato — Liberonnicomprensivo' };
  return { title: `#${tag.name} — Liberonnicomprensivo` };
}

export default async function TagPage({ params }) {
  const tag = await getTagBySlug(params.slug);
  if (!tag) notFound();

  const articles = await getPublishedArticles({ tag: tag.slug });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <header className="mb-8 border-b-2 border-neutral-800 pb-4">
        <p className="font-sans text-xs uppercase tracking-widest text-neutral-500">Tag</p>
        <h1 className="mt-1 font-display font-black text-4xl sm:text-5xl text-ink">
          #{tag.name}
        </h1>
      </header>

      {articles.length === 0 ? (
        <p className="py-16 text-center font-serif text-lg text-neutral-500">
          Non ci sono ancora articoli con questo tag.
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
