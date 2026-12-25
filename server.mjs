// SlimDalton server — serves the static site and handles Somtoday login.
// Somtoday has no public API. Login goes through Somtoday's own official
// login page (OAuth2 + PKCE). This app never sees the user's password.

import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const parsedPort = Number(process.env.PORT);
const PORT = Number.isInteger(parsedPort) && parsedPort > 0 ? parsedPort : 8000;
const HOST = '127.0.0.1';

const LOGIN_BASE = 'https://inloggen.somtoday.nl';
const TOKEN_URL = `${LOGIN_BASE}/oauth2/token`;
const AUTHORIZE_URL = `${LOGIN_BASE}/oauth2/authorize`;
const CLIENT_ID = 'somtoday-leerling-native';
const REDIRECT_URI = 'somtoday://nl.topicus.somtoday.leerling/oauth/callback';
const SCOPE = 'openid';
const USER_AGENT = 'SlimDalton/1.0 (+hobby school planningsproject)';

const sessions = new Map();
const pendingLogins = new Map();

const pad = (n) => String(n).padStart(2, '0');
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const base64url = (buf) =>
  Buffer.from(buf).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const sha256 = (value) => crypto.createHash('sha256').update(value).digest();

async function rawFetch(url, { method = 'GET', headers = {}, body } = {}) {
  const h = { 'User-Agent': USER_AGENT, ...headers };
  try {
    return await fetch(url, { method, headers: h, body });
  } catch (err) {
    throw new Error(`Netwerkfout naar Somtoday: ${err.message}`);
  }
}

async function readJsonBody(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 20_000) throw new Error('Aanvraag is te groot.');
    chunks.push(chunk);
  }
  if (chunks.length === 0) return {};
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

function json(res, status, data, extraHeaders = {}) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extraHeaders,
  });
  res.end(body);
}

function generateVerifier() {
  return Array.from(crypto.randomBytes(160), b => 'abcdefghijklmnopqrstuvwxyz0123456789'[b % 36])
    .slice(0, 128).join('');
}

function buildAuthorizeUrl(verifier, state) {
  const authorize = new URL(AUTHORIZE_URL);
  const params = {
    redirect_uri: REDIRECT_URI,
    client_id: CLIENT_ID,
    response_type: 'code',
    scope: SCOPE,
    session: 'no_session',
    state,
    code_challenge: base64url(sha256(verifier)),
    code_challenge_method: 'S256',
  };
  for (const [k, v] of Object.entries(params)) authorize.searchParams.set(k, v);
  return authorize.toString();
}

async function exchangeCode(code, verifier) {
  const res = await rawFetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      code_verifier: verifier,
      client_id: CLIENT_ID,
      scope: SCOPE,
      session: 'no_session',
    }),
  });
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch { throw new Error('Somtoday gaf een ongeldig antwoord.'); }
  if (!res.ok || !data.access_token) {
    if (data.error === 'invalid_grant') {
      throw new Error('De login-code is verlopen of al gebruikt. Vraag een nieuwe link aan en probeer opnieuw.');
    }
    throw new Error(data.error_description || data.error || 'Somtoday gaf geen toegang.');
  }
  return data;
}

function clientIdFromRefreshToken(refreshToken) {
  try {
    const payload = String(refreshToken).split('.')[1];
    if (!payload) return CLIENT_ID;
    const claims = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return typeof claims.client_id === 'string' && claims.client_id ? claims.client_id : CLIENT_ID;
  } catch {
    return CLIENT_ID;
  }
}

async function refreshSession(session) {
  if (!session.refreshToken) return false;
  const tokenRequest = () => rawFetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: session.refreshToken,
      client_id: clientIdFromRefreshToken(session.refreshToken),
      scope: SCOPE,
    }),
  });
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      let res = await tokenRequest();
      if (res.status === 403 && attempt === 0) {
        await new Promise(r => setTimeout(r, 1000));
        res = await tokenRequest();
      }
      if (!res.ok) continue;
      const data = await res.json();
      if (!data.access_token) continue;
      session.accessToken = data.access_token;
      if (data.refresh_token) session.refreshToken = data.refresh_token;
      if (data.somtoday_api_url) session.apiUrl = data.somtoday_api_url.replace(/\/+$/, '');
      session.expiresAt = Date.now() + (Number(data.expires_in) || 3600) * 1000;
      return true;
    } catch { /* try again */ }
  }
  return false;
}

