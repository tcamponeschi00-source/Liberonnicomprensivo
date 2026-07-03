// Converte una stringa in uno slug URL-friendly.
// Rimuove gli accenti, sostituisce spazi e caratteri speciali con trattini.
function slugify(text) {
  return String(text)
    .normalize('NFD')                    // separa i caratteri accentati
    .replace(/[̀-ͯ]/g, '')     // rimuove i segni diacritici combinanti
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')         // non alfanumerico -> trattino
    .replace(/^-+|-+$/g, '')             // trim dei trattini iniziali/finali
    .slice(0, 80);
}

module.exports = { slugify };
