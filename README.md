# Liberonnicomprensivo

Sito giornalistico di attualità in stile *broadsheet*: homepage con carosello
in evidenza e griglia di articoli, sezioni per categoria e tag, pagina articolo
con capolettera, area riservata per i redattori (dashboard, editor articoli,
pannello impostazioni del sito).

Costruito **da zero**, senza framework di autenticazione né ORM.

---

## Stack e motivazioni

| Ambito | Scelta | Perché |
|---|---|---|
| Framework | **Next.js 14** (App Router, cartella `app/`) | Server Components per leggere il DB direttamente nelle pagine + route handler per le API, in un unico progetto. |
| Database | **Turso / libSQL** via `@libsql/client` | SQLite serverless. **Niente file SQLite locale** (`better-sqlite3`/`node:sqlite`): su host come Vercel il filesystem non è persistente e i dati andrebbero persi a ogni deploy. In locale lo stesso client legge un file (`file:./dev.db`). |
| Auth | **JWT** (`jsonwebtoken`) in cookie **httpOnly** + password con hash **`bcryptjs`** | Nessuna dipendenza auth esterna, controllo completo su sessione e ruoli. |
| Stile | **Tailwind CSS** + `next/font/google` | Utility-first; font caricati e ottimizzati da Next. |
| Immagini | `next/image` con URL **esterni** | Nessun upload: le foto sono link remoti (domini abilitati in `next.config.js`). |
| ORM | **Nessuno** | Query SQL scritte a mano in `db/index.js`, schema con `CREATE TABLE IF NOT EXISTS`. |

**Font:** `Playfair Display` 900 per la testata/logo, `Source Serif 4` per corpo
articoli e titoli, `Inter` per la UI (nav, label, badge).

---

## Schema del database

Definito in [`db/schema.sql`](db/schema.sql), applicato automaticamente al primo
accesso da `db/index.js`.

```
users         (id, email UNIQUE, password, name, role DEFAULT 'lettore', created_at)
categories    (id, name, slug UNIQUE)
tags          (id, name, slug UNIQUE)
articles      (id, title, slug UNIQUE, summary, content, image_url,
               category_id ->categories, author_id ->users,
               status DEFAULT 'bozza',   -- 'bozza' | 'pubblicato'
               published_at, created_at)
article_tags  (article_id ->articles, tag_id ->tags, PRIMARY KEY(article_id, tag_id))
site_settings (id DEFAULT 1, tagline, accent_color DEFAULT '#a1271f',
               show_carousel DEFAULT 1, grid_count DEFAULT 9)
```

Ruoli utente: `lettore` (default alla registrazione) e `redattore` (accede alla
dashboard e può pubblicare/modificare articoli e impostazioni).

---

## Avvio in locale

Requisiti: Node.js 18+ (testato su Node 22).

```bash
# 1. Dipendenze
npm install

# 2. Variabili d'ambiente
cp .env.example .env
# Per lo sviluppo locale va bene il default: TURSO_DATABASE_URL=file:./dev.db
# (nessun Turso remoto necessario). Imposta un JWT_SECRET a piacere.

# 3. Seed del database (categorie, tag, utenti demo, 6 articoli)
npm run db:seed          # idempotente: lanciabile più volte senza duplicati

# 4. Server di sviluppo
npm run dev              # http://localhost:3000
```

> **Nota sviluppo locale:** con `TURSO_DATABASE_URL=file:./dev.db` il database è
> un semplice file SQLite locale (`dev.db`, ignorato da git). È comodo per
> sviluppare senza account Turso. In produzione usa invece un URL `libsql://…`.

### Script disponibili

| Comando | Azione |
|---|---|
| `npm run dev` | Server di sviluppo |
| `npm run build` | Build di produzione |
| `npm run start` | Avvia la build di produzione |
| `npm run db:seed` | Popola il database (idempotente) |
| `npm run lint` | Lint Next.js |

---

## Credenziali demo

Create da `npm run db:seed`:

| Ruolo | Email | Password |
|---|---|---|
| Redattore | `redattore@liberonnicomprensivo.it` | `redattore123` |
| Lettore | `lettore@liberonnicomprensivo.it` | `lettore123` |

Il redattore vede la voce **Dashboard** in testata e può creare/modificare
articoli e cambiare le impostazioni del sito.

---

## Deploy su Vercel + Turso (passo per passo)

