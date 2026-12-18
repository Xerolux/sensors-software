# Design: Fork-Auffrischung „NRZ-2026-136-B2" (ESP8266 / Arduino)

- **Stand:** 2026-12-18
- **Repo:** `Xerolux/sensors-software` (Fork von `opendata-stuttgart/sensors-software`), Branch `feature/fork-refresh`
- **Status:** Freigegeben am 2026-12-18 im Chat. Kernumfang, alle optionalen Bausteine außer dem MOSFET-Stromschalter, dazu WebUI-Auffrischung und eigenes Firmware-Update per Browser-Upload.

## 1. Hintergrund und Ziele

Der Fork läuft auf einem NodeMCU v3 mit **SDS011** (UART: TX→D1, RX→D2, Versorgung direkt aus Vin) und **BME280** (I2C D3/D4). Er erweitert die Firmware um MQTT mit Home-Assistant-Discovery und eine SCD30-Autokalibrierung.

Ziele dieser Auffrischung:

1. Abhängigkeiten, CI und Doku auf den neuesten Stand bringen.
2. Die eigene Erweiterung MQTT/HA funktionsfähig machen (sie funktioniert heute Ende-zu-Ende nicht).
3. Das Ausfallen des SDS011 erkennen, eindämmen und wiederanlaufen.
4. Keine Wirrwerte mehr vom BME280 bei I2C-Störungen.
5. Gezielt Fehler beheben, die in Reviews und im Upstream-Issues-Tracker belegt sind.
6. Den Diff gegenüber Upstream kleiner halten, damit Merges konfliktarm bleiben.
7. Das Community-Update entfernen und durch ein eigenes Update per Browser-Upload ersetzen.
8. Das WebUI modernisieren (hell, mit automatischem Dunkelmodus).

## 2. Rahmenbedingungen und Entscheidungen

| Thema | Entscheidung | Herkunft |
|---|---|---|
| Zielhardware | Nur ESP8266 (NodeMCU v3), Arduino | vom Nutzer gewählt |
| ESP-IDF | Nicht möglich (gibt es für den ESP8266 nicht) | vom Nutzer bestätigt |
| Vorgehen | Chirurgisch, merge-freundlich: gleiche Dateien, Upstream-Stil (Tabs, Allman-Klammern) | vom Nutzer gewählt |
| Umbaurecht | Nur eigener Code (MQTT/HA, SCD30-Teile, Watchdog, Update-Seite, WebUI-Stylesheet) darf umgebaut werden | Empfehlung |
| Verhalten | Bleibt identisch, außer an den in Abschnitt 9 dokumentierten Fehlerstellen | – |
| Bibliotheken | Exakt pinnen (reproduzierbare Releases, entspricht dem Kommentar in `platformio.ini`) | Empfehlung, im Design bestätigt |
| Upstream-PRs | #1076 und #1042 übernehmen | vom Nutzer gewählt (alles Optionale) |
| Firmware-Update | Nur Upload im Browser; kein Download von URL, keine automatische Prüfung | vom Nutzer gewählt |
| WebUI | Modern hell, Dunkelmodus automatisch nach Systemeinstellung | vom Nutzer gewählt |
| MOSFET-Stromschalter | Nicht Bestandteil (der Nutzer baut keinen ein) | vom Nutzer abgelehnt |

Nicht-Ziele: Umbau der 6.500-Zeilen-`.ino`, Zusammenfassen der 28 Env-Blöcke, ESP32/IPv6, TLS für MQTT, Legacy-Skripte (Python 2, Perl, R, Lua).

## 3. Ist-Messung (Baseline, Branch `master`, Env `nodemcuv2`)

| Kennzahl | Wert |
|---|---|
| RAM statisch | 38.828 B (`.bss` 30.448 + `.data` 2.104 + `.rodata` 6.276) |
| Flash | 751.603 B |
| Compiler-Warnungen in Projektquellen (`-Wall -Wextra`) | 3 (alle in der leeren `mqttCallback`) |
| Buildzeit Env `nodemcuv2` | 79 s kalt, 41 s warm |
| Build `airrohr-update-loader` auf Windows | **schlägt fehl** |
| MQTT/HA-Discovery | **funktioniert nicht** (Puffer 256 B, falsche Schlüssel) |

