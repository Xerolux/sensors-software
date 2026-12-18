# Fork-Auffrischung NRZ-2026-136-B2 – Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Den Fork `Xerolux/sensors-software` (ESP8266-airRohr-Firmware) nach Spezifikation `docs/superpowers/specs/2026-12-18-fork-refresh-design.md` auffrischen: Abhängigkeiten/CI, Fehlerbehebungen, BME280, MQTT/Home Assistant, SDS011-Watchdog, eigenes Firmware-Update per Browser-Upload, WebUI.

**Architecture:** Alles bleibt in den bestehenden Dateien (`airrohr-firmware.ino`, `utils.cpp/.h`, `html-content.h`, `intl_*.h`, `bmx280_i2c.*`). Nur zwei neue, hardwarefreie Header (`sds_watchdog.h`, `mqtt_payload.h`) tragen reine Logik, damit sie auf dem PC getestet werden können. Jeder Task wird mit `pio run -e nodemcuv2` gebaut und als eigener Commit abgelegt.

**Tech Stack:** PlatformIO Core 6.1.19 (`/c/Users/basti/bin/pio`), Platform `espressif8266@4.2.1` (Arduino Core 3.1.2), ArduinoJson 7.4.3, PubSubClient 2.8, Core-`Update` (Flash-Layout `eagle.flash.4m1m.ld`), Python 3.11, g++ (TDM-GCC) für Host-Logiktests.

## Global Constraints

- Zielhardware nur ESP8266 NodeMCU v3, Arduino (kein ESP-IDF, kein ESP32).
- Plattform bleibt `espressif8266@4.2.1`. Bibliotheken exakt gepinnt: OneWire 2.3.8, LiquidCrystal_I2C 1.1.4, Adafruit BMP085 1.2.4, Adafruit HTU21DF 1.1.2, Adafruit SHT31 2.2.2, DallasTemperature 4.1.0, SparkFun SCD30 1.0.20, PubSubClient 2.8, ArduinoJson 7.4.3, ThingPulse OLED 4.6.2, TinyGPSPlus 1.1.0, Adafruit BusIO 1.17.4.
- `board_build.ldscript = eagle.flash.4m1m.ld` (vorher `eagle.flash.4m3m.ld`).
- Stil: Upstream-Stil (Tabs und Allman-Klammern im `.ino`/`utils.cpp`, 2 Leerzeichen in `bmx280_i2c.cpp`), keine Umstrukturierung, gleiche Dateien.
- Kein MOSFET, keine GPIO-Stromschaltung für den SDS011.
- Firmware-Update nur per Browser-Upload; kein Download von URL, keine automatische Update-Prüfung.
- WebUI: modern hell, Dunkelmodus automatisch über `prefers-color-scheme`.
- Kein Push nach GitHub ohne Freigabe. Branch `feature/fork-refresh`.
- Ziele nach jedem Task: `pio run -e nodemcuv2` grün; am Ende 0 Warnungen mit `-Wall -Wextra` in Projektquellen; RAM statisch unter 37.000 B (Baseline 38.828 B); Flash 751.603 B + 20–40 KB.
- Pfade: Repo `C:\Users\basti\.zcode\workspace\fab5ebeb-727e-4e62-874e-f92739c327f0\sensors-software`, Wegwerf-Skripte und Host-Tests in `C:\Users\basti\.zcode\workspace\fab5ebeb-727e-4e62-874e-f92739c327f0\scratch-plan` (außerhalb des Repos).
- Dateien sind im Index LF, im Worktree CRLF (`core.autocrlf=true`). Skripts schreiben LF; für Git ist das gleichwertig.
- Build (in `sensors-software/airrohr-firmware`): `/c/Users/basti/bin/pio run -e nodemcuv2 2>&1 | tail -4`. Erwartet: `[SUCCESS] Took XX.XX seconds` und die Zeile `RAM:   [====      ]  xx.x% (used … bytes)`.

**Korrekturen an der Spezifikation, die beim Schreiben des Plans entstanden sind** (Task 0): 30 statt 28 Build-Envs; G3 ist im Code bereits vorhanden (es wird nur die Rückschreibung der intakten Konfiguration ergänzt); `/update` bekommt einen eigenen Handler nach dem Vorbild von `ESP8266HTTPUpdateServer` (gleiches Feld `firmware`), weil die Core-Klasse weder den SDS011 vor dem Flashen stoppen kann noch die Passwort-Prüfung von `/config` abbildet; O1 nutzt `F()` statt der RAM-Literale `FPSTR("…")` des PRs; U5 sind neun statt sechs `INTL_*`-Schlüssel.

**Abweichungen vom Plan bei der Umsetzung (18.12.2026):**

- CI baut mit PlatformIO 6.2.0 und Python 3.13 (die neueste von PlatformIO deklarierte Version); lokal wurde mit 6.1.19 gebaut, 6.2.0 in einer Wegwerf-Umgebung verifiziert.
- PlatformIO erzeugt die Prototypen der `.ino` nicht mit ctags, sondern mit einem festen regulären Ausdruck (`platformio/builder/tools/PIOino.py`): Eine Funktion bekommt nur dann einen Prototyp, wenn ihre Signatur am Zeilenanfang steht und nur aus Buchstaben, Ziffern und `& * , . [ ]` besteht. Außerdem dürfen Signaturen keine Typen verwenden, die erst später im Sketch definiert sind.
- Task 9: Der SPS30-Block umfasst 22 Zeilen (mit zwei Leerzeilen), `static String NPM_temp_humi()` trägt im Original ein Leerzeichen am Ende, `screens` wird erst nach `screen_count` deklariert.
- Task 11: `kMqttSkipKeys[][10]` (für `min_micro`/`max_micro`); `HAEntityType type` ohne `const`, sonst ist `HAEntity e;` kein gültiges Konstrukt; `publishHAEntity(unsigned int i)` statt `const HAEntity&`, weil der automatische Prototyp oben im Sketch steht; `mqttStatePayload` schließt das Objekt in `{ }` ein (vom Host-Test aufgedeckt, ohne die Klammern wäre es kein gültiges JSON). Host-Test: 18 Prüfungen statt 19.
- Task 12: Zeitstempel mit `act_milli` statt `millis()`, weil `msSince()` mit `act_milli` rechnet und der erste Vergleich sonst unterläuft.
- Task 13: Zusätzlich der Block „Auto-Update active…“ am Ende von `setup()` entfernt.
- Task 14: Nur eine Temperatur-Kachel (im Plan doppelt); Luftdruck wird von Pa in hPa umgerechnet; Einheiten als neue Konstanten `WEB_UNIT_*` (es gibt keine `UNIT_*` in den Sprachdateien); Anführungszeichen in der Schriftart maskiert; `.c` gestaltet; der „Zurück“-Button bekommt einen Rahmen, damit er im Hellmodus sichtbar bleibt (Ergebnis der Sichtprüfung).
- Nachtrag: `readme.md` enthält einen kurzen Abschnitt zum Fork (einmaliges Flashen per USB wegen des Flash-Layouts).
- Task 13 Nachtrag (Review): Jeder Upload meldet sich mit seinem eigenen Request an (`fwUpdateAuthenticated` wird beim Auswerten zurückgesetzt). Das hochgeladene Bild muss den Loader im ersten Sektor vor der App tragen (`fwUpdateImageValid()`), denn der Core 3.x kopiert es beim nächsten Start an den Flash-Anfang: `firmware.bin` bzw. `latest_de.bin` von PlatformIO erfüllt das, reine App-Dateien nicht und würden den Sensor am Start hindern. Leere Uploads weist schon der Core ab (`UPDATE_ERROR_NO_DATA`).
- Nachtrag USB-Flash mit Konfiguration (Wunsch von Basti): `tools/make_config.py` schreibt aus einer lesbaren `settings.txt` die `data/config.json` (79 Schlüssel, Zeiten in Sekunden wie auf der Seite, Längenprüfung); `tools/merge_flash_image.py` setzt Loader+Firmware (0x0) und Dateisystem (0x300000) zu einem Bild für Flash-Tools zusammen; `data/` ist in `.gitignore`, Abschnitt im readme. `pio run --project-option` gibt es in PlatformIO 6.1.19 und 6.2.0 nicht, deshalb der Standardweg über `data/`. Dateien mit Passwörtern liegen außerhalb des Repos (Sicherungsordner des Sensors).

**Geteilte Namen (Interfaces zwischen den Tasks):**

| Name | definiert in | verwendet in |
|---|---|---|
| `struct SdsWatchdog { uint16_t failCycles; uint16_t softRecoveries; bool cycleFinished(bool gotValues); bool ok() const; }` – Datei `sds_watchdog.h` | Task 12 | Task 11 (`sds_ok`), Task 12 |
| `template <typename Add> unsigned mqttForEachMeasurement(const char* data, Add add)` – Datei `mqtt_payload.h`, `add(key, value)` mit `const char*` | Task 11 | Task 11 |
| `static SdsWatchdog sdsWatchdog;` | Task 12 | Task 12 |
| `static void stopParticleSensors();` | Task 12 | Task 12 (`sensor_restart`), Task 13 (Upload) |
| `static String mqttStatePayload(const String& data);` | Task 11 | Task 11 |
| `static bool mqttPublish(const String& topic, const String& payload, bool retained);` | Task 11 | Task 11 |
| `webserver_firmware()`, `webserver_update()`, `webserver_update_upload()` | Task 13 | Task 13, 14 |
| `WEB_FIRMWARE_PAGE_CONTENT` (`html-content.h`) | Task 13 | Task 13, 14 |
| `INTL_FIRMWARE_UPDATE`, `_CURRENT`, `_BUILD`, `_FILE`, `_UPLOAD`, `_UPLOADING`, `_REBOOT`, `_FAILED`, `_NOTE` (alle 31 `intl_*.h`) | Task 13 | Task 13, 14 |
| `Config_sensemap_apikey`, `Config_ntp_server` (regeneriertes `airrohr-cfg.h`) | Task 5, 7 | Task 5, 7 |

---

### Task 0: Spezifikation korrigieren

**Files:**
- Modify: `docs/superpowers/specs/2026-12-18-fork-refresh-design.md`

- [x] **Step 1: Fünf Zeilen der Spezifikation anpassen**

a) §3 und §14 und §4: „28 Envs" → „30 Envs" (dreimal: Zeilen „Ein Job. Push auf master/beta*: alle 28 Envs.", „Alle 28 Envs | grün; Loader baut lokal").
b) §6 „Soll", dritter Spiegelstrich: ersetzen durch
   `- **`/update`** wird von einem eigenen Upload-Handler bedient, der dem `ESP8266HTTPUpdateServer` des Core nachgebildet ist (Feldname `firmware`). Der eigene Handler ist nötig, weil die Core-Klasse den SDS011 nicht vor dem Flashen stoppen kann und bei leerem Passwort die Anmeldung ganz abschaltet. Zugang wie bei `/config`: mit Basis-Login, wenn aktiviert; im Konfigurationsmodus ohne Login.`
c) §9 Zeile G3: ersetzen durch
   `| G3 | \`readConfig\` | Fällt bei Parse-Fehler bereits auf \`config.json.old\` zurück, schreibt die intakte Konfiguration aber nicht als \`config.json\` zurück | Bei Laden aus \`.old\`: \`rewriteConfig = true\` | #986, #1035 |`
d) §11 U5: „sechs neue `INTL_*`-Schlüssel" → „neun neue `INTL_*`-Schlüssel".
e) §10 erster Spiegelstrich: „(etwa 150 Zeilen in `airrohr-firmware.ino`, `defines.h`, `ext_def.h`)" → „(59 Zeilen in `airrohr-firmware.ino`, `defines.h`, `airrohr-cfg.h.py`; ausgenommen sind 9 Zeilen mit geänderten String-Literalen und 14 Zeilen, deren Einrückung aus einer Strukturänderung des Forks folgt)".

- [x] **Step 2: Commit**

```bash
git add docs/superpowers/specs/2026-12-18-fork-refresh-design.md && git commit -m "docs: correct spec findings from writing the plan"
```

---

### Task 1: Whitespace-Umformatierung gegen Upstream zurückdrehen (§10, binär-identisch)

**Files:**
- Modify: `airrohr-firmware/airrohr-firmware.ino`, `airrohr-firmware/defines.h`, `airrohr-firmware/airrohr-cfg.h.py`
- Create (außerhalb des Repos): `scratch-plan/revert_ws.py`

- [x] **Step 1: Baseline-Build und md5**

Run (in `airrohr-firmware`):
```bash
/c/Users/basti/bin/pio run -e nodemcuv2 2>&1 | tail -4 && md5sum .pio/build/nodemcuv2/firmware.bin | tee ../../scratch-plan/md5_before.txt
```
Expected: `[SUCCESS]` und `<md5>  .pio/build/nodemcuv2/firmware.bin`.

- [x] **Step 2: Skript schreiben**

`scratch-plan/revert_ws.py`:
```python
"""Reverts whitespace-only line changes of the fork against upstream (outside the repo)."""
import difflib, re, subprocess, sys

REPO = sys.argv[1]
FILES = sys.argv[2:]
QUOTED = re.compile(r'"[^"]*"|\'[^\']*\'')
# fork lines (1-based, at HEAD) whose indentation follows from a structural change of the fork
EXCLUDE = {"airrohr-firmware/airrohr-firmware.ino": [(6260, 6273)]}

def git_show(rev, path):
    out = subprocess.run(["git", "-C", REPO, "show", f"{rev}:{path}"], capture_output=True, check=True)
    return out.stdout.decode("utf-8").replace("\r\n", "\n").split("\n")

def ws_only_pairs(fork, up):
    norm = lambda l: "".join(l.split())
    sm = difflib.SequenceMatcher(None, [norm(l) for l in up], [norm(l) for l in fork], autojunk=False)
    for _, i1, i2, j1, j2 in sm.get_opcodes():
        if i1 != i2 and i2 - i1 == j2 - j1:
            for k in range(i2 - i1):
                if norm(fork[j1 + k]) == norm(up[i1 + k]):  # never pair lines with different content
                    yield j1 + k, up[i1 + k]

for path in FILES:
    fork, up = git_show("HEAD", path), git_show("upstream/master", path)
    applied = skipped = 0
    for idx, up_line in ws_only_pairs(fork, up):
        if fork[idx] == up_line:
            continue
        if QUOTED.findall(up_line) != QUOTED.findall(fork[idx]):
            skipped += 1  # difference inside a string literal: real content, keep it
            continue
        if any(a <= idx + 1 <= b for a, b in EXCLUDE.get(path, [])):
            skipped += 1
            continue
        fork[idx] = up_line
        applied += 1
    with open(f"{REPO}/{path}", "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(fork))
    print(f"{path}: {applied} reverted, {skipped} skipped")
```

- [x] **Step 3: Ausführen und prüfen**

Run (in `…\fab5ebeb-…\f92739c327f0`):
```bash
python -I scratch-plan/revert_ws.py sensors-software airrohr-firmware/airrohr-firmware.ino airrohr-firmware/defines.h airrohr-firmware/airrohr-cfg.h.py
cd sensors-software && git diff --stat && echo "--- ignoring whitespace:" && git diff -w --stat
```
Expected: `.ino: 55 reverted, 23 skipped`, `defines.h: 3 reverted, 0 skipped`, `cfg.h.py: 1 reverted, 0 skipped`; `git diff -w --stat` gibt nichts aus.

- [x] **Step 4: Binär-Identität**

Run (in `airrohr-firmware`):
```bash
/c/Users/basti/bin/pio run -e nodemcuv2 2>&1 | tail -2 && md5sum .pio/build/nodemcuv2/firmware.bin && cat ../../scratch-plan/md5_before.txt
```
Expected: identische md5-Werte. Sind sie verschieden: `git checkout -- airrohr-firmware` und Task melden, nicht commiten.

- [x] **Step 5: Commit**

```bash
git add -A airrohr-firmware && git commit -m "style: revert whitespace-only reformatting against upstream"
```

---

### Task 2: Kleine Optimierungen (§10)

**Files:**
- Modify: `airrohr-firmware/airrohr-firmware.ino` (`setup_webserver`, `loop`), `airrohr-firmware/utils.cpp` (`popLines`), `airrohr-firmware/html-content.h`

- [x] **Step 1: Änderungen**

a) `setup_webserver()`: die Zeile `//server.addHandler( new AllRequestHandler());` und die folgende Leerzeile löschen.
b) `loop()`: `RESERVE_STRING(data, LARGE_STR);` → `RESERVE_STRING(data, XLARGE_STR);`
c) `utils.cpp`, `LoggingSerial::popLines()`:
```cpp
String LoggingSerial::popLines()
{
	String r;
#if defined(ESP8266)
	r.reserve(m_buffer->available() + 1); // one allocation instead of growing byte by byte
	while (m_buffer->available() > 0) {
```
d) `html-content.h`, `WEB_PAGE_HEADER_HEAD`:
```cpp
<link rel='stylesheet' href='" STATIC_PREFIX "?r=css&amp;v=" SOFTWARE_VERSION_STR "'>\
```

