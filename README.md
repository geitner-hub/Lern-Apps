# Lern-Apps (Lernwelt)

Sammlung interaktiver Lern-Apps für den Unterricht (Mittelschule Bayern, v. a.
5. Klasse). Gehostet über GitHub Pages unter `geitner-hub.github.io/Lern-Apps`,
verwaltet über ein eigenes Admin-Panel.

## Struktur

```
index.html            Startseite (bleibt im Hauptordner – Home-Bildschirm-Symbol!)
admin.html            Verwaltung (Login wird im Cloudflare Worker geprüft)
aufgaben-check.html   Werkzeug: Beispielaufgaben aus aufgaben.js ansehen
404.html              Leitet alte Links (vor der Ordnerstruktur) automatisch um
config.json           Zentrale Konfiguration (nur diese Datei schreibt der Worker)
sw.js                 Offline-Speicher – muss im Hauptordner liegen
manifest.webmanifest  App-Symbol (Anleitung: APP-SYMBOL.md)

apps/mathe/  apps/englisch/  apps/gpg/   Lern-Apps nach Fach
apps/vorlage/app-template.html          Vorlage für eigene Apps (erst prüfen, ob ein Aufgabentyp reicht!)
apps/typen/uebung.html                  Aufgabentyp-Baukasten: eine Seite für alle Inhaltsdateien (Etappe 9)
spiele/               RUN!, Tower Defense, Mein Dorf (dorf.html), Tauziehen-Duell (tauziehen.html), Wort des Tages (wort-des-tages.html),
                      Zauberwort (zauberwort.html), Kitchen-Chaos (kitchen-chaos.html),
                      Entdecker-Expedition (expedition.html), Room Detective (room-detective.html),
                      Die Insel (insel.html: Hafendorf, Baumeister-Tal, Kartenleser-Hochland)
daten/                katalog.json (Inhalts-Katalog mit Themen-IDs), vokabeln5.json, vokabeln6.json, lernwelt-inhalte.json, dorf-inhalte.json,
                      woerter-en.json (Prüfliste fürs Wort des Tages, ENABLE-Wortliste, gemeinfrei)
                      kitchen-chaos.json (Schauplätze, Zutaten, Satzrahmen, Stufen)
                      room-detective.json (Gegenstände, Möbel, Präpositionen, Fälle, Merkmale der Verdächtigen, Stufen)
                      insel.json (Die Insel: Höhen- und Gebietskarte, Gebäude, Plätze, Wege, Bauplätze, Schilder)
                      insel-auftraege.json (Die Insel: Bewohner, Warenkisten, Paket-Orte, Satzrahmen je Stufe)
                      karten.json (Europa- und Deutschlandkarte, für Länder-Finder und Expedition)
                      welt.json (alle Länder in Längen-/Breitengraden, Kontinente, Länderlisten der Welt-Modi)
                      ozeane.json (die fünf Ozeane für den Globus, Natural Earth, gemeinfrei)
                      bayern.json (Bayernkarte: Bezirke © GeoBasis-DE / BKG, dl-de/by-2-0; Flüsse, Seen, Städte, Gebirge)
                      expedition.json (Hauptstädte, Nachbarn, Kartenmitten)
                      tower-defense.json (Tower Defense: Karten, Landschaften, Wellen, Türme, Gegner)
daten/inhalte/<fach>/ Inhaltsdateien des Baukastens (<Themen-ID>.json) und ihre Bilder (SVG)
gemeinsam/            Code, den alle Seiten nutzen (siehe unten)
gemeinsam/admin/      Admin: Datenschicht, Modul-System, Brücke, Funktionsdateien; module/ = je Modul eine Datei
gemeinsam/typen/      Die sieben Aufgabentypen (zuordnen, sortieren, lueckentext, eingabe, beschriften, bildwort, markieren)
fonts/ icons/ vendor/ Schriften, Symbole, fremde Bibliotheken
cloudflare/           Worker-Quelltext und Anleitung
werkzeuge/            Prüfskript (pruefen.py), Inventar (inventar.py → INVENTAR.md),
                      Rauchtest (RAUCHTEST.md), Testumgebung (TESTUMGEBUNG.md),
                      Vorlage für neue Inhalte (INHALT-PROMPT.md)
.github/workflows/    pruefen.yml – lässt pruefen.py bei jedem Upload laufen (grüner Haken / rotes Kreuz)
```

| Datei in `gemeinsam/` | Zweck |
|---|---|
| `umgebung.js` | **Erstes Skript jeder Seite.** Live/Test erkennen (`LW.UMGEBUNG`), Version (`LW.VERSION`), Speicher-Register aller Schlüssel, Trennung der Testumgebung |
| `shared.js` | Gemeinsame Konstanten & Helfer (Fächer, Farben, `escHtml`, `isSafeLink`, QR) – **einzige Quelle** |
| `config-api.js` | Laden (öffentlich/Admin) und Speichern über den Worker |
| `navbar.js` | Home-Button + Ergebnisspeicherung, in jeder App am Ende von `<body>`; lädt `pass.js` automatisch |
| `pass.js` | Lernwelt-Pass: XP, Level, Wochen-Serie, Meisterschafts-Sterne, Sicherungs-Code, Truhen-Zähler |
| `avatar3d.js` | 3D-Avatar aus Blöcken (lädt `vendor/three.min.js` erst bei Bedarf) |
| `chest3d.js` | 3D-Truhe zum Öffnen |
| `dorf-kern.js` | „Mein Dorf“: Spielstand, Aufträge, Bauen; von `navbar.js` in jeder App mitgeladen |
| `dorf-szene.js` | „Mein Dorf“: 3D-Dorf (Voxel-Gebäude als Code, feste Iso-Kamera), nur in `spiele/dorf.html` |
| `katalog.js` | Inhalts-Katalog laden und abfragen: Themen-IDs, Zuordnung alter Ergebnis- und Inhalt-Schlüssel (`LernKatalog`) |
| `aufgaben.js` | Aufgaben-Pools für die Spiele („Meine Themen“), Wortquelle `woerter()` für Wort-Spiele; Frage-Antwort-Pools aus `daten/aufgaben-pools.json` (Etappe 9) |
| `ziffernblock.js` | Großer Ziffernblock für Mathe-Apps (`LernZiffernblock`): Felder antippen, Ziffer springt weiter, iPad-Tastatur bleibt zu (Zahlenstrahl, Stellenwerttafel) |
| `karten-ansicht.js` | Karten laden, zoomen, verschieben, antippen (Länder-Finder, Expedition); `LernKarte.markup` zeichnet Flächen, Linien (Flüsse) und Punkte (Städte) mit Tippzonen |
| `globus.js` | Drehbarer Globus als SVG (orthografisch, kein WebGL) mit Gradnetz, Äquator und Nullmeridian (`LernGlobus`); Ozeane aus `daten/ozeane.json` |
| `welt-karte.js` | Weltkarte in **Equal Earth** (flächentreu) aus `daten/welt.json` über `vendor/d3-geo.min.js` (`LernWelt`) – Grundlage für alle Weltkarten und den Globus |
| `insel-welt.js` | „Die Insel“: Welt aus Blöcken nach `daten/insel.json` (Gebiete, Gebäude-Vorlagen, Wege, Absperrungen), Testinsel, Weltstücke (16 × 16 × 24) zu je einem Mesh gebacken (`LernInselWelt`), nur in `spiele/insel.html` |
| `insel-figuren.js` | „Die Insel“: Pass-Figur und Bewohner (Looks, gebacken), Warenkisten, Pakete, Vorlesen (`LernInselFiguren`) |
| `insel-auftraege.js` | „Die Insel“: Auftragsrahmen – Aufträge aus Bausteinen, Prüfung durch die Welt, erster Versuch (`LernInselAuftraege`) |
| `insel-bauen.js` | „Die Insel“: Bauen auf Bauplätzen – Raster, Antippen, Inventar, Bauplan prüfen, Spielstand (`LernInselBauen`) |
| `insel-karte.js` | „Die Insel“: Schatzkarte (aus den Weltdaten gezeichnet, Planquadrate, Maßstab) und Kompass (`LernInselKarte`) |
| `insel-steuerung.js` | „Die Insel“: Joystick, Kamera (dritte Person), Kollision mit dem Blockgitter, Hochsteigen, Sperre geschlossener Gebiete (`LernInselSteuerung`) |
| `journey-kern.js` | English Journey Year 6: Zustände der Stationen (Lehrer-Grenze, Vorgänger, gemeistert, Nebel) und „nächste Station“ (`LernJourney`) – für den Weg und „Heute für dich“ |
| `journey-welt.js` | English Journey Year 6: 3D-Ort im Klötzchen-Stil mit Weg und Stationen, Figur läuft zur Station (`LernJourneyWelt`), nur in `apps/englisch/english-journey.html` |
| `spiel-hilfen.js` | Kleine Bausteine für die neuen Spiele: Runde melden, Endlos-XP, robuste Zeiger (mehrere Finger), wiederholbarer Zufall |
| `qrcode.js` | QR-Code-Erzeugung im Browser (MIT-Lizenz, Kazuhiko Arase) |
| `fonts.css` | Lokal gehostete Schriften aus `fonts/` (kein Google Fonts → DSGVO) |

**Weltkarten:** Alle GPG-Apps, die eine Weltkarte brauchen, nutzen die Equal-Earth-Projektion über
`gemeinsam/welt-karte.js`. Quelle: Natural Earth 1:50 Mio. (gemeinfrei, naturalearthdata.com), mit mapshaper
vereinfacht (15 %, Grenzen bleiben deckungsgleich), Koordinaten in 1/100 Grad. Länderlisten, Ausschnitte und
Lupen (z. B. Mittelamerika) je Modus stehen in `daten/welt.json` unter `modi` und lassen sich dort ohne Code
ändern (IDs = ADM0_A3-Codes wie in `karten.json`). `vendor/d3-geo.min.js` enthält d3-array 3.2.4 und
d3-geo 3.1.1 (ISC-Lizenz).

**Bayernkarte** (`apps/gpg/bayern.html`, `daten/bayern.json`): schon projiziert (transversale Mercator, 11,4° O).
Regierungsbezirke aus VG250 des BKG (**© GeoBasis-DE / BKG**, Datenlizenz Deutschland – Namensnennung – 2.0;
Quellenvermerk steht in der App), Nachbarländer, Donau, Main, Inn, Isar und die drei Seen aus Natural Earth.
Lech, Altmühl, Naab und Regen sowie die Gebirge sind schematisch über Ortskoordinaten gezeichnet (kein freier
Datensatz in dieser Genauigkeit erreichbar). Listen je Modus und der Heimatbezirk (`heimat`, golden umrandet)
stehen in `bayern.json`.

Die Skripte in `gemeinsam/` finden den Hauptordner selbst (über ihren eigenen Ort).
Deshalb funktionieren sie aus jeder Ordnertiefe – nur der Pfad beim Einbinden ändert sich.

**Wichtig:** Ergebnisse und Pass-Fortschritt werden nach dem **Dateinamen** gespeichert
(ohne Ordner). Jeder Dateiname darf also nur einmal vorkommen – und eine App darf später
in einen anderen Ordner umziehen, ohne dass Fortschritt verloren geht (dann `config.json`
über den Admin und die Liste in `404.html` anpassen).

## Medienbereich (Admin → 📁 Medien → Dateien, v70)

Dateien (Bilder, Videos, Audio, PDF, Office, Pages/Keynote …) im Admin hochladen und per QR-Code oder Kurzlink
`…workers.dev/m/<code>` zeigen – **ohne Bezug zur Lernwelt** (keine Navbar, kein Pass, kein Lernwelt-Design).
Ohne Texte führt der Link direkt zur Datei, mit Untertitel/Infotext/Arbeitsauftrag zu einer schlichten Seite.
Ordner je Fach, Sammlungen (mehrere Dateien unter einem Code), Ein/Aus-Schalter, „⬇ Herunterladen erlauben“ je Datei (v152: Spalte `download`,
Knopf auf der Seite, Datei mit `?download=1` als Anhang – nur mit Erlaubnis), Aufrufzähler, Untertitel-Spur
(.vtt/.srt) für Videos, QR als PNG (mit/ohne Titel), Beamer-Großansicht, Speicheranzeige (Grenze 9,5 GB).
Läuft **nicht** über config.json und den Entwurf, sondern direkt über den Worker – jede Aktion wirkt sofort.
Technik: `cloudflare/medien.js` (Dateien in R2 `MEDIEN`, Daten in D1 `SYNC_DB`, Tabelle `medien`),
`gemeinsam/admin/medien.js`. Einrichtung und Fehlersuche: `cloudflare/ANLEITUNG-MEDIEN.md`.

## Neue App einpflegen

**Zuerst prüfen, ob ein Aufgabentyp reicht** (Abschnitt „Aufgabentyp-Baukasten“): Zuordnen, Sortieren, Lückentext,
Eingabe, Beschriften oder Bild-Wort. Dann ist eine neue App nur eine Inhaltsdatei. Eine eigene App lohnt sich nur
für Spiele und besondere Mechaniken (Karte antippen, Zeichnen, Bewegung …):

1. Vorlage `apps/vorlage/app-template.html` in den Fach-Ordner kopieren, z. B.
   `apps/mathe/meine-app.html`. Einbinden (für `apps/<fach>/`):
   im `<head>` als **erstes Skript** direkt nach `<meta charset>`
   `<script src="../../gemeinsam/umgebung.js"></script>`,
   dann `<link rel="stylesheet" href="../../gemeinsam/fonts.css">`,
   am Ende von `<body>` `<script src="../../gemeinsam/navbar.js"></script>`.
   Spiele liegen eine Ebene höher (`spiele/`) und nutzen `../gemeinsam/…`.
   Daten (JSON) aus `daten/` laden, z. B. `fetch('../../daten/vokabeln5.json')`.
   **Keine Google-Fonts-Links oder andere externe Dienste einbinden.**
2. In `admin.html` über „Neue App“ eintragen, mit Ordner: `apps/mathe/meine-app.html`
   (auch `…?parameter=wert` oder `https://…` möglich).
3. Klassenstufe(n) und Tags über 🏷 setzen – fertig.
4. Neues Fach mit eigenem Ordner? Einfach `apps/<fach>/` anlegen.

## Sicher hochladen (Infrastruktur)

- **Testumgebung:** Repo `Lern-Apps-test` (geitner-hub.github.io/Lern-Apps-test/). Neues zuerst dort
  hochladen und prüfen, dann live. Einrichten: `werkzeuge/TESTUMGEBUNG.md`. Dort bekommt jeder
  Speicherschlüssel automatisch das Präfix `lwtest-`; Admin-Speichern und Cloud-Sicherung sind gesperrt.
- **Version:** bei jeder Änderung an geladenen Dateien `VERSION` in `sw.js` **und** in
  `gemeinsam/umgebung.js` gleich erhöhen. Angezeigt im Admin (oben) und im Pass unter „Sicherung“.
- **Prüfung:** `werkzeuge/pruefen.py` läuft bei jedem Upload (GitHub → Actions). Rot = ansehen, bevor die Kinder üben.
- **Rauchtest:** nach jedem Upload die Checkliste `werkzeuge/RAUCHTEST.md` (ca. 5 Minuten).
- **Speicher-Register:** jeder Schlüssel im Gerätespeicher steht in `gemeinsam/umgebung.js` (`SPEICHER`).
  Neue Schlüssel beginnen mit `lernwelt-`; bestehende Namen nie ändern.
- **Sicherung:** jede Nacht automatisch als Release `sicherung-JJJJ-MM-TT` (nur bei Änderungen);
  Zurückholen: `werkzeuge/SICHERUNG.md`.
- **Inventar:** `python3 werkzeuge/inventar.py` erzeugt `werkzeuge/INVENTAR.md` neu (Handspalten bleiben).
- **App-Prüfung:** `werkzeuge/APP-PRUEFUNG.md` – Ergebnis der Prüfung aller Apps (Etappe 3), Anforderungen an
  die Engines und die Lücken im Lehrplan (Startliste für neue Apps).
- **Ein Commit pro Upload:** alle Dateien einer Etappe gemeinsam hochladen (github.dev), sonst wird jeder
  Zwischenstand einzeln geprüft und ist oft rot.
- Upload nachmittags oder abends, nie kurz vor dem Unterricht.

## Lernweg-Engine in 2D (Aktionsplan „Lernwelt – Tempo“, Etappe 2, v122)

Ein Lernweg für **jedes Fach** als reine Datendatei – ohne neuen Code, ohne three.js. **Der nächste neue Lernweg nutzt diese
Struktur**; der English Journey (3D) bleibt, wie er ist. Im Repo liegt bisher nur der Test-Weg (`daten/wege/test.json`, je ein
Schritt jeder Art) – er ist für keine Klasse freigegeben und mit Admin-Anmeldung sichtbar: `apps/typen/weg.html?weg=test`.

| Datei | Inhalt |
|---|---|
| `daten/wege/liste.json` | Verzeichnis: `{ id, titel, fach, klasse, ico }` je Weg (`test: true` = nur zum Testen) |
| `daten/wege/<Weg-ID>.json` | Kopf (`id`, `titel`, `fach`, `klasse`, `ico`, optional `buch`, `kann`) und `abschnitte` → `schritte` |
| `daten/wege/bausteine-<Weg-ID>.json` | Hefteinträge (`zeilen` wie im English Journey: Zeilen aus `[Text, Markierung]`, `g` = grün) und eigene Übungen (`items`, `loesung`) |
| `apps/typen/weg.html?weg=<Weg-ID>` | Seite: geschwungener Pfad, je Abschnitt ein Knoten mit Fortschrittsring; „☰ Liste“ = Druckansicht des Laufzettels |
| `gemeinsam/weg-kern.js` (`LernWeg`) | Zustände, nächster Schritt, Abschluss, Freigabe; auch für die Startseite |

**Schritt** `{ id, art, stufe?, … }`:

| art | Felder | Erledigt, wenn |
|---|---|---|
| `hefteintrag` | `baustein` | selbst abgehakt |
| `uebung` | `text` und/oder `baustein`, optional `buch: { seite, uebung }` | selbst abgehakt |
| `app` | `thema` (Katalog-ID – die ID, die die App meldet, z. B. eine Stufe), optional `text` | eine Runde mit ≥ 70 % im Lernstand des Themas |
| `medium` | `titel`, `link` (Datei im Repo, Pfad ab Hauptordner), optional `text` | geöffnet und abgehakt |
| `check` | `text`, optional `thema` | mit `thema`: einmal bearbeitet · sonst abgehakt (wird in Etappe 5 gefüllt) |

- **Pflicht, Wahl, Stern** (`stufe`): `pflicht` (Standard, auch ohne Angabe) zählt für den Abschluss; aus den `wahl`-Schritten
  eines Abschnitts müssen `wahlMin` erledigt sein (am Abschnitt, Standard 1); `stern` ist Zusatz für Schnelle und zählt nie.
- **IDs:** Weg-ID klein mit Ziffern und `-`; jede Abschnitt-, Schritt-, Baustein- und Kann-ID beginnt mit `<Weg-ID>-` und ist in
  allen Wegen eindeutig. **Nie umbenennen oder löschen** – Haken stehen als Lernstand `jw:<Schritt-ID>` im Pass
  (`LernPass.wegMerken`, zählt für nichts, reist mit der Sicherung). Der Weg hat keinen eigenen Punktestand.
- **Freigabe** wie im English Journey: `config.journey.wege.<Weg-ID>.bis = { wer: Abschnitt-ID }` (Gruppe vor Klasse vor „alle“),
  im Admin unter **Gruppen → 📒 Laufzettel → 🗺️ Weitere Lernwege**. Die Kinder sehen den ganzen Weg; offen sind die Abschnitte
  bis einschließlich dem gewählten, dahinter steht die 🚧 Schranke. Ohne Eintrag ist der Weg nicht freigegeben.
  Der Worker muss dafür Weg-IDs außer `journey…` erlauben (`cloudflare/worker.js`, v122 – **neu bei Cloudflare einfügen**).
- **Freigabe je Karte** (v143): `wer` darf auch `g:<Gruppe>:<Kartennummer>` sein – der Weg gilt dann nur für dieses eine Kind, es bleibt in
  seiner Gruppe (Reihenfolge: Karte vor Gruppe vor Klasse vor „alle“). Die Kartennummer schickt der Worker bei `/sync/holen` mit
  (`gemeinsam/sync.js` merkt sie als `nr`, `LernFreigabe.wer()` liefert `g:…:7` zuerst). Nur in `config.journey.wege.<Weg>.bis` erlaubt.
  Admin: in der Auswahl „+ Freigabe für …“ stehen die Karten als „🃏 Gruppe · Karte 07“. Braucht den neuen Worker (sync.js + worker.js).
- **Truhen** (v143): Abschnitt mit `"truhe": true` → 🎁 am Knoten; ist der Abschnitt geschafft, sammelt das Kind die Truhe in der Karte ein
  (`LernWeg.truhe/truheNehmen`, Geschenk-Truhe `wt-<Abschnitt-ID>` im Pass, einmal). Abschnitt-ID darf dafür höchstens 27 Zeichen haben.
- **Startseite:** Ein freigegebener Weg erscheint unter „Mein Laufzettel“ und speist „Weiter lernen“ (`weg-kern.js` lädt nur dann).
- **Rückweg:** Vor dem Start einer App merkt sich `weg.html` seine Adresse (`lernwelt-lernweg-zurueck`); in der App erscheint
  „🧭 Zurück zum Weg“ (`lernweg-zurueck.js`).
- **Neuer Weg:** Eintrag in `liste.json`, Weg-Datei (und Bausteine) anlegen, beide in `sw.js` `NACHLADEN` eintragen,
  `pruefen.py` (Regel 24) prüft Format, IDs, Katalog-Themen und Bausteine. Farbe des Wegs = Fach (`CAT_STYLES`).
- **Noch nicht enthalten:** Abschnitt-Kette, Niveaus und HE-Nummern gibt es nur im English Journey; der Lernweg-Editor im
  Admin kommt mit Etappe 6, der Check vor der Probe und die Kann-Liste mit Etappe 5.

## DaZ: Deutsch lernen aus dem Englischen (v142, überarbeitet v143)

Für Kinder mit sehr wenig Deutsch, die gut Englisch können (A0–A1, Ziel: im Alltag verständigen). Alles wird
aus dem Englischen erklärt; Grammatik (sein/haben, Artikel, Verb an Position 2, Fragen, Akkusativ/Dativ einfach) steht im Vordergrund.

- **Lernweg** `daten/wege/daz.json` (Engine in 2D, `apps/typen/weg.html?weg=daz`): 8 Kapitel `daz-a-k1` … `daz-a-k8`
  (Hallo, Familie, Schule, Mein Tag, Bäckerei, Freunde, In der Stadt, Beim Arzt). Je Kapitel (v143):
  Pflicht 📖 Lesegeschichte · ⭐ Level 1 Wörter · ⭐ Level 1 Sätze · ⭐⭐ Level 2 (tippen); Stern ⭐⭐⭐ Level 3 (Sätze schreiben) · Schreibaufgabe ins Heft;
  🎁 Truhe, wenn das Kapitel geschafft ist. Die Hefteinträge (`daz-kN-he`) und „vorlesen“ (`daz-kN-stern`) sind seit v143 `"aus": true`
  (Bausteine bleiben in `daten/wege/bausteine-daz.json`). Freigabe: Admin → Gruppen → 📒 Laufzettel → Weitere Lernwege – auch für eine einzelne Karte.
- **Story-Zeit** `apps/daz/daz-geschichten.html[?stufe=daz.6.geschichten.gN]`, Inhalte `daten/daz/geschichten.json` (eigene Texte):
  Lesegeschichten **ohne Sprachausgabe** (v143). ① Lesen: Buchseite mit Erzähltext (`vor`, `nach`) und Gespräch (`saetze`); Satz antippen =
  Englisch, markierte Wörter (aus `woerter`, Unterstrich in Artikel-Farbe der/die/das = blau/rot/grün) antippen = Bedeutung; Wortkarten zum Umdrehen.
  ② Verstehen (Frage Englisch, Antwort Deutsch; in `fragen[].o` ist die erste richtig). ③ Satz bauen (englischer Satz → deutsche Wortkarten,
  `extra` = Ablenker). Ergebnis mit `thema` = Stufen-ID → XP, Lernweg-Haken ab 70 %.
- **Motivation** (v143): 🔥 Serie in der Geschichte · 🃏 Neustadt-Album (je geschaffter Geschichte ein Sticker, `sticker`) · 📖 Wortschatz-Zähler ·
  ⚡ Wort-Blitz (60 s, Wörter aus geschafften Geschichten, Combo ×2/×3, Rekord `lernwelt-daz-blitz`, XP ohne Thema) · Abzeichen über
  `flagSetzen('dazstories')` (Leseratte 1, Bücherwurm 4 → Goldenes Geschichtenbuch, Zuhause in Neustadt 8 → Begleiter „Biscuit“) und
  `flagSetzen('wortblitz')` (Blitzschnell: 20 Wörter in einer Runde). Album, Sterne und Wortschatz kommen aus dem Lernstand.
- **Alltags-Helfer** (v144) `apps/daz/daz-helfer.html[?stufe=…]`, Inhalte `daten/daz/helfer.json` (eigene Texte), Katalog `daz.6.alltag`:
  🤝 16 Mittler-Missionen `daz.6.alltag.mittler-N` (je Kapitel zwei): Das Kind hilft Oma Rose, Opa Bill (England), Sam (Irland) oder dem Touristen
  Mr Brown. Ein deutsches Dokument (`dok.art`: gespraech, zettel, brief, schild, sms, fahrplan, preise, plakat, anzeige) bleibt sichtbar; Aufgaben
  `wahl` (englische Frage → englische Antwort, `o[0]` richtig), `notiz` (Wichtiges notieren, `a` = erlaubte Antworten; Groß/klein, Satzzeichen,
  Umlaute, „Uhr/Euro/pm“ egal), `sagen` (Englisch → deutscher Satz aus Wortkarten, oft 3. Person „Er heißt …“), `frei` (eigene Worte auf Englisch,
  Muster + Checkliste, zählt nicht). 🎧 8 Hör-Missionen `daz.6.alltag.hoeren-N` (je Kapitel eine): deutscher Hörtext über die iPad-Stimme
  (beste deutsche Stimme, „Erweitert/Premium“ bevorzugt, Sprecher mit eigener Stimme, 🐢 langsam), Fragen auf Englisch, danach Text zum Mitlesen;
  ohne deutsche Stimme Text zum Lesen. Jede Mission hat mindestens 5 gewertete Aufgaben. Motivation: Helfer-Pass (Stempel aus dem Lernstand),
  Danke der Person, Abzeichen `flagSetzen('dazhelfer')` (Hilfsbereit 1, Brückenbauer 16) und `flagSetzen('dazhoeren')` (Hör-Profi 8 → Goldene Kopfhörer).
  Im Weg je Kapitel: `daz-kN-mittler-a` (Pflicht), `daz-kN-mittler-b` oder `daz-kN-hoeren` (Wahl, eins davon).
  **Bessere Stimme:** Auf dem iPad Einstellungen → Bedienungshilfen → Gesprochene Inhalte → Stimmen → Deutsch → eine Stimme „(Erweitert)“ laden.
