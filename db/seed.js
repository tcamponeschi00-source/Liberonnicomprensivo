// Seed idempotente del database: categorie, tag, utenti demo e articoli demo.
// Può essere lanciato più volte (`npm run db:seed`) senza creare duplicati.

require('dotenv').config();

const {
  ensureSchema, db,
  getUserByEmail, createUser,
  getOrCreateCategory, getOrCreateTag,
  getArticleBySlug, createArticle,
} = require('./index');
const { hashPassword } = require('../lib/auth');
const { slugify } = require('../lib/slugify');

const CATEGORIES = ['Politica', 'Geopolitica', 'Esteri', 'Cultura', 'Sport'];
const TAGS = ['Italia', 'Europa', 'Medio Oriente', 'Economia', 'Diritti', 'Ambiente'];

const ARTICLES = [
  {
    title: 'La manovra di bilancio arriva in Aula tra le tensioni della maggioranza',
    category: 'Politica',
    tags: ['Italia', 'Economia'],
    image_url: 'https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?w=1200&q=80',
    summary: 'Il testo approda alla Camera con oltre tremila emendamenti e i partiti di governo che rivendicano ciascuno la propria bandiera.',
    content: 'La legge di bilancio è approdata in Aula alla Camera dopo una notte di trattative serrate nelle commissioni. Il governo rivendica il rispetto degli equilibri di finanza pubblica concordati con Bruxelles, mentre le opposizioni denunciano tagli alla sanità e agli enti locali. Sul tavolo restano i nodi delle pensioni minime, del cuneo fiscale e delle risorse per il rinnovo dei contratti pubblici, con la maggioranza che punta a chiudere entro fine mese per evitare l’esercizio provvisorio.',
  },
  {
    title: 'Nuovi equilibri nel Caucaso: la partita delle grandi potenze sull’energia',
    category: 'Geopolitica',
    tags: ['Europa', 'Economia'],
    image_url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&q=80',
    summary: 'I corridoi del gas ridisegnano alleanze e rivalità in una regione cruciale per la sicurezza energetica del continente.',
    content: 'Il Caucaso torna al centro delle strategie energetiche globali. I nuovi gasdotti che collegano il Mar Caspio all’Europa hanno spostato gli equilibri diplomatici, con Ankara e Bruxelles impegnate a garantirsi forniture stabili lontano dalla dipendenza russa. Gli analisti avvertono che la competizione per le rotte di transito rischia di riaccendere vecchie tensioni territoriali, mentre le repubbliche della regione cercano di trasformare la propria posizione strategica in leva negoziale.',
  },
  {
    title: 'Tregua fragile in Medio Oriente: gli aiuti umanitari restano il nodo irrisolto',
    category: 'Esteri',
    tags: ['Medio Oriente', 'Diritti'],
    image_url: 'https://images.unsplash.com/photo-1526951521990-620dc14c214b?w=1200&q=80',
    summary: 'I mediatori internazionali lavorano per consolidare il cessate il fuoco, ma l’accesso dei convogli resta intermittente.',
    content: 'La tregua raggiunta grazie alla mediazione internazionale regge, ma resta fragile. Le organizzazioni umanitarie denunciano che l’ingresso dei convogli con cibo e medicinali procede a singhiozzo, insufficiente rispetto ai bisogni della popolazione civile. I negoziatori lavorano a un meccanismo di monitoraggio che garantisca corridoi sicuri e continuativi, mentre sul terreno la ricostruzione delle infrastrutture idriche ed elettriche appare la sfida più urgente dei prossimi mesi.',
  },
  {
    title: 'La Biennale premia una generazione di artiste che ripensa il paesaggio',
    category: 'Cultura',
    tags: ['Europa', 'Ambiente'],
    image_url: 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=1200&q=80',
    summary: 'Installazioni e video-arte interrogano il rapporto tra corpo, memoria e territorio nell’edizione più visitata di sempre.',
    content: 'L’ultima Biennale ha consacrato una generazione di artiste che mette al centro il paesaggio come corpo vivente. Tra installazioni ambientali e video-arte, le opere premiate interrogano la crisi climatica e la memoria dei luoghi, trasformando i padiglioni in spazi di riflessione collettiva. La curatela, elogiata dalla critica internazionale, ha privilegiato pratiche partecipative e materiali riciclati, registrando l’affluenza di pubblico più alta nella storia recente della rassegna.',
  },
  {
    title: 'Impresa in rimonta: la nazionale conquista la finale ai supplementari',
    category: 'Sport',
    tags: ['Italia'],
    image_url: 'https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=1200&q=80',
    summary: 'Sotto di due reti all’intervallo, gli azzurri ribaltano il risultato e volano all’atto conclusivo del torneo.',
    content: 'Una rimonta destinata a restare negli annali. Sotto di due reti all’intervallo, la nazionale ha ritrovato ordine e coraggio nella ripresa, pareggiando i conti a dieci minuti dalla fine e completando l’impresa ai supplementari. Decisivo l’ingresso dei giovani dalla panchina, che hanno cambiato ritmo e intensità. Il commissario tecnico ha parlato di “un gruppo che non molla mai”, mentre la piazza sogna un trofeo che manca da troppi anni.',
  },
  {
    title: 'Transizione ecologica: le regioni chiedono più fondi per le comunità energetiche',
    category: 'Politica',
    tags: ['Ambiente', 'Economia', 'Italia'],
    image_url: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=1200&q=80',
    summary: 'Il modello delle comunità energetiche rinnovabili cresce, ma servono regole più semplici e incentivi stabili.',
    content: 'Le comunità energetiche rinnovabili si moltiplicano nei territori, dai piccoli comuni montani ai quartieri urbani, ma le regioni chiedono al governo regole più semplici e incentivi certi nel tempo. Il modello permette a cittadini, imprese ed enti locali di produrre e condividere energia pulita, riducendo le bollette e le emissioni. Gli amministratori lamentano però procedure autorizzative ancora farraginose e sollecitano un fondo dedicato per accompagnare gli investimenti nelle aree interne.',
  },
];