- [x] **Step 2: Bauen und Commit**

Run: Build wie oben. Expected: `[SUCCESS]`.
```bash
git add -A airrohr-firmware && git commit -m "perf: reserve data string and log buffer, version the stylesheet URL"
```

---

### Task 3: Abhängigkeiten, Build, Loader, Doku (§4)

**Files:**
- Modify: `airrohr-firmware/platformio.ini`, `airrohr-firmware/platformio_script.py`, `airrohr-update-loader/platformio.ini`, `airrohr-update-loader/platformio_script.py` (Symlink → echte Datei), `.gitmodules`, `airrohr-firmware/Contributing.md`

- [x] **Step 1: `platformio.ini`**

`lib_deps_external` komplett ersetzen durch:
```ini
lib_deps_external =
  paulstoffregen/OneWire@2.3.8
  marcoschwartz/LiquidCrystal_I2C@1.1.4
  adafruit/Adafruit BMP085 Library@1.2.4
  adafruit/Adafruit HTU21DF Library@1.1.2
  adafruit/Adafruit SHT31 Library@2.2.2
  milesburton/DallasTemperature@4.1.0
  sparkfun/SparkFun SCD30 Arduino Library @ 1.0.20
  knolleary/PubSubClient @ 2.8
  bblanchon/ArduinoJson@7.4.3
  ThingPulse/ESP8266 and ESP32 OLED driver for SSD1306 displays @ 4.6.2
  mikalhart/TinyGPSPlus@1.1.0
  adafruit/Adafruit BusIO@1.17.4
```
`board_build.ldscript = eagle.flash.4m3m.ld` (in `[common]`) → `board_build.ldscript = eagle.flash.4m1m.ld`.
`# This release is reflecting the Arduino Core 2.7.4 release` → `# This release is reflecting the Arduino Core 3.1.2 release`.

- [x] **Step 2: `platformio_script.py` (Firmware) komplett neu**

```python
Import("env")
import hashlib
import os
import shutil

def _project_dir(env):
    # env.GetProjectDir() only exists since PlatformIO 6.2; the include directory
    # is always <project>/include
    if hasattr(env, "GetProjectDir"):
        return env.GetProjectDir()
    return os.path.dirname(env.subst("$PROJECTINCLUDE_DIR"))

def _file_md5_hexdigest(fname):
    return hashlib.md5(open(fname, 'rb').read()).hexdigest()

def after_build(source, target, env):
    # "builds/" lives in the project directory, not in the current working directory
    builds_dir = os.path.join(_project_dir(env), "builds")
    if not os.path.exists(builds_dir):
        os.mkdir(builds_dir)

    lang = env.GetProjectOption('custom_lang', env.GetProjectOption('lang', 'de'))
    target_name = lang.lower()

    with open(os.path.join(builds_dir, f"latest_{target_name}.bin.md5"), "w") as md5:
        print(_file_md5_hexdigest(target[0].path), file = md5)
    shutil.copy(target[0].path, os.path.join(builds_dir, f"latest_{target_name}.bin"))


env.AddPostAction("$BUILD_DIR/firmware.bin", after_build)
```

- [x] **Step 3: Update-Loader reparieren (nur lokaler Build)**

`airrohr-update-loader/platformio.ini`: `lang = loader` → `custom_lang = loader`.
`airrohr-update-loader/platformio_script.py`: Datei komplett ersetzen (der Git-Symlink wird eine echte Datei):
```python
# Runs the shared post-build script of the firmware project. A wrapper instead of
# a git symlink, which does not survive a checkout on Windows.
Import("env")
import os

_project_dir = os.path.dirname(env.subst("$PROJECTINCLUDE_DIR"))
_shared = os.path.normpath(os.path.join(_project_dir, os.pardir, "airrohr-firmware", "platformio_script.py"))
with open(_shared) as _f:
    exec(compile(_f.read(), _shared, "exec"), globals())
```
`.gitmodules`: den Block `[submodule "esp8266-arduino/ppd42ns-wificonfig-ppd-sds-dht/lib/TinyGPSPlus"]` mit seinen drei Zeilen und der Leerzeile davor löschen.

- [x] **Step 4: `Contributing.md`**

Im Abschnitt „Build using Arduino IDE" ersetzen:
`* [Arduino IDE](https://www.arduino.cc/en/Main/Software)  (Version 1.8.10) (GNU Lesser General Public License v2.1)` → `* [Arduino IDE](https://www.arduino.cc/en/Main/Software)  (Version 1.8.10 or newer) (GNU Lesser General Public License v2.1)`
`…package_esp8266com_index.json) (Version 2.6.2)` → `…package_esp8266com_index.json) (Version 3.1.2)`
`* Flash Size: 4M (3M SPIFFS)` → `* Flash Size: 4M (1M SPIFFS)`
`* lwIP Variant: v2.0 Lower memory` → `* lwIP Variant: v2 Higher Bandwidth`

Die Liste „Additional Libraries needed for building" komplett ersetzen durch:
```markdown
Additional Libraries needed for building (the authoritative versions are in `platformio.ini`):
* [ArduinoJson](https://github.com/bblanchon/ArduinoJson) (7.4.3) (MIT)
* [Adafruit BMP085 library](https://github.com/adafruit/Adafruit-BMP085-Library) (1.2.4) (BSD)
* [Adafruit HTU21DF library](https://github.com/adafruit/Adafruit_HTU21DF_Library) (1.1.2) (BSD)
* [Adafruit SHT31 library](https://github.com/adafruit/Adafruit_SHT31) (2.2.2) (BSD)
* [Adafruit BusIO](https://github.com/adafruit/Adafruit_BusIO) (1.17.4) (BSD)
* [DallasTemperature](https://github.com/milesburton/Arduino-Temperature-Control-Library) (4.1.0)
* [ESP8266 and ESP32 Oled driver for SSD1306 display](https://github.com/squix78/esp8266-oled-ssd1306) (4.6.2) (MIT)
* [OneWire](https://www.pjrc.com/teensy/td_libs_OneWire.html) (2.3.8)
* [LiquidCrystal I2C](https://github.com/marcoschwartz/LiquidCrystal_I2C) (1.1.4)
* [EspSoftwareSerial](https://github.com/plerup/espsoftwareserial) (bundled with ESP8266 for Arduino 3.1.2)
* [TinyGPS++](http://arduiniana.org/libraries/tinygpsplus/) (1.1.0) (GNU Lesser Public License >= v2.1)
* [PubSubClient](https://github.com/knolleary/pubsubclient) (2.8) (MIT)
* [SparkFun SCD30 Arduino Library](https://github.com/sparkfun/SparkFun_SCD30_Arduino_Library) (1.0.20)
```

- [x] **Step 5: Bauen (Firmware, zweite Env, Loader)**

Run (in `airrohr-firmware`): Build wie oben. Expected: `[SUCCESS]`; `ls builds/` zeigt `latest_de.bin` und `latest_de.bin.md5`.
Run: `/c/Users/basti/bin/pio run -e nodemcuv2_en 2>&1 | tail -2` → `[SUCCESS]`, `builds/latest_en.bin` existiert.
Run (in `airrohr-update-loader`): `/c/Users/basti/bin/pio run 2>&1 | tail -2` → `[SUCCESS]`, `builds/latest_loader.bin` existiert.
Run (im Repo-Wurzelverzeichnis, prüft die Unabhängigkeit vom Arbeitsverzeichnis): `rm -rf airrohr-firmware/builds && /c/Users/basti/bin/pio run -d airrohr-firmware -e nodemcuv2 2>&1 | tail -2 && ls airrohr-firmware/builds/` → `latest_de.bin`.

- [x] **Step 6: PlatformIO 6.2.0 in einer Wegwerf-Umgebung prüfen**

Run (in `…\f92739c327f0`):
```bash
python -m venv scratch-plan/venv-pio62 && scratch-plan/venv-pio62/Scripts/python -m pip install -q platformio==6.2.0
mkdir -p scratch-plan/pio62 && git -C sensors-software archive HEAD airrohr-firmware | tar -x -C scratch-plan/pio62
cd scratch-plan/pio62/airrohr-firmware && ../../../venv-pio62/Scripts/platformio run -e nodemcuv2 2>&1 | tail -3
```
Expected: `[SUCCESS]`. Gelingt der Build: `PLATFORMIO_VERSION: 6.2.0` (Task 4), sonst `6.1.19`.

- [x] **Step 7: Commit**

```bash
cd sensors-software && git add -A && git status --short && git commit -m "build: pin libraries, 4M/1M flash layout, fix loader script, update docs"
```
Expected in `git status`: `airrohr-update-loader/platformio_script.py` erscheint als Typänderung (`T`, Symlink → Datei).

---

### Task 4: CI-Workflows (§4)

**Files:**
- Modify: `.github/workflows/airohr-firmware.yml`, `.github/workflows/release-de.yml`

- [x] **Step 1: `airohr-firmware.yml` komplett neu**

```yaml
# Airrohr Firmware CI workflow

name: Airrohr Firmware CI
on:
  push:
    branches: [ master, beta*, feature/** ]
  pull_request:
    branches: [ master, beta* ]

permissions:
  contents: read

concurrency:
  group: ${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: true

env:
  # PlatformIO version the full build was verified with
  PLATFORMIO_VERSION: 6.2.0

jobs:
  build:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout
        uses: actions/checkout@v7
      - name: Set up Python
        uses: actions/setup-python@v7
        with:
          python-version: '3.13'
      - name: Load PlatformIO packages from cache
        uses: actions/cache@v6
        with:
          path: /home/runner/.platformio/.cache
          key: ${{ runner.os }}-pio-${{ hashFiles('**/platformio.ini') }}-${{ env.PLATFORMIO_VERSION }}
          restore-keys: |
            ${{ runner.os }}-pio-
      - name: Install dependencies
        run: |
          python3 -m pip install --upgrade pip
          pip3 install platformio==${{ env.PLATFORMIO_VERSION }}
          platformio --version
      - name: Run airrohr-firmware builds
        run: |
          cd airrohr-firmware && pwd && ls -l && platformio run && ls -l builds/
      - name: Tar Results
        run: |
          tar czvf airrohr-firmware-builds.tar.gz -C airrohr-firmware/builds/ .
      - name: Store airrohr-firmware
        uses: actions/upload-artifact@v7
        with:
          if-no-files-found: error
          name: airrohr-firmware-builds
          path: airrohr-firmware-builds.tar.gz
          retention-days: 30
```

- [x] **Step 2: `release-de.yml` komplett neu**

```yaml
name: Release Airrohr Firmware (DE)

on:
  release:
    types: [published]
  workflow_dispatch:

permissions:
  contents: write

concurrency:
  group: ${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: true

env:
  # PlatformIO version the full build was verified with
  PLATFORMIO_VERSION: 6.2.0

jobs:
  build_and_release:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v7

      - name: Set up Python
        uses: actions/setup-python@v7
        with:
          python-version: '3.13'

      - name: Install PlatformIO
        run: |
          python3 -m pip install --upgrade pip
          pip3 install platformio==${{ env.PLATFORMIO_VERSION }}
          platformio --version

      - name: Build firmware
        run: |
          cd airrohr-firmware
          platformio run -e nodemcuv2

      - name: Upload Release Asset
        uses: softprops/action-gh-release@v3
        if: github.event_name == 'release'
        with:
          files: airrohr-firmware/builds/latest_de.bin
```

- [x] **Step 3: Prüfen und Commit**

Run: `python -c "import yaml,sys; [yaml.safe_load(open(f, encoding='utf-8')) for f in sys.argv[1:]]; print('yaml ok')" .github/workflows/airohr-firmware.yml .github/workflows/release-de.yml` (fehlendes PyYAML: `pip install pyyaml`).
```bash
git add .github && git commit -m "ci: update actions, pin platformio, cache platformio packages"
```

---

### Task 5: Upstream-PR #1076 – openSenseMap-API-Key

**Files:**
- Modify: `airrohr-firmware/ext_def.h`, `airrohr-firmware/airrohr-firmware.ino` (`namespace cfg`, `webserver_config_send_body_get`, `sendData`), `airrohr-firmware/airrohr-cfg.h.py`, generiert: `airrohr-firmware/airrohr-cfg.h`

- [x] **Step 1: Änderungen**

a) `ext_def.h` nach `#define SENSEBOXID ""`: `#define SENSEMAP_APIKEY ""`
b) `.ino` in `namespace cfg` nach `char senseboxid[LEN_SENSEBOXID] = SENSEBOXID;`: `char sensemap_apikey[LEN_CFG_PASSWORD] = SENSEMAP_APIKEY;`
c) `airrohr-cfg.h.py` nach `String		senseboxid`: `Password		sensemap_apikey` (Tab-Zeichen wie die Nachbarszeilen, Einrückung mit `String`-Spalte der Nachbarszeilen).
d) `webserver_config_send_body_get` nach `add_form_input(page_content, Config_senseboxid, F("senseBox&nbsp;ID"), LEN_SENSEBOXID - 1);`:
```cpp
	add_form_input(page_content, Config_sensemap_apikey, F("API&nbsp;Key"), LEN_CFG_PASSWORD - 1);
```
e) `sendData()` nach dem `if (pin) { … }`-Block:
```cpp
		if (logger == LoggerSensemap && *cfg::sensemap_apikey)
		{
			// openSenseMap device authentication: API key sent as-is in the Authorization header
			http.addHeader(F("Authorization"), cfg::sensemap_apikey);
		}
```

- [x] **Step 2: Header regenerieren, bauen, Commit**

Run (in `airrohr-firmware`): `python airrohr-cfg.h.py && git diff --stat airrohr-cfg.h` → genau 3 hinzugefügte Zeilen (`Config_sensemap_apikey`, `CFG_KEY_SENSEMAP_APIKEY`, `configShape`-Eintrag). Build → `[SUCCESS]`.
```bash
git add -A airrohr-firmware && git commit -m "feat: openSenseMap API key (upstream PR #1076)"
```

---

### Task 6: Upstream-PR #1042 – WLAN-Status im Log (O1)

**Files:**
- Modify: `airrohr-firmware/airrohr-firmware.ino` (Vorwärtsdeklaration, `display_debug`, `waitForWifiToConnect`, neue Funktion `debug_outln_WiFi`), `airrohr-firmware/utils.cpp`, `airrohr-firmware/utils.h`

- [x] **Step 1: `.ino`**

a) Nach `const char JSON_SENSOR_DATA_VALUES[] PROGMEM = "sensordatavalues";`:
```cpp

/*****************************************************************
 * local forward declarations                                    *
 *****************************************************************/
// send detailed WiFi failure status to debug
static void debug_outln_WiFi(wl_status_t wl_status);
```
b) `display_debug`: `debug_outln_info(F("output debug text to displays..."));` ersetzen durch
```cpp
	debug_outln_info(text1);
	debug_outln_info(text2);
```
c) `waitForWifiToConnect` komplett:
```cpp
static void waitForWifiToConnect(int maxRetries)
{
	int retryCount = 0;
	wl_status_t wl_status;
	while (((wl_status = WiFi.status()) != WL_CONNECTED) && (retryCount < maxRetries))
	{
		delay(500);
		debug_outln_WiFi(wl_status);
		++retryCount;
	}
}
```
d) Vor `static WiFiClient *getNewLoggerWiFiClient(const LoggerEntry logger)`:
```cpp
/*****************************************************************
 * log the WiFi status while connecting                          *
 *****************************************************************/
static void debug_outln_WiFi(wl_status_t wl_status)
{
	const __FlashStringHelper* statusmsg;

	switch(wl_status)
	{
	case WL_IDLE_STATUS:
		statusmsg = F("WiFi IDLE");
		break;
	case WL_NO_SSID_AVAIL:
		statusmsg = F("WRONG|UNAVAIL SSID");
		break;
	case WL_SCAN_COMPLETED:
		statusmsg = F("SCAN COMPLETED");
		break;
	case WL_CONNECTED:
		statusmsg = F("CONNECTED");
		break;
	case WL_CONNECT_FAILED:
		statusmsg = F("CONNECT FAILED");
		break;
	case WL_CONNECTION_LOST:
		statusmsg = F("CONNECTION LOST");
		break;
	case WL_DISCONNECTED:
		statusmsg = F("DISCONNECTED");
		break;
	case WL_NO_SHIELD:   // for compatibility with WiFi Shield library
	default:
		statusmsg = F("unknown|missing wifi");
		break;
	} //swend
	display_debug(F("WiFi status:"), String(statusmsg));
}
```

- [x] **Step 2: `utils.cpp` nach `debug_outln_info(const __FlashStringHelper* text, float value)` und `utils.h` nach dessen Deklaration**

```cpp
void debug_outln_info(const __FlashStringHelper* text, int value) {
	debug_outln_info(text, String(value));
}
```
bzw. `extern void debug_outln_info(const __FlashStringHelper* text, int value);`

