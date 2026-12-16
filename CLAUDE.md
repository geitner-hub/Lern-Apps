# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Überblick

„Lernwelt“: statische Lern-Apps und Spiele (Mittelschule Bayern, v. a. Klasse 5/6) für iPads, gehostet über
GitHub Pages (`geitner-hub.github.io/Lern-Apps`). Reines HTML/CSS/Vanilla-JS ohne Build-Schritt, ohne npm,
ohne Frameworks. Code, Kommentare, Bezeichner und Doku sind auf **Deutsch** – so weiterschreiben.
`README.md` ist die ausführliche Referenz (Pass-Regeln, Dorf, Avatar-Teile, Katalog); vor größeren Änderungen
den passenden Abschnitt dort lesen.

## Lernwelt – feste Regeln

- **Bestehende Apps müssen jederzeit funktionsfähig bleiben.**
- **„Mein Dorf“ und Pass:** Änderungen nur aufbauend, niemals Fortschritt zurücksetzen (siehe IDs unter Architektur).
- **Ordnerstruktur:** `apps/<fach>/`, `spiele/`, `daten/`, `gemeinsam/`. `index.html`, `admin.html`, `config.json`
  und `sw.js` bleiben im Hauptordner. Neue Apps immer in diese Struktur: Datei aus der Vorlage anlegen, Thema in
  `daten/katalog.json` eintragen, mit `thema` melden; der Eintrag in `config.json` erfolgt über den Admin. Beim
  Verschieben einer App die Weiterleitungsliste in `404.html` anpassen. Hat die App Stellschrauben für die Lehrkraft,
  bringt sie ein Manifest mit (`daten/apps/<id>.json` + `daten/apps/liste.json`, Vorlage `apps/vorlage/manifest-beispiel.json`). Neues Fach: in `shared.js` (`CAT_STYLES`)
  **und** im Katalog unter `faecher` mit gleichem Namen.
- **Design:** dunkles Schema, Akzente Gold `#e6a817` und Indigo `#6366f1`/`#818cf8`, Schriftzug „Fredoka One“.
- **Zielgerät:** Schul-iPads (Safari, Touch, ältere Hardware). `prefers-reduced-motion` respektieren, ohne WebGL
  eine Ersatzanzeige bieten.
- **Kopfrechen-Aufgaben** müssen für Mittelschüler im Kopf lösbar sein.
- **Datenschutz (DSGVO):** keine personenbezogenen Daten speichern oder übertragen. Keine externen Dienste, CDNs
  oder Google Fonts: Schriften aus `fonts/` über `gemeinsam/fonts.css`, Bibliotheken in `vendor/`.
- **Bilder:** selbst gezeichnete SVG, Gemeinfreies, CC0 oder CC BY mit `nachweis` – immer lokal im Repo, nie Schulbuch-Abbildungen.
- **Sicherheit:** Texte aus der Config immer escapen (`escHtml`), Links über `isSafeLink` prüfen.
- **Version:** nach Änderungen an ausgelieferten Dateien `VERSION` in `sw.js` **und** in
  `gemeinsam/umgebung.js` gleich erhöhen (pruefen.py prüft das).

## Befehle

```bash
python3 werkzeuge/pruefen.py     # die einzige automatische Prüfung (läuft auch in CI: .github/workflows/pruefen.yml)
python3 werkzeuge/inventar.py    # erzeugt werkzeuge/INVENTAR.md neu (Handspalten bleiben erhalten)
python3 -m http.server 8000      # lokal ansehen; umgebung.js erkennt localhost als UMGEBUNG 'lokal'
node werkzeuge/klicktest.js      # Klicktest im Browser (vorher http.server auf 8123 starten; braucht npm-Paket playwright)
node werkzeuge/syntax-pruefung.js  # Syntax aller Skripte (.js und Inline-<script>), ohne npm; läuft in CI mit pruefen.yml
```

**Vor jedem Commit:** `pruefen.py` **und** `syntax-pruefung.js`; bei Änderungen an Seiten oder `gemeinsam/` auch den Klicktest
(er öffnet jede Seite einmal). **Vor jedem Merge:** die Checks am Pull Request abwarten („Lernwelt prüfen“ und „Klicktest“ grün) –
nie mergen, solange sie laufen oder rot sind. Anlass: v139 hat den English Journey drei Tage lang lahmgelegt (Syntaxfehler).

