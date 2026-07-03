// Modifica articolo: carica l'articolo, le sue tag e mostra ArticleForm.
import Link from 'next/link';
import { redirect, notFound } from 'next/navigation';
import { getCurrentUser } from '@/lib/session';
import {
  getArticleById, getTagsForArticle, getCategories, getTags,
} from '@/db';
import ArticleForm from '@/components/ArticleForm';

export const dynamic = 'force-dynamic';

export default async function EditArticlePage({ params }) {
  const user = getCurrentUser();
  if (!user || user.role !== 'redattore') {
    redirect('/login');
  }

  const article = await getArticleById(Number(params.id));
  if (!article) notFound();
  // Un redattore può modificare solo i propri articoli.
  if (article.author_id !== user.id) {
    redirect('/dashboard');
  }

  const [categories, tags, articleTags] = await Promise.all([
    getCategories(),
    getTags(),
    getTagsForArticle(article.id),
  ]);

  // Passiamo al form gli id dei tag già associati.
  const articleWithTags = { ...article, tagIds: articleTags.map((t) => t.id) };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link href="/dashboard" className="font-sans text-sm text-neutral-500 hover:underline">
        ← Torna alla dashboard
      </Link>
      <h1 className="mt-3 mb-8 font-display font-black text-3xl sm:text-4xl text-ink">
        Modifica articolo
      </h1>
      <ArticleForm categories={categories} tags={tags} article={articleWithTags} />
    </div>
  );
}
