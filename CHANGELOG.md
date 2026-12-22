# Changelog · airRohr Xerolux Fork

## NRZ-2026-136-B7 · 22. Dezember 2026

### Luftdruck in Home Assistant

- Die MQTT-Discovery für BME280, BMP280 und BMP180 rechnet den Stationsdruck von Pa in hPa um. B6 zeigte beispielsweise 94.110 Pa als 94.110 hPa an. B7 liefert für die Home-Assistant-Entität 941,1 hPa.
- Fehlende, nicht numerische oder nicht positive Druckwerte ergeben in Home Assistant den Zustand „unbekannt“. Die Vorlagen werden im Firmware-CI mit gültigen und fehlerhaften MQTT-Daten getestet.
- Die Rohwerte im MQTT-Topic und in `/data.json` bleiben in Pa. Dashboard, Gerätekennungen, Entitätskennungen und Discovery-Topics bleiben unverändert.

Nach dem Update sendet die Station bei aktivierter Discovery die korrigierten Beschreibungen beim nächsten MQTT-Verbindungsaufbau. Nach dem nächsten Messzyklus den Wert mit dem Stationsdruck im Dashboard vergleichen. Eine eigene Division durch 100 auf der Discovery-Entität entfernen. Eine Umrechnung direkt aus Rohdaten bleibt nötig. Bereits gespeicherte Messwerte werden durch das Firmware-Update nicht rückwirkend geändert.

## NRZ-2026-136-B6 · 18. Dezember 2026

