'use client';

// ArticleForm — form di creazione/modifica articolo (usato da /dashboard/nuovo
// e /dashboard/modifica/[id]). Gestisce categoria esistente o nuova, tag
// multipli con possibilità di aggiungerne uno nuovo, e validazione client-side.

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ArticleForm({ categories = [], tags = [], article = null }) {
  const router = useRouter();
  const isEdit = !!article;

  const [title, setTitle] = useState(article?.title || '');
  const [summary, setSummary] = useState(article?.summary || '');
  const [content, setContent] = useState(article?.content || '');
  const [imageUrl, setImageUrl] = useState(article?.image_url || '');
  const [categoryId, setCategoryId] = useState(
    article?.category_id ? String(article.category_id) : '',
  );
  const [newCategory, setNewCategory] = useState('');
  const [selectedTags, setSelectedTags] = useState(
    () => new Set((article?.tagIds || []).map(String)),
  );
  const [newTag, setNewTag] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  function toggleTag(id) {
    setSelectedTags((prev) => {
      const next = new Set(prev);
      const key = String(id);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  // Validazione: titolo e contenuto obbligatori; se fornito, l'URL immagine
  // deve iniziare con http.
  function validate() {
    if (!title.trim()) return 'Il titolo è obbligatorio.';
    if (!content.trim()) return 'Il contenuto è obbligatorio.';
    if (imageUrl.trim() && !/^https?:\/\//i.test(imageUrl.trim())) {
      return 'L’URL immagine deve iniziare con http:// o https://';
    }
    return '';
  }

  async function submit(status) {
    const err = validate();
    if (err) {
      setError(err);
      return;
    }
    setError('');
    setSaving(true);

    const payload = {
      title: title.trim(),
      summary: summary.trim(),
      content: content.trim(),
      image_url: imageUrl.trim(),
      category_id: categoryId ? Number(categoryId) : null,
      new_category: newCategory.trim() || null,
      tag_ids: Array.from(selectedTags).map(Number),
      new_tag: newTag.trim() || null,
      status,
    };

    const url = isEdit ? `/api/articles/${article.id}` : '/api/articles';
    const method = isEdit ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = await res.json().catch(() => ({}));
    setSaving(false);

    if (!res.ok) {
      setError(data.error || 'Errore durante il salvataggio.');
      return;
    }

    router.push('/dashboard');
    router.refresh();
  }

  const label = 'block font-sans text-sm font-semibold text-neutral-700 mb-1';
  const input =
    'w-full border border-neutral-300 rounded px-3 py-2 font-serif focus:outline-none focus:border-accent';

  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        submit('pubblicato');
      }}
    >
      {error && (
        <p className="font-sans text-sm text-red-700 bg-red-50 border border-red-200 rounded px-3 py-2">
          {error}
        </p>
      )}

      <div>
        <label className={label} htmlFor="title">Titolo *</label>
        <input
          id="title"
          className={input}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Titolo dell’articolo"
        />
      </div>

      <div>
        <label className={label} htmlFor="summary">Sommario</label>
        <textarea
          id="summary"
          className={input}
          rows={2}
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          placeholder="Breve occhiello o sommario (opzionale)"
        />
      </div>

      <div>
        <label className={label} htmlFor="content">Contenuto *</label>
        <textarea
          id="content"
          className={`${input} min-h-[240px]`}
          rows={12}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Corpo dell’articolo. Separa i paragrafi con una riga vuota."
        />
      </div>

      <div>
        <label className={label} htmlFor="image">URL immagine</label>
        <input
          id="image"
          className={input}
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          placeholder="https://esempio.com/foto.jpg"
        />
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className={label} htmlFor="category">Categoria</label>
          <select
            id="category"
            className={input}
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
          >
            <option value="">— Nessuna / Nuova… —</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <input
            className={`${input} mt-2`}
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            placeholder="…oppure crea una nuova categoria"
          />
        </div>
      </div>

      <fieldset>
        <legend className={label}>Tag</legend>
        <div className="flex flex-wrap gap-3">
          {tags.map((t) => (
            <label key={t.id} className="font-sans text-sm flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={selectedTags.has(String(t.id))}
                onChange={() => toggleTag(t.id)}
              />
              {t.name}
            </label>
          ))}
        </div>
        <input
          className={`${input} mt-3`}
          value={newTag}
          onChange={(e) => setNewTag(e.target.value)}
          placeholder="Aggiungi un nuovo tag"
        />
      </fieldset>

      <div className="flex flex-wrap gap-3 pt-2">
        <button
          type="button"
          onClick={() => submit('bozza')}
          disabled={saving}
          className="font-sans px-5 py-2.5 border border-neutral-800 text-neutral-800 rounded hover:bg-neutral-100 disabled:opacity-50"
        >
          Salva bozza
        </button>
        <button
          type="submit"
          disabled={saving}
          className="font-sans px-5 py-2.5 bg-accent text-white rounded hover:opacity-90 disabled:opacity-50"
        >
          {saving ? 'Salvataggio…' : 'Pubblica'}
        </button>
      </div>
    </form>
  );
}