## 4. Abhängigkeiten, Build, CI, Doku

**`airrohr-firmware/platformio.ini`**
- Plattform bleibt `espressif8266@4.2.1` (neueste Veröffentlichung, Arduino Core 3.1.2 ist der letzte Core-Release).
- Bibliotheken werden exakt gepinnt: OneWire 2.3.8, LiquidCrystal_I2C 1.1.4, Adafruit BMP085 1.2.4, Adafruit HTU21DF 1.1.2, Adafruit SHT31 2.2.2, DallasTemperature 4.1.0 (vorher `^4.0.6`), SparkFun SCD30 1.0.20, PubSubClient 2.8, ArduinoJson 7.4.3, ThingPulse OLED 4.6.2, TinyGPSPlus 1.1.0, Adafruit BusIO 1.17.4.
- Der Kommentar „reflecting the Arduino Core 2.7.4 release" wird korrigiert.
- `board_build.ldscript` wird `eagle.flash.4m1m.ld` (vorher `eagle.flash.4m3m.ld`), siehe Abschnitt 6.

**CI (`.github/workflows/`)**
- `actions/checkout@v7`, `actions/setup-python@v7` (Python 3.13), `actions/cache@v6`, `actions/upload-artifact@v7`, `softprops/action-gh-release@v3`.
- `pip3 install platformio` wird auf die Version gepinnt, mit der der vollständige Build lokal nachgewiesen wird (bevorzugt 6.2.0, sonst 6.1.19).
- Cache für `~/.platformio/.cache`, Schlüssel aus `platformio.ini` und Workflows (vorher pip-Cache mit Schlüssel auf eine nicht existierende `requirements.txt`).
- `permissions: contents: read` (Release-Workflow: `contents: write`), `concurrency` pro Workflow und Ref.
- Der `create:`-Trigger entfällt (baut zusätzlich zum ersten Push).
- Ein Job. Push auf `master`/`beta*`: alle 30 Envs. Pull-Requests und Push auf `feature/**`: nur `nodemcuv2` und `nodemcuv2_en`.
- Der Update-Loader wird nicht mehr gebaut und nicht mehr als Artefakt hochgeladen (Abschnitt 6). Das Verzeichnis `airrohr-update-loader` bleibt erhalten.

**Update-Loader (nur Reparatur, damit er lokal baut)**
- `airrohr-update-loader/platformio_script.py`: Der Git-Symlink wird durch eine echte Datei ersetzt, die das geteilte Skript des Firmware-Projekts ausführt.
- `lang = loader` wird zu `custom_lang = loader`.
- `platformio_script.py` (Firmware) legt `builds/` relativ zum Projektverzeichnis an (`env.GetProjectDir()`), nicht relativ zum Arbeitsverzeichnis.

**Aufräumen und Doku**
- Verwaister `.gitmodules`-Eintrag für `esp8266-arduino/ppd42ns-wificonfig-ppd-sds-dht/lib/TinyGPSPlus` entfernen (Pfad existiert im Baum nicht).
- `Contributing.md`: Build-Abschnitt auf PlatformIO/Core 3.1.2 und die aktuellen Bibliotheken aktualisieren.
- `SOFTWARE_VERSION_STR` → `NRZ-2026-136-B2` und Eintrag in `Versions.md` (letzter Schritt).

**Upstream-PR #1076** (openSenseMap-API-Key): Config-Feld `sensemap_apikey` (Passwort, leer = aus), Formularfeld, `Authorization`-Header beim Senden an openSenseMap. `airrohr-cfg.h` wird über `airrohr-cfg.h.py` neu erzeugt.

## 5. MQTT / Home Assistant (eigener Code, wird neu geordnet)

