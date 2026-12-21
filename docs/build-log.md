# Build-Log

## 2026-12-21 — chore(frontend): drop unused Instagram icon
**Was:** `social-instagram.png` wurde nach dem Entfernen des Links nirgends mehr benutzt. Datei raus, Eintrag in ASSETS.md angepasst.
**Nicht gebaut:** Historie unverändert, B2B-Env-Eintrag bleibt.

## 2026-12-21 — chore(backend): package name undefinedByChoice
**Was:** Der Platzhalter `XXX` im Backend-Paketnamen heißt jetzt `undefinedByChoice` (package.json + die zwei Namensfelder im Lockfile). `npm ls` und `nest build` laufen.
**Nicht gebaut:** Lockfile nicht neu erzeugt (npm hätte nebenbei 341 Zeilen umgebaut).

## 2026-12-21 — docs(readme): replace Why with own statement
**Was:** Die Why-Zeile in README.md und README.de.md ist jetzt Saos' eigene Aussage in Ich-Form statt des Entwurfstexts.
**Nicht gebaut:** Keine weiteren README-Änderungen, Why nicht erweitert.

## 2026-12-21 — chore(raygun): remove Instagram link from social menu
**Was:** Der private Instagram-Account soll nicht im öffentlichen Repo stehen. Mail und Telefon bleiben Platzhalter, das Menü verteilt die übrigen drei Icons automatisch (Positionen aus SOCIAL_ITEMS.length).
**Nicht gebaut:** Icon social-instagram.png und der Instagram-Eintrag der B2B-Seite (per Env-Variable, ohne Wert) bleiben; kein Ersatz-Link.

## 2026-12-21 — chore(media): handle removed meme sounds and demo audio
**Was:** Meme-Sounds (frontend/media, ban-audio), backend/demoAudio, workwork.mp3 und ein Manga-Panel per filter-repo aus Tree und Historie entfernt (Rezept rezepte/YourBrand.TS-paths-rk3.txt). Sperr-Bildschirm hat jetzt eine leere Sound-Liste und bleibt stumm; README/ASSETS sagen, wo eigene Dateien hingehören.
**Nicht gebaut:** Keine Ersatz-Sounds, kein eigener Fallback-Ton; die Pfade für Admin-Ton und Profil-Audio bleiben im Code, fehlende Dateien laufen wie bisher ins catch bzw. in die Seed-Warnung.
