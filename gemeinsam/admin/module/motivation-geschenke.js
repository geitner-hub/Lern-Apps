// ═══════════════════════════════════════════════════════
//  Admin-Modul Motivation → Geschenke  (v148)
//  Ein Geschenk an alle, eine Klasse, eine Gruppe oder eine einzelne Karte schicken: Truhe(n), Event-Truhe(n) oder ein Teil,
//  mit Nachricht als Popup und optional „gültig bis“. Abgeholt wird auf der Startseite (gemeinsam/geschenke.js), je Pass einmal.
//  Stand: config.geschenke = [{ id, fuer, art: 'truhe'|'event'|'teil', anzahl?, teil?, text?, bis?, erstellt }]
//  Verschenkbar sind nur Truhen- und Event-Teile (Abzeichen-Belohnungen bleiben etwas Besonderes). Worker: validateConfig.
//  Zurückziehen nimmt nichts weg: Wer es schon abgeholt hat, behält es.
// ═══════════════════════════════════════════════════════
'use strict';

LWAdmin.modul({
  id: 'geschenke', bereich: 'motivation', titel: 'Geschenke', symbol: '💝', reihenfolge: 5,
  suchbegriffe: ['Geschenk', 'schenken', 'Truhe verschenken', 'Teil verschenken', 'Belohnung', 'Event-Truhe', 'Überraschung', 'Nachricht', 'Popup', 'Motivation'],
  zeigen(host, { store }) {
    const e = s => escHtml(String(s == null ? '' : s));
    const ROOT = new URL('./', location.href).href;
    const SLOTS = { 'kopf': '🧢 Kopf', 'gesicht': '🕶️ Gesicht', 'oberteil': '👕 Oberteil', 'hose': '👖 Hose', 'schuhe': '👟 Schuhe', 'ruecken': '🎒 Rücken',
      'hand': '🪄 In der Hand', 'begleiter': '🐾 Begleiter', 'hintergrund': '🖼 Hintergrund' };
    const SELTEN = { gewoehnlich: 'gewöhnlich', selten: 'selten', episch: 'episch', legendaer: 'legendär', event: 'Event' };
    let aktiv = true, gruppen = [], items = [], events = [], fehler = '';
    let neu = { fuer: 'alle', art: 'truhe', anzahl: 1, teil: '', text: '', bis: '' };
    const liste = () => { const g = (store.daten() || {}).geschenke; return Array.isArray(g) ? g : []; };
    const klassen = c => { const k = new Set(); (c.apps || []).forEach(a => (a.klassen || []).forEach(x => k.add(x))); return [...k].sort((a, b) => a - b); };
    const gName = id => (gruppen.find(g => g.id === id) || { name: 'Gruppe ' + id.slice(0, 6) + '…' }).name;
    const werName = w => w === 'alle' ? '👥 Alle' : /^k\d+$/.test(w) ? '🎒 Klasse ' + w.slice(1)
      : /^g:[0-9a-f]{32}:\d+$/.test(w) ? '🃏 ' + gName(w.slice(2, 34)) + ' · Karte ' + String(w.slice(35)).padStart(2, '0') : '🪪 ' + gName(w.slice(2));
    const teil = id => items.find(i => i.id === id);
    const wasText = g => g.art === 'teil' ? `🎽 ${(teil(g.teil) || { name: g.teil }).name}` : `${g.art === 'event' ? '🎉 Event-Truhe' : '🎁 Truhe'}${(g.anzahl || 1) > 1 ? ' ×' + g.anzahl : ''}`;
    const heute = () => new Date().toISOString().slice(0, 10);

    function zeichnen() {
      if (!aktiv) return;
      const c = store.daten() || {};
      const optionen = ['alle', ...klassen(c).map(k => 'k' + k), ...gruppen.map(g => 'g:' + g.id),
        ...gruppen.flatMap(g => (g.codes || []).filter(k => Number.isInteger(k.nr)).sort((a, b) => a.nr - b.nr).map(k => 'g:' + g.id + ':' + k.nr))];
      const teilOptionen = Object.keys(SLOTS).map(s => {
        const l = items.filter(i => i.slot === s);
        return l.length ? `<optgroup label="${e(SLOTS[s])}">${l.map(i => `<option value="${e(i.id)}"${i.id === neu.teil ? ' selected' : ''}>${e(i.name)} · ${e(SELTEN[i.selten] || i.selten)}${i.quelle === 'event' ? ' · ' + e((events.find(v => v.id === i.event) || { icon: '🎉' }).icon) : ''}</option>`).join('')}</optgroup>` : '';
      }).join('');
      const gewaehlt = teil(neu.teil);
      host.innerHTML = `<div class="lw-karte"><h2>💝 Geschenk schicken</h2>
        <p>Die Kinder bekommen das Geschenk beim nächsten Öffnen der Lernwelt – mit deiner Nachricht als Popup und Konfetti. Jedes Kind genau einmal,
        auch wer später dazukommt (bis zum „gültig bis“). Wirkt nach dem Veröffentlichen (oben).</p>
        ${fehler ? `<p style="color:#f87171;font-weight:800">⚠ ${e(fehler)}</p>` : ''}
        <div class="lw-knoepfe" style="align-items:end;margin-top:.6rem">
          <label class="lw-klein">Für wen?<br><select data-g="fuer">${optionen.map(w => `<option value="${e(w)}"${w === neu.fuer ? ' selected' : ''}>${e(werName(w))}</option>`).join('')}</select></label>
          <label class="lw-klein">Was?<br><select data-g="art">
            <option value="truhe"${neu.art === 'truhe' ? ' selected' : ''}>🎁 Truhe (Kind wählt Kleidung, Extras oder Überraschung)</option>
            <option value="event"${neu.art === 'event' ? ' selected' : ''}>🎉 Event-Truhe (nur Event-Teile)</option>
            <option value="teil"${neu.art === 'teil' ? ' selected' : ''}>🎽 Ein bestimmtes Teil</option></select></label>
          ${neu.art === 'teil'
            ? `<label class="lw-klein">Teil<br><select data-g="teil"><option value="">— bitte wählen —</option>${teilOptionen}</select></label>`
            : `<label class="lw-klein">Anzahl<br><input type="number" min="1" max="5" data-g="anzahl" value="${Number(neu.anzahl) || 1}" style="width:4.5rem"></label>`}
        </div>
        ${neu.art === 'event' ? '<p class="lw-klein">Läuft gerade kein Event (Motivation → 🧭 Pass), wird die Event-Truhe beim Öffnen zur Überraschungs-Truhe.</p>' : ''}
        ${neu.art === 'teil' ? `<p class="lw-klein">Nur Teile aus Truhen und Events – Belohnungen von Abzeichen bleiben etwas Besonderes. Hat ein Kind das Teil schon, bekommt es dafür eine Truhe.${gewaehlt && gewaehlt.quelle === 'event' ? ' Event-Teile gibt es so auch außerhalb des Events.' : ''}</p>` : ''}
        <div class="lw-knoepfe" style="align-items:end;margin-top:.5rem">
          <label class="lw-klein" style="flex:1;min-width:16rem">Nachricht im Popup (optional)<br><textarea data-g="text" maxlength="200" rows="2" style="width:100%" placeholder="z. B. Danke für eure tolle Mitarbeit diese Woche! 🎉">${e(neu.text)}</textarea></label>
          <label class="lw-klein">Gültig bis (optional)<br><input type="date" data-g="bis" value="${e(neu.bis)}" min="${heute()}"></label>
          <button type="button" class="lw-btn gold" data-g-los ${neu.art === 'teil' && !gewaehlt ? 'disabled' : ''}>💝 Geschenk anlegen</button>
        </div></div>
      <div class="lw-karte"><h2>Verschickte Geschenke</h2>
        ${liste().length ? liste().slice().reverse().map(g => `<div style="border-top:1px solid rgba(255,255,255,.1);padding:.6rem 0;display:flex;gap:.8rem;align-items:center;flex-wrap:wrap">
            <span style="flex:1;min-width:14rem"><b>${e(wasText(g))}</b> → ${e(werName(g.fuer))}<br>
              <span class="lw-klein">angelegt ${e(g.erstellt)}${g.bis ? ' · gültig bis ' + e(g.bis) + (g.bis < heute() ? ' (abgelaufen)' : '') : ' · ohne Ablauf'}${g.text ? ' · „' + e(g.text) + '“' : ''}</span></span>
            <button type="button" class="lw-btn klein" data-g-weg="${e(g.id)}">Zurückziehen</button></div>`).join('')
          : '<p class="lw-klein">Noch keine Geschenke.</p>'}
        <p class="lw-klein" style="margin-top:.6rem">Zurückziehen: Wer das Geschenk noch nicht abgeholt hat, bekommt es nicht mehr. Abgeholtes bleibt.</p></div>`;
    }
    const eingabe = ev => {
      const t = ev.target, k = t.dataset && t.dataset.g;
      if (!k) return;
      neu[k] = k === 'anzahl' ? Math.max(1, Math.min(5, parseInt(t.value, 10) || 1)) : t.value;
      if (k === 'art' || k === 'teil' || k === 'fuer') zeichnen();
    };
    const klick = ev => {
      const t = ev.target.closest('[data-g-los],[data-g-weg]');
      if (!t) return;
      if (t.dataset.gWeg) {
        const g = liste().find(x => x.id === t.dataset.gWeg);
        store.aendern(`💝 Geschenk zurückgezogen: ${g ? wasText(g) + ' → ' + werName(g.fuer) : t.dataset.gWeg}`, c => {
          c.geschenke = (Array.isArray(c.geschenke) ? c.geschenke : []).filter(x => x.id !== t.dataset.gWeg);
          if (!c.geschenke.length) delete c.geschenke;
        });
        return;
      }
      if (neu.art === 'teil' && !teil(neu.teil)) return;
      const g = { id: 'gs-' + Date.now().toString(36), fuer: neu.fuer, art: neu.art, erstellt: heute() };
      if (neu.art === 'teil') g.teil = neu.teil; else if (neu.anzahl > 1) g.anzahl = neu.anzahl;
      const text = String(neu.text || '').trim().slice(0, 200);
      if (text) g.text = text;
      if (/^\d{4}-\d{2}-\d{2}$/.test(neu.bis)) g.bis = neu.bis;
      neu = { fuer: neu.fuer, art: neu.art, anzahl: 1, teil: '', text: '', bis: '' };      // vor dem Speichern: das Formular zeichnet sich gleich neu
      store.aendern(`💝 Geschenk: ${wasText(g)} → ${werName(g.fuer)}`, c => {
        const l = Array.isArray(c.geschenke) ? c.geschenke : (c.geschenke = []);
        l.push(g);
        if (l.length > 40) l.splice(0, l.length - 40);             // die ältesten fallen weg (Worker erlaubt 40)
      });
    };
    host.addEventListener('change', eingabe);
    host.addEventListener('input', eingabe);
    host.addEventListener('click', klick);
    const ab = store.abonnieren(zeichnen);
    zeichnen();
    LWAdmin.quellen.gruppen().then(g => { gruppen = g; }).catch(() => {}).then(zeichnen);
    fetch(ROOT + 'daten/lernwelt-inhalte.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : Promise.reject(new Error('HTTP ' + r.status)))
      .then(d => { items = (d.ITEMS || []).filter(i => i.quelle === 'truhe' || i.quelle === 'event'); events = d.EVENTS || []; })
      .catch(x => { fehler = 'Teile nicht geladen: ' + (x.message || x); }).then(zeichnen);
    return () => { aktiv = false; ab(); host.removeEventListener('change', eingabe); host.removeEventListener('input', eingabe); host.removeEventListener('click', klick); };
  },
});
