// /api/articles
//  GET  — lista pubblica degli articoli pubblicati (filtri: categoria, tag, limite)
//  POST — crea un nuovo articolo (solo redattore)

import { NextResponse } from 'next/server';
import {
  getPublishedArticles, createArticle, slugExists,
  getOrCreateCategory, getOrCreateTag,
} from '@/db';
import { getCurrentUser } from '@/lib/session';
import { slugify } from '@/lib/slugify';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const articles = await getPublishedArticles({
    categoria: searchParams.get('categoria') || undefined,
    tag: searchParams.get('tag') || undefined,
    limite: searchParams.get('limite') || undefined,
  });
  return NextResponse.json({ articles });
}

// Genera uno slug univoco a partire dal titolo (aggiunge un suffisso se occupato).
async function uniqueSlug(title) {
  const base = slugify(title) || 'articolo';
  let slug = base;
  let n = 2;
  while (await slugExists(slug)) {
    slug = `${base}-${n}`;
    n += 1;
  }
  return slug;
}

export async function POST(request) {
  const user = getCurrentUser(request);
  // Serve un redattore autenticato: chi non ha il cookie o non è redattore
  // riceve 403 (accesso negato alla risorsa di scrittura).
  if (!user || user.role !== 'redattore') {
    return NextResponse.json(
      { error: 'Solo un redattore può creare articoli.' },
      { status: 403 },
    );
  }

  let body;
  try {
    body = await request.json();
  } catch (_) {
    return NextResponse.json({ error: 'Corpo della richiesta non valido.' }, { status: 400 });
  }

  const {
    title, summary, content, image_url,
    category_id, new_category, tag_ids = [], new_tag, status = 'bozza',
  } = body || {};

  if (!title || !title.trim() || !content || !content.trim()) {
    return NextResponse.json(
      { error: 'Titolo e contenuto sono obbligatori.' },
      { status: 400 },
    );
  }
  if (image_url && !/^https?:\/\//i.test(image_url)) {
    return NextResponse.json(
      { error: 'L’URL immagine deve iniziare con http.' },
      { status: 400 },
    );
  }

  // Risolviamo la categoria: nuova (se fornita) o quella selezionata.
  let finalCategoryId = category_id || null;
  if (new_category && new_category.trim()) {
    const cat = await getOrCreateCategory(new_category.trim(), slugify(new_category));
    finalCategoryId = cat.id;
  }

  // Risolviamo i tag: quelli selezionati + eventuale nuovo tag.
  const finalTagIds = [...(Array.isArray(tag_ids) ? tag_ids : [])];
  if (new_tag && new_tag.trim()) {
    const tag = await getOrCreateTag(new_tag.trim(), slugify(new_tag));
    finalTagIds.push(tag.id);
  }

  const normalizedStatus = status === 'pubblicato' ? 'pubblicato' : 'bozza';

  const article = await createArticle({
    title: title.trim(),
    slug: await uniqueSlug(title),
    summary: summary?.trim() || null,
    content: content.trim(),
    image_url: image_url?.trim() || null,
    category_id: finalCategoryId,
    author_id: user.id,
    status: normalizedStatus,
    tagIds: finalTagIds,
  });

  return NextResponse.json({ article }, { status: 201 });
}
