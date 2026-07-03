// Connessione al database libSQL/Turso e tutte le query SQL scritte a mano.
// Nessun ORM: usiamo direttamente @libsql/client con statement parametrizzati.

const { createClient } = require('@libsql/client');
const fs = require('fs');
const path = require('path');

// In sviluppo carichiamo le variabili da .env (in produzione le fornisce l'host).
try {
  require('dotenv').config();
} catch (_) {
  // dotenv è una devDependency: in produzione può non essere presente, va bene così.
}

const url = process.env.TURSO_DATABASE_URL || 'file:./dev.db';
const authToken = process.env.TURSO_AUTH_TOKEN || undefined;

// Riutilizziamo un solo client tra le invocazioni (utile con l'hot-reload di Next).
const globalForDb = globalThis;
const db = globalForDb.__libsqlClient || createClient({ url, authToken });
if (!globalForDb.__libsqlClient) globalForDb.__libsqlClient = db;

// --- Inizializzazione schema ---------------------------------------------
// Creiamo le tabelle (IF NOT EXISTS) e la riga di default in site_settings.
// initPromise garantisce che l'operazione avvenga una sola volta per processo.
let initPromise = null;

function loadSchema() {
  // Leggiamo dalla root del progetto: nel bundle server di Next __dirname
  // punta dentro .next/, dove schema.sql non è presente. process.cwd() è
  // sempre la root del progetto sia in `next dev` sia con `node db/seed.js`.
  return fs.readFileSync(path.join(process.cwd(), 'db', 'schema.sql'), 'utf8');
}

async function ensureSchema() {
  if (!initPromise) {
    initPromise = (async () => {
      await db.executeMultiple(loadSchema());
      // Riga singola di impostazioni del sito (id = 1) se non esiste ancora.
      await db.execute({
        sql: `INSERT INTO site_settings (id, tagline, accent_color, show_carousel, grid_count)
              VALUES (1, ?, '#a1271f', 1, 9)
              ON CONFLICT(id) DO NOTHING`,
        args: ['Il quotidiano che comprende tutto'],
      });
    })();
  }
  return initPromise;
}

// Helper: ogni funzione pubblica chiama ready() prima di eseguire query,
// così lo schema è sicuramente presente anche al primo accesso.
async function ready() {
  await ensureSchema();
}

// Le righe di @libsql/client sono oggetti con un prototipo custom (metodi):
// Next.js non permette di passarli ai Client Components. Li convertiamo in
// oggetti "semplici" (solo dati) copiando le proprietà enumerabili.
function plainOne(res) {
  const row = res.rows[0];
  return row ? { ...row } : null;
}
function plainAll(res) {
  return res.rows.map((row) => ({ ...row }));
}

// ===================== UTENTI =====================

async function createUser({ email, password, name, role = 'lettore' }) {
  await ready();
  const res = await db.execute({
    sql: `INSERT INTO users (email, password, name, role) VALUES (?, ?, ?, ?)`,
    args: [email, password, name, role],
  });
  return getUserById(Number(res.lastInsertRowid));
}

async function getUserByEmail(email) {
  await ready();
  const res = await db.execute({
    sql: `SELECT * FROM users WHERE email = ?`,
    args: [email],
  });
  return plainOne(res);
}

async function getUserById(id) {
  await ready();
  const res = await db.execute({
    sql: `SELECT * FROM users WHERE id = ?`,
    args: [id],
  });
  return plainOne(res);
}

// ===================== CATEGORIE =====================

async function getCategories() {
  await ready();
  const res = await db.execute(`SELECT * FROM categories ORDER BY name`);
  return plainAll(res);
}

async function getCategoryBySlug(slug) {
  await ready();
  const res = await db.execute({
    sql: `SELECT * FROM categories WHERE slug = ?`,
    args: [slug],
  });
  return plainOne(res);
}

