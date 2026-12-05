// ═══════════════════════════════════════════════════════
//  Lernwelt – geschenke.js  (v148: Geschenke der Lehrkraft)
//
//  Die Lehrkraft schickt im Admin (Motivation → 🎁 Geschenke, gemeinsam/admin/module/motivation-geschenke.js) ein Geschenk an
//  alle, eine Klasse, eine Gruppe oder eine einzelne Karte:
//    config.geschenke = [{ id, fuer, art: 'truhe'|'event'|'teil', anzahl?, teil?, text?, bis?, erstellt }]
//      fuer   'alle' | 'k6' | 'g:<Gruppe>' | 'g:<Gruppe>:<Kartennr>' (wie LernFreigabe.wer())
//      art    'truhe' = normale Truhe(n) (Kind wählt Kleidung/Extras/Überraschung), 'event' = Event-Truhe(n), 'teil' = ein Teil
//      bis    JJJJ-MM-TT: danach wird es nicht mehr abgeholt (optional)
//  Die Startseite lädt dieses Modul nur, wenn config.geschenke Einträge hat. Jedes Geschenk gibt es je Pass genau einmal
//  (Merker 'gs|<id>' in LernPass.state.eventGifts – reist mit der Sicherungskarte). Danach ein Popup mit der Nachricht.
//  Ein Teil, das das Kind schon hat (oder das es nicht gibt), wird zur normalen Truhe. Abzeichen-Belohnungen (quelle 'set')
//  verschickt der Admin nicht; hier werden nur Truhen- und Event-Teile angenommen.
//
//  LernGeschenke.pruefen(config) → Promise<Anzahl abgeholter Geschenke>
// ═══════════════════════════════════════════════════════
'use strict';

