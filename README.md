# BikeFit Lab · Motion Studio V1.0

[Web-App öffnen](https://stoni1971.github.io/bikefit-lab/)

Statische browserbasierte Bike-Fitting-Anwendung für Rennrad, Gravel und MTB. Basis: BikeFit Lab V0.3 und [MediaPipe Tasks Vision 0.10.21](https://github.com/google-ai-edge/mediapipe) (Apache-2.0). Kein Backend, API-Schlüssel oder Build-Schritt.

## Nutzung
1. Seitliche Aufnahme auf dem Trainer erstellen (15–30 s; MP4/H.264 empfohlen). Sichtbare Körperseite, Bike und gewünschten Analysebereich wählen.
2. KI-Analyse starten. Bibliothek, WASM und Full Pose Landmarker (float16 v1) werden von externen Servern geladen. Videobilder bleiben im Browser.
3. Messübersicht, Erkennungsquote je Winkel, Einzelbilder und Verlauf prüfen. Bei weniger als 50 % bzw. weniger als 12 brauchbaren Bildern pro Winkel erscheint kein Gesamtmesswert. Knie-Maximum und 95. Perzentil sind getrennt ausgewiesen.
4. Setup, Notizen und Messung speichern. Später eine weitere Aufnahme mit derselben Körperseite und Perspektive vergleichen. Persönliche Sollbereiche können aus einem professionellen Fitting manuell hinterlegt werden.
5. Berichte über den Browser drucken oder als PDF sichern. Messungen als JSON exportieren oder auf einem anderen Gerät importieren. JSON-Backup umfasst die Messhistorie; persönliche Sollbereiche sind gerätebezogen.
6. Demo-Modus nutzt rein synthetische Zahlen und eine schematische Animation. Demo kann nicht als echte Messung gespeichert oder importiert werden.

## Datenschutz und Grenzen
Lokale Speicherung ist nicht geräteübergreifend. Die öffentlichen App-Dateien enthalten keine Videos oder gemessenen Personendaten. Externe CDN-Dienste erhalten normale Verbindungsdaten. Die 2D-Winkel hängen von Kamera, Perspektive, Körperpunkten und Bewegung ab. Die Erkennungsquote ist keine Genauigkeitsgarantie. Knie-Maximum ist keine exakte Pedalposition. Keine klinische Validierung, automatische mm-Korrektur oder universelle Sollwinkel. Reale Videoanalyse muss noch mit geeigneten Aufnahmen und iPhone geprüft werden.

## V1.1 – Konto und Synchronisation
- Supabase-Projekt des bestehenden Endurance Lab, eigene Tabelle `bikefit_lab_items` mit RLS (nur eigene Datensätze). Keine Änderung an bestehenden Tabellen. Der Client verwendet lediglich den öffentlichen Publishable Key.
- Einmalig `supabase.sql` in diesem Projekt anwenden, bevor die Cloud-Funktion nutzbar ist. Authentifizierung über E-Mail/Passwort. Bei Registrierung gegebenenfalls E-Mail bestätigen; die BikeFit-URL als erlaubte Redirect-URL konfigurieren, ohne vorhandene URLs zu entfernen.
- Ohne Login weiterhin lokaler Gastmodus. Nach Login **Lokale Daten übernehmen**, um lokale Messungen, Sollbereiche und gespeicherte Setups ins Konto zu kopieren. Bestehende Cloud-Einträge bleiben dabei erhalten.
- Bike-Setup separat speichern, Messungen über Messung speichern. Änderungen werden lokal vorgemerkt und im Hintergrund synchronisiert; auch nach Wiederverbindung. Bei Konflikten explizit lokale oder Cloud-Version wählen. Konto-Daten werden im Browser getrennt je Benutzer zwischengespeichert; beim Abmelden erscheint der Gastmodus.
- Kein Video-Upload. Backup-Export beinhaltet Messungen, gespeicherte Bike-Setups und Sollbereiche.
- Synchronisationslogik lokal mit `node sync.test.mjs` getestet. Datenbank und Login erst nach Migration durch End-to-End-Test validieren.
