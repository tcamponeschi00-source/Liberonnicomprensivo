// Nuovo articolo: carica categorie e tag e mostra ArticleForm.
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/session';
import { getCategories, getTags } from '@/db';
import ArticleForm from '@/components/ArticleForm';

export const dynamic = 'force-dynamic';

export default async function NewArticlePage() {
  const user = getCurrentUser();
  if (!user || user.role !== 'redattore') {
    redirect('/login');
  }

  const [categories, tags] = await Promise.all([getCategories(), getTags()]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link href="/dashboard" className="font-sans text-sm text-neutral-500 hover:underline">
        ← Torna alla dashboard
      </Link>
      <h1 className="mt-3 mb-8 font-display font-black text-3xl sm:text-4xl text-ink">
        Nuovo articolo
      </h1>
      <ArticleForm categories={categories} tags={tags} />
    </div>
  );
}
