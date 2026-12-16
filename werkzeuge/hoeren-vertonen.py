#!/usr/bin/env python3
# ═══════════════════════════════════════════════
#  LERNWELT – Listenings vertonen  (v154)
#  python3 werkzeuge/hoeren-vertonen.py STIMMEN-ORDNER [daten/hoeren/en6.json] [ID …]
#
#  Liest die Hörtexte (skript: [Rolle, Satz]) und erzeugt je Text eine MP3 (mono, 64 kbit/s, Lautheit -16 LUFS)
#  unter daten/hoeren/<audio>. Schreibt die Startzeit jedes Satzes als „zeiten“ (Sekunden) zurück in die JSON-Datei –
#  die App markiert damit beim Mitlesen den Satz und spielt einzelne Sätze noch einmal ab.
#  Läuft offline, ohne Online-Dienst: Piper TTS (pip install piper-tts) + ffmpeg.
#  Stimmen (.onnx + .onnx.json) von huggingface.co/rhasspy/piper-voices in STIMMEN-ORDNER legen:
#    en_GB-cori-high (gemeinfrei) und en_GB-vctk-medium (CC BY 4.0, 109 Sprecher „p225“ …).
#  Rollen: „cori“ = Ansage, sonst eine VCTK-Sprecher-ID. Nur Stimmen mit freier Lizenz verwenden und im
#  „nachweis“ der JSON-Datei nennen. Ohne ID-Liste werden alle Texte vertont.
# ═══════════════════════════════════════════════
import io, json, subprocess, sys, wave
from pathlib import Path

RATE = 22050
TEMPO = {'cori': 1.08}      # length_scale: > 1 = langsamer (Lernende); VCTK-Rollen 1.1
PAUSE_ANSAGE, PAUSE_ROLLE = 1.6, 0.55

def main():
    if len(sys.argv) < 2: sys.exit(__doc__ or 'STIMMEN-ORDNER fehlt')
    from piper import PiperVoice
    from piper.config import SynthesisConfig
    ordner = Path(sys.argv[1])
    datei = Path(sys.argv[2] if len(sys.argv) > 2 else Path(__file__).resolve().parent.parent / 'daten/hoeren/en6.json')
    nur = set(sys.argv[3:])
    D = json.loads(datei.read_text(encoding='utf-8'))
    cori = PiperVoice.load(str(ordner / 'en_GB-cori-high.onnx'))
    vctk = PiperVoice.load(str(ordner / 'en_GB-vctk-medium.onnx'))
    sid = vctk.config.speaker_id_map
    stille = lambda s: b'\x00\x00' * int(s * RATE)

    def satz(stimme, text):
        v, s = (cori, None) if stimme == 'cori' else (vctk, sid[stimme])
        buf = io.BytesIO()
        with wave.open(buf, 'wb') as w:
            v.synthesize_wav(text, w, syn_config=SynthesisConfig(speaker_id=s, length_scale=TEMPO.get(stimme, 1.1)))
        buf.seek(0)
        with wave.open(buf) as r: rate, daten = r.getframerate(), r.readframes(r.getnframes())
        if rate != RATE:
            daten = subprocess.run(['ffmpeg', '-loglevel', 'error', '-f', 's16le', '-ar', str(rate), '-ac', '1', '-i', '-',
                                    '-f', 's16le', '-ar', str(RATE), '-'], input=daten, capture_output=True, check=True).stdout
        return daten

    for t in D['texte']:
        if nur and t['id'] not in nur: continue
        teile, zeiten, pos = [stille(0.5)], [], 0.5
        for rolle, text in t['skript']:
            daten = satz(t['rollen'][rolle], text)
            zeiten.append(round(pos, 2))
            pause = stille(PAUSE_ANSAGE if rolle == 'Ansage' else PAUSE_ROLLE)
            teile += [daten, pause]
            pos += (len(daten) + len(pause)) / 2 / RATE
        ziel = datei.parent / t['audio']
        ziel.parent.mkdir(parents=True, exist_ok=True)
        # Lautheit angleichen ändert die Länge nicht – die Zeiten bleiben gültig
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(RATE), '-ac', '1', '-i', '-',
                        '-af', 'loudnorm=I=-16:TP=-1.5', '-ar', str(RATE), '-codec:a', 'libmp3lame', '-b:a', '64k', str(ziel)],
                       input=b''.join(teile), check=True)
        t['zeiten'], t['dauer'] = zeiten, round(pos)
        print(f"{t['id']}: {ziel.name} · {pos:.0f} s · {ziel.stat().st_size // 1024} KB")
    datei.write_text(json.dumps(D, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

if __name__ == '__main__':
    main()
