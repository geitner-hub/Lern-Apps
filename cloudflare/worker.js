// ═══════════════════════════════════════════════════════
//  Lernwelt – Cloudflare Worker  (lern-apps-config)
//
//  Aufgabe: config.json im GitHub-Repo lesen und – nur mit
//  gültigem Passwort – schreiben. Das Passwort und der
//  GitHub-Token liegen AUSSCHLIESSLICH als Cloudflare-Secrets
//  vor, niemals im Repo.
//
//  Benötigte Secrets (Worker → Settings → Variables and Secrets):
//    ADMIN_PASSWORD  – dein Admin-Passwort (Typ: Secret)
//    GITHUB_TOKEN    – Fine-grained Token, nur Repo „Lern-Apps“,
//                      Berechtigung „Contents: Read and write“ (Typ: Secret)
//  Optional:
//    LOGIN_KV        – KV-Namespace-Binding für dauerhafte
//                      Sperre nach Fehlversuchen (siehe Anleitung)
//
//  Endpunkte:
//    GET  /          → { content (base64), sha }       (öffentlich, nur lesen)
//    POST /login      → { token, exp } bei richtigem Passwort   (Header: Authorization: Bearer <passwort>)
//    POST /session    → { ok, exp } wenn der Schlüssel gilt      (Header: Authorization: Bearer <schlüssel>)
//    POST /logout-all → alle Schlüssel ungültig (braucht LOGIN_KV)(Header: Authorization: Bearer <schlüssel>)
//    PUT  /           → config.json speichern                    (Header: Authorization: Bearer <schlüssel>)
//                       Body: { content (base64), sha, message }
//    POST /verlauf    → { eintraege: [{ sha, zeit, text, wer }] } die letzten 30 Veröffentlichungen (Schlüssel)
//    POST /fassung    → { content (base64) } config.json in einer früheren Fassung, Body: { sha } (Schlüssel)
//                       (Admin-Umbau Etappe 3: Versionsverlauf und Wiederherstellen; nur lesen)
//    POST /kollegen/…  → Kollegen-Zugänge anlegen, sperren, Ablauf (Etappe 10, cloudflare/kollegen.js; nur Hauptzugang)
//    POST /dateien/lesen, /dateien/speichern → Katalog und Vokabeldateien (Etappe 8, cloudflare/dateien.js):
//                       feste Liste erlaubter Pfade, Formatprüfung je Datei, alles in einem Commit (Schlüssel)
//    /live/…           → Live-Abfrage im Unterricht (cloudflare/live.js): Räume, Antworten der Kinder (ohne Schlüssel),
//                       Stand und Phase (Haupt- und Kollegen-Zugang, nur eigene Räume), Quizze und Rückblicke (nur Hauptzugang)
//
//  Rollen (Admin-Umbau Etappe 10): Mit dem Admin-Passwort gibt es einen Schlüssel für den Hauptzugang, mit einem
//  Kollegen-Code (kollegen.js) einen Kollegen-Schlüssel. Der darf nur lesen, was der Unterrichtsmodus braucht
//  (/session, /medien/admin/liste, /sync/admin/gruppen – nur seine Gruppen) und beim Speichern von config.json nur
//  fokus[] und spielsperre.ausnahmen[] seiner Gruppen ändern (kollegeUebernehmen); alles andere bleibt, wie es ist.
//  Alle übrigen Endpunkte mit Schlüssel verlangen den Hauptzugang (checkHaupt) – außer der Live-Abfrage, die zum
//  Unterrichtsmodus gehört: Räume starten und führen dürfen auch Kollegen (live.js prüft das selbst).
//
//  Anmelde-Schlüssel: Nur beim Anmelden wird das Passwort gesendet. Der Admin
//  speichert danach nur einen signierten Schlüssel, der SESSION_DAYS gilt.
//  Er ist mit dem Passwort signiert – ein neues Passwort macht alle Schlüssel
//  ungültig. „Alle Geräte abmelden“ setzt einen Stichtag im KV-Speicher.
//
//  Geprüfte Felder von config.json (validateConfig):
//    apps[]        – name, datei (nur sichere Links), fach, emoji, beschreibung,
//                    klassen, hidden, aod (höchstens eine App des Tages), customTags
//    customTags[], hiddenCats[], announcement
//    pass          – seasons, avatar (true/false), events { id: true/false | { ab?, bis? } } (Zeitplan, Etappe 6)
//    dorf          – plaetze, rerollsProTag, rerollsMax, kostenfaktor, wochen[], challenges[], challengeRotation (Mein Dorf)
//    apps[].dorf   – nur false (App bekommt keine Dorf-Aufträge)
//    apps[].dorfRunden – 1–10 Runden pro Dorf-Auftrag in dieser App
//    dorf.lehrerZettel[] – { id, start, bis, app, text?, runden?, klassen? } (Lehrer-Zettel am Auftragsbrett)
//    gruppen[], apps[].gruppe – Regale auf der Startseite (Etappe 6)
//    freigaben     – { themaId: { wer: 'zu'|'offen'|'JJJJ-MM-TT' } }, wer = alle | k5 | g:<32 hex> (Etappe 7)
//    fokus[]       – { id, fuer, apps[], ab?, bis } „heute nur diese Apps“, endet von selbst (Etappe 7)
//    spielsperre   – { schwelle: 50–100, runden: { wer: [7 Zahlen 0–20, Mo–So] },
//                      ausnahmen?: [{ id, wer, runden: 0–20, ab?: Datum, bis?: Datum }] } Spiele erst nach Lern-Runden
//    heute         – nur false: Startseite ohne „Heute für dich“ (Etappe 8)
//    spiele        – auswahl, schwelle 50–100, runden 1–3, starter { klasse: [IDs] }, wortBis { klasse: unit } („Meine Themen“)
//    featureSchalter – { name: true | false | { wer: ['admin' | 'alle' | 'k5' | 'g:<32 hex>', …] } } (Etappe 10: nur für dich oder Testgruppen)
//    appEinstellungen – { appId: { schluessel: wert } } (Etappe 7, Schema in daten/apps/<id>.json)
//    journey       – { schuljahr: 'JJJJ/JJ', wege: { journey6: { bis: { wer (auch g:<Gruppe>:<Kartennr>, v143): Abschnitt-ID }, he: { Hefteintrag-ID: 1–999 },
//                      niveau: { wer: 1–3 }, reihenfolge: { wer: 'frei'|'schritt'|'streng' }, sperren: { wer: true } } } }
//                      English Journey: Freigabe bis Abschnitt, HE-Nummern, Mindestniveau, Abschnitt-Kette, Sperre (vorbereitet)
//    geschenke[]   – { id, fuer, art: 'truhe'|'event'|'teil', anzahl?: 1–5, teil?, text?: ≤200, bis?: Datum, erstellt } (v148: Geschenke der Lehrkraft)
//    Andere Felder oben in config.json werden abgelehnt.
//
//  Medien (Okt. 2026, cloudflare/medien.js, Anleitung: ANLEITUNG-MEDIEN.md):
//    /m/<code>…        → öffentliche Kurzlinks zu hochgeladenen Dateien (ohne Lernwelt-Bezug)
//    /medien/admin/…   → Hochladen, Ordner, Sammlungen, Ein/Aus, Löschen (mit Anmelde-Schlüssel)
//    Braucht zusätzlich das R2-Binding MEDIEN; die Tabelle liegt in SYNC_DB.
//
//  Fehlerzähler (v133, cloudflare/fehler.js): /fehler – iPads melden Skriptfehler (nur Summen je Tag, Version, Seite,
//    Meldung; keine Gerätekennung); /fehler/admin/liste und /fehler/admin/loeschen nur mit Hauptzugang. Tabelle in SYNC_DB.
//
//  Wartung & Fehlersuche: cloudflare/ANLEITUNG.md
// ═══════════════════════════════════════════════════════