function makeSession(tokens) {
  const id = crypto.randomBytes(24).toString('hex');
  const session = {
    id,
    createdAt: Date.now(),
    accessToken: tokens.access_token,
    refreshToken: tokens.refresh_token || null,
    apiUrl: (tokens.somtoday_api_url || 'https://api.somtoday.nl').replace(/\/+$/, ''),
    tenant: tokens.somtoday_tenant || '',
    expiresAt: Date.now() + (Number(tokens.expires_in) || 3600) * 1000,
    naam: '',
  };
  sessions.set(id, session);
  return session;
}

async function apiFetch(session, pathAndQuery, start) {
  const doFetch = () => fetch(session.apiUrl + pathAndQuery, {
    headers: {
      Authorization: `Bearer ${session.accessToken}`,
      Accept: 'application/json',
      ...(start != null ? { Range: `items=${start}-${start + 99}` } : {}),
    },
  });
  let res = await doFetch();
  if (res.status === 401 && await refreshSession(session)) res = await doFetch();
  if (res.status !== 200 && res.status !== 206) {
    throw new Error(`Somtoday API-fout (${res.status}).`);
  }
  return res;
}

async function apiGetItems(session, pathAndQuery) {
  const items = [];
  let start = 0;
  for (let page = 0; page < 20; page++) {
    const res = await apiFetch(session, pathAndQuery, start);
    const data = await res.json();
    const batch = Array.isArray(data?.items) ? data.items : [];
    items.push(...batch);
    if (batch.length < 100) break;
    const cr = res.headers.get('content-range') || '';
    const m = cr.match(/items\s+(\d+)\s*-\s*(\d+)\s*\/\s*(\d+|\*)/);
    if (!m) break;
    const end = Number(m[2]);
    const total = m[3] === '*' ? null : Number(m[3]);
    if ((total !== null && end + 1 >= total) || end + 1 <= start) break;
    start = end + 1;
  }
  return items;
}

const TOETS_RE = /(toets|proefwerk|tentamen|overhoring|pww|proefwerkweek)/i;

function pickVak(item) {
  const vak = item?.additionalObjects?.vak || item?.lesgroep?.vak || item?.swiToekenning?.lesgroep?.vak || {};
  return { naam: vak.naam || '', kort: vak.afkorting || '' };
}

function collectToetsToekenningen(items) {
  const out = [];
  for (const item of items || []) {
    const swi = item?.studiewijzerItem || item?.swiToekenning?.studiewijzerItem;
    if (!swi) continue;
    if (!/TOETS/i.test(String(swi.huiswerkType || ''))) continue;
    const rawDate = item.datumTijd || item.datum || item.beginDatumTijd || '';
    const datum = String(rawDate).slice(0, 10);
    if (!datum) continue;
    const vak = pickVak(item);
    out.push({
      vak: vak.naam,
      vakKort: vak.kort,
      onderwerp: swi.onderwerp || '',
      omschrijving: swi.omschrijving || '',
      datum,
      begin: rawDate,
      eind: null,
      soort: String(swi.huiswerkType || '').toUpperCase() === 'GROTE_TOETS' ? 'Grote toets' : 'Toets',
    });
  }
  return out;
}

function mergeTests(fromAfspraken, fromToekenningen) {
  const tests = [...fromAfspraken];
  for (const tk of fromToekenningen) {
    const vakLower = tk.vak.toLowerCase();
    let match = tests.find(t =>
      t.datum === tk.datum && t.vak.toLowerCase() === vakLower && vakLower !== ''
    );
    if (!match) {
      const sameDay = tests.filter(t => t.datum === tk.datum);
      if (sameDay.length === 1) match = sameDay[0];
    }
    if (match) {
      if (tk.onderwerp && !match.onderwerp) match.onderwerp = tk.onderwerp;
      if (tk.omschrijving && !match.omschrijving) match.omschrijving = tk.omschrijving;
      if (!match.vak && tk.vak) { match.vak = tk.vak; match.vakKort = tk.vakKort; }
      if (tk.soort === 'Grote toets') match.soort = tk.soort;
    } else {
      tests.push({ ...tk, begin: tk.begin || `${tk.datum}T08:00:00`, eind: null });
    }
  }
  return tests
    .filter(t => t.vak || t.onderwerp)
    .sort((a, b) => String(a.begin || a.datum).localeCompare(String(b.begin || b.datum)));
}

