// POST /api/auth/register — crea un nuovo utente e imposta il cookie di sessione.
import { NextResponse } from 'next/server';
import { getUserByEmail, createUser } from '@/db';
import { hashPassword, createToken, COOKIE_NAME, TOKEN_MAX_AGE } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch (_) {
    return NextResponse.json({ error: 'Corpo della richiesta non valido.' }, { status: 400 });
  }

  const { email, password, name } = body || {};

  if (!email || !password || !name) {
    return NextResponse.json(
      { error: 'Nome, email e password sono obbligatori.' },
      { status: 400 },
    );
  }
  if (String(password).length < 6) {
    return NextResponse.json(
      { error: 'La password deve avere almeno 6 caratteri.' },
      { status: 400 },
    );
  }

  const existing = await getUserByEmail(email);
  if (existing) {
    return NextResponse.json({ error: 'Email già registrata.' }, { status: 409 });
  }

  // Nota: la registrazione pubblica crea sempre utenti con ruolo 'lettore'.
  // Il ruolo 'redattore' va assegnato manualmente (vedi README).
  const user = await createUser({
    email: String(email).toLowerCase().trim(),
    password: await hashPassword(String(password)),
    name: String(name).trim(),
    role: 'lettore',
  });

  const token = createToken(user);
  const res = NextResponse.json(
    { user: { id: user.id, email: user.email, name: user.name, role: user.role } },
    { status: 201 },
  );
  res.cookies.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: TOKEN_MAX_AGE,
    secure: process.env.NODE_ENV === 'production',
  });
  return res;
}