| # | Ist | Soll |
|---|---|---|
| C1 | Discovery-Pakete 349–380 B, Puffer 256 B, `publish()` schlägt still fehl | Veröffentlichung gestreamt über `beginPublish`/`write`/`endPublish`; kein Pufferlimit, kein größerer Puffer |
| C2 | 14 Value-Templates verweisen auf nie gesendete Schlüssel | Schlüssel wie in der Firmware emittiert (Tabelle unten) |
| C3 | Publish-Ergebnis wird ignoriert, „sent" wird immer geloggt | Sendeergebnis prüfen; Discovery gilt erst nach erfolgreichem Versand aller Nachrichten als gesendet |
| C4 | Reconnect bei jedem Loop-Durchlauf, blockierend | Frühestens alle 30 s, beim Start sofort; `setKeepAlive(60)`, `setSocketTimeout(5)`; nach jeder Wiederverbindung wird die Discovery erneut gesendet |
| C5 | Daten-Payload: zweite JSON-Parse mit zwei `JsonDocument`en (2–3 KB Heap-Spitze), toter `String payload` | Payload direkt aus den Sensorfragmenten ableiten, ohne JSON-Parse (Regel unten) |
| C6 | 117 Discovery-Texte als RAM-Literale (2.628 B) | Tabelle mit PROGMEM-Strings: −2,6 KB RAM |
| C7 | Leere `mqttCallback`, doppelte Fehlerlog-Zeile, `sps30_pm4` mit `device_class: pm10` | entfernt bzw. korrigiert |
| C8 | PPD42NS hat keine Entities | `ppd_pm10` (`P1`), `ppd_pm25` (`P2`) |

**Schlüssel-Zuordnung (bisheriger Template-Schlüssel → emittierter Schlüssel)**

| Entity | Bisher | Neu |
|---|---|---|
| dht_temp / dht_humi | `DHT_T` / `DHT_H` | `temperature` / `humidity` |
| htu21d_temp / htu21d_humi | `HTU21D_T` / `HTU21D_H` | `HTU21D_temperature` / `HTU21D_humidity` |
| sht3x_temp / sht3x_humi | `SHT3X_T` / `SHT3X_H` | `SHT3X_temperature` / `SHT3X_humidity` |
| bmx280_temp | `BMX280_T` | `BME280_temperature`, Fallback `BMP280_temperature` |
| bmx280_press | `BMX280_P` | `BME280_pressure`, Fallback `BMP280_pressure` |
| bme280_humi | `BME280_H` | `BME280_humidity` |
| bmp_temp / bmp_press | `BMP_T` / `BMP_P` | `BMP_temperature` / `BMP_pressure` |
| ds18b20_temp | `DS18B20_T` | `DS18B20_temperature` |
| scd30_co2 / temp / humi | `SCD30_CO2` / `_T` / `_H` | `SCD30_co2_ppm` / `SCD30_temperature` / `SCD30_humidity` |
| dnms_noise | `DNMS_LA` | `DNMS_noise_LAeq` |
| gps_alt | `GPS_alt` | `GPS_height` |

Unverändert: SDS, PMS, HPM, NPM, IPS, SPS30, `GPS_lat`, `GPS_lon`, `signal`. Objekt-IDs, Entity-Namen und Geräte-Block (`dev`) bleiben wie bisher.

**Payload-Regel (Zustand, pro Sendeintervall):** Aus `data` werden alle Objekte des Arrays `sensordatavalues` übernommen, jedes als `"<value_type>":"<value>"`. Ausgenommen sind `samples`, `min_micro`, `max_micro`, `interval`. Werte bleiben Zeichenketten wie bisher. Ist `sds_read` an, wird `"sds_ok":0|1` angehängt (1 = im letzten Messzyklus gültige Frames empfangen). Dazu ein HA-`binary_sensor` „SDS011 Fehler" (`device_class: problem`, nur bei `sds_read`), damit eine Benachrichtigung möglich ist.

## 6. Firmware-Update: Community raus, eigenes Update rein

**Befund.** Die Firmware lädt Updates von `firmware.sensor.community` (Zweitstufen-Loader). Für einen Fork ist das falsch: Die MD5 stimmt nie überein, der Fork würde beim ersten Update-Check durch die Upstream-Firmware ersetzt.

