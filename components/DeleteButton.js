'use client';

// DeleteButton — elimina un articolo dopo conferma (confirm()).
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function DeleteButton({ articleId, title }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    const ok = window.confirm(`Eliminare definitivamente «${title}»?`);
    if (!ok) return;
    setLoading(true);
    const res = await fetch(`/api/articles/${articleId}`, { method: 'DELETE' });
    if (res.ok) {
      router.refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      window.alert(data.error || 'Errore durante l’eliminazione.');
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={loading}
      className="font-sans text-sm text-red-700 hover:underline disabled:opacity-50"
    >
      {loading ? 'Elimino…' : 'Elimina'}
    </button>
  );
}