1. **Crea il database Turso**
   ```bash
   # Installa la CLI: https://docs.turso.tech/cli/installation
   turso auth signup
   turso db create liberonnicomprensivo
   turso db show liberonnicomprensivo --url        # -> TURSO_DATABASE_URL (libsql://…)
   turso db tokens create liberonnicomprensivo     # -> TURSO_AUTH_TOKEN
   ```

2. **Importa il progetto su Vercel** (New Project -> repo GitHub).

3. **Imposta le Environment Variables** su Vercel (Project -> Settings ->
   Environment Variables):
   - `TURSO_DATABASE_URL` = `libsql://…` (dal passo 1)
   - `TURSO_AUTH_TOKEN` = token generato al passo 1
   - `JWT_SECRET` = una stringa lunga e casuale (**non** quella di sviluppo)

4. **Deploy.** Al primo accesso lo schema viene creato automaticamente
   (`CREATE TABLE IF NOT EXISTS`) e la riga di default in `site_settings`.

5. **Seed dei dati demo** (una tantum). Puoi eseguirlo dalla tua macchina
   puntando al database di produzione:
   ```bash
   TURSO_DATABASE_URL="libsql://…" TURSO_AUTH_TOKEN="…" npm run db:seed
   ```
   In alternativa registra il tuo utente dal sito e promuovilo a redattore
   (vedi sotto).

> Il file `db/schema.sql` viene incluso nel bundle serverless tramite
> `experimental.outputFileTracingIncludes` in `next.config.js`, così è
> disponibile a runtime anche su Vercel.

---

## Da cambiare prima della produzione reale

- **Ruolo redattore non auto-assegnabile.** La registrazione pubblica crea
  **sempre** utenti `lettore`. Il ruolo `redattore` va assegnato manualmente sul
  database, ad es.:
  ```sql
  UPDATE users SET role = 'redattore' WHERE email = 'tua@email.it';
  ```
  In produzione conviene un flusso di invito/approvazione dedicato.
- **`JWT_SECRET`**: usa un segreto robusto e privato (mai committarlo).
- **Cookie `secure`**: già attivo in produzione (`NODE_ENV=production`); assicura
  HTTPS.
- **Rate limiting / brute force**: aggiungi limiti su login e registrazione.
- **Validazione e sanitizzazione**: il contenuto è testo semplice (paragrafi
  separati da righe vuote); se abiliti HTML/markdown, sanitizza l'output.
- **Immagini remote**: `next.config.js` abilita qualunque host; in produzione
  restringi `remotePatterns` ai domini di cui ti fidi.

---

## Struttura del progetto

```
app/
  layout.js                 font + Header + Footer
  page.js                   Homepage (carosello + griglia)
  globals.css               stili + capolettera
  not-found.js              404
  articolo/[slug]/page.js   pagina articolo
  categoria/[slug]/page.js  sezione per categoria
  tag/[slug]/page.js        sezione per tag
  login/ registrati/        autenticazione
  dashboard/                area redattore (lista, nuovo, modifica, impostazioni)
  api/                      route handler (auth, articles, categories, tags, settings)
components/                 Header, Footer, Carousel, ArticleCard, ArticleForm,
                            SettingsForm, DeleteButton, LogoutButton, TagBadge
db/                         index.js (connessione + query), schema.sql, seed.js
lib/                        auth.js, session.js, slugify.js
```

## API

| Endpoint | Metodo | Accesso | Azione |
|---|---|---|---|
| `/api/auth/register` | POST | pubblico | crea utente (ruolo `lettore`), imposta cookie |
| `/api/auth/login` | POST | pubblico | verifica credenziali, imposta cookie |
| `/api/auth/logout` | POST | pubblico | cancella cookie |
| `/api/articles` | GET | pubblico | articoli pubblicati (`?categoria=` `?tag=` `?limite=`) |
| `/api/articles` | POST | redattore | crea articolo |
| `/api/articles/[id]` | GET | pubblico | singolo articolo |
| `/api/articles/[id]` | PUT / DELETE | autore | modifica / elimina |
| `/api/categories` `/api/tags` | GET | pubblico | liste |
| `/api/settings` | GET | pubblico | legge impostazioni sito |
| `/api/settings` | PUT | redattore | aggiorna impostazioni sito |

Gli endpoint di scrittura verificano il cookie di sessione lato server e
restituiscono errori JSON con status coerente (400/401/403/404).
