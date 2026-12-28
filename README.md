# HabitFlow – Fitness Habit Tracker (PWA)

Ein moderner, schlanker Fitness-Habit-Tracker als Progressive Web App (PWA) – optimiert für das iPhone („Zum Home-Bildschirm“).

## Features
- **Tägliches Abhaken:** Große, angenehme Touch-Buttons für die tägliche Fitness-Übung inkl. 7-Tage-Rückblick.
- **Flexible Trainings-Intervalle:**
  - Täglich
  - Bestimmte Wochentage (z. B. *Jeden Dienstag Hula-Hoop* oder *Mo, Mi & Fr*)
  - Alle X Tage (z. B. alle 2 Tage)
  - Flexibles Wochenziel (z. B. 3× pro Woche)
- **Konfetti-Regen & Streak-Animation:** Jedes Abhaken startet einen flüssigen Canvas-Konfetti-Regen und zeigt animiert den aktuellen, intervall-bewussten Streak an.
- **Fortschritt & Kalender:** Monats-Heatmap, Best-Streak und Übersicht pro Training.
- **Offline-fähig & Datenschutzfreundlich:** Daten werden lokal im Browser gespeichert (inkl. JSON-Backup-Export & -Import).
- **Subpath-fähig:** Alle Pfade (`manifest.webmanifest`, `sw.js`, Icons, Assets) sind relativ und funktionieren sowohl unter `/` als auch unter `/habit/`.

## Auf dem iPhone installieren
1. URL in **Safari** öffnen.
2. Unten auf **Teilen** tippen.
3. **„Zum Home-Bildschirm“** auswählen.

## Lokal starten
```bash
npx -y firebase-tools@latest emulators:start --only hosting
```

## Live-URL & Firebase Hosting
- **Firebase-Projekt:** `habit-worldbereiser`
- **Live-URL:** https://habit-worldbereiser.web.app
- **Custom Domain:** `https://habit.worldbereiser.de` (über Firebase Hosting Custom Domain verknüpfbar)

### Neu deployen
```bash
npx -y firebase-tools@latest deploy --only hosting
```
