// ArticleCard — scheda articolo per griglie e liste (immagine, categoria, titolo, data).
import Link from 'next/link';
import Image from 'next/image';

function formatDate(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' });
}

export default function ArticleCard({ article }) {
  return (
    <article className="group flex flex-col">
      <Link href={`/articolo/${article.slug}`} className="block">
        {article.image_url ? (
          <div className="relative w-full aspect-[16/10] overflow-hidden bg-neutral-100">
            <Image
              src={article.image_url}
              alt={article.title}
              fill
              sizes="(max-width: 768px) 100vw, 33vw"
              className="object-cover group-hover:scale-105 transition-transform duration-300"
            />
          </div>
        ) : (
          <div className="w-full aspect-[16/10] bg-neutral-100" />
        )}
      </Link>
      <div className="pt-3">
        {article.category_name && (
          <Link
            href={`/categoria/${article.category_slug}`}
            className="font-sans text-xs uppercase tracking-widest font-semibold text-accent"
          >
            {article.category_name}
          </Link>
        )}
        <h3 className="mt-1 font-serif font-bold text-xl leading-snug">
          <Link href={`/articolo/${article.slug}`} className="hover:opacity-70 transition-opacity">
            {article.title}
          </Link>
        </h3>
        <p className="mt-1 font-sans text-xs text-neutral-500">
          {formatDate(article.published_at || article.created_at)}
        </p>
      </div>
    </article>
  );
}
