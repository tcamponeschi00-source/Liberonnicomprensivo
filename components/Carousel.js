'use client';

// Carousel — client component: mostra gli articoli in evidenza con
// frecce (← →), swipe touch su mobile e pausa automatica al passaggio del mouse.

import { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';

export default function Carousel({ articles = [] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef(null);
  const count = articles.length;

  const goTo = useCallback((i) => {
    setIndex((prev) => (count === 0 ? 0 : (i + count) % count));
  }, [count]);

  const next = useCallback(() => goTo(index + 1), [goTo, index]);
  const prev = useCallback(() => goTo(index - 1), [goTo, index]);

  // Avanzamento automatico ogni 5s, sospeso quando il mouse è sopra.
  useEffect(() => {
    if (paused || count <= 1) return undefined;
    const id = setInterval(() => {
      setIndex((prev) => (prev + 1) % count);
    }, 5000);
    return () => clearInterval(id);
  }, [paused, count]);

  if (count === 0) return null;

  function onTouchStart(e) {
    touchStartX.current = e.touches[0].clientX;
  }
  function onTouchEnd(e) {
    if (touchStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(delta) > 40) {
      if (delta < 0) next();
      else prev();
    }
    touchStartX.current = null;
  }

  return (
    <section
      className="relative w-full select-none"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      aria-roledescription="carousel"
    >
      <div className="relative w-full aspect-[16/9] sm:aspect-[21/9] overflow-hidden bg-neutral-900">
        {articles.map((article, i) => (
          <Link
            key={article.id}
            href={`/articolo/${article.slug}`}
            className={`absolute inset-0 transition-opacity duration-700 ${
              i === index ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
            }`}
            aria-hidden={i !== index}
          >
            {article.image_url && (
              <Image
                src={article.image_url}
                alt={article.title}
                fill
                priority={i === 0}
                sizes="100vw"
                className="object-cover"
              />
            )}
            {/* Gradiente per la leggibilità del testo */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-10 text-white max-w-4xl">
              {article.category_name && (
                <span className="inline-block font-sans text-xs uppercase tracking-widest font-bold px-2 py-1 mb-3 bg-accent">
                  {article.category_name}
                </span>
              )}
              <h2 className="font-display font-black text-2xl sm:text-4xl lg:text-5xl leading-tight drop-shadow">
                {article.title}
              </h2>
              {article.summary && (
                <p className="mt-2 font-serif text-sm sm:text-lg text-neutral-100 line-clamp-2 max-w-2xl">
                  {article.summary}
                </p>
              )}
            </div>
          </Link>
        ))}
      </div>

      {/* Frecce di navigazione */}
      {count > 1 && (
        <>
          <button
            type="button"
            onClick={prev}
            aria-label="Slide precedente"
            className="absolute left-3 top-1/2 -translate-y-1/2 z-20 h-10 w-10 rounded-full bg-black/50 text-white text-xl flex items-center justify-center hover:bg-black/80 transition-colors"
          >
            ←
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Slide successiva"
            className="absolute right-3 top-1/2 -translate-y-1/2 z-20 h-10 w-10 rounded-full bg-black/50 text-white text-xl flex items-center justify-center hover:bg-black/80 transition-colors"
          >
            →
          </button>

          {/* Indicatori */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex gap-2">
            {articles.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Vai alla slide ${i + 1}`}
                className={`h-2 rounded-full transition-all ${
                  i === index ? 'w-6 bg-white' : 'w-2 bg-white/50'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