- [x] **Step 3: Bauen und Commit**

Build → `[SUCCESS]`. Meldet der Compiler eine Mehrdeutigkeit `debug_outln_info(…)` durch die neue `int`-Überladung: die Überladung aus Step 2 wieder entfernen und im Commit-Text vermerken.
```bash
git add -A airrohr-firmware && git commit -m "feat: log WiFi status while connecting (upstream PR #1042)"
```

---
### Task 7: Optionale Bausteine O3 (CORS), O4 (NTP-Server), O5 (Auto-Refresh)

**Files:**
- Modify: `airrohr-firmware/airrohr-firmware.ino`, `airrohr-firmware/defines.h`, `airrohr-firmware/ext_def.h`, `airrohr-firmware/airrohr-cfg.h.py`, generiert: `airrohr-firmware/airrohr-cfg.h`

- [x] **Step 1: O3 – CORS**

In `webserver_data_json()` vor `server.send(200, FPSTR(TXT_CONTENT_TYPE_JSON), s1);` und in `webserver_metrics_endpoint()` vor `server.send(200, FPSTR(TXT_CONTENT_TYPE_TEXT_PLAIN), page_content);` jeweils:
```cpp
	server.sendHeader(F("Access-Control-Allow-Origin"), F("*"));
```

- [x] **Step 2: O4 – einstellbarer NTP-Server**

a) `defines.h` nach `#define LEN_SENSEBOXID 30`: `#define LEN_NTP_SERVER 64`
b) `ext_def.h` nach `#define SENSEMAP_APIKEY ""` (Leerzeile davor):
```c
// NTP server for time synchronisation, empty = pool.ntp.org
#define NTP_SERVER ""
```
c) `.ino` `namespace cfg` nach `char sensemap_apikey[LEN_CFG_PASSWORD] = SENSEMAP_APIKEY;`: `char ntp_server[LEN_NTP_SERVER] = NTP_SERVER;`
d) `airrohr-cfg.h.py` nach `Password		sensemap_apikey`: `String		ntp_server`
e) `webserver_config_send_body_get` nach `add_form_input(page_content, Config_time_for_wifi_config, FPSTR(INTL_DURATION_ROUTER_MODE), 5);`:
```cpp
	add_form_input(page_content, Config_ntp_server, F("NTP Server"), LEN_NTP_SERVER - 1);
```
f) `setupNetworkTime()` komplett:
```cpp
static void setupNetworkTime()
{
	// server name ptrs must be persisted after the call to configTime because internally
	// the pointers are stored see implementation of lwip sntp_setservername()
	static char ntpServer1[LEN_NTP_SERVER], ntpServer2[18];
#if defined(ESP8266)
	settimeofday_cb([]()
					{
						if (!sntp_time_set)
						{
							time_t now = time(nullptr);
							debug_outln_info(F("SNTP synced: "), ctime(&now));
							twoStageOTAUpdate();
							last_update_attempt = millis();
						}
						sntp_time_set++;
					});
#endif
	strcpy_P(ntpServer2, NTP_SERVER_2);
	if (cfg::ntp_server[0])
	{
		strcpy(ntpServer1, cfg::ntp_server); // own NTP server, the pool stays as fallback
	}
	else
	{
		strcpy_P(ntpServer1, NTP_SERVER_1);
	}
	configTime(0, 0, ntpServer1, ntpServer2);
}
```
g) `python airrohr-cfg.h.py && git diff --stat airrohr-cfg.h` → 3 hinzugefügte Zeilen (`Config_ntp_server`, `CFG_KEY_NTP_SERVER`, `configShape`-Eintrag).

- [x] **Step 3: O5 – `/values` lädt sich neu**

In `webserver_values()` nach `add_table_value(F("WiFi"), FPSTR(INTL_SIGNAL_QUALITY), String(signal_quality), "%");`:
```cpp
	// reload when the next measurement is due, so the page shows current values
	page_content += F("<script>window.setTimeout(function(){location.reload();},");
	page_content += String(cfg::sending_intervall_ms);
	page_content += F(");</script>");
```

- [x] **Step 4: Bauen und Commit**

Build → `[SUCCESS]`.
```bash
git add -A airrohr-firmware && git commit -m "feat: CORS on data.json and metrics, configurable NTP server, auto refresh of /values"
```

---

### Task 8: Fehlerbehebungen I – Konfiguration, Web, Übersetzungen (G1, G3, G4, G7, G8, G9, G12, G14, G15)

**Files:**
- Modify: `airrohr-firmware/airrohr-firmware.ino`, `airrohr-firmware/utils.cpp`, `intl_jp.h`, `intl_en.h`, `intl_fr.h`, `intl_lu.h`, `intl_template.h`, `intl_cn.h`
- Create (außerhalb): `scratch-plan/fix_intl.py`

- [x] **Step 1: G1 – Passwörter nicht abschneiden**

`webserver_config_send_body_post`: `server_arg.toCharArray(c.cfg_val.as_str, LEN_CFG_PASSWORD);` →
```cpp
				server_arg.toCharArray(c.cfg_val.as_str, c.cfg_len + 1);
```

- [x] **Step 2: G3 – intakte Konfiguration zurückschreiben**

`readConfig`: direkt nach der Zeile `if (!err)` und `{`:
```cpp
		if (oldconfig)
		{
			// config.json was missing or broken: restore the working config as the primary one
			rewriteConfig = true;
		}
```

- [x] **Step 3: G4 – leeres DNS-Feld bei statischer IP**

`connectWifi()`: vor dem einzigen `WiFi.config(addr_static_ip, addr_static_gateway, addr_static_subnet, addr_static_dns, addr_static_dns);`:
```cpp
		if (!addr_static_dns.fromString(cfg::static_dns))
		{
			addr_static_dns = addr_static_gateway; // empty DNS field: use the gateway as resolver
		}
```

- [x] **Step 4: G7 – `/serial` nur mit Anmeldung**

```cpp
static void webserver_serial()
{
	if (!webserver_request_auth())
	{
		return;
	}
	String s(Debug.popLines());
```

- [x] **Step 5: G8 – AP-Passwort nicht loggen**

`debug_outln_info(F("Password: "), String(cfg::fs_pwd));` →
```cpp
	debug_outln_info(F("Password: "), String(cfg::fs_pwd[0] ? F("set") : F("open")));
```

- [x] **Step 6: G9 – SSIDs escapen (`utils.cpp`)**

Vor `String wlan_ssid_to_table_row(`:
```cpp
static String html_escape(const String& s) {
	String r;
	r.reserve(s.length() + 8);
	for (unsigned int i = 0; i < s.length(); i++) {
		const char c = s[i];
		switch (c) {
		case '&': r += F("&amp;"); break;
		case '<': r += F("&lt;"); break;
		case '>': r += F("&gt;"); break;
		case '"': r += F("&quot;"); break;
		case '\'': r += F("&#39;"); break;
		default: r += c;
		}
	}
	return r;
}
```
In `wlan_ssid_to_table_row`: `s.replace("{n}", ssid);` → `s.replace("{n}", html_escape(ssid)); // SSIDs come from anyone and end up in innerHTML`

- [x] **Step 7: G12 – numerische Formularwerte**

Direkt vor `static void webserver_config_send_body_post(String &page_content)`:
```cpp
constexpr const unsigned long MIN_TIME_FOR_WIFI_CONFIG_MS = 60 * 1000; // shorter: the configuration portal closes right after opening it
```
In der Funktion die beiden Fälle ersetzen:
```cpp
		case Config_Type_UInt:
			// ports end up in a 16 bit field, anything else is rejected
			if (s_param.startsWith(F("port_")) && (server_arg.toInt() < 0 || server_arg.toInt() > 65535))
			{
				*(c.cfg_val.as_uint) = 0;
			}
			else
			{
				*(c.cfg_val.as_uint) = server_arg.toInt();
			}
			break;
		case Config_Type_Time:
			*(c.cfg_val.as_uint) = server_arg.toInt() * 1000;
			if (s_param.equals(F("time_for_wifi_config")) && *(c.cfg_val.as_uint) < MIN_TIME_FOR_WIFI_CONFIG_MS)
			{
				*(c.cfg_val.as_uint) = MIN_TIME_FOR_WIFI_CONFIG_MS;
			}
			break;
```

- [x] **Step 8: G14 – Übersetzungen**

`scratch-plan/fix_intl.py` (bytgenau, bricht ab, wenn eine Zeile nicht genau einmal vorkommt):
```python
import sys
FIXES = {
    "intl_jp.h": [('"v}に送る"', '"{v}に送る"')],
    "intl_en.h": [("оnly", "only")],                       # Cyrillic "о"
    "intl_fr.h": [('#define INTL_BACK_TO_HOME "Page d\'accueil"', '#define INTL_BACK_TO_HOME "Page d&#39;accueil"')],
    "intl_lu.h": [('#define INTL_BACK_TO_HOME "Zréck op d\'Haaptsäit"', '#define INTL_BACK_TO_HOME "Zréck op d&#39;Haaptsäit"')],
    "intl_template.h": [('#define INTL_LANG "";', '#define INTL_LANG ""')],
    "intl_cn.h": [('"改为{五}。"', '"改为{v}。"')],
}
for path in sys.argv[1:]:
    raw = open(path, "rb").read()
    text = raw.decode("utf-8")
    for old, new in FIXES[path]:
        assert text.count(old) == 1, (path, old, text.count(old))
        text = text.replace(old, new)
    open(path, "wb").write(text.encode("utf-8"))
    print("fixed", path)
```
Run (in `airrohr-firmware`): `python -I ../../scratch-plan/fix_intl.py intl_jp.h intl_en.h intl_fr.h intl_lu.h intl_template.h intl_cn.h` und `grep -n "INTL_BACK_TO_HOME" intl_*.h | grep "'"` → keine Treffer.

- [x] **Step 9: G15 – Kroatisch in der Sprachwahl**

`form_select_lang`: nach `"<option value='GR'>Ελληνικά (GR)</option>"` eine neue Zeile `"<option value='HR'>Hrvatski (HR)</option>"`.

- [x] **Step 10: Bauen und Commit**

Build → `[SUCCESS]`.
```bash
git add -A airrohr-firmware && git commit -m "fix: config passwords, static IP without DNS, serial auth, escaped SSIDs, numeric form values, translations"
```

---

### Task 9: Fehlerbehebungen II – Sensorwerte und Anzeige (G2, G5, G6, G10, G11, G13)

**Files:**
- Modify: `airrohr-firmware/airrohr-firmware.ino`, `airrohr-firmware/utils.cpp`

- [x] **Step 1: G2 – Display-Seitenliste**

`display_values`: `uint8_t screens[8];` ersetzen durch
```cpp
	uint8_t screens[12];
	uint8_t screen_count = 0;
	auto add_screen = [&screens, &screen_count](const uint8_t screen)
	{
		if (screen_count < sizeof(screens))
		{
			screens[screen_count++] = screen;
		}
	};
```
(die bisherige Zeile `uint8_t screen_count = 0;` entfällt damit). Alle zehn Zuweisungen `screens[screen_count++] = N;` werden `add_screen(N);` (Regex `screens\[screen_count\+\+\] = (\w+);` → `add_screen(\1);`, `grep -c 'add_screen('` → 11 inkl. Definition).

- [x] **Step 2: G5 – Temperaturkorrektur für HTU21D, BMP180, SHT3x**

```cpp
		last_value_HTU21D_T = t + readCorrectionOffset(cfg::temp_correction);
```
```cpp
		last_value_BMP_T = t + readCorrectionOffset(cfg::temp_correction);
```
```cpp
		last_value_SHT3X_T = t + readCorrectionOffset(cfg::temp_correction);
```

- [x] **Step 3: G6 – zwei Nachkommastellen (`utils.cpp`)**

In `readCorrectionOffset` die Zeile `r += (isNegative ? -1.0f : 1.0f) * ((pEnd[1] - '0') / 10.0f);` ersetzen:
```cpp
		float fraction = (pEnd[1] - '0') / 10.0f; // two decimal digits, e.g. "-0.55"
		if (pEnd[2] >= '0' && pEnd[2] <= '9') {
			fraction += (pEnd[2] - '0') / 100.0f;
		}
		r += (isNegative ? -1.0f : 1.0f) * fraction;
```

- [x] **Step 4: G10 – DS18B20**

`if (count == MAX_ATTEMPTS)` → `if (isnan(t) || t >= 85.0f || t <= (-127.0f))`

- [x] **Step 5: G11 – SPS30 ohne Messung**

`fetchSensorSPS30`: die zehn Zuweisungen und zehn `add_Value2Json`-Zeilen in `if (SPS30_measurement_count == 0) { … } else { … }` einschließen:
```cpp
	if (SPS30_measurement_count == 0)
	{
		// no measurement in this cycle: invalid values instead of "nan", and nothing to send
		last_value_SPS30_P0 = last_value_SPS30_P2 = last_value_SPS30_P4 = last_value_SPS30_P1 = -1.0;
		last_value_SPS30_N05 = last_value_SPS30_N1 = last_value_SPS30_N25 = last_value_SPS30_N4 = last_value_SPS30_N10 = -1.0;
		last_value_SPS30_TS = -1.0;
		debug_outln_error(F("SPS30 read failed"));
	}
	else
	{
		<bisherige 20 Zeilen, eine Ebene tiefer eingerückt>
	}
```

- [x] **Step 6: G13 – NPM-Warteschleifen mit Timeout**

Neue Funktion vor `NPM_get_state()`:
```cpp
/*****************************************************************
 * wait up to one second for a reply of the Next PM sensor        *
 *****************************************************************/
static bool NPM_wait_for_reply()
{
	for (unsigned waited = 0; !serialNPM.available(); ++waited)
	{
		if (waited >= 20)
		{
			debug_outln_error(F("NPM: no reply from sensor"));
			return false;
		}
		delay(50);
		yield();
	}
	return true;
}
```
Die fünf Warteschleifen ersetzen:
```cpp
	while (!serialNPM.available())
	{
		debug_outln("Wait for Serial...", DEBUG_MAX_INFO);
	}
```
in `NPM_get_state` durch `if (!NPM_wait_for_reply()) { return result; }`, in `NPM_start_stop` durch `if (!NPM_wait_for_reply()) { return result; }`, in `NPM_version_date` durch `if (!NPM_wait_for_reply()) { return last_value_NPM_version; }`, in `NPM_temp_humi` durch `if (!NPM_wait_for_reply()) { return String(F("0 / 0")); }`, in `fetchSensorNPM` durch
```cpp
			if (!NPM_wait_for_reply() && !send_now)
			{
				return; // without a reply there is nothing to evaluate
			}
```

- [x] **Step 7: Bauen und Commit**

Build → `[SUCCESS]`.
```bash
git add -A airrohr-firmware && git commit -m "fix: display screen list, temperature correction, DS18B20, SPS30 and NPM timeouts"
```

---

### Task 10: BME280 – keine Wirrwerte mehr (§8)

**Files:**
- Modify: `airrohr-firmware/bmx280_i2c.h`, `airrohr-firmware/bmx280_i2c.cpp`, `airrohr-firmware/airrohr-firmware.ino`

- [x] **Step 1: `bmx280_i2c.h`**

Im `protected:`-Block nach `bool isReadingCalibration(void);`:
```cpp
  bool startRead(uint8_t reg, uint8_t count);
  bool _readError = false; //!< set when the last I2C transfer failed
```

- [x] **Step 2: `bmx280_i2c.cpp`**

a) `init()`: `readCoefficients(); // read trimming parameters, see DS 4.2.2` ersetzen:
```cpp
  _readError = false;
  readCoefficients(); // read trimming parameters, see DS 4.2.2
  if (_readError)     // no or faulty sensor: don't calculate with bogus calibration data
    return false;
```
b) Nach `write8` die drei Lesefunktionen und die neue Hilfsfunktion:
```cpp
/*!
 *   @brief  Selects a register and requests count bytes
 *   @param reg the register address to read from
 *   @param count number of bytes to request
 *   @returns true when the sensor acknowledged and provides the data
 */
bool BMX280::startRead(uint8_t reg, uint8_t count) {
  _wire->beginTransmission((uint8_t)_i2caddr);
  _wire->write((uint8_t)reg);
  if (_wire->endTransmission() != 0)
    return false;
  return _wire->requestFrom((uint8_t)_i2caddr, count) == count;
}

/*!
 *   @brief  Reads an 8 bit value over I2C
 *   @param reg the register address to read from
 *   @returns the data byte read from the device
 */
uint8_t BMX280::read8(uint8_t reg) {
  if (!startRead(reg, 1)) {
    _readError = true;
    return 0;
  }
  return _wire->read();
}

uint16_t BMX280::read16_LE(uint8_t reg) {
  uint16_t value;

  if (!startRead(reg, 2)) {
    _readError = true;
    return 0;
  }
  value = _wire->read();
  value |= (uint16_t) _wire->read() << 8;
  return value;
}
```
und in `read24`:
```cpp
  if (!startRead(reg, 3)) {
    _readError = true;
    return 0;
  }
```
(ersetzt die bisherigen fünf Zeilen `beginTransmission … requestFrom`).
c) `readTemperature`:
```cpp
  _readError = false;
  int32_t adc_T = read24(BMX280_REGISTER_TEMPDATA);
  if (_readError || adc_T == 0x800000) // value in case temp measurement was disabled
    return NAN;
```
d) `readPressure`:
```cpp
  if (isnan(readTemperature())) // must be done first to get t_fine
    return NAN;

  uint32_t adc_P = read24(BMX280_REGISTER_PRESSUREDATA);
  if (_readError || adc_P == 0x800000) // value in case pressure measurement was disabled
    return NAN;
```
und `return 30000.0f;` → `return NAN;`
e) `readHumidity`:
```cpp
  if (isnan(readTemperature())) // must be done first to get t_fine
    return NAN;

  uint16_t raw_h = read16_LE(BMX280_REGISTER_HUMIDDATA);
  if (_readError)
    return NAN;
```

