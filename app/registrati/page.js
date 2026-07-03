'use client';

// Pagina di registrazione (crea sempre un utente con ruolo 'lettore').
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    });
    const data = await res.json().catch(() => ({}));
    setLoading(false);
    if (!res.ok) {
      setError(data.error || 'Registrazione non riuscita.');
      return;
    }
    router.push('/');
    router.refresh();
  }

  const input =
    'w-full border border-neutral-300 rounded px-3 py-2 font-serif focus:outline-none focus:border-accent';

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="font-display font-black text-4xl text-ink text-center">Registrati</h1>
      <p className="mt-2 text-center font-sans text-sm text-neutral-500">
        Crea un account lettore gratuito.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        {error && (
          <p className="font-sans text-sm text-red-700 bg-red-50 border border-red-200 rounded px-3 py-2">
            {error}
          </p>
        )}
        <div>
          <label className="block font-sans text-sm font-semibold mb-1" htmlFor="name">Nome</label>
          <input
            id="name"
            className={input}
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="block font-sans text-sm font-semibold mb-1" htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            className={input}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="block font-sans text-sm font-semibold mb-1" htmlFor="password">
            Password
          </label>
          <input
            id="password"
            type="password"
            className={input}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={6}
            required
          />
          <p className="mt-1 font-sans text-xs text-neutral-400">Almeno 6 caratteri.</p>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full font-sans font-semibold py-2.5 bg-accent text-white rounded hover:opacity-90 disabled:opacity-50"
        >
          {loading ? 'Creazione…' : 'Crea account'}
        </button>
      </form>

      <p className="mt-6 text-center font-sans text-sm text-neutral-600">
        Hai già un account?{' '}
        <Link href="/login" className="text-accent font-semibold hover:underline">
          Accedi
        </Link>
      </p>
    </div>
  );
}