**Warum ein neues Flash-Layout nötig ist.** Der `Update`-Mechanismus des Arduino-Core schreibt das neue Image in den freien Teil des App-Bereichs; der Bootloader kopiert es beim Neustart an den Anfang. Dafür müssen **beide** Images in den App-Bereich passen. Mit dem heutigen Layout `eagle.flash.4m3m.ld` (App 1 MB, Dateisystem 3 MB) ist das unmöglich (752 KB + 752 KB > 1 MB) – der Grund, warum Upstream den Zweitstufen-Loader gebaut hat. Mit `eagle.flash.4m1m.ld` (App ca. 2,8 MB, Dateisystem 1 MB) passt es mit viel Luft.

**Folge für den Nutzer:** Das erste Flashen mit dem neuen Layout muss **per USB** erfolgen. Das Dateisystem liegt dann an einer anderen Stelle, die alte Konfiguration ist weg und muss **einmalig neu eingegeben** werden. Danach funktionieren Updates über den Browser.

**Soll**
- Entfernt werden: `twoStageOTAUpdate()`, `fwDownloadStream()`, `fwDownloadStreamFile()`, `launchUpdateLoader()`, die Konstanten `FW_DOWNLOAD_HOST`, `FW_DOWNLOAD_PORT`, `FW_2ND_LOADER_URL`, `OTA_BASENAME`, `PAUSE_BETWEEN_UPDATE_ATTEMPTS_MS`, die Config-Felder `auto_update` und `use_beta` samt Checkboxen, Sprachwahl und Statuszeilen. Alte Schlüssel in `config.json` werden ignoriert.
- Neue Seite **`/firmware`** im WebUI: aktuelle Version und Build-Datum, Dateiwahl (`.bin`), Fortschritt, Ergebnis. Der Upload läuft per `XMLHttpRequest` an `/update`.
- **`/update`** wird von einem eigenen Upload-Handler bedient, der dem `ESP8266HTTPUpdateServer` des Core nachgebildet ist (Feldname `firmware`). Der eigene Handler ist nötig, weil die Core-Klasse den SDS011 nicht vor dem Flashen stoppen kann und bei leerem Passwort die Anmeldung ganz abschaltet. Zugang wie bei `/config`: mit Basis-Login, wenn aktiviert; im Konfigurationsmodus ohne Login.
- Vor dem Flashen wird der SDS011 (und PMS/HPM) gestoppt (Abschnitt 7, E1), weil der Neustart sonst den Sensor abstürzen lassen kann.
- Die NTP-Zeitsynchronisierung bleibt (sie wird für TLS und Zeitstempel gebraucht).

## 7. SDS011-Watchdog (neuer eigener Code)