- [x] **Step 3: `.ino`**

a) Global nach `const uint8_t bmx280_alternate_i2c_address = 0x76;`:
```cpp
static uint8_t bmx280_read_error_count = 0;
static uint8_t bmx280_last_i2c_address = bmx280_default_i2c_address; // last address the sensor answered on
```
b) `fetchSensorBMX280` komplett:
```cpp
static void fetchSensorBMX280(String &s)
{
	const char *const sensor_name = (bmx280.sensorID() == BME280_SENSOR_ID) ? SENSORS_BME280 : SENSORS_BMP280;
	debug_outln_verbose(FPSTR(DBG_TXT_START_READING), FPSTR(sensor_name));

	bmx280.takeForcedMeasurement();
	const auto t = bmx280.readTemperature();
	const auto p = bmx280.readPressure();
	const auto h = bmx280.readHumidity();
	// plausibility: a disturbed transfer must not be published as a value
	const bool t_ok = !isnan(t) && t > -40.0f && t < 85.0f;
	const bool p_ok = !isnan(p) && p > 30000.0f && p < 110000.0f;
	const bool h_ok = !isnan(h) && h >= 0.0f && h <= 100.0f;
	if (!t_ok || !p_ok)
	{
		last_value_BMX280_T = -128.0;
		last_value_BMX280_P = -1.0;
		last_value_BME280_H = -1.0;
		debug_outln_error(F("BMP/BME280 read failed"));
		if (++bmx280_read_error_count >= 5)
		{
			// the sensor may have suffered a drop in supply voltage and stopped measuring
			bmx280_read_error_count = 0;
			debug_outln_info(F("Re-initialising BMx280"));
			initBMX280(bmx280_last_i2c_address);
		}
		return;
	}
	bmx280_read_error_count = 0;
	last_value_BMX280_T = t + readCorrectionOffset(cfg::temp_correction);
	last_value_BMX280_P = p;
	if (bmx280.sensorID() == BME280_SENSOR_ID)
	{
		add_Value2Json(s, F("BME280_temperature"), FPSTR(DBG_TXT_TEMPERATURE), last_value_BMX280_T);
		add_Value2Json(s, F("BME280_pressure"), FPSTR(DBG_TXT_PRESSURE), last_value_BMX280_P);
		last_value_BME280_H = h_ok ? h : -1.0;
		if (h_ok)
		{
			add_Value2Json(s, F("BME280_humidity"), FPSTR(DBG_TXT_HUMIDITY), last_value_BME280_H);
		}
	}
	else
	{
		add_Value2Json(s, F("BMP280_pressure"), FPSTR(DBG_TXT_PRESSURE), last_value_BMX280_P);
		add_Value2Json(s, F("BMP280_temperature"), FPSTR(DBG_TXT_TEMPERATURE), last_value_BMX280_T);
	}
	debug_outln_info(FPSTR(DBG_TXT_SEP));
	debug_outln_verbose(FPSTR(DBG_TXT_END_READING), FPSTR(sensor_name));
}
```
c) `initBMX280`: nach `debug_outln_info(FPSTR(DBG_TXT_FOUND));` die Zeile `bmx280_last_i2c_address = addr;` einfügen.

- [x] **Step 4: Bauen und Commit**

Build → `[SUCCESS]`.
```bash
git add -A airrohr-firmware && git commit -m "fix: BME280 reports NaN on failed I2C transfers, plausibility check and re-initialisation"
```

---
### Task 11: MQTT / Home Assistant neu ordnen (§5, C1–C8) – nach Task 12 ausführen

**Files:**
- Create: `airrohr-firmware/mqtt_payload.h`
- Modify: `airrohr-firmware/airrohr-firmware.ino` (Include, MQTT-Block, `setup`, `loop`)
- Create (außerhalb): `scratch-plan/test_logic.cpp`

**Interfaces:**
- Produces: `mqttForEachMeasurement(const char* data, Add add)` (Header), `mqttStatePayload(const String& data)`, `mqttPublish(const String& topic, const String& payload, bool retained)`.

- [x] **Step 1: Host-Test zuerst schreiben (schlägt fehl, weil der Header fehlt)**

`scratch-plan/test_logic.cpp`:
```cpp
#include <cstdio>
#include <string>
#include "mqtt_payload.h"

static unsigned fails = 0;
#define CHECK(cond) do { ++tests; if (!(cond)) { ++fails; std::printf("FAIL line %d: %s\n", __LINE__, #cond); } } while (0)
static unsigned tests = 0;

static std::string payload(const char* data)
{
	std::string r;
	bool first = true;
	mqttForEachMeasurement(data, [&r, &first](const char* key, const char* value) {
		if (!first) r += ',';
		first = false;
		r += std::string("\"") + key + "\":\"" + value + "\"";
	});
	return r;
}

int main()
{
	const char* typical = "{\"software_version\": \"NRZ-2026-136-B2\", \"sensordatavalues\":["
		"{\"value_type\":\"SDS_P1\",\"value\":\"5.2\"},{\"value_type\":\"SDS_P2\",\"value\":\"3.1\"},"
		"{\"value_type\":\"BME280_temperature\",\"value\":\"21.30\"},{\"value_type\":\"BME280_pressure\",\"value\":\"101325.54\"},"
		"{\"value_type\":\"BME280_humidity\",\"value\":\"48.20\"},{\"value_type\":\"samples\",\"value\":\"2954\"},"
		"{\"value_type\":\"min_micro\",\"value\":\"56\"},{\"value_type\":\"max_micro\",\"value\":\"1789\"},"
		"{\"value_type\":\"interval\",\"value\":\"145000\"},{\"value_type\":\"signal\",\"value\":\"-60\"}]}";
	CHECK(payload(typical) == "{\"SDS_P1\":\"5.2\",\"SDS_P2\":\"3.1\",\"BME280_temperature\":\"21.30\","
		"\"BME280_pressure\":\"101325.54\",\"BME280_humidity\":\"48.20\",\"signal\":\"-60\"}");
	CHECK(payload("{\"software_version\": \"X\", \"sensordatavalues\":[]}") == "");
	CHECK(payload("{\"value_type\":\"GPS_timestamp\",\"value\":\"165221.00\"}") == "{\"GPS_timestamp\":\"165221.00\"}");
	CHECK(payload("{\"value_type\":\"samples_x\",\"value\":\"1\"}") == "{\"samples_x\":\"1\"}"); // only exact keys are skipped
	CHECK(payload("{\"value_type\":\"samples\",\"value\":\"1\"}") == "");
	CHECK(payload("") == "");
	std::printf("%u checks, %u failures\n", tests, fails);
	return fails ? 1 : 0;
}
```
Run: `g++ -std=c++11 -Wall -Wextra -I sensors-software/airrohr-firmware scratch-plan/test_logic.cpp -o scratch-plan/test_logic.exe` → Expected: Fehler `mqtt_payload.h: No such file or directory`.

- [x] **Step 2: `airrohr-firmware/mqtt_payload.h`**

```cpp
#ifndef mqtt_payload_h
#define mqtt_payload_h

#include <stddef.h>
#include <string.h>

/* Builds the flat MQTT state object from the "sensordatavalues" of the data
 * string without parsing JSON. Every measurement is appended by
 * add_Value2Json() as {"value_type":"<key>","value":"<value>"}, so the string
 * is scanned for exactly that shape. Plain C, so it can be tested on the PC. */

#ifndef PROGMEM
#define PROGMEM
#endif
#ifndef strcmp_P
#define strcmp_P strcmp
#endif

// values that describe the sampling and are not published via MQTT
static const char kMqttSkipKeys[][9] PROGMEM = {"samples", "min_micro", "max_micro", "interval"};

/* Calls add(key, value) for every measurement of data.
 * Returns the number of published measurements. */
template <typename Add>
static unsigned mqttForEachMeasurement(const char* data, Add add)
{
	static const char kTypeStart[] PROGMEM = "{\"value_type\":\"";
	static const char kValueStart[] PROGMEM = "\",\"value\":\"";
	static const char kMeasurementEnd[] PROGMEM = "\"}";

	char key[24];
	char value[24];
	unsigned count = 0;
	const char* pos = data;
	while ((pos = strstr(pos, kTypeStart)) != NULL)
	{
		const char* keyStart = pos + sizeof(kTypeStart) - 1;
		const char* valueStart = strstr(keyStart, kValueStart);
		if (!valueStart || valueStart - keyStart >= (ptrdiff_t)sizeof(key))
		{
			break;
		}
		const char* valueStart2 = valueStart + sizeof(kValueStart) - 1;
		const char* end = strstr(valueStart2, kMeasurementEnd);
		if (!end)
		{
			break;
		}
		pos = end + sizeof(kMeasurementEnd) - 1;

		if (end - valueStart2 >= (ptrdiff_t)sizeof(value))
		{
			continue; // not a value of this firmware, ignore it
		}
		memcpy(key, keyStart, valueStart - keyStart);
		key[valueStart - keyStart] = '\0';
		memcpy(value, valueStart2, end - valueStart2);
		value[end - valueStart2] = '\0';

		bool skip = false;
		for (const auto& skipKey : kMqttSkipKeys)
		{
			if (!strcmp_P(key, skipKey))
			{
				skip = true;
				break;
			}
		}
		if (!skip)
		{
			add(key, value);
			++count;
		}
	}
	return count;
}

#endif
```

- [x] **Step 3: Host-Test grün**

Run: `g++ -std=c++11 -Wall -Wextra -I sensors-software/airrohr-firmware scratch-plan/test_logic.cpp -o scratch-plan/test_logic.exe && scratch-plan/test_logic.exe`
Expected: `6 checks, 0 failures`.

- [x] **Step 4: `.ino` – Include und MQTT-Block**