Es gibt keine Unit-Tests, keinen Linter und keinen Bundler. `pruefen.py` meldet rote Fehler (Exit-Code ≠ 0)
und gelbe Hinweise. Manuelle Checkliste nach Uploads: `werkzeuge/RAUCHTEST.md`.

## Regeln, die pruefen.py erzwingt (sonst CI rot)

- Jede Seite (außer `404.html`) bindet `gemeinsam/umgebung.js` als **erstes Skript** direkt nach `<meta charset>` ein;
  jede Lern-App und jedes Spiel bindet `gemeinsam/navbar.js` am Ende von `<body>` ein (Ausnahmen: `OHNE_NAVBAR`).
- `VERSION` in `sw.js` und `gemeinsam/umgebung.js` sind gleich.
- **Speicher-Register:** jeder `localStorage`-Schlüssel muss in `SPEICHER` in `gemeinsam/umgebung.js` stehen.
  Neue Schlüssel beginnen mit `lernwelt-`; bestehende Schlüssel nie umbenennen.
- **Größenbudgets** (`BUDGETS` in pruefen.py, gemessen **komprimiert**/gzip): Zusatz je Lern-App
  (umgebung.js + navbar.js + pass.js) < 35 KB – steht bei ~27 KB. Trotzdem: neue Funktionen nicht in
  `pass.js`/`navbar.js`, sondern in `pass-extras.js` oder ein eigenes Modul und per `LW.laden('gemeinsam/datei.js')`
  nachladen. Startseite < 65 KB, sw.js-`START` < 300 KB, Einzeldatei < 55 KB, Datendatei < 130 KB.
- Alle Dateien aus `config.json`, `sw.js` (`START`, `NACHLADEN`) und `LW.laden(…)` müssen existieren.
- **Inhalts-Katalog** (`daten/katalog.json`): jede Lern-App aus `config.json` braucht ein Thema; IDs eindeutig,
  Format `fach.klasse.thema[.stufe]` (klein, Ziffern, `-`). Stufen in `daten/kopfrechnen.json` und Units in
  `daten/vokabeln*.json` müssen auf Katalog-IDs bzw. existierende Generatoren verweisen.

## Architektur

- **Seiten:** `index.html` (Startseite, liest `config.json`), `admin.html` (Admin-Panel), `apps/<fach>/*.html`
  (Lern-Apps), `spiele/*.html` (Spiele), `archiv/` (abgelegt, nicht geprüft). Vorlage für neue Apps:
  `apps/vorlage/app-template.html`. Pfade relativ: Apps nutzen `../../gemeinsam/…`, Spiele `../gemeinsam/…`;
  die Skripte in `gemeinsam/` finden den Hauptordner selbst (`LW.ROOT`).
