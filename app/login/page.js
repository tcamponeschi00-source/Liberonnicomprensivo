'use client';

// Pagina di login.
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json().catch(() => ({}));
    setLoading(false);
    if (!res.ok) {
      setError(data.error || 'Accesso non riuscito.');
      return;
    }
    // Redattori alla dashboard, lettori alla home.
    router.push(data.user?.role === 'redattore' ? '/dashboard' : '/');
    router.refresh();
  }

  const input =
    'w-full border border-neutral-300 rounded px-3 py-2 font-serif focus:outline-none focus:border-accent';

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="font-display font-black text-4xl text-ink text-center">Accedi</h1>
      <p className="mt-2 text-center font-sans text-sm text-neutral-500">
        Entra nella tua area riservata.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        {error && (
          <p className="font-sans text-sm text-red-700 bg-red-50 border border-red-200 rounded px-3 py-2">
            {error}
          </p>
        )}
        <div>
          <label className="block font-sans text-sm font-semibold mb-1" htmlFor="email">
            Email
          </label>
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
            required
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full font-sans font-semibold py-2.5 bg-accent text-white rounded hover:opacity-90 disabled:opacity-50"
        >
          {loading ? 'Accesso…' : 'Accedi'}
        </button>
      </form>

      <p className="mt-6 text-center font-sans text-sm text-neutral-600">
        Non hai un account?{' '}
        <Link href="/registrati" className="text-accent font-semibold hover:underline">
          Registrati
        </Link>
      </p>
    </div>
  );
}