- **Übungen** im Baukasten `daten/inhalte/daz/daz.6.grundlagen.json`, je Kapitel 4 Stufen: `kN-woerter` und `kN-saetze` (⭐ Level 1: zuordnen,
  antippen, ordnen), `kN-mittel` (⭐⭐ Level 2: Formen und Nomen mit Artikel tippen), `kN-schwer` (⭐⭐⭐ Level 3: ganze Sätze aus dem Englischen
  schreiben, längere Sätze ordnen; Antworten mit Varianten ohne Komma, ss für ß, ae/oe/ue). Grammatik aller Kapitel unter „So geht's“ (`hilfe`).
- Katalog: Fach DaZ, Themen `daz.6.geschichten` und `daz.6.grundlagen`. Erzeugt wurden die Dateien aus einer Kapitel-Liste; Änderungen
  jetzt direkt in den JSON-Dateien (IDs nie umbenennen).

## Hilfe-Stufen und Selbsteinschätzung (Aktionsplan „Lernwelt – Tempo“, Etappe 4, v123)

Gilt im Übungsrahmen `gemeinsam/ueben.js` – also in Kopfrechnen, Mathe-Trainer und allen Baukasten-Übungen (`apps/typen/uebung.html`).

**Hilfe-Stufen.** Jede Aufgabe kann bis zu drei Hilfen tragen; der Hilfe-Knopf zeigt immer die nächste:

| Stufe | Feld | Wirkung |
|---|---|---|
| 1 „💡 Tipp“ | `tipp` | Denkanstoß. Richtig gelöst zählt als richtig, bringt aber **halbe XP** für diese Aufgabe. |
| 2 „💡 Noch ein Tipp“ | `tipp2` | Teilschritt oder Beispiel, verrät die Lösung nicht. Wertung wie Stufe 1. |
| 3 „🔎 Lösung zeigen“ | `aufloesen` (`true` oder Erklärtext) | Lösung mit Erklärung. Die Aufgabe zählt **nicht** (kommt ins Fehlerheft). |

- Aufgaben ohne diese Felder verhalten sich wie bisher. **Neu für bestehende Inhalte:** der schon vorhandene `tipp` kostet jetzt
  die halben XP der Aufgabe.
- **Meisterschaft:** Eine Runde, in der die Lösung gezeigt wurde, wird nicht in den Lernstand eingetragen – ein Thema ist erst
  gemeistert (⭐, Station geschafft), wenn eine Runde ohne Lösungs-Hilfe gelingt. XP für die Runde gibt es trotzdem.
- **Durchklicken lohnt nicht:** Holt das Kind bei mindestens der Hälfte der Aufgaben die Lösung, wird die Runde gar nicht gewertet.
- **Mathe:** `generatoren-mathe.js` erzeugt die Hilfen mit – `tipp` wie bisher, `tipp2` als Zwischenschritt bei „a + b“, „a − b“,
  „a × b“, „a ÷ b“ (`schrittFuer`), `aufloesen` immer. In Inhaltsdateien schreibt man sie an die Aufgabe (`werkzeuge/INHALT-PROMPT.md`);
  `pruefen.py` prüft das Format.
- Technik: `ueben.js` meldet `tipps` (mit Tipp gelöste Aufgaben) und `loesung` mit `saveResult`; `navbar.js` reicht beides weiter,
  `pass.js` rechnet die Leistungs-XP mit halben Tipp-Aufgaben und lässt den Lernstand bei `loesung` aus.
- Das Feld heißt `aufloesen`, weil `loesung` in Inhaltsdateien schon den Lösungssatz beim Sortieren meint.

**Selbsteinschätzung** (`gemeinsam/einschaetzung.js`, `LernEinschaetzung`). Vor einer Runde fragt die Lernwelt: „Kann ich sicher“,
„Geht so“ oder „Brauche ich noch Übung“. Nach der Runde steht der Abgleich im Ergebnis, zum Beispiel: „Du hast ‚Geht so‘ gewählt
und 9 von 10 geschafft. Du kannst mehr, als du denkst.“

- Passend ist: sicher ↔ ab 80 %, geht so ↔ 50–79 %, noch Übung ↔ unter 50 %. Eine passende Einschätzung zählt für die Abzeichen
  „Selbstkenner“ (5) und „Kennt sich aus“ (20) – **keine XP**, damit niemand taktisch tippt.
- Höchstens einmal je Thema und Tag; nicht im Fehler-Training und nicht bei ganzen Fällen (Selbstkontrolle).
- Gespeichert nur im Pass (`LernPass.einschaetzungMerken`: je Themen-ID die letzten fünf Paare; reist mit der Sicherung).
- **Einschalten:** Admin → System → Feature-Schalter → „Selbsteinschätzung vor dem Üben“ – für alle oder nur für einzelne
  Gruppen/Klassen. Ohne Schalter ist sie aus und `einschaetzung.js` wird gar nicht geladen.

## Check vor der Probe und Kann-Liste (Aktionsplan „Lernwelt – Tempo“, Etappe 5, v124)

**Check vor der Probe.** Ein kurzer Selbsttest über alle Grammatik-Themen einer Unit – ohne Note. Technisch eine Check-Stufe
im Baukasten (`apps/typen/uebung.html?inhalt=en.6.probe-check`, Inhaltsdatei `daten/inhalte/en/en.6.probe-check.json`):

```json
{ "id": "en.6.probe-check.u1", "titel": "Check Unit 1: Together again", "check": true, "mix": true, "je": 2,
  "aus": ["<alle Quell-Stufen>"],
  "themen": [ { "titel": "Was / were + Kurzantworten", "aus": ["en.6.was-were.formen", "…"], "ziel": "en.6.was-were.mix" } ] }
```

- Die Runde hat je Thema `je` zufällige Aufgaben aus dessen Quellen (nur freigegebene Stufen) – `typen.js` `rundeFuer`.
- **Keine Note:** keine Hilfen, kein Lernstand, keine Sterne. XP gibt es nur beim ersten Versuch und nur fürs Bearbeiten.
- **Auswertung** (`gemeinsam/typen/check.js`, `LernCheck`): je Thema eine Zeile – „Das kannst du“ (mindestens zwei Drittel
  richtig) oder „Hier nochmal üben“ mit einem Knopf zur Übung (`ziel`). Beim Wiederholen steht der erste Versuch daneben
  (`LernPass.checkMerken`: erster und letzter Versuch je Check im Pass, reist mit der Sicherung).
- **English Journey:** jede Unit hat im Finale-Abschnitt den Schritt `uN-a-finale-check` (art `app`, thema `en.6.probe-check.uN`).
  Er hakt sich ab, sobald der Check einmal bearbeitet ist. Themen-IDs von Checks enthalten immer `.probe-check.` – daran
  erkennen `journey-lernweg.js` und `weg-kern.js` sie. In den 2D-Lernwegen: Schritt `art: "check"` mit `thema`.
- Neuer Check: Stufe in einer Inhaltsdatei wie oben (ID mit `.probe-check.`), Stufe im Katalog eintragen; `pruefen.py` prüft
  `themen`, `aus`, `ziel` und `je`. Die Checks der fünf Units decken die Grammatik-Stationen ab; Vokabeln prüft der Vokabeltrainer.

**Kann-Liste „Das kann ich“** (`apps/typen/kann-liste.html`, Logik `gemeinsam/kann-liste.js`, `LernKann`). Je freigegebener
Unit des English Journey und je freigegebenem 2D-Lernweg die „Ich kann …“-Sätze aus dem Feld `kann`.

- Jeder Satz füllt sich aus dem Lernstand: ⬜ noch nicht geübt · 🟡 geübt · 🟢 sicher (jedes Thema gemeistert oder Bestwert ab 80 %).
  Die Themen eines Satzes sind im English Journey die App-Schritte seines Abschnitts, im 2D-Lernweg das Feld `themen`.
  Sätze ohne Übung in der Lernwelt stehen als „im Unterricht“.
- Daneben die eigene Einschätzung: im English Journey der Smiley aus „Fit für die Probe?“, sonst die letzte
  Selbsteinschätzung vor dem Üben (Etappe 4).
- Druck: eine A4-Seite je Unit/Weg mit Name und Datum – fürs Lernentwicklungsgespräch oder zum Einkleben. `?u=<Unit-ID>` bzw.
  `?weg=<Weg-ID>` zeigt nur eine Liste.
- Erreichbar über die Startseite („📒 Mein Laufzettel → 🎯 Das kann ich“), den Pass (Erfolge) und die Listenansicht eines 2D-Wegs.
  Nur lesen – kein eigener Speicher.

**Kern entlastet (v124):** `generatoren-mathe.js` und `daten/kopfrechnen.json` stehen nicht mehr in `START`, sondern in
`NACHLADEN` (die Startseite braucht sie nicht). Kopfrechnen ist damit offline da, sobald das iPad es einmal geöffnet oder im
Hintergrund geladen hat – wie die anderen Lern-Apps.

## Klassenübersicht und Lernweg-Editor (Aktionsplan „Lernwelt – Tempo“, Etappe 6, v125)

**Klassenübersicht je Lernweg** (Admin → Gruppen → 🚦 Klassenübersicht, `module/gruppen-wege.js`). Ein Raster je Gruppe und
Lernweg: Zeile je Sicherungskarte (nur die Nummer in der Gruppe), Spalte je Abschnitt – 🟩 fertig, 🟨 begonnen, ⬜ offen,
blass = noch nicht freigegeben. Filter: „hängt seit über einer Woche“, „Pflicht erledigt“, „⭐ Stern genutzt“ (2D-Wege),
„noch nie gemeldet“. Unten je Abschnitt der Anteil der Gruppe und die häufigste Stolperstelle (der Schritt, der bei
begonnenen Abschnitten am öftesten fehlt). Wege: English Journey und alle 2D-Lernwege.

- **Datenfluss (neu, bewusst entschieden):** Die gesicherten Pässe liegen verschlüsselt im Worker – daraus lässt sich nichts
  lesen. Darum melden iPads **mit Karte in einer Gruppe** je Lernweg zusätzlich lesbar `{ e: [erledigte Schritt-IDs],
  f: [fertige Abschnitt-IDs] }` (`LernSync.wegMelden` → `/sync/weg`, Tabelle `sync_weg`). Keine Namen, keine Punkte, keine
  Antworten; der Admin bekommt nur die Kartennummer (`/sync/admin/weg`, nur Hauptzugang). „Zuletzt weiter“ setzt der Worker
  selbst, wenn sich der Stand ändert. Gelöscht mit der Karte/Gruppe bzw. nach 400 Tagen ohne Meldung.
- Gemeldet wird beim Öffnen der Startseite (einmal je Seitenaufruf, nur bei Änderung) und beim Verlassen eines 2D-Wegs;
  `LernWeg.meldung(W)` bzw. `LernJourneyWeg.meldung({ J, z, cfg })` liefern die IDs der freigegebenen Abschnitte.
- Ohne Sicherungskarte, ohne Gruppe und in der Testumgebung wird nichts gesendet. Die anonyme Klassen-Übersicht im Modul
  🧭 English Journey bleibt daneben bestehen.
- **Der Worker muss neu eingefügt werden** (`cloudflare/sync.js`, `dateien.js`, `worker.js`) – vorher zeigt das Raster einen Fehler.

**Lernweg-Editor** (Admin → Inhalte → 🗺️ Lernwege, `module/inhalte-wege.js`). 2D-Lernwege ohne JSON: Weg anlegen,
Abschnitte und Schritte per Formular, ▲▼ verschieben, Pflicht/Wahl/⭐ Stern, Hefteintrag im Textfeld (`*grün*`, `**fett**`
wie im Journey-Editor), eigene Aufgaben mit Lösung, Kann-Sätze.

- Gespeichert wird direkt ins Repo (ein Commit) über `/dateien/speichern`; `cloudflare/dateien.js` prüft dieselben Regeln wie
  `pruefen.py` Regel 24 und darf Weg- und Baustein-Dateien neu anlegen (`sha: ''`). `daten/wege/*.json` sind damit **admin-gepflegt**.
- **IDs** vergibt der Editor (fortlaufend, z. B. `<Weg>-a3`, `<Abschnitt>-s2`, `<Weg>-b4`) und ändert sie nie. **Löschen gibt
  es nicht:** „Ausblenden“ setzt `"aus": true` am Schritt oder Abschnitt – `weg-kern.js` lässt Ausgeblendetes weg, kein
  Lernstand verwaist.
- **„Fürs neue Schuljahr kopieren“** legt den Weg unter neuer Kennung an (alle IDs neu → frischer Lernstand, Ausgeblendetes
  entfällt); der alte Weg bleibt.
- Der Entwurf lebt nur in der offenen Seite (Warnung beim Verlassen). Ein neuer Weg steht nicht in `sw.js` `NACHLADEN`:
  Er lädt beim ersten Öffnen aus dem Netz und ist danach offline da (`pruefen.py` meldet das als gelben Hinweis).
- Freigabe wie bisher unter Gruppen → 📒 Laufzettel → Weitere Lernwege.

## Abhaken im English Journey – was zählt (v126/v127)

Ein App-Schritt im Laufzettel bzw. eine Station hakt sich ab, wenn im Lernstand des Passes genug gute Runden stehen
(Station: zwei Runden ab der Schwelle aus `config.spiele`; Schritt mit `ziel`: dessen Runden und Prozent, sonst eine Runde ab 70 %).

| Übung | Zählt | Hinweis |
|---|---|---|
| Baukasten (`uebung.html`: Lückentext, Sortieren, Zuordnen, Eingabe, Markieren, Beschriften, Bild-Wort, Mix) | ja | Runde ≥ 5 Aufgaben, nicht zu schnell durchgeklickt |
| Anwenden-Stationen (`journey-anwenden.html`) | ja | |
| Vokabeltrainer: 🧠 Quiz, ✏️ Fill in, 🔀 Scramble | ja | in der Modus-Wahl mit „⭐ zählt“ markiert |
| Vokabeltrainer: Karteikarten, 🎴 Memory, ⚡ Speed | **nein** | in der Modus-Wahl „nur zum Üben“ – Memory endet immer mit 100 %; Ergebnis-Seite sagt, was zählt |
| Check vor der Probe | eigener Haken | erledigt, sobald einmal bearbeitet |

- Der Lernstand wird unter der Themen-ID gelesen, unter der alten Inhalt-ID des Themas (`vok6:unit1` – ganze Unit im
  Vokabeltrainer, v126) und, wenn der Schritt ein ganzes Thema nennt (z. B. `en.5.praepositionen`), unter jeder seiner Stufen (v127).
- **Aktuelle Unit (v128):** „Weiter lernen“, „Mein Laufzettel“, „Heute für dich“ und der English Journey ohne Angabe in der Adresse
  führen in die Unit des Abschnitts, bis zu dem die Lehrkraft freigegeben hat (`LernJourney.aktuelleUnit`) – nicht mehr in die erste
  Unit, in der noch etwas offen ist. Erst wenn in der aktuellen Unit alles fertig ist, geht es mit Offenem von früher weiter.
- **Knowing English (v131):** führt alle 20 Grammatik-Themen von Klasse 6 in Buch-Reihenfolge; „Mixed“ und „Meine Themen“ ziehen aus
  allen freigegebenen davon. Jede Unit hat im Finale den Schritt „Vokabeltrainer → ganze Unit“ und die freiwillige ⭐ Extra-Aufgabe
  „Knowing English – Mixed“; in Unit 3–5 stehen neun weitere ⭐ Extras an passenden Abschnitten (`art: "extra"`, zählen nie für den Abschluss).
- **Mehrere Stationen im selben Abschnitt** (13 Abschnitte): Im 3D-Ort zeigt nur die erste Station des Wegs den ganzen Abschnitt;
  jede weitere zeigt ihre App und den Verweis „Hefteintrag und Übungen stehen bei der Station …“ mit „Alles zeigen“
  (`journey-lernweg.js` `abschnittHTML`, Option `station` an `zeige`). In der Liste (Laufzettel) bleibt der Abschnitt ganz.

## Wochenziel, Stolpersteine, Klassenziel, Urkunde (Aktionsplan „Lernwelt – Tempo“, Etappe 7, v129)

Alle vier belohnen Geleistetes (Stationen, Runden, Meisterschaft), nie verbrachte Zeit.

- **Wochenziel** (`gemeinsam/wochenziel.js`, `LernWochenziel`; Startseite unter „Heute für dich“): Das Kind wählt am Wochenanfang eines
  von drei Zielen – an 3 Tagen üben, 6 gute Runden, 4 Schritte auf dem Laufzettel (ohne Laufzettel: 2 neue Themen meistern). Die
  Startseite zeigt den Stand; ab Freitag fragt ein Rückblick mit vier Sätzen zum Antippen, woran es lag. Freiwillig, keine Strafe.
  Gespeichert nur auf dem Gerät (`lernwelt-wochenziel`, samt der letzten acht Wochen). Abschaltbar mit `config.heute = false`.
- **Meine Stolpersteine** (Startseite, Karte unter „Heute für dich“): Falsch gelöste Aufgaben aus dem Fehlerheft, die mindestens
  zwei Tage liegen, erscheinen als Karte der App mit den meisten solchen Aufgaben; `…?fehler=1` startet dort gleich das
  Fehler-Training (`ueben.js`). Jede richtige Antwort streicht einen Eintrag.
- **Klassenziel** (Admin → Gruppen → 🤝 Klassenziel, `module/gruppen-klassenziel.js`): Eine Gruppe sammelt zusammen fertige
  Abschnitte ihrer Lernwege. Stand in `config.klassenziel['g:<Gruppe>'] = { id, ziel, basis, text? }` (`basis` = Summe beim Setzen;
  Worker validiert). Die iPads holen nur die Summe der Gruppe (`LernSync.klassenziel` → `/sync/klassenziel`, höchstens alle
  5 Minuten) – keine Rangliste, kein Vergleich einzelner Kinder. Erreicht → jedes Kind bekommt einmal eine Geschenk-Truhe
  (`LernPass.geschenkTruhe(id)`). Grundlage sind die Lernweg-Meldungen der Karten aus Etappe 6a.
- **Urkunde** (`apps/typen/urkunde.html?u=<Unit>` bzw. `?weg=<Weg>`): druckbar, sobald das Finale einer Unit gemeistert bzw. jeder
  Abschnitt eines 2D-Wegs fertig ist; Knopf „🏅 Urkunde“ in der Kann-Liste. Abzeichen „Erste Urkunde“ und „Urkunden-Sammler“
  (Typ `flag`, Zähler über `LernPass.flagSetzen('urkunden', n)`).
- **Der Worker muss für das Klassenziel neu eingefügt werden** (`worker.js`, `sync.js`).

## Lesehilfe, Vorlesen, Bilder, Klicktest (Aktionsplan „Lernwelt – Tempo“, Etappe 8, v130)

- **Lesehilfe – genau zwei Schalter im Pass** (oben im Pass-Fenster): „🔎 Besser lesbar“ (größer, Leseschrift Atkinson
  Hyperlegible, mehr Abstand) und „☀️ Helles Schema“. Beide gelten sofort und auf allen Seiten: `umgebung.js` setzt die Klassen
  `lw-gross` / `lw-hell` am `<html>` und bindet `gemeinsam/lesehilfe.css` nur ein, wenn ein Schalter an ist
  (`LW.lesehilfe({ g, h })`, Speicher `lernwelt-lesehilfe`, nur auf dem Gerät). Zentral gelöst: Die Seiten rechnen in rem und
  teilen sich die Farb-Variablen. Spiele und der 3D-Weg behalten im hellen Schema ihr Aussehen (dort wirkt nur „besser lesbar“).
  Neue Seite sieht im hellen Schema falsch aus → Regel in `lesehilfe.css` ergänzen, nicht in der Seite.
- **Vorlesen:** Im Übungsrahmen (`ueben.js`: Kopfrechnen, Mathe-Trainer, alle Baukasten-Übungen, auch GPG) steht an jeder Aufgabe
  der Knopf 🔊. Gesprochen wird nur auf Antippen, über die Sprachausgabe des iPads – erst der deutsche Arbeitsauftrag, dann die
  Aufgabe (englische Aufgaben in ihrer Sprache). Automatisch vorlesen weiterhin nur mit `?vorlesen=1`.
- **Bilder:** Die 23 GPG-Fotos liegen als WebP mit höchstens 700 px Breite vor (zusammen 1,2 statt 2,1 MB) und laden mit
  `loading="lazy"`. Die alten JPG-Dateien bleiben im Repo, weil gespeicherte Live-Quizze noch auf sie zeigen können; die
  Inhaltsdatei nutzt die WebP-Fassungen. Neue Fotos gleich als WebP ablegen.
- **Klicktest** (`werkzeuge/klicktest.js`, CI `.github/workflows/klicktest.yml`): echter Browser öffnet Startseite, Kopfrechnen
  (löst eine Aufgabe), ein Spiel, eine Baukasten-Übung und den Test-Lernweg; jeder Skriptfehler lässt ihn scheitern.
  Lokal: `python3 -m http.server 8123 &` und `node werkzeuge/klicktest.js` (braucht das npm-Paket `playwright` – nur für den Test).
- **Nicht umgesetzt (bewusst):** „Kopfrechnen bündeln“ (würde Kacheln in `config.json` und die Ergebnis-Schlüssel je Klasse
  ändern – Sterne und Dorf-Aufträge hängen daran).
- **Startseite verschlankt (v133):** Pass-Fenster (Profil, Garderobe, Truhen, Erfolge, Sicherung) und QR-Scanner stehen nicht mehr
  in `index.html`, sondern in `gemeinsam/pass-ansicht.js` (`LernPassAnsicht`) und laden erst beim ersten Antippen von Pass oder
  Scanner (`passAnsicht()` in index.html; die Datei liegt in `sw.js` START, damit der Pass offline aufgeht). `index.html` schrumpft
  von 39 auf 28 KB komprimiert (143 → 101 KB). Die Datei ist ein normales Skript und nutzt die Namen der Startseite (CONFIG,
  buildPage, buildPassCard, ladeSync …) – darum nur auf der Startseite laden. Pass-Karte, Kopfleiste und Sicherung laden
  (`ladeSync`) bleiben in index.html.
- **Fehlerzähler (v133):** siehe Ladekette → Fehlerprotokoll und Diagnose.

- **Ergebnis in Prozent (v135):** Am Ende einer Runde steht die Prozentzahl groß, darunter „6 von 8 richtig“ – im Übungsrahmen
  (`ueben.js`: Kopfrechnen, Mathe-Trainer, alle Baukasten-Übungen), in den GPG-Karten (Bayern, Länder-Finder), in der 1×1-Tafel, der
  Rechen-Arena und bei „Satzglieder erkennen“. Das Ergebnis-Abzeichen unten rechts (`navbar.js`) zeigt „80 % · …“ statt „8 / 10 · …“.
  Neue Apps: Prozent groß zeigen, den Bruch klein darunter.

- **Kein Zoomen (v136):** Doppeltippen zoomte auf dem iPad heran, und auf manchen Seiten kam man nicht mehr zurück. Jetzt überall gleich:
  jede Seite hat `<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no[, viewport-fit=cover]">`
  (pruefen.py meldet Seiten ohne), dazu setzt `umgebung.js` `touch-action: manipulation` (kein Doppeltipp-Zoom, Tippen ohne Verzögerung)
  und fängt `gesturestart` ab (Safari im normalen Tab). Ausnahme: `admin.html`. Größere Schrift: Lesehilfe im Pass.

- **Winkel-Werkstatt (v137, `apps/mathe/winkel.html`, Katalog `ma.5.winkel`):** Winkelarten auf den ersten Blick erkennen und am Geodreieck
  ablesen. Läuft auf `ueben.js` (XP, Meisterschaft, Hilfe-Stufen, Fehlerheft, Prozent am Ende); alle Bilder zeichnet die App selbst als SVG –
  Winkel beliebig gedreht mit unterschiedlich langen Schenkeln, Geodreieck mit zwei Zahlenreihen (außen ab dem rechten, innen ab dem linken
  Ende der langen Seite). Stufen: Spitz, recht oder stumpf? · Genau hinschauen (knapp um 90°) · Blitzblick (1,5 s) · Die Geodreieck-Falle
  (50° oder 130°?) · Geodreieck ablesen (10er/5er) · Genau ablesen (±1°) · Schätzen (±10°) · Alles gemischt · **Weitere Winkelarten**
  (gestreckt, überstumpf, Vollwinkel – `gesperrt: true`, erst nach Freigabe im Admin). Tipp 1: spitz oder stumpf? Tipp 2 hebt die richtige
  Zahlenreihe hervor. Falsche Antwort: Vergleichslinie 90° bzw. gestrichelt der Schenkel, der zur getippten Zahl gehört.
  **Winkel zeichnen (v138):** Stufen `zeichnen` (Zehner/Fünfer, ±2° zählt) und `zeichnen-genau` (±1°). Der erste Schenkel liegt am Geodreieck,
  das Kind zieht den zweiten (roter Punkt) auf die Gradzahl und kann mit −1°/+1° nachjustieren; während des Ziehens steht keine Zahl da –
  ablesen muss das Kind selbst. Falsch: richtiger Schenkel durchgezogen, der eigene gestrichelt. Auch in „Alles gemischt“.

## Ladekette (Infrastruktur Etappe 2)

Grundsatz: **Kern sofort, Rest bei Bedarf.** Die Budgets prüft `werkzeuge/pruefen.py`, gemessen **komprimiert** (gzip, so liefert GitHub Pages aus –
das ist die Menge, die übers Schul-WLAN geht; komprimiert ≈ ein Drittel der Dateigröße).

| Was | Lädt sofort | Lädt bei Bedarf | Budget (komprimiert) |
|---|---|---|---|
| Startseite | umgebung.js, shared.js, config-api.js, pass.js | Sicherung (gleich nach dem Aufbau), Dorf-Kern (nur mit Dorf), QR (QR-Knopf), 3D-Figur und Truhe (Pass) | < 65 KB |
| Jede Lern-App | umgebung.js, navbar.js, pass.js (`SOFORT` in navbar.js) | pass-extras.js (erste Meldung), Dorf-Kern (nach der ersten Runde, nur mit Dorf), Sicherung (nur mit Karte) | < 35 KB |
| Offline-Speicher (sw.js) | `START` = Kern | `NACHLADEN` = Spiele, 3D, große Daten: gestaffelt im Hintergrund | < 300 KB |