// Restituisce una categoria per nome, creandola se non esiste (usato dal form).
async function getOrCreateCategory(name, slug) {
  await ready();
  const existing = await db.execute({
    sql: `SELECT * FROM categories WHERE slug = ?`,
    args: [slug],
  });
  if (existing.rows[0]) return { ...existing.rows[0] };
  const res = await db.execute({
    sql: `INSERT INTO categories (name, slug) VALUES (?, ?)`,
    args: [name, slug],
  });
  return { id: Number(res.lastInsertRowid), name, slug };
}

// ===================== TAG =====================

async function getTags() {
  await ready();
  const res = await db.execute(`SELECT * FROM tags ORDER BY name`);
  return plainAll(res);
}

async function getTagBySlug(slug) {
  await ready();
  const res = await db.execute({
    sql: `SELECT * FROM tags WHERE slug = ?`,
    args: [slug],
  });
  return plainOne(res);
}

async function getOrCreateTag(name, slug) {
  await ready();
  const existing = await db.execute({
    sql: `SELECT * FROM tags WHERE slug = ?`,
    args: [slug],
  });
  if (existing.rows[0]) return { ...existing.rows[0] };
  const res = await db.execute({
    sql: `INSERT INTO tags (name, slug) VALUES (?, ?)`,
    args: [name, slug],
  });
  return { id: Number(res.lastInsertRowid), name, slug };
}

async function getTagsForArticle(articleId) {
  await ready();
  const res = await db.execute({
    sql: `SELECT t.* FROM tags t
          JOIN article_tags at ON at.tag_id = t.id
          WHERE at.article_id = ?
          ORDER BY t.name`,
    args: [articleId],
  });
  return plainAll(res);
}

// ===================== ARTICOLI =====================

// SELECT di base con join su categoria e autore (nomi leggibili nelle liste).
const ARTICLE_SELECT = `
  SELECT a.*,
         c.name AS category_name, c.slug AS category_slug,
         u.name AS author_name
  FROM articles a
  LEFT JOIN categories c ON c.id = a.category_id
  LEFT JOIN users u ON u.id = a.author_id
`;

// Lista pubblica di articoli pubblicati, con filtri opzionali per categoria,
// tag e limite. Ordinati dal più recente (published_at) al più vecchio.
async function getPublishedArticles({ categoria, tag, limite } = {}) {
  await ready();
  const where = [`a.status = 'pubblicato'`];
  const args = [];
  let joinTag = '';

  if (categoria) {
    where.push(`c.slug = ?`);
    args.push(categoria);
  }
  if (tag) {
    joinTag = `JOIN article_tags att ON att.article_id = a.id
               JOIN tags tg ON tg.id = att.tag_id`;
    where.push(`tg.slug = ?`);
    args.push(tag);
  }

  let sql = `${ARTICLE_SELECT} ${joinTag}
             WHERE ${where.join(' AND ')}
             ORDER BY a.published_at DESC, a.id DESC`;

  if (limite) {
    sql += ` LIMIT ?`;
    args.push(Number(limite));
  }

  const res = await db.execute({ sql, args });
  return plainAll(res);
}

// Tutti gli articoli di un autore (bozze incluse) per la dashboard.
async function getArticlesByAuthor(authorId) {
  await ready();
  const res = await db.execute({
    sql: `${ARTICLE_SELECT} WHERE a.author_id = ? ORDER BY a.created_at DESC, a.id DESC`,
    args: [authorId],
  });
  return plainAll(res);
}

async function getArticleBySlug(slug) {
  await ready();
  const res = await db.execute({
    sql: `${ARTICLE_SELECT} WHERE a.slug = ?`,
    args: [slug],
  });
  return plainOne(res);
}

async function getArticleById(id) {
  await ready();
  const res = await db.execute({
    sql: `${ARTICLE_SELECT} WHERE a.id = ?`,
    args: [id],
  });
  return plainOne(res);
}