// ── Einstellungen ──────────────────────────────────────
const REPO_OWNER = 'geitner-hub';
const REPO_NAME  = 'Lern-Apps';
const FILE_PATH  = 'config.json';   // PUT / schreibt nur diese Datei; weitere Dateien nur über dateien.js (feste Liste)
const BRANCH     = 'main';
const ALLOWED_ORIGINS = [
  'https://geitner-hub.github.io',
  // 'http://localhost:8000',       // zum lokalen Testen einkommentieren
];

const MAX_BODY_BYTES = 300_000;     // Schutz vor Riesen-Uploads
const MAX_FAILS      = 5;           // Fehlversuche …
const LOCK_SECONDS   = 15 * 60;     // … dann 15 Minuten Sperre
const SESSION_DAYS   = 7;           // so lange gilt ein Anmelde-Schlüssel

// Gleiche Regel wie isSafeLink() in shared.js
const SAFE_LINK = /^(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_.-]+\.html(?:\?[A-Za-z0-9_.~%=&+-]*)?(?:#[A-Za-z0-9_-]*)?$|^https:\/\/[^\s"'<>`]+$/;

// ── Module ─────────────────────────────────────────────
import { handleSync, syncAufraeumen } from './sync.js';
import { handleMedienOeffentlich, handleMedienAdmin, medienAufraeumen } from './medien.js';
import { handleDateien } from './dateien.js';
import { handleKollegen, kollegeCodeNorm, kollegeFuerCode, kollegeHolen } from './kollegen.js';
import { handleLive, liveAufraeumen } from './live.js';
import { handleFehler, fehlerAufraeumen } from './fehler.js';

// ── Einstieg ───────────────────────────────────────────
export default {
  async fetch(request, env) {
    // Medien-Kurzlinks (/m/…) zuerst: öffentlich, werden direkt im Browser geöffnet (QR-Code)
    const url = new URL(request.url);
    if (url.pathname === '/m' || url.pathname.startsWith('/m/')) {
      try { return await handleMedienOeffentlich(request, env, url); }
      catch (e) { console.error(e); return new Response('Fehler', { status: 500 }); }
    }

    const origin = request.headers.get('Origin') || '';
    const cors   = corsHeaders(origin);

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });

    // Browser-Anfragen von fremden Webseiten ablehnen
    if (origin && !ALLOWED_ORIGINS.includes(origin)) {
      return json({ error: 'Origin nicht erlaubt' }, 403, cors);
    }

    if (!env.GITHUB_TOKEN || !env.ADMIN_PASSWORD) {
      return json({ error: 'Worker nicht konfiguriert (Secrets fehlen)' }, 500, cors);
    }

    try {
      // Kollegen-Schlüssel: nur die Listen, die der Unterrichtsmodus braucht
      const fuerKollegen = ['/medien/admin/liste', '/sync/admin/gruppen'].includes(url.pathname);
      const pruefer = { checkToken: fuerKollegen ? checkToken : checkHaupt };
      if (url.pathname === '/sync/admin/gruppen') {
        const a = await checkToken(request, env);
        if (a.ok && a.rolle === 'kollege') {                        // nur die eigenen Gruppen zeigen
          const r = await handleSync(request, env, cors, url, pruefer);
          const d = await r.json().catch(() => ({}));
          if (Array.isArray(d.gruppen)) d.gruppen = d.gruppen.filter(g => a.gruppen.includes(g.id));
          return json(d, r.status, cors);
        }
      }
      if (url.pathname === '/fehler' || url.pathname.startsWith('/fehler/')) return await handleFehler(request, env, cors, url, { checkHaupt, json });
      if (url.pathname.startsWith('/live/'))                      return await handleLive(request, env, cors, url, { checkToken, checkHaupt, json });
      if (url.pathname.startsWith('/medien/'))                    return await handleMedienAdmin(request, env, cors, url, pruefer);
      if (url.pathname.startsWith('/sync/'))                      return await handleSync(request, env, cors, url, pruefer);
      if (url.pathname.startsWith('/dateien/'))                   return await handleDateien(request, env, cors, url, { checkToken: checkHaupt, gh, json, b64ToUtf8, BRANCH });
      if (url.pathname.startsWith('/kollegen/'))                  return await handleKollegen(request, env, cors, url, { checkHaupt, json });
      if (request.method === 'GET' && url.pathname === '/')       return await handleGet(env, cors);
      if (request.method === 'POST' && url.pathname === '/login') return await handleLogin(request, env, cors);
      if (request.method === 'POST' && url.pathname === '/session') return await handleSession(request, env, cors);
      if (request.method === 'POST' && url.pathname === '/logout-all') return await handleLogoutAll(request, env, cors);
      if (request.method === 'PUT' && url.pathname === '/')       return await handlePut(request, env, cors);
      if (request.method === 'POST' && url.pathname === '/verlauf') return await handleVerlauf(request, env, cors);
      if (request.method === 'POST' && url.pathname === '/fassung') return await handleFassung(request, env, cors);
      return json({ error: 'Nicht gefunden' }, 404, cors);
    } catch (e) {
      console.error(e);
      return json({ error: 'Interner Fehler' }, 500, cors);
    }
  },

  // Täglicher Cron: alte Pass-Stände löschen (ANLEITUNG-SYNC.md), abgebrochene Medien-Uploads entfernen,
  // Live-Abfrage: Räume älter als 12 Stunden samt Antworten, Rückblicke älter als 200 Tage
  async scheduled(event, env, ctx) {
    ctx.waitUntil(syncAufraeumen(env));
    ctx.waitUntil(medienAufraeumen(env).catch(e => console.error(e)));
    ctx.waitUntil(liveAufraeumen(env).catch(e => console.error(e)));
    ctx.waitUntil(fehlerAufraeumen(env).catch(e => console.error(e)));
  },
};

