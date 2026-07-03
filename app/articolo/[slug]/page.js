// Pagina di un singolo articolo (pubblica).
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { getArticleBySlug, getTagsForArticle, getSettings } from '@/db';
import TagBadge from '@/components/TagBadge';

export const dynamic = 'force-dynamic';

function formatDate(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' });
}

export async function generateMetadata({ params }) {
  const article = await getArticleBySlug(params.slug);
  if (!article) return { title: 'Articolo non trovato — Liberonnicomprensivo' };
  return {
    title: `${article.title} — Liberonnicomprensivo`,
    description: article.summary || undefined,
  };
}

export default async function ArticlePage({ params }) {
  const article = await getArticleBySlug(params.slug);
  // Mostriamo solo articoli pubblicati al pubblico.
  if (!article || article.status !== 'pubblicato') {
    notFound();
  }

  const [tags, settings] = await Promise.all([
    getTagsForArticle(article.id),
    getSettings(),
  ]);
  const accent = settings?.accent_color || '#a1271f';

  // I paragrafi sono separati da righe vuote nel contenuto.
  const paragraphs = article.content.split(/\n\s*\n/).filter((p) => p.trim());

  return (
    <article className="mx-auto max-w-prose px-4 py-10" style={{ '--accent': accent }}>
      {article.category_name && (
        <Link
          href={`/categoria/${article.category_slug}`}
          className="font-sans text-xs uppercase tracking-widest font-bold text-accent"
        >
          {article.category_name}
        </Link>
      )}

      <h1 className="mt-2 font-display font-black text-3xl sm:text-5xl leading-tight text-ink">
        {article.title}
      </h1>

      {article.summary && (
        <p className="mt-4 font-serif italic text-xl text-neutral-600 leading-relaxed">
          {article.summary}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 font-sans text-sm text-neutral-500 border-b border-neutral-200 pb-4">
        {article.author_name && <span>di {article.author_name}</span>}
        <span aria-hidden>·</span>
        <span>{formatDate(article.published_at || article.created_at)}</span>
      </div>

      {article.image_url && (
        <div className="relative w-full aspect-[16/9] my-8 bg-neutral-100">
          <Image
            src={article.image_url}
            alt={article.title}
            fill
            priority
            sizes="(max-width: 768px) 100vw, 42rem"
            className="object-cover"
          />
        </div>
      )}

      <div className="article-body font-serif text-ink mt-6">
        {paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>

      {tags.length > 0 && (
        <div className="mt-8 flex flex-wrap gap-2">
          {tags.map((tag) => (
            <TagBadge key={tag.id} tag={tag} />
          ))}
        </div>
      )}

      <div className="mt-12 border-t border-neutral-200 pt-6">
        <Link href="/" className="font-sans text-sm font-semibold hover:underline">
          ← Prima pagina
        </Link>
      </div>
    </article>
  );
}