- **Speicher zuerst (seit v121, Aktionsplan „Lernwelt – Tempo“, Etappe 1):** Der Service Worker liefert jede Datei sofort aus
  dem Speicher des iPads, ohne bei GitHub nachzufragen – die Startseite steht auch bei schwachem WLAN in unter einer Sekunde.
  Aktuell bleibt die Lernwelt über die **VERSION**: Der Browser prüft `sw.js` bei jedem Seitenaufruf (eine Anfrage statt 10–15).
  Steht dort eine neue VERSION, holt der neue Service Worker den Kern (`START`) frisch, und die Seite **lädt einmal von selbst neu**.

  | Datei | Woher |
  |---|---|
  | Skripte, Stile, Seiten, Bilder | Speicher; fehlt die Datei, aus dem Netz |
  | `config.json` | Netz zuerst (höchstens 1,5 s warten), dann Speicher – Admin-Änderungen wirken beim nächsten Öffnen |
  | `daten/…json` | Speicher, dabei im Hintergrund auffrischen (je Datei höchstens alle 5 Minuten) – was der Admin direkt ins Repo schreibt (Katalog, Vokabeln, Journey …), ist beim **übernächsten** Öffnen da, ohne neue VERSION |
  | `vendor/`, `fonts/`, `icons/` | Speicher (ändern sich nie) |

  **Wichtig:** Eine geänderte Datei kommt nur mit **neuer VERSION** bei den Kindern an (Ausnahme: `config.json` und `daten/…json`).
  Nach einem Update liegen die Dateien der Vorversion im Speicher „…-alt“ (offline weiter nutzbar) und werden gestaffelt frisch
  geholt; braucht ein Kind eine davon vorher, holt der Service Worker genau diese Datei einmal aus dem Netz (1,5 s, danach die
  alte Kopie). Lokal (`python3 -m http.server`) gilt weiter „Internet zuerst“.
- **Einmal neu laden (umgebung.js):** Übernimmt ein neuer Service Worker (`controllerchange`), lädt die Seite einmal neu – ohne
  Rückfrage, höchstens einmal je Version und Tab (`lernwelt-neu-geladen` im sessionStorage). **Nie mitten in einer Runde:** Apps
  melden `LW.beschaeftigt(true)` beim Start einer Runde und `LW.beschaeftigt(false)`, wenn wieder die Auswahl zu sehen ist
  (`ueben.js` tut das für Kopfrechnen, Mathe-Trainer und den Baukasten). Seiten ohne Meldung laden nicht neu, sie bekommen die
  neue Version beim nächsten Seitenwechsel; nur die Startseite lädt auch ohne Meldung neu (nicht bei offenem Fenster). Kommt
  die Seite aus dem Hintergrund zurück, wird nach einer neuen Version gesehen (höchstens alle 10 Minuten).
- **Startseite sofort (config-api.js):** `ConfigAPI.loadSofort()` gibt die gespeicherte `config.json`; die Startseite baut sich
  damit auf, holt danach die frische und zeichnet nur neu, wenn sich etwas geändert hat (`geaendert`). Fokus, Freigaben und
  Spielsperre werden mit der frischen Fassung neu angewendet.
- **„Weiter lernen“ (index.html, `buildWeiter`):** großer Knopf ganz oben zur nächsten offenen Station – freigegebener
  Laufzettel, sonst nächste Station im English Journey, sonst fällige Wiederholung, sonst die zuletzt geübte Lern-App.
  „Mein Laufzettel“ und „Heute für dich“ stehen kleiner darunter. Ohne Pass steht dort die Karte „Pass starten“.

- **pass.js** rechnet und speichert nur noch. Anzeige (XP-Meldung, Lob, Konfetti), Safari-Hinweis,
  Speicher-Wartung und Diagnose stehen in **gemeinsam/pass-extras.js**. Neue Funktionen, die nicht jede App
  sofort braucht, gehören dorthin oder in ein eigenes Modul – nicht in den Kern (das Budget ist ein Polster, kein Freifahrtschein).
- **Nachladen in Seiten:** `LW.laden('gemeinsam/datei.js')` → Promise, jede Datei nur einmal.
- **Hintergrund-Laden:** Jede Seite bittet sw.js 5–25 s nach dem Öffnen (zufällig), fehlende Dateien aus
  `NACHLADEN` zu holen, eine nach der anderen, höchstens 25 s am Stück. Nach einem Schultag ist alles offline da.
  Bei einer neuen Version übernimmt sw.js, was das iPad schon hatte.
- **Speicher-Wartung:** einmal am Tag von der Startseite. Alte Ergebnis-Einträge (über 60 Tage) werden zu
  einem Eintrag pro Tag verdichtet; die Belegung wird gemessen. Ab 4 MB (oder wenn Speichern scheitert)
  warnt der Pass unter „Sicherung“.
- **Fehlerprotokoll und Diagnose:** Abstürze werden nur auf dem iPad gemerkt (höchstens 30). Ansehen:
  Pass → Sicherung → **fünfmal auf die Versionszeile tippen** (Version, Speicher, Offline-Speicher, Fehler).
  **Fehlerzähler (v133, mit Zustimmung der Schulleitung):** Im Live-Betrieb meldet jedes iPad einen Fehler zusätzlich an den
  Worker (`navigator.sendBeacon` an `/fehler`, `cloudflare/fehler.js`) – je Fehler, Seite und Version höchstens einmal am Tag,
  nur `{ Version, Seite, Meldung }`, ohne Gerät, Karte oder Gruppe. Der Worker säubert die Meldung (Adressen ohne Parameter,
  lange Zahlen und E-Mail-Adressen ersetzt), zählt nur Summen je Tag und löscht nach 60 Tagen. Ansehen: Admin → System →
  🐞 Fehlerzähler (Zeitraum, Filter nach Version, alles löschen). Test- und lokale Umgebung melden nichts.

## Übungs-Rahmen und Kopfrechnen mit Stufen (Infrastruktur Etappe 4)

- **gemeinsam/ueben.js** (`LernUeben.start({...})`): Stufenwahl, Runde mit 10 Aufgaben, eigene Zifferntastatur
  (keine iPad-Tastatur), Rückmeldung **mit Erklärung**, Tipp, Ergebnis mit Themen-ID, Meisterschaft
  (2 Runden ≥ 70 % → ⭐). `LernUeben.Freigabe.erlaubt(id)` fragt seit Etappe 7 `gemeinsam/freigabe.js`
  (die App bindet sie **vor** ueben.js ein). Angelegt: `LernUeben.Fehlerheft` (sammelt schon, Anzeige Etappe 8),
  Vorlesen `?vorlesen=1`, große Schrift `?gross=1`.
- **gemeinsam/generatoren-mathe.js**: alle Rechenaufgaben – für die App **und** für die Spiele (aufgaben.js
  hat keinen eigenen Rechen-Code mehr). Neuer Aufgabentyp = eine Funktion in `G`.
- **daten/kopfrechnen.json**: Stufen je Klasse (Generatoren + Gewicht). Neue Stufe = Eintrag hier + Stufe im
  Katalog. Jede Stufe ist automatisch ein Pool in den Spielen (ID = Themen-ID), sobald ein Kind sie gemeistert hat.
- **Zwei Apps auf demselben Rahmen (Etappe 4b):**
  - `apps/mathe/kopfrechnen.html` (Klasse 5) bzw. `?klasse=1…6`: **nur Einmaleins und Grundrechenarten**
    (Einmaleins · Plus & Minus · Mal & Geteilt · Gemischt; Klassen 1–4 als leichtere Stufen).
  - `apps/mathe/mathe-trainer.html?klasse=5|6`: **Stoff der ganzen Jahrgangsstufe** (Kl. 5: große Zahlen,
    Rechenregeln, Rechenvorteile, ganze Zahlen; Kl. 6: Teilbarkeit, Brüche, Dezimalzahlen). Neue Themen des
    Schuljahres = neue Stufen in `daten/kopfrechnen.json` → `apps.trainer`.
  - `kopfrechnen_kl1–6.html` und `kopfrechnen-neu.html` sind **Weiterleitungen** (Kennzeichen `LW-WEITERLEITUNG`).
    Beim ersten Öffnen übernimmt `LernUeben.uebernehme(alt, neu)` Ergebnisse, Sterne und offene Dorf-Aufträge.
  - Die Stufen-IDs des Trainers heißen aus historischen Gründen `ma.5.kopf.…` – IDs werden nie umbenannt.

## Admin: Ordnen, Regale, Entwurf → Veröffentlichen (Infrastruktur Etappe 6)

- **Entwurf → Veröffentlichen:** Jede Änderung im Admin landet zuerst als Entwurf auf dem Gerät
  (`lernwelt-admin-entwurf`). Oben in der Kopfleiste stehen „n ungespeicherte Änderungen“ (antippen: Liste und
  geänderte Werte), **Verwerfen** und **🚀 Veröffentlichen** (ein Commit für alles); die letzten
  Veröffentlichungen unter System → Entwurf und Versionen.
  Der Entwurf überlebt Neuladen; wurde config.json inzwischen woanders geändert, fragt der Admin nach.
- **🗂 Ordnen** (ersetzt „Sichtbarkeit“): Fächer, Regale und Apps per Finger ziehen (SortableJS in `vendor/`,
  MIT-Lizenz). **Regale** = Untergruppen eines Fachs (`config.gruppen: [{ id, fach, name }]`, `apps[].gruppe`).
  Die Startseite zeigt Apps ohne Regal wie bisher und jedes Regal als eine wischbare Zeile.
- **Schülervorschau:** „👁 Vorschau öffnen“ zeigt die Startseite mit dem aktuellen Admin-Stand für eine Klasse
  (`index.html?vorschau=5`, liest `lernwelt-admin-vorschau`).
- **Suche und Filter** in der App-Liste: Name, Fach, Klasse, Sichtbarkeit.
- **Aufbau (Admin-Umbau, Etappe 1–2):** sechs Bereiche Start · Inhalte · Gruppen · Motivation · Medien · System
  (Seitenleiste, am schmalen iPad unten), Adressen wie `admin.html#/gruppen/spielsperre`.
  `gemeinsam/admin/store.js` (Datenschicht `LWAdmin.store`: laden, Entwurf, Unterschiede, veröffentlichen),
  `module.js` (`LWAdmin.modul({ id, bereich, titel, symbol, suchbegriffe, rechte, zeigen })`), `rahmen.js`
  (Anmeldung, Kopfleiste). Die Funktionsdateien `apps`, `ordnen`, `sichtbarkeit`, `tags`, `werkzeuge`, `pass`,
  `spiele`, `dorf`, `uebersicht`, `freigaben`, `medien` laufen über `bruecke.js` (globale Namen wie `CONFIG`,
  `saveConfig`, `buildAll`); ihr HTML steht versteckt in `#lw-park` von `admin.html` und wird von
  `LWAdmin.altModul({ teil })` eingehängt. Stile: `gemeinsam/admin/admin.css`. Bestandsaufnahme: `werkzeuge/admin-inventar.md`.
- **Sicheres Veröffentlichen (Admin-Umbau Etappe 3):** „🚀 Veröffentlichen“ prüft vorher im Browser, was
  `werkzeuge/pruefen.py` an config.json prüft (`gemeinsam/admin/pruefung.js`): fehlende Dateien, doppelte App-Namen,
  Apps ohne gültiges Fach, ungültige Links, mehr als eine App des Tages, Lern-Apps ohne Katalog-Thema → **Fehler,
  blockiert**; unbekannte Regale, Freigaben für unbekannte Themen, Fokus/Lehrer-Zettel mit gelöschter App →
  **Warnung, bestätigen**. System → 🕓 Entwurf und Versionen: „Jetzt prüfen“, **Änderungsprotokoll** der letzten
  30 Veröffentlichungen (Datum, Bereich – jede Änderung beginnt mit ihrem Bereich, z. B. „Inhalte: …“), jede
  Fassung **ansehen** (Unterschiede zum aktuellen Stand) und **wiederherstellen** (als Entwurf, gilt nach dem
  Veröffentlichen). Der Verlauf ist die Git-Historie von config.json, gelesen über den Worker (`POST /verlauf`,
  `POST /fassung`); ohne neuen Worker kommt die Liste direkt von GitHub, Wiederherstellen braucht den neuen Worker.
- **Dashboard (Etappe 4):** Start → Übersicht zeigt Kacheln, die sich mit `LWAdmin.kachel({ id, titel, symbol,
  reihenfolge, breit, zeigen })` anmelden (`module/kachel-*.js`): **Status** (Entwurf, letzte Veröffentlichung, Apps,
  App des Tages, Saison/Events, Fehlerprotokoll dieses Geräts, Medien-Speicher – jede Zeile führt zum Modul),
  **Schnellaktionen** (App per QR auf den Beamer, `gemeinsam/admin/beamer.js`; „Spiele heute frei“ für Alle, eine
  Klasse oder Gruppe – Ausnahme von der Spielsperre nur für heute, wird ohne weiteren Entwurf gleich veröffentlicht;
  häufige Ziele), **Hinweise** (Prüfung wie vor dem Veröffentlichen, laufende Events, aktive Ausnahmen und Fokus,
  Lehrer-Zettel kurz vor Ende, Sicherungskarten nie verbunden oder 14 Tage ohne Sicherung). Gruppen- und Medienlisten
  lädt `gemeinsam/admin/quellen.js` einmal je Sitzung.
- **Globale Suche (Etappe 4):** 🔍 in der Kopfleiste oder Strg+K/⌘K (`gemeinsam/admin/suche.js`): Module und
  ihre Suchbegriffe, Apps, Gruppen, Medien; Enter öffnet das Modul, bei Apps und Medien mit gefülltem Suchfeld.
- **Unterrichtsmodus (Etappe 5):** 🎓 in der Kopfleiste bzw. `admin.html#/unterricht` – Vollbild fürs iPad im
  Querformat, ohne Navigation und Einstellungen (Bereich mit `vollbild: true` in `module.js`, Modul
  `module/unterricht-stunde.js`). Vier große Reiter: **📲 App zeigen** (QR auf den Beamer, nach Fach filtern),
  **📁 Medien** (eingeschaltete Dateien und Sammlungen auf den Beamer), **🎮 Spiele** (je Alle/Klasse/Gruppe: was
  heute gilt, „Heute frei“ bzw. „Sperre wieder an“ – Ausnahme `ab = bis = heute`, endet um Mitternacht),
  **🎯 Fokus** (für wen, wie lange, welche Apps; laufenden beenden). Spiele und Fokus wirken **sofort** über
  `LWAdmin.store.sofort(text, fn)`: veröffentlicht auf dem veröffentlichten Stand, ein offener Admin-Entwurf bleibt
  erhalten und bekommt dieselbe Änderung (fn läuft zweimal – IDs und Zeiten vorher festlegen). Das Modul hat
  `rechte: ['haupt', 'kollege']` für den Kollegen-Zugang in Etappe 10. Das Einrichten (Wochentage, Ausnahmen mit
  Zeitraum, Fokus planen) bleibt unter Gruppen.
- **Zeitsteuerung (Etappe 6):** Events schalten sich mit Zeitraum (einmalig) oder „jedes Jahr“ (ohne Jahreszahl,
  auch über den Jahreswechsel) von selbst ein und aus; jedes iPad prüft das Datum (`LW.zeitplanAktiv` in
  `gemeinsam/umgebung.js`, genutzt von `pass.js` und `dorf-kern.js`). Spielsperre-Ausnahmen und Fokus hatten schon
  `ab`/`bis`, Freigaben „frei ab Datum“. Motivation → 🗓 **Kalender**: zwei Monate mit Symbolen je Tag, darunter
  „läuft gerade · kommt · ohne Ende“ (Events, Ausnahmen, Freigaben, Fokus, Lehrer-Zettel, Wochenaufträge, Challenges;
  `gemeinsam/admin/termine.js`). Das Dashboard meldet, was in den nächsten 7 Tagen beginnt oder endet.
- **App-Einstellungen (Etappe 7):** Eine App beschreibt in `daten/apps/<id>.json` (Liste: `daten/apps/liste.json`,
  id = Dateiname ohne .html), was die Lehrkraft einstellen darf: `{ id, titel, datei, einstellungen: [{ schluessel,
  typ, titel, text, standard, … }] }` mit den Typen `schalter`, `zahl` (min, max, schritt, einheit), `auswahl`
  (optionen `[{ wert, titel }]`), `text` (max) und `inhaltsliste` (Inhalts-IDs, für die Editoren ab Etappe 8). `ziel` = Pfad
  im `CFG` der App, `config` = vorhandenes Feld in config.json (nur `dorf.`/`spiele.`, z. B. Mein Dorf). Werte stehen in
  `config.appEinstellungen[id][schluessel]`; der Admin baut daraus das Formular (Inhalte → ⚙️ App-Einstellungen,
  `gemeinsam/admin/formular.js`), die App holt sie vor dem Start mit `await LernEinstellungen.anwenden('<id>', CFG)`
  (`gemeinsam/einstellungen.js`; ungültige Werte → Standard, Zahlen auf min/max begrenzt). Pilot: Tower Defense,
  RUN!, Mein Dorf. Beispiel: `apps/vorlage/manifest-beispiel.json`. **Jede neue App mit Stellschrauben bringt ihr
  Manifest mit** – neue Einstellung = Zeile im Manifest, kein Admin-Code. pruefen.py Regel 18 prüft die Manifeste.
- **Editoren I (Etappe 8):** Inhalte → 🌳 **Katalog** zeigt `daten/katalog.json` als Baum Fach → Bereich → Thema →
  Stufe, mit Schalter „für alle frei“ je Stufe (und je Thema mit Stufen; schreibt `freigaben[id].alle` wie das Modul
  Freigaben, das für Klassen/Gruppen und Daten bleibt), 🎮 für Inhalte von „Meine Themen“ und oben den Schwellen
  (`spiele.schwelle`, `spiele.runden`). Inhalte → 📖 **Vokabeln** bearbeitet `daten/vokabeln5.json`/`vokabeln6.json` ohne
  JSON: Units, Abschnitte und Wörter anlegen, ändern, mit ▲▼ sortieren, Wörter löschen; **Import** per Copy-Paste
  (Spalten Englisch | Deutsch | Unit, getrennt durch Tabulator, „|“ oder „;“) mit Vorschau; **Prüfung** (leere Felder,
  doppelte Wörter in einer Unit, Unit ohne Katalog-Eintrag). Eine neue Unit bekommt Schlüssel `unit<n>`, Themen-ID
  `en.<k>.vok.u<n>` und eine Katalog-Stufe mit `inhalt: vok<k>:unit<n>` – so erscheint sie im Vokabeltrainer, in den
  Spielen und in Freigaben. Bestehende Units und Abschnitte lassen sich nicht löschen (IDs im Lernstand). Gespeichert
  wird mit „💾 Speichern“ direkt ins Repo, nicht über „Veröffentlichen“: Datenschicht `gemeinsam/admin/dateien.js`
  (`LWAdmin.dateien`, Entwurf `lernwelt-admin-dateien-entwurf`), Worker `cloudflare/dateien.js` (`/dateien/lesen`,
  `/dateien/speichern`, feste Pfadliste `DATEIEN_ERLAUBT`, Formatprüfung je Datei, ein Commit über die Git-API).
  **Admin-gepflegte Dateien** (Katalog, Vokabeln) in Pull Requests nicht von Hand überschreiben – vorher den Stand von
  main holen; pruefen.py Regel 19 warnt gelb.
- **Editoren II (Etappe 9):** Inhalte → 🎯 **Aufgaben-Pools** pflegt `daten/aufgaben-pools.json`: Frage-Antwort-Pools
  für RUN!, Tower Defense und Tauziehen (`{ id, fach, gruppe, klasse, titel, thema?, aufgaben: [{ frage, antwort,
  falsch: [Ablenker] }] }`). `aufgaben.js` lädt sie wie die Kopfrechen-Stufen nach (`LernAufgaben.bereit`); sie stehen in
  der Spielauswahl, im Starter-Paket und als Lehrer-Link `?pool=<id>`. Fehlen Ablenker, nimmt das Spiel Antworten
  anderer Fragen des Pools; `thema` (Themen-ID) = gesperrt, wenn die Freigabe sie sperrt. Antworten über 22 Zeichen passen
  nicht aufs Tor (Warnung). Import per Copy-Paste (Frage | Antwort | Ablenker …). Pool-IDs nie umbenennen oder löschen.
  Die fest eingebauten Pools (Rechnen, Hauptstädte, Vokabeln) stehen weiter in `aufgaben.js`.
  Motivation → 🎁 **Avatar-Teile** pflegt den Loot-Pool in `daten/lernwelt-inhalte.json`: **neues Teil** = Farbvariante
  (`basis` + `tausch`, siehe „Avatar-Teile“) eines vorhandenen Teils mit Name, Seltenheit und Herkunft (Truhe, Event oder
  Belohnung eines Abzeichens), mit Live-Vorschau am 3D-Avatar; bestehende Teile: Name, Seltenheit, Herkunft (Varianten auch
  Farben) – ID und Platz bleiben, Startausstattung bleibt Startausstattung. Dazu die **Level-Titel** (ändern, hinten
  ergänzen) und die bisherige **Übersicht aller Inhalte** (vorher unter Pass). Teile mit eigener Form oder Hintergründe
  weiter von Hand in der JSON-Datei. Beide Editoren speichern wie die Vokabeln direkt ins Repo (`cloudflare/dateien.js`:
  `dateienPruefeAufgaben`, `dateienPruefeInhalte`); pruefen.py Regel 20 prüft beide Dateien.
- **Rollen (Etappe 10):** Hauptzugang (Admin-Passwort) und **Kollegen-Zugänge** (System → 👥 Kollegen): eigener Code
  `XXXX-XXXX-XXXX-XXXX`, Kürzel, Gruppen, gültig bis; sperren, neuer Code, löschen wirken sofort. Mit dem Code landet man
  im Unterrichtsmodus (App-QR, Medien, „Spiele heute frei“ und Fokus nur für die eigenen Gruppen); Kopfleiste, Suche und
  alle anderen Bereiche fehlen. Der Worker prüft selbst (`cloudflare/kollegen.js`, `kollegeUebernehmen` in `worker.js`):
  ein Kollegen-Schlüssel liest nur `/session`, `/medien/admin/liste`, `/sync/admin/gruppen` (gefiltert) und übernimmt beim
  Speichern nur `fokus[]` und `spielsperre.ausnahmen[]` seiner Gruppen in den aktuellen Stand; alles andere → 403.
  Commits heißen „Admin [Kürzel]: …“. Module tragen `rechte: ['haupt', 'kollege']`, Standard nur `haupt`
  (`LWAdmin.rolle()`, `LWAdmin.zugang()` → `{ kuerzel, gruppen }`).
- **Feature-Schalter (Etappe 10):** `config.featureSchalter[id]` = `true` | `false` | `{ wer: ['admin', 'g:<Gruppe>', 'k5'] }`,
  in der App `LernFreigabe.feature('<id>')` (`admin` = Gerät mit Admin-Anmeldung über den Hauptzugang). Liste der
  schaltbaren Funktionen: `daten/features.json`; Admin: System → 🧪 Feature-Schalter. pruefen.py Regel 21 meldet Schalter
  ohne Eintrag in der Liste.
- **Anleitung für die Lehrkraft:** `werkzeuge/ADMIN-ANLEITUNG.md` (verlinkt unter System → Weitere Seiten).
- **Neues Modul:** Datei `gemeinsam/admin/module/<bereich>-<name>.js` mit `LWAdmin.modul({…})`, dazu eine Zeile
  in `admin.html` (pruefen.py Regel 17 prüft Einbindung, IDs und Bereiche).
- **Worker zuerst:** Der Worker prüft seit Etappe 6 `gruppen`, `apps[].gruppe` und `catOrder`
  (`cloudflare/worker.js` bei Cloudflare einfügen, bevor der neue Admin Regale speichert).

## Freischaltung und Fokus-Modus (Infrastruktur Etappe 7)

Admin → **Inhalte → 🔐 Freigaben** (mit „Heute für dich“) und **Gruppen → 🎯 Fokus / 📊 Auswertung**. Ohne Accounts: ein iPad weiß, wer es ist, aus der **Klasse im Pass** und – falls eine
Sicherungskarte verbunden ist – aus der **Kartengruppe** (der Sync-Worker schickt deren Kennung mit).

- **Freigaben** (`config.freigaben`): je Themen-ID, für wen was gilt.
  `{ "en.5.vok.u5": { "alle": "2026-11-10" }, "ma.6.kopf.brueche": { "k6": "zu", "g:<Gruppe>": "offen" } }`.
  Wer: `alle`, `k5` … `k13`, `g:<32 hex>`. Wert: `zu`, `offen` oder Datum (gesperrt bis zu diesem Tag).
  Es entscheidet der genaueste Eintrag: Stufe vor Thema darüber, Gruppe vor Klasse vor „Alle“.
  **Ohne Eintrag ist alles offen** – außer bei Stufen mit `"gesperrt": true` in ihrer Inhaltsdatei (Baukasten, v88): die sind
  ohne Eintrag zu, Freigeben schreibt `offen`. So steht die Grundsperre im Repo und kein alter Admin-Entwurf kann sie aus
  config.json löschen. Aufgaben mit `"nach": "<Stufen-ID>"` erscheinen erst, wenn diese Stufe frei ist (Fall zur Stunde);
  Mix-Stufen nehmen nur freie Stufen und Aufgaben. Gesperrtes erscheint mit 🔒 ohne Erklärtext.
  **Unterrichtsmodus → 🔓 Freischalten** gibt eine Stufe sofort frei (`store.sofort`, nur Hauptzugang); `freigabe.js` fragt
  alle 2 Minuten nach, solange die Seite sichtbar ist.
- **Wo es wirkt:** Kopfrechnen, Mathe-Trainer und Vokabeltrainer (über ueben.js), „Meine Themen“ der Spiele
  (gesperrte Starter-Inhalte kommen nicht neu dazu). Dorf-Aufträge gelten je App – dort kann ein Kind ohnehin nur
  Freies üben. Neue Engine-Apps: Reihe in `FR_KATALOG_REIHEN` (`gemeinsam/admin/freigaben.js`) ergänzen.
- **Eine Sperre nimmt nie Fortschritt weg:** Ergebnisse, Sterne und gemeisterte Themen bleiben.
- **Fokus** (`config.fokus[]`): „für Klasse 6 / Gruppe 5a bis 13 Uhr nur diese Apps“. Die Startseite zeigt dann nur
  diese Apps mit dem Hinweis „🎯 Heute im Fokus“ und wird am Ende von selbst wieder normal. Direkte Links und
  QR-Codes funktionieren weiter.
- **Spielsperre** (`config.spielsperre`, Admin → Gruppen → 🎮 Spielsperre): Spiele
  (`spiele/…`, **außer Mein Dorf**) gehen erst auf, wenn das Kind heute so viele gute Runden in Lern-Apps geschafft hat.
  `{ schwelle: 60, runden: { "alle": [Mo, Di, Mi, Do, Fr, Sa, So], "k5": […], "g:<gruppe>": […] } }` – genaueste Liste
  gilt (Gruppe vor Klasse vor alle), 0 = keine Sperre. Gezählt im Pass (`lernwelt-pass` → `today.lr`: Lern-App-Runden ab
  `schwelle` %, ohne Durchklicken; reist mit der Sicherungskarte). Startseite: 🔒-Kacheln und eine Anzeige im Kopf
  der Kategorie mit den Spielen („🎮 Spiele: 1 von 3 Runden“). Direkt geöffnete Spiele zeigen einen Hinweis
  (`gemeinsam/spielsperre.js`, lädt navbar.js nur auf Spielseiten und nur, wenn eine Sperre eingestellt ist).
  **Ausnahmen** (`spielsperre.ausnahmen`: `[{ id, wer, runden: 0–20, ab?, bis? }]`, Datum `JJJJ-MM-TT`, einschließlich; ohne
  `bis` = dauerhaft): z. B. „Gruppe 5a heute Spiele frei“ (`runden: 0`) oder „Klasse 6 bis Sonntag 2 Runden“. Eine laufende
  Ausnahme geht **allen** Wochentag-Listen vor; unter mehreren gilt die genaueste (Gruppe vor Klasse vor alle), bei gleichem
  `wer` die, die am frühesten endet. Admin: unter den Wochentagen „⭐ Ausnahmen“ (nur heute, nur morgen, bis Sonntag,
  Zeitraum, dauerhaft); abgelaufene Ausnahmen räumt der Admin beim nächsten Speichern weg. Braucht den aktuellen Worker.
