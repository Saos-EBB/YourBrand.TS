# Build-Log

## 2026-12-21 — chore(media): handle removed meme sounds and demo audio
**Was:** Meme-Sounds (frontend/media, ban-audio), backend/demoAudio, workwork.mp3 und ein Manga-Panel per filter-repo aus Tree und Historie entfernt (Rezept rezepte/YourBrand.TS-paths-rk3.txt). Sperr-Bildschirm hat jetzt eine leere Sound-Liste und bleibt stumm; README/ASSETS sagen, wo eigene Dateien hingehören.
**Nicht gebaut:** Keine Ersatz-Sounds, kein eigener Fallback-Ton; die Pfade für Admin-Ton und Profil-Audio bleiben im Code, fehlende Dateien laufen wie bisher ins catch bzw. in die Seed-Warnung.
