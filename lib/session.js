// Lettura della sessione lato server a partire dal cookie httpOnly.
// Usato sia dalle pagine (Server Components) sia dalle route API.

const { cookies } = require('next/headers');
const { verifyToken, COOKIE_NAME } = require('./auth');

// Restituisce l'utente corrente (payload del JWT) oppure null.
// Accetta opzionalmente un oggetto NextRequest (nelle route API) da cui
// leggere il cookie; altrimenti usa l'helper cookies() di next/headers.
function getCurrentUser(request = null) {
  let token;
  if (request && request.cookies) {
    token = request.cookies.get(COOKIE_NAME)?.value;
  } else {
    token = cookies().get(COOKIE_NAME)?.value;
  }
  if (!token) return null;
  return verifyToken(token);
}

// True se l'utente corrente ha il ruolo 'redattore'.
function isRedattore(request = null) {
  const user = getCurrentUser(request);
  return !!user && user.role === 'redattore';
}

module.exports = { getCurrentUser, isRedattore };
