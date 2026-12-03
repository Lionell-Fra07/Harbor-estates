import express from 'express';
import cors from 'cors';
import initSqlJs from 'sql.js';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';

const app = express();
const port = Number(process.env.PORT || 3001);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const databasePath = process.env.DATABASE_PATH || path.join(root, 'data', 'harbor-estates.sqlite');
mkdirSync(path.dirname(databasePath), { recursive: true });
const SQL = await initSqlJs();
const db = existsSync(databasePath) ? new SQL.Database(readFileSync(databasePath)) : new SQL.Database();
const persist = () => writeFileSync(databasePath, Buffer.from(db.export()));
db.run(`
  CREATE TABLE IF NOT EXISTS properties (
    id INTEGER PRIMARY KEY, name TEXT NOT NULL, area TEXT NOT NULL, price INTEGER NOT NULL,
    beds INTEGER NOT NULL, baths INTEGER NOT NULL, size INTEGER NOT NULL, type TEXT NOT NULL,
    badge TEXT NOT NULL, days INTEGER NOT NULL, photo TEXT NOT NULL, photos TEXT NOT NULL,
    agent TEXT NOT NULL, phone TEXT NOT NULL, description TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS enquiries (
    id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT NOT NULL,
    phone TEXT DEFAULT '', message TEXT DEFAULT '', property_id INTEGER,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`);
const query = (sql, params = []) => {
  const statement = db.prepare(sql);
  try {
    statement.bind(params);
    const rows = [];
    while (statement.step()) rows.push(statement.getAsObject());
    return rows;
  } finally { statement.free(); }
};
const execute = (sql, params = []) => { db.run(sql, params); persist(); return db.exec('SELECT last_insert_rowid() AS id')[0]?.values[0][0]; };
if (query('SELECT COUNT(*) AS count FROM properties')[0].count === 0) {
  const listings = JSON.parse(readFileSync(path.join(root, 'server', 'seed.json'), 'utf8'));
  for (const row of listings) execute(`INSERT INTO properties
    (id,name,area,price,beds,baths,size,type,badge,days,photo,photos,agent,phone,description)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`, [row.id,row.name,row.area,row.price,row.beds,row.baths,row.size,row.type,row.badge,row.days,row.photo,JSON.stringify(row.photos),row.agent,row.phone,row.description]);
}
app.use(cors());
app.use(express.json({ limit: '20kb' }));
app.get('/api/health', (_req, res) => res.json({ status: 'ok', database: 'sqlite' }));
app.get('/api/properties', (req, res) => {
  const { q = '', type = '', minPrice, maxPrice, minBeds } = req.query;
  const conditions = [], params = [];
  if (q) { conditions.push("lower(name || ' ' || area || ' ' || type) LIKE ?"); params.push(`%${String(q).toLowerCase()}%`); }
  if (type) { conditions.push('type = ?'); params.push(String(type)); }
  if (minPrice !== undefined && Number.isFinite(Number(minPrice))) { conditions.push('price >= ?'); params.push(Number(minPrice)); }
  if (maxPrice !== undefined && Number.isFinite(Number(maxPrice))) { conditions.push('price <= ?'); params.push(Number(maxPrice)); }
  if (minBeds !== undefined && Number.isFinite(Number(minBeds))) { conditions.push('beds >= ?'); params.push(Number(minBeds)); }
  const rows = query(`SELECT * FROM properties ${conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''} ORDER BY id`, params);
  res.json(rows.map(({ description, photos, ...row }) => ({ ...row, desc: description, photos: JSON.parse(photos) })));
});
app.get('/api/properties/:id', (req, res) => {
  const row = query('SELECT * FROM properties WHERE id = ?', [Number(req.params.id)])[0];
  if (!row) return res.status(404).json({ error: 'Property not found' });
  const { description, photos, ...property } = row;
  res.json({ ...property, desc: description, photos: JSON.parse(photos) });
});
app.post('/api/enquiries', (req, res) => {
  const { name, email, phone = '', message = '', propertyId = null } = req.body ?? {};
  if (typeof name !== 'string' || !name.trim() || typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ error: 'A name and valid email address are required.' });
  const property = propertyId == null ? null : Number(propertyId);
  if (property !== null && (!Number.isInteger(property) || !query('SELECT 1 FROM properties WHERE id = ?', [property]).length)) return res.status(400).json({ error: 'The selected property could not be found.' });
  const id = execute('INSERT INTO enquiries (name,email,phone,message,property_id) VALUES (?,?,?,?,?)', [name.trim(),email.trim(),String(phone).trim(),String(message).trim(),property]);
  res.status(201).json({ id, status: 'received' });
});
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(root, 'dist')));
  app.get('*', (_req, res) => res.sendFile(path.join(root, 'dist', 'index.html')));
}
app.listen(port, () => console.log(`Harbor Estates API listening on http://localhost:${port}`));
