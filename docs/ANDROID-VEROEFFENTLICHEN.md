# Android-App veröffentlichen (Google Play)

Stand: 2. Dezember 2026. Alles läuft über GitHub – kein eigener Rechner nötig.

## 1. Was gebraucht wird – kurz

- **Für Google Play:** eine **AAB-Datei** (`SolarCheck-play.aab`, „Android App Bundle“).
  Seit August 2021 nimmt Google für neue Apps nur noch AAB an, keine APK.
- **Zum Ausprobieren auf einem Android-Handy:** eine **APK-Datei** (`SolarCheck.apk`). Die lässt sich
  direkt installieren, ist aber nichts für den Store.
- Beide baut GitHub automatisch (Workflow „Android-App bauen“). Die App zielt auf Android 16
  (API 36) – das verlangt Google seit 31. August 2026 für neue Apps.

## 2. Google-Play-Konto (macht der Besitzer der App)

1. Auf <https://play.google.com/console> ein Entwicklerkonto anlegen. Einmalig 25 US-Dollar.
2. **Kontotyp wählen – wichtig:**
   - **Organisation** (Firma, braucht eine D-U-N-S-Nummer, kostenlos bei Dun & Bradstreet,
     Beantragung dauert einige Tage): Die App kann nach der Prüfung direkt veröffentlicht werden.
   - **Privatperson:** Vor der Veröffentlichung muss ein **geschlossener Test mit mindestens
     12 Testern** laufen, die **14 Tage am Stück** dabei bleiben. Erst danach lässt sich die
     Veröffentlichung beantragen.
   - Hat der Besitzer eine Firma, ist das Organisationskonto der kürzere Weg.
3. Google prüft die Identität. Das kann ein paar Tage dauern.

## 3. Name und App-ID festlegen (vor dem ersten Upload)

- Die **App-ID** `pt.solarcheck.algarve` lässt sich nach dem ersten Upload **nie mehr ändern**.
- „SolarCheck“ ist als Marke eingetragen (siehe `docs/RECHTLICHES.md`). Erst den endgültigen Namen
  klären, dann bei Bedarf hier ändern: `capacitor.config.ts` (`appId`, `appName`),
  `android/app/build.gradle` (`namespace`, `applicationId`) und
  `android/app/src/main/res/values/strings.xml`. Das erledigt Claude auf Zuruf.

## 4. Upload-Schlüssel einmalig erzeugen (iPad, ca. 10 Minuten)

Google verlangt, dass jede hochgeladene Datei mit einem eigenen Schlüssel unterschrieben ist.

1. **Passwort festlegen:** In GitHub das Repository öffnen → **Settings** → links
   **Secrets and variables** → **Actions** → **New repository secret**.
   Name: `ANDROID_KEYSTORE_PASSWORD`, Wert: ein langes Passwort (mindestens 12 Zeichen).
   **Das Passwort zusätzlich sicher aufschreiben** (z. B. im Passwort-Manager).
2. **Schlüssel erzeugen:** Oben **Actions** → links **„Android-Schlüssel erstellen (einmalig)“** →
   **Run workflow** → grüner Knopf **Run workflow**. Nach etwa einer Minute ist der Lauf grün.
3. Den Lauf antippen → unten bei **Artifacts** auf **android-upload-schluessel** tippen. Die ZIP-Datei
   landet in der Dateien-App. Antippen entpackt sie.
4. Im entpackten Ordner `ANDROID_KEYSTORE_BASE64.txt` öffnen → Text komplett markieren → Kopieren.
5. Wieder **Settings → Secrets and variables → Actions → New repository secret**.
   Name: `ANDROID_KEYSTORE_BASE64`, Wert: den kopierten Text einfügen → **Add secret**.
6. **Aufbewahren:** Den ganzen Ordner (mit `solarcheck-upload.jks`) und das Passwort an einem
   sicheren Ort ablegen und dem Besitzer der App geben. Ohne diesen Schlüssel kann niemand Updates
   hochladen. (Geht er verloren, kann der Besitzer in der Play Console einen neuen beantragen.)