Nach `#include "./utils.h"`: `#include "./mqtt_payload.h"`.
Den gesamten Block von der Überschrift `* Home Assistant MQTT Discovery` bis zum Ende von `reconnectMQTT()` ersetzen:
```cpp
/*****************************************************************
 * Home Assistant MQTT Discovery                                 *
 *****************************************************************/

// one discovered entity; the texts live with the table in flash
enum HAEntityType : uint8_t { HA_SENSOR, HA_BINARY_SENSOR };

struct HAEntity {
	const bool* enabled;		// config flag that switches the sensor on
	const HAEntityType type;
	char object_id[13];
	char name[20];
	char unit[10];				// empty: no unit
	char icon[20];				// empty: default icon
	char device_class[21];		// empty: no device class
	char key[20];				// key as the firmware emits it
	char key_fallback[20];		// second key if the sensor variant emits another one
};

static const bool haAlwaysEnabled = true;

static const HAEntity haEntities[] PROGMEM = {
	// particle sensors
	{ &cfg::sds_read, HA_SENSOR, "sds_pm25", "SDS PM2.5", "\xc2\xb5g/m\xc2\xb3", "mdi:weather-dust", "pm25", "SDS_P2", "" },
	{ &cfg::sds_read, HA_SENSOR, "sds_pm10", "SDS PM10", "\xc2\xb5g/m\xc2\xb3", "mdi:weather-dust", "pm10", "SDS_P1", "" },
	{ &cfg::ppd_read, HA_SENSOR, "ppd_pm10", "PPD42NS PM10", "", "mdi:weather-dust", "", "P1", "" },
	{ &cfg::ppd_read, HA_SENSOR, "ppd_pm25", "PPD42NS PM25", "", "mdi:weather-dust", "", "P2", "" },
	{ &cfg::pms_read, HA_SENSOR, "pms_pm1", "PMS PM1", "\xc2\xb5g/m\xc2\xb3", "mdi:weather-dust", "pm1", "PMS_P0", "" },
	{ &cfg::pms_read, HA_SENSOR, "pms_pm25", "PMS PM2.5", "\xc2\xb5g/m\xc2\xb3", "mdi:weather-dust", "pm25", "PMS_P2", "" },
	{ &cfg::pms_read, HA_SENSOR, "pms_pm10", "PMS PM10", "\xc2\xb5g/m\xc2\xb3", "mdi:weather-dust", "pm10", "PMS_P1", "" },
	{ &cfg::hpm_read, HA_SENSOR, "hpm_pm25", "HPM PM2.5", "\xc2\xb5g/m\xc2\xb3", "mdi:weather-dust", "pm25", "HPM_P2", "" },
	{ &cfg::hpm_read, HA_SENSOR, "hpm_pm10", "HPM PM10", "\xc2\xb5g/m\xc2\xb3", "mdi:weather-dust", "pm10", "HPM_P1", "" },
	{ &cfg::npm_read, HA_SENSOR, "npm_pm1", "NPM PM1", "\xc2\xb5g/m\xc2\xb3", "mdi:weather-dust", "pm1", "NPM_P0", "" },
	{ &cfg::npm_read, HA_SENSOR, "npm_pm25", "NPM PM2.5", "\xc2\xb5g/m\xc2\xb3", "mdi:weather-dust", "pm25", "NPM_P2", "" },
	{ &cfg::npm_read, HA_SENSOR, "npm_pm10", "NPM PM10", "\xc2\xb5g/m\xc2\xb3", "mdi:weather-dust", "pm10", "NPM_P1", "" },
	{ &cfg::ips_read, HA_SENSOR, "ips_pm1", "IPS PM1", "\xc2\xb5g/m\xc2\xb3", "mdi:weather-dust", "pm1", "IPS_P0", "" },
	{ &cfg::ips_read, HA_SENSOR, "ips_pm25", "IPS PM2.5", "\xc2\xb5g/m\xc2\xb3", "mdi:weather-dust", "pm25", "IPS_P2", "" },
	{ &cfg::ips_read, HA_SENSOR, "ips_pm10", "IPS PM10", "\xc2\xb5g/m\xc2\xb3", "mdi:weather-dust", "pm10", "IPS_P1", "" },
	{ &cfg::sps30_read, HA_SENSOR, "sps30_pm1", "SPS30 PM1", "\xc2\xb5g/m\xc2\xb3", "mdi:weather-dust", "pm1", "SPS30_P0", "" },
	{ &cfg::sps30_read, HA_SENSOR, "sps30_pm25", "SPS30 PM2.5", "\xc2\xb5g/m\xc2\xb3", "mdi:weather-dust", "pm25", "SPS30_P2", "" },
	{ &cfg::sps30_read, HA_SENSOR, "sps30_pm4", "SPS30 PM4", "\xc2\xb5g/m\xc2\xb3", "mdi:weather-dust", "", "SPS30_P4", "" },
	{ &cfg::sps30_read, HA_SENSOR, "sps30_pm10", "SPS30 PM10", "\xc2\xb5g/m\xc2\xb3", "mdi:weather-dust", "pm10", "SPS30_P1", "" },
	// temperature, humidity, pressure
	{ &cfg::dht_read, HA_SENSOR, "dht_temp", "DHT Temperatur", "\xc2\xb0" "C", "mdi:thermometer", "temperature", "temperature", "" },
	{ &cfg::dht_read, HA_SENSOR, "dht_humi", "DHT Luftfeuchte", "%", "mdi:water-percent", "humidity", "humidity", "" },
	{ &cfg::htu21d_read, HA_SENSOR, "htu21d_temp", "HTU21D Temperatur", "\xc2\xb0" "C", "mdi:thermometer", "temperature", "HTU21D_temperature", "" },
	{ &cfg::htu21d_read, HA_SENSOR, "htu21d_humi", "HTU21D Luftfeuchte", "%", "mdi:water-percent", "humidity", "HTU21D_humidity", "" },
	{ &cfg::sht3x_read, HA_SENSOR, "sht3x_temp", "SHT3X Temperatur", "\xc2\xb0" "C", "mdi:thermometer", "temperature", "SHT3X_temperature", "" },
	{ &cfg::sht3x_read, HA_SENSOR, "sht3x_humi", "SHT3X Luftfeuchte", "%", "mdi:water-percent", "humidity", "SHT3X_humidity", "" },
	{ &cfg::bmx280_read, HA_SENSOR, "bmx280_temp", "BMX280 Temperatur", "\xc2\xb0" "C", "mdi:thermometer", "temperature", "BME280_temperature", "BMP280_temperature" },
	{ &cfg::bmx280_read, HA_SENSOR, "bmx280_press", "BMX280 Druck", "hPa", "mdi:gauge", "atmospheric_pressure", "BME280_pressure", "BMP280_pressure" },
	{ &cfg::bmx280_read, HA_SENSOR, "bme280_humi", "BME280 Luftfeuchte", "%", "mdi:water-percent", "humidity", "BME280_humidity", "" },
	{ &cfg::bmp_read, HA_SENSOR, "bmp_temp", "BMP Temperatur", "\xc2\xb0" "C", "mdi:thermometer", "temperature", "BMP_temperature", "" },
	{ &cfg::bmp_read, HA_SENSOR, "bmp_press", "BMP Druck", "hPa", "mdi:gauge", "atmospheric_pressure", "BMP_pressure", "" },
	{ &cfg::ds18b20_read, HA_SENSOR, "ds18b20_temp", "DS18B20 Temperatur", "\xc2\xb0" "C", "mdi:thermometer", "temperature", "DS18B20_temperature", "" },
	{ &cfg::scd30_read, HA_SENSOR, "scd30_co2", "SCD30 CO2", "ppm", "mdi:molecule-co2", "carbon_dioxide", "SCD30_co2_ppm", "" },
	{ &cfg::scd30_read, HA_SENSOR, "scd30_temp", "SCD30 Temperatur", "\xc2\xb0" "C", "mdi:thermometer", "temperature", "SCD30_temperature", "" },
	{ &cfg::scd30_read, HA_SENSOR, "scd30_humi", "SCD30 Luftfeuchte", "%", "mdi:water-percent", "humidity", "SCD30_humidity", "" },
	// others
	{ &cfg::dnms_read, HA_SENSOR, "dnms_noise", "DNMS Laerm", "dB(A)", "mdi:volume-high", "", "DNMS_noise_LAeq", "" },
	{ &cfg::gps_read, HA_SENSOR, "gps_lat", "GPS Breitengrad", "\xc2\xb0", "mdi:crosshairs-gps", "", "GPS_lat", "" },
	{ &cfg::gps_read, HA_SENSOR, "gps_lon", "GPS Laengengrad", "\xc2\xb0", "mdi:crosshairs-gps", "", "GPS_lon", "" },
	{ &cfg::gps_read, HA_SENSOR, "gps_alt", "GPS Hoehe", "m", "mdi:crosshairs-gps", "distance", "GPS_height", "" },
	{ &haAlwaysEnabled, HA_SENSOR, "signal", "WLAN Signal", "dBm", "mdi:wifi", "signal_strength", "signal", "" },
	// the SDS011 reports whether it delivered values, so a notification is possible
	{ &cfg::sds_read, HA_BINARY_SENSOR, "sds_error", "SDS011 Fehler", "", "mdi:alert-circle", "problem", "sds_ok", "" },
};

constexpr const unsigned long MQTT_RECONNECT_INTERVAL_MS = 30 * 1000;
static unsigned long lastMQTTReconnectAttempt = -(unsigned long)MQTT_RECONNECT_INTERVAL_MS; // due right after boot

// publishes a payload of any size: the payload goes straight to the socket,
// so the PubSubClient buffer only has to hold the topic
static bool mqttPublish(const String& topic, const String& payload, const bool retained)
{
	const size_t len = payload.length();
	if (!mqttClient.beginPublish(topic.c_str(), len, retained))
	{
		return false;
	}
	size_t sent = 0;
	while (sent < len)
	{
		const size_t chunk = (len - sent < 128) ? len - sent : 128;
		const size_t written = mqttClient.write(reinterpret_cast<const uint8_t*>(payload.c_str()) + sent, chunk);
		if (written == 0)
		{
			break;
		}
		sent += written;
	}
	mqttClient.endPublish();
	return sent == len;
}

static bool publishHAEntity(const HAEntity& e)
{
	String payload;
	payload.reserve(MED_STR);
	payload += F("{\"name\":\"");
	payload += e.name;
	payload += F("\",\"uniq_id\":\"");
	payload += esp_chipid;
	payload += '_';
	payload += e.object_id;
	payload += F("\",\"stat_t\":\"");
	payload += cfg::topic_mqtt;
	payload += F("\",\"val_tpl\":\"");
	if (e.type == HA_BINARY_SENSOR)
	{
		payload += F("{{ 'on' if value_json.");
		payload += e.key;
		payload += F(" == '0' else 'off' }}\",\"payload_on\":\"on\",\"payload_off\":\"off\"");
	}
	else
	{
		payload += F("{{ value_json.");
		payload += e.key;
		if (e.key_fallback[0])
		{
			payload += F(" | default(value_json.");
			payload += e.key_fallback;
			payload += ')';
		}
		payload += F(" | default('unknown') }}\",\"unit_of_meas\":\"");
		payload += e.unit;
		payload += F("\",\"state_class\":\"measurement\"");
	}
	if (e.icon[0])
	{
		payload += F(",\"icon\":\"");
		payload += e.icon;
		payload += '"';
	}
	if (e.device_class[0])
	{
		payload += F(",\"device_class\":\"");
		payload += e.device_class;
		payload += '"';
	}
	payload += F(",\"dev\":{\"name\":\"airRohr ");
	payload += esp_chipid;
	payload += F("\",\"mf\":\"Sensor.Community\",\"mdl\":\"airRohr\",\"ids\":[\"");
	payload += esp_chipid;
	payload += F("\"]}}");

	String topic(F("homeassistant/"));
	topic += (e.type == HA_BINARY_SENSOR) ? F("binary_sensor/") : F("sensor/");
	topic += esp_chipid;
	topic += '/';
	topic += e.object_id;
	topic += F("/config");
	return mqttPublish(topic, payload, true);
}

static void sendHomeAssistantDiscovery()
{
	if (!cfg::homeassistant_discovery || !mqttConnected)
	{
		return;
	}

	debug_outln_info(F("Sending Home Assistant Discovery..."));
	for (unsigned int i = 0; i < sizeof(haEntities) / sizeof(haEntities[0]); ++i)
	{
		HAEntity e;
		memcpy_P(&e, &haEntities[i], sizeof(e));
		if (!*e.enabled)
		{
			continue;
		}
		if (!publishHAEntity(e))
		{
			debug_outln_error(F("Home Assistant Discovery: publishing failed"));
			return;
		}
		delay(30);
	}
	debug_outln_info(F("Home Assistant Discovery sent"));
}

/*****************************************************************
 * MQTT: state payload                                           *
 * {"value_type":"K","value":"V"} pairs become "K":"V"          *
 *****************************************************************/
static String mqttStatePayload(const String& data)
{
	String payload;
	payload.reserve(data.length() / 2 + 24);
	bool first = true;
	mqttForEachMeasurement(data.c_str(), [&payload, &first](const char* key, const char* value) {
		if (!first)
		{
			payload += ',';
		}
		first = false;
		payload += '"';
		payload += key;
		payload += F("\":\"");
		payload += value;
		payload += '"';
	});
	if (cfg::sds_read)
	{
		if (!first)
		{
			payload += ',';
		}
		payload += F("\"sds_ok\":\"");
		payload += sdsWatchdog.ok() ? '1' : '0';
		payload += '"';
	}
	return payload;
}

static void sendMQTTData(const String& data)
{
	if (!cfg::send2mqtt || !mqttConnected)
	{
		return;
	}

	if (!mqttPublish(cfg::topic_mqtt, mqttStatePayload(data), false))
	{
		debug_outln_error(F("MQTT: publishing data failed"));
		return;
	}
	debug_outln_info(F("MQTT data sent"));
}

static void reconnectMQTT()
{
	if (mqttConnected || !cfg::send2mqtt)
	{
		return;
	}
	if (msSince(lastMQTTReconnectAttempt) < MQTT_RECONNECT_INTERVAL_MS)
	{
		return; // not before the reconnect interval is over
	}
	lastMQTTReconnectAttempt = millis();

	debug_outln_info(F("Connecting to MQTT..."));
	String clientId = String(F("airrohr_")) + esp_chipid;
	if (mqttClient.connect(clientId.c_str(), cfg::user_mqtt[0] ? cfg::user_mqtt : NULL, cfg::pwd_mqtt[0] ? cfg::pwd_mqtt : NULL))
	{
		debug_outln_info(F("MQTT connected"));
		mqttConnected = true;
		sendHomeAssistantDiscovery(); // again after every reconnect
	}
	else
	{
		debug_outln_error(F("MQTT connection failed."));
		debug_outln_info(F("MQTT state: "), String(mqttClient.state()));
		mqttConnected = false;
	}
}
```
**Ausführungsreihenfolge:** Task 12 (Watchdog) vor Task 11 (MQTT), weil `mqttStatePayload` `sdsWatchdog.ok()` verwendet.

- [x] **Step 5: `.ino` – `setup` und `loop`**

`setup()`:
```cpp
	if (cfg::send2mqtt)
	{
		debug_outln_info(F("Setting up MQTT..."));
		mqttClient.setServer(cfg::host_mqtt, cfg::port_mqtt);
		mqttClient.setClient(mqttWifiClient);
		mqttClient.setKeepAlive(60);
		mqttClient.setSocketTimeout(5);
		reconnectMQTT();
	}
```
`loop()`:
```cpp
	if (cfg::send2mqtt)
	{
		if (!mqttClient.connected())
		{
			mqttConnected = false; // the discovery is re-sent after reconnecting
		}
		else
		{
			mqttClient.loop();
		}
		if (!mqttConnected)
		{
			reconnectMQTT();
		}
	}
```
Entfernt: `static bool haDiscoverySent`, `mqttCallback`, `setCallback`.

- [x] **Step 6: Bauen, messen, Commit**

Build → `[SUCCESS]`. `Ram: … used NNNNN bytes` → notieren (Erwartung: etwa 36.200 B).
```bash
git add -A airrohr-firmware && git commit -m "feat: working Home Assistant discovery, streamed MQTT publishes, throttled reconnect"
```

---

### Task 12: SDS011-Watchdog (§7, E1–E5)

**Files:**
- Create: `airrohr-firmware/sds_watchdog.h`
- Modify: `airrohr-firmware/airrohr-firmware.ino`
- Modify (außerhalb): `scratch-plan/test_logic.cpp`

**Interfaces:**
- Produces: `SdsWatchdog`, `sdsWatchdog`, `stopParticleSensors()`, `sdsSoftRecovery()`.

- [x] **Step 1: Host-Test zuerst erweitern (schlägt fehl, weil der Header fehlt)**

In `scratch-plan/test_logic.cpp` nach `#include "mqtt_payload.h"`: `#include "sds_watchdog.h"`, und in `main()` vor der `printf`-Zusammenfassung:
```cpp
	{
		SdsWatchdog w;
		CHECK(w.ok());
		CHECK(!w.cycleFinished(true) && !w.cycleFinished(true) && w.ok() && w.softRecoveries == 0);
		CHECK(!w.cycleFinished(false) && !w.ok() && w.failCycles == 1);
		CHECK(!w.cycleFinished(false) && w.failCycles == 2);
		CHECK(w.cycleFinished(false) && w.failCycles == 3 && w.softRecoveries == 1);  // every third failed cycle
		CHECK(!w.cycleFinished(false) && !w.cycleFinished(false));
		CHECK(w.cycleFinished(false) && w.softRecoveries == 2);                        // 6
		CHECK(!w.cycleFinished(false) && !w.cycleFinished(false));
		CHECK(w.cycleFinished(false) && w.softRecoveries == 3);                        // 9
		CHECK(w.cycleFinished(true) && w.ok() && w.failCycles == 0 && w.softRecoveries == 3);
		CHECK(!w.cycleFinished(false) && !w.cycleFinished(false) && w.softRecoveries == 3); // counter starts again
		CHECK(w.cycleFinished(false) && w.softRecoveries == 4);
	}
```
Run: wie oben → Expected: Fehler `sds_watchdog.h: No such file or directory`.

- [x] **Step 2: `airrohr-firmware/sds_watchdog.h`**

```cpp
#ifndef sds_watchdog_h
#define sds_watchdog_h

#include <stdint.h>

/* Tracks the SDS011 health over the measurement cycles.
 * Pure logic without hardware access, so it can be tested on the PC. */
struct SdsWatchdog {
	uint16_t failCycles = 0;     // measurement cycles in a row without a single valid frame
	uint16_t softRecoveries = 0; // soft recoveries since boot

	/* Call once per measurement cycle. Returns true when the serial port and the
	 * sensor should be started again (every third failed cycle). */
	bool cycleFinished(bool gotValues)
	{
		if (gotValues) {
			failCycles = 0;
			return false;
		}
		++failCycles;
		if (failCycles % 3 == 0) {
			++softRecoveries;
			return true;
		}
		return false;
	}

	/* true when the last measurement cycle delivered valid frames */
	bool ok() const { return failCycles == 0; }
};

#endif
```

- [x] **Step 3: Host-Test grün**

Run: wie oben. Expected: `19 checks, 0 failures`.

- [x] **Step 4: `.ino` – Globales und Include**

Nach `#include "./utils.h"`: `#include "./sds_watchdog.h"`.
Nach `bool is_SDS_running = true;`:
```cpp
static SdsWatchdog sdsWatchdog; // SDS011 watchdog: cycles without data, soft recoveries
static unsigned long sds_start_ms = 0; // time of the last start command
static uint8_t sds_start_retries = 0;  // repeated starts in the current reading window
static bool sds_got_frame = false;     // valid frame received since the last start
constexpr const unsigned long SDS_START_TIMEOUT_MS = 2000; // no frame after this time: repeat the start
constexpr const uint8_t SDS_START_MAX_RETRIES = 5;         // per reading window
```

- [x] **Step 5: E1 – Sensor vor dem Neustart stoppen**

Vor `static void sensor_restart()`:
```cpp
/*****************************************************************
 * stop the particle sensors, e.g. before a restart              *
 *****************************************************************/
static void stopParticleSensors()
{
	if (cfg::sds_read && is_SDS_running)
	{
		is_SDS_running = SDS_cmd(PmSensorCmd::Stop);
	}
	if (cfg::pms_read && is_PMS_running)
	{
		is_PMS_running = PMS_cmd(PmSensorCmd::Stop);
	}
	if (cfg::hpm_read && is_HPM_running)
	{
		is_HPM_running = HPM_cmd(PmSensorCmd::Stop);
	}
}
```
Am Anfang von `sensor_restart()`:
```cpp
	// a running particle sensor may crash when the NodeMCU reboots
	stopParticleSensors();
	delay(1000);
```

- [x] **Step 6: E2/E3 – robuster Start und Erkennung in `fetchSensorSDS`**

Im `else`-Zweig (Lesefenster) den Start-Zweig ersetzen und den Retry-Zweig ergänzen:
```cpp
		if (!is_SDS_running)
		{
			is_SDS_running = SDS_cmd(PmSensorCmd::Start);
			SDS_waiting_for = SDS_REPLY_HDR;
			sds_start_ms = millis();
			sds_start_retries = 0;
			sds_got_frame = false;
		}
		else if (!sds_got_frame && sds_start_retries < SDS_START_MAX_RETRIES && msSince(sds_start_ms) > SDS_START_TIMEOUT_MS)
		{
			// no valid frame after the start command: fan or laser did not start, repeat the start sequence
			++sds_start_retries;
			sds_start_ms = millis();
			SDS_waiting_for = SDS_REPLY_HDR;
			SDS_cmd(PmSensorCmd::ContinuousMode);
			SDS_cmd(PmSensorCmd::Start);
			debug_outln_info(F("SDS011: no data after start, repeating start ("), String(sds_start_retries) + ')');
		}
```
Im `SDS_REPLY_BODY`-Zweig als erste Zeile des `if (… && SDS_checksum_valid(data))`-Blocks: `sds_got_frame = true;`
Im `send_now`-Block: als erste Zeile `const bool got_values = sds_val_count > 0;`, und am Ende nach dem Stop-Zweig:
```cpp
		sds_start_retries = 0;
		sds_got_frame = false;
		sds_start_ms = millis();
		if (sdsWatchdog.cycleFinished(got_values))
		{
			sdsSoftRecovery();
		}
```

- [x] **Step 7: E4 – sanfter Wiederanlauf**