// ── GET: config.json lesen ─────────────────────────────
async function handleGet(env, cors) {
  const r = await gh(env, `contents/${FILE_PATH}?ref=${BRANCH}`);
  if (!r.ok) return json({ error: 'GitHub: ' + r.status }, 502, cors);
  const d = await r.json();
  return json({ content: d.content, sha: d.sha }, 200, { ...cors, 'Cache-Control': 'no-store' });
}

// ── POST /login: Passwort prüfen, Schlüssel ausstellen ─
async function handleLogin(request, env, cors) {
  const auth = await checkPassword(request, env);
  if (!auth.ok) return json({ error: auth.error }, auth.status, cors);
  const { token, exp } = await makeToken(env, auth.kollege);
  return json({ ok: true, token, exp, rolle: auth.kollege ? 'kollege' : 'haupt' }, 200, { ...cors, 'Cache-Control': 'no-store' });
}

// ── POST /session: gilt der Schlüssel noch? ────────────
async function handleSession(request, env, cors) {
  const auth = await checkToken(request, env);
  if (!auth.ok) return json({ error: auth.error }, auth.status, cors);
  return json({ ok: true, exp: auth.exp, rolle: auth.rolle, ...(auth.rolle === 'kollege' ? { kuerzel: auth.kuerzel, gruppen: auth.gruppen } : {}) }, 200, cors);
}

// ── POST /logout-all: alle Geräte abmelden ─────────────
async function handleLogoutAll(request, env, cors) {
  const auth = await checkHaupt(request, env);
  if (!auth.ok) return json({ error: auth.error }, auth.status, cors);
  if (!env.LOGIN_KV) return json({ error: 'Dafür fehlt der KV-Speicher LOGIN_KV (siehe cloudflare/ANLEITUNG.md)' }, 501, cors);
  await env.LOGIN_KV.put('sessions:since', String(Date.now()));
  return json({ ok: true }, 200, cors);
}

// ── PUT: config.json schreiben ─────────────────────────
async function handlePut(request, env, cors) {
  const auth = await checkToken(request, env);
  if (!auth.ok) return json({ error: auth.error }, auth.status, cors);

  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) return json({ error: 'Zu groß' }, 413, cors);

  let body;
  try { body = JSON.parse(raw); } catch { return json({ error: 'Ungültiges JSON' }, 400, cors); }
  if (!body || typeof body.content !== 'string') return json({ error: 'content fehlt' }, 400, cors);

  // Inhalt dekodieren und prüfen
  let cfg;
  try { cfg = JSON.parse(b64ToUtf8(body.content)); }
  catch { return json({ error: 'content ist kein gültiges Base64-JSON' }, 400, cors); }

  // Kollegen-Schlüssel: vom aktuellen Stand ausgehen und nur Fokus und Spielsperre-Ausnahmen der eigenen Gruppen übernehmen
  if (auth.rolle === 'kollege') {
    const r = await gh(env, `contents/${FILE_PATH}?ref=${BRANCH}`);
    if (!r.ok) return json({ error: 'GitHub: ' + r.status }, 502, cors);
    const akt = await r.json();
    if (body.sha !== akt.sha) return json({ error: 'CONFLICT' }, 409, cors);
    const k = kollegeUebernehmen(JSON.parse(b64ToUtf8(akt.content)), cfg, auth.gruppen);
    if (k.fehler) return json({ error: k.fehler }, 403, cors);
    if (k.gleich) return json({ ok: true, sha: akt.sha, content: { sha: akt.sha }, unveraendert: true }, 200, cors);   // nichts Erlaubtes geändert
    cfg = k.cfg;
  }

  const problems = validateConfig(cfg);
  if (problems.length) return json({ error: 'Ungültige Config: ' + problems.slice(0, 5).join('; ') }, 422, cors);

  // Sauber neu serialisieren (keine versteckten Zeichen/Formatierungstricks)
  const clean = utf8ToB64(JSON.stringify(cfg, null, 2) + '\n');

  const message = (auth.rolle === 'kollege' ? `Admin [${auth.kuerzel}]: ` : 'Admin: ') + String(body.message || 'Einstellungen aktualisiert')
    .replace(/[\u0000-\u001f\u007f]/g, ' ').slice(0, 100);

  const payload = { message, content: clean, branch: BRANCH };
  if (typeof body.sha === 'string' && /^[0-9a-f]{40}$/.test(body.sha)) payload.sha = body.sha;

  const r = await gh(env, `contents/${FILE_PATH}`, { method: 'PUT', body: JSON.stringify(payload) });
  if (r.status === 409 || r.status === 422) {
    return json({ error: 'CONFLICT' }, 409, cors);   // Datei hat sich inzwischen geändert
  }
  if (!r.ok) return json({ error: 'GitHub: ' + r.status }, 502, cors);
  const d = await r.json();
  return json({ ok: true, sha: d.content?.sha, content: { sha: d.content?.sha } }, 200, cors);
}

// ── Versionsverlauf (Admin-Umbau Etappe 3): jede Veröffentlichung ist ein Commit an config.json ──
const VERLAUF_ANZAHL = 30;
async function handleVerlauf(request, env, cors) {
  const auth = await checkHaupt(request, env);
  if (!auth.ok) return json({ error: auth.error }, auth.status, cors);
  const r = await gh(env, `commits?path=${FILE_PATH}&sha=${BRANCH}&per_page=${VERLAUF_ANZAHL}`);
  if (!r.ok) return json({ error: 'GitHub: ' + r.status }, 502, cors);
  const liste = await r.json();
  const eintraege = (Array.isArray(liste) ? liste : []).map(c => ({
    sha:  String(c.sha || ''),
    zeit: String((c.commit && c.commit.committer && c.commit.committer.date) || ''),
    text: String((c.commit && c.commit.message) || '').split('\n')[0].slice(0, 200),
    wer:  /^Admin \[[^\]]+\]: /.test(String((c.commit && c.commit.message) || '')) ? 'kollege' : 'haupt',     // Etappe 10: „Admin [Kürzel]: …“
  }));
  return json({ eintraege }, 200, { ...cors, 'Cache-Control': 'no-store' });
}
async function handleFassung(request, env, cors) {
  const auth = await checkHaupt(request, env);
  if (!auth.ok) return json({ error: auth.error }, auth.status, cors);
  let body;
  try { body = JSON.parse((await request.text()).slice(0, 1000) || '{}'); } catch { return json({ error: 'Ungültiges JSON' }, 400, cors); }
  const sha = body && typeof body.sha === 'string' ? body.sha : '';
  if (!/^[0-9a-f]{40}$/.test(sha)) return json({ error: 'sha ungültig' }, 400, cors);
  const r = await gh(env, `contents/${FILE_PATH}?ref=${sha}`);
  if (r.status === 404) return json({ error: 'Fassung nicht gefunden' }, 404, cors);
  if (!r.ok) return json({ error: 'GitHub: ' + r.status }, 502, cors);
  const d = await r.json();
  return json({ content: d.content }, 200, { ...cors, 'Cache-Control': 'no-store' });
}