- **gemeinsam/** – geteilter Code, globale Objekte statt Module: `LW` (umgebung.js: Umgebung live/test/lokal,
  Version, Speicher-Register, `LW.laden`), `LernApps` (navbar.js: Home-Button, `saveResult`), `LernPass`
  (pass.js: XP/Level/Sterne, Regeln in `RULES`), `LernKatalog` (katalog.js), `LernUeben` (ueben.js: Übungsrahmen
  mit Stufen), `LernFreigabe` (freigabe.js: Freigaben je Themen-ID und Fokus-Modus aus config.json),
  `LernWiederholung` (wiederholung.js: fällige Wiederholungen aus dem Lernstand), `LernTypen` (typen.js:
  Aufgabentyp-Baukasten), `LernDorf` (dorf-kern.js). `shared.js` ist die einzige Quelle für Fächer/Farben/`escHtml`/`isSafeLink`.
- **Ergebnisfluss:** App → `LernApps.saveResult({ score, max, thema })` → `localStorage` (`lern-apps-results`,
  Schlüssel = **Dateiname** ohne Ordner + URL-Parameter) → Ereignis `lernapps:result` → pass.js wertet aus und
  feuert `lernpass:gewertet` → dorf-kern.js zählt Aufträge. Dateinamen müssen daher repo-weit eindeutig sein.
- **Ladekette:** „Kern sofort, Rest bei Bedarf“. `sw.js` (muss im Hauptordner liegen) cached `START` sofort und
  holt `NACHLADEN` gestaffelt im Hintergrund. Seit v121 „Speicher zuerst“: Dateien kommen ohne Nachfrage aus dem Speicher, nur
  `config.json` netz-zuerst und `daten/…json` mit Auffrischen im Hintergrund – **ohne neue VERSION kommt eine Änderung nicht an**.
  Neue Version → Seite lädt einmal neu (umgebung.js); Apps mit Runden melden `LW.beschaeftigt(true/false)`, damit das nie
  mitten in einer Runde passiert. README → Ladekette. Schweres (three.js, 3D-Avatar, Truhe, QR, Dorf-Szene) wird lazy geladen.
- **Daten:** reine JSON-Dateien in `daten/` (keine Kommentare). Katalog-IDs, Item-IDs, Gebäude-IDs usw. **nie
  umbenennen oder löschen** – sie stehen in Spielständen der Kinder. Alte IDs (z. B. `ma.5.kopf.…` im Trainer)
  bleiben aus historischen Gründen.
- **Engines statt Einzel-Apps:** `apps/mathe/kopfrechnen.html` und `mathe-trainer.html` laufen über `ueben.js`
  + `generatoren-mathe.js` (neuer Aufgabentyp = Funktion in `G`) + Stufen in `daten/kopfrechnen.json`;
  `apps/englisch/vokabeltrainer.html?klasse=5|6|liste=NAME` für alle Wortlisten. Alte Apps werden zu
  Weiterleitungen (Kennzeichen `LW-WEITERLEITUNG`, Übernahme per `LernUeben.uebernehme`).
- **Aufgabentyp-Baukasten (bevorzugt für neue Apps):** `apps/typen/uebung.html?inhalt=<Themen-ID>` zeigt
  `daten/inhalte/<fach>/<Themen-ID>.json` mit einem der Typen in `gemeinsam/typen/` (zuordnen, sortieren, lueckentext,
  eingabe, beschriften, bildwort). Neue App = Inhaltsdatei + Katalog-Thema (quelle uebung.html, parameter
  `inhalt=<ID>`) + Eintrag in `sw.js` NACHLADEN; Format: README → Aufgabentyp-Baukasten, Vorlage für Claude:
  `werkzeuge/INHALT-PROMPT.md`. Eine eigene App nur, wenn kein Typ passt (Spiele, besondere Mechaniken).
- **English Journey Year 6** (`daten/journey6.json`, pruefen.py Regel 22): Stationen durch Highlight 6 mit `thema`, `braucht`,
  optional `start` und `mit` (weitere Vokabel-Abschnitte). Kein eigener Spielstand – liest nur die Meisterschaft aus dem Pass; Lehrer-Freigabe zuerst, dann Vorgänger.
  Theme-Stufen `en.6.vok.uN.<abschnitt>` im Vokabeltrainer (`?stufe=`). 3D-Weg: `apps/englisch/english-journey.html` +
  `gemeinsam/journey-welt.js` (Orte in `SZENEN`, Plätze und Wahrzeichen je Stations-ID in `LAYOUT`); Rückweg über `lernwelt-lernweg-zurueck`. Zustände/Nebel/nächste Station: `gemeinsam/journey-kern.js` (`LernJourney`, auch für
  „Heute für dich“). README → English Journey Year 6. **Lernweg im Journey** (ab v101, löst `apps/typen/lernweg.html` ab): je Unit
  `abschnitte` → `schritte` (Hefteintrag, Übung, App …) in journey6.json, Inhalte in `daten/journey/bausteine-en6.json`, Schuljahr/Freigaben/
  HE-Nummern in `config.journey` (pruefen.py Regel 23). Abschnitt-, Schritt- und Baustein-IDs nie umbenennen (Lernstand `jw:<ID>`).
  Laufzettel: `gemeinsam/journey-lernweg.js` (`LernJourneyWeg`), Haken nur über `LernPass.wegMerken` (zählt für nichts, reist mit dem Sync);
  Freigabe „bis Abschnitt“, HE-Nummern und Mindestniveau im Admin unter Gruppen → 📒 Laufzettel. Verzahnung (HE-Kennung, Hilfe-Knopf und
  Rückverweis < 70 % in den Apps über `lernweg-zurueck.js`, Buchleiste, Kann-Brücken) über `LernJourneyWeg.bezug`. Etappe 5: Station antippen →
  Seitenleiste mit dem Abschnitt, „☰ Liste“ = Laufzettel, Tafel/Werkbank im 3D-Ort; das Finale öffnet sich erst, wenn alle freigegebenen
  Hefteinträge der Unit abgehakt sind (`LernJourney.heftFehlt`, grund `heft`). Etappe 6: Admin Inhalte → 🧭 English Journey
  (`module/inhalte-journey.js`: Übersicht, Editoren, Klassen-Übersicht über `jw:`-Meldungen, Schuljahr, Druck über `journey-druck.js`);
  Hefteinträge nur in Pflicht-Abschnitten (Finale wartet auf jeden). Abschnitt-Kette (v109): Pflicht-Abschnitte öffnen sich der Reihe nach (`config.journey…reihenfolge` je wer: frei/schritt/streng, Standard schritt; `LernJourneyWeg.sperre`). Schranke (v119): `config.journey…sperren[wer] = true` → Weg endet mit der Unit von `bis` (`LernJourney.schranke`, grund `schranke`, Brücke zu); Schalter im Laufzettel-Modul. Vorschau statt Schloss (v134): gesperrte Abschnitte zeigen alle Aufgaben, nur Haken warten; Stationen und `LAYOUT.reihe` folgen der Abschnitt-Reihenfolge, `braucht` = Stationen des vorigen Pflicht-Abschnitts. „🌉 Units bis hier offen“ (v120) schreibt `freigaben[Unit-Thema][wer] = 'offen'` → Unit ohne Finale davor (geoeffnet). Die alten Lernwege (`apps/typen/lernweg.html`) sind seit
  v103 entfernt; `lernwelt-lernweg` wird nur noch einmal übernommen.
- **Lernweg-Engine in 2D** (v122, Aktionsplan „Lernwelt – Tempo“ Etappe 2): neue Lernwege für jedes Fach nur als Daten –
  `daten/wege/liste.json`, `daten/wege/<Weg-ID>.json` (Abschnitte → Schritte: hefteintrag, uebung, app, medium, check; `stufe` pflicht/wahl/stern,
  `wahlMin`), Bausteine in `daten/wege/bausteine-<Weg-ID>.json`. Seite `apps/typen/weg.html?weg=<ID>`, Logik `gemeinsam/weg-kern.js` (`LernWeg`),
  Freigabe `config.journey.wege.<ID>.bis` (Admin: Gruppen → 📒 Laufzettel → Weitere Lernwege), pruefen.py Regel 24. Jede ID beginnt mit
  `<Weg-ID>-` und wird nie umbenannt (Lernstand `jw:<ID>`). Der English Journey bleibt eigenständig. README → Lernweg-Engine.
- **Hilfe-Stufen und Selbsteinschätzung** (v123, Tempo Etappe 4) im Übungsrahmen `ueben.js`: Aufgabe mit `tipp` → `tipp2` → `aufloesen`
  (Tipp = halbe XP für die Aufgabe, Lösung = zählt nicht, Runde nicht im Lernstand; Felder `tipps`/`loesung` in `saveResult`).
  Selbsteinschätzung `gemeinsam/einschaetzung.js` nur mit Feature-Schalter `einschaetzung`; Paare im Pass (`einschaetzungMerken`). README → Hilfe-Stufen.
- **Check vor der Probe und Kann-Liste** (v124, Tempo Etappe 5): Check-Stufe im Baukasten `{ check: true, mix: true, aus, themen: [{ titel, aus, ziel }], je }`
  (IDs mit `.probe-check.`, Inhalt `daten/inhalte/en/en.6.probe-check.json`), Auswertung je Thema in `gemeinsam/typen/check.js`, Versuche in
  `LernPass.checkMerken` – keine Note, kein Lernstand, XP einmalig. Kann-Liste `apps/typen/kann-liste.html` + `gemeinsam/kann-liste.js` liest nur
  (`kann` der Units/Wege + Lernstand). README → Check vor der Probe.
- **Klassenübersicht und Lernweg-Editor** (v125, Tempo Etappe 6): Karten in einer Gruppe melden je Lernweg lesbar ihre erledigten
  Schritt-/Abschnitt-IDs (`LernSync.wegMelden` → Worker `/sync/weg`, Tabelle `sync_weg`; ohne Namen/Punkte) – Raster im Admin unter
  Gruppen → 🚦 Klassenübersicht (`module/gruppen-wege.js`, `/sync/admin/weg`, nur Hauptzugang). Editor Inhalte → 🗺️ Lernwege
  (`module/inhalte-wege.js`) schreibt `daten/wege/*.json` über `cloudflare/dateien.js` (admin-gepflegt, Dateien neu anlegen erlaubt);
  nie löschen, nur `"aus": true`. README → Klassenübersicht und Lernweg-Editor.
- **Wochenziel, Stolpersteine, Klassenziel, Urkunde** (v129, Tempo Etappe 7): `gemeinsam/wochenziel.js` (nur Gerät, `lernwelt-wochenziel`),
  Stolpersteine = Fehlerheft-Karte mit `?fehler=1`, Klassenziel `config.klassenziel['g:…']` + Worker `/sync/klassenziel` (nur Summe der Gruppe),
  Urkunde `apps/typen/urkunde.html`. README → Wochenziel, Stolpersteine, Klassenziel, Urkunde.
- **Lesehilfe** (v130, Tempo Etappe 8): zwei Schalter im Pass → `LW.lesehilfe({ g, h })` setzt `html.lw-gross` / `html.lw-hell`, Stile zentral in
  `gemeinsam/lesehilfe.css` (nicht in den Seiten ergänzen). Vorlese-Knopf 🔊 an jeder Aufgabe in `ueben.js`. Klicktest: `werkzeuge/klicktest.js`
  (CI `klicktest.yml`). README → Lesehilfe, Vorlesen, Bilder, Klicktest.
- **Generalprobe und Belohnungen** (v132): `apps/englisch/generalprobe.html?stufe=en.6.generalprobe.uN` + `daten/proben/en.6.generalprobe.json`
  (je Unit Teile vokabeln/luecke/satz/lesen, 40 min, 50 Punkte, alles getippt, Rückmeldung erst am Ende; Texte selbst geschrieben). Versuche in
  `LernPass.checkMerken` (b = bester in %), Journey-Schritt `uN-a-finale-probe` erledigt erst ab `ziel.prozent` (IDs mit `.generalprobe.`).
  „Probe geschrieben“: Haken je Karte in der Klassenübersicht → Worker `/sync/admin/probe`, Tabelle `sync_probe`; iPad holt ihn mit `LernSync.probe()`
  → Abzeichen `probe-uN` mit Sammelstück (flag), Spiele frei bis zur nächsten Unit (`LernFreigabe.probeFrei`), Banner mit Rekord-Jagd (Speed-Rekord,
  `lernwelt-rekord`). Truhen im Weg: `LernJourney.truhen` (jede dritte Station, `geschenkTruhe('jt-<Station>')`). README → Generalprobe und Belohnungen.
- **Startseite schlank, Fehlerzähler** (v133): Pass-Fenster und QR-Scanner in `gemeinsam/pass-ansicht.js` (`LernPassAnsicht`, lädt beim ersten
  Antippen über `passAnsicht()` in index.html, nutzt die globalen Namen der Startseite – nur dort laden; in sw.js START). Fehlerzähler:
  umgebung.js meldet im Live-Betrieb je Fehler/Seite/Version einmal am Tag an Worker `/fehler` (`cloudflare/fehler.js`, Tabelle `fehler_zaehler`,
  nur Summen, 60 Tage); Admin System → 🐞 Fehlerzähler (`module/system-fehlerzaehler.js`).
- **Kein Zoomen** (v136): jede Seite (außer admin.html) mit viewport `maximum-scale=1, user-scalable=no`; umgebung.js setzt `touch-action: manipulation` und fängt `gesturestart` ab. pruefen.py weist auf Seiten ohne hin.
- **Reit-Begleiter** (v139): Begleiter mit `reiten: { sitz, beine }` → Ritt beim Jubeln auf der Bühne (`avatar3d.js` `ritt`); Farbvarianten erben `reiten`. Neue Abzeichen-Zähler über `flagSetzen`: `auftraege`, `stationen`, `truhen`, `generalprobe`. README → Avatar-Teile.
- **DaZ** (v142/v143): Lernweg `daten/wege/daz.json` (8 Kapitel, Deutsch aus dem Englischen, A0–A1, Truhe je Kapitel) + Story-App
  `apps/daz/daz-geschichten.html` (`daten/daz/geschichten.json`, Lesegeschichten ohne Sprachausgabe, Verstehen, Satzbau, Sticker-Album, Wort-Blitz;
  Stufen `daz.6.geschichten.gN`) + Baukasten `daz.6.grundlagen` (je Kapitel Level 1 woerter/saetze, Level 2 mittel, Level 3 schwer). README → DaZ.
  Alltags-Helfer (v144): `apps/daz/daz-helfer.html` + `daten/daz/helfer.json` (Sprachmittlung und Hören, Katalog `daz.6.alltag`, Stufen `mittler-N`/`hoeren-N`).
  Lernweg-Freigabe je Karte (v143): `config.journey.wege.<Weg>.bis['g:<Gruppe>:<Kartennr>']`, Kartennummer vom Worker (`/sync/holen` → `nr`).
- **Truhen-Sorten** (v146): Kleidungs-, Extras- und Überraschungs-Truhe zum Auswählen (`openChest(kind, sorte)`, `TRUHEN_SORTEN` in pass.js);
  während Events jede Woche eine Event-Truhe nur mit Event-Teilen (`eventChests`, `eventWoche`), Event-Teile auch in der passenden Truhe. README → Lernwelt-Pass.
- **Geschenke** (v148): Admin Motivation → 💝 Geschenke schreibt `config.geschenke` (Worker prüft); Startseite lädt `gemeinsam/geschenke.js`
  (`LernGeschenke`, Popup, je Pass einmal über `gs|<id>`). Pass-Änderungen aus Modulen über `LernPass.aendern(fn)`. README → Lernwelt-Pass.
- **Dorf-Aufträge und Apps** (v150): Runde ↔ App über `LernDorf.passtApp` (ohne `stufe`/`mit`/`fehler`/`vorschau`); Übersichtsseiten setzen
  `sessionStorage['lernwelt-dorf-ueber']` (Knowing English, English Journey). README → Mein Dorf.
- **Listenings** (v154): `apps/englisch/listening.html?stufe=en.6.listening.<ID>` + `daten/hoeren/en6.json` (Skript, Aufgaben rf/mc/luecke,
  `zeiten`), MP3s in `daten/hoeren/audio/`, vertont offline mit `werkzeuge/hoeren-vertonen.py` (Piper, Stimmen cori/vctk mit freier Lizenz).
  Beliebig oft hören, Tempo wählbar; im Journey als App-Schritt `uN-a-<Abschnitt>-hoeren`. README → Listenings.
- **Live-Abfrage** (Unterrichtsmodus → 📊, Kinder-Seite `apps/typen/live.html?raum=CODE`, keine App in config.json, ohne Navbar):
  Worker-Teil `cloudflare/live.js` (Räume, Antworten, Quizze, Rückblicke in `SYNC_DB`; Räume nach dem Beenden gelöscht),
  Fragetypen `gemeinsam/live-fragen.js` (`LernLive`), Beamer `gemeinsam/admin/live.js`, Quiz-Editor Inhalte → Live-Quizze.
  Speicher nur `lernwelt-live` (sessionStorage). README → Live-Abfrage.
- **Backend:** nur ein Cloudflare Worker (`cloudflare/worker.js`, wird von Hand bei Cloudflare eingefügt). Er
  prüft Admin-Login und schreibt ausschließlich `config.json` per GitHub-API; jedes Feld wird validiert. Neue
  Config-Felder müssen auch im Worker erlaubt/geprüft werden. Sicherungskarten-Sync: `cloudflare/sync.js`,
  `gemeinsam/sync.js`. Medienbereich (Dateien per QR-Code/Kurzlink `/m/<code>`, ohne Bezug zur Lernwelt):
  `cloudflare/medien.js` (R2-Binding `MEDIEN`, Tabelle `medien` in `SYNC_DB`) + Admin-Modul Medien → Dateien (`gemeinsam/admin/medien.js`);
  läuft nicht über config.json, Einrichtung: `cloudflare/ANLEITUNG-MEDIEN.md`.
- **Admin:** `admin.html` – sechs Bereiche (Start, Inhalte, Gruppen, Motivation, Medien, System), Adressen
  `#/bereich/modul`. Datenschicht `gemeinsam/admin/store.js` (`LWAdmin.store`): alle Änderungen landen als Entwurf
  (`lernwelt-admin-entwurf`) und werden gesammelt veröffentlicht. Modul-System `module.js`, Rahmen `rahmen.js`
  (zuletzt laden). Neues Modul = Datei unter `gemeinsam/admin/module/` mit `LWAdmin.modul({…})` + Zeile in
  `admin.html` (pruefen.py prüft das). Die Funktionsdateien `gemeinsam/admin/*.js` (apps, ordnen, tags, freigaben,
  dorf, medien …) laufen über `bruecke.js` (globale `CONFIG`, `saveConfig`, `buildAll` – schreibt über den Store);
  ihr HTML steht versteckt in `#lw-park` von `admin.html` (feste ids), `LWAdmin.altModul({ teil })` hängt es ein.
  Stile: `gemeinsam/admin/admin.css`. Bestandsaufnahme und Plan: `werkzeuge/admin-inventar.md`.
  Vor dem Veröffentlichen prüft `gemeinsam/admin/pruefung.js` (`LWAdmin.pruefen`) dieselben config-Regeln wie
  pruefen.py – neue Regel in pruefen.py zu config.json → auch dort ergänzen. Versionsverlauf: Worker `/verlauf`, `/fassung`.
  Dashboard-Kachel = Datei `module/kachel-<name>.js` mit `LWAdmin.kachel({…})`; Suche `suche.js` (Strg+K) findet Module
  über `suchbegriffe` – neue Module darum mit guten Suchbegriffen anmelden. Unterrichtsmodus `#/unterricht`
  (`module/unterricht-stunde.js`): sofort wirkende Änderungen über `store.sofort(text, fn)` – fn läuft auf Stand
  und Entwurf, darum IDs/Zeiten vor fn erzeugen. Zeitpläne (Etappe 6): `LW.zeitplanAktiv(v)` in umgebung.js –
  `true` oder `{ ab, bis }` (JJJJ-MM-TT einmalig, MM-TT jedes Jahr); Termine für Kalender/Dashboard: `termine.js`.
  App-Einstellungen (Etappe 7): Schema in `daten/apps/<id>.json`, Werte in `config.appEinstellungen`, in der App
  `await LernEinstellungen.anwenden('<id>', CFG)` (`gemeinsam/einstellungen.js`), Formular `admin/formular.js`.
  Editoren (Etappe 8): Katalog-Baum und Vokabel-Editor speichern **direkt ins Repo** über `admin/dateien.js`
  (`LWAdmin.dateien`) und den Worker-Teil `cloudflare/dateien.js` (feste Pfadliste + Formatprüfung je Datei, ein Commit).
  Etappe 9: Aufgaben-Pools der Spiele (`daten/aufgaben-pools.json`, geladen von `aufgaben.js`) und Loot-Pool/Titel
  (`daten/lernwelt-inhalte.json`, neue Teile nur als Farbvariante `basis` + `tausch`) ebenso.
  `daten/katalog.json`, `daten/vokabeln*.json`, `daten/aufgaben-pools.json`, `daten/lernwelt-inhalte.json`, `daten/journey6.json` und
  `daten/journey/bausteine-en6.json` (Journey-Editor, Lernweg Etappe 6) sind damit **admin-gepflegt**: vor Änderungen den Stand von main holen,
  nie mit altem Stand überschreiben (pruefen.py Regel 19 warnt). Neue beschreibbare Datei = Muster in `DATEIEN_ERLAUBT`
  + eigene Prüffunktion dort.
- **Rollen (Etappe 10):** Hauptzugang und Kollegen-Zugänge (`cloudflare/kollegen.js`, Admin System → Kollegen). Kollegen
  sehen nur Module mit `rechte: ['haupt', 'kollege']` (heute nur der Unterrichtsmodus); der Worker lässt sie nur Fokus und
  Spielsperre-Ausnahmen ihrer Gruppen schreiben. Neuer Worker-Endpunkt mit Schlüssel → `checkHaupt` (Kollegen gesperrt),
  außer er gehört ausdrücklich zum Unterrichtsmodus. Feature-Schalter: `LernFreigabe.feature('<id>')` + `daten/features.json`.
  Anleitung für die Lehrkraft: `werkzeuge/ADMIN-ANLEITUNG.md`.
- **Testumgebung:** Kopie im Repo `Lern-Apps-test`; umgebung.js erkennt das am Repo-Namen, setzt das
  Präfix `lwtest-` vor alle Speicherschlüssel und sperrt Schreibzugriffe auf den Worker.
