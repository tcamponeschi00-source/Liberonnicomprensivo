// Homepage pubblica: carosello in evidenza + griglia di articoli.
// Legge site_settings per decidere se mostrare il carosello e quanti
// articoli mettere in griglia.

import { getPublishedArticles, getSettings } from '@/db';
import Carousel from '@/components/Carousel';
import ArticleCard from '@/components/ArticleCard';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const settings = await getSettings();
  const showCarousel = settings ? settings.show_carousel === 1 : true;
  const gridCount = settings?.grid_count || 9;

  // Prendiamo abbastanza articoli per riempire carosello (5) + griglia.
  const articles = await getPublishedArticles({ limite: 5 + gridCount });

  const featured = showCarousel ? articles.slice(0, 5) : [];
  // La griglia parte dopo gli articoli del carosello, se presente.
  const gridStart = showCarousel ? 5 : 0;
  const gridArticles = articles.slice(gridStart, gridStart + gridCount);
  const accent = settings?.accent_color || '#a1271f';

  return (
    <div style={{ '--accent': accent }}>
      {featured.length > 0 && (
        <div className="mb-10">
          <Carousel articles={featured} />
        </div>
      )}

      <div className="mx-auto max-w-6xl px-4">
        {articles.length === 0 ? (
          <p className="py-20 text-center font-serif text-lg text-neutral-500">
            Non ci sono ancora articoli pubblicati.
          </p>
        ) : (
          <>
            <div className="flex items-center gap-3 mb-6">
              <h2 className="font-sans text-sm uppercase tracking-widest font-bold text-neutral-700">
                Ultime notizie
              </h2>
              <span className="flex-1 h-px bg-neutral-300" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10">
              {gridArticles.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
