// CareerLaunch AI backend: Express API with login (JWT + bcrypt), resume text extraction (Multer),
// an AI proxy that keeps the Gemini key on the server, and saved results (JSON file store).
require('dotenv').config();
const express = require('express'), fs = require('fs'), path = require('path');
const bcrypt = require('bcryptjs'), jwt = require('jsonwebtoken'), multer = require('multer');
const mammoth = require('mammoth'), pdf = require('pdf-parse/lib/pdf-parse.js');

const PORT = process.env.PORT || 3000;
const SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';
const MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash';
const DB = path.join(__dirname, 'data', 'db.json');
fs.mkdirSync(path.dirname(DB), { recursive: true });
const load = () => { try { return JSON.parse(fs.readFileSync(DB, 'utf8')); } catch (e) { return { users: [], results: [] }; } };
const save = d => fs.writeFileSync(DB, JSON.stringify(d, null, 2));
const sign = u => jwt.sign({ id: u.id, email: u.email }, SECRET, { expiresIn: '7d' });
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

const app = express();
app.use(express.json({ limit: '8mb' }));
app.use(express.static(path.join(__dirname, 'public')));

const guard = (req, res, next) => {
  try { req.user = jwt.verify((req.headers.authorization || '').replace('Bearer ', ''), SECRET); next(); }
  catch (e) { res.status(401).json({ error: 'Please sign in first.' }); }
};

app.get('/api/health', (req, res) => res.json({ ok: true, ai: !!process.env.GEMINI_API_KEY, model: MODEL }));

app.post('/api/auth/register', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password || password.length < 6) return res.status(400).json({ error: 'Enter an email and a password of 6 or more characters.' });
  const d = load();
  if (d.users.find(u => u.email === email.toLowerCase())) return res.status(409).json({ error: 'This email is already registered. Please log in.' });
  const u = { id: Date.now().toString(36), email: email.toLowerCase(), hash: await bcrypt.hash(password, 10) };
  d.users.push(u); save(d);
  res.json({ token: sign(u), email: u.email });
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body || {};
  const u = load().users.find(x => x.email === String(email || '').toLowerCase());
  if (!u || !(await bcrypt.compare(String(password || ''), u.hash))) return res.status(401).json({ error: 'Wrong email or password.' });
  res.json({ token: sign(u), email: u.email });
});

// AI proxy: the browser never sees the API key.
app.post('/api/ai', guard, async (req, res) => {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(500).json({ error: 'GEMINI_API_KEY is missing in the .env file.' });
  const { prompt, json, image } = req.body || {};
  const parts = [{ text: String(prompt || '').slice(0, 12000) }];
  if (image && typeof image === 'string' && image.length < 6000000) parts.push({ inlineData: { mimeType: 'image/jpeg', data: image } });
  try {
    const g = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + MODEL + ':generateContent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({ contents: [{ parts }], generationConfig: json ? { responseMimeType: 'application/json' } : {} })
    });
    const d = await g.json();
    if (!g.ok) return res.status(502).json({ error: (d.error && d.error.message) || 'Gemini request failed.' });
    res.json({ text: ((d.candidates && d.candidates[0].content.parts) || []).map(p => p.text || '').join('') });
  } catch (e) { res.status(502).json({ error: 'Could not reach the AI service. Check the internet.' }); }
});

// Resume text extraction (PDF, DOCX, TXT)
app.post('/api/resume/extract', guard, upload.single('resume'), async (req, res) => {
  try {
    const f = req.file; if (!f) return res.status(400).json({ error: 'No file received.' });
    const n = f.originalname.toLowerCase(); let t = '';
    if (n.endsWith('.pdf')) t = (await pdf(f.buffer)).text;
    else if (n.endsWith('.docx')) t = (await mammoth.extractRawText({ buffer: f.buffer })).value;
    else t = f.buffer.toString('utf8');
    res.json({ text: t.trim() });
  } catch (e) { res.status(422).json({ error: 'Could not read this file.' }); }
});

// Saved readiness results per user
app.post('/api/results', guard, (req, res) => {
  const { target, total, parts } = req.body || {};
  const d = load(); d.results.push({ userId: req.user.id, target: String(target || '').slice(0, 120), total: Number(total) || 0, parts: parts || [], at: new Date().toISOString() });
  save(d); res.json({ ok: true });
});
app.get('/api/results', guard, (req, res) => res.json({ results: load().results.filter(r => r.userId === req.user.id).reverse() }));

app.listen(PORT, () => console.log('CareerLaunch AI running at http://localhost:' + PORT));
