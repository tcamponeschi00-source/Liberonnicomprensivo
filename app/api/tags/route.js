// GET /api/tags — lista pubblica dei tag.
import { NextResponse } from 'next/server';
import { getTags } from '@/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  const tags = await getTags();
  return NextResponse.json({ tags });
}
