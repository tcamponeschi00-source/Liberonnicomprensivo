'use client';

// SettingsForm — pannello impostazioni del sito (tagline, colore accento,
// carosello on/off, numero articoli in griglia). Salva via PUT /api/settings.

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function SettingsForm({ settings }) {
  const router = useRouter();
  const [tagline, setTagline] = useState(settings?.tagline || '');
  const [accent, setAccent] = useState(settings?.accent_color || '#a1271f');
  const [showCarousel, setShowCarousel] = useState(settings ? settings.show_carousel === 1 : true);
  const [gridCount, setGridCount] = useState(settings?.grid_count || 9);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage('');
    setError('');
    setSaving(true);
    const res = await fetch('/api/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tagline,
        accent_color: accent,
        show_carousel: showCarousel,
        grid_count: Number(gridCount),
      }),
    });
    const data = await res.json().catch(() => ({}));
    setSaving(false);
    if (!res.ok) {
      setError(data.error || 'Salvataggio non riuscito.');
      return;
    }
    setMessage('Impostazioni salvate.');
    router.refresh();
  }

  const input =
    'w-full border border-neutral-300 rounded px-3 py-2 font-serif focus:outline-none focus:border-accent';
  const label = 'block font-sans text-sm font-semibold text-neutral-700 mb-1';

  return (
    <form onSubmit={handleSubmit} className="space-y-6" style={{ '--accent': accent }}>
      {message && (
        <p className="font-sans text-sm text-green-800 bg-green-50 border border-green-200 rounded px-3 py-2">
          {message}
        </p>
      )}
      {error && (
        <p className="font-sans text-sm text-red-700 bg-red-50 border border-red-200 rounded px-3 py-2">
          {error}
        </p>
      )}

      <div>
        <label className={label} htmlFor="tagline">Tagline (sottotitolo in testata)</label>
        <input
          id="tagline"
          className={input}
          value={tagline}
          onChange={(e) => setTagline(e.target.value)}
          placeholder="Es. Il quotidiano che comprende tutto"
        />
      </div>

      <div>
        <label className={label} htmlFor="accent">Colore di accento</label>
        <div className="flex items-center gap-3">
          <input
            id="accent"
            type="color"
            value={accent}
            onChange={(e) => setAccent(e.target.value)}
            className="h-10 w-16 border border-neutral-300 rounded cursor-pointer"
          />
          <span className="font-sans text-sm text-neutral-600">{accent}</span>
          <span
            className="inline-block px-3 py-1 rounded text-white font-sans text-sm"
            style={{ backgroundColor: accent }}
          >
            Anteprima
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between border border-neutral-200 rounded px-4 py-3">
        <div>
          <p className="font-sans text-sm font-semibold text-neutral-700">Mostra carosello</p>
          <p className="font-sans text-xs text-neutral-400">
            Articoli in evidenza in cima alla homepage.
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={showCarousel}
          onClick={() => setShowCarousel((v) => !v)}
          className={`relative h-6 w-11 rounded-full transition-colors ${
            showCarousel ? 'bg-accent' : 'bg-neutral-300'
          }`}
        >
          <span
            className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${
              showCarousel ? 'left-[22px]' : 'left-0.5'
            }`}
          />
        </button>
      </div>

      <div>
        <label className={label} htmlFor="grid">Numero articoli in griglia</label>
        <input
          id="grid"
          type="number"
          min={3}
          max={30}
          className={`${input} w-32`}
          value={gridCount}
          onChange={(e) => setGridCount(e.target.value)}
        />
        <p className="mt-1 font-sans text-xs text-neutral-400">Minimo 3, massimo 30.</p>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="font-sans font-semibold px-5 py-2.5 bg-accent text-white rounded hover:opacity-90 disabled:opacity-50"
      >
        {saving ? 'Salvataggio…' : 'Salva impostazioni'}
      </button>
    </form>
  );
}