Befund: Die Firmware schickt Kommandos blind (`SDS_cmd()` liefert `cmd != Stop`), hat keine Ausfallerkennung und keine Wiederanlauf-Logik. Im Upstream-Tracker (#675, #894, #875, #892, #586, #746) ist belegt: Ein abgestürztes Sensor reagiert auf kein serielles Kommando, ein NodeMCU-Neustart hilft nicht, nur Strom wegnehmen. Außerdem stürzt das Sensor gelegentlich ab, wenn der NodeMCU bei laufendem Sensor neu startet.

| # | Maßnahme | Verhalten |
|---|---|---|
| E1 | Sensor vor Neustart stoppen | `sensor_restart()` sendet `Stop` an SDS011 (und PMS/HPM, falls aktiv), bevor WLAN und Seriell heruntergefahren werden |
| E2 | Robust starten | Im Lese-Fenster: kommt 2 s nach dem letzten Start-Kommando kein gültiges Frame, werden `ContinuousMode` und `Start` erneut gesendet, höchstens 5 Mal pro Fenster |
| E3 | Erkennen | `sds_fail_cycles` zählt Messzyklen in Folge ohne ein einziges gültiges Frame (`sds_val_count == 0`); ein Zyklus mit mindestens einem Frame setzt auf 0 |
| E4 | Sanfter Wiederanlauf | Bei jedem 3. fehlgeschlagenen Zyklus (3, 6, 9 …): RX leeren, `serialSDS` neu initialisieren (`end()`, `begin()`, `enableIntTx`, Timeout), `ContinuousMode` + `Start`; Zähler `sds_soft_recoveries` |
| E5 | Sichtbar | Statusseite: Zeile „SDS011" mit `OK` oder `NO DATA (n)`, Zeile „SDS011 recoveries" mit dem Zähler; `sds_ok` per MQTT (Payload-Regel in Abschnitt 5) |

Grenze: E4 behebt Fehler auf der NodeMCU-Seite (verlorene Initialisierung, hängende SoftwareSerial). Ein abgestürztes Sensor braucht eine Stromunterbrechung; der Nutzer baut dafür **keinen MOSFET** ein, also gibt es bewusst **keine** GPIO-Schaltung in der Firmware.

## 8. BME280: keine Wirrwerte mehr

Befund: `read8`/`read16_LE`/`read24` ignorieren die Ergebnisse von `endTransmission()` und `requestFrom()`. Ein gestörtes Lesen liefert 0xFF-Bytes, also 0xFFFFFF. Das ist nicht der NaN-Sentinel 0x800000; der Wert wird verrechnet und als Temperatur um −141 °C oder um 200 °C gesendet (Upstream #739, #1012, #996, #926). `readPressure()` liefert bei Division durch 0 den Plausibelwert 30000 Pa.

Soll (`bmx280_i2c.cpp/.h`):
- Ein Fehlerflag wird gesetzt, wenn `endTransmission() != 0` oder `requestFrom() != n`.
- `readTemperature`, `readPressure`, `readHumidity` liefern NaN, wenn das Flag gesetzt ist. Division durch 0 in `readPressure` ergibt NaN.
- `begin()` schlägt fehl, wenn das Lesen der Kalibrierdaten fehlschlägt.

Soll (`fetchSensorBMX280`):
- Plausibilitätsbereich −40…85 °C, 300…1100 hPa, 0…100 %. Liegt ein Wert außerhalb oder ist er NaN, wird wie bisher im Fehlerzweig verfahren (Fehler-Sentinels, Log „BMP/BME280 read failed").
- Luftfeuchte wird nur bei gültigem Wert gesendet.
- Nach 5 Fehlern in Folge wird der Sensor über `initBMX280()` mit der zuletzt erfolgreich initialisierten Adresse neu initialisiert (inkl. `setSampling`), höchstens einmal je 5 Fehler. Das fängt den Fall ab, dass der Sensor allein einen Spannungseinbruch hatte und danach keine Messung mehr startet (Upstream #439).

## 9. Gezielte Fehlerbehebungen

| # | Stelle | Fehler | Soll | Beleg |
|---|---|---|---|---|
| G1 | `webserver_config_send_body_post`, Passwort-Zweig | Alle Passwörter werden mit `LEN_CFG_PASSWORD` (65) kopiert; `pwd_mqtt` und `pwd_influx` sind 90 Zeichen lang | Kopieren mit `c.cfg_len + 1` | fork |
| G2 | `display_values`: `screens[8]` | Bis zu 12 Einträge möglich, Schreiben über das Arrayende | `screens[12]` und Index-Prüfung | #718 |
| G3 | `readConfig` | Fällt bei Parse-Fehler bereits auf `config.json.old` zurück, schreibt die intakte Konfiguration aber nicht als `config.json` zurück | Beim Laden aus `.old`: `rewriteConfig = true` | #986, #1035 |
| G4 | `connectWifi`, statische IP | Leeres DNS-Feld → statische IP wird komplett ignoriert | Leeres DNS → Gateway als DNS | #657, #1009 |
| G5 | `fetchSensorHTU21D`, `fetchSensorBMP`, `fetchSensorSHT3X` | Temperaturkorrektur fehlt | `+ readCorrectionOffset(cfg::temp_correction)` | #1044 |
| G6 | `readCorrectionOffset` | Nur eine Nachkommastelle (`-0.55` → `-0.5`) | Zwei Nachkommastellen | #853, #927 |
| G7 | `webserver_serial` | `/serial` ohne Login lesbar | `webserver_request_auth()` | – |
| G8 | `wifiConfig` | AP-Passwort steht im Klartext im Log | Nur „gesetzt" oder „offen" loggen | – |
| G9 | `wlan_ssid_to_table_row` | SSID unescaped in HTML (`innerHTML`) | `& < > ' "` escapen | – |
| G10 | `fetchSensorDS18B20` | `count == MAX_ATTEMPTS` verwirft einen gültigen 5. Wert | auf Gültigkeit von `t` prüfen | – |
| G11 | `fetchSensorSPS30` | Division durch `SPS30_measurement_count == 0` → „nan" in JSON | Bei 0 Messungen Fehler-Sentinels und keine JSON-Ausgabe | – |
| G12 | Config-POST, numerische Werte | `time_for_wifi_config = 0` schließt das Konfigurationsportal sofort; Ports über 65535 werden ohne Prüfung übernommen | `time_for_wifi_config` mindestens 60 000 ms; Schlüssel `port_*` höchstens 65535 | – |
| G13 | `NPM_get_state`, `NPM_start_stop`, `NPM_version_date`, `NPM_temp_humi`, `fetchSensorNPM` | `while (!serialNPM.available())` ohne Timeout und `yield()` → Watchdog-Reset bzw. Bootloop ohne Sensor | Warten mit 1 s Timeout und `yield()`; bei Timeout Rückgabe mit Fehlerwert und Abbruch | #1020 |
| G14 | Übersetzungen | JP `INTL_SEND_TO` ohne `{`; EN kyrillisches `о` in „only"; FR/LU Apostroph zerstört `alt`-Attribut; Template `#define INTL_LANG "";` mit Strichpunkt; CN falscher Platzhalter | je eine Zeile | – |
| G15 | `form_select_lang` | Kroatisch fehlt in der Auswahl | Option `HR` zurück | fork |

## 10. Merge-Hygiene und kleine Optimierungen

- Reine Whitespace-Umformatierung gegenüber Upstream zurückdrehen (59 Zeilen in `airrohr-firmware.ino`, `defines.h`, `airrohr-cfg.h.py`; ausgenommen sind 9 Zeilen mit geänderten String-Literalen und 14 Zeilen, deren Einrückung aus einer Strukturänderung des Forks folgt). Nachweis: `firmware.bin` ist vor und nach diesem Schritt identisch.
- Auskommentierten Code (`//server.addHandler…`) entfernen; Einrückung der MQTT-Zeilen in `airrohr-cfg.h.py` angleichen.
- `RESERVE_STRING(data, LARGE_STR)` → `XLARGE_STR` (weniger `realloc` des langlebigen Daten-Strings).
- `LoggingSerial::popLines()`: Puffer einmal reservieren statt byteweise `+=`.
- Stylesheet-Adresse bekommt eine Versionsangabe, damit Browser nach einem Firmware-Update nicht 30 Tage das alte Stylesheet aus dem Cache nehmen.

## 11. WebUI: modern hell mit automatischem Dunkelmodus

Die Seiten werden aus PROGMEM-Schnipseln und `String`s in `start_html_page()` … `end_html_page()` aufgebaut; das Stylesheet `WEB_PAGE_STATIC_CSS` in `html-content.h` wird unter `/<LANG>_s1?r=css` ausgeliefert und nutzt nur wenige Klassen (`.b`, `.s_red`, `.s_green`, `.v`, `.wifi`, `.tabs/.tab/.panels/.panel/.radio`, `.canvas`, `.footer`, `.content`). Die Logik der Seiten bleibt unberührt.

| # | Baustein | Soll |
|---|---|---|
| U1 | Stylesheet | Vollständig neu, mit CSS-Variablen; System-Schrift; Karten mit abgerundeten Ecken und weichem Schatten; blaue Akzente; Schaltflächen in „primär" und „gefährlich"; Tabellen mit Linien statt Zebrastreifen; Tabs als Pillen; responsives Grid. Block `@media (prefers-color-scheme: dark)` tauscht nur die Variablen |
| U2 | Kopfzeile | `<meta name='color-scheme' content='light dark'>`; Kopf als Farbverlauf; Logo, ID und Version bleiben |
| U3 | Startseite | Kacheln für die aktuellen Werte (PM2.5, PM10, Temperatur, Luftfeuchte, Luftdruck, CO₂ – nur die Sensoren, die an sind und einen gültigen Wert haben), darunter die Links als Karten im Grid, neu: „Firmware-Update" |
| U4 | Seite `/firmware` | Karte mit aktueller Version und Build-Datum, Dateiwahl, Fortschrittsbalken, Ergebnis; nach erfolgreichem Update lädt die Seite nach 20 s neu |
| U5 | Texte | neun neue `INTL_*`-Schlüssel in allen 31 Sprachdateien (Deutsch in `intl_de.h`, Englisch sonst) |

## 12. Optionale Bausteine (vom Nutzer gewählt)

| # | Baustein | Umsetzung | Beleg |
|---|---|---|---|
| O1 | Upstream-PR #1042 | Übernehmen (Flash-Strings `F()` statt der RAM-Literale `FPSTR("…")` des PRs): `debug_outln_WiFi()` zeigt beim Verbinden den WLAN-Status statt Punkte, `display_debug()` loggt seinen Text, `debug_outln_info(const __FlashStringHelper*, int)` in `utils.cpp/.h` | – |
| O2 | Schnellere CI-Builds | Pull-Requests und `feature/**` bauen nur `nodemcuv2` und `nodemcuv2_en` | – |
| O3 | CORS | `Access-Control-Allow-Origin: *` auf `/data.json` und `/metrics` | #352 |
| O4 | Einstellbarer NTP-Server | Config-Feld `ntp_server` (String, 64 Zeichen, Default leer = Pool-Server); Formularfeld „NTP Server" hinter Messintervall/Konfigurationsmodus; `setupNetworkTime()` nutzt den eigenen Server als ersten, `1.pool.ntp.org` als Fallback | #1021 |
| O5 | Auto-Refresh der Werte-Seite | `/values` lädt sich per Skript alle `sending_intervall_ms` neu | #977 |

## 13. Nicht im Umfang

- GPIO-gesteuerte Stromversorgung des SDS011 (der Nutzer baut keinen MOSFET ein).
- Firmware-Download von URL und automatische Update-Prüfung.
- Upstream-PRs #1074, #1032, #1039, #1038, #992, #847, #845.
- Optimierungen für Hardware, die nicht verbaut ist (OLED, NPM/IPS-Parsing, DHT, DS18B20-Wartezeit), `add_Value2Json`, TLS für MQTT.

## 14. Verifikation

| Prüfung | Ziel |
|---|---|
| `pio run -e nodemcuv2` nach jedem Schritt | grün |
| `-Wall -Wextra` in Projektquellen | 0 Warnungen |
| RAM statisch | höchstens 36.300 B zuzüglich WebUI (Ziel: unter 37.000 B) |
| Flash | 751.603 B plus grob 20–40 KB (Stylesheet, Update-Server, Watchdog) |
| Whitespace-Schritt | `firmware.bin` md5-identisch |
| Alle 30 Envs | grün; Loader baut lokal |
| Watchdog-Zustandslogik und Payload-Transformer | Logiktest auf dem PC (Wegwerf-Harness außerhalb des Repos) |
| WebUI | Seiten werden im Build ausgeliefert; Layout am Desktop und in Handy-Breite per Screenshot geprüft (lokal gerenderter Kopf der Seiten) |
| NTP-Feld und CORS | Config speichern/lesen; `/data.json` und `/metrics` setzen den Header |
| CI | grün nach Push; Push nur nach Freigabe durch den Nutzer |

Nicht prüfbar ohne Hardware: Flashen im Gerät, OTA-Upload, Sensorverhalten. Dafür gibt es eine Checkliste für den Nutzer: einmalig per USB flashen, Konfiguration neu eingeben, OTA-Upload testen, Konfigurationsportal, SDS011-Werte, Watchdog-Test mit abgezogener Sensorleitung, HA-Entities inklusive BME280, 48 h Dauerlauf.

## 15. Lieferung

Branch `feature/fork-refresh` im lokalen Klon, ein Commit je Schritt in dieser Reihenfolge: 10 → 4 → 12 (O1, O3–O5) → 9 → 8 → 5 → 7 → 6 → 11 → 12 (O2) → Version und `Versions.md`. Kein Push ohne Freigabe.
