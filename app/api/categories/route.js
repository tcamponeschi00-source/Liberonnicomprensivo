// GET /api/categories — lista pubblica delle categorie.
import { NextResponse } from 'next/server';
import { getCategories } from '@/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  const categories = await getCategories();
  return NextResponse.json({ categories });
}
