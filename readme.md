# airRohr · Xerolux Fork

[![Firmware CI](https://github.com/Xerolux/sensors-software/actions/workflows/airohr-firmware.yml/badge.svg?branch=master)](https://github.com/Xerolux/sensors-software/actions/workflows/airohr-firmware.yml) · [Firmware herunterladen](https://github.com/Xerolux/sensors-software/releases/tag/NRZ-2026-136-B7) · [Changelog](CHANGELOG.md) · [Hardware und Pinbelegung](airrohr-firmware/Readme.md)

Der Xerolux-Fork der [Sensor.Community-Firmware](https://github.com/opendata-stuttgart/sensors-software) zeigt die Luftqualität direkt im Browser. Der ESP8266 liefert Oberfläche, Symbole und Diagramme aus seinem Flash. Für die Anzeige genügt eine Verbindung zum Sensor im eigenen WLAN.

![Dashboard mit aktuellen Messwerten, Verlauf und Gerätestatus](docs/screenshots/overview.png)

*Live-Aufnahmen aus B6 von einem ESP8266 mit SDS011 und BME280. Gerätekennung und Netzwerkadresse sind ausgeblendet.*

## Vom Messwert zum Verlauf

<img src="docs/screenshots/mobile.png" width="270" align="right" alt="Mobile Ansicht des Dashboards im Dunkelmodus">

Die Adresse des Sensors im Browser öffnen. Auf dem Smartphone stehen die Messkarten in zwei Spalten. Auf dem Desktop stehen alle fünf nebeneinander. Eine Karte öffnet den passenden Verlauf für eine Stunde, sechs Stunden, einen Tag oder eine Woche.

| Seite | Funktion |
| --- | --- |
| [Übersicht](#vom-messwert-zum-verlauf) · `/` | PM2,5, PM10, Temperatur, relative Feuchte, Luftdruck und Gerätestatus |
| `/values` | Zusätzlich alle Sensorgruppen mit Einheiten, Taupunkt, Luftdruck auf Meereshöhe und WLAN-Qualität, soweit verfügbar |
| `/#data` | Messwerttabelle und CSV-Export. Die Tabelle zeigt maximal 300 Messungen, der Export enthält den gesamten lokalen Verlauf. |
| `/config` | WLAN, weitere Einstellungen, Sensoren und APIs |
| `/status` | Firmware, Laufzeit, Speicher, WLAN und Sensordiagnose |
| `/firmware` | Deutsche BIN-Datei auswählen, hochladen und Neustart abwarten |
| `/debug` | Protokollierung für die aktuelle Laufzeit aktivieren oder ausschalten |
| `/data.json` und `/metrics` | Messwerte und Metriken für andere Anwendungen |

**Wo bleibt der Verlauf?** Ein sichtbarer Dashboard-Tab fragt den Sensor regelmäßig ab. Der Browser speichert pro Sensor höchstens sieben Tage und maximal 10.080 Messpunkte. Bei jeder neuen Messung entfernt er ältere Einträge. Doppelte Messungen werden übersprungen. Ein geschlossener Tab zeichnet keine neuen Daten auf. Andere Browser haben einen eigenen Verlauf. Beim Löschen der Websitedaten geht dieser Verlauf verloren. Die Firmware legt dafür keine Dateien auf dem ESP an.

Über das Zahnrad lassen sich Stationsname und Datenquelle wählen. Eine importierte JSON-Datei dient der vorübergehenden Ansicht. Nach dem Neuladen erscheinen wieder die Messwerte des Geräts. Für die klassische Darstellung ohne Dashboard steht `/values?classic=1` bereit.

<br clear="all">

## Konfiguration und Diagnose

![Sensoren im Konfigurationsreiter auswählen](docs/screenshots/config.png)

**Debug ist nach jedem Neustart aus.** Frühere gespeicherte Debug-Stufen werden ignoriert. Für die Fehlersuche eine Stufe unter `/debug` wählen. Bei ausgeschaltetem Debug fragt die Seite keine seriellen Daten ab. Bei aktiver Ausgabe zeigt der Browser höchstens die letzten 32.768 Zeichen und pausiert die Abfrage im Hintergrund.

![Debug-Seite im Dunkelmodus mit ausgeschalteter Protokollierung](docs/screenshots/debug.png)

## Luftdruck in Home Assistant ab B7

Unter **System → Konfiguration → APIs** den MQTT-Versand und **Home Assistant Discovery** aktivieren. Beim Verbindungsaufbau aktualisiert die Station die vorhandenen Discovery-Einträge. Für BME280, BMP280 und BMP180 rechnet Home Assistant den Stationsdruck jetzt von Pascal in Hektopascal um. Aus `94110` Pa werden `941,1` hPa. Fehlende oder ungültige Druckwerte erscheinen als „unbekannt“.

Nach dem ersten Messintervall die Druckkarte mit der zugehörigen Entität vergleichen. Falls ihr bisher den Wert dieser Entität selbst durch 100 geteilt habt, entfernt diese Korrektur. **Die Rohwerte auf MQTT und unter `/data.json` bleiben in Pascal.** Für eigene Auswertungen dieser Rohwerte in hPa behaltet ihr die Umrechnung bei. Der bisherige Verlauf bleibt unverändert.

## Installation auf dem ESP8266

### Bereits auf diesem Fork mit 4 MB Flash und 1 MB SPIFFS

1. [latest_de.bin herunterladen](https://github.com/Xerolux/sensors-software/releases/download/NRZ-2026-136-B7/latest_de.bin).
2. Im Gerät unter **System → Firmware** die Datei auswählen und **Firmware hochladen** drücken. Während des Updates die Stromversorgung aufrechterhalten.
3. Nach dem Neustart unter **Status** die Version `NRZ-2026-136-B7/DE` prüfen. Die erste Messung erscheint nach dem eingestellten Messintervall.

Das Dashboard ist in der BIN-Datei enthalten. Für ein normales Update ist kein separater Dateisystem-Upload nötig. Updates werden bewusst im Browser gestartet. Der automatische Updater von Sensor.Community ist in diesem Fork entfernt.

### Erstinstallation oder Wechsel von der Community-Firmware

Der Fork verwendet `eagle.flash.4m1m.ld`. Vor dem Wechsel die eigenen Einstellungen sichern. Bei einem anderen Flash-Layout zuerst einmal über USB installieren. Die folgenden Befehle setzen PlatformIO voraus.

```sh
cd airrohr-firmware
pio run -e nodemcuv2
pio run -e nodemcuv2 -t upload
```

Danach WLAN über den Konfigurationszugang des Sensors einrichten. Für den englischen Firmware-Build lautet die Umgebung `nodemcuv2_en`. Die neuen Dashboard-Texte sind deutsch. Informationen zu weiteren Boards und Sensoren stehen in der [Firmware-Dokumentation](airrohr-firmware/Readme.md).

<details>
<summary>Optional eine eigene Konfiguration per USB übertragen</summary>

Die Einstellungsdatei außerhalb des Repositorys ablegen. Pro Zeile einen Eintrag im Format `key = value` verwenden. Schalter akzeptieren beispielsweise `an` und `aus`, Zeitangaben erfolgen in Sekunden. Das Werkzeug [make_config.py](airrohr-firmware/tools/make_config.py) erzeugt daraus `data/config.json`. Beide Dateien können Passwörter enthalten und gehören nicht in Git oder öffentliche Firmware-Downloads.

```sh
cd airrohr-firmware
python tools/make_config.py C:/sensor/settings.txt
pio run -e nodemcuv2 -t upload
pio run -e nodemcuv2 -t uploadfs
```

Zuerst die Firmware ab Adresse `0x0`, danach das Dateisystem ab `0x300000` schreiben. `uploadfs` ersetzt das vorhandene Dateisystem. Für Werkzeuge, die nur ein kombiniertes Abbild annehmen, im Firmware-Verzeichnis ausführen.

```sh
pio run -e nodemcuv2 -t buildfs
python tools/merge_flash_image.py .pio/build/nodemcuv2/firmware.bin .pio/build/nodemcuv2/spiffs.bin full.bin
```

Das kombinierte Abbild ist für USB vorgesehen. Den gesamten Flash nicht vorab löschen, da die letzten 16 KB WLAN-Kalibrierungsdaten enthalten.

</details>

## Entwicklung

- [Firmware](airrohr-firmware/) und [Dashboard-Quellen](airrohr-firmware/dashboard/) · [Build-Skript](airrohr-firmware/tools/build_dashboard.py) für gzip-komprimierte Ressourcen
- [Versionshistorie](airrohr-firmware/Versions.md) · [Mitwirken](airrohr-firmware/Contributing.md) · [Lizenz](airrohr-firmware/LICENSE.md)
- [API-Clients](apiclients/) · [Home Assistant](homeassistant/) · [Schaltpläne](schematics/) · [Einstieg](BeginnersGuide/)

Der historische [Update-Loader](airrohr-update-loader/) bleibt zur Referenz erhalten. Die aktuelle Firmware nutzt den eigenen Browser-Upload. Dieser Fork ist ein eigenständiges Projekt von Xerolux auf Basis der Arbeit von Sensor.Community und dem Open Knowledge Lab Stuttgart.