// ── Validierung ────────────────────────────────────────
// Zeitplan (Admin-Umbau Etappe 6): { ab?, bis? } mit JJJJ-MM-TT (einmalig) oder MM-TT (jedes Jahr), gleiche Art
function zeitplanOk(v) {
  if (!v || typeof v !== 'object' || Array.isArray(v) || Object.keys(v).some(k => !['ab', 'bis'].includes(k))) return false;
  const voll = /^\d{4}-\d{2}-\d{2}$/, jahr = /^\d{2}-\d{2}$/;
  const art = [v.ab, v.bis].filter(x => x !== undefined);
  if (!art.length || !art.every(x => typeof x === 'string' && (voll.test(x) || jahr.test(x)))) return false;
  if (art.length === 2 && voll.test(art[0]) !== voll.test(art[1])) return false;
  return !(art.length === 2 && voll.test(v.ab) && v.ab > v.bis);       // einmalig: ab nicht nach bis
}

function validateConfig(cfg) {
  const p = [];
  const isStr  = (v, max) => typeof v === 'string' && v.length <= max;
  const isBool = v => v === undefined || typeof v === 'boolean';
  const isTag  = t => t && typeof t === 'object' && isStr(t.name, 40) && Number.isInteger(t.color) && t.color >= 0 && t.color < 16;

  if (!cfg || typeof cfg !== 'object' || Array.isArray(cfg)) return ['Config ist kein Objekt'];
  if (!Array.isArray(cfg.apps) || cfg.apps.length > 500) p.push('apps fehlt/zu lang');
  if (cfg.customTags !== undefined && (!Array.isArray(cfg.customTags) || !cfg.customTags.every(isTag))) p.push('customTags ungültig');
  if (cfg.hiddenCats !== undefined && (!Array.isArray(cfg.hiddenCats) || !cfg.hiddenCats.every(c => isStr(c, 40)))) p.push('hiddenCats ungültig');
  if (cfg.catOrder !== undefined && (!Array.isArray(cfg.catOrder) || cfg.catOrder.length > 40 || !cfg.catOrder.every(c => isStr(c, 40)))) p.push('catOrder ungültig');
  // Regale (Etappe 6): [{ id, fach, name }], Apps verweisen mit app.gruppe darauf
  const gruppenIds = new Set();
  if (cfg.gruppen !== undefined) {
    const gOk = g => g && typeof g === 'object' && typeof g.id === 'string' && /^[a-z0-9-]{1,40}$/.test(g.id) && isStr(g.fach, 40) && isStr(g.name, 40) && g.name.trim()
      && Object.keys(g).every(k => ['id', 'fach', 'name'].includes(k));
    if (!Array.isArray(cfg.gruppen) || cfg.gruppen.length > 100 || !cfg.gruppen.every(gOk)) p.push('gruppen ungültig');
    else cfg.gruppen.forEach(g => { if (gruppenIds.has(g.id)) p.push('gruppen: doppelte id ' + g.id); gruppenIds.add(g.id); });
  }

  const a = cfg.announcement;
  if (a !== undefined && (typeof a !== 'object' || a === null || !isBool(a.active) || !isStr(a.text ?? '', 300)
      || !isStr(a.emoji ?? '', 16) || (a.color !== undefined && !(Number.isInteger(a.color) && a.color >= 0 && a.color < 16)))) {
    p.push('announcement ungültig');
  }

  let aodCount = 0;
  (Array.isArray(cfg.apps) ? cfg.apps : []).forEach((app, i) => {
    const w = `App ${i + 1}`;
    if (!app || typeof app !== 'object') { p.push(w + ': kein Objekt'); return; }
    if (!isStr(app.name, 80) || !app.name.trim())          p.push(w + ': name');
    if (!isStr(app.datei, 300) || !SAFE_LINK.test(app.datei) || app.datei.includes('..')) p.push(w + ': datei unsicher');
    if (!isStr(app.fach, 40))                               p.push(w + ': fach');
    if (app.emoji !== undefined && !isStr(app.emoji, 16))   p.push(w + ': emoji');
    if (app.beschreibung !== undefined && !isStr(app.beschreibung, 300)) p.push(w + ': beschreibung');
    if (!isBool(app.hidden) || !isBool(app.aod))            p.push(w + ': hidden/aod');
    if (app.klassen !== undefined && (!Array.isArray(app.klassen) || !app.klassen.every(k => Number.isInteger(k) && k >= 1 && k <= 13))) p.push(w + ': klassen');
    if (app.customTags !== undefined && (!Array.isArray(app.customTags) || !app.customTags.every(isTag))) p.push(w + ': customTags');
    if (app.dorf !== undefined && app.dorf !== false)       p.push(w + ': dorf');
    if (app.dorfRunden !== undefined && !(Number.isInteger(app.dorfRunden) && app.dorfRunden >= 1 && app.dorfRunden <= 10)) p.push(w + ': dorfRunden');
    if (app.gruppe !== undefined && !(typeof app.gruppe === 'string' && gruppenIds.has(app.gruppe))) p.push(w + ': gruppe unbekannt');
    if (app.aod) aodCount++;
  });
  if (aodCount > 1) p.push('mehr als eine App des Tages');

  // Lernwelt-Pass: nur Schalter (Saison-Modus, Avatar & Effekte, Events)
  const ps = cfg.pass;
  if (ps !== undefined) {
    if (!ps || typeof ps !== 'object' || Array.isArray(ps)) p.push('pass ungültig');
    else {
      if (!isBool(ps.seasons) || !isBool(ps.avatar)) p.push('pass: seasons/avatar');
      const ev = ps.events;
      if (ev !== undefined && (!ev || typeof ev !== 'object' || Array.isArray(ev) || Object.keys(ev).length > 20
          || !Object.entries(ev).every(([k, v]) => /^[a-z0-9-]{1,30}$/.test(k) && (typeof v === 'boolean' || zeitplanOk(v))))) p.push('pass: events');
      if (Object.keys(ps).some(k => !['seasons', 'avatar', 'events'].includes(k))) p.push('pass: unbekanntes Feld');
    }
  }

  // Mein Dorf: Einstellungen und Wochenaufträge der Lehrkraft
  const dv = cfg.dorf;
  if (dv !== undefined) {
    const zahl = (v, lo, hi) => v === undefined || (typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi);
    if (!dv || typeof dv !== 'object' || Array.isArray(dv)) p.push('dorf ungültig');
    else {
      if (!zahl(dv.plaetze, 1, 5) || !zahl(dv.rerollsProTag, 0, 10) || !zahl(dv.rerollsMax, 0, 20) || !zahl(dv.kostenfaktor, .25, 4)) p.push('dorf: Zahlen');
      const wOk = w => w && typeof w === 'object' && isStr(w.id, 40) && /^\d{4}-\d{2}-\d{2}$/.test(w.start || '')
        && ['app', 'thema'].includes(w.art) && isStr(w.ziel, 120) && isStr(w.name ?? '', 120) && (w.app === undefined || isStr(w.app, 120))
        && zahl(w.runden, 1, 20) && (w.klassen === undefined || (Array.isArray(w.klassen) && w.klassen.every(k => Number.isInteger(k) && k >= 1 && k <= 13)));
      if (dv.wochen !== undefined && (!Array.isArray(dv.wochen) || dv.wochen.length > 20 || !dv.wochen.every(wOk))) p.push('dorf: wochen');
      const cOk = c => c && typeof c === 'object' && /^[a-z0-9_-]{1,40}$/i.test(c.id || '') && /^\d{4}-\d{2}-\d{2}$/.test(c.start || '')
        && (c.klassen === undefined || (Array.isArray(c.klassen) && c.klassen.length <= 13 && c.klassen.every(k => Number.isInteger(k) && k >= 1 && k <= 13)))
        && Object.keys(c).every(k => ['id', 'start', 'klassen'].includes(k));
      if (dv.challenges !== undefined && (!Array.isArray(dv.challenges) || dv.challenges.length > 10 || !dv.challenges.every(cOk))) p.push('dorf: challenges');
      if (dv.challengeRotation !== undefined && dv.challengeRotation !== false) p.push('dorf: challengeRotation');
      const datum = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
      const lOk = z => z && typeof z === 'object' && /^[a-z0-9_-]{1,40}$/i.test(z.id || '') && datum(z.start) && datum(z.bis) && z.bis >= z.start
        && isStr(z.app, 120) && /^[^\s"'<>\\/]{1,120}$/.test(z.app) && (z.text === undefined || isStr(z.text, 120))
        && (z.runden === undefined || (Number.isInteger(z.runden) && z.runden >= 1 && z.runden <= 10))
        && (z.klassen === undefined || (Array.isArray(z.klassen) && z.klassen.length <= 13 && z.klassen.every(k => Number.isInteger(k) && k >= 1 && k <= 13)))
        && Object.keys(z).every(k => ['id', 'start', 'bis', 'app', 'text', 'runden', 'klassen'].includes(k));
      if (dv.lehrerZettel !== undefined && (!Array.isArray(dv.lehrerZettel) || dv.lehrerZettel.length > 12 || !dv.lehrerZettel.every(lOk))) p.push('dorf: lehrerZettel');
      if (Object.keys(dv).some(k => !['plaetze', 'rerollsProTag', 'rerollsMax', 'kostenfaktor', 'wochen', 'challenges', 'challengeRotation', 'lehrerZettel'].includes(k))) p.push('dorf: unbekanntes Feld');
    }
  }
  // Freischaltung (Etappe 7): je Themen-ID, für wen was gilt
  const WER = /^(alle|k([1-9]|1[0-3])|g:[0-9a-f]{32})$/;
  const THEMA = /^[a-z]+(\.[a-z0-9-]+){1,5}$/;
  const fg = cfg.freigaben;
  if (fg !== undefined) {
    if (!fg || typeof fg !== 'object' || Array.isArray(fg) || Object.keys(fg).length > 500) p.push('freigaben ungültig');
    else Object.entries(fg).forEach(([t, e]) => {
      if (t.length > 80 || !THEMA.test(t)) { p.push('freigaben: Themen-ID ' + t.slice(0, 80)); return; }
      if (!e || typeof e !== 'object' || Array.isArray(e) || Object.keys(e).length > 40
          || !Object.entries(e).every(([w, v]) => WER.test(w) && typeof v === 'string' && /^(zu|offen|\d{4}-\d{2}-\d{2})$/.test(v))) p.push('freigaben: ' + t);
    });
  }
  // Fokus-Modus (Etappe 7): „für Gruppe X nur diese Apps“, mit Ende
  const fk = cfg.fokus;
  if (fk !== undefined) {
    const ms = v => Number.isInteger(v) && v > 1.6e12 && v < 4e12;
    const fOk = f => f && typeof f === 'object' && /^[a-z0-9_-]{1,40}$/i.test(f.id || '') && typeof f.fuer === 'string' && WER.test(f.fuer)
      && Array.isArray(f.apps) && f.apps.length >= 1 && f.apps.length <= 12
      && f.apps.every(a => isStr(a, 300) && SAFE_LINK.test(a) && !a.includes('..'))
      && ms(f.bis) && (f.ab === undefined || (ms(f.ab) && f.ab < f.bis))
      && Object.keys(f).every(k => ['id', 'fuer', 'apps', 'ab', 'bis'].includes(k));
    if (!Array.isArray(fk) || fk.length > 10 || !fk.every(fOk)) p.push('fokus ungültig');
  }
  // Spielsperre: Spiele erst nach guten Lern-Runden, je Wochentag und wer
  const ss = cfg.spielsperre;
  if (ss !== undefined) {
    const lOk = l => Array.isArray(l) && l.length === 7 && l.every(n => Number.isInteger(n) && n >= 0 && n <= 20);
    const D = /^\d{4}-\d{2}-\d{2}$/;
    const aOk = a => a && typeof a === 'object' && !Array.isArray(a) && /^[a-z0-9_-]{1,40}$/i.test(a.id || '')
      && typeof a.wer === 'string' && WER.test(a.wer) && Number.isInteger(a.runden) && a.runden >= 0 && a.runden <= 20
      && (a.ab === undefined || D.test(a.ab)) && (a.bis === undefined || D.test(a.bis))
      && (a.ab === undefined || a.bis === undefined || a.ab <= a.bis)
      && Object.keys(a).every(k => ['id', 'wer', 'runden', 'ab', 'bis'].includes(k));
    if (!ss || typeof ss !== 'object' || Array.isArray(ss)
        || !(Number.isInteger(ss.schwelle) && ss.schwelle >= 50 && ss.schwelle <= 100)
        || !ss.runden || typeof ss.runden !== 'object' || Array.isArray(ss.runden) || Object.keys(ss.runden).length > 40
        || !Object.entries(ss.runden).every(([w, l]) => WER.test(w) && lOk(l))
        || (ss.ausnahmen !== undefined && !(Array.isArray(ss.ausnahmen) && ss.ausnahmen.length <= 40 && ss.ausnahmen.every(aOk)))
        || Object.keys(ss).some(k => !['schwelle', 'runden', 'ausnahmen'].includes(k))) p.push('spielsperre ungültig');
  }
  // „Heute für dich“ (Etappe 8): nur abschaltbar
  if (cfg.heute !== undefined && cfg.heute !== false) p.push('heute ungültig');
  // Spiele „Meine Themen“ (gleiche Grenzen wie sanitizeSpiele in gemeinsam/pass.js)
  const sp = cfg.spiele;
  if (sp !== undefined) {
    const KL = ['5', '6', '7', '8', '9'];
    const INHALT_ID = /^[a-z0-9][a-z0-9:/_.+-]{0,79}$/i;
    const zahl = (v, lo, hi) => v === undefined || (Number.isInteger(v) && v >= lo && v <= hi);
    const stOk = st => st === undefined || (st && typeof st === 'object' && !Array.isArray(st)
      && Object.entries(st).every(([k, l]) => KL.includes(k) && Array.isArray(l) && l.length <= 30 && l.every(x => typeof x === 'string' && INHALT_ID.test(x))));
    const wbOk = wb => wb === undefined || (wb && typeof wb === 'object' && !Array.isArray(wb)
      && Object.entries(wb).every(([k, v]) => KL.includes(k) && typeof v === 'string' && /^[a-z0-9_]{0,20}$/i.test(v)));
    if (!sp || typeof sp !== 'object' || Array.isArray(sp)
        || (sp.auswahl !== undefined && !['auto', 'auto+frei', 'frei'].includes(sp.auswahl))
        || !zahl(sp.schwelle, 50, 100) || !zahl(sp.runden, 1, 3) || !stOk(sp.starter) || !wbOk(sp.wortBis)
        || Object.keys(sp).some(k => !['auswahl', 'schwelle', 'runden', 'starter', 'wortBis'].includes(k))) p.push('spiele ungültig');
  }
  // Feature-Schalter (Admin-Umbau Etappe 1, genutzt ab Etappe 10): { name: true|false }
  const fs = cfg.featureSchalter;
  if (fs !== undefined && (!fs || typeof fs !== 'object' || Array.isArray(fs) || Object.keys(fs).length > 50
      || !Object.entries(fs).every(([k, v]) => /^[a-z][a-zA-Z0-9-]{0,39}$/.test(k) && (typeof v === 'boolean'
        || (v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).join() === 'wer' && Array.isArray(v.wer) && v.wer.length >= 1 && v.wer.length <= 20
            && v.wer.every(w => typeof w === 'string' && (w === 'admin' || WER.test(w))))))))  p.push('featureSchalter ungültig');
  // App-Einstellungen (Admin-Umbau Etappe 7): { appId: { schluessel: wert } } – Typ und Grenzen stehen im
  // Manifest (daten/apps/<id>.json) und werden auf jedem Gerät nachgeprüft; hier nur Form und Größe
  const ae = cfg.appEinstellungen;
  if (ae !== undefined) {
    const wertOk = v => typeof v === 'boolean' || (typeof v === 'number' && Number.isFinite(v)) || isStr(v, 200)
      || (Array.isArray(v) && v.length <= 100 && v.every(x => isStr(x, 80)));
    if (!ae || typeof ae !== 'object' || Array.isArray(ae) || Object.keys(ae).length > 100
        || !Object.entries(ae).every(([id, w]) => /^[a-z0-9-]{1,40}$/.test(id) && w && typeof w === 'object' && !Array.isArray(w)
          && Object.keys(w).length <= 50 && Object.entries(w).every(([k, v]) => /^[a-zA-Z][a-zA-Z0-9]{0,39}$/.test(k) && wertOk(v))))
      p.push('appEinstellungen ungültig');
  }
  // English Journey (Aktionsplan „Lernweg im English Journey“): Schuljahr, je Weg Freigabe „bis Abschnitt“ je Gruppe,
  // HE-Nummern (fortlaufend, nicht doppelt), Mindestniveau (1–3) und Sperr-Schalter (vorbereitet, noch ohne Wirkung). Ob Abschnitte und
  // Hefteinträge existieren, prüfen pruefen.py und der Admin – hier nur Form und Größe.
  // Klassenziel (Tempo Etappe 7): je Gruppe ein gemeinsames Ziel in fertigen Abschnitten – { 'g:<Gruppe>': { id, ziel, basis, text? } }
  if (cfg.klassenziel !== undefined) {
    const kz = cfg.klassenziel;
    const ok = kz && typeof kz === 'object' && !Array.isArray(kz) && Object.keys(kz).length <= 60 && Object.entries(kz).every(([k, v]) =>
      /^g:[0-9a-f]{32}$/.test(k) && v && typeof v === 'object' && !Array.isArray(v) && /^[a-z0-9-]{2,30}$/.test(String(v.id || ''))
      && Number.isInteger(v.ziel) && v.ziel >= 1 && v.ziel <= 5000 && Number.isInteger(v.basis) && v.basis >= 0 && v.basis <= 1e6
      && (v.text === undefined || isStr(v.text, 80)) && Object.keys(v).every(x => ['id', 'ziel', 'basis', 'text'].includes(x)));
    if (!ok) p.push('klassenziel ungültig');
  }
  // Geschenke der Lehrkraft (v148): [{ id, fuer, art: truhe|event|teil, anzahl?, teil?, text?, bis?, erstellt }] – fuer wie WER, auch eine Karte
  if (cfg.geschenke !== undefined) {
    const G = cfg.geschenke, FUER = /^(alle|k([1-9]|1[0-3])|g:[0-9a-f]{32}(:[1-9]\d{0,2})?)$/, TAG = /^\d{4}-\d{2}-\d{2}$/;
    const ok = Array.isArray(G) && G.length <= 40 && new Set(G.map(g => g && g.id)).size === G.length && G.every(g => g && typeof g === 'object' && !Array.isArray(g)
      && /^[a-z0-9-]{2,30}$/.test(String(g.id || '')) && typeof g.fuer === 'string' && FUER.test(g.fuer) && ['truhe', 'event', 'teil'].includes(g.art)
      && (g.anzahl === undefined || (Number.isInteger(g.anzahl) && g.anzahl >= 1 && g.anzahl <= 5))
      && (g.art === 'teil' ? /^[a-z0-9-]{2,40}$/.test(String(g.teil || '')) : g.teil === undefined)
      && (g.text === undefined || isStr(g.text, 200)) && (g.bis === undefined || (typeof g.bis === 'string' && TAG.test(g.bis)))
      && typeof g.erstellt === 'string' && TAG.test(g.erstellt)
      && Object.keys(g).every(x => ['id', 'fuer', 'art', 'anzahl', 'teil', 'text', 'bis', 'erstellt'].includes(x)));
    if (!ok) p.push('geschenke ungültig');
  }
  const jy = cfg.journey;
  if (jy !== undefined) {
    const JID = /^[a-z0-9]+(-[a-z0-9]+)*$/;
    const mapOk = (m, max, kOk, vOk) => m === undefined || (m && typeof m === 'object' && !Array.isArray(m)
      && Object.keys(m).length <= max && Object.entries(m).every(([k, v]) => kOk(k) && vOk(v)));
    const WER_KARTE = /^g:[0-9a-f]{32}:[1-9]\d{0,2}$/;            // eine einzelne Karte einer Gruppe (v143, Lernweg je Karte)
    const wegOk = w => w && typeof w === 'object' && !Array.isArray(w)
      && mapOk(w.bis, 60, k => WER.test(k) || WER_KARTE.test(k), v => isStr(v, 60) && JID.test(v))
      && mapOk(w.he, 300, k => k.length <= 60 && JID.test(k), v => Number.isInteger(v) && v >= 1 && v <= 999)
      && (w.he === undefined || new Set(Object.values(w.he)).size === Object.keys(w.he).length)
      && mapOk(w.niveau, 60, k => WER.test(k), v => [1, 2, 3].includes(v))
      && mapOk(w.reihenfolge, 60, k => WER.test(k), v => ['frei', 'schritt', 'streng'].includes(v))
      && mapOk(w.sperren, 60, k => WER.test(k), v => v === true)
      && Object.keys(w).every(k => ['bis', 'he', 'niveau', 'reihenfolge', 'sperren'].includes(k));
    if (!jy || typeof jy !== 'object' || Array.isArray(jy)
        || (jy.schuljahr !== undefined && !(typeof jy.schuljahr === 'string' && /^\d{4}\/\d{2}$/.test(jy.schuljahr)))
        || !mapOk(jy.wege, 10, k => /^[a-z][0-9a-z-]{1,29}$/.test(k), wegOk)   // journey6 und die 2D-Lernwege aus daten/wege/ (Tempo Etappe 2)
        || Object.keys(jy).some(k => !['schuljahr', 'wege'].includes(k))) p.push('journey ungültig');
  }
  // Nur bekannte Felder (neues Feld → hier und oben in der Kopfzeile eintragen)
  const FELDER = ['version', 'apps', 'customTags', 'hiddenCats', 'catOrder', 'announcement', 'pass', 'spiele', 'dorf',
    'gruppen', 'freigaben', 'fokus', 'spielsperre', 'heute', 'featureSchalter', 'appEinstellungen', 'journey', 'klassenziel', 'geschenke'];
  const fremd = Object.keys(cfg).filter(k => !FELDER.includes(k));
  if (fremd.length) p.push('unbekanntes Feld: ' + fremd.slice(0, 3).join(', '));
  return p;
}