Nach `fetchSensorSDS`:
```cpp
/*****************************************************************
 * SDS011 soft recovery: fresh serial port and start sequence     *
 * Fixes problems on the NodeMCU side (lost initialisation, hung  *
 * SoftwareSerial). A crashed sensor needs a power cycle.         *
 *****************************************************************/
static void sdsSoftRecovery()
{
	debug_outln_info(F("SDS011: no data for "), String(sdsWatchdog.failCycles) + F(" cycles, soft recovery"));
	while (serialSDS.available())
	{
		serialSDS.read();
	}
	serialSDS.end();
#if defined(ESP8266)
	serialSDS.begin(9600, SWSERIAL_8N1, PM_SERIAL_RX, PM_SERIAL_TX);
	serialSDS.enableIntTx(true);
#else
	serialSDS.begin(9600, SERIAL_8N1, PM_SERIAL_RX, PM_SERIAL_TX);
#endif
	serialSDS.setTimeout((4 * 12 * 1000) / 9600);
	SDS_waiting_for = SDS_REPLY_HDR;
	is_SDS_running = true;
	sds_got_frame = false;
	sds_start_retries = 0;
	sds_start_ms = millis();
	SDS_cmd(PmSensorCmd::ContinuousMode);
	SDS_cmd(PmSensorCmd::Start);
}
```

- [x] **Step 8: E5 – Statusseite**

Im Fehlerblock von `webserver_status()` die Zeile `add_table_row_from_value(page_content, FPSTR(SENSORS_SDS011), String(SDS_error_count));` ersetzen:
```cpp
		add_table_row_from_value(page_content, FPSTR(SENSORS_SDS011), String(SDS_error_count));
		add_table_row_from_value(page_content, FPSTR(SENSORS_SDS011), sdsWatchdog.ok() ? String(F("OK")) : String(F("NO DATA (")) + sdsWatchdog.failCycles + ')');
		add_table_row_from_value(page_content, F("SDS011 recoveries"), String(sdsWatchdog.softRecoveries));
```

- [x] **Step 9: Bauen und Commit**

Build → `[SUCCESS]`.
```bash
git add -A airrohr-firmware && git commit -m "feat: SDS011 watchdog - stop before restart, robust start, silence detection, soft recovery, status"
```

---
### Task 13: Community-Update raus, eigenes Firmware-Update rein (§6)

**Files:**
- Modify: `airrohr-firmware/airrohr-firmware.ino`, `airrohr-firmware/utils.cpp`, `airrohr-firmware/utils.h`, `airrohr-firmware/defines.h`, `airrohr-firmware/ext_def.h`, `airrohr-firmware/html-content.h`, `airrohr-firmware/airrohr-cfg.h.py`, generiert `airrohr-cfg.h`, alle 31 `intl_*.h`
- Create (außerhalb): `scratch-plan/add_intl.py`, `scratch-plan/remove_updater.py`

**Interfaces:**
- Produces: `webserver_firmware()`, `webserver_update()`, `webserver_update_upload()`, `WEB_FIRMWARE_PAGE_CONTENT`, neun `INTL_FIRMWARE_*`-Schlüssel.
- Entfernt: `twoStageOTAUpdate`, `fwDownloadStream`, `fwDownloadStreamFile`, `launchUpdateLoader`, `cfg::auto_update`, `cfg::use_beta`, `last_update_attempt`, `last_update_returncode`, `FW_DOWNLOAD_HOST`, `FW_DOWNLOAD_PORT`, `FW_2ND_LOADER_URL`, `OTA_BASENAME`, `PAUSE_BETWEEN_UPDATE_ATTEMPTS_MS`, `DBG_TXT_UPDATE*`, `Config_auto_update`, `Config_use_beta`.

- [x] **Step 1: Neun Textschlüssel in alle Sprachdateien**

`scratch-plan/add_intl.py`:
```python
import sys
DE = '''#define INTL_FIRMWARE_UPDATE "Firmware Update"
#define INTL_FIRMWARE_CURRENT "Aktuelle Version"
#define INTL_FIRMWARE_BUILD "Build-Datum"
#define INTL_FIRMWARE_FILE "Firmware-Datei (.bin)"
#define INTL_FIRMWARE_UPLOAD "Firmware hochladen"
#define INTL_FIRMWARE_UPLOADING "Wird hochgeladen …"
#define INTL_FIRMWARE_REBOOT "Update erfolgreich. Der Sensor startet neu, die Seite lädt gleich neu."
#define INTL_FIRMWARE_FAILED "Update fehlgeschlagen"
#define INTL_FIRMWARE_NOTE "Nur Firmware-Dateien dieses Forks verwenden (latest_de.bin). Der Sensor startet nach dem Upload neu."'''
EN = '''#define INTL_FIRMWARE_UPDATE "Firmware update"
#define INTL_FIRMWARE_CURRENT "Current version"
#define INTL_FIRMWARE_BUILD "Build date"
#define INTL_FIRMWARE_FILE "Firmware file (.bin)"
#define INTL_FIRMWARE_UPLOAD "Upload firmware"
#define INTL_FIRMWARE_UPLOADING "Uploading …"
#define INTL_FIRMWARE_REBOOT "Update successful. The sensor is rebooting, this page will reload shortly."
#define INTL_FIRMWARE_FAILED "Update failed"
#define INTL_FIRMWARE_NOTE "Only use firmware files from this fork (latest_de.bin). The sensor reboots after the upload."'''
for path in sys.argv[1:]:
    text = open(path, "rb").read().decode("utf-8")
    assert "INTL_FIRMWARE_UPDATE" not in text, path
    eol = "\r\n" if "\r\n" in text else "\n"
    marker = next(l for l in text.split(eol) if l.startswith("const char INTL_USE_BETA[]"))
    block = (DE if path.replace("\\", "/").endswith("intl_de.h") else EN).replace("\n", eol)
    open(path, "wb").write(text.replace(marker, marker + eol + block, 1).encode("utf-8"))
    print("extended", path)
```
Run (in `airrohr-firmware`): `python -I ../../scratch-plan/add_intl.py intl_*.h && grep -c INTL_FIRMWARE_ intl_*.h | grep -v ':9$'` → keine Ausgabe (jede Datei 9 Treffer).

- [x] **Step 2: Community-Update entfernen**

Löschen (jeweils inklusive Kommentar-Überschrift und Leerzeile):
1. `.ino` `namespace cfg`: `bool auto_update = AUTO_UPDATE;` und `bool use_beta = USE_BETA;` (mit leerer Zeile danach).
2. `.ino` global: `unsigned long last_update_attempt;` und `int last_update_returncode;`.
3. `.ino` `webserver_config_send_body_get`: Block von `add_form_checkbox(Config_auto_update, …)` bis einschließlich des `updateOTAOptions`-`<script>`-Strings; ersatzlos – die Überschrift `INTL_FIRMWARE` und die Sprachwahl (`TABLE_TAG_OPEN` … `form_select_lang()` … `TABLE_TAG_CLOSE_BR`) bleiben.
4. `.ino` `webserver_status`: Block `if (cfg::auto_update) { … "Last OTA" … }` und Block `if (last_update_returncode != 0) { … "OTA Return" … }`.
5. `.ino` `logEnabledAPIs`: `debug_outln_info_bool(F("Autoupdate: "), cfg::auto_update);`.
6. `.ino`: der ganze Abschnitt von der Überschrift `* OTAUpdate` bis zum Ende von `twoStageOTAUpdate()` (vor `static String displayGenerateFooter`).
7. `.ino` `setupNetworkTime`: im Callback die Zeilen `twoStageOTAUpdate();` und `last_update_attempt = millis();`.
8. `.ino` `setup`: `last_update_attempt = time_point_device_start_ms = starttime;` → `time_point_device_start_ms = starttime;`.
9. `.ino` `loop`: Block `// time for a OTA attempt?` mit `if (msSince(last_update_attempt) > PAUSE_BETWEEN_UPDATE_ATTEMPTS_MS) { … }`.
10. `utils.cpp`: Funktion `launchUpdateLoader` (mit der Leerzeile danach); `utils.h`: `extern bool launchUpdateLoader(const String& md5);`.
11. `ext_def.h`: `static const char FW_DOWNLOAD_HOST[] …`, `#define FW_DOWNLOAD_PORT 443`, `static const char FW_2ND_LOADER_URL[] …` (mit Leerzeile), sowie `// automatic firmware updates`, `#define AUTO_UPDATE 1`, `// use beta firmware`, `#define USE_BETA 0` (mit Leerzeilen).
12. `defines.h`: `#define OTA_BASENAME "/airrohr"` und `#define OTA_BASENAME "/airrohr/esp32"`; `constexpr const unsigned long PAUSE_BETWEEN_UPDATE_ATTEMPTS_MS = ONE_DAY_IN_MS;…`.
13. `html-content.h`: `DBG_TXT_UPDATE`, `DBG_TXT_UPDATE_FAILED`, `DBG_TXT_UPDATE_NO_UPDATE`.
14. `airrohr-cfg.h.py`: `Bool		auto_update` und `Bool		use_beta`; danach `python airrohr-cfg.h.py` (`git diff --stat airrohr-cfg.h` → 6 gelöschte Zeilen).

Prüfung: `grep -n "auto_update\|use_beta\|last_update\|twoStageOTAUpdate\|fwDownloadStream\|launchUpdateLoader\|FW_DOWNLOAD\|FW_2ND\|OTA_BASENAME\|PAUSE_BETWEEN_UPDATE\|DBG_TXT_UPDATE" *.ino *.h *.py` → nur die unbenutzten `INTL_AUTO_UPDATE`/`INTL_USE_BETA` in `intl_*.h` bleiben.

- [x] **Step 3: Seite `/firmware` und Upload `/update`**

a) `html-content.h` am Dateiende:
```cpp
const char WEB_FIRMWARE_PAGE_CONTENT[] PROGMEM = "<style>\
.card{background:#fff;border:1px solid #e0e0e0;border-radius:10px;padding:16px;max-width:520px}\
.note{color:#666;margin-bottom:12px}\
.kv{display:grid;grid-template-columns:auto 1fr;gap:4px 16px;margin-bottom:12px}\
.kv span{color:#666}\
.fw-label{display:block;font-weight:bold;margin:8px 0}\
.fw-actions{margin:12px 0}\
.btn{padding:10px 16px;border:0;border-radius:8px;background:#2a9;color:#fff;font:inherit;cursor:pointer}\
.btn[disabled]{opacity:.5;cursor:not-allowed}\
.progress{height:10px;background:#efefef;border-radius:6px;overflow:hidden;margin:8px 0}\
.progress>div{height:100%;width:0;background:#2a9;transition:width .3s}\
.result{padding:10px 12px;border-radius:8px;margin-top:8px}\
.result.ok{background:#e6f4ea;color:#1d7a3a}\
.result.err{background:#fdecea;color:#b33}\
</style>\
<div class='card'>\
<div class='note'>" INTL_FIRMWARE_NOTE "</div>\
<div class='kv'><span>" INTL_FIRMWARE_CURRENT "</span><b>" SOFTWARE_VERSION_STR "</b>\
<span>" INTL_FIRMWARE_BUILD "</span><b>" __DATE__ "</b></div>\
<label class='fw-label' for='fwfile'>" INTL_FIRMWARE_FILE "</label>\
<input type='file' id='fwfile' accept='.bin'/>\
<div class='fw-actions'><button type='button' class='btn' id='fwstart' disabled>" INTL_FIRMWARE_UPLOAD "</button></div>\
<div class='progress' id='fwprogress' hidden><div id='fwbar'></div></div>\
<div class='result' id='fwresult' role='status'></div>\
</div>\
<script>(function(){\
var f=document.getElementById('fwfile'),b=document.getElementById('fwstart'),w=document.getElementById('fwprogress'),r=document.getElementById('fwresult');\
f.onchange=function(){b.disabled=!f.files.length;};\
b.onclick=function(){if(!f.files.length){return;}\
var d=new FormData();d.append('firmware',f.files[0]);\
var x=new XMLHttpRequest();\
b.disabled=true;f.disabled=true;w.hidden=false;r.className='result';r.textContent='" INTL_FIRMWARE_UPLOADING "';\
x.upload.onprogress=function(e){if(e.lengthComputable){document.getElementById('fwbar').style.width=Math.round(e.loaded*100/e.total)+'%';}};\
x.onload=function(){var ok=x.status===200&&x.responseText.indexOf('OK')===0;\
r.className='result '+(ok?'ok':'err');\
r.textContent=ok?'" INTL_FIRMWARE_REBOOT "':('" INTL_FIRMWARE_FAILED " ('+x.status+') '+(x.responseText||''));\
if(ok){setTimeout(function(){location.href='/';},20000);}else{b.disabled=false;f.disabled=false;}};\
x.onerror=function(){r.className='result err';r.textContent='" INTL_FIRMWARE_FAILED "';b.disabled=false;f.disabled=false;};\
x.open('POST','/update');x.send(d);};\
})();</script>";
```
b) `WEB_ROOT_PAGE_CONTENT`: nach der `/status`-Zeile eine neue Zeile `<a class='b' href='/firmware'>{fw}</a><br/>\`.
c) `.ino` `webserver_root`: nach `page_content.replace(F("{s}"), FPSTR(INTL_DEVICE_STATUS));` → `page_content.replace(F("{fw}"), F(INTL_FIRMWARE_UPDATE));`.
d) `.ino` vor der Überschrift `* Webserver setup`:
```cpp
/*****************************************************************
 * Webserver firmware update: upload a firmware image from the browser
 * (modeled after the core's ESP8266HTTPUpdateServer)             *
 *****************************************************************/
static bool fwUpdateAuthenticated = false;
static String fwUpdateError; // empty: the last upload succeeded

static void webserver_firmware()
{
	if (!webserver_request_auth())
	{
		return;
	}

	debug_outln_info(F("ws: firmware page ..."));
	RESERVE_STRING(page_content, LARGE_STR);
	start_html_page(page_content, F(INTL_FIRMWARE_UPDATE));
	page_content += FPSTR(WEB_FIRMWARE_PAGE_CONTENT);
	end_html_page(page_content);
}

static void webserver_update_upload()
{
	HTTPUpload& upload = server.upload();

	if (upload.status == UPLOAD_FILE_START)
	{
		fwUpdateError = emptyString;
		fwUpdateAuthenticated = !cfg::www_basicauth_enabled || wificonfig_loop || server.authenticate(cfg::www_username, cfg::www_password);
		if (!fwUpdateAuthenticated)
		{
			debug_outln_error(F("Update: authentication failed"));
			return;
		}
		if (upload.name != "firmware")
		{
			fwUpdateError = F("unexpected form field");
			return;
		}
		debug_outln_info(F("Firmware update: "), upload.filename);
		// a running sensor may crash when the NodeMCU reboots, so stop it first
		stopParticleSensors();
		// the new image is stored next to the running sketch and copied over it while rebooting
		const uint32_t maxSketchSpace = (ESP.getFreeSketchSpace() - 0x1000) & 0xFFFFF000;
		if (!Update.begin(maxSketchSpace, U_FLASH))
		{
			StreamString error;
			Update.printError(error);
			fwUpdateError = error;
		}
	}
	else if (fwUpdateAuthenticated && upload.status == UPLOAD_FILE_WRITE && !fwUpdateError.length())
	{
		if (Update.write(upload.buf, upload.currentSize) != upload.currentSize)
		{
			StreamString error;
			Update.printError(error);
			fwUpdateError = error;
		}
	}
	else if (fwUpdateAuthenticated && upload.status == UPLOAD_FILE_END && !fwUpdateError.length())
	{
		if (Update.end(true)) // true: use the size written so far
		{
			debug_outln_info(F("Firmware update received: "), String(upload.totalSize));
		}
		else
		{
			StreamString error;
			Update.printError(error);
			fwUpdateError = error;
		}
	}
	else if (fwUpdateAuthenticated && upload.status == UPLOAD_FILE_ABORTED)
	{
		Update.end();
		fwUpdateError = F("upload aborted");
	}
	yield();
}

static void webserver_update()
{
	if (!fwUpdateAuthenticated)
	{
		server.requestAuthentication(BASIC_AUTH, "Sensor Login", F("Authentication failed"));
		return;
	}
	server.sendHeader(F("Connection"), F("close"));
	if (fwUpdateError.length())
	{
		debug_outln_error(F("Firmware update failed: "));
		debug_outln_info(fwUpdateError);
		String response = F("ERROR: ");
		response += fwUpdateError;
		server.send(200, FPSTR(TXT_CONTENT_TYPE_TEXT_PLAIN), response);
		return;
	}
	server.client().setNoDelay(true);
	server.send(200, FPSTR(TXT_CONTENT_TYPE_TEXT_PLAIN), F("OK"));
	debug_outln_info(F("Firmware update successful, restarting"));
	delay(500); // give the response time to reach the browser before WiFi is switched off
	sensor_restart();
}
```
e) `setup_webserver()` nach `server.on(F("/status"), webserver_status);`:
```cpp
	server.on(F("/firmware"), webserver_firmware);
	server.on(F("/update"), HTTP_POST, webserver_update, webserver_update_upload);