Erstes GitHub-Release dieses Forks. Der Vergleich unterscheidet den letzten [GitHub-Release-Tag von Sensor.Community, NRZ-2020-133](https://github.com/opendata-stuttgart/sensors-software/releases/tag/NRZ-2020-133), und den späteren [Upstream-Quellstand e43cf8f](https://github.com/opendata-stuttgart/sensors-software/blob/e43cf8fde5b60c555c143ec358aee884418ff82e/airrohr-firmware/airrohr-firmware.ino), der sich als `NRZ-2024-135` meldet. Der folgende Abschnitt beschreibt die Änderungen von Xerolux gegenüber diesem Quellstand.

### Änderungen im Xerolux-Fork

**Dashboard und Geräteseiten**

- `/` und `/values` zeigen ein responsives Dashboard mit fünf Messkarten. `/values` ergänzt die vollständigen Sensorgruppen, darunter Taupunkt, Luftdruck auf Meereshöhe und WLAN-Qualität, sofern die Sensoren diese liefern.
- Die Messwertansicht bietet Zeitfenster von einer Stunde bis zu sieben Tagen, CSV-Export und einen lokalen JSON-Import. Der Browser speichert höchstens sieben Tage und 10.080 Messpunkte pro Gerät. Ohne geöffneten, sichtbaren Tab entstehen Lücken.
- Konfiguration, Status, Firmware-Update, Debug und die Bestätigungen für Neustart und Löschen teilen sich Navigation, Hell-/Dunkelmodus und mobile Bedienelemente. Die klassischen Ansichten bleiben über `/?classic=1` und `/values?classic=1` erreichbar.
- PlatformIO bettet HTML, CSS und JavaScript gzip-komprimiert ein. Die Geräteoberfläche benötigt weder CDN noch separaten Dateisystem-Upload.

**Diagnose und Konfiguration**

- Debug startet immer mit Stufe 0. Gespeicherte Altwerte werden ignoriert. Änderungen über `/debug` gelten nur bis zum nächsten Neustart. Bei ausgeschaltetem Debug entfällt die Abfrage von `/serial`. Die aktive Anzeige ist auf 32.768 Zeichen begrenzt.
- Änderungen der Debug-Stufe erfolgen per POST. Alte Lesezeichen mit `?lvl=` aktivieren keine Protokollierung mehr.
- Konfigurierbarer NTP-Server, statische IP auch ohne DNS, korrigierte Verarbeitung längerer Passwörter und numerischer Eingaben, maskierte Sonderzeichen in WLAN-Namen. Der serielle Abruf berücksichtigt die konfigurierte Anmeldung.
- `/data.json` und `/metrics` unterstützen CORS. Die Dashboard-Abfrage ergänzt Messzähler und Gerätekennung. Das reguläre JSON-Format bleibt erhalten.

**Sensoren und Anbindungen**

- Der SDS011-Watchdog erkennt ausbleibende Werte, startet den Sensor erneut und kann die serielle Verbindung wiederherstellen. Der Zustand ist über die Statusseite und MQTT als `sds_ok` verfügbar.
- Der BME280 verwirft unplausible Werte nach I²C-Fehlern und initialisiert sich nach wiederholten Fehlern neu. Weitere Korrekturen betreffen Temperaturkorrekturen, DS18B20, SPS30, Next PM und die Displayauswahl.
- MQTT und Home Assistant Discovery nutzen korrigierte Schlüssel und gestreamte Discovery-Nachrichten. Ergänzt wurden PPD42NS-Entitäten, ein SDS011-Fehlerstatus und ein Mindestabstand von 30 Sekunden zwischen MQTT-Verbindungsversuchen.
- openSenseMap unterstützt einen API-Schlüssel. Beiträge aus den Upstream-PRs [#1076](https://github.com/opendata-stuttgart/sensors-software/pull/1076) und [#1042](https://github.com/opendata-stuttgart/sensors-software/pull/1042) sind eingeflossen.

**Installation und Updates**

- Das ESP8266-Ziel nutzt Arduino Core 3.1.2, PlatformIO-Plattform 4.2.1 und das 4-MB-Layout mit 1 MB SPIFFS. Beim Wechsel von einem abweichenden Layout einmal über USB flashen. Vorher Einstellungen sichern.
- Der automatische Community-Updater wurde durch den Browser-Upload unter `/firmware` ersetzt. Jeder Upload prüft die konfigurierte Authentifizierung und das vollständige Firmware-Abbild.
- `make_config.py` und `merge_flash_image.py` unterstützen vorbereitete USB-Installationen. Individuelle Konfigurationsdateien und kombinierte Abbilder mit Zugangsdaten gehören nicht ins Release.

### Prüfung von B6

[GitHub Actions, Lauf 26](https://github.com/Xerolux/sensors-software/actions/runs/50330178519) hat beide NodeMCU-Umgebungen erfolgreich gebaut.

| Umgebung | Flash laut PlatformIO | Statischer RAM |
| --- | ---: | ---: |
| `nodemcuv2` (DE) | 763.719 / 1.044.464 Byte | 35.952 / 81.920 Byte |
| `nodemcuv2_en` (EN) | 763.679 / 1.044.464 Byte | 35.968 / 81.920 Byte |

Der deutsche Build wurde auf einem ESP8266 mit SDS011 und BME280 per OTA installiert. Geprüft wurden der Neustart, Debug aus, Dashboard, Sensorliste, alle vier Konfigurationsreiter sowie die Status-, Firmware- und Bestätigungsseiten. Die Tests haben weder die Gerätekonfiguration gelöscht noch Änderungen am WLAN gespeichert.

## Bereits bei Sensor.Community enthalten

Zwischen `NRZ-2020-133` und dem übernommenen Stand `NRZ-2024-135` kamen unter anderem folgende Änderungen hinzu. Diese Funktionen stammen aus dem Originalprojekt.

- Die 134er-Entwicklung ergänzte Taupunkt, Luftdruck auf Meereshöhe, statische IP-Adressen und weitere Übersetzungen.
- SCD30, Piera Systems IPS-7100 und der Dauerbetrieb des Next PM wurden ergänzt. Hinzu kamen experimentelles Energiesparen, kürzere GPS-Aktualisierungen und weitere Statusinformationen.
- Weitere Änderungen betrafen die TLS-Bibliotheken und Zertifikate, die Anzeige von Netzwerk- und Konfigurationsfehlern sowie Build-Abhängigkeiten.

Quellen und Details stehen in der [ursprünglichen Versionshistorie](https://github.com/opendata-stuttgart/sensors-software/blob/e43cf8fde5b60c555c143ec358aee884418ff82e/airrohr-firmware/Versions.md), im [Vergleich seit dem letzten Release-Tag](https://github.com/opendata-stuttgart/sensors-software/compare/NRZ-2020-133...e43cf8fde5b60c555c143ec358aee884418ff82e) und in der [Versionshistorie dieses Forks](airrohr-firmware/Versions.md).