async function main() {
  await ensureSchema();

  // --- Categorie ---
  const catMap = {};
  for (const name of CATEGORIES) {
    const cat = await getOrCreateCategory(name, slugify(name));
    catMap[name] = cat.id;
  }

  // --- Tag ---
  const tagMap = {};
  for (const name of TAGS) {
    const tag = await getOrCreateTag(name, slugify(name));
    tagMap[name] = tag.id;
  }

  // --- Utenti demo (creati solo se non esistono) ---
  let redattore = await getUserByEmail('redattore@liberonnicomprensivo.it');
  if (!redattore) {
    redattore = await createUser({
      email: 'redattore@liberonnicomprensivo.it',
      password: await hashPassword('redattore123'),
      name: 'Giulia Redattrice',
      role: 'redattore',
    });
  }

  let lettore = await getUserByEmail('lettore@liberonnicomprensivo.it');
  if (!lettore) {
    lettore = await createUser({
      email: 'lettore@liberonnicomprensivo.it',
      password: await hashPassword('lettore123'),
      name: 'Marco Lettore',
      role: 'lettore',
    });
  }

  // --- Articoli demo (idempotenti per slug) ---
  let created = 0;
  for (const art of ARTICLES) {
    const slug = slugify(art.title);
    const existing = await getArticleBySlug(slug);
    if (existing) continue;
    await createArticle({
      title: art.title,
      slug,
      summary: art.summary,
      content: art.content,
      image_url: art.image_url,
      category_id: catMap[art.category],
      author_id: redattore.id,
      status: 'pubblicato',
      tagIds: art.tags.map((t) => tagMap[t]).filter(Boolean),
    });
    created += 1;
  }

  process.stdout.write(
    `Seed completato: ${CATEGORIES.length} categorie, ${TAGS.length} tag, 2 utenti demo, ${created} nuovi articoli.\n`,
  );
  // Chiudiamo esplicitamente il client per far terminare il processo.
  if (db.close) db.close();
}

main().catch((err) => {
  process.stderr.write(`Errore nel seed: ${err.stack || err}\n`);
  process.exit(1);
});