```

- [x] **Step 4: Bauen und Commit**

Build → `[SUCCESS]`. Flash sollte gegenüber dem vorigen Commit deutlich kleiner sein (Community-Update entfällt).
```bash
git add -A airrohr-firmware && git commit -m "feat: firmware update by browser upload (/firmware, /update), remove the sensor.community updater"
```

---

### Task 14: WebUI – modern hell mit automatischem Dunkelmodus (§11, U1–U5)

**Files:**
- Modify: `airrohr-firmware/html-content.h`, `airrohr-firmware/airrohr-firmware.ino` (`webserver_root`, `webserver_config_send_body_get`)
- Create (außerhalb): `scratch-plan/render_webui.py`, Screenshots in `scratch-plan/webui/`

- [x] **Step 1: U1 – Stylesheet (`html-content.h`)**

`WEB_PAGE_STATIC_CSS` komplett ersetzen:
```cpp
const char WEB_PAGE_STATIC_CSS[] PROGMEM = "\
:root{--bg:#f1f5f9;--surface:#fff;--text:#0f172a;--muted:#64748b;--border:#e2e8f0;--accent:#2563eb;--accent-2:#1d4ed8;--accent-soft:#eff6ff;--danger:#dc2626;--danger-2:#b91c1c;--ok:#15803d;--head-a:#2563eb;--head-b:#1e40af;--shadow:0 1px 3px rgba(15,23,42,.08),0 4px 12px rgba(15,23,42,.06)}\
@media (prefers-color-scheme: dark){:root{--bg:#0b1220;--surface:#151e31;--text:#e2e8f0;--muted:#94a3b8;--border:#273449;--accent:#60a5fa;--accent-2:#93c5fd;--accent-soft:#1e293b;--danger:#f87171;--danger-2:#fca5a5;--ok:#4ade80;--head-a:#1e3a8a;--head-b:#172554;--shadow:none}}\
*{box-sizing:border-box}\
body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;margin:0;background:var(--bg);color:var(--text);line-height:1.45}\
.content{margin:0 auto;padding:16px;max-width:860px}\
h3,h4{margin:0 0 .6em}\
h4{color:var(--muted);font-weight:600}\
a{color:var(--accent)}\
.canvas{display:flex;align-items:center;gap:16px;min-height:118px;margin-bottom:20px;padding:0 16px;background:linear-gradient(135deg,var(--head-a),var(--head-b));color:#fff}\
.logo{display:inline-block;flex:0 0 auto}\
.canvas-text h3{margin:0;font-size:1.25rem}\
.canvas-text small{font-weight:600;opacity:.9}\
table{border-collapse:collapse;width:100%;margin:0 0 12px}\
td,th{padding:6px 8px;vertical-align:top;border-bottom:1px solid var(--border);text-align:left}\
th{color:var(--muted);font-weight:600}\
.r{text-align:right}\
input[type=text],input[type=password],input[type=number],select{width:100%;padding:8px 10px;border:1px solid var(--border);border-radius:8px;background:var(--surface);color:var(--text);font:inherit}\
input[type=text]:focus,input[type=password]:focus,input[type=number]:focus,select:focus{outline:2px solid var(--accent);outline-offset:1px;border-color:var(--accent)}\
input[type=checkbox]{margin:0 6px 0 0;vertical-align:middle}\
.b{display:inline-block;padding:10px 16px;border-radius:10px;background:var(--accent-soft);color:var(--accent);text-decoration:none;font-weight:600}\
.btn,.s_green,input[type=submit]{display:inline-block;width:auto;padding:12px 16px;border:0;border-radius:10px;background:var(--accent);color:#fff;font:inherit;font-weight:600;cursor:pointer;text-align:center}\
.btn:hover,.s_green:hover,input[type=submit]:hover{background:var(--accent-2)}\
.btn[disabled]{opacity:.5;cursor:not-allowed}\
.s_red{background:var(--danger)!important}\
.s_red:hover{background:var(--danger-2)!important}\
.tabs{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}\
.tab{padding:8px 16px;display:inline-block;border-radius:999px;border:1px solid var(--border);background:var(--surface);color:var(--muted);cursor:pointer}\
.panels{min-height:200px;overflow:hidden;padding:16px;border:1px solid var(--border);border-radius:14px;background:var(--surface);box-shadow:var(--shadow);margin-bottom:1em}\
.radio{display:none}.panel{display:none}\
#r4:checked~.panels>#panel4,#r1:checked~.panels>#panel1,#r3:checked~.panels>#panel3,#r2:checked~.panels>#panel2{display:block}\
#r4:checked~.tabs>#tab4,#r1:checked~.tabs>#tab1,#r3:checked~.tabs>#tab3,#r2:checked~.tabs>#tab2{background:var(--accent);border-color:var(--accent);color:#fff}\
.wifi{display:inline;padding:5px;border:0;background:none;color:var(--accent);text-decoration:underline;font:inherit}\
.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;margin-bottom:16px}\
.tile{background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:12px 14px;box-shadow:var(--shadow)}\
.tile-label{display:block;color:var(--muted);font-size:.85rem}\
.tile-value{display:block;font-size:1.6rem;font-weight:700}\
.tile-value small{font-size:.85rem;font-weight:500;color:var(--muted);margin-left:4px}\
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px}\
.card{display:block;padding:14px 16px;background:var(--surface);border:1px solid var(--border);border-radius:14px;box-shadow:var(--shadow);color:var(--text);text-decoration:none;font-weight:600}\
.card:hover{border-color:var(--accent);color:var(--accent)}\
.card.danger{color:var(--danger)}\
.card.fw{max-width:520px}\
.note{color:var(--muted);font-size:.9rem;margin:0 0 12px}\
.kv{display:grid;grid-template-columns:auto 1fr;gap:4px 16px;margin:0 0 12px}\
.kv span{color:var(--muted)}\
.fw-label{display:block;font-weight:600;margin:8px 0}\
.fw-actions{margin:12px 0}\
.progress{height:10px;margin:8px 0;border-radius:999px;background:var(--border);overflow:hidden}\
.progress>div{height:100%;width:0;background:var(--accent);transition:width .3s}\
.result{padding:10px 12px;border-radius:10px;margin-top:8px}\
.result.ok{background:rgba(21,128,61,.12);color:var(--ok)}\
.result.err{background:rgba(220,38,38,.12);color:var(--danger)}\
.footer{padding:24px 16px;color:var(--muted);font-size:.9rem;text-align:center}\
.footer a{color:var(--accent)}";
```

- [x] **Step 2: U2 – Kopfzeile**

`WEB_PAGE_HEADER_HEAD` komplett:
```cpp
const char WEB_PAGE_HEADER_HEAD[] PROGMEM = "<meta name='viewport' content='width=device-width, initial-scale=1'/>\
<meta name='color-scheme' content='light dark'>\
<meta name='theme-color' content='#2563eb' media='(prefers-color-scheme: light)'>\
<meta name='theme-color' content='#0b1220' media='(prefers-color-scheme: dark)'>\
<link rel='stylesheet' href='" STATIC_PREFIX "?r=css&amp;v=" SOFTWARE_VERSION_STR "'>\
</head><body>\
<div class='canvas'>\
<a class='logo' href='/' aria-label='" INTL_BACK_TO_HOME "'>\
<img src='" STATIC_PREFIX "?r=logo' alt='" INTL_BACK_TO_HOME "' width='100' height='89'/></a>";
```
`WEB_PAGE_HEADER_BODY` komplett:
```cpp
const char WEB_PAGE_HEADER_BODY[] PROGMEM = "<div class='canvas-text'><h3>" INTL_PM_SENSOR "</h3>\
<small>ID: {id} ({macid})<br/>" INTL_FIRMWARE ": " SOFTWARE_VERSION_STR "/" INTL_LANG "&nbsp;(" __DATE__ ")</small>\
</div></div><div class='content'><h4>" INTL_HOME " {n} {t}</h4>";
```
`WEB_PAGE_FOOTER` komplett (Credit bleibt, Fehlermeldungen gehen an den Fork):
```cpp
const char WEB_PAGE_FOOTER[] PROGMEM = "<br/><br/>"
                "<a class='b' href='/'>" INTL_BACK_TO_HOME "</a><br/><br/><br/>"
		"</div><footer class='footer'><div>"
		"<a href='https://codefor.de/stuttgart/' target='_blank' rel='noreferrer'>"
		"&copy; Open Knowledge Lab Stuttgart a.o. (Code for Germany)</a>&nbsp;&nbsp;("
                "<a href='https://github.com/Xerolux/sensors-software/issues' target='_blank' rel='noreferrer'>" INTL_REPORT_ISSUE "</a>"
		")</div></footer></body></html>\r\n";
```
`WEB_RESET_CONTENT`: `action'/reset'` → `action='/reset'`.
Neue Konstanten am Dateiende:
```cpp
const char WEB_UNIT_UGM3[] PROGMEM = "µg/m³";
const char WEB_UNIT_C[] PROGMEM = "°C";
const char WEB_UNIT_HPA[] PROGMEM = "hPa";
const char WEB_UNIT_PPM[] PROGMEM = "ppm";
const char WEB_UNIT_PERCENT[] PROGMEM = "%";
```
In `WEB_FIRMWARE_PAGE_CONTENT` das gesamte `<style>…</style>`-Element (vom Anfang bis einschließlich `.result.err{…}\` und `</style>\`) löschen und im ersten `div` die Klasse ergänzen: `<div class='card'>` → `<div class='card fw'>`.

- [x] **Step 3: U3 – Startseite mit Kacheln**

`WEB_ROOT_PAGE_CONTENT` komplett:
```cpp
const char WEB_ROOT_PAGE_CONTENT[] PROGMEM = "<div class='cards'>\
<a class='card' href='/values'>{t}</a>\
<a class='card' href='/status'>{s}</a>\
<a class='card' href='/firmware'>{fw}</a>\
<a class='card' href='https://maps.sensor.community/' target='_blank' rel='noreferrer'>" INTL_ACTIVE_SENSORS_MAP "</a>\
<a class='card' href='/config'>{conf}</a>\
<a class='card danger' href='/removeConfig'>" INTL_CONFIGURATION_DELETE "</a>\
<a class='card danger' href='/reset'>{restart}</a>\
<a class='card' href='/debug'>{debug}</a>\
</div>";
```
`webserver_root()` komplett:
```cpp
static void webserver_root()
{
	if (WiFi.status() != WL_CONNECTED)
	{
		sendHttpRedirect();
	}
	else
	{
		if (!webserver_request_auth())
		{
			return;
		}

		RESERVE_STRING(page_content, XLARGE_STR);
		start_html_page(page_content, emptyString);
		debug_outln_info(F("ws: root ..."));

		// tiles with the current values: only sensors that are on and delivered a valid value
		auto add_tile = [&page_content](const __FlashStringHelper* label, const float value, const float undef, const __FlashStringHelper* unit) {
			if (value == undef || isnan(value))
			{
				return;
			}
			RESERVE_STRING(tile, MED_STR);
			tile = F("<div class='tile'><span class='tile-label'>{l}</span><span class='tile-value'>{v}<small>{u}</small></span></div>");
			tile.replace(F("{l}"), label);
			tile.replace(F("{v}"), String(value, 1));
			tile.replace(F("{u}"), unit);
			page_content += tile;
		};

		page_content += F("<div class='tiles'>");
		if (count_sends)
		{
			float pm25 = -1.0;
			float pm10 = -1.0;
			const __FlashStringHelper* pm_unit = FPSTR(WEB_UNIT_UGM3);
			if (cfg::ppd_read)
			{
				pm10 = last_value_PPD_P1;
				pm25 = last_value_PPD_P2;
				pm_unit = FPSTR(INTL_PARTICLES_PER_LITER);
			}
			if (cfg::pms_read)
			{
				pm10 = last_value_PMS_P1;
				pm25 = last_value_PMS_P2;
			}
			if (cfg::hpm_read)
			{
				pm10 = last_value_HPM_P1;
				pm25 = last_value_HPM_P2;
			}
			if (cfg::npm_read)
			{
				pm10 = last_value_NPM_P1;
				pm25 = last_value_NPM_P2;
			}
			if (cfg::ips_read)
			{
				pm10 = last_value_IPS_P1;
				pm25 = last_value_IPS_P2;
			}
			if (cfg::sps30_read)
			{
				pm10 = last_value_SPS30_P1;
				pm25 = last_value_SPS30_P2;
			}
			if (cfg::sds_read)
			{
				pm10 = last_value_SDS_P1;
				pm25 = last_value_SDS_P2;
			}
			add_tile(FPSTR(WEB_PM25), pm25, -1.0, pm_unit);
			add_tile(FPSTR(WEB_PM10), pm10, -1.0, pm_unit);

			// temperature, humidity and pressure: the first active sensor that provides them
			float t = -128.0;
			float h = -1.0;
			float p = -1.0;
			if (cfg::dht_read)
			{
				t = last_value_DHT_T;
				h = last_value_DHT_H;
			}
			if (cfg::ds18b20_read)
			{
				t = last_value_DS18B20_T;
			}
			if (cfg::htu21d_read)
			{
				t = last_value_HTU21D_T;
				h = last_value_HTU21D_H;
			}
			if (cfg::sht3x_read)
			{
				t = last_value_SHT3X_T;
				h = last_value_SHT3X_H;
			}
			if (cfg::bmp_read)
			{
				t = last_value_BMP_T;
				p = last_value_BMP_P;
			}
			if (cfg::bmx280_read)
			{
				t = last_value_BMX280_T;
				p = last_value_BMX280_P;
				h = last_value_BME280_H;
			}
			if (cfg::scd30_read)
			{
				t = last_value_SCD30_T;
				h = last_value_SCD30_H;
				add_tile(FPSTR(INTL_CO2_PPM), last_value_SCD30_CO2, 0.0, FPSTR(WEB_UNIT_PPM));
			}
			add_tile(FPSTR(INTL_TEMPERATURE), t, -128.0, FPSTR(WEB_UNIT_C));
			add_tile(FPSTR(INTL_TEMPERATURE), t, -128.0, FPSTR(WEB_UNIT_C));
			add_tile(FPSTR(INTL_HUMIDITY), h, -1.0, FPSTR(WEB_UNIT_PERCENT));
			add_tile(FPSTR(INTL_PRESSURE), p, -1.0, FPSTR(WEB_UNIT_HPA));
		}
		page_content += F("</div>");

		page_content += FPSTR(WEB_ROOT_PAGE_CONTENT);
		page_content.replace(F("{t}"), FPSTR(INTL_CURRENT_DATA));
		page_content.replace(F("{s}"), FPSTR(INTL_DEVICE_STATUS));
		page_content.replace(F("{fw}"), F(INTL_FIRMWARE_UPDATE));
		page_content.replace(F("{conf}"), FPSTR(INTL_CONFIGURATION));
		page_content.replace(F("{restart}"), FPSTR(INTL_RESTART_SENSOR));
		page_content.replace(F("{debug}"), FPSTR(INTL_DEBUG_LEVEL));
		end_html_page(page_content);
	}
}
```
(`start_html_page` ersetzt in der Kopfzeile `{t}`, `{n}`, `{id}`, `{macid}`, `{mac}` bereits; die Kacheln enthalten keine `{…}`-Platzhalter mehr, wenn die Ersetzungen von `WEB_ROOT_PAGE_CONTENT` laufen.)

- [x] **Step 4: MQTT-Block in den Tab „APIs" verschieben**

In `webserver_config_send_body_get`: die Zeile `page_content += F("</div></div>");` unmittelbar vor `page_content += F("<div class='c'><b>MQTT / Home Assistant</b></div><div class='l'>");` löschen und die Zeile `page_content += F("</div></div>");` unmittelbar nach `add_form_input(page_content, Config_topic_mqtt, F("MQTT Topic"), LEN_TOPIC_MQTT - 1);` + `page_content += FPSTR(TABLE_TAG_CLOSE_BR);` ersetzen durch `page_content += F("</div></div></div>");`.

- [x] **Step 5: Seiten rendern und ansehen**

`scratch-plan/render_webui.py`:
```python
"""Renders the WebUI pages as static HTML for a visual check (outside the repo).
usage: render_webui.py <airrohr-firmware directory> <output directory>"""
import pathlib, re, sys

firmware_dir, out_dir = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
src = (firmware_dir / "html-content.h").read_text(encoding="utf-8")
intl = (firmware_dir / "intl_de.h").read_text(encoding="utf-8")
logo = (firmware_dir / "airrohr-logo-common.h").read_text(encoding="utf-8")
out_dir.mkdir(parents=True, exist_ok=True)

macros = {m.group(1): m.group(2) for m in re.finditer(r'^#define (INTL_\w+) "(.*)"\s*$', intl, re.M)}
macros.update({"SOFTWARE_VERSION_STR": "NRZ-2026-136-B2", "__DATE__": "Dec 18 2026", "STATIC_PREFIX": "/DE_s1"})

