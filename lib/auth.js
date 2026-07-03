// Utility di autenticazione: hashing password (bcryptjs) e token JWT (jsonwebtoken).
// Nessuna libreria auth esterna: gestiamo tutto manualmente.

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-cambiami';
const TOKEN_MAX_AGE = 60 * 60 * 24 * 7; // 7 giorni in secondi

// Genera l'hash della password in chiaro (10 salt rounds).
async function hashPassword(plain) {
  return bcrypt.hash(plain, 10);
}

// Confronta una password in chiaro con l'hash salvato.
async function verifyPassword(plain, hash) {
  return bcrypt.compare(plain, hash);
}

// Firma un JWT con i dati minimi dell'utente (id, email, ruolo, nome).
function createToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role, name: user.name },
    JWT_SECRET,
    { expiresIn: TOKEN_MAX_AGE },
  );
}

// Verifica e decodifica un JWT. Restituisce il payload o null se non valido.
function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (_) {
    return null;
  }
}

const COOKIE_NAME = 'lonc_session';

module.exports = {
  hashPassword,
  verifyPassword,
  createToken,
  verifyToken,
  COOKIE_NAME,
  TOKEN_MAX_AGE,
};