(function () {
  if (window.LernGeschenke) return;
  const P = () => window.LernPass, ID = /^[a-z0-9-]{2,30}$/;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const heute = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const SLOT_ICO = { kopf: '🧢', gesicht: '🕶️', oberteil: '👕', hose: '👖', schuhe: '👟', ruecken: '🎒', hand: '🪄', begleiter: '🐾', hintergrund: '🖼' };

  /** Offene Geschenke für dieses iPad */
  function offen(cfg) {
    const L = cfg && Array.isArray(cfg.geschenke) ? cfg.geschenke : [], G = (P() && P().state && P().state.eventGifts) || {};
    const wer = (window.LernFreigabe && LernFreigabe.wer && LernFreigabe.wer()) || ['alle'], h = heute();
    return L.filter(g => g && ID.test(String(g.id)) && wer.includes(g.fuer) && !G['gs|' + g.id] && !(g.bis && /^\d{4}-\d{2}-\d{2}$/.test(g.bis) && h > g.bis));
  }

  /** Ein Geschenk in den Pass legen (genau einmal) → { art, anzahl, item, statt } oder null */
  function nehmen(g) {
    const LP = P();
    if (!LP || !LP.aendern) return null;
    return LP.aendern(S => {
      const k = 'gs|' + g.id;
      S.eventGifts = S.eventGifts || {};
      if (S.eventGifts[k]) return null;
      S.eventGifts[k] = true;
      const n = Math.max(1, Math.min(5, Math.floor(Number(g.anzahl)) || 1)), it = LP.ITEM_BY_ID[g.teil];
      if (g.art === 'teil' && it && (it.quelle === 'truhe' || it.quelle === 'event') && !LP.owns(it.id)) { S.inventory.push(it.id); return { art: 'teil', item: it }; }
      if (g.art === 'event') { S.eventChests = (S.eventChests || 0) + n; return { art: 'event', anzahl: n }; }
      const m = g.art === 'teil' ? 1 : n;
      S.bonusChests = (S.bonusChests || 0) + m;
      return { art: 'truhe', anzahl: m, statt: g.art === 'teil' };
    });
  }

  // ── Popup ─────────────────────────────────────────────
  const CSS = `.lw-gs{position:fixed;inset:0;z-index:10050;background:rgba(8,7,16,.78);display:flex;align-items:center;justify-content:center;padding:1rem}
    .lw-gs-k{background:linear-gradient(160deg,#2a2148,#1b1929 60%);border:2px solid #e6a817;border-radius:24px;max-width:420px;width:100%;padding:1.4rem 1.2rem 1.2rem;text-align:center;color:#f1f0fb;font-family:'Nunito',system-ui,sans-serif;box-shadow:0 20px 50px rgba(0,0,0,.6)}
    .lw-gs-k h2{font:400 1.55rem 'Fredoka One','Nunito',sans-serif;color:#e6a817;margin:.2rem 0 .6rem}
    .lw-gs-gr{font-size:3.4rem;line-height:1}
    .lw-gs-txt{background:rgba(255,255,255,.07);border-radius:14px;padding:.7rem .9rem;font-weight:800;font-size:1.08rem;line-height:1.45;margin:.4rem 0 .9rem;white-space:pre-wrap}
    .lw-gs-was{display:flex;gap:.8rem;align-items:center;justify-content:center;font-weight:900;font-size:1.05rem;margin-bottom:1rem}
    .lw-gs-was .it-prev{width:84px;height:84px;display:inline-block;border-radius:16px;background:rgba(255,255,255,.08);font-size:2.6rem;line-height:84px}
    .lw-gs-was small{display:block;font-weight:800;opacity:.75;font-size:.82rem}
    .lw-gs-kn{display:flex;gap:.5rem;justify-content:center;flex-wrap:wrap}
    .lw-gs-kn button{border:0;border-radius:999px;padding:.65rem 1.2rem;font:900 1rem 'Nunito',sans-serif;min-height:48px;cursor:pointer;background:rgba(255,255,255,.1);color:#f1f0fb}
    .lw-gs-kn button.p{background:#e6a817;color:#1b1300}
    @media (prefers-reduced-motion:no-preference){.lw-gs-k{animation:lwgs .55s cubic-bezier(.2,1.5,.4,1)}@keyframes lwgs{from{transform:scale(.6);opacity:0}}}`;
  function stil() { if (document.getElementById('lw-gs-css')) return; const s = document.createElement('style'); s.id = 'lw-gs-css'; s.textContent = CSS; document.head.appendChild(s); }

  function wasHTML(r) {
    const LP = P();
    if (r.art === 'teil') {
      const it = r.item, rar = (LP.RARITY && LP.RARITY[it.selten]) || {};
      const vorschau = it.slot === 'hintergrund' && LP.itemPreviewHTML ? LP.itemPreviewHTML(it) : `<span class="it-prev" data-avatar-thumb="${esc(it.id)}">${SLOT_ICO[it.slot] || '🎁'}</span>`;
      return `${vorschau}<span>${esc(it.name)}<small style="color:${esc(rar.farbe || '#94a3b8')}">${esc(rar.name || '')} · ${esc(((LP.SLOTS || {})[it.slot] || {}).name || '')}</small></span>`;
    }
    const ev = r.art === 'event' && LP.activeEvents && LP.activeEvents()[0];
    const name = r.art === 'event' ? `${ev ? ev.icon + ' ' : '🎉 '}Event-${r.anzahl > 1 ? 'Truhen' : 'Truhe'}` : `🎁 ${r.anzahl > 1 ? r.anzahl + ' Truhen' : 'eine Truhe'}`;
    return `<span class="it-prev">${r.art === 'event' ? (ev ? ev.icon : '🎉') : '🎁'}</span><span>${r.art === 'event' && r.anzahl > 1 ? r.anzahl + ' ' : ''}${name}
      <small>${r.statt ? 'Das Teil hattest du schon – dafür eine Truhe!' : 'Öffne sie im Pass unter „Truhen“.'}</small></span>`;
  }
  function zeige(g, r) {
    return new Promise(fertig => {
      stil();
      const el = document.createElement('div');
      el.className = 'lw-gs'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Ein Geschenk für dich');
      el.innerHTML = `<div class="lw-gs-k"><div class="lw-gs-gr" aria-hidden="true">🎁</div><h2>Ein Geschenk für dich!</h2>
        ${g.text ? `<div class="lw-gs-txt">${esc(g.text)}</div>` : '<p style="font-weight:800;margin:.2rem 0 .9rem">Von deiner Lehrkraft – einfach so. 💛</p>'}
        <div class="lw-gs-was">${wasHTML(r)}</div>
        <div class="lw-gs-kn">${r.art === 'teil' ? '<button type="button" class="p" data-gs="an">👕 Gleich anziehen</button>' : '<button type="button" class="p" data-gs="pass">🎁 Zu meinen Truhen</button>'}
          <button type="button" data-gs="ok">Danke!</button></div></div>`;
      document.body.appendChild(el);
      try { P().celebrate('konfetti'); } catch (e) {}
      if (r.art === 'teil' && r.item.slot !== 'hintergrund') LW.laden('gemeinsam/avatar3d.js').catch(() => {});      // füllt die Vorschau selbst
      const zu = was => { el.remove(); fertig(was); };
      el.addEventListener('click', ev => {
        const b = ev.target.closest('[data-gs]');
        if (!b) return;
        if (b.dataset.gs === 'an') { try { P().equip(r.item.slot, r.item.id); } catch (e) {} }
        zu(b.dataset.gs);
      });
      const k = el.querySelector('button.p'); if (k) k.focus();
    });
  }

  async function pruefen(cfg) {
    const LP = P();
    if (!LP || !LP.hasProfile || !LP.hasProfile()) return 0;
    let n = 0, ziel = '';
    for (const g of offen(cfg)) {
      const r = nehmen(g);
      if (!r) continue;
      n++;
      ziel = (await zeige(g, r)) || ziel;
    }
    if (n) {
      try { if (typeof window.buildPassCard === 'function') window.buildPassCard(); } catch (e) {}
      if (ziel === 'pass' && typeof window.passAnsicht === 'function') window.passAnsicht().then(() => LernPassAnsicht.openPass('chests')).catch(() => {});
      else if (ziel === 'an' && typeof window.passAnsicht === 'function') window.passAnsicht().then(() => LernPassAnsicht.openPass('wardrobe')).catch(() => {});
    }
    return n;
  }

  window.LernGeschenke = { pruefen, offen };
})();