// Crea un articolo e collega i tag indicati (array di id) in article_tags.
async function createArticle(data) {
  await ready();
  const {
    title, slug, summary, content, image_url,
    category_id, author_id, status, tagIds = [],
  } = data;
  const published_at = status === 'pubblicato' ? new Date().toISOString() : null;

  const res = await db.execute({
    sql: `INSERT INTO articles
            (title, slug, summary, content, image_url, category_id, author_id, status, published_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [title, slug, summary || null, content, image_url || null,
           category_id || null, author_id, status, published_at],
  });
  const id = Number(res.lastInsertRowid);
  await setArticleTags(id, tagIds);
  return getArticleById(id);
}

// Aggiorna un articolo esistente. Se passa a 'pubblicato' senza una data,
// imposta published_at ora. Ricollega la lista completa dei tag.
async function updateArticle(id, data) {
  await ready();
  const current = await getArticleById(id);
  if (!current) return null;

  const {
    title, slug, summary, content, image_url,
    category_id, status, tagIds,
  } = data;

  let published_at = current.published_at;
  if (status === 'pubblicato' && !published_at) {
    published_at = new Date().toISOString();
  }
  if (status === 'bozza') {
    published_at = null;
  }

  await db.execute({
    sql: `UPDATE articles SET
            title = ?, slug = ?, summary = ?, content = ?, image_url = ?,
            category_id = ?, status = ?, published_at = ?
          WHERE id = ?`,
    args: [
      title ?? current.title,
      slug ?? current.slug,
      summary ?? current.summary,
      content ?? current.content,
      image_url ?? current.image_url,
      category_id ?? current.category_id,
      status ?? current.status,
      published_at,
      id,
    ],
  });

  if (Array.isArray(tagIds)) await setArticleTags(id, tagIds);
  return getArticleById(id);
}

async function deleteArticle(id) {
  await ready();
  await db.execute({ sql: `DELETE FROM articles WHERE id = ?`, args: [id] });
}

// Sostituisce l'intero set di tag di un articolo con quello fornito.
async function setArticleTags(articleId, tagIds) {
  await ready();
  await db.execute({
    sql: `DELETE FROM article_tags WHERE article_id = ?`,
    args: [articleId],
  });
  for (const tagId of tagIds) {
    await db.execute({
      sql: `INSERT OR IGNORE INTO article_tags (article_id, tag_id) VALUES (?, ?)`,
      args: [articleId, Number(tagId)],
    });
  }
}

// Verifica se uno slug è già usato (opzionalmente escludendo un id in modifica).
async function slugExists(slug, exceptId = null) {
  await ready();
  const res = await db.execute({
    sql: `SELECT id FROM articles WHERE slug = ? AND id != ?`,
    args: [slug, exceptId ?? -1],
  });
  return res.rows.length > 0;
}

// ===================== IMPOSTAZIONI SITO =====================

async function getSettings() {
  await ready();
  const res = await db.execute(`SELECT * FROM site_settings WHERE id = 1`);
  return plainOne(res);
}

async function updateSettings({ tagline, accent_color, show_carousel, grid_count }) {
  await ready();
  await db.execute({
    sql: `UPDATE site_settings SET
            tagline = ?, accent_color = ?, show_carousel = ?, grid_count = ?
          WHERE id = 1`,
    args: [
      tagline ?? null,
      accent_color || '#a1271f',
      show_carousel ? 1 : 0,
      Number(grid_count) || 9,
    ],
  });
  return getSettings();
}

module.exports = {
  db,
  ready,
  ensureSchema,
  // utenti
  createUser, getUserByEmail, getUserById,
  // categorie
  getCategories, getCategoryBySlug, getOrCreateCategory,
  // tag
  getTags, getTagBySlug, getOrCreateTag, getTagsForArticle,
  // articoli
  getPublishedArticles, getArticlesByAuthor, getArticleBySlug,
  getArticleById, createArticle, updateArticle, deleteArticle,
  setArticleTags, slugExists,
  // impostazioni
  getSettings, updateSettings,
};