- **gemeinsam/freigabe.js** (`window.LernFreigabe`): `erlaubt(id)`, `status(id)`, `wer()`, `fokus()`, `imFokus(datei)`,
  `spielSperre()`, `spielGesperrt(datei)`.
  Liest die Offline-Kopie von config.json; ist sie älter als 5 Minuten, holt sie config.json im Hintergrund.
- **Reihenfolge beim Hochladen:** zuerst `cloudflare/worker.js` **und** `cloudflare/sync.js` bei Cloudflare
  ersetzen, dann die Dateien hochladen, dann erst Freigaben speichern.

## Ökosystem: Wiederholung, Fehler-Training, „Heute für dich“, Infokarten (Infrastruktur Etappe 8)

- **Wiederholung mit Abstand:** pass.js merkt sich je gemeistertem Inhalt im Lernstand `m` (gemeistert am),
  `r` (letzte gute Runde) und `w` (geschaffte Wiederholungen). Fällig nach `RULES.wiederholung` = 7, 21, 60 Tagen ab `r`;
  eine gute Runde (ab der Spiele-Schwelle) in einem fälligen Inhalt zählt als Wiederholung, nach der dritten gilt er als
  gefestigt. Auswertung: **gemeinsam/wiederholung.js** (`LernWiederholung.faellig()`, `.inhalte()`), gesperrte
  Themen (Etappe 7) werden nie fällig.
- **Wo Fälliges auftaucht:** „Heute für dich“ auf der Startseite (Link startet die Stufe direkt, `?stufe=ID` in
  ueben.js), Dorf-Auftragsplatz 3 („Freie Wahl“) nimmt zuerst eine App mit fälliger Wiederholung, und in den Spielen
  kommen fällige Inhalte aus „Meine Themen“ doppelt so oft dran (`opts.bevorzugt` in aufgaben.js).
  Die Regeln von Dorf und Spielen ändern sich nicht – nur die Auswahl.
- **Fehler-Training** (ueben.js): Gibt es im Fehlerheft Fehler aus den Stufen einer App, erscheint oben die Kachel
  „🎯 Fehler-Training“. Sie übt genau die falsch gelösten Aufgabentypen (Mathe: `erzeugeTyp` über
  generatoren-mathe.js); jede richtige Antwort streicht einen Eintrag. Die Runde bringt XP, zählt aber nicht für die
  Meisterschaft einer Stufe. Der Vokabeltrainer hat dafür weiter „Schwierige Wörter üben“.
- **„Heute für dich“** (index.html, nur mit Pass): höchstens drei Karten – Lehrer-Zettel von heute, fällige
  Wiederholung, nächstes Ziel im Pass (Wochenziel bzw. nächstes Level). Abschaltbar im Admin unter
  „Inhalte → 🔐 Freigaben → Startseite“ (`config.heute = false`, der Worker prüft das Feld).
- **Infokarten** (`infokarten.html`, ohne Passwort, Link im Admin oben): je App Fach, Klassen, Lehrplanbezug, Dauer,
  Einsatzidee, Stufen und QR-Code, erzeugt aus config.json und dem Katalog; filterbar, druckbar (helles Druckbild).
- **Gruppen-Auswertung** (Admin → Gruppen → 📊 Auswertung, Zustimmung der Schulleitung liegt vor): iPads **mit
  Sicherungskarte in einer Gruppe** zählen je gewerteter Runde (ohne Durchklicken) Thema bzw. App und Woche mit
  (`lernwelt-statistik`) und schicken die Summen gebündelt an `/sync/statistik` (gemeinsam/sync.js). Der Sync-Worker
  prüft die Karte und addiert auf **Gruppe × Thema × Woche** (Tabelle `sync_statistik`) – welche Karte gemeldet hat,
  wird nicht gespeichert; keine Namen, keine Einzelstände. Der Admin zeigt Runden, Aufgaben und % richtig, die
  schwächsten Themen zuerst, mit Hinweis bei Gruppen unter 5 Karten. Wochen älter als 200 Tage löscht der Cron;
  mit der Gruppe verschwinden auch ihre Zahlen. Ohne Karte wird nichts gemeldet.

## Aufgabentyp-Baukasten (Infrastruktur Etappe 9)

Eine neue App = **Inhaltsdatei + Katalog-Eintrag + Admin-Eintrag**. Kein neuer Code.

