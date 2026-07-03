// /api/settings
//  GET — legge site_settings (pubblico)
//  PUT — aggiorna site_settings (solo redattore)

import { NextResponse } from 'next/server';
import { getSettings, updateSettings } from '@/db';
import { getCurrentUser } from '@/lib/session';

export const dynamic = 'force-dynamic';

export async function GET() {
  const settings = await getSettings();
  return NextResponse.json({ settings });
}

export async function PUT(request) {
  const user = getCurrentUser(request);
  // Senza cookie valido o senza ruolo redattore → 403.
  if (!user || user.role !== 'redattore') {
    return NextResponse.json(
      { error: 'Solo un redattore può modificare le impostazioni.' },
      { status: 403 },
    );
  }

  let body;
  try {
    body = await request.json();
  } catch (_) {
    return NextResponse.json({ error: 'Corpo della richiesta non valido.' }, { status: 400 });
  }

  const { tagline, accent_color, show_carousel, grid_count } = body || {};

  // Vincolo: numero articoli in griglia tra 3 e 30.
  let grid = Number(grid_count);
  if (!Number.isFinite(grid)) grid = 9;
  grid = Math.min(30, Math.max(3, grid));

  const settings = await updateSettings({
    tagline: tagline ?? null,
    accent_color: accent_color || '#a1271f',
    show_carousel: show_carousel ? 1 : 0,
    grid_count: grid,
  });

  return NextResponse.json({ settings });
}