async function fetchTests(session) {
  const today = new Date();
  const start = ymd(today);
  const endDate = new Date(today);
  endDate.setDate(endDate.getDate() + 56);
  const end = ymd(endDate);
  const homeworkParams = `begintNaOfOp=${start}&additional=huiswerkgemaakt&additional=swigemaaktVinkjes&additional=lesgroep&additional=leerlingen`;

  const [afspraken, afspraakToek, dagToek, weekToek] = await Promise.all([
    apiGetItems(session, `/rest/v1/afspraken?begindatum=${start}&einddatum=${end}&sort=asc-id&additional=vak&additional=docentAfkortingen&additional=leerlingen`)
      .catch(() => []),
    apiGetItems(session, `/rest/v1/studiewijzeritemafspraaktoekenningen?${homeworkParams}`).catch(() => []),
    apiGetItems(session, `/rest/v1/studiewijzeritemdagtoekenningen?${homeworkParams}`).catch(() => []),
    apiGetItems(session, `/rest/v1/studiewijzeritemweektoekenningen?${homeworkParams}`).catch(() => []),
  ]);

  const fromAfspraken = [];
  for (const a of afspraken) {
    const type = a.afspraakType || {};
    const typeText = `${type.naam || ''} ${type.omschrijving || ''} ${type.categorie || ''}`;
    const text = `${a.titel || ''} ${a.omschrijving || ''}`;
    const hasToetsObject = !!(a.additionalObjects && (a.additionalObjects.toets || a.additionalObjects.toetsInformatie));
    if (!hasToetsObject && !TOETS_RE.test(typeText) && !TOETS_RE.test(text)) continue;
    if (String(a.afspraakStatus || '').toUpperCase() === 'VERVALLEN') continue;
    const rawDate = a.beginDatumTijd || '';
    const datum = String(rawDate).slice(0, 10);
    if (!datum || datum < start) continue;
    const vak = pickVak(a);
    fromAfspraken.push({
      vak: vak.naam,
      vakKort: vak.kort,
      onderwerp: a.titel || a.omschrijving || '',
      omschrijving: a.omschrijving || '',
      datum,
      begin: rawDate,
      eind: a.eindDatumTijd || null,
      soort: type.naam || 'Toets',
    });
  }

  const fromToek = [
    ...collectToetsToekenningen(afspraakToek),
    ...collectToetsToekenningen(dagToek),
    ...collectToetsToekenningen(weekToek),
  ].filter(t => t.datum >= start);

  return mergeTests(fromAfspraken, fromToek);
}

async function fetchStudentName(session) {
  try {
    const items = await apiGetItems(session, '/rest/v1/leerlingen');
    const leerling = items[0];
    if (!leerling) return '';
    return [leerling.roepnaam, leerling.achternaam].filter(Boolean).join(' ').trim();
  } catch {
    return '';
  }
}

async function finishLogin(res, tokens) {
  const session = makeSession(tokens);
  session.naam = await fetchStudentName(session);
  let tests = [];
  let warning = '';
  try {
    tests = await fetchTests(session);
  } catch (err) {
    warning = err.message;
  }
  return json(res, 200, {
    ok: true,
    naam: session.naam,
    tests,
    warning,
  }, {
    'Set-Cookie': `sd_sid=${session.id}; Path=/; HttpOnly; SameSite=Lax; Max-Age=43200`,
  });
}

function getSession(req) {
  const cookie = req.headers.cookie || '';
  const match = cookie.match(/(?:^|;\s*)sd_sid=([a-f0-9]+)/);
  if (!match) return null;
  return sessions.get(match[1]) || null;
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};