7. **Aufräumen:** Im Lauf bei **Artifacts** auf den Papierkorb tippen. Der Download verschwindet
   sonst erst nach einem Tag von selbst.

## 5. App bauen

1. **Actions** → links **„Android-App bauen“** → **Run workflow** → **Run workflow**.
2. Nach etwa 5–8 Minuten ist der Lauf grün. Unten bei **Artifacts** liegt
   **SolarCheck-android-&lt;Nummer&gt;** mit:
   - `SolarCheck-play.aab` → für Google Play
   - `SolarCheck.apk` → zum Ausprobieren auf einem Android-Handy
3. Ohne Upload-Schlüssel (Schritt 4) entsteht nur `SolarCheck-test.apk` zum Ausprobieren.

**Rot mit „Rechtliches vollständig?“:** Für die Store-Version müssen die Angaben im Impressum
vollständig sein (`src/data/betreiber.json`, Anleitung `docs/RECHTLICHES.md`). Das ist Absicht –
ohne Impressum und Datenschutzerklärung darf die App nicht in den Store.

## 6. Auf einem Android-Handy ausprobieren

1. `SolarCheck.apk` aufs Handy bringen (z. B. per Mail oder Google Drive) und antippen.
2. Android fragt, ob Apps aus dieser Quelle installiert werden dürfen → erlauben → **Installieren**.
3. Neue Versionen lassen sich darüber installieren; die Daten bleiben erhalten.
   (Ausnahme: `SolarCheck-test.apk` ohne Schlüssel – davor die alte Version löschen.)

## 7. In der Play Console hochladen

1. **App erstellen:** Name, Sprache Englisch, „App“, „Kostenlos“.
2. **App-Inhalte** ausfüllen – alle Antworten stehen in `store/README.md`
   (Datenschutz-URL, Werbung: nein, Datensicherheit: keine Daten erhoben, Einstufung, Zielgruppe).
3. **Store-Eintrag:** Texte und Bilder aus dem Ordner `store/` (EN, DE, PT).
4. **Testen → Geschlossener Test** (bei Privatkonto Pflicht, sonst empfohlen) bzw. **Produktion**:
   Neue Version erstellen → `SolarCheck-play.aab` hochladen. Bei der ersten Version
   **„Play App-Signatur“** bestätigen – Google verwaltet dann den eigentlichen App-Schlüssel.
5. Zur Prüfung senden. Die erste Prüfung dauert meist einige Tage.

## 8. Updates

1. Änderungen wie gewohnt auf `main` bringen; für eine neue Store-Version die Versionsnummer in
   `package.json` erhöhen (Claude macht das mit dem Changelog).
2. Workflow **„Android-App bauen“** erneut starten. Die interne Nummer (versionCode) steigt bei
   jedem Lauf von selbst – Google verlangt das.
3. Neue `SolarCheck-play.aab` in der Play Console als neue Version hochladen.

## Technik (für Entwickler)

- Capacitor 8 (`capacitor.config.ts`), Android-Projekt in `android/` (eingecheckt).
  `npm run android:sync` baut die Web-App mit `BASE_PATH=/` und kopiert sie hinein.
  Capacitor 9 braucht Node 24; das Projekt läuft auf Node 22 (`.nvmrc`).
- `src/lib/native.ts` + `SolarCheckNativePlugin.java`: Drucken/PDF, Dateien teilen (Datensicherung),
  Anhänge öffnen, Zurück-Taste innerhalb der App. Im Browser greifen die Web-Varianten.
- Kein Service Worker in der App (Dateien liegen im Paket, Updates über den Store).
- Icons, Startbild und Store-Bilder: `npm run android:assets` (braucht Playwright).
- Signieren: `.github/workflows/android.yml` liest `ANDROID_KEYSTORE_BASE64` und
  `ANDROID_KEYSTORE_PASSWORD` (Alias `upload`). Schlüssel niemals einchecken (`*.jks` in `.gitignore`).