// ── Anmelde-Schlüssel ──────────────────────────────────
//  Aufbau: v1.<Daten base64url>.<Signatur base64url>, Daten = { iat, exp }
function b64url(bytes) {
  let bin = ''; bytes.forEach(b => bin += String.fromCharCode(b));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function fromB64url(s) {
  s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '=';
  return Uint8Array.from(atob(s), c => c.charCodeAt(0));
}
async function sign(env, text) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode('lernwelt-session|' + env.ADMIN_PASSWORD),
    { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(text)));
}
async function makeToken(env, kollege) {
  const iat = Date.now();
  const exp = Math.min(iat + SESSION_DAYS * 86400 * 1000, kollege ? kollege.bis : Infinity);
  const daten = kollege ? { iat, exp, r: 'k', kid: kollege.id } : { iat, exp };   // r: 'k' = Kollegen-Schlüssel (Etappe 10)
  const data = 'v1.' + b64url(new TextEncoder().encode(JSON.stringify(daten)));
  return { token: data + '.' + b64url(await sign(env, data)), exp };
}
// Zeitkonstanter Vergleich zweier Byte-Folgen
function bytesEqual(x, y) {
  if (x.length !== y.length) return false;
  if (crypto.subtle.timingSafeEqual) return crypto.subtle.timingSafeEqual(x, y);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}
