// /api/articles/[id]
//  GET    — singolo articolo (pubblico)
//  PUT    — modifica (solo autore)
//  DELETE — elimina (solo autore)

import { NextResponse } from 'next/server';
import {
  getArticleById, updateArticle, deleteArticle, slugExists,
  getOrCreateCategory, getOrCreateTag,
} from '@/db';
import { getCurrentUser } from '@/lib/session';
import { slugify } from '@/lib/slugify';

export const dynamic = 'force-dynamic';

export async function GET(_request, { params }) {
  const article = await getArticleById(Number(params.id));
  if (!article) {
    return NextResponse.json({ error: 'Articolo non trovato.' }, { status: 404 });
  }
  return NextResponse.json({ article });
}

// Verifica l'autorizzazione: l'utente deve essere l'autore dell'articolo.
// Restituisce { article } o un oggetto { error, status } da inoltrare.
async function authorize(request, id) {
  const user = getCurrentUser(request);
  // Nessun cookie valido → 403 (risorsa di scrittura riservata all'autore).
  if (!user) return { error: 'Autenticazione richiesta.', status: 403 };
  const article = await getArticleById(id);
  if (!article) return { error: 'Articolo non trovato.', status: 404 };
  if (article.author_id !== user.id) {
    return { error: 'Non sei l’autore di questo articolo.', status: 403 };
  }
  return { article, user };
}

async function uniqueSlug(title, exceptId) {
  const base = slugify(title) || 'articolo';
  let slug = base;
  let n = 2;
  while (await slugExists(slug, exceptId)) {
    slug = `${base}-${n}`;
    n += 1;
  }
  return slug;
}

export async function PUT(request, { params }) {
  const id = Number(params.id);
  const auth = await authorize(request, id);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body;
  try {
    body = await request.json();
  } catch (_) {
    return NextResponse.json({ error: 'Corpo della richiesta non valido.' }, { status: 400 });
  }

  const {
    title, summary, content, image_url,
    category_id, new_category, tag_ids = [], new_tag, status,
  } = body || {};

  if (title !== undefined && !String(title).trim()) {
    return NextResponse.json({ error: 'Il titolo non può essere vuoto.' }, { status: 400 });
  }
  if (content !== undefined && !String(content).trim()) {
    return NextResponse.json({ error: 'Il contenuto non può essere vuoto.' }, { status: 400 });
  }
  if (image_url && !/^https?:\/\//i.test(image_url)) {
    return NextResponse.json({ error: 'L’URL immagine deve iniziare con http.' }, { status: 400 });
  }

  // Categoria: nuova (se fornita) o selezionata.
  let finalCategoryId = category_id;
  if (new_category && new_category.trim()) {
    const cat = await getOrCreateCategory(new_category.trim(), slugify(new_category));
    finalCategoryId = cat.id;
  }

  // Tag: selezionati + eventuale nuovo tag.
  const finalTagIds = [...(Array.isArray(tag_ids) ? tag_ids : [])];
  if (new_tag && new_tag.trim()) {
    const tag = await getOrCreateTag(new_tag.trim(), slugify(new_tag));
    finalTagIds.push(tag.id);
  }

  // Rigeneriamo lo slug se cambia il titolo.
  let slug;
  if (title && title.trim() !== auth.article.title) {
    slug = await uniqueSlug(title, id);
  }

  const normalizedStatus =
    status === undefined ? undefined : status === 'pubblicato' ? 'pubblicato' : 'bozza';

  const updated = await updateArticle(id, {
    title: title?.trim(),
    slug,
    summary: summary !== undefined ? (summary?.trim() || null) : undefined,
    content: content?.trim(),
    image_url: image_url !== undefined ? (image_url?.trim() || null) : undefined,
    category_id: finalCategoryId,
    status: normalizedStatus,
    tagIds: finalTagIds,
  });

  return NextResponse.json({ article: updated });
}

export async function DELETE(request, { params }) {
  const id = Number(params.id);
  const auth = await authorize(request, id);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  await deleteArticle(id);
  return NextResponse.json({ ok: true });
}
