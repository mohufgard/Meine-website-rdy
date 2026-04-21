# Persönliches Dashboard

Responsive Next.js-Dashboard für **Handy und PC** mit:

- aktuellem Wetter am Standort
- 3-Tage-Vorschau
- automatischer Wetter-Aktualisierung alle 20 Minuten
- Anzeige von "Zuletzt aktualisiert"
- Task-Verwaltung mit Priorität, Beschreibung, Fortschritt, Erledigt-Button und Löschen
- Link-Sammlung mit Suche, Öffnen und Löschen
- Dark Mode als Standard

## Start lokal

```bash
npm install
npm run dev
```

Dann im Browser öffnen:

```bash
http://localhost:3000
```

## Deployment auf Vercel

1. Projekt nach GitHub hochladen
2. Repository in Vercel importieren
3. Deploy ausführen

Es wird keine zusätzliche `.env`-Datei benötigt.

## Hinweise

- Die Wetteranzeige nutzt die Standortfreigabe des Browsers.
- Tasks und Links werden lokal im Browser über `localStorage` gespeichert.
- Die Wetterdaten werden clientseitig über die Open-Meteo API geladen.