async function checkToken(request, env) {
  const bad = { ok: false, status: 401, error: 'Sitzung abgelaufen – bitte neu anmelden' };
  const header = request.headers.get('Authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  const parts = token.split('.');
  if (parts.length !== 3 || parts[0] !== 'v1' || token.length > 400) return bad;
  const data = parts[0] + '.' + parts[1];
  let payload;
  try {
    const want = await sign(env, data), got = fromB64url(parts[2]);
    if (!bytesEqual(want, got)) return bad;
    payload = JSON.parse(new TextDecoder().decode(fromB64url(parts[1])));
  } catch (e) { return bad; }
  if (!payload || !(payload.exp > Date.now())) return bad;
  if (env.LOGIN_KV) {
    const since = Number(await env.LOGIN_KV.get('sessions:since')) || 0;
    if (!(payload.iat > since)) return bad;
  }
  if (payload.r === 'k') {                                      // Kollegen-Schlüssel: gesperrt oder abgelaufen → ungültig
    const k = await kollegeHolen(env, payload.kid);
    if (!k) return bad;
    return { ok: true, exp: payload.exp, rolle: 'kollege', kid: k.id, kuerzel: k.kuerzel, gruppen: k.gruppen };
  }
  return { ok: true, exp: payload.exp, rolle: 'haupt' };
}
/** Wie checkToken, aber nur für den Hauptzugang (Kollegen-Schlüssel → 403) */
async function checkHaupt(request, env) {
  const a = await checkToken(request, env);
  if (a.ok && a.rolle !== 'haupt') return { ok: false, status: 403, error: 'Das geht nur mit dem Hauptzugang' };
  return a;
}

/** Kollegen-Speichern: aktueller Stand + fokus[] und spielsperre.ausnahmen[] aus dem Entwurf, wenn sich nur Einträge
 *  der eigenen Gruppen (g:<id>) geändert haben. Abgelaufene Einträge dürfen wegfallen. → { cfg } oder { fehler } */
function kollegeUebernehmen(akt, neu, gruppen) {
  const wer = new Set((gruppen || []).map(g => 'g:' + g)), heute = new Date().toISOString().slice(0, 10);
  const stabil = v => Array.isArray(v) ? '[' + v.map(stabil).join(',') + ']'
    : v && typeof v === 'object' ? '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + stabil(v[k])).join(',') + '}' : JSON.stringify(v);
  const cfg = JSON.parse(JSON.stringify(akt));
  const listen = [
    { alt: akt.fokus, neu: neu.fokus, feld: 'fuer', vorbei: x => !(Number(x.bis) > Date.now()) },
    { alt: akt.spielsperre && akt.spielsperre.ausnahmen, neu: neu.spielsperre && neu.spielsperre.ausnahmen, feld: 'wer', vorbei: x => !!x.bis && x.bis < heute },
  ];
  for (const l of listen) {
    const A = new Map((Array.isArray(l.alt) ? l.alt : []).map(x => [x && x.id, x])), B = new Map((Array.isArray(l.neu) ? l.neu : []).map(x => [x && x.id, x]));
    for (const id of new Set([...A.keys(), ...B.keys()])) {
      const x = A.get(id), y = B.get(id);
      if (x && y && stabil(x) === stabil(y)) continue;
      if (x && !y && l.vorbei(x)) continue;
      if ((x && !wer.has(x[l.feld])) || (y && !wer.has(y[l.feld]))) return { fehler: 'Mit dem Kollegen-Zugang nur für die eigenen Gruppen' };
    }
  }
  if (Array.isArray(neu.fokus) && neu.fokus.length) cfg.fokus = neu.fokus; else delete cfg.fokus;
  if (cfg.spielsperre) {
    const a = neu.spielsperre && neu.spielsperre.ausnahmen;
    if (Array.isArray(a) && a.length) cfg.spielsperre.ausnahmen = a; else delete cfg.spielsperre.ausnahmen;
  } else if (neu.spielsperre && Array.isArray(neu.spielsperre.ausnahmen) && neu.spielsperre.ausnahmen.length) {
    return { fehler: 'Ohne Spielsperre gibt es nichts freizugeben' };
  }
  return { cfg, gleich: stabil(cfg) === stabil(akt) };
}

