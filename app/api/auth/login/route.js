// POST /api/auth/login — verifica le credenziali e imposta il cookie di sessione.
import { NextResponse } from 'next/server';
import { getUserByEmail } from '@/db';
import { verifyPassword, createToken, COOKIE_NAME, TOKEN_MAX_AGE } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch (_) {
    return NextResponse.json({ error: 'Corpo della richiesta non valido.' }, { status: 400 });
  }

  const { email, password } = body || {};
  if (!email || !password) {
    return NextResponse.json({ error: 'Email e password sono obbligatori.' }, { status: 400 });
  }

  const user = await getUserByEmail(String(email).toLowerCase().trim());
  // Messaggio generico per non rivelare se l'email esiste.
  if (!user || !(await verifyPassword(String(password), user.password))) {
    return NextResponse.json({ error: 'Credenziali non valide.' }, { status: 401 });
  }

  const token = createToken(user);
  const res = NextResponse.json({
    user: { id: user.id, email: user.email, name: user.name, role: user.role },
  });
  res.cookies.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: TOKEN_MAX_AGE,
    secure: process.env.NODE_ENV === 'production',
  });
  return res;
}
