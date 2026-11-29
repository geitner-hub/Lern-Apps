// ═══════════════════════════════════════════════════════
//  Lernwelt – Syntaxprüfung (v146)
//  Prüft jedes Skript der Lernwelt auf Syntaxfehler, ohne es auszuführen: alle .js-Dateien und alle Inline-<script> in
//  den .html-Seiten (ohne archiv/, vendor/, node_modules/). Module mit import/export (cloudflare/) prüft node --check.
//  Anlass: Ein verrutschter Kommentar hat in v139 eine Klammer im English Journey auskommentiert – die Seite lud nicht mehr,
//  pruefen.py (liest nur Text) hat es nicht gesehen.
//  Aufruf: node werkzeuge/syntax-pruefung.js   (keine npm-Pakete nötig; CI: .github/workflows/pruefen.yml)
// ═══════════════════════════════════════════════════════
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), { execFileSync } = require('child_process');
const R = path.resolve(__dirname, '..'), fehler = [];
let anzahl = 0;
function laufen(d) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (/[\\/](node_modules|archiv|vendor|\.git)([\\/]|$)/.test(p)) continue;
    if (fs.statSync(p).isDirectory()) laufen(p); else if (/\.(html|js)$/.test(f)) pruefe(p);
  }
}
function pruefe(p) {
  const t = fs.readFileSync(p, 'utf8'), rel = path.relative(R, p);
  if (p.endsWith('.js')) {
    anzahl++;
    if (/^\s*(import|export)\s/m.test(t)) {                    // ES-Modul (Cloudflare-Worker)
      try { execFileSync(process.execPath, ['--input-type=module', '--check'], { input: t, stdio: ['pipe', 'ignore', 'pipe'] }); }
      catch (e) { fehler.push(`${rel}: ${String(e.stderr || e.message).split('\n').find(z => /Error/.test(z)) || 'Syntaxfehler'}`); }
      return;
    }
    try { new vm.Script(t, { filename: rel }); } catch (e) { fehler.push(`${rel}: ${e.message}`); }
    return;
  }
  [...t.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g)].forEach((m, i) => {
    if (/type="(module|application\/(ld\+)?json|text\/(plain|template))"/.test(m[1])) return;
    anzahl++;
    const zeile = t.slice(0, m.index).split('\n').length;
    try { new vm.Script(m[2], { filename: rel }); } catch (e) { fehler.push(`${rel} (Skript ab Zeile ${zeile}): ${e.message}`); }
  });
}
laufen(R);
if (fehler.length) { console.log(`❌ Syntaxfehler in ${fehler.length} von ${anzahl} Skripten:\n- ` + fehler.join('\n- ')); process.exit(1); }
console.log(`✅ ${anzahl} Skripte ohne Syntaxfehler`);