// ── Passwortprüfung mit Sperre nach Fehlversuchen ──────
const memFails = new Map();   // Fallback ohne KV (gilt nur pro Worker-Instanz)

async function checkPassword(request, env) {
  const ip  = request.headers.get('CF-Connecting-IP') || 'unknown';
  const key = 'fails:' + ip;

  const state = await getFails(env, key);
  if (state.lockedUntil && state.lockedUntil > Date.now()) {
    const min = Math.ceil((state.lockedUntil - Date.now()) / 60000);
    return { ok: false, status: 429, error: `Zu viele Fehlversuche – bitte in ${min} Min. erneut versuchen` };
  }

  const header = request.headers.get('Authorization') || '';
  const given  = header.startsWith('Bearer ') ? header.slice(7) : '';

  if (given && await safeEqual(given, env.ADMIN_PASSWORD)) {
    if (state.count) await setFails(env, key, null);
    return { ok: true };
  }
  // Kollegen-Code (Etappe 10): eigener Zugang mit eingeschränkten Rechten
  const code = kollegeCodeNorm(given);
  const kollege = code ? await kollegeFuerCode(env, code) : null;
  if (kollege) {
    if (state.count) await setFails(env, key, null);
    return { ok: true, kollege };
  }

  const count = (state.count || 0) + 1;
  const next  = { count, lockedUntil: count >= MAX_FAILS ? Date.now() + LOCK_SECONDS * 1000 : 0 };
  await setFails(env, key, next);
  await new Promise(r => setTimeout(r, 800));   // bremst automatisches Durchprobieren
  return { ok: false, status: 401, error: 'Falsches Passwort' };
}

