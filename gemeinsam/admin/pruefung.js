// ═══════════════════════════════════════════════════════
//  Lernwelt-Admin – Prüfung vor dem Veröffentlichen  (Admin-Umbau Etappe 3)
//
//    const { fehler, warnungen } = await LWAdmin.pruefen(config);
//
//  Dieselben Regeln wie werkzeuge/pruefen.py für alles, was der Admin an config.json ändern kann.
//  Eine Veröffentlichung ist ein Commit an config.json – danach läuft pruefen.py in GitHub (CI).
//  Was dort rot würde, ist hier ein FEHLER und blockiert; was dort gelb wäre, eine WARNUNG zum Bestätigen.
//  Den Rest (Format jedes Felds) prüft der Worker ohnehin (validateConfig).
// ═══════════════════════════════════════════════════════
'use strict';

window.LWAdmin = window.LWAdmin || {};

(() => {
  const ROOT = new URL('../../', document.currentScript.src).href;     // Hauptordner (Datei liegt in gemeinsam/admin/)
  let katalog = null;            // Promise: { ids:Set, appThemen:Set }
  const dateiDa = new Map();     // Pfad → Promise<boolean> (einmal je Sitzung nachsehen)

  const lokal = d => { const p = String(d || '').split('#')[0].split('?')[0].trim(); return !p || p.startsWith('http') ? '' : p; };

  function katalogLaden() {
    if (!katalog) katalog = fetch(ROOT + 'daten/katalog.json', { cache: 'no-store' }).then(r => {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(k => {
      const ids = new Set(), appThemen = new Set(), titel = new Map();
      (k.faecher || []).forEach(f => (f.bereiche || []).forEach(b => (b.themen || []).forEach(th => {
        ids.add(th.id); titel.set(th.id, th.titel || th.id);
        if (th.quelle && th.quelle.app) appThemen.add(th.quelle.app);
        (th.stufen || []).forEach(s => { ids.add(s.id); titel.set(s.id, (th.titel ? th.titel + ' – ' : '') + (s.titel || s.id)); if (s.quelle && s.quelle.app) appThemen.add(s.quelle.app); });
      })));
      return { ids, appThemen, titel };
    }).catch(e => { katalog = null; throw e; });
    return katalog;
  }

  function vorhanden(pfad) {
    if (!dateiDa.has(pfad)) dateiDa.set(pfad, fetch(ROOT + pfad, { method: 'HEAD', cache: 'no-store' })
      .then(r => r.ok).catch(() => null));                              // null = nicht prüfbar (offline)
    return dateiDa.get(pfad);
  }

  async function pruefen(cfg) {
    const fehler = [], warnungen = [];
    const apps = Array.isArray(cfg && cfg.apps) ? cfg.apps : [];

    // Apps: Name, Datei, Fach, App des Tages
    const namen = new Map();
    apps.forEach(a => {
      const n = String(a.name || '').trim();
      if (!n) fehler.push(`Eine App hat keinen Namen (${a.datei || 'ohne Datei'})`);
      else if (namen.has(n)) fehler.push(`App-Name doppelt: „${n}“ – Namen müssen eindeutig sein`);
      namen.set(n, a);
      if (!isSafeLink(a.datei)) fehler.push(`„${n || '?'}“: Datei/Link ungültig („${a.datei || ''}“)`);
      if (!FAECHER.includes(a.fach)) fehler.push(`„${n || '?'}“ hat kein gültiges Fach`);
    });
    const aod = apps.filter(a => a.aod);
    if (aod.length > 1) fehler.push(`Mehr als eine App des Tages: ${aod.map(a => '„' + a.name + '“').join(', ')}`);

    // Dateien vorhanden? (wie pruefen.py: „config.json: Datei fehlt“)
    const pfade = [...new Set(apps.map(a => lokal(a.datei)).filter(Boolean))];
    const da = await Promise.all(pfade.map(vorhanden));
    pfade.forEach((p, i) => {
      const wer = apps.filter(a => lokal(a.datei) === p).map(a => '„' + a.name + '“').join(', ');
      if (da[i] === false) fehler.push(`Datei fehlt: ${p} (${wer})`);
      else if (da[i] === null) warnungen.push(`Datei nicht prüfbar (offline?): ${p}`);
    });

    // Regale: unbekannt oder anderes Fach (pruefen.py: gelb)
    const regale = new Map((cfg.gruppen || []).map(g => [g.id, g]));
    apps.forEach(a => {
      if (a.gruppe === undefined) return;
      const g = regale.get(a.gruppe);
      if (!g) warnungen.push(`„${a.name}“ steht in einem unbekannten Regal (erscheint ohne Regal)`);
      else if (g.fach !== a.fach) warnungen.push(`„${a.name}“ steht im Regal „${g.name}“ eines anderen Fachs`);
    });

    // Katalog: jede Lern-App braucht ein Thema (pruefen.py: rot), Freigaben nennen Katalog-IDs (gelb)
    try {
      const k = await katalogLaden();
      // Ausnahmen ohne Katalog-Thema (gleiche Liste wie OHNE_THEMA in werkzeuge/pruefen.py)
      const OHNE_THEMA = [];
      pfade.filter(p => p.startsWith('apps/') && !k.appThemen.has(p) && !OHNE_THEMA.includes(p)).forEach(p =>
        fehler.push(`${p} hat kein Thema in daten/katalog.json – erst dort eintragen (sonst wird die Prüfung in GitHub rot)`));
      Object.keys(cfg.freigaben || {}).filter(id => !k.ids.has(id)).forEach(id =>
        warnungen.push(`Freigabe für unbekannte Themen-ID ${id} (wirkt nicht)`));
    } catch (e) {
      warnungen.push('Katalog nicht geladen (' + (e.message || e) + ') – Themen wurden nicht geprüft');
    }

    // Verweise auf Apps (laufender Fokus, aktueller Lehrer-Zettel) – gelb: wirken dann einfach nicht
    const dateien = new Set(apps.map(a => a.datei));
    const d = new Date(), heute = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    (cfg.fokus || []).filter(f => Number(f.bis) > Date.now()).forEach(f => (f.apps || []).filter(d => !dateien.has(d)).forEach(d =>
      warnungen.push(`Fokus „${f.id}“ nennt eine App, die es nicht mehr gibt: ${d}`)));
    ((cfg.dorf || {}).lehrerZettel || []).filter(z => z.app && !(z.bis < heute) && !dateien.has(z.app) && ![...dateien].some(d => String(d).split('/').pop() === z.app))
      .forEach(z => warnungen.push(`Lehrer-Zettel „${z.id}“ nennt eine unbekannte App: ${z.app}`));

    // Feature-Schalter (Etappe 10): jeder Schalter steht in daten/features.json (pruefen.py: gelb)
    const fs = Object.keys(cfg.featureSchalter || {});
    if (fs.length) {
      try {
        const ft = await fetch(ROOT + 'daten/features.json', { cache: 'no-store' }).then(r => r.json());
        const ids = new Set((ft.features || []).map(f => f.id));
        fs.filter(k => !ids.has(k)).forEach(k => warnungen.push(`Feature-Schalter „${k}“ steht nicht in daten/features.json`));
      } catch (e) { /* offline: nicht prüfbar */ }
    }

    // English Journey: HE-Nummern je Weg nicht doppelt (pruefen.py: rot), Freigabe „bis“ nennt Abschnitte des Wegs (gelb)
    const wege = ((cfg.journey || {}).wege) || {};
    for (const [name, w] of Object.entries(wege)) {
      const nr = Object.values((w && w.he) || {});
      const doppelt = [...new Set(nr.filter((n, i) => nr.indexOf(n) !== i))];
      if (doppelt.length) fehler.push(`English Journey (${name}): HE-Nummer doppelt vergeben: ${doppelt.join(', ')}`);
      try {
        // English Journey: daten/<name>.json mit Units · 2D-Lernwege: daten/wege/<name>.json mit Abschnitten
        const jd = await fetch(ROOT + 'daten/' + (/^journey/.test(name) ? '' : 'wege/') + name + '.json', { cache: 'no-store' }).then(r => r.json());
        const ab = new Set((jd.units || [{ abschnitte: jd.abschnitte }]).flatMap(u => (u.abschnitte || []).map(a => a.id)));
        [...new Set(Object.values((w && w.bis) || {}))].filter(a => !ab.has(a)).forEach(a =>
          warnungen.push(`Lernweg (${name}): Freigabe bis zum unbekannten Abschnitt ${a} (wirkt nicht)`));
      } catch (e) { /* offline: nicht prüfbar */ }
    }

    // Geschenke (v148): IDs eindeutig (rot), verschenktes Teil gibt es als Truhen- oder Event-Teil (gelb) – wie pruefen.py
    const gs = Array.isArray(cfg.geschenke) ? cfg.geschenke : [];
    if (new Set(gs.map(g => g && g.id)).size !== gs.length) fehler.push('Geschenke: eine ID kommt doppelt vor');
    if (gs.some(g => g && g.art === 'teil')) {
      try {
        const it = ((await fetch(ROOT + 'daten/lernwelt-inhalte.json', { cache: 'no-store' }).then(r => r.json())).ITEMS) || [];
        gs.filter(g => g && g.art === 'teil').forEach(g => { const i = it.find(x => x.id === g.teil);
          if (!i || !['truhe', 'event'].includes(i.quelle)) warnungen.push(`Geschenk ${g.id}: ${g.teil} ist kein Truhen- oder Event-Teil – die Kinder bekommen dafür eine Truhe`); });
      } catch (e) { /* offline: nicht prüfbar */ }
    }

    return { fehler, warnungen };
  }

  LWAdmin.pruefen = pruefen;
  LWAdmin.katalog = katalogLaden;     // → Promise<{ ids, appThemen, titel: Map(id → Titel) }> (auch für den Kalender)
})();