async function serveStatic(res, pathname) {
  let rel = pathname;
  try { rel = decodeURIComponent(pathname); } catch { /* keep raw */ }
  if (rel === '/') rel = '/index.html';
  const filePath = path.normalize(path.join(__dirname, rel));
  if (!filePath.startsWith(__dirname + path.sep)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }
  try {
    const data = await readFile(filePath);
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
    });
    res.end(data);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Niet gevonden');
  }
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const pathname = url.pathname;

    // Start a login: make a Somtoday login link tied to this attempt.
    if (pathname === '/api/somtoday/sso/start' && req.method === 'POST') {
      for (const [key, value] of pendingLogins) {
        if (value.expiresAt < Date.now()) pendingLogins.delete(key);
      }
      const verifier = generateVerifier();
      const state = crypto.randomBytes(8).toString('base64url');
      const id = crypto.randomBytes(16).toString('hex');
      pendingLogins.set(id, { verifier, state, expiresAt: Date.now() + 10 * 60 * 1000 });
      return json(res, 200, { ok: true, id, url: buildAuthorizeUrl(verifier, state) });
    }

    // Finish a login: swap the pasted login code for a session.
    if (pathname === '/api/somtoday/sso/complete' && req.method === 'POST') {
      const body = await readJsonBody(req);
      const id = String(body.id || '');
      const pending = pendingLogins.get(id);
      if (!pending || pending.expiresAt < Date.now()) {
        pendingLogins.delete(id);
        return json(res, 400, { ok: false, error: 'Deze inloglink is verlopen. Klik opnieuw op "Naar Somtoday-login" en log nog een keer in.' });
      }
      const raw = String(body.callback || '').trim();
      if (!raw) {
        return json(res, 400, { ok: false, error: 'Plak eerst de link die begint met somtoday:// (of alleen de code).' });
      }
      const errorMatch = raw.match(/[?&]error=([^&#\s"'<>]+)/);
      const codeMatch = raw.match(/[?&]code=([^&#\s"'<>]+)/);
      let code = '';
      if (codeMatch) {
        code = decodeURIComponent(codeMatch[1]);
      } else if (errorMatch) {
        return json(res, 400, { ok: false, error: `Somtoday weigerde het inloggen (${decodeURIComponent(errorMatch[1])}).` });
      } else if (!/[\/\s?&=]/.test(raw)) {
        code = raw; // bare code pasted on its own
      }
      if (!code) {
        const isLoginPage = /[?&]auth=/.test(raw) || /inloggen\.somtoday\.nl/i.test(raw);
        return json(res, 400, {
          ok: false,
          error: isLoginPage
            ? 'Dit is nog de inlogpagina. Log eerst helemaal in. Kopieer daarna de link die begint met somtoday:// en een code bevat.'
            : 'Geen code gevonden. Plak de link die begint met somtoday:// en een code bevat.',
        });
      }
      const stateMatch = raw.match(/[?&]state=([^&#\s"'<>]+)/);
      if (stateMatch && decodeURIComponent(stateMatch[1]) !== pending.state) {
        return json(res, 400, { ok: false, error: 'Deze code hoort bij een andere login. Klik opnieuw op "Naar Somtoday-login" en probeer opnieuw.' });
      }
      pendingLogins.delete(id);
      let tokens;
      try {
        tokens = await exchangeCode(code, pending.verifier);
      } catch (err) {
        return json(res, 400, { ok: false, error: err.message || 'De login-code werkte niet. Probeer opnieuw.' });
      }
      return finishLogin(res, tokens);
    }

    if (pathname === '/api/somtoday/session' && req.method === 'GET') {
      const session = getSession(req);
      if (!session) return json(res, 200, { ok: false, loggedIn: false });
      let tests = [];
      let warning = '';
      try {
        tests = await fetchTests(session);
        if (!session.naam) session.naam = await fetchStudentName(session);
      } catch (err) {
        warning = err.message;
      }
      return json(res, 200, {
        ok: true,
        loggedIn: true,
        naam: session.naam,
        tests,
        warning,
      });
    }

    if (pathname === '/api/somtoday/logout' && req.method === 'POST') {
      const session = getSession(req);
      if (session) sessions.delete(session.id);
      return json(res, 200, { ok: true }, {
        'Set-Cookie': 'sd_sid=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0',
      });
    }

    if (pathname.startsWith('/api/')) {
      return json(res, 404, { ok: false, error: 'Onbekende API-route.' });
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405);
      return res.end('Method Not Allowed');
    }
    return serveStatic(res, pathname);
  } catch (err) {
    return json(res, 500, { ok: false, error: err.message || 'Serverfout.' });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`SlimDalton draait op http://${HOST}:${PORT}`);
});