async function getFails(env, key) {
  if (env.LOGIN_KV) {
    const v = await env.LOGIN_KV.get(key, 'json');
    return v || {};
  }
  return memFails.get(key) || {};
}
async function setFails(env, key, value) {
  if (env.LOGIN_KV) {
    if (value) await env.LOGIN_KV.put(key, JSON.stringify(value), { expirationTtl: LOCK_SECONDS + 60 });
    else await env.LOGIN_KV.delete(key);
    return;
  }
  if (value) memFails.set(key, value); else memFails.delete(key);
}

// Zeitkonstanter Vergleich (verrät nicht, wie viele Zeichen stimmen)
async function safeEqual(a, b) {
  const enc = new TextEncoder();
  const [ha, hb] = await Promise.all([
    crypto.subtle.digest('SHA-256', enc.encode(String(a))),
    crypto.subtle.digest('SHA-256', enc.encode(String(b))),
  ]);
  const x = new Uint8Array(ha), y = new Uint8Array(hb);
  if (crypto.subtle.timingSafeEqual) return crypto.subtle.timingSafeEqual(x, y);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

// ── Hilfsfunktionen ────────────────────────────────────
function gh(env, path, init = {}) {
  return fetch(`https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/${path}`, {
    ...init,
    headers: {
      'Authorization':        'Bearer ' + env.GITHUB_TOKEN,
      'Accept':               'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent':           'lernwelt-config-worker',
      'Content-Type':         'application/json',
    },
  });
}

function corsHeaders(origin) {
  const h = {
    'Access-Control-Allow-Methods': 'GET, PUT, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age':       '86400',
    'Vary':                         'Origin',
  };
  if (ALLOWED_ORIGINS.includes(origin)) h['Access-Control-Allow-Origin'] = origin;
  return h;
}

function json(obj, status, headers) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { ...headers, 'Content-Type': 'application/json; charset=utf-8' },
  });
}

function b64ToUtf8(b64) {
  const bin = atob(String(b64).replace(/\s/g, ''));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}
function utf8ToB64(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}
