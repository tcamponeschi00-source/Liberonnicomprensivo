// Pagina 404 personalizzata.
import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-24 text-center">
      <p className="font-sans text-sm uppercase tracking-widest text-neutral-500">Errore 404</p>
      <h1 className="mt-3 font-display font-black text-5xl text-ink">Pagina non trovata</h1>
      <p className="mt-4 font-serif text-lg text-neutral-600">
        La pagina che cerchi non esiste o è stata spostata.
      </p>
      <Link
        href="/"
        className="inline-block mt-8 font-sans text-sm font-semibold hover:underline"
      >
        ← Torna alla prima pagina
      </Link>
    </div>
  );
}
