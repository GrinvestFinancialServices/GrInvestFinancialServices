// Tables, shared by the website and the command-line scripts.
export const schema = [
  `CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS pages (page TEXT NOT NULL, part TEXT NOT NULL, value TEXT NOT NULL, updated TEXT NOT NULL, PRIMARY KEY (page, part))`,
  `CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL, role TEXT NOT NULL CHECK (role IN ('owner','editor')), pass TEXT NOT NULL, totp TEXT, totp_step INTEGER NOT NULL DEFAULT 0, created TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS sessions (id TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, stage TEXT NOT NULL, pending TEXT, created INTEGER NOT NULL, seen INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS hits (key TEXT PRIMARY KEY, start INTEGER NOT NULL, count INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS audit (id INTEGER PRIMARY KEY, at TEXT NOT NULL, who TEXT NOT NULL, action TEXT NOT NULL, detail TEXT NOT NULL DEFAULT '')`,
  `CREATE TABLE IF NOT EXISTS enquiries (id INTEGER PRIMARY KEY, at TEXT NOT NULL, source TEXT NOT NULL, service TEXT NOT NULL, data TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'new', ref TEXT NOT NULL DEFAULT '')`,
  `CREATE TABLE IF NOT EXISTS appointments (id INTEGER PRIMARY KEY, ref TEXT NOT NULL UNIQUE, at TEXT NOT NULL, day TEXT NOT NULL, slot TEXT NOT NULL, topic TEXT NOT NULL, data TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'requested', reminded TEXT NOT NULL DEFAULT '')`,
  // Service Centre. `who` is a one-way label of a verified email, `mob` of its mobile number; both stay empty without a verified email.
  `CREATE TABLE IF NOT EXISTS service_requests (id INTEGER PRIMARY KEY, ref TEXT NOT NULL UNIQUE, at TEXT NOT NULL, service TEXT NOT NULL, data TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'new', closed TEXT NOT NULL DEFAULT '', who TEXT NOT NULL DEFAULT '', mob TEXT NOT NULL DEFAULT '', feedback TEXT NOT NULL DEFAULT '')`,
  `CREATE TABLE IF NOT EXISTS service_files (id TEXT PRIMARY KEY, at TEXT NOT NULL, who TEXT NOT NULL, service TEXT NOT NULL, ref TEXT NOT NULL DEFAULT '', info TEXT NOT NULL, body TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS service_drafts (who TEXT PRIMARY KEY, at TEXT NOT NULL, data TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS service_access (id TEXT PRIMARY KEY, stage TEXT NOT NULL, data TEXT NOT NULL, tries INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL, seen INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS stats (day TEXT NOT NULL, kind TEXT NOT NULL, name TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, kind, name))`,
  `CREATE TABLE IF NOT EXISTS media (id TEXT PRIMARY KEY, at TEXT NOT NULL, bytes BLOB NOT NULL, public INTEGER NOT NULL DEFAULT 0, remote_id TEXT, remote_path TEXT)`,
  `CREATE TABLE IF NOT EXISTS reviews (id INTEGER PRIMARY KEY, at TEXT NOT NULL, name TEXT NOT NULL, topic TEXT NOT NULL DEFAULT '', rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5), text TEXT NOT NULL, photo TEXT, status TEXT NOT NULL DEFAULT 'pending', source TEXT NOT NULL DEFAULT 'website', role TEXT NOT NULL DEFAULT '', story TEXT NOT NULL DEFAULT '', featured INTEGER NOT NULL DEFAULT 0)`,
  `CREATE TABLE IF NOT EXISTS videos (id INTEGER PRIMARY KEY, yt TEXT NOT NULL UNIQUE, title TEXT NOT NULL, about TEXT NOT NULL DEFAULT '', category TEXT NOT NULL, image TEXT NOT NULL DEFAULT '', live INTEGER NOT NULL DEFAULT 1, featured INTEGER NOT NULL DEFAULT 0, pos INTEGER NOT NULL DEFAULT 0, at TEXT NOT NULL)`,
  // Newsletter. `who` is a one-way label of the email and prevents duplicates. `data` holds the encrypted email and is empty after someone leaves.
  `CREATE TABLE IF NOT EXISTS subscribers (id INTEGER PRIMARY KEY, who TEXT NOT NULL UNIQUE, data TEXT NOT NULL, topics TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending', at TEXT NOT NULL, confirmed TEXT NOT NULL DEFAULT '')`,
  `CREATE TABLE IF NOT EXISTS letters (id INTEGER PRIMARY KEY, at TEXT NOT NULL, subject TEXT NOT NULL, intro TEXT NOT NULL DEFAULT '', body TEXT NOT NULL DEFAULT '', topics TEXT NOT NULL, news INTEGER NOT NULL DEFAULT 0, since TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'draft', send_at TEXT NOT NULL DEFAULT '', every TEXT NOT NULL DEFAULT '', parent INTEGER NOT NULL DEFAULT 0)`,
  `CREATE TABLE IF NOT EXISTS deliveries (id INTEGER PRIMARY KEY, letter INTEGER NOT NULL, sub INTEGER NOT NULL, status TEXT NOT NULL DEFAULT 'waiting', tries INTEGER NOT NULL DEFAULT 0, error TEXT NOT NULL DEFAULT '', at TEXT NOT NULL, UNIQUE (letter, sub))`,
  `CREATE TABLE IF NOT EXISTS posts (id INTEGER PRIMARY KEY, slug TEXT NOT NULL UNIQUE, title TEXT NOT NULL, excerpt TEXT NOT NULL DEFAULT '', body TEXT NOT NULL DEFAULT '', category TEXT NOT NULL DEFAULT '', image TEXT NOT NULL DEFAULT '', seo_title TEXT NOT NULL DEFAULT '', seo_desc TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'draft', ai INTEGER NOT NULL DEFAULT 0, reviewed_by TEXT NOT NULL DEFAULT '', notes TEXT NOT NULL DEFAULT '', featured INTEGER NOT NULL DEFAULT 0, published TEXT, updated TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS faqs (id INTEGER PRIMARY KEY, pos INTEGER NOT NULL DEFAULT 0, q TEXT NOT NULL, a TEXT NOT NULL, live INTEGER NOT NULL DEFAULT 1)`,
  `CREATE TABLE IF NOT EXISTS knowledge (id INTEGER PRIMARY KEY, title TEXT NOT NULL, body TEXT NOT NULL, live INTEGER NOT NULL DEFAULT 1, updated TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS chats (id TEXT PRIMARY KEY, created INTEGER NOT NULL, seen INTEGER NOT NULL, turns INTEGER NOT NULL DEFAULT 0, enquired INTEGER NOT NULL DEFAULT 0, data TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS ai_usage (day TEXT NOT NULL, kind TEXT NOT NULL, requests INTEGER NOT NULL DEFAULT 0, input INTEGER NOT NULL DEFAULT 0, output INTEGER NOT NULL DEFAULT 0, cache_read INTEGER NOT NULL DEFAULT 0, cache_write INTEGER NOT NULL DEFAULT 0, cost REAL NOT NULL DEFAULT 0, PRIMARY KEY (day, kind))`,
  `CREATE INDEX IF NOT EXISTS audit_at ON audit (at)`,
  // One time can be booked only once. A declined or cancelled request frees it again.
  `CREATE UNIQUE INDEX IF NOT EXISTS appointments_time ON appointments (day, slot) WHERE status IN ('requested','confirmed')`,
  `CREATE INDEX IF NOT EXISTS service_requests_who ON service_requests (who)`,
  `CREATE INDEX IF NOT EXISTS service_files_ref ON service_files (ref)`,
  `CREATE INDEX IF NOT EXISTS deliveries_status ON deliveries (status, letter)`,
  `CREATE INDEX IF NOT EXISTS sessions_user ON sessions (user_id)`,
];
export const tables = ["settings", "pages", "users", "audit", "enquiries", "media", "reviews", "posts", "faqs", "knowledge", "ai_usage", "appointments", "stats", "service_requests", "service_files", "videos", "subscribers", "letters", "deliveries"];