1. **Inhaltsdatei** `daten/inhalte/<fach>/<Themen-ID>.json` anlegen (Fach-Ordner = erster Teil der ID: `de`, `nut`,
   `en`, `ma`, `gpg` …). Gleicher Kopf für alle Typen:
   `{ "typ", "thema", "titel", "emoji"?, "untertitel"?, "klasse", "anweisung"?, "sprache"?, "runde"?, "stufen": [ { "id", "titel", "kurz"?, … } ] }`.
   Stufen-IDs beginnen mit der Themen-ID (`de.5.wortarten.drei`). Was je Typ in einer Stufe steht:

   | Typ | Stufe enthält | Bedienung |
   |---|---|---|
   | `zuordnen` | `aufgaben: [{ frage?, paare: [[links, rechts]] }]` **oder** Pool `paare` + `proAufgabe`; optional `ziele` | Teil antippen, dann Ziel |
   | `sortieren` | `aufgaben: [{ teile: [in richtiger Reihenfolge], loesung? }]`, optional `trenner` | Teile der Reihe nach antippen |
   | `lueckentext` | `aufgaben: [{ text: "He ___ …", antwort, optionen? }]` | Antippen (mit optionen) oder tippen |
   | `eingabe` | `aufgaben: [{ frage, antwort, einheit? }]` | Zahl → Zifferntastatur, sonst Textfeld |
   | `beschriften` | `bild: "datei.svg"`, `marken: [{ x, y (Prozent), wort }]` | markierten Teil benennen (4 Begriffe) |
   | `bildwort` | `woerter: [{ bild (Emoji oder Datei), wort, de? }]`, `richtung`: bild-wort · wort-bild · hoeren | Bild/Wort antippen, 🔊 in `sprache` |
   | `markieren` | `aufgaben: [{ satz: "She [go] to school.", richtig?, frage? }]` | das Wort in [ ] im Satz antippen (Fehler, Signalwort …) |
   | `fall` | `aufgaben: [{ titel, bild/quelltext, quellenart, info?, wortspeicher?, karten: [{ nr: 1–3, muster, check?, hilfen?, anfaenge? }] }]` | ganzer Fall: Niveau wählen, Karten ins Heft, Musterantwort und Checkliste selbst abhaken |

   **Mehrere Typen in einer Datei** (Neue Lern-Apps Etappe 6): `"typ": "gemischt"` im Kopf und `"typ"` je Stufe –
   oder `"typ"` an einer einzelnen Aufgabe (lueckentext, sortieren, eingabe, markieren), z. B. Kurzantworten als
   Lückentext in einer Satzbau-Stufe. **Mix-Stufe:** `{ "id", "titel", "mix": true, "aus"?: [Stufen- oder Themen-IDs,
   auch aus anderen Inhaltsdateien], "nurGeuebt"?: true }` zieht Aufgaben aus anderen Stufen; ohne `aus` aus allen
   Stufen der Datei, mit `nurGeuebt` nur aus schon geübten („Meine Themen“). Beispiel: `daten/inhalte/en/en.5.to-be.json`.

   **Inhalte:** `en.5.to-be` (Etappe 6), `en.5.simple-present`, `en.5.simple-past` (Etappe 7; die alten Apps
   `practice_simple_present.html` und `simple-past.html` leiten weiter, `typen.js` übernimmt ihre Ergebnisse über die
   Tabelle `UMZUG`). **„So geht's“:** `"hilfe": [{ titel, text, beispiele: [[en, de]], tabelle: [[…]] }]` im Kopf
   einer Inhaltsdatei zeigt eine Erklär-Kachel vor den Stufen.
   **Knowing English** (`apps/englisch/knowing-english.html`, Etappe 7): Übersicht aller Grammatik-Strukturen
   (20 Inhaltsdateien `en.5.*`/`en.6.*`, seit v90 auch die Highlight-6-Strukturen des English Journey) mit Fortschritt; „Mixed“, „Welche Zeit passt?“ und „Meine Themen“ sind
   Mix-Stufen in `en.5.knowing-english.json`. Strukturen über der Klasse aus dem Pass erscheinen nicht.
   Neue Struktur: Inhaltsdatei + Katalog + Eintrag in `STRUKTUREN` + in `aus` der Mixed-Stufen.
   **Geometrie-Trainer** (`daten/inhalte/ma/ma.5.geometrie.json`, Etappe 10): 88 SVG-Bilder `geo-*.svg` daneben, einmalig per
   Skript erzeugt (Vierecke in vielen Lagen mit Winkel- und Seitenmarken; Würfelnetze durch Falten geprüft: genau die 11 Netze,
   Fallen nur aus den 24 übrigen Hexominos). Die archivierte App `ma.5.vierecke` bleibt unangetastet.
   **Time, Dates and Numbers** (`apps/englisch/time-dates-numbers.html`, Etappe 8): eigene App auf `ueben.js` mit
   Generatoren (Zahlwörter bis 999, Ordinalzahlen, britische Uhrzeit, Datum) und einer Uhr zum Stellen (Zeiger ziehen,
   5-Minuten-Raster). Hör-Aufgaben (`tonAuto`) nur, wenn das iPad eine englische Stimme hat.

   Jede Aufgabe darf `tipp` und `erklaerung` haben (💡 und Erklärung nach falscher Antwort). Genaues Format: Kopf von
   `gemeinsam/typen/<typ>.js`. **Bilder:** Emojis (laufen überall, keine Lizenz) oder selbst gezeichnete SVG-Dateien
   neben der Inhaltsdatei; fremde Bilder nur mit freier Lizenz (CC0, gemeinfrei oder CC BY mit Bildnachweis) und lokal,
   nie von fremden Servern. Schulbuch-Abbildungen nie.

   **Quelle je Aufgabe** (Quellen-Detektiv, v85): Jede Aufgabe in zuordnen, sortieren, lueckentext, markieren und eingabe (Text)
   darf `bild` (Datei neben der Inhaltsdatei), `quelltext` (+ `herkunft`), `alt`, `nachweis` und `quellenart` (`sach`/`bild`/`schrift`)
   tragen. Die Quelle steht über der Bedienung, Antippen zeigt sie groß. Bildnachweise stehen gesammelt unter „📷 Bildnachweise“
   unten auf der Startseite der App (v89) – nicht am Bild, ein ⓘ verriete sofort, dass es eine Quelle ist; die Liste zeigt nur
   Bilder aus freien Stufen. Fotos (png/jpg/webp) brauchen einen
   `nachweis` (pruefen.py). Lückentext mit optionen wird dafür zur eigenen Bedienung. zuordnen kann `zielfarben` (Ziel → #rrggbb).
   **Methodenkarten** in „So geht's“: `{ "titel", "text", "karte": { "nr", "farbe": "#rrggbb" } }`. `LernTypen.KARTEN` enthält die
   Karten „Quellen-Detektiv“ (1 Beschreiben, 2 Erklären – Leitfrage je Quellenart –, 3 Deuten, 4 Quellenkritik).
   **Quellen-Detektiv** (`daten/inhalte/gpg/gpg.5.quellen.json`, Bilder `q-*.svg` selbst gezeichnet): Detektiv-Ritual (Mix, 5 Aufgaben),
   Quelle oder Darstellung?, Quellenarten, Sehen oder denken?, Wofür war das?, Passt der Schluss?, Drei Schritte sortieren.
   **Ganzer Fall** (Typ `fall`, `gemeinsam/typen/fall.js`, Etappe 2, v86): eine Runde = ein Fall. Quelle groß, Niveau wählen
   (★ Satzanfänge + Wortspeicher + Auswahl-Hilfen · ★★ Satzanfänge · ★★★ nur Leitfragen), dann Karte 1 → 2 → 3 in ihren Farben;
   das Kind schreibt ins Heft und tippt „Fertig“ (unter 20 s fragt die App nach). Danach je Karte Musterantwort und Checkliste
   (allgemeine Punkte je Karte in `CHECK` + `check` des Falls) zum Selbst-Abhaken. Ergebnis = abgehakte Punkte mit
   `saveResult({ …, selbst: true })`: zählt für Pass, Meisterschaft und Wiederholung, **nicht für die Spielsperre**, kein
   Fehler-Training; Fall-Stufen kommen in keinen Mix (`einzeln` im Typ, `ueben.js`: Runde mit einer Aufgabe).
   Stufe `gpg.5.quellen.fall` mit sechs Steinzeit-Fällen (Faustkeil, Höhlenbild, Tongefäß, Knochennadel, Mahlstein,
   Pfeilspitze).
   **Echte Fotos (v87):** Funde, die als Quelle gelten, zeigen Fotos von Wikimedia Commons (`foto-*.jpg`, höchstens 900 px,
   nur gemeinfrei, CC0 oder CC BY – kein BY-SA) mit `nachweis` (Liste „📷 Bildnachweise“): Faustkeil (Canterbury Museum, Pratteln), Cueva de las
   Manos (Handbilder, Original), Bandkeramik-Schale, Knochennadel, Mahlstein, Pfeilspitze; die Lascaux-Nachbildung im Museum
   Brünn als Beispiel für „Nachbildung“. Gezeichnet (`q-*.svg`) bleiben nur Darstellungen, Fälschungen und vorerst die
   Großeltern-Quellen (Brief, Schulfoto, Schultasche – Platz für eigene Fotos). Die alten Fund-SVGs bleiben im Ordner, weil
   gespeicherte Live-Quizze sie nennen können. Lascaux und Chauvet sind geschlossen: Fotos „aus der Höhle“ zeigen fast immer
   Nachbildungen – nie als Quelle verwenden.
   **Lernpfad** (Etappe 4, v88, `"pfad": true` im Kopf): statt Kacheln eine Kette von Stationen in der Reihenfolge der Datei.
   Eine Station geht erst auf, wenn alle davor geschafft sind (Bestwert im Lernstand ≥ `schwelle`, sonst 70 %). **Checkpoints**
   (`"checkpoint": true` an einer Mix-Stufe, ohne `aus` = alle Stationen davor, Runde 10, Schwelle 80 %) sind große
   Wiederholungen. `"abschnitt"` setzt eine Überschrift, `"extra": true` stellt eine Stufe als Kachel über den Pfad (Ritual, mit
   `nurGeuebt`). Von der Lehrkraft gesperrte Stationen zeigen nur „Station n · wartet auf deine Lehrkraft“ (kein Titel).
   Mit Admin-Anmeldung auf dem Gerät gilt die Kette nicht (Vorschau). Pfad-Runden haben mindestens 5 Aufgaben – darunter
   speichert der Pass keinen Lernstand. Fortschritt = vorhandener Lernstand, nichts wird zurückgesetzt.
   **Nur mit Foto** (`"nurMitFoto": true`): Aufgaben ohne jpg/png/webp (gezeichnete SVG, reine Texte) kommen nicht dran,
   Stufen ohne Foto fallen weg (pruefen.py: gelber Hinweis). Sie bleiben in der Datei, bis es Fotos gibt.
   **Ägypten** (v88): Stationen Nil und Felder, Pyramiden, Pharao (Anlass Quellenkritik), Leben nach dem Tod, Schrift und
   Schreiber, Alltag – jede `"gesperrt": true`, freischalten nach der Stunde (Unterricht → 🔓). „Ganzer Fall: Ägypten“: jeder
   Fall hängt mit `"nach"` an seiner Station. Fotos: Grab des Sennedjem (Original) und Kopie von 1922 (Met), Meketre-Modelle,
   Uschebti, Kanope, Stele (alle Met, CC0), Hunefer-Papyrus, Ramses-Relief, Gizeh; Darstellungen: Langhaus-Nachbau,
   Gemälde von Charles R. Knight (1911, 1920), Gizeh-3D-Modell. Reihenfolge der Kette: Steinzeit → Ägypten I → Quellenkritik
   → Ägypten II → Fall. Passt sie nicht zu den Stunden, Stufen in der Datei umstellen.
   **Quellenkritik** (Etappe 3, v87): Karte 4 (lila, „Kann ich der Quelle trauen?“ mit den Hilfsfragen) in „So geht's“ und im
   Fall – ein Fall mit `{ "nr": 4, … }` in `karten` zeigt sie (je Fall einschaltbar). Bausteine `gpg.5.quellen.echt` (Original,
   Nachbildung, Fälschung), `.zeitfehler` (markieren, auch mit Bild `q-hoehle-faelschung.svg`), `.glauben` (zwei Körbe) und
   `.fall-kritik` (vier Fälle aus Großelternzeit und Museum). Alle vier stehen in `config.json` → `freigaben` auf `{ "alle": "zu" }`
   und gehen über Inhalte → 🔐 Freigaben auf („✅ frei“). Mix-Stufen nehmen nur freigegebene Stufen (`typen.js`), darum kommt
   die Kritik erst nach der Freigabe ins Detektiv-Ritual.
   Plan: Claude-Docs „Konzept: Geschichte-Apps und Quellen-Werkstatt“ und „Aktionsplan: Quellen-Detektiv“. Geübt wird nur mit
   Quellen aus Zeiten, die schon dran waren – Ägypten- und Römer-Quellen erst nach der jeweiligen Stunde (Freigaben).
2. **Katalog:** Thema mit `quelle: { "app": "apps/typen/uebung.html", "parameter": "inhalt=<Themen-ID>" }` und allen
   Stufen eintragen, mit `lehrplan`, `dauer`, `einsatz`.
3. **Admin:** neue App mit Datei `apps/typen/uebung.html?inhalt=<Themen-ID>`.
4. `python3 werkzeuge/pruefen.py` prüft jede Inhaltsdatei gegen ihren Typ, gegen den Katalog und die Einträge in
   config.json. Neue Inhaltsdateien zusätzlich in `sw.js` → `NACHLADEN` eintragen (offline).

**Was jeder Inhalt automatisch hat:** Stufenwahl, Rückmeldung mit Erklärung, Meisterschaft (⭐), Freigabe (erscheint
selbst im Admin unter Inhalte → 🔐 Freigaben), Wiederholung, Fehler-Training, Infokarte, Dorf-Aufträge, Gruppen-Auswertung.

- **Technik:** `apps/typen/uebung.html?inhalt=ID` → `gemeinsam/typen.js` (`LernTypen`) lädt die Inhaltsdatei und den
  Typ (`LW.laden('gemeinsam/typen/<typ>.js')`) und startet `LernUeben.start`. Typen nutzen die Aufgabenart `eigen` des
  Übungs-Rahmens (zeichnen ihre Bedienung selbst) bzw. `wahl`/`zahl`. Neuer Typ = neue Datei in `gemeinsam/typen/`
  + Name in `NAMEN` in typen.js + Prüfung in pruefen.py (Abschnitt 12).
- **Inhalte von Claude erzeugen lassen:** Vorlage `werkzeuge/INHALT-PROMPT.md`.
- **Längeneinheiten** (`apps/mathe/laengeneinheiten.html`) läuft seit Okt. 2026 auf dem Übungs-Rahmen wie Kopfrechnen:
  Stufen in `daten/kopfrechnen.json` → `apps.laengen` (Benachbarte Einheiten, Größere Sprünge, Gemischte Angaben,
  Rechnen mit Längen, Vergleichen, Profi), Aufgaben aus `generatoren-mathe.js` (`laenge-…`). Dateiname unverändert,
  Ergebnisse und Sterne der alten App zählen weiter.
- **Entfernt (Okt. 2026):** „Regeln in unserer Gesellschaft“ (`apps/gpg/regeln-sortierer-gpg.html`, Datei und
  config.json). Die Themen-ID `gpg.5.regeln` bleibt im Katalog reserviert (ohne Quelle).
- **Länder-Finder** bleibt eigener Typ (Karte antippen) und ist an den Rahmen angeschlossen: Modi = Stufen
  `gpg.6.laender.europa` / `.bundeslaender` (Freigabe mit 🔒, Ergebnis mit Themen-ID).

## Lernwege (bis v102, entfernt)

Die Lernwege (`apps/typen/lernweg.html`, `daten/lernwege/`, Admin-Reiter „🗺️ Lernwege“) sind im **Laufzettel des English Journey**
aufgegangen – siehe „Lernweg im English Journey“ unten. Beim ersten Öffnen des Journey übernimmt jedes iPad seine alten Haken einmal aus
`lernwelt-lernweg` in den Pass. Alte Links auf `lernweg.html` leitet `404.html` zum Journey um. Die Katalog-IDs `en.6.lernweg-u1`/`-u2`
bleiben reserviert (ohne Quelle). `LernFreigabe.zugeteilt` bleibt (Journey: „Unit öffnen“), `LernSync.lernwegMelden` wird mit der
Klassen-Übersicht im Admin (Etappe 6) verallgemeinert.

## English Journey Year 6 (Highlight 6, v90)

Lernweg durch das Englischbuch Highlight 6 (Klasse 6, Units 1–5): Wörter → Grammatik → Wörter → Grammatik → Anwenden → Finale.
Plan: Claude-Doc „Aktionsplan: English Journey (Klasse 6, Highlight 6)“. Etappe 1+2 (v90): Gerüst und Inhalte Unit 1–2;
Etappe 3 (v91): 3D-Weg als Prototyp mit dem Ort von Unit 1. Etappe 4 (v93): alle fünf Orte, Inhalte Unit 3–5, Postkarten, Brücken.

- **Seite:** `apps/englisch/english-journey.html` (Lern-App, keine Spielsperre; zählt selbst keine Runden – die Übungen tun das).
  Lädt Weg (`daten/journey6.json`), Pass, Freigabe und Katalog; Unit-Wahl U1–U5, Stand „⭐ gemeistert / Stationen“, Karte je Station im
  Postkarten-Look (Start, Grund für 🔒: Lehrkraft oder fehlende Vorgänger mit Sprung dorthin, „wird gebaut“), Postkarte nach dem Finale.
  Mit Admin-Anmeldung: Vorschau, alles offen. Orte ohne 3D (Unit 2–5) und Geräte ohne WebGL zeigen die Stationen als Liste.
- **3D:** `gemeinsam/journey-welt.js` (`LernJourneyWelt`), three.js aus `vendor/` über `avatar3d.js` wie RUN!, eigene Pass-Figur über
  `LernAvatar.figur()`. Orte „hafen“ (Unit 1, Plymouth: Kai, Fischmarkt, Hafencafé, Kran, Bootssteg, Schule, Smeaton's Tower, Boote, Möwen),
  „strasse“ (Unit 2: Bushaltestelle, Supermarkt, Hundeheim, Ampel, Frisör, Park, Straßenfest), „sport“ (Unit 3: Imbiss, Sportplatz,
  Arztpraxis, Apotheke, Marktstand, Tribüne, Laufbahn, Teich), „stadt“ (Unit 4: Kiosk, Schaufenster, Kino, Kaufhaus, Charity Shop,
  Rathausuhr, Café, Brunnen) und „moor“ (Unit 5: Parkplatz, Wetterstation, Wegweiser, Holzbrücke über dem Fluss, Infotafel, Steinkreuz,
  Bahnhof mit Zug, Tor mit Fahne, Ponys). Am Ende jedes Wegs ein Steintor zum nächsten Ort: Schranke zu, bis das Finale gemeistert ist,
  dann offen (Antippen → die Figur läuft hin → „Über die Brücke“). Station antippen → die Figur läuft auf dem Weg hin, Kamera folgt weich → Karte mit
  „▶ Los geht's“ (Direktstart `?stufe=`). Zustände: zu (grauer Sockel, 🔒 am Schild), offen (Leuchtring, 👉 nächstes Ziel mit Pfeil),
  gemeistert (goldener Sockel, Flagge); jedes Wahrzeichen bleibt grau, bis seine Station gemeistert ist (der Ort füllt sich).
  Ziehen verschiebt die Sicht. Neuer Ort = Eintrag in `SZENEN` (Boden, Wahrzeichen) + `LAYOUT` + Name in `ORTE_3D` der Seite.
  **Plätze nach ID (v100):** `LAYOUT` in journey-welt.js ordnet jedem Ort die Stations-IDs zu (`reihe` in Weg-Reihenfolge, `alt` =
  Reihenfolge der Wahrzeichen-Liste bis v99, `neu` = Wahrzeichen neuer Stationen, optional `z`/`seite`/`zEnde`/`zFest`) und verteilt die
  Plätze im Abstand von 12 mittig um x = 0. Bäume, Felsen und Ponys weichen den Plätzen aus (`imWeg`); Häuserlücke vor der Schule,
  Hoe-Hügel (Unit 1) und Fluss mit Holzbrücke (Unit 5) richten sich nach ihren Stationen. Neue Station = Eintrag in journey6.json +
  ID in `reihe` + Wahrzeichen in `neu` (ohne Eintrag: gleichmäßig verteilt, ohne Wahrzeichen).
- **Zurück zum Weg:** Vor dem Start merkt sich die Seite ihre Adresse mit `#u=…&s=…&m=0|1` im vorhandenen Schlüssel
  `lernwelt-lernweg-zurueck` (sessionStorage, kein neuer Schlüssel); `lernweg-zurueck.js` zeigt dann „🧭 Zurück zum Weg“ (nach der Runde
  golden). Zurück steht die Figur an derselben Station; ist sie neu gemeistert (`m=0`), jubelt die Figur (Konfetti), nach dem Finale
  kommt die Postkarte.
- **iPad:** zusammengeführte Geometrie mit Vertex-Farben (~50 Draw Calls, ~21 000 Dreiecke; `welt.info()` in der Konsole), DPR ≤ 1,5,
  kein Post-Processing, Schattenkarte nur neu bei Bewegung der Figur, volle Bildrate nur bei Bewegung, sonst ~15 Bilder/s für Wasser
  und Wolken; „Bewegung reduzieren“ → kein Laufen (Sprung), keine Umgebungsbewegung, Zeichnen nur bei Änderungen.

- **daten/journey6.json:** `units` → `stationen` mit `id`, `art` (`woerter` · `grammatik` · `anwenden` · `finale`), `thema`
  (Katalog-ID, deren Meisterschaft zählt), `titel`, `ort` (Platz im Ort der Unit), `braucht` (Liste von Station-IDs), optional
  `start` (Stufe, mit der die Übung direkt beginnt – z. B. Thema `en.5.simple-past`, Start `en.5.simple-past.mix`, damit alte
  Erfolge aus allen Stufen zählen). Je Unit: `thema` (Unit der Vokabeln, sperrt die ganze Unit), `ort`, `szene`, `postkarte`,
  optional `bewohner` (Sätze von Figuren, z. B. „Have you ever been to …?“ in Unit 5).
- **Regeln:** kein eigener Spielstand und kein neuer Speicher-Schlüssel – der Weg liest nur die Meisterschaft aus dem Pass
  (2 Runden ≥ 70 %, `LernPass.themaStand(id).frei`). Eine Station ist offen, wenn die Lehrkraft Unit-Thema **und** `thema`
  freigegeben hat (Freigaben, wird immer zuerst geprüft) **und** alle Stationen aus `braucht` gemeistert sind. Wörter-Stationen
  hängen aneinander, jede Grammatik-Station an ihrer Wörter-Station davor, das Finale an allen Stationen der Unit, und die erste
  Station einer Unit am Finale der Unit davor („Brücke zum nächsten Ort“). Stationen, deren `thema` noch keine App hat, zeigen „wird gebaut“ und zählen nicht für das Finale (seit v94 haben alle Stationen eine App).
  Eine spätere Sperre nimmt nichts weg: Gemeistertes bleibt gemeistert.
- **Unit öffnen (v101):** Steht das Unit-Thema (`en.6.vok.uN`) in den Freigaben ausdrücklich auf `offen` oder auf einem
  erreichten Datum (`LernFreigabe.zugeteilt`), zählen Vorgänger aus anderen Units nicht – die Unit beginnt auch ohne das Finale
  davor; die Brücke am Ende des Orts davor ist offen („Deine Lehrkraft hat den nächsten Ort schon geöffnet …“). Innerhalb der
  Unit bleibt die Reihenfolge, die Stationen davor bleiben zum Nachholen offen. Admin: Freigaben → Unit-Chip →
  „🧭 Journey: Unit öffnen“ (schreibt `freigaben[<Unit-Thema>][wer] = 'offen'`, auch wenn die Unit ohnehin frei ist; Chip mit 🧭).
- **Wörter:** Theme-Stufen im Katalog unter `en.6.vok` (`en.6.vok.u1.theme1` …, ohne `inhalt`). Der Vokabeltrainer startet sie direkt
  (`vokabeltrainer.html?klasse=6&stufe=en.6.vok.u1.theme1`) und meldet in Quiz, Fill in und Scramble zusätzlich die Theme-ID
  (`thema: [Unit, Theme]`, Lernstand auch unter der Theme-ID). Die Unit-ID bleibt an erster Stelle – Lernwege zählen weiter danach.
  Gesperrte Themes zeigen 🔒. Admin → Freigaben: je Unit eine eigene Reihe „(Themes)“.
- **Grammatik Unit 1–2** (Baukasten, Sätze aus den Wörtern der Unit): `en.6.simple-past` (didn't, Fragen mit Fragewort,
  Did …? + Kurzantworten), `en.6.was-were`, `en.6.objektpronomen`, `en.6.there-is` (mit some/any), `en.6.plural`,
  `en.6.can-mustnt`; Finale `en.6.unit-check` (Postkarte aus Plymouth, Revision 1 als Mix aus Unit 1 + 2). Die Stationen starten die
  Mix-Stufe bzw. die passende Stufe direkt.
- **Ausbau v100 (60 Stationen):** Alle Wortschatz-Abschnitte von Highlight 6 sind jetzt Wörter-Stationen (Story, Focus on language,
  Skills training, Weitere Wörter, fehlende Themes). Kleine Abschnitte hängen an einer Nachbar-Station: `mit` (Liste von Abschnitten
  derselben Vokabel-Unit) – der Vokabeltrainer startet dann mit `&mit=…` alle Wörter zusammen, gemeldet und gemeistert wird `thema`
  (z. B. `u4-theme1` mit Grundwortschatz und Theme 2, `u1-story` mit Focus on language). Neue Grammatik-Stationen: `en.6.linking-words`
  (Unit 1: and/but/so/because, First/Then/After that/Finally, Sätze verbinden, Fehler finden) und `en.6.praepositionen` (Unit 3: Ort,
  neu opposite/near/above). Aufgestockt: `en.6.steigerung.vergleiche` und `en.6.future.will` (je 24–26 Aufgaben). Bestehende
  Stationen behalten ID, Thema und Voraussetzungen; nur die Finales brauchen die neuen Stationen dazu – Gemeistertes bleibt gemeistert.
- **Grammatik Unit 3–5** (Etappe 4, Sätze aus den Wörtern der Unit): `en.6.should` (rat · regeln), `en.6.much-many`, `en.6.good-better-best`,
  `en.6.superlativ`, `en.6.have-to`, `en.6.zeitangaben`, `en.6.simple-past-story`, `en.6.will-meinung`, `en.6.wortstellung`; Wiederholungen
  über bestehende IDs (`en.5.present-progressive`, `en.6.steigerung.vergleiche`, `en.6.future.will`). Finale `en.6.revision`
  (Postkarte vom Sportplatz, Revision 2 als Mix aus Unit 3 + 4, Postkarte aus Dartmoor).
- **Anwenden-Stationen** (Etappe 5, v94): `apps/englisch/journey-anwenden.html` auf dem Übungs-Rahmen (`ueben.js`, Aufgabenart `eigen`),
  Stufen `en.6.anwenden.u1`–`u5`, Direktstart `?stufe=` vom Weg, nicht auf der Startseite (pruefen.py `NUR_UEBER_LINK`). Die Sprache entscheidet,
  was passiert: **u1** Berry's holiday blog (Absätze nach Wochentagen ordnen, mit and/but/so/because verbinden, Präposition zum Foto – der Blog
  wächst; 3 Blogs), **u2** Den Weg beschreiben (Wegbeschreibung aus „Go along the street. / Turn left. / Turn right.“ bauen → die Figur läuft genau
  so; oder lesen und antippen, wo man ankommt), **u3** Was passiert im Park? (Person über present progressive + next to/behind/in front of finden,
  mit Ablenkern gleicher Person/Tätigkeit), **u4** Shops vergleichen (cheapest, best, nearest, cheaper than … but better than … – genau ein Laden
  passt), **u5** Klassenfahrt planen (Wettervorhersage und Bahnhofsdurchsage 🔊 bestimmen Tag und Gleis, Packliste; ohne englische Stimme gleich als Text).
  Szenen in HTML/SVG, ohne WebGL. Neue Bausteine: Daten oben in der Datei (BLOGS, ORTE2, TUN, LAEDEN, WETTER, PACKEN).
- **Anbindung** (Etappe 6, v95): Die Regeln für die Stationen stehen in `gemeinsam/journey-kern.js` (`LernJourney.berechne`, `naechste`) –
  eine Quelle für den Weg und die Startseite. **„Heute für dich“** zeigt die Karte „🧭 Nächste Station: …“ (erste offene Station in
  Buch-Reihenfolge, Link `english-journey.html#u=…&s=…`), sobald die Journey für das Kind sichtbar ist (in `config.json` nicht versteckt,
  passende Klasse); journey-kern.js wird dafür erst bei Bedarf geladen. **Nebel:** Ist bei einer gemeisterten Station eine Wiederholung fällig
  (`LernWiederholung.faellig()`, 7/21/60 Tage – auch eine Stufe unter ihrem Thema), ziehen Wolken über die Station, das Schild sagt
  „🌫️ Zeit zum Wiederholen“, die Karte bietet „🌫️ Wiederholen“. Nach einer Runde verzieht sich der Nebel (Rücksprung mit `&n=1` → „✨ Die Station
  glänzt wieder!“). Gemeistert bleibt gemeistert – Nebel nimmt nichts weg. **Sich füllende Orte:** Neben jeder gemeisterten Wörter-Station steht ein
  Holzschild mit drei Wörtern aus der Unit (`daten/vokabeln6.json`). Kein neuer Speicher-Schlüssel, Sync und Worker unverändert.
- **pruefen.py (Regel 22):** jede Station hat gültige `id`/`art`, `thema` und `start` stehen im Katalog (Baukasten-Stufen auch in der
  Inhaltsdatei), jeder Vorgänger existiert, keine Schleife, das Finale braucht alle Stationen seiner Unit.

### Lernweg im English Journey (ab v101)

Der English Journey wird der einzige Weg durch Highlight 6: Buchseiten, Hefteinträge, Übungen fürs Übungsheft und Apps hängen dort
zusammen. Die Lernweg-Seite (`apps/typen/lernweg.html`) geht darin auf und wird in Etappe 3 gelöscht. Plan: Claude-Doc
„Aktionsplan: Lernweg im English Journey“. **Etappe 1 (v101): Format und Gerüst** – nur Daten und Prüfung. Unit 1–2 sind nach der Übergabe
„Inhalte Englisch 6“ (29.10.2026) gegliedert: Abschnitte wie im Buch (Lead-in, Theme 1/2, Story, Focus, Skills, Finale), Buchaufgaben mit
Niveau (★ alle · ★★ Standard und Profi · ★★★ Profi), Hören macht die Lehrkraft im Unterricht (steht nicht im Weg). **Etappe 2 (v102): Laufzettel im Weg**
**Etappe 3 (v103): Übernahme und Umstieg** – der Laufzettel ersetzt die Lernwege (siehe unten: Übernahme, Freigabe im Admin, Startseite).
**Etappe 4 (v105): Verzahnung** – die Kinder sehen selbst, was zusammengehört:

- **Eine Kennung überall:** „📒 HE 4 · Titel“ am Hefteintrag, „📒 Nutze HE 4“ an jeder Übung des Abschnitts, „📒 HE 4 zuerst“ (Schild) an den
  App-Schritten, bis der Hefteintrag erledigt ist – empfehlen, nicht sperren. Ohne vergebene Nummer heißt es „Hefteintrag“.
- **Stationskarte im Weg** (3D und Liste): „📖 S. 36 · 📒 HE 5“, Schild „HE 5 zuerst“ und Knopf zum Abschnitt im Laufzettel – nur, wenn der
  Abschnitt für das Gerät freigegeben ist (`LernJourneyWeg.bezug`, das Modul lädt beim Öffnen des Journey mit).
- **In den Apps** (`gemeinsam/lernweg-zurueck.js`, nur wenn aus dem Journey geöffnet): Knopf „📒 HE 4“ unter „Zurück zum Weg“ zeigt den
  Hefteintrag groß mit der Buchaufgabe darunter. **Rückverweis:** nach einer Runde unter 70 % „Schau nochmal in 📒 HE 4 und mach 📖 S. 34 Ü 1b“.
  Station → Abschnitt über `#s=`, Zusatz-Apps über `#w=`; bei „Zum Schluss“ (Finale) alle freigegebenen Hefteinträge der Unit.
- **Buchleiste** über dem Laufzettel: die Seiten der Unit je Abschnitt (grün fertig, gold „du bist gerade hier“, blau frei, grau noch zu).
- **Finale mit Brücken:** jeder Kann-Satz zeigt Hefteintrag, Buchseite, App und Abschnitt; bei 😟/😐 hervorgehoben („👉 Schau hier nach“).
- Grammatik-Stationen ohne eigenen Hefteintrag (U1 was/were) führen zur Buchseite; ein HE kommt nur, wenn er im Heft steht.
**Etappe 6 (v108): Admin-Modul Inhalte → 🧭 English Journey** (`gemeinsam/admin/module/inhalte-journey.js`):

- **📋 Übersicht** je Unit: Abschnitt, Buchseiten, Hefteintrag (HE-Nr.), Übungen (Buch/eigene), Apps, frei für, Klassenstand, Lückenprüfung
  (Übung ohne Lösung, keine Buchseiten, HE in Wahl, Thema fehlt, Seiten überschneiden sich, Stationen ohne Abschnitt); „frei bis hier …“ je
  Gruppe/Klasse über `LWAdmin.laufzettelFreigeben` (in `module/gruppen-laufzettel.js`, vergibt die HE-Nummern); 👀 Vorschau als Kind.
- **✏️ Bearbeiten** ohne JSON: Abschnitte anlegen/ordnen/ändern (nicht löschen), Schritte anlegen/ordnen/löschen/ändern; Hefteintrag mit
  `*grün*`/`**fett**` (Knöpfe) und Live-Vorschau (`LernJourneyWeg.papierHTML`); eigene Übung je Typ mit Lösung (Liste oder Mustertext);
  App-Station (eine je Abschnitt), Zusatz-App (Katalog-Thema), Kann-Sätze. Gespeichert über `LWAdmin.dateien` (beide Dateien, ein Commit);
  der Worker prüft mit `dateienPruefeJourney` / `dateienPruefeBausteine` in `cloudflare/dateien.js` (Stationen unverändert, Abschnitt- und
  Baustein-IDs bleiben, IDs eindeutig, HE nur in Pflicht-Abschnitten). Vorher prüft der Editor dieselben harten Regeln.
- **👥 Klasse:** jedes iPad mit Sicherungskarte meldet einmal (Merker `m`/`f`/`r` am Lernstand `jw:…`): `jw:<ID>` erledigt, `jw:<Abschnitt>:f<Niveau>`
  fertig, `jw:<Hefteintrag>:r` Rückverweis unter 70 % – über `LernSync.lernwegMelden` (Muster erweitert) in die Gruppenauswertung; der Admin
  liest `/sync/admin/statistik` (30 Wochen) und zeigt Summen je Abschnitt und „💡 Hier hakt es“ (≥ 3 Rückverweise).
- **📅 Schuljahr:** neues Schuljahr (config.journey.schuljahr) setzt `bis`, `he`, `niveau` zurück; Inhalte bleiben.
- **🖨️ Drucken** (`gemeinsam/journey-druck.js`, `LernJourneyDruck`): Lösungsheft je Unit (Station und Buchseiten je Abschnitt, eigene Übungen
  mit Lösung, Buchaufgaben mit Platz für die Lehrerband-Kopie – die Lösungen der Buchaufgaben stehen bewusst nicht in der App), Papier-Laufzettel,
  Hefteinträge.
- `daten/journey6.json` und `daten/journey/bausteine-en6.json` sind damit **admin-gepflegt** (pruefen.py Regel 19).

- **Unit 2 (v107):** eigene kurze Hefteinträge für some/any (Lead-in) und can/mustn't; HE-Nummern fortlaufend ab Unit 1 (HE 4 some/any,
  5 Fragen im simple past, 6 Plural, 7 can/mustn't, 8 Nach dem Weg fragen). „Telling the way“ ist Pflicht, „A festival“ freiwilliges Extra
  (`wahlAnzahl: 0` = Wahlabschnitte zählen nicht). **Hefteinträge nur in Pflicht-Abschnitten** (pruefen.py rot), weil das Finale auf jeden
  freigegebenen Hefteintrag wartet. Die Arbeitsblätter „am Pult holen“ sind in Unit 1 und 2 gestrichen. Lösungen der Buchaufgaben stehen
  nicht in der App – sie liegen im Lösungsheft aus (Druckansicht im Admin, Etappe 6).

**Etappe 5 (v106): alles in den Stationen, Heft vor dem Finale** – Laufzettel und Stationen sind eins (für Geräte mit Laufzettel-Freigabe):

- **Station antippen** (3D-Ort) → die Figur läuft hin → **Seitenleiste** mit dem ganzen Abschnitt: Materialleiste, Niveau, 📒 Hefteintrag, ✏️ Übungen,
  🎮 App (rechts, auf schmalen Geräten von unten; `LernJourneyWeg.zeige(…, { panel: true, schliessen })`). Auch an gesperrten Stationen:
  Hefteintrag und Übungen gehen schon, die App sagt, was davor fehlt. Abschnitte ohne eigene App-Station (z. B. Mediation, Brief) stehen
  „📍 Auch an diesem Platz“ an der Station davor (`platz` im Abschnitt setzt den Platz ausdrücklich).
- **Tafel und Werkbank** an der Station (`journey-welt.js`, `heft: { tafel, werkbank }` aus `LernJourneyWeg.plaetze`): Tafel = Hefteintrag,
  Werkbank = Übungen, goldener Stempel, wenn erledigt; roter Stift, solange Übungen offen sind. Alle zusammen ein Mesh (+1 Draw Call).
- **„☰ Liste“ ist der Laufzettel** (Abschnitte mit ihren Stationen, Buchleiste, Wahlstationen, „Zum Schluss“, darunter Bewohner und Brücke).
  Der eigene Laufzettel-Knopf entfällt. Geräte ohne Freigabe und Units ohne Abschnitte zeigen die bisherige Stationsliste.
- **Heft vor dem Finale** (`LernJourney.heftFehlt`, `berechne` → `zustand 'zu', grund 'heft', heft: [Baustein-IDs]`): Das Finale einer Unit öffnet
  sich erst, wenn alle für das Gerät freigegebenen Hefteinträge der Unit auf „steht in meinem Heft“ stehen; die Brücke zum nächsten Ort
  ebenso (eine von der Lehrkraft geöffnete Unit bleibt offen). Karte, Laufzettel und Finale-Schritt zeigen, welche HE fehlen. Ohne
  Laufzettel-Freigabe und mit Admin-Anmeldung keine Sperre; Gemeistertes bleibt gemeistert.

- **Laufzettel** (`gemeinsam/journey-lernweg.js`, `LernJourneyWeg`; seit Etappe 5 als „☰ Liste“ und Seitenleiste der Stationen): Abschnitte
  der Unit mit Fortschritt und Symbolen je Schritt, darunter Wahlstationen und „Zum Schluss“. Ein Abschnitt zeigt die Materialleiste (📖 Buch S. …
  · 📒 Heft · ✏️ Übungsheft · 📘 Vokabelheft · 👥 Partner), die Niveau-Wahl (★/★★/★★★, Standard vorgewählt, je Abschnitt), Merkzeilen und die
  Schritte als Karten: **Hefteintrag** im Heft-Schema (mit „🖥️ Groß zeigen“ für den Beamer, Haken „Steht in meinem Heft“), **Buchaufgabe**
  („📖 Buch S. 34 Ü 1b“ + Auftrag, Haken „Ins Übungsheft geschrieben“), **eigene Übung** (Aufgabe wie im alten Lernweg → „Ins Übungsheft
  geschrieben“ → Lösung klappt auf → „Verbessert – fertig“), **App** (Station: hakt sich ab, wenn sie im Pass gemeistert ist; Thema: wenn
  `ziel.runden` Runden ≥ `ziel.prozent` im Lernstand stehen; „▶ Los geht's“ mit Rücksprung `#u=…&w=<Abschnitt>`), Lesen/Vokabelheft/Partner/Extra
  mit Haken (Extra zählt nicht). Im Finale „🎯 Fit für die Probe?“ mit Smileys und Sprung zum Abschnitt bei 😟/😐; mit `zieleVorher` vorher
  „Meine Ziele“. **📒 Mein Heft** (Heft-Spiegel): alle sichtbaren Hefteinträge des Schuljahres der Reihe nach, erledigte mit ✅.
- **Speicher:** nur im Pass über `LernPass.wegMerken(id, { e | nv | s | v })` als Lernstand `jw:<ID>` (Hefteintrag: Baustein-ID, sonst Schritt-ID;
  Niveau: Abschnitt-ID; Kann-Satz: Baustein-ID). Ohne Runden und ohne `f` – zählt nie für XP, Sterne, „Meine Themen“ oder Wiederholungen,
  reist aber mit der Sicherungskarte. Kein neuer Speicher-Schlüssel.
- **Sichtbarkeit:** `LernFreigabe.journey('journey6')` liefert `config.journey.wege.journey6`. Es gilt der erste `bis`-Eintrag für das Gerät
  (Gruppe vor Klasse vor „alle“): sichtbar sind alle Abschnitte bis einschließlich diesem, quer über die Units. Ohne Eintrag sieht das Gerät
  keinen Laufzettel (bisherige Stationsliste) und kein Banner; mit Admin-Anmeldung immer alles. HE-Nummern aus `he` (ohne Nummer steht „Hefteintrag“).
- **Freigeben (Admin → Gruppen → 📒 Laufzettel, `module/gruppen-laufzettel.js`):** je Gruppe, Klasse oder „Alle“ „frei bis“ einen Abschnitt
  wählen; dabei bekommen die neu sichtbaren Hefteinträge ihre HE-Nummer, fortlaufend in Weg-Reihenfolge (vergebene bleiben fest), und
  `schuljahr` wird gesetzt. Daneben je Zeile das **Mindestniveau** (`niveau: { wer: 2|3 }`): die Kinder wählen ★/★★/★★★ weiter selbst,
  aber nicht darunter (gleicher Vorrang). Stand v103: die zwei Gruppen mit dem alten Lernweg Unit 1 haben „frei bis Finale Unit 1“, HE 1–3.
- **Abschnitt-Kette (v109):** innerhalb einer Unit öffnet sich ein Pflicht-Abschnitt erst, wenn die Pflicht-Abschnitte davor fertig sind
  (Liste und Station zeigen 🔒 „Erst „…“ fertig machen“ mit Sprung dorthin; `LernJourneyWeg.sperre`). Je Gruppe/Klasse im Admin unter
  Gruppen → 📒 Laufzettel wählbar (`reihenfolge: { wer: 'frei'|'schritt'|'streng' }`, gleicher Vorrang): **Schritt für Schritt** (Standard,
  ohne Eintrag) = alle Schritte außer Apps und Extras abgehakt, **streng** = auch die Apps, **frei** = keine Kette. Wahl-Abschnitte sind nie
  gesperrt, mit Admin-Anmeldung keine Sperre.
- **Vorschau statt Schloss (v134):** Ein noch gesperrter Abschnitt zeigt trotzdem alle Aufgaben (im Laufzettel 👀 „Schon ansehen · abhaken
  nach …“). Lesen und offene Apps gehen; nur die Haken warten („🔒 Abhaken, sobald … fertig ist“). Oben steht, welche Haken im Abschnitt
  davor noch fehlen, mit Sprung dorthin. Die Stationskarte im 3D-Ort startet eine offene App immer und nennt nur die fehlenden Haken.
- **Eine Reihenfolge für Weg und Laufzettel (v134):** Die Stationen jeder Unit stehen in `journey6.json` (und damit im 3D-Ort, `LAYOUT.reihe`
  in `journey-welt.js`) in der Reihenfolge der Laufzettel-Abschnitte. „braucht“ folgt daraus: eine Station braucht die Stationen des
  vorigen Pflicht-Abschnitts mit Stationen (Wahl-Abschnitte zählen nicht), die Stationen des ersten Abschnitts die Brücke aus der Unit davor,
  das Finale alle Stationen. IDs blieben gleich – gemeisterte Stationen bleiben gemeistert; Stationen können jetzt später aufgehen als vorher.
  Neue Station im Journey-Editor: an der Stelle ihres Abschnitts einsortieren.
- **Ein Hefteintrag, mehrere Stationen (v111):** Hat ein Abschnitt mehrere App-Stationen, gehört der Hefteintrag zur ersten
  (Schild „📒 HE 9 zuerst“ in Karte und Laufzettel). Weitere Stationen zeigen nur „📒 Lies vorher noch einmal HE 9“ (`bezug().heHier === false`).
- **Bezug zum Hefteintrag (v112):** Übungen und App-Schritte ohne Bezug zum Hefteintrag des Abschnitts (reine Wortschatz-Übungen,
  Vokabel-Stationen, Leseverständnis) tragen `"he": false` – dann kein „📒 Nutze HE …“, kein „HE … zuerst“ und kein HE in Karte und
  Hilfe-Knopf; „zuerst“ trägt die erste Station *mit* Bezug. Im Admin-Editor: Häkchen „📒 gehört zum Hefteintrag des Abschnitts“.
  Faustregel beim Anlegen: dieselbe Übung nicht zweimal als Pflicht (Station und Lernwelt-App mit gleichem Inhalt → die App als Extra).
- **Übernahme (einmal je iPad, `LernJourneyWeg.uebernehmen`):** beim Öffnen des Journey werden die Haken aus `lernwelt-lernweg` über die
  `alt`-Schlüssel der Schritte übernommen; eine kontrollierte alte Station zählt alle ihre Schritte als erledigt; Niveau je Station → Niveau
  des Abschnitts; „Fit für die Probe?“ (`p`) und „vorher“ (`v`) → Kann-Sätze in derselben Reihenfolge. Danach `_journey` im alten Speicher.
- **Startseite:** Banner „📒 Mein Laufzettel“ (Fortschritt der aktuellen Unit, „Weiter mit …“) statt „🧭 Mein Lernweg“, Rechnung aus
  `LernJourneyWeg.stand`; die Dateien laden erst, wenn für das Gerät etwas freigegeben ist. Den täglichen Auto-Start gibt es nicht mehr.
- **Lösungen:** `loesung` an der Übung – Liste (je Aufgabe eine Zeile, beim Sortieren je Spalte; pruefen.py prüft die Länge) oder Mustertext
  mit „Beispiel:“ und Prüfzeile bei Schreibaufgaben. Offen: die zwei „Right or wrong?“-Aufgaben zu den Buchgeschichten (Buchtext nötig).

- **daten/journey6.json** (erweitert): je Unit `abschnitte` in Heft-Reihenfolge, gegliedert wie das Buch. Ein Abschnitt hat `id`
  (`u1-a-…`), `titel`, optional `kurz`, `ico`, `buch: { von, bis }` (Buchseiten), `kompetenz`, `niveaus` (★/★★/★★★), `wahl`, `schluss`,
  `merk` (Merkzeilen), `platz` (Station, an der Tafel und Werkbank im 3D-Ort stehen; sonst die erste App) und `schritte`
  (die Stationen des Abschnitts). Schritt: `id`, `art` und je nach Art:
  - `hefteintrag` – `baustein` (Hefteintrag aus den Bausteinen), optional `wiederholen: true` („noch einmal lesen“)
  - `uebung` – Buchaufgabe mit `buch: { seite, bis?, uebung }` und `text` (nur der Arbeitsauftrag; „Buch S. 34 Ü 1b: …“ entsteht aus den
    Daten) **oder** eigene Aufgabe mit `baustein`
  - `app` – `station` (eine Station der Unit aus `stationen`, Wahrzeichen im 3D-Ort; jede Station höchstens in einem Abschnitt) **oder**
    `thema` (Katalog-ID) mit `ziel: { runden, prozent }` und `text` (zusätzliche Übung wie im alten Lernweg)
  - `lesen`, `vokabeln` (📘 Vokabelheft), `partner`, `hoeren`, `extra` – `text`, optional `buch`, bei `extra` optional `thema`
  - alle: optional `niveau: [1, 2]` (nur auf diesen Niveaus)
  Je Unit außerdem `kann` (Kann-Sätze fürs Finale: `{ baustein, abschnitt, imUnterricht? }`), optional `wahlAnzahl` und `zieleVorher` wie im alten Lernweg.
  Die `stationen` bleiben unverändert – Meisterschaft, Freigaben und 3D lesen weiter nur sie.
- **daten/journey/bausteine-en6.json:** `weg` (die journey-Datei) und `bausteine` mit fester `id`: `hefteintrag` (`titel`, `zeilen`
  `[[text, stil], …]` mit stil `g` = grün, `b` = fett, `merke`; `nurImHeft: true` = steht schon in den Heften, Inhalt fehlt noch;
  `entwurf: true` = mit dem echten Heft abgleichen),
  `uebung` (`typ` wie im alten Lernweg: `wahl` · `zuordnen` · `luecken` · `saetze` · `sortieren` · `schreiben` · `mediation` · `frei`, die
  Felder der Aufgabe, `loesung` zum Aufklappen) und `kann` (`teil`, `text`).
- **IDs:** Abschnitt-, Schritt- und Baustein-IDs sind zusammen eindeutig und werden nie umbenannt – Erledigtes kommt ab Etappe 2 als
  Lernstand `jw:<ID>` in den Pass (zählt nie für XP, Sterne, „Meine Themen“ oder Dorf). `alt` (an Unit, Abschnitt und Schritt) merkt sich
  Lernweg, alte Stationsnummer und alten Schritt-Schlüssel für die einmalige Übernahme der Häkchen aus `lernwelt-lernweg` (Etappe 3).
- **config.json → `journey`** (vom Admin gepflegt über Gruppen → 📒 Laufzettel, im Worker geprüft):
  `{ schuljahr: "2026/27", wege: { journey6: { bis: { <wer>: <Abschnitt-ID> }, he: { <Hefteintrag-ID>: Nr }, niveau: { <wer>: 1–3 }, reihenfolge: { <wer>: 'frei'|'schritt'|'streng' }, sperren: { <wer>: true } } } }`.
  `bis` = Freigabe bis einschließlich dieses Abschnitts je Gruppe/Klasse, `he` = HE-Nummern (fortlaufend durchs Schuljahr, bei der Freigabe
  vergeben, nie doppelt), `sperren` = 🚧 Schranke je Gruppe/Klasse (v119): der Weg endet mit der Unit des Abschnitts aus `bis` (für denselben wer) – Stationen danach `zu` (grund `schranke`), die Brücke bleibt zu, Gemeistertes bleibt (`LernJourney.schranke`). Ein Schuljahreswechsel setzt nur
  diesen Block neu. In den Heften stehen schon HE 1 `he-u1-simple-past`, HE 2 `he-u1-objektpronomen`, HE 3 `he-u1-linking-words`,
  HE 4 `he-u2-some-any`, HE 5 `he-u2-did-fragen`, HE 6 `he-u2-plural`, HE 7 `he-u2-can-mustnt`, HE 8 `he-u2-weg`; für Unit 3 vorgesehen
  HE 9 `he-u3-should`, HE 10 `he-u3-present-progressive`, HE 11 `he-u3-much-many`, HE 12 `he-u3-bild`.
- **Unit 3 (v109):** neun Abschnitte nach Highlight 6 S. 46–62 (Lead-in, Theme 1, Theme 2 mit HE should/shouldn't, Story, Present
  progressive, much/many/lots of, Dictionary skills, Ein Bild beschreiben, Finale); eigene Übungen mit Lösung, Kann-Sätze `kann-u3-1…9`.
  Listenings, Projekt und Unterrichtsteile stehen nicht im Laufzettel. Der Hefteintrag-Auftrag lautet überall „mit Farbe, den Merksatz mit Rot“.
- **Unit 4 und 5 (v110):** je zehn Abschnitte nach Highlight 6 S. 64–83 und S. 84–100 (Story Unit 5 mit beiden Teams, S. 108–109).
  HE 13 `he-u4-verabreden` (mit on/in/at), HE 14 `he-u4-comparison`, HE 15 `he-u4-superlative`, HE 16 `he-u4-have-to`, HE 17 `he-u5-will`,
  HE 18 `he-u5-wortstellung`, HE 19 `he-u5-postkarte`; Unit 5 Theme 2 zeigt HE 9 (should) zum Wiederholen. Kurzvortrag (S. 77) wird
  vorbereitet, gehalten im Unterricht. Finale Unit 4 = Test and check + Revision 2, Finale Unit 5 = Test and check + eigene Revision
  (Unit 4 und 5). Listenings, Viewing, Songs, Pronunciation, Your task und More practice stehen nicht im Laufzettel.
- **Umwandlung Unit 1–2 (Etappe 1, Skript mit den Lernwegen gelöscht):** aus den alten Lernweg-Dateien entstanden Abschnitte und Bausteine;
  die „So arbeitest du“-Regeln und Kontroll-Codes des Papier-Laufzettels entfielen.
- **pruefen.py (Regel 23):** Bausteine vorhanden und von der richtigen Art, Stationen und Themen vorhanden, Buchverweise im Format,
  IDs eindeutig; `config.journey`: HE-Nummern je Weg nicht doppelt (rot; dieselbe Regel prüft der Admin vor dem Veröffentlichen).
  Gelb: Abschnitte ohne Buchseiten, Übungen ohne Lösung, Kann-Sätze ohne Abschnitt, Hefteinträge nur im Heft, Stationen ohne Abschnitt.

## Live-Abfrage im Unterricht (v84)

Kurzes Klassen-Quiz für 2–10 Minuten (Einstieg, Zwischensicherung, Exit-Ticket). Plan: Claude-Doc „Aktionsplan: Live-Abfrage im Unterricht“.

- **Ablauf:** Admin → 🎓 Unterricht → **📊 Live-Abfrage** → vorbereitetes Quiz oder spontane Frage (🚦 Ampel, A–D, Wahr/Falsch,
  Ein Wort) starten. Der Beamer zeigt QR-Code und 6-stelligen Code (ohne 0/O, 1/I/L). Die Kinder scannen mit „📷 Scannen“
  oder tippen den Code auf `apps/typen/live.html` ein und antworten anonym. Phasen: warten → sammeln (Zähler „18 von 24“,
  Zeitlimit) → aufdecken (Verteilung; mit „Zweite Runde“ erst ohne Lösung, dann „Nochmal nach Partnergespräch“, Vergleich
  vorher/nachher, dann Lösung) → nächste Frage. Spontane Fragen lassen sich jederzeit anhängen; bei A–D/Wahr-Falsch ohne
  Lösung tippt die Lehrkraft beim Aufdecken die richtige Antwort an.
- **Fragetypen** (`gemeinsam/live-fragen.js`, `LernLive`): Auswahl, Wahr/Falsch, Zahl (Zifferntastatur aus `ziffernblock.js`,
  jetzt mit `zeichen: ',-'`), Ein-Wort-Antwort (Wortwolke, Wortfilter im Worker, Wörter vor dem Aufdecken ausblenden),
  Schätzfrage (Zahlenstrahl, richtig = innerhalb der Toleranz, Standard 10 % des Bereichs), Ampel. Je Frage: Zeitlimit
  (aus/20/30/60 s), zweite Runde, Emoji oder Bild (`daten/inhalte/<fach>/…`), Erklärung.
- **Modi:** „Ich führe“ (Frage für Frage, Lösung erst beim Aufdecken) und „Selbst“ (jedes Kind im eigenen Tempo, der Worker
  schickt nur richtig/falsch zurück, der Beamer zeigt den Fortschritt und auf Knopfdruck % richtig je Frage).
- **Quizze:** Admin → Inhalte → **📊 Live-Quizze** (`gemeinsam/admin/module/inhalte-live.js`): anlegen, bearbeiten, kopieren,
  archivieren, löschen; **🎲 Aus dem Pool** (Vokabel-Unit EN→DE/DE→EN, Baukasten-Stufe – Lückentext mit Optionen, Eingabe,
  Zuordnen, Bild-Wort –, Kopfrechen-Stufe; Freigaben gelten hier nicht). Bild und Erklärung einer Aufgabe kommen mit
  (v86); Vorlage „Quelle oder Darstellung?“: `werkzeuge/LIVE-QUIZ-QUELLEN.md`. Optionen je Quiz: Modus, Rückblick, XP fürs
  Mitmachen, Ampel am Ende. Höchstens 15 Fragen.
- **Datenschutz:** Quizze und Rückblicke liegen in `SYNC_DB` (nicht im Repo). Raum, Einzelantworten und Teilnehmer-Kennungen
  werden beim Beenden gelöscht, spätestens nach 12 Stunden (Cron). Rückblick (nur mit Haken): je Frage Anzahl, % richtig,
  Verteilung – Ein-Wort-Antworten nur als Anzahl. Rückblicke 200 Tage, einzeln löschbar. Keine Namen, keine Gruppen.
- **Kinder-Seite** `apps/typen/live.html`: keine App in config.json, ohne Navbar (`OHNE_NAVBAR`), lädt nur `umgebung.js`,
  `shared.js`, `live-fragen.js`. Speicher nur `lernwelt-live` (sessionStorage: Raum, zufällige Kennung, noch nicht angekommene
  Antwort – wird nachgeschickt). Fragt alle 2 s den Stand ab. XP (falls erlaubt): am Ende `LernApps.saveResult` unter dem
  Schlüssel `live.html` (navbar.js wird erst dann nachgeladen); pass.js zählt das nicht für die Spielsperre.
- **Startseite:** Kachel „📊 Live-Abfrage läuft“, solange der Raum offen ist, in dem dieser Tab war.
- **Kollegen** dürfen im Unterrichtsmodus Quizze starten (nicht bearbeiten) und sehen nur ihre eigenen Räume, keine Rückblicke.
- **Technik:** Worker-Teil `cloudflare/live.js` (Tabellen `live_quizze`, `live_raeume`, `live_antworten` – Beitritt = Zeile mit
  `frage = -1` –, `live_rueckblick`), Admin-Teil `gemeinsam/admin/live.js` (Beamer `#lw-live`, `store.workerGet`).
  Testseite: `cloudflare/live-test.html`. Katalog-Thema `allg.5.live-abfrage`. In der Testumgebung sind Räume und Antworten
  erlaubt, Quizze speichern nicht.

## Generalprobe und Belohnungen (v132)

**Generalprobe** – `apps/englisch/generalprobe.html?stufe=en.6.generalprobe.u1 … u5`, im English Journey als Schritt
`uN-a-finale-probe` im Finale-Abschnitt (nach dem Check vor der Probe).

- Umfang einer echten Probe: **40 Minuten, 50 Punkte**. Vocabulary 14 (10 Deutsch → Englisch, 4 Englisch → Deutsch),
  Grammatik 20 (Lücken zum Tippen), ganze Sätze 6, Reading 10 (4 × true/false, 6 kurze Antworten).
- Alles wird getippt, die Rechtschreibung zählt (Groß/Klein und Apostroph-Sorte nicht). Bei ganzen Sätzen mit 2 Punkten gibt ein
  kleiner Tippfehler (höchstens 2 Zeichen) noch 1 Punkt. Keine Tipps, keine Lösung, Rückmeldung erst nach dem Abgeben; bei 0:00 wird
  automatisch abgegeben. Autokorrektur der Tastatur ist in den Feldern abgeschaltet.
- Ergebnis ohne Note: Punkte je Teil, Urteil **bereit** (ab 80 %) · **fast bereit** (ab 60 %) · **noch nicht**, Üben-Knopf je schwachem
  Teil, Korrektur jeder Aufgabe, Vergleich mit dem ersten Versuch. Der Schritt im Laufzettel gilt erst ab `ziel.prozent` (60) als erledigt –
  Abhaken geht nicht.
- Wiederholbar mit leicht anderen Aufgaben, ohne große Pools: jeder Teil zieht `n` aus einem Pool (rund das 1,5-Fache; zuerst, was beim
  letzten Mal nicht dran war), die Vokabeln kommen zufällig aus der Unit, zwei Lesetexte je Unit wechseln sich ab.
- Offen erst, wenn die Pflicht-Abschnitte der Unit im Laufzettel fertig sind und das Finale freigegeben ist (ohne Laufzettel und mit
  Admin-Anmeldung immer). Ein Neuladen kostet keine Antworten (`lernwelt-generalprobe`), die Uhr läuft weiter.
- Inhalte: `daten/proben/en.6.generalprobe.json` – `units.<uN>.teile[]` mit `art` `vokabeln` (`unit`, `deEn`, `enDe`), `luecke`
  (`pool: [{ s: "… ___ …", l: [Lösungen] }]`, `n`), `satz` (wie luecke, `je` Punkte je Satz), `lesen` (`texte: [{ titel, text: [Absätze],
  fragen: [{ f, rf: true|false } | { f, l: [Schlüsselwörter] }] }]`); `ziel` = Themen-ID für den Üben-Knopf. Die Lesetexte sind selbst
  geschrieben (kein Schulbuch) und nutzen den Wortschatz der Unit. Summe je Unit immer 50.
- Klassenübersicht: Spalte 🎓 zeigt je Karte den besten Versuch der gewählten Unit in Prozent (Kennung `gp-<Unit>-<Prozent>` in der Meldung).

**Probe geschrieben** – Admin → Gruppen → 🚦 Klassenübersicht → English Journey: Unit wählen, Haken ✍️ je Karte (oder „Alle Karten ✓“).
Der Worker merkt sich das je Karte (`/sync/admin/probe`, Tabelle `sync_probe`); das iPad holt es beim Öffnen der Startseite
(`LernSync.probe`, höchstens alle 3 Minuten). Braucht Sicherungskarte in einer Gruppe und den Worker ab v132. Auf dem iPad:

- **Sammelstück** der Unit: Abzeichen `probe-u1 … u5` mit je einem Teil, das es nur dafür gibt (Hafen-Cap Plymouth,
  Nachbarschafts-Rucksack, Trikot vom Sportplatz, City-Hoodie, Dartmoor-Hund).
- **Spiele frei**, solange die Klasse noch in dieser Unit ist: Die Spielsperre entfällt, bis die Lehrkraft im Laufzettel einen Abschnitt
  der nächsten Unit freigibt (`LernFreigabe.probeFrei`). Der Fokus-Modus gilt weiter.
- **Rekord-Jagd**: Banner auf der Startseite → Vokabeltrainer der Unit; ⚡ Speed merkt sich den eigenen Rekord je Wortauswahl
  (`lernwelt-rekord`, nur Gerät, kein Vergleich mit anderen).

**Truhen im Weg** – an jeder dritten Station einer Unit (ohne Finale) steht im 3D-Weg eine Truhe: Holz mit Schloss, solange die
Station offen ist; golden, sobald sie gemeistert ist; offen nach dem Einsammeln. Einsammeln über die Stationskarte oder im Laufzettel
(„🎁 Truhe einsammeln“) – gibt einmal je Station eine Geschenk-Truhe im Pass (`LernJourney.truhen`, `LernPass.geschenkTruhe('jt-<Station>')`).
Wer Stationen schon gemeistert hat, kann die Truhen nachträglich einsammeln.

## Listenings mit echten Audiodateien (v154)

**App** – `apps/englisch/listening.html?stufe=en.6.listening.<ID>` (ohne `stufe`: Übersicht aller Hörtexte). Inhalte in
`daten/hoeren/en6.json`: je Text `id` (= Katalog-Stufe unter `en.6.listening`), `unit`, `titel`, `situation` (deutsch), `audio`,
`rollen` (Rolle → Stimme), `skript` ([Rolle, Satz]), `aufgaben` (`rf` true/false, `mc` mit `optionen` + `richtig` als Index,
`luecke` mit `___` im Satz und `loesung`-Liste; optional `erklaerung`) sowie `zeiten`/`dauer` (vom Werkzeug geschrieben).
Übungs-Station: beliebig oft hören, Tempo 1× · 0,85× · 0,7× (Tonhöhe bleibt), 5 s zurück, Spulen; Mitlesen erst nach dem Prüfen,
dann markiert der Text den laufenden Satz und 🔁 spielt einen einzelnen Satz. Ergebnis über `saveResult({ thema })` →
Journey-Schritt `art: app, thema: <ID>` ist ab 70 % erledigt. Audio wird per `fetch` → Blob geladen (Safari spielt Audio aus dem
Service-Worker-Speicher sonst nicht zuverlässig); MP3s stehen nicht in `NACHLADEN`, sie kommen beim ersten Öffnen und bleiben im Speicher.

**Vertonen** – offline mit Piper TTS, keine Online-Dienste, keine Daten der Kinder: `pip install piper-tts`, Stimmen
`en_GB-cori-high` (gemeinfrei, Ansage) und `en_GB-vctk-medium` (CC BY 4.0, Rollen „p225“ …) von huggingface.co/rhasspy/piper-voices
in einen Ordner legen, dann `python3 werkzeuge/hoeren-vertonen.py <Ordner> [daten/hoeren/en6.json] [ID …]`. Nach jeder Textänderung neu
vertonen (die `zeiten` gehören zur MP3). Nur Stimmen mit freier Lizenz, Nachweis im Feld `nachweis`. Für Kinderrollen VCTK-Sprecher
mit hoher Stimmlage wählen (Jungen z. B. p247, p273, p286). Unit 3: vier Texte (Kantine, Arzt, Park, Picknick), je ein Schritt
`u3-a-<Abschnitt>-hoeren` in Theme 1, Theme 2, present progressive und much/many.
Unit 4 (v155): Taschengeld-Umfrage, Pläne für Samstag, Charity Shop, Ausflug vergleichen – Schritte in Theme 1, Theme 2, Story und
Focus on language „Days out 4 teens“ (Steigerung).

## Vokabel-Engine (Infrastruktur Etappe 5)

- **apps/englisch/vokabeltrainer.html** – ein Trainer für alle Wortlisten, alle Modi wie bisher
  (Flashcards, Quiz, Memory, Fill in, Scramble, Speed, schwierige Wörter, Lese-Einstellungen).
  **Flashcards (v100)** stehen nur noch in der ersten Auswahl („🃏 Flashcards – Wörter lernen“ → Unit/Theme → gleich die Karten), nicht
  mehr in der Modus-Wahl der Themes. Die Kinder bewerten sich dabei selbst – darum melden Flashcards kein Ergebnis (keine XP, Sterne,
  Meisterschaft, Spielsperre); die Ergebnisseite sagt das. Für die Meisterschaft zählen Quiz, Fill in und Scramble.
  `?klasse=5` → `daten/vokabeln5.json`, `?klasse=6` → `daten/vokabeln6.json`, `?liste=NAME` → `daten/NAME.json`.
- Format unverändert, ergänzt um `thema` je Unit/Sonderliste (Themen-ID aus dem Katalog; pruefen.py prüft das).
  Optional: `meta.sprache`, `meta.titel`, `meta.untertitel`, `meta.vorne`/`meta.hinten`; je Wort `bild` (Emoji oder
  Datei in `daten/bilder/`), `artikel` (der/die/das, farbig), `silben` (`Ap-fel`). Beispiel: `daten/test-wortliste.json`.
- Verlauf und Statistik nutzen für Klasse 5/6 die bisherigen Schlüssel (`vokab-…-kl5/kl6`); weitere Listen
  bekommen `vokab-…-NAME` (bei Bedarf im Speicher-Register ergänzen).
- Falsche Wörter landen im Fehlerheft; Units und Sonderlisten lassen sich über die Freigabe (Etappe 7) sperren
  (🔒, fehlen dann auch im „Mix aus allen Einheiten“).
- Eine separate Vokabelabfrage-App ist bewusst nicht geplant.
- `vokabeltrainer5/6.html` sind **Weiterleitungen** (`LW-WEITERLEITUNG`) auf `?klasse=5/6`; beim ersten Öffnen übernimmt
  `LernUeben.uebernehme` Ergebnisse, Sterne und offene Dorf-Aufträge. Auf der Startseite steht je Klasse ein Trainer.

## Archiv (archiv/)

Abgelegte Apps (Etappe 3/4b): English Dialogue (Vorlagen), Rechteck-Werkstatt, Sachaufgaben Längen,
Vierecke unterscheiden. Nicht verlinkt, nicht im Admin, nicht geprüft; ihre Themen bleiben im Katalog
(`"archiv": true`). Zurückholen: Datei zurück nach `apps/<fach>/`, Admin-Eintrag anlegen, im Katalog `archiv` entfernen.

## Inhalts-Katalog (daten/katalog.json)

Jeder Lerninhalt hat eine feste **Themen-ID**. Aufbau: Fächer → Bereiche → Themen → (Stufen).

```
ma.5.kopf            Kopfrechnen Klasse 5          (Thema einer App)
ma.5.kopf.mittel     … Stufe „mittel“              (Stufe: ID des Themas + „.“ + Name)
en.5.vok.u3          Vokabeln Klasse 5, Unit 3
gpg.5.hauptstaedte   Hauptstädte (nur in den Spielen)
```

- **IDs nie umbenennen oder neu vergeben** – sie werden in Spielständen und Freigaben stehen.
  Nur kleine Buchstaben, Ziffern und „-“, Teile mit „.“, Anfang = Fach (`ma`, `en`, `gpg`, `de`, `nut`, `daz`, `allg`).
  Die Klasse in der ID ist nur Teil des Namens; maßgeblich ist das Feld `klasse`.
- Felder eines Themas: `id`, `titel`, `klasse`, optional `foerder` (Klassen 1–4), `quelle` (`app`),
  `ergebnis` (Dateiname, unter dem navbar.js Ergebnisse und Sterne speichert), `inhalt` (alte Inhalt-ID
  der Spiele, z. B. `kopf5-mittel`; `vok5:unit3` gilt auch für `vok5:unit3/theme1`), `stufen` (geordnet),
  `lehrplan`, `dauer`, `einsatz` (werden in Etappe 3 gefüllt).
- **Brücke:** Alte Ergebnisse, Sterne und „Meine Themen“ bleiben, wie sie sind. `gemeinsam/katalog.js`
  ordnet sie über `ergebnis` und `inhalt` den neuen IDs zu (`LernKatalog.zuordnen()`), `LernPass.themaStand(id)`
  liest beide Formen. Spiele übersetzen neue IDs automatisch in ihre Aufgaben-Pools.
- **Neue App:** Thema im Katalog eintragen (sonst meldet `pruefen.py` rot) und in der App
  `LernApps.saveResult({ …, thema: '<ID>' })` melden.
- Neues Fach: in `gemeinsam/shared.js` (CAT_STYLES) **und** im Katalog unter `faecher` mit gleichem Namen.

## Ergebnisse speichern (in Apps)

```js
LernApps.saveResult({ score: 8, max: 10 });                 // Minimum
LernApps.saveResult({ score: 8, max: 10, label: '8 / 10', skill: 'einmaleins-7' });
LernApps.saveResult({ score: 8, max: 10, thema: 'ma.5.kopf.mittel' });   // neue Apps: Themen-ID aus dem Katalog
LernApps.saveResult({ score: 7, max: 9, thema: 'gpg.5.quellen.fall', selbst: true });   // Selbstkontrolle: nicht für die Spielsperre
```
Gespeichert wird pro Gerät im `localStorage` (`lern-apps-results`), Schlüssel =
Dateiname + URL-Parameter. Pro App: letztes Ergebnis, Bestwert, Anzahl Versuche,
Verlauf der letzten 30 Versuche. Jedes Ergebnis löst zusätzlich das Ereignis
`lernapps:result` aus (Grundlage für spätere Level/XP).

## Bildschirmtastatur (iPad/Handy)

`navbar.js` hält die Bildschirmtastatur zwischen den Aufgaben offen: Beim Prüfen (Enter oder Knopf)
springt der Fokus kurz auf ein unsichtbares Ersatzfeld und von dort ins nächste freie Eingabefeld – auch
wenn die App das Feld neu aufbaut oder sperrt. Was in der Zwischenzeit getippt wird, wandert mit. Nach
`saveResult()` (Rundenende) oder 6 s ohne neues Feld schließt die Tastatur. Apps müssen dafür nichts tun.
Wer nach dem Prüfen auf „Weiter“ wartet, sollte **Enter = Weiter** anbieten (wie Vokabeltrainer, Simple Past)
und das Enter im Eingabefeld mit `e.stopPropagation()` abschließen. Abschalten: `<body data-tastatur="aus">`.

## Links mit Voreinstellungen (Unterricht)

- `index.html?kl=5` – Startseite nur mit Klasse-5-Apps (auch als QR über „QR zur Startseite“)
- `index.html?fach=Englisch` – öffnet gleich die Apps eines Fachs. Seit v92 zeigt die Startseite die Fächer als große Kacheln;
  Antippen zeigt die Apps des Fachs („← Alle Fächer“, die Marke „Lernwelt“ oder die Zurück-Geste führt zurück).
  Ist nur ein Fach sichtbar (z. B. im Fokus), kommen seine Apps sofort.
- **Aufbau der Startseite (v96):** Kopfleiste (bleibt oben) mit „📷 Scannen“, „🏘️ Mein Dorf“ (Zahl = offene Aufträge, nur mit Pass und
  wenn Mein Dorf in config.json sichtbar ist), „🎁 Truhen“ (Zahl = Truhen zum Öffnen) und dem Profil (Avatar, Name, Level → Pass);
  ohne Pass „🧭 Pass starten“. Darunter Lernweg/Live (falls da), Pass-Karte links und „Heute für dich“ rechts (Handy: untereinander),
  App des Tages (die Zeile mit den Dorf-Aufträgen entfällt seit v97 – die rote Zahl an „Mein Dorf“ reicht), dann „Deine Fächer“. Suche, Tag-Filter, Klassen-Chips und Listenansicht gibt es nicht mehr:
  die Klasse kommt aus dem Pass („Meine Klasse“ = alles bis zur eigenen Klasse) oder aus `?kl=`. „📲 QR zur Startseite“ und
  „⚙ Admin“ stehen in der Fußzeile.
- `spiele/insel.html?gebiet=tal` – Die Insel startet am Eingang dieses Gebiets (`hafen`, `tal`, `hochland`), wenn es für das
  Kind schon offen ist (sonst Hinweis, wie man hinkommt); `&stufe=2` spielt für diese Sitzung Stufe 1–3 (wird nicht
  gespeichert und schaltet nichts frei; Freigaben der Lehrkraft gelten weiter). Ohne `gebiet` gilt `stufe` überall.

## Sicherheit

- Passwort und GitHub-Token liegen **nur** als Secrets im Cloudflare Worker.
- Admin-Anmeldung: Das Passwort wird nicht gespeichert; das Gerät erhält einen Schlüssel, der
  7 Tage gilt. „🚫 Alle Geräte abmelden“ im Admin macht alle Schlüssel sofort ungültig.
- Der Worker schreibt ausschließlich `config.json` und prüft jedes Feld (Apps, Tags, Ankündigung,
  Pass-Schalter). Wartung und Fehlersuche: `cloudflare/ANLEITUNG.md`.
- Der GitHub-Token läuft ab – Ablaufdatum im Kalender notieren (Erneuern: siehe Anleitung).
- Alle Texte aus der Config werden auf der Seite escaped dargestellt.
- „Versteckt“ heißt nicht geschützt: Dateien sind per direkter URL erreichbar.
- Nach dem Speichern im Admin dauert es ca. 1 Minute, bis GitHub Pages die neue
  `config.json` ausliefert.

## Lernwelt-Pass

Alle Regeln (XP-Werte, Grenzen, Sterne, Wochenziel, Truhen-Abstand) stehen gesammelt
in `RULES` am Anfang von `pass.js` und können dort angepasst werden.

- **XP pro Runde:** 5 Abschluss (2 bei unter 30 %) + bis 10 Leistung (ab 30 %, anteilig
  bei Runden unter 10 Aufgaben) + 3 neuer Rekord + 5 erste gute Runde des Tages.
- **Schutz vor Durchklicken:** unter 10 s → 0 XP; unter 30 s und unter 50 % → 0 XP.
- **Grenzen:** pro App und Tag 3 Runden voll, bis 6 halb, danach 0; ab 150 XP/Tag halbe XP;
  Apps nur für niedrigere Klassen halbe XP.
- **Sterne:** 🥉 60 % / 🥈 80 % / 🥇 90 % an jeweils 2 verschiedenen Tagen.
- **Wochen-Serie:** Ziel 3 Tage mit ≥ 50 %; Wochen ganz ohne Übung pausieren die Serie.
- **Sicherung:** nur noch automatisch über die Sicherungskarte (`gemeinsam/sync.js`, Anleitung
  `SICHERUNGSKARTEN.md`). Der alte Sicherungs-QR/-Code (`LW1`–`LW3`, `#pass=…`) wurde entfernt;
  alte Karten zeigen beim Scannen nur noch einen Hinweis auf die neue Karte.
- **Truhen & Avatar-Teile:** alle 250 XP eine Truhe. Chancen 60/30/10 % (gewöhnlich/selten/episch),
  keine Dubletten; ist der Pool leer, gibt es Sternenstaub. Neun Plätze: Kopf, Gesicht, Oberteil,
  Hose, Schuhe, Rücken, In der Hand, Begleiter, Hintergrund. Die Figur selbst (Hautton, Frisur,
  Haarfarbe, Augen, Mund) ist immer frei wählbar; Startausstattung steht in `AVATAR.START`.
  Gesperrte Teile können in der Garderobe anprobiert werden.
- **Level-Truhen:** jeder Level-Aufstieg gibt zusätzlich eine Truhe (nur ab Einführung, nicht rückwirkend).
  Sie zieht aus dem normalen Truhen-Pool (ohne Event-Anteil) und wird zuerst geöffnet. Zählung in
  `levelChests`/`levelOpened`.
- **Truhe öffnen** (`chest3d.js`): 3D-Truhe im Block-Stil, dreimal antippen (das Glühen wird stärker,
  bleibt aber neutral), dann wird das Teil gezogen und gespeichert, erst danach läuft die Animation
  (Deckel, Lichtsäule, Funken, das 3D-Teil steigt auf; Stärke je Seltenheit). Tippen überspringt.
  Varianten: normal, Level-Truhe, Halloween, Weihnachten (Geschenk), Ostern – neue Varianten in `SKINS`.
  Ohne WebGL: gezeichnete Truhe. Bei „Bewegung reduzieren“: ruhige Version.
- **Pass-Reiter:** Garderobe (Start) · Truhen · Erfolge (Leiste + Abzeichen) · Sicherung (Karte verbinden
  bzw. Stand der automatischen Sicherung; „!“, wenn die verbundene Karte nicht mehr gilt).
- **Abzeichen:** schalten legendäre Set-Teile frei (Liste in `lernwelt-inhalte.json`).
- **Saison-Modus** (Admin → Motivation → 🧭 Pass): Level/Titel zählen pro Schuljahr, Wechsel automatisch am
  1. August. Gesamt-XP, Sterne, Abzeichen, Truhen und Cosmetics bleiben.
- **Events** (Admin → Motivation → 🧭 Pass, einzeln: Aus, An, Zeitraum oder jedes Jahr – `pass.events[id]` = `true`/`false` oder `{ ab, bis }` mit JJJJ-MM-TT bzw. MM-TT, ausgewertet auf jedem Gerät mit `LW.zeitplanAktiv`): Halloween, Weihnachten, Ostern. Während eines
  Events: **jede Event-Woche eine Event-Truhe** nach der ersten guten Runde der Woche (v146, vorher einmal pro Event; `eventChests`/`eventOpened`/
  `eventWoche` im Pass) – sie zieht nur Event-Teile der laufenden Events (alle schon da oder Event vorbei → Überraschung). Außerdem stecken Event-Teile
  in der passenden Truhe (Kleidung/Extras nach Platz, Überraschung alle; je 60 % `eventChestShare`, solange welche fehlen); normale Truhen tragen
  während des Events den Event-Look (`chest3d.js` SKINS), Level-Truhen bleiben lila. Event-Abzeichen nach 3 guten Tagen mit legendärem Teil.
- **Truhen zum Auswählen** (v146): Normale und Level-Truhen wählt das Kind vor dem Öffnen: 👕 Kleidungs-Truhe (Kopf, Oberteil, Hose, Schuhe),
  🕶️ Extras-Truhe (Gesicht, Hand, Rücken) oder 🎲 Überraschungs-Truhe (alles, nur hier Begleiter und Hintergründe). Seltenheit wie bisher,
  „noch N zu entdecken“ (während Events mit „🎄 mit N Event-Teilen“), leere Sorte ausgegraut. `LernPass.openChest(kind, sorte)`, `LernPass.truhenStand()`, Plätze in `TRUHEN_SORTEN` (pass.js),
  Auswahl in `pass-ansicht.js` (`SORTEN`).
- **Geschenke der Lehrkraft** (v148, Admin → Motivation → 💝 Geschenke, `module/motivation-geschenke.js`): an alle, eine Klasse, eine Gruppe oder
  eine Karte – Truhe(n), Event-Truhe(n) oder ein Truhen-/Event-Teil (keine Abzeichen-Belohnungen), Nachricht (≤ 200 Zeichen) als Popup mit Konfetti,
  optional „gültig bis“. `config.geschenke = [{ id, fuer, art: truhe|event|teil, anzahl?, teil?, text?, bis?, erstellt }]` (Worker prüft, max. 40).
  Die Startseite lädt `gemeinsam/geschenke.js` (`LernGeschenke`) nur, wenn etwas offen sein kann; je Pass einmal (Merker `gs|<id>` in `eventGifts`,
  reist mit der Sicherungskarte). Teil schon vorhanden → eine Truhe. Event-Truhe ohne laufendes Event → Überraschung. Zurückziehen nimmt nichts weg.
  Änderungen am Pass aus nachgeladenen Modulen über `LernPass.aendern(fn)`.
- **Avatar-Auftritte** (Admin → Motivation → 🧭 Pass, Schalter „Avatar nach Runden anzeigen“, Standard: an): nach
  jeder Runde erscheint die eigene Figur ca. 3 s unten rechts – jubelt ab 50 %, winkt aufmunternd darunter
  (nie traurig), feiert Level, Sterne, Abzeichen, Truhen und Geschenke länger mit goldener Sprechblase.
  Feuerwerk bei Level-Aufstieg und Abzeichen, Konfetti bei 100 %-Runden, Gold-Stern, neuer Truhe und
  epischen/legendären Teilen aus der Truhe (`LernPass.celebrate('feuerwerk'|'konfetti')`; aus bei
  „Bewegung reduzieren“ im Betriebssystem).
  Auf der Startseite begrüßt sie einmal am Tag (mit Hinweis auf offene Truhen). Kein Auftritt bei
  „zu schnell“-Runden. `avatar3d.js` und three.js werden in Apps erst beim ersten Auftritt geladen.
  Sprüche stehen in `LOB` in `pass.js`; Aufruf von Hand: `LernPass.showAvatar({ text, big, aktion })`.
- Einstellungen stehen in `config.json` unter `"pass"` und werden über das Admin-Panel gespeichert.

### Inhalte erweitern (lernwelt-inhalte.json)
- Reine Datendatei (JSON): keine Kommentare, Texte in doppelten Anführungszeichen, Kommas zwischen
  Einträgen. Nach dem Bearbeiten z. B. auf jsonlint.com prüfen.
- Neues Truhen-Teil: Eintrag in `ITEMS` mit `quelle: 'truhe'`, `slot`, `selten` und einem Modell
  (siehe „Avatar-Teile“ unten).
- Neues Event: Eintrag in `EVENTS` + Teile mit `quelle: 'event', event: '<id>'` + Abzeichen
  `typ: 'event'` + Set-Teil mit `set: 'event-<id>'`. Es erscheint automatisch im Admin.
- **IDs nie ändern oder löschen** – sonst verlieren Kinder ihre Teile.
- Speicher: `localStorage['lernwelt-pass']` (nur auf dem Gerät).
- Schutz vor Datenverlust: Symbol auf dem Home-Bildschirm (`APP-SYMBOL.md`, eigener Speicher ohne
  Safari-Löschregel), `navigator.storage.persist()`, Sicherungskarte. Achtung: App-Symbol und
  Safari haben getrennte Speicher – Übernahme per „📷 QR scannen“ (Sicherungskarte).
- **📷 Scannen** (Kopfleiste der Startseite): öffnet gescannte Lernwelt-Apps innerhalb der Lernwelt (wichtig für das
  App-Symbol, weil die Kamera-App immer Safari öffnet), liest Sicherungskarten ein, lehnt fremde Codes ab.
- **Safari-Hinweis:** Auf iPad/iPhone in Safari (nicht im App-Symbol) erscheint oben einmal pro Tag der
  Hinweis, das Lernwelt-Symbol zu benutzen (nicht im Admin).

### Avatar-Teile (ohne Programmieren)

Jedes Teil in `ITEMS` beschreibt seine Form als Liste von Blöcken in `modell`. Einheiten sind
„Pixel“ der Figur: Beine y 0–9, Rumpf y 9–19 (Rücken bei z −2,5), Kopf 11 × 11 × 11.

```json
{"id":"k-cap","slot":"kopf","name":"Basecap Rot","selten":"gewoehnlich","quelle":"truhe",
 "versteckt":["oben"],
 "modell":[
   {"g":[12.2,3.2,12.2],"p":[0,6.4,0],"f":"#ef4444"},
   {"g":[12.2,0.7,5.5],"p":[0,5.2,8.4],"f":"#b91c1c"}
 ]}
```

| Feld | Bedeutung |
|---|---|
| `g` | Größe `[Breite, Höhe, Tiefe]` eines Blocks |
| `p` | Position `[x, y, z]` relativ zum Anker (x rechts, y oben, z nach vorne) |
| `r` | Drehung `[x, y, z]` im Bogenmaß (0.785 ≈ 45°) |
| `f` | Farbe `"#rrggbb"`, Farbwort (`haar`, `haar2`, `haut`), `"muster:ID"` oder je Seite `{"vorne":…, "sonst":…}` |
| `an` | Anker: `kopf`, `koerper`, `beine`, `armL`, `armR`, `hand`, `begleiter`, `boden` (Standard je Platz). `hand` sitzt seit v140 an der **linken** Hand und ist gespiegelt – Teile weiter so bauen, als lägen sie in der rechten Hand |
| `paar` | `true` = Block wird gespiegelt ein zweites Mal gebaut (Schuhe, Flügel, Ohren …) |
| `teile` | Unterblöcke, die sich mit diesem Block mitbewegen (Gruppe) |
| `anim` | `drehen`, `pulsieren`, `blinken`, `leuchten`, `flattern`, `schlagen`, `wehen`, `flackern`, `schweben`, `wedeln`, `wackeln`, `pendeln` |
| `licht` | Leuchtstärke 0–1 · `metall`: `true` · `glas`: Deckkraft 0–1 · `kegel`: `[Radius, Höhe]` statt Block |
| `zone` | nur Frisuren: `"oben"` wird von Kopfbedeckungen mit `"versteckt":["oben"]` ausgeblendet |

- **Farbvariante:** `{"id":"k-cap-blau", …, "basis":"k-cap", "tausch":{"#ef4444":"#3b82f6"}}` übernimmt
  das Modell der Basis und ersetzt nur Farben.
- **Kleidung:** Oberteile und Hosen haben zusätzlich `kleidung` (`muster` oder `farbe`, bei Oberteilen
  `aermel`: `kurz`/`lang`/`ohne`, `bund`, `aermelFarbe`; bei Hosen `lang: false` für kurze Hosen).
- **Muster** (Pixelbilder) stehen im Teil unter `muster` oder global unter `AVATAR.MUSTER`: `w`, `h`,
  `basis` oder `verlauf`, optional `streifen`, `senkrecht`, `karo`, `punkte`, `rects` (`[Farbe, x, y, b, h]`),
  `vorne`/`hinten`/`seite` (nur auf dieser Seite) und `loecher`.
- **Hintergründe** haben `css` (Bühnenfarbe), `deko` (SVG) und `boden` (Farbe der Plattform).
- **Figur-Optionen** (`AVATAR.FRISUREN`, `AUGEN`, `MUENDER`, `HAUT`, `HAARFARBEN`) funktionieren genauso.
- Tipp: neues Teil zuerst im Admin unter Motivation → 🧭 Pass → Avatar-Teile ansehen – dort erscheint die Vorschau.
- **Reit-Begleiter (v139):** Begleiter mit `"reiten": {"sitz": [x, y, z], "beine": "sitzen"|"stehen"}`. Beim Jubeln auf der Bühne
  (Garderobe, Auftritt in der Ecke) läuft das Tier in die Mitte, dreht sich zur Seite, die Figur springt auf, reitet eine Runde und springt
  wieder ab (`avatar3d.js` → `ritt`). `sitz` = Sattel in Koordinaten des Tiers (Blick +z), `sitzen` schiebt die Beine in den Tierkörper,
  `stehen` (Fahrrad) lässt sie stehen. Große Tiere stehen in einer Gruppe mit `"s":[k,k,k]` (Figur ist ca. 31 hoch); Farbvarianten erben
  `reiten`. Vorschau-Ansicht `reittier`. In Spielen läuft der Begleiter weiter nebenher; mit „weniger Bewegung“ kein Ritt.

**Teile-Paket v139** (Wünsche der Kinder):
- **Truhe:** Pferd, Rappe, Schimmel (episch, reitbar) · Kartoffel, Süßkartoffel, Pudel, Pudel Apricot, Hamster, Froschkönig ·
  Fußballtrikot Blau/Rot, Ringelpulli, Jeans-Shorts, Gummistiefel Grün/Rosa, Neon-Turnschuhe, Kopfhörer (2 Farben), Bärenmütze ·
  Handy (2 Farben), Glas O-Saft, Smoothie, Mikrofon.
- **Weihnachts-Event:** Lebkuchendrache, Weihnachtspulli, Kakaotasse.
- **Erspielbar (Abzeichen → Teil):** Einhorn-Freund (25 Sterne → Einhorn) · Himmelsreiter (10 Gold-Sterne → Pegasus) · Drachenreiter
  (10 000 XP → Reitdrache) · Radprofi (50 gute Runden → Fahrrad) · Wolkenreiter (15 Journey-Stationen → Wolke) · Baumeister (20 Dorf-Aufträge →
  Bauhelm) · Truhenjäger (25 Truhen → goldenes Handy) · Probe-Profi (Generalprobe „bereit“ → goldenes Mikrofon) · Dranbleiber (5 Wochen
  Serie → Pudel Rosa) · Rockstar (15 Apps → Gitarre).
- **Neue Zähler** (Abzeichen-Typ `flag`, rückwirkend, nur nach oben): `auftraege` (dorf-kern.js beim Speichern, `D.e`), `stationen`
  (english-journey.html, gemeisterte Stationen), `truhen` (pass-ansicht.js beim Öffnen, Startseite rückwirkend), `generalprobe`
  (generalprobe.html ab 80 %, Startseite rückwirkend).
- **Gesicht:** Augen Zwinkern, Verschlafen, Sternaugen, Herzaugen · Münder Zahnlücke, Zahnspange, Zunge raus, Staunen (frei wählbar).
- **Schildkrötenpanzer** neu gebaut (gestufte Kuppel mit Platten, gleiche ID). Die Schrift-Erweiterung `nunito-latin-ext` liegt seit v139 in
  `NACHLADEN` statt `START` (für Deutsch/Englisch nicht nötig) – so passt das größere Teile-Paket ins Sofort-Budget.

## Tower Defense (spiele/burg-verteidigung.html)

Plan: Claude Doc „Aktionsplan: Tower Defense erweitern“. Seit Etappe 1–2 kommen Karten, Landschaften, Wellen,
Türme und Gegner aus `daten/tower-defense.json`. Fehlt die Datei (offline, Fehler), läuft das Spiel mit der
eingebauten Burgwiese (`EINGEBAUT` im Spiel).

- **Karten** (`karten`): `wege` (eine Liste je Höhle, Punkte in Feldern, nur waagrecht/senkrecht; alle Wege enden
  1,25 Felder vor der Burg), `plaetze`, `burg`, optional `wasser` (Fluss → Brücken entstehen automatisch),
  `sperren` (keine Deko: Höhle, Sicht auf die Burg), `tuerme` (erlaubte Türme), `rahmen` (Kamera),
  `staerke` (Lebenspunkte ×), `wellen` (Name eines Wellensatzes). Mehrere Wege: Gegnergruppen kommen abwechselnd.
- **Landschaften** (`biome`): Farben für Boden, Weg, Himmel, Licht und eine Deko-Liste. Die Deko-Namen
  (`tanne`, `kaktus`, `schilf` …) sind Funktionen in `DEKO` im Spiel.
- **Neuer Turm / Gegner:** Werte in die JSON, Aussehen und Verhalten als Eintrag in `TURM_TYPEN` bzw.
  `GEGNER_TYPEN` im Spiel. Ohne Register-Eintrag wird ein Turm/Gegner aus der JSON ignoriert.
- **Türme (Etappe 3):** Bogen, Kanone, Frost, Blitz (springt auf 3–4 Gegner), Ballista (großer Einzelschaden,
  bricht Schilde, weite Reichweite), Giftkessel (Schaden über 4 s, stapelt nicht), Banner (kein Schaden,
  Nachbartürme +25–35 %, mehrere Banner stapeln nicht). Kanone und Frost haben `nurBoden` (treffen keine
  Fledermäuse). Jede Karte erlaubt höchstens 5 Turmtypen (`tuerme`), damit das Baumenü auf dem iPad passt.
- **Gegner (Etappe 3):** Schildträger (`schild`: so viele Treffer prallen ab), Heiler (`heilung`, heilt keine
  vergifteten), Riesenschleim (`teilt`: zerfällt in 3 kleine Schleime), Fledermaus (`fliegt`). Gegner mit `info`
  bekommen beim ersten Auftauchen eine Bildkarte (Name, Satz, Tipp); gemerkt in `lern-burg-wahl` → `gesehen`.
  Runden-Wellen je Karte über `wellen` (Wellensätze `winter`, `wueste`, `herbst`, `sumpf`); die Burgwiese
  behält `standard`. Endlos mischt die neuen Monster der Karte ab Welle 4 ein (Burgwiese: unverändert).
- **Kampagne (Etappe 4):** Modus „Kampagne“ mit 10 Stationen (`kampagne.stationen`: `id`, `name`, `karte`,
  optional `wellen` und `regel` mit `text`, `startMuenzen`, `tempo`, `staerke`, `tuerme`, `bossWelle`). Nächste Station
  ab 1 Krone in der vorherigen. Türme in `kampagne.tuerme` werden ab so vielen Kronen (Summe) frei – auch in Runde und
  Endlos; Türme, die dort nicht stehen (Bogen, Kanone, Frost), sind immer frei. Die freie Kartenwahl zeigt Burgwiese,
  Karten erreichter Stationen und Karten mit eigenem Rekord; `?karte=` öffnet jede Karte. Wer schon Runden gespielt
  hat, hat Station 1 geschafft. Speicher: `lernwelt-td-kampagne` (`{ v, k: { <stations-id>: Kronen }, t: [Türme] }`),
  reist mit der Sicherungskarte. Stations-IDs nie umbenennen.
- **Abwechslung (Etappe 5):**
  - **Karte des Tages** (Modus „Heute“): Karte, Landschaft, Wellensatz und eine Regel aus `tag.regeln` werden aus dem
    Datum gewählt – alle Kinder haben am selben Tag dieselbe. Tagesrekord in `lern-burg-rekorde` → `#tag`
    (nur der heutige Tag). Türme wie sonst nach Freischaltung.
  - **Rodung:** Plätze mit `abWelle` sind zugewachsen und lassen sich ab der Bauphase vor dieser Welle für
    40 Münzen roden (`CFG.rodenPreis`). Karte „Lichtung“.
  - **Weiche:** Karten mit zwei Wegen und `weiche: [3, 5]` – vor diesen Wellen stellt die Weiche um, alle Monster
    nehmen den anderen Weg. In der Bauphase leuchtet der Weg der nächsten Welle; vor einem Wechsel gibt Abreißen
    100 % zurück. Karte „Kreuzung“.
  - **Ereignis-Wellen** (nur Endlos, jede 7. Welle, nie mit Boss, eine Bauphase vorher angekündigt): Nebel
    (Reichweite 75 %), Ansturm (viele Flitzer), Goldene Welle (kein Monster durch → +1 Herz).
  - Neue Karten werden über Kronen frei: `kampagne.karten` (Kreuzung ab 12, Lichtung ab 15).
- **IDs** von Karten, Türmen, Gegnern und Landschaften nie umbenennen oder löschen.
- **Speicher:** `lern-burg-rekorde` – Burgwiese mit den alten Schlüsseln, andere Karten mit `<karten-id>|` davor,
  beste Kronen je Karte im Feld `#kronen`. `lern-burg-wahl` merkt sich zusätzlich die Karte.
- **Saison-Schmuck:** Ist im Pass ein Event an (Admin → Pass → Events), schmückt sich jede Karte – Daten in
  `tower-defense.json` → `saison.<event-id>` (`halloween`, `weihnachten`, `ostern`): `icon`, `text` (Hinweis im Menü),
  optional Farben (`himmel`, `licht`, `boden`, `hintergrund`, `weg`, `wegRand`), `deko` (Namen aus `DEKO`) mit `anteil`,
  `burg` (bis zu 3 Deko-Stücke neben dem Tor) und `hut` (`muetze`, `hexenhut`, `ohren` aus `HUETE`). Neues Fest = neuer
  Eintrag mit der Event-ID. Vorschau ohne Event: `?saison=weihnachten`.
- **Schalter der Lehrkraft** (Inhalte → ⚙️ App-Einstellungen, `daten/apps/burg-verteidigung.json`): Herzen, Startmünzen,
  Bauzeiten, Anpassung, dazu Kampagne, Karte des Tages, Ereignis-Wellen, Freischalten über Kronen (aus = alle Türme
  und Karten frei; ohne Kampagne ebenso) und Saison-Schmuck. Werden schon vor dem Menü angewendet.
- **Link:** `burg-verteidigung.html?karte=engpass` öffnet direkt diese Karte.

## Mein Dorf (im Aufbau)

Aufbauspiel über das ganze Schuljahr: Lern-Apps erfüllen Aufträge, die Belohnungen bauen das Dorf.
Plan und Stand: Claude-Doc „Aktionsplan: Aufbauspiel „Mein Dorf““.

- `gemeinsam/dorf-kern.js` – Spielstand im `localStorage` (`lernwelt-dorf`, bewusst kompakt, weil er im
  Sicherungscode mitreist). Gespeichert wird erst, wenn ein Kind das Dorf zum ersten Mal öffnet.
- `daten/dorf-inhalte.json` – Gebäude, Stufen, Kosten, Bauplätze, Auftragswerte (reine Datendatei).
  IDs nie umbenennen, sie stehen in den Spielständen.
- `pass.js` meldet jede gewertete Runde als Ereignis `lernpass:gewertet`
  (`{ app, prozent, anzahl, dauer, blocked, inhalt, tag }`). Aufträge zählen nur Runden ohne `blocked`
  und ab der Prozent-Schwelle.
- **Welche Runde gehört zu welcher App?** (v150, `LernDorf.passtApp`) Verglichen werden Dateiname und die Parameter, die die App
  ausmachen (`inhalt`, `klasse`, `liste` …) – ohne Navigations-Parameter (`stufe`, `mit`, `fehler`, `vorschau`) und unabhängig von der
  Reihenfolge. Eine Story aus dem Lernweg (`daz-geschichten.html?stufe=…`) zählt also für „Story-Zeit“. Übersichtsseiten, die nicht selbst
  üben (Knowing English, English Journey), setzen beim Öffnen `sessionStorage['lernwelt-dorf-ueber']`; eine Runde in einer von dort
  geöffneten App zählt auch für ihren Auftrag. Die Startseite löscht den Merker. Neue Übersichtsseite → dieselbe Zeile oben im Skript.
- Aufträge bekommen nur Apps, die nicht versteckt, für die Klasse freigeschaltet, keine Spiele
  (`spiele/`) und nicht mit `"dorf": false` ausgeschlossen sind. Das Feld steht im App-Eintrag in
  `config.json`, z. B. `{ "name": "…", "datei": "apps/mathe/…", …, "dorf": false }`
  (Schalter im Admin folgt in Etappe 3).
- **Auftragsbrett** (`spiele/dorf.html`): 3 Plätze – Mathematik, Englisch/GPG, freie Wahl. Eine App steht
  nie auf zwei Plätzen; ist eine Kategorie leer, nimmt der Platz eine beliebige Lern-App. Ein Auftrag =
  2 Runden mit mind. 70 % in dieser App → 15–25 Holz oder Stein (+50 %, wenn die App seit 14 Tagen nicht
  geübt wurde). Erledigte Plätze füllen sich am nächsten Tag, offene Aufträge bleiben. Tauschen: 1 pro Tag,
  bis 3 ansparbar. Aufträge, deren App versteckt oder ausgeschlossen wird, werden sofort ersetzt.
  Alle Werte in `daten/dorf-inhalte.json` → `AUFTRAEGE`.
- In den Lern-Apps erscheint unten eine kurze Meldung („Dorf-Auftrag: 1 von 2“, „Auftrag erfüllt!“).
- **Bauen:** 12 feste Bauplätze (Lage in `dorf-inhalte.json` → `BAUPLAETZE`). Platz 1 gehört dem Rathaus,
  jede Rathaus-Stufe schaltet 3–4 Plätze frei. Gebäude in `GEBAEUDE` (Name, Icon, Stufen, Ansehen, Bonus);
  Kosten je Stufe in `BAU.stufenKosten`. Der erste Bau ist sofort fertig, alle weiteren ab dem nächsten Tag.
  Sägewerk und Schmiede geben +10/20/30 % Holz bzw. Stein auf Auftragsbelohnungen. Außer Wohnhäusern
  gibt es jedes Gebäude nur einmal.
- **3D** (`dorf-szene.js`): gezeichnet wird nur bei Änderungen, Pixel-Ratio höchstens 2. Die Modelle sind
  Code (`MODELLE`), ein neues Gebäude ohne Modell erscheint als einfaches Haus. Ohne WebGL zeigt die
  Seite die Bauplätze als Knöpfe.
- **Wochenauftrag** (Montag bis Sonntag, auf dem Brett unter den Tageszetteln): automatisch „Erledige 4 Aufträge
  vom Brett“, oder von der Lehrkraft im Admin (🏘️ Dorf) je Woche und Klasse eine App oder ein Thema
  (z. B. „Vokabeln Unit 2“ = Runden, die `vok5:unit2…` melden). Belohnung 30 Holz + 30 Stein + 2 Gold – Gold
  gibt es nur hierfür. Ein neuer Auftrag der Lehrkraft ersetzt einen offenen; am Montag beginnt ein neuer.
- **Admin → Motivation → 🏘️ Mein Dorf:** Wochenaufträge, Auftragsplätze (1–3), Tausche pro Tag / höchstens, Baukosten-Faktor,
  Apps ausschließen, Übersicht der Dorf-Inhalte. Gespeichert in `config.json` → `"dorf"` und `apps[].dorf`.
  Der Worker (`cloudflare/worker.js`) prüft diese Felder ab der Version mit „Mein Dorf“ – der alte Worker
  lässt sie ungeprüft durch, beides funktioniert.
- **Bewohner:** Jede fertige Wohnhaus-Stufe bringt einen Bewohner (Reihenfolge und Texte in `BEWOHNER`;
  16 Stück = 4 Häuser × Stufe 4). Sie stehen als kleine Figuren vor ihrem Haus. Es gibt immer einen
  **Bewohner-Auftrag** mit kleiner Geschichte (2 Runden in einer Lern-App → +10 Ansehen + Sammelstück),
  der nächste kommt am Tag nach dem Erledigen.
- **Ansehen** (⭐, nur für das Kind sichtbar, kein Vergleich): gibt es für Gebäude und Bewohner-Aufträge;
  das Rathaus braucht für Stufe 2/3/4 mindestens 25/70/150 (`ansehenNoetig`).
- **Stufe 4** („Prachtstufe“, kostet zusätzlich 3 Gold) für alle Gebäude; Rathaus Stufe 4 schaltet die
  Plätze 13–16 frei. Neu: Steinbruch (+Stein), Bibliothek (4. Auftragsplatz, kostet Gold), Marktplatz
  (+Wochenauftrag, kostet Gold). Die Schmiede macht jetzt alle Bauten 5–20 % günstiger.
- **Sammelbuch** (📖 im Dorf): Sammelstücke der Bewohner und Meilensteine (`MEILENSTEINE`).
  **Postkarte** (📮): Bild vom Dorf mit Dorfname und Zahlen zum Herzeigen am Gerät – nichts wird verschickt.
- **Dorf für Kinder freischalten:** im Admin „Neue App“ → Datei `spiele/dorf.html`, Fach „Allgemein“;
  mit „versteckt“ lässt es sich vorher selbst testen.
- **Feste (Etappe 5):** Halloween, Weihnachten und Ostern kommen ins Dorf, sobald das passende Event im
  Admin unter **🧭 Pass → Events** an ist (ein Schalter für Pass und Dorf). Sind zwei an, läuft im Dorf das
  erste. Jedes Fest hat eine eigene Währung (🎃 Kürbiskerne, 🍪 Lebkuchen, 🥚 Ostereier; Startgeschenk 5,
  +3 je erfülltem Tagesauftrag), ein Festgebäude mit 3 Stufen auf der **Festwiese** (außerhalb des
  Dorfquadrats, rechts unten), 4 Deko-Stücke, einen Gast mit 5 Geschichten-Aufträgen (Sammelstücke) und
  eine Mechanik: Adventskalender (eine Tür je Übungstag) oder Suche (täglich versteckt sich etwas im Dorf).
  Nach dem Fest bleibt alles: Deko bleibt stehen (Festkiste 🎁 zum Aufstellen/Versetzen), das Festgebäude
  kommt in die Festkiste und steht beim nächsten Fest wieder da, Währung verfällt nicht. Neues Fest =
  neuer Eintrag in `dorf-inhalte.json` → `EVENTS` (Id wie in `lernwelt-inhalte.json` → `EVENTS`); Modelle
  sind dort Klötzchen-Listen (`g`/`p`/`f`, kein Code). Ein Pass-Event ohne Dorf-Eintrag bekommt Wimpel.
- **Flächenplan** (`dorf-inhalte.json` → `FLAECHEN`): Festwiese, Deko-Plätze, Verstecke und reservierte
  Umland-Bereiche für Etappe 6 (Landschaft) und 7 (neues Gebiet). Dauer-Animationen (Schnee, Blätter,
  Versteck, Begleiter) laufen mit höchstens 30 Bildern/s, nur sichtbar, mit Pause nach 60 s ohne Antippen.
- **Lebendiges Dorf (Etappe 6):** Bewohner laufen auf den Gassen zwischen den Bauplätzen (`FLAECHEN` →
  `wege.gitter`, nie durch Häuser) zu ihren Lieblingszielen (`BEWOHNER[].ziele`: Gebäude-Id, `dorfplatz`,
  `haeuser`, `festwiese` oder eine Landschafts-Id) und wieder nach Hause; die Bürgermeister·in spaziert mit
  ihrem Pass-Begleiter über den Dorfplatz. Antippen eines Bewohners zeigt, wer das ist.
  **Landschaft** (`LANDSCHAFT`): Bach, Felder, Wald, Felswand, Holzlager, Windmühle, Obstwiese, Hühner,
  Schafe, Enten und der Weg mit Schild „Hier geht es bald weiter“ wachsen ohne Kosten mit Rathaus, Ansehen,
  Bewohnern und Gebäuden (Bedingung `ab`); Neues erscheint als Neuigkeit und im Sammelbuch („Rund ums Dorf“).
  **Dorf-Deko** (`DEKO`) kommt genauso in die Kiste 🎁. Gebäude werden mit Vertex-Farben zu einem Mesh
  gebacken (weniger Draw-Calls für ältere iPads).
- **Challenges** (`CHALLENGES`, `CHALLENGE_WERTE`): je zwei Wochen, im Wechsel ab `start` oder von der Lehrkraft
  im Admin (🏘️ Dorf → 🏆 Challenges) für bestimmte Klassen gestartet (`config.json` → `dorf.challenges`,
  `dorf.challengeRotation: false` schaltet den Wechsel ab; braucht den aktuellen Worker). Arten: Aufträge,
  Übungstage, gute Runden in Fächern, verschiedene Apps, Runden ab 90 %. Belohnung: Ansehen, Gold und eine
  Trophäe (🥉🥈🥇) im Sammelbuch. **Bonus-Gebäude** (Musikpavillon ab 2, Aussichtsturm ab 5 Trophäen; Modell als
  Klötzchen in `GEBAEUDE[].stufen`). **Marktplatz:** Holz ↔ Stein tauschen, Kurs je Stufe in `MARKT`.
- **Feinschliff (Etappe 6c):** Kein Reset, alte Spielstände laufen weiter.
  - **Heute-Leiste** oben im Dorf: alle offenen Aufträge zum Antippen (`LernDorf.offeneAuftraege()`),
    „Du kannst bauen“ (`bauMoeglich()`) und das Sparziel.
  - **Bau-Tafel als Schublade:** im Hochformat von unten, im Querformat rechts; ✕ oder Esc schließt.
    Querformat (ab 900 px) mit zwei Spalten: Dorf links (bleibt stehen), Aufträge und Brett rechts.
    Neuigkeiten und „Willkommen zurück“ (eigener Speicher `lernwelt-dorf-besuch`, nicht im Sicherungscode)
    stehen in einem Kasten unter den Aufträgen.
  - **Startseite:** rote Zahl am Knopf „🏘️ Mein Dorf“ in der Kopfleiste (offene Aufträge, seit v97 ohne eigene Zeile) und „📌 Dorf 1/2“ an den App-Kacheln
    (`index.html` lädt dafür `gemeinsam/dorf-kern.js`; nur, wenn das Dorf begonnen und freigeschaltet ist).
  - **Sparziel** (`zg` im Spielstand): „🎯 Als Ziel merken“ in der Bau-Tafel; Anzeige im Dorf und in der
    Meldung der Lern-Apps. Verschwindet von selbst, wenn gebaut.
  - **Rohstoff-Lenkung** (`AUFTRAEGE.tag.rohstoffLenkung`, Start 0,7): so viele neue Aufträge bringen den
    Rohstoff, der fürs Ziel bzw. im Vorrat fehlt.
  - **Runden je App:** Admin → Motivation → 🏘️ Mein Dorf → Apps (`apps[].dorfRunden`, 1–10), gilt für neue Aufträge.
  - **Lehrer-Zettel** (Platz 5, `config.json` → `dorf.lehrerZettel`: `{ id, start, bis, app, text, runden, klassen }`):
    im Admin unter 📣 Lehrer-Zettel; hängt von start bis bis oben am Brett, pro Kind nur einmal, Belohnung wie ein
    Tagesauftrag, kein Tausch. **Braucht den aktuellen Worker.**
  - **Fleißzettel** (Platz 6, `AUFTRAEGE.fleiss`): einmal am Tag, wenn alle Tageszettel erledigt sind, mit halber Belohnung.
  - **Werkstatt-Bonus** (`AUFTRAEGE.werkstatt`): +25 % für schon geübte Apps mit höchstens 1 Meisterschafts-Stern
    (nicht zusätzlich zum Lange-nicht-gespielt-Bonus).
  - **Briefe auf Englisch** (`BEWOHNER[].geschichten[].en`, `AUFTRAEGE.bewohner.englischAnteil` 0,5): Bewohner-Auftrag in
    einer Englisch-App → kurzer Brief auf Englisch mit aufklappbarer deutscher Fassung.
  - **Jahreszeiten** (`JAHRESZEITEN` in `dorf-inhalte.json`, nur Optik): Frühling, Sommer, Herbst, Winter nach Datum;
    ein Fest mit eigener Stimmung hat Vorrang.

## Room Detective (spiele/room-detective.html)

Englisch-Spiel mit zwei Modi, je Runde 3 Zimmer bzw. 3 Fälle, Lesen oder Hören (Sprachausgabe des iPads):

- **🏠 Zimmer einrichten:** Ein Kunde schreibt, wohin die Dinge sollen („Put the cat under the bed, please.“). Das Kind
  zieht die Dinge aus der Kiste ins Zimmer (oder: Ding antippen, dann Platz antippen; Ding im Zimmer antippen → zurück).
  Gegenstände und Möbel zeigen nur Bilder. Jeder Platz im Zimmer kennt seine Aussagen (der Platz zwischen Bett und Tisch
  ist „next to the bed“, „next to the table“ und „between the bed and the table“) – die Aufträge werden aus echten Plätzen
  gebaut, sind also immer lösbar. Stufe 1: on, under, in · 2: + next to, in front of · 3: + behind, between.
- **🕵️ Detektiv:** 4/6/8 Verdächtige als SVG-Figuren (ohne WebGL). Hinweise wie „The thief has got a dog.“ – das Kind
  streicht alle, auf die der Hinweis nicht passt. Falsch gestrichen → die Person widerspricht („But I can swim!“); nach dem
  zweiten Fehlversuch wird richtiggestellt. Stufe 1: has got · 2: + can, is wearing · 3: + Verneinungen, Haarlänge.
- **Wertung:** nur der erste Versuch je Satz bzw. Hinweis zählt (`LernSpiel.speichereRunde`, skill `room-detective:<modus>:<stufe>`).
  Ab 80 % wird die nächste Stufe frei. Spielstand `lernwelt-room-detective` (nur Stufen und Zähler, nicht im Sicherungscode –
  XP und Sterne laufen wie immer über den Pass).
- **Inhalte erweitern:** `daten/room-detective.json` – neue Gegenstände (Emoji + Wort aus dem Buch), Kundennamen, Fälle,
  Satzrahmen je Stufe. Neue Möbel brauchen zusätzlich eine Zeichnung und Plätze im Code (`MOEBEL_SVG`, `moebelPlaetze`).

## Die Insel (spiele/insel.html)

Kleine, offene 3D-Welt im Klötzchen-Stil: Die Kinder laufen mit ihrer Pass-Figur per Joystick über eine Insel; das
Gelernte verändert später die Welt (Hinkommen, Bauen, Handeln – nie eingeblendete Fragen). Plan: Aktionsplan „Die
Insel“ (8 Etappen). Auf der Startseite als „Meine Insel“ (Eintrag über den Admin).

- **Stand: Etappe 7 – Einbindung in die Lernwelt.** Welt mit drei Gebieten aus `daten/insel.json`: **Hafendorf** (Süden,
  Startgebiet, offen), **Baumeister-Tal** (Nordwesten, hinter einem Meeresarm – öffnet in Etappe 5 die Fähre) und
  **Kartenleser-Hochland** (Nordosten, hinter Fluss und Steilkante – öffnet die Brücke aus dem Tal). Geschlossene Gebiete
  sperren den Weg (Wasser, Steilkante, Zaun am Fährsteg, Hinweis beim Anlaufen); beim Betreten eines Gebiets erscheint
  sein Name. Schilder mit 📜 lesen.
- **Aufträge im Hafendorf** (`gemeinsam/insel-auftraege.js`, Bausteine in `daten/insel-auftraege.json`): Fünf Bewohner
  (Tom, Mia, Mr Brown, Mrs Patel, Sam) mit eigenen Looks (`gemeinsam/insel-figuren.js`) geben beim Ansprechen einen
  Auftrag auf Englisch. **Person finden** („Please find the girl with a yellow T-shirt.“ → hingehen, 🔍 „Bist du es?“),
  **Ding bringen** („Please bring me three eggs. The eggs are next to the red house.“ → Warenkiste finden, ✋ genau so oft
  nehmen – die Anzahl wird vorgelesen –, 🎁 der richtigen Person geben; Korb antippen = leeren) und **Paket suchen**
  („My parcel is next to the shop.“ → 📦 das richtige Paket öffnen). Die Welt prüft: falsche Person, falsches Ding,
  falsche Anzahl oder leeres Paket = falscher Versuch (Antwort auf Englisch, der Auftrag bleibt offen). **Gewertet wird
  nur der erste Versuch**; 5 Aufträge = 1 Runde → `LernSpiel.speichereRunde` (XP, Sterne, Dorf-Aufträge; skill
  `insel:hafen:<stufe>`). Ab 4 von 5 wird die nächste Stufe frei: 1 = next to, Farben, Zahlen bis 6 · 2 = behind,
  in front of, between, has got, Zahlen bis 9 · 3 = Simple Past, Zahlen bis 12. Pausenmenü: Stufe, **Lesen oder Hören**
  (beim Hören steht der Auftrag nicht da, 🔊 spielt ihn ab), Auftrag überspringen (zählt nicht).
  Bewohner, Warenkisten und Paket-Orte stehen je mindestens 20 Blöcke auseinander, und Ziele liegen nie beim
  Auftraggeber – Durchprobieren kostet Laufweg. Je Stufe entstehen mehrere Hundert verschiedene Aufträge.
- **Bauen** (`gemeinsam/insel-bauen.js`): nur auf festen Bauplätzen (`bauplaetze` in `insel.json`). Wer auf einem
  Bauplatz steht (oder 1 Block daneben), bekommt 🧱 „Bauen“: Raster über dem Platz, die Kamera schaut steiler von oben,
  Antippen setzt einen Block (➕) bzw. entfernt ihn (➖); Material aus der Leiste (Holz, Stein, Zaun, Dach). Joystick und
  Kamera bleiben aktiv; kurzes Antippen ohne Wischen zählt als „Tippen“. Nur das betroffene Weltstück wird neu gebaut
  (≈ 1 ms). Auf den Platz, auf dem die Figur steht, kommt kein Block; Zäune kann man nicht besteigen.
  **Bauplan** am Bauplatz (`plan`): `rand` (Rand aus `block`, höchstens `tor` Lücken), `flaeche` (ganze Fläche) oder
  `muster` (`bloecke: [[dx, dy, dz, 'BLOCK'], …]`); ✅ „Prüfen“ zeigt fehlende oder falsche Stellen kurz rot.
  `vorrat: "frei"` = Material ohne Ende, sonst zählt das Inventar (`stand.inventar`, ab Etappe 5 vom Händler und aus
  Aufträgen). **Werkstatt** im Hafendorf (neben dem blauen Haus): Übungs-Bauplatz mit freiem Material und dem Bauplan
  „Zaun mit Tor“ – ohne XP. Die Bauplätze im Baumeister-Tal folgen in Etappe 5.
- **Fähre und Baumeister-Tal** (Etappe 5): Nach der ersten Runde im Hafendorf gibt Sam (Fährmann) den **Fähr-Auftrag**
  (englisch, „Please bring me four fish …“) → das Tal ist offen, der Zaun am Fährsteg verschwindet, ⛴️ „Übersetzen“ an
  beiden Stegen. Im Tal gibt **Frau Stein** (Baumeisterin) Bauaufträge auf Deutsch mit Geld fürs Material, **Herr Holz**
  verkauft im Holzhandel (Preise am Schild; Waren wählen, Münzen/Scheine auf den Tresen legen, Wechselgeld kommt zurück):
  **Zaun** (Weide a × b m, Pfosten alle 1 m → Umfang 2·(a+b) Pfosten; Stufe 3 mit Tor), **Gemüsefeld** (r Reihen mit
  je s Setzlingen; Stufe 3: n Pflanzen in r Reihen), **Lager** (Zahl in Tausender-/Hunderter-/Zehner-/Einerkisten, je
  Sorte höchstens 9; Stufe 3 als Zahlwort), **Holzhandel** (bestellte Waren kaufen und passend bezahlen – der Preis steht
  nicht dabei). ✅ auf dem Bauplatz lässt die Welt prüfen (Lücke → „die Schafe laufen weg“); zu viel gekauftes Material
  zählt als Rechenfehler. Ein neuer Auftrag räumt seinen Bauplatz frei (Material zurück ins Inventar). 5 Aufträge = 1
  Runde (`insel:tal:<stufe>`), ab 4 von 5 nächste Stufe. Nach der ersten Tal-Runde: **die Brücke ins Hochland** – Fluss
  in Metern (aus der Welt), Bretter à 50 cm, 2 Bretter je Brückenstück; trägt sie (eine Reihe über die ganze Lücke),
  ist das Kartenleser-Hochland offen (Aufträge dort ab Etappe 6). Bausteine: `daten/insel-auftraege.json` → `tal`
  (Bewohner, Preise, Namen, Satzrahmen je Art und Stufe, Fähr-Texte); Bauplätze in `insel.json` mit `material`,
  `frei` (Material ohne Kauf, z. B. Kisten) und `verbrauch` (z. B. `{ "PLANKE": 2 }`).
- **Kartenleser-Hochland** (Etappe 6, `gemeinsam/insel-karte.js`): Landmarken Turm, Steinkreis und alte Eiche, zwei
  Wegweiser. **Lea** (Kartenleserin) gibt Schatz-Aufträge auf Deutsch: **Planquadrat** (Stufe 1: „Der Schatz liegt im
  Planquadrat C1“), **Kompass und Schritte** (ab Stufe 2: „Geh vom Turm 10 Schritte nach Westen und dann 10 Schritte
  nach Norden“ – 1 Schritt = 1 Block) und **Maßstab** (Stufe 3: „vom Steinkreis aus 3 cm nach Süden, 1 cm = 5 Schritte“).
  **Kompass** am Bildschirmrand (dreht sich mit der Kamera, Norden = oben auf der Karte), **Schatzkarte** 🗺️ aus den
  Weltdaten gezeichnet (Gelände, Planquadrate A–D / 1–5, Landmarken, Nordpfeil, Maßstabsleiste) – bewusst ohne
  „Du bist hier“ und ohne Schätze. Sechs gleich aussehende Erdhügel (je mindestens 20 Blöcke auseinander, jeder in einem
  eigenen Planquadrat); ⛏️ am falschen Hügel verbraucht den ersten Versuch. Gefundene Schätze werden **Sammelstücke**
  (`funde`, 8 Stück, im Pausenmenü). 5 Schätze = 1 Runde (`insel:hochland:<stufe>`). Bausteine:
  `insel-auftraege.json` → `hochland` (Bewohner, Landmarken mit `von`, Schätze, Satzrahmen je Art und Stufe, Maßstab,
  Sammelstücke); Planquadrate: `raster` in `insel.json`. Aufträge werden aus allen Paaren Schatz–Landmarke gebildet
  (Maßstab nur bei Vielfachen von 5); derselbe Schatz kommt frühestens nach drei anderen wieder.
- **Einbindung in die Lernwelt** (Etappe 7): Die **Spielsperre** gilt wie bei allen Spielen (navbar.js). **Freigaben**:
  Katalog-Thema `allg.5.insel` (Infokarte „Meine Insel“) sperrt das ganze Spiel; einzelne Stufen und Bauaufträge hängen
  an den Freigaben der Lern-Themen (`insel-auftraege.json` → `freigaben`): Hafendorf Stufe 2 = `en.5.have-got`, Stufe 3
  = `en.5.simple-past`, Gemüsefeld = `ma.5.kopf.einmaleins`, Lager = `ma.5.stellenwert`. Gesperrte Stufen stehen im
  Pausenmenü mit 🔒, gespielt wird dann die höchste offene Stufe (Stufe 1 ist nie gesperrt, die Brücke auch nicht);
  freigeschaltete Stufen bleiben im Spielstand. **Wortkarten aus „Meine Themen“**: Im richtigen Paket im Hafendorf liegt
  eine Wortkarte (englisches Nomen mit Übersetzung) aus den Vokabeln, die das Kind schon geübt hat – ohne geübte
  Vokabeln keine Karte. **Avatar-Jubel** (`LernAvatar.appear`) am Rundenende und wenn sich ein Gebiet öffnet.
  **Lehrer-Links** siehe „Links mit Voreinstellungen“.
- **Auftrags-Bausteine erweitern** (`daten/insel-auftraege.json`): `bewohner` (Platz-ID aus `insel.json`, Look aus den
  Avatar-Teilen, `merkmale` – müssen zum Look passen und dürfen bei keinem anderen Bewohner vorkommen –, `ort`, `saetze`
  für Small Talk), `quellen` (Warenkisten: Wort `eins`/`viele`, Emoji, Farbe, Ortsangabe je Stufe), `suchorte`
  (Paket-Orte mit Ortsangabe je Stufe), `saetze` (Satzrahmen je Auftragsart und Stufe; Platzhalter `{typ} {er} {Er}
  {ihn} {m} {m2} {ort} {ort3} {kl} {n} {dinge} {viele} {qort} {port}`), `antworten`, `anzahl` je Stufe. `pruefen.py`
  prüft Plätze, Looks, eindeutige Merkmale, Abstände und Platzhalter.
- **Weltdaten (`daten/insel.json`):** von Hand gepflegt: `start`, `gebiete` (id, name, zeichen, fach, offen/hinweis),
  `vorlagen` (Gebäude-Typen: breite, tiefe, hoehe, wand, ecke, dach, boden – Blocknamen aus `LernInselWelt.BLOCK`),
  `gebaeude` (id, vorlage, x, z, tuer, Farben überschreibbar), `plaetze` (Stellen für Bewohner: an einem Gebäude oder
  frei), `wege`, `stege`, `bauplaetze` (für Etappe 4–5, werden geebnet, Pflöcke an den Ecken), `schilder`,
  `absperrungen` (Zaun, solange das Gebiet zu ist), `frei` (keine Bäume), `baeume` (seed, Dichte je Gebiet).
  Erzeugt: `hoehen` und `gebietskarte` (je 96 Zeilen à 96 Zeichen) mit `python3 werkzeuge/insel_karte.py` – das Werkzeug
  schreibt nur diese beiden Felder. **Bewohner-Plätze stehen mindestens 20 Blöcke auseinander** (Laufweg statt
  Durchprobieren); `pruefen.py` prüft das und die übrigen Angaben.
- **Spielstand `lernwelt-insel`** (in der Sicherungskarte, `gemeinsam/sync.js`): `{ v, pos, gebiete, auftraege, stufen,
  bau, funde, opt, t }` – `auftraege.hafen = { aktiv, runde: { n, richtig }, verlauf, korb, runden }`,
  `stufen.hafen = { frei, wahl }`, `opt = { seiten, vorlesen, lesart }`, `bau = { <platz-id>: [[dx, dy, dz, block], …] }`
  (nur das Gebaute, relativ zur Ecke des Bauplatzes), `inventar = { <block>: Anzahl }`, `geld` (Euro im Geldbeutel),
  `auftraege.tal`/`stufen.tal` und `auftraege.hochland`/`stufen.hochland` wie beim Hafendorf, `funde` (IDs der
  Sammelstücke). Gespeichert wird nach jedem Schritt (Position höchstens alle 5 s), beim Pausieren und beim
  Verlassen; nur Abweichungen von der Grundwelt (Bauplätze ab Etappe 4). Freischaltungen werden nie entfernt, unbekannte
  Felder bleiben erhalten; höchstens 20 000 Zeichen. Startbildschirm „Weiterspielen“ setzt an der gespeicherten Stelle
  fort (ist sie nicht mehr begehbar, geht es am Startpunkt los). Pausenmenü: offene und geschlossene Gebiete,
  Einstellungen. `?debug=1`: im Pausenmenü alle Gebiete zum Testen öffnen (wird nicht gespeichert).
- **Steuerung:** Joystick erscheint links unter dem Daumen (Totzone, ab 70 % Auslenkung rennen, Richtung relativ zur
  Kamera); rechts wischen dreht die Kamera, beim Vorwärtslaufen schwenkt sie langsam hinter die Figur. Stufen von einem
  Block steigt die Figur von selbst hoch, an Wänden gleitet sie entlang; Wasser und Inselrand sind gesperrt. Steht eine
  Wand hinter der Figur, weicht die Kamera nach oben aus. Pausenmenü: Seiten tauschen (Linkshänder), Vorlesen.
  Lehrer-PC: WASD/Pfeiltasten, Q/E Kamera, Leertaste Aktion, Esc Pause.
- **Grafik für ältere iPads:** je Weltstück ein Mesh mit Vertex-Farben (`MeshLambertMaterial`, keine Texturen, keine
  echten Schatten, nur Schattenflecken), Meer als eine Fläche, Bewohner gebacken (`LernInselWelt.backe`), Sichtweite
  32 Blöcke mit Nebel, höchstens 30 Bilder pro Sekunde, Pixel-Ratio höchstens 1,5, Pause bei verdeckter Seite. Bei
  „Bewegung reduzieren“ keine Kamerafahrten. Ohne WebGL: Ersatzanzeige mit Link zu den anderen Spielen.
- **Probelauf auf dem ältesten Schul-iPad:** `spiele/insel.html?debug=1` zeigt Bildrate, Draw-Calls, Dreiecke,
  Startzeit und Position. Go: mindestens 30 Bilder pro Sekunde, Start unter 5 Sekunden (aus dem Offline-Speicher),
  2–3 Kinder laufen ohne Erklärung los, keine hängenden Finger. 20–30 Bilder → nachbessern (Sichtweite `SICHTWEITE`,
  Pixel-Ratio, Weltgröße); unter 20 → No-Go (Gebiete als feste isometrische Szenen wie im Dorf).
  `?seed=TEXT` zeigt statt der Weltdaten die Testinsel aus Etappe 1 (ohne Gebiete, ohne Speichern).
- **Dateien:** alle Insel-Dateien (`spiele/insel.html`, `gemeinsam/insel-*.js`, `daten/insel*.json`) stehen in
  `sw.js` NACHLADEN – `pruefen.py` prüft das. Block-, Gebiets-, Platz-, Bauplatz-, Auftrags- und Sammelstück-IDs nie
  umbenennen (sie stehen im Spielstand `lernwelt-insel`); Block-Nummern in `BLOCK` nie umnummerieren.