def unescape(text):
    """C string escapes (\xNN, \n, \t, \\, \") to real characters, bytes as UTF-8."""
    table = {"n": "\n", "r": "\r", "t": "\t"}
    def repl(m):
        e = m.group(1)
        return table.get(e[1:], chr(int(e[2:], 16)) if e[1] == "x" else e[1])
    return re.sub(r'\\(x[0-9a-fA-F]{2}|[nrt\\"])', repl, text).encode("latin-1").decode("utf-8")

def flash_text(name):
    """Content of `const char <name>[] PROGMEM = "..." "..."` with all macros resolved."""
    body = re.search(name + r"\[\] PROGMEM = (.*?);\n", src, re.S).group(1)
    for key, value in sorted(macros.items(), key=lambda kv: -len(kv[0])):
        body = re.sub(r"\b" + re.escape(key) + r"\b", lambda m, v=value: '"' + v.replace('"', '\\"') + '"', body)
    body = body.replace("\\\n", "")  # line continuations
    return unescape("".join(re.findall(r'"((?:[^"\\]|\\.)*)"', body)))

css = flash_text("WEB_PAGE_STATIC_CSS")
(out_dir / "DE_s1.css").write_text(css, encoding="utf-8")
(out_dir / "logo.png").write_bytes(bytes(int(h, 16) for h in re.findall(r"0x([0-9a-fA-F]{2})", logo)))

def page(file_name, title, body):
    head = flash_text("WEB_PAGE_HEADER").replace("{t}", title.strip())
    header = flash_text("WEB_PAGE_HEADER_HEAD") + flash_text("WEB_PAGE_HEADER_BODY")
    header = header.replace("{n}", "&raquo;" if title.strip() else "").replace("{t}", title.strip())
    header = header.replace("{id}", "12345678").replace("{macid}", "aabbccddeeff").replace("{mac}", "AA:BB:CC:DD:EE:FF")
    html = head + header + body + flash_text("WEB_PAGE_FOOTER")
    html = html.replace("/DE_s1?r=css&amp;v=NRZ-2026-136-B2", "DE_s1.css").replace("/DE_s1?r=logo", "logo.png")
    (out_dir / file_name).write_text(html, encoding="utf-8")

def tile(label, value, unit):
    return (f"<div class='tile'><span class='tile-label'>{label}</span>"
            f"<span class='tile-value'>{value}<small>{unit}</small></span></div>")

def row(sensor, param, value, unit):
    return f"<tr><td>{sensor}</td><td>{param}</td><td class='r'>{value}&nbsp;{unit}</td></tr>"

def input_row(label, name, kind, length, value=""):
    return (f"<tr><td title='[&lt;= {length}]'>{label}:&nbsp;</td><td style='width:{length}em'>"
            f"<input type='{kind}' name='{name}' id='{name}' placeholder='{label}' value='{value}' maxlength='{length}'/></td></tr>")

def checkbox(name, label):
    return (f"<label for='{name}'><input type='checkbox' name='{name}' value='1' id='{name}'/>"
            f"<input type='hidden' name='{name}' value='0'/>{label}</label>")

root = flash_text("WEB_ROOT_PAGE_CONTENT")
for key, value in {"{t}": "Aktuelle Werte", "{s}": "Gerätestatus", "{fw}": "Firmware Update", "{conf}": "Konfiguration",
                   "{restart}": "Sensor neu starten", "{debug}": "Debug&nbsp;Level"}.items():
    root = root.replace(key, value)
tiles = "".join([tile("PM2.5", "5.2", "µg/m³"), tile("PM10", "8.7", "µg/m³"), tile("Temperatur", "21.3", "°C"),
                 tile("rel. Luftfeuchte", "48.2", "%"), tile("Luftdruck", "1013.2", "hPa")])
page("index.html", " ", "<div class='tiles'>" + tiles + "</div>" + root)

values = ("<b>12 Sekunden seit der letzten Messung.</b><br/><br/>"
          "<table cellspacing='0' cellpadding='5' class='v'><thead><tr><th>Sensor</th><th> Parameter</th><th>Wert</th></tr></thead>"
          + row("SDS011", "PM2.5", "5.2", "µg/m³") + row("SDS011", "PM10", "8.7", "µg/m³")
          + "<tr><td colspan='3'>&nbsp;</td></tr>"
          + row("BME280", "Temperatur", "21.3", "°C") + row("BME280", "rel. Luftfeuchte", "48.2", "%") + row("BME280", "Luftdruck", "1013.25", "hPa")
          + row("WiFi", "Signal", "-60", "dBm") + row("WiFi", "Qualität", "80", "%") + "</table><br/>")
page("values.html", "Aktuelle Werte", values)

status = ("<table cellspacing='0' cellpadding='5' class='v'><thead><tr><th> Parameter</th><th>Wert</th></tr></thead>"
          + row("Firmware", "NRZ-2026-136-B2/ST:1/3.1.2<br/>Dec 18 2026", "", "")
          + row("Free Memory", "23456", "", "") + row("Uptime", "2 hours, 5 min, 12s", "", "")
          + "<tr><td colspan='2'>&nbsp;</td></tr><tr><td colspan='2'><b>Fehler</b></td></tr>"
          + row("WiFi", "0/-60/200", "", "") + row("SDS011", "0", "", "") + row("SDS011", "OK", "", "")
          + row("SDS011 recoveries", "0", "", "") + "</table>")
page("status.html", "Gerätestatus", status)

config = ("<form method='POST' action='/config' style='width:100%;'>\n"
          "<input class='radio' id='r1' name='group' type='radio' checked>"
          "<input class='radio' id='r2' name='group' type='radio'>"
          "<input class='radio' id='r3' name='group' type='radio'>"
          "<input class='radio' id='r4' name='group' type='radio'>"
          "<div class='tabs'><label class='tab' id='tab1' for='r1'>WLAN Daten</label>"
          "<label class='tab' id='tab2' for='r2'>Weitere Einstellungen</label>"
          "<label class='tab' id='tab3' for='r3'>Sensoren</label>"
          "<label class='tab' id='tab4' for='r4'>APIs</label></div><div class='panels'>"
          "<div class='panel' id='panel1'><table>" + input_row("Name", "wlanssid", "text", 34, "Mein WLAN")
          + input_row("Passwort", "wlanpwd", "password", 64) + "</table><hr/><br/><b>Ab hier nur ändern</b><br/><br/>"
          + checkbox("www_basicauth_enabled", "BasicAuth aktivieren") + "<br/>"
          + "</div><div class='panel' id='panel2'><b>Weitere Einstellungen</b><br/>" + checkbox("powersave", "Energiesparen")
          + "<br/><table>" + input_row("Debug&nbsp;Level", "debug", "number", 1, "3") + "</table>"
          + "</div><div class='panel' id='panel3'><b>Sensoren</b><br/>" + checkbox("sds_read", "SDS011 (Feinstaub)")
          + "<br/>" + checkbox("bmx280_read", "BME280 (Temperatur, rel. Luftfeuchte, Luftdruck)") + "<br/>"
          + "</div><div class='panel' id='panel4'><b>Senden an APIs</b><br/>"
          + checkbox("send2dusti", "Sensor.Community") + "&nbsp;&nbsp;(" + checkbox("ssl_dusti", "HTTPS") + ")<br/>"
          + "<div class='c'><b>MQTT / Home Assistant</b></div><div class='l'>"
          + checkbox("send2mqtt", "Senden an MQTT") + "&nbsp;&nbsp;(" + checkbox("homeassistant_discovery", "Home Assistant Discovery") + ")<br/>"
          + "<table>" + input_row("Server", "host_mqtt", "text", 99, "192.168.1.10") + "</table></div></div></div>"
          + "<tr><td>&nbsp;</td><td><input type='submit' name='submit' value='Speichern und neu starten' /></td></tr><br/></form>")
page("config.html", "Konfiguration", config)

page("firmware.html", "Firmware Update", flash_text("WEB_FIRMWARE_PAGE_CONTENT"))

remove = ("<h3>Konfiguration wirklich löschen?</h3><table><tr><td><form method='POST' action='/removeConfig'>"
          "<input type='submit' class='s_red' name='submit' value='Löschen'/></form></td>"
          "<td><a class='b' href='/'>Abbrechen</a></td></tr></table>")
page("remove.html", "Konfiguration löschen", remove)
print("rendered to", out_dir)
```
Run (in `…\f92739c327f0`): `python -I scratch-plan/render_webui.py sensors-software/airrohr-firmware scratch-plan/webui`
Expected: `rendered to scratch-plan\webui`, Dateien `index.html`, `values.html`, `status.html`, `config.html`, `firmware.html`, `remove.html`, `DE_s1.css`, `logo.png`; `grep -c "{t}\|{n}\|INTL_\|SOFTWARE_VERSION_STR" scratch-plan/webui/*.html` → überall `0`.

Sichtprüfung mit dem Browser (chrome-devtools): `index.html`, `config.html` (Tab „APIs" anklicken), `values.html`, `firmware.html` je bei 1100×800 und 390×844 (`resize_page`), im hellen und im dunklen Modus (`emulate` mit `colorScheme: dark`), jeweils `take_screenshot`. Erwartet: Kacheln im Grid, Karten mit Schatten, Tab-Pillen, Tabelle mit Linien, im Dunkelmodus dunkle Flächen ohne unlesbaren Text. Auffälligkeiten in `WEB_PAGE_STATIC_CSS` korrigieren, neu bauen, neu rendern.

- [x] **Step 6: Bauen und Commit**

Build → `[SUCCESS]`. RAM notieren.
```bash
git add -A airrohr-firmware && git commit -m "feat: modern light web UI with automatic dark mode, value tiles, firmware page styling"
```

---

### Task 15: Schnellere CI-Builds (O2)

**Files:**
- Modify: `.github/workflows/airohr-firmware.yml`

- [x] **Step 1: Umgebungsauswahl**

Nach dem Schritt „Install dependencies" einfügen und den Build-Schritt anpassen:
```yaml
      - name: Determine build environments
        id: envs
        # all languages for master and beta branches, the default environments for pull requests and feature branches
        run: |
          if [[ "${{ github.event_name }}" == "push" && ( "${{ github.ref_name }}" == "master" || "${{ github.ref_name }}" == beta* ) ]]; then
            echo "args=" >> "$GITHUB_OUTPUT"
          else
            echo "args=-e nodemcuv2 -e nodemcuv2_en" >> "$GITHUB_OUTPUT"
          fi
      - name: Run airrohr-firmware builds
        run: |
          cd airrohr-firmware && pwd && ls -l && platformio run ${{ steps.envs.outputs.args }} && ls -l builds/
```

- [x] **Step 2: Commit**

```bash
git add .github && git commit -m "ci: build the default environments only for pull requests and feature branches"
```

---

### Task 16: Version und Versionsliste

**Files:**
- Modify: `airrohr-firmware/airrohr-firmware.ino` (Zeile 61), `airrohr-firmware/Versions.md`

- [x] **Step 1: Version**

`#define SOFTWARE_VERSION_STR "NRZ-2026-136-B1"` → `#define SOFTWARE_VERSION_STR "NRZ-2026-136-B2"`

- [x] **Step 2: `Versions.md` – neuer Eintrag am Dateianfang**

```markdown
NRZ-2026-136-B2 (Xerolux fork)
* Firmware update from the browser (/firmware) instead of the sensor.community auto update.
  Requires flashing once via USB (new flash layout 4M flash / 1M file system) and entering the configuration again.
* SDS011 watchdog: detection of missing values, repeated start, soft recovery of the serial port,
  status on /status and via MQTT (sds_ok)
* BME280: disturbed I2C transfers no longer produce bogus values, re-initialisation after repeated errors
* MQTT / Home Assistant discovery works (streamed discovery messages, corrected keys, PPD42NS entities,
  SDS011 error binary sensor); reconnect at most every 30 seconds
* Web UI: modern light design with automatic dark mode, value tiles on the start page
* Configurable NTP server, CORS on /data.json and /metrics, /values reloads automatically
* openSenseMap API key (upstream PR #1076), WiFi status in the log (upstream PR #1042)
* Fixes: config passwords up to 90 characters, static IP without DNS, escaped SSIDs, serial log only with login,
  temperature correction for HTU21D/BMP180/SHT3x, two decimal digits for the correction, display screen list,
  DS18B20, SPS30 and NPM timeouts, translations
* Libraries pinned, GitHub Actions updated, Arduino Core 3.1.2 / platform 4.2.1
* Details: docs/superpowers/specs/2026-12-18-fork-refresh-design.md

```

- [x] **Step 3: Bauen und Commit**

Build → `[SUCCESS]`; `grep -m1 NRZ builds/latest_de.bin.md5` nicht nötig; `strings .pio/build/nodemcuv2/firmware.bin | grep -m1 NRZ-2026-136-B2`.
```bash
git add -A airrohr-firmware && git commit -m "release: NRZ-2026-136-B2"
```

---

### Task 17: Abschlussprüfung (§14)

- [x] **Step 1: Alle Envs**

Run (in `airrohr-firmware`): `/c/Users/basti/bin/pio run 2>&1 | tee ../../scratch-plan/build_all.log | grep -cE '^\[SUCCESS\]'` → `30`; `grep -cE '\[FAILED\]|error:' ../../scratch-plan/build_all.log` → `0`; `ls builds/*.bin | wc -l` → `30`.

- [x] **Step 2: Loader**

Run (in `airrohr-update-loader`): `/c/Users/basti/bin/pio run 2>&1 | tail -2` → `[SUCCESS]`.

- [x] **Step 3: Warnungen mit `-Wall -Wextra`**

Run (in `…\f92739c327f0`):
```bash
rm -rf scratch-plan/warncheck && mkdir -p scratch-plan/warncheck && git -C sensors-software archive HEAD airrohr-firmware | tar -x -C scratch-plan/warncheck
sed -i 's/^  -O3$/  -O3 -Wall -Wextra/' scratch-plan/warncheck/airrohr-firmware/platformio.ini
cd scratch-plan/warncheck/airrohr-firmware && /c/Users/basti/bin/pio run -e nodemcuv2 2>&1 | tee ../../../scratch-plan/warn.log | grep -E 'warning:' | grep -v '/.pio/' | sort | uniq -c
```
Expected: keine Warnung aus `airrohr-firmware.ino`, `utils.cpp`, `bmx280_i2c.cpp`, `oledfont.h`, `DHT.h`, `sps30_i2c.cpp`, `dnms_i2c.cpp`, `ca-root.h`. Ausnahme, akzeptiert und im Bericht genannt: `unused function 'NPM_version_date'`/`'IPS_version_date'` (Upstream-Funktionen, bisher nur vom Community-Update aufgerufen).

- [x] **Step 4: Kennzahlen**

Aus dem Build `nodemcuv2`: `RAM: … (used N bytes from 81920 bytes)`, `Flash: … (used N bytes from 1044464 bytes)`. Erwartet: RAM < 37.000 B; Flash 751.603 B + 20–40 KB.

- [x] **Step 5: Host-Logiktests**

Run: `g++ -std=c++11 -Wall -Wextra -I sensors-software/airrohr-firmware scratch-plan/test_logic.cpp -o scratch-plan/test_logic.exe && scratch-plan/test_logic.exe` → `19 checks, 0 failures`.

- [x] **Step 6: Repo-Zustand**

Run: `git status --short` → leer; `git log --oneline e6fbf92..HEAD | wc -l`; `git diff --stat upstream/master HEAD -- airrohr-firmware | tail -1`.

---
## Selbstprüfung des Plans (Abdeckung der Spezifikation)

| Spezifikation | Task |
|---|---|
| §4 Abhängigkeiten, Build, Loader, Doku | Task 3 |
| §4 CI | Task 4, Task 15 (O2) |
| §4 Upstream-PR #1076 | Task 5 |
| §5 C1–C8 | Task 11 (nach Task 12) |
| §6 Firmware-Update | Task 13 |
| §7 E1–E5 | Task 12 |
| §8 BME280 | Task 10 |
| §9 G1–G15 | Task 8 (G1, G3, G4, G7, G8, G9, G12, G14, G15), Task 9 (G2, G5, G6, G10, G11, G13) |
| §10 Merge-Hygiene und Optimierungen | Task 1, Task 2 |
| §11 U1–U5 | Task 13 (U4 Funktion, U5 Texte), Task 14 (U1–U4 Gestaltung) |
| §12 O1–O5 | Task 6 (O1), Task 7 (O3–O5), Task 15 (O2) |
| §13 Nicht im Umfang | nichts geplant (kein MOSFET, kein URL-Download, PRs #1074, #1032, #1039, #1038, #992, #847, #845 unberührt) |
| §14 Verifikation | jeder Task (Build), Task 1 (md5), Task 11/12 (Host-Tests), Task 14 (Screenshots), Task 17 (Gesamt) |
| §15 Lieferung | Task 16 (Version), Reihenfolge der Commits 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 11, 13, 14, 15, 16 |

Ausführung: inline in dieser Sitzung (superpowers:executing-plans).
