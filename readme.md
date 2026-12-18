firmware master branch: [![Build Status](https://github.com/opendata-stuttgart/sensors-software/actions/workflows/airohr-firmware.yml/badge.svg?branch=master)](https://github.com/opendata-stuttgart/sensors-software/actions/workflows/airohr-firmware.yml?query=branch%3Amaster)  
firmware beta branch: [![Build Status](https://github.com/opendata-stuttgart/sensors-software/actions/workflows/airohr-firmware.yml/badge.svg?branch=beta)](https://github.com/opendata-stuttgart/sensors-software/actions/workflows/airohr-firmware.yml?query=branch%3Abeta)

# Software for Sensor.Community / Luftdaten.Info Sensor

## airrohr-firmware

The maintained main firmware for the Sensor.Community / Luftdaten.Info Sensor. 

### Xerolux fork

This fork is based on the upstream firmware with these changes (details in `airrohr-firmware/Versions.md`):

* Firmware update from the browser (`/firmware`) instead of the automatic sensor.community update.
  The update needs the flash layout 4 MB flash / 1 MB file system (`eagle.flash.4m1m.ld`), so this fork has to be
  flashed **once over USB**. Its configuration can be shipped with this flash, see below. Later updates are
  uploaded in the browser.
* SDS011 watchdog: missing values are detected, the sensor is started again, the serial port is recovered.
* Working MQTT / Home Assistant discovery, BME280 plausibility check, modern web interface with automatic dark mode.

The `airrohr-update-loader` below belongs to the removed community update and is not used by this fork.

#### Flash over USB with the configuration

The configuration is a file of the firmware's file system, so it can be shipped with the USB flash instead of
being entered again on the configuration page. `tools/make_config.py` writes it from a settings file with one
`key = value` per line (keys as on the configuration page, switches as an/aus or true/false, times in seconds).

```
cd airrohr-firmware
python tools/make_config.py C:/sensor/settings.txt
pio run -e nodemcuv2 -t upload
pio run -e nodemcuv2 -t uploadfs
```

`upload` writes the loader and the firmware to 0x0, `uploadfs` the file system with `data/config.json` to 0x300000.
Flash the firmware first, so the previous firmware does not run with a half overwritten file system in between.
Both directories contain passwords and do not belong into the repository, `data/` is ignored by git.
Flash tools which take a single file and an offset of 0x0 (e.g. NodeMCU PyFlasher) need both in one image: build the
file system image with `pio run -e nodemcuv2 -t buildfs` and join it with
`python tools/merge_flash_image.py .pio/build/nodemcuv2/firmware.bin .pio/build/nodemcuv2/spiffs.bin full.bin`.
Do not erase the whole flash before, its last 16 KB hold the WiFi calibration data.

## airrohr-update-loader

A transitional firmware which will look for a firmware file
stored on SPIFFS to replace itself with for next reboot
or do an endless loop of panic LED blinking if this fails.

This allows to do an Over-the-air (OTA) procedure on setups
that have a 1M/3M split layout (rather the more modern 2M/2M)
for firmwares larger than 512k (up to ~ 740k).

# Directories 

* BeginnersGuide	Beginners guide to ESP programming with Arduino code
* airrohr-....          currently used versions (2017-05-23+)
* airrohr-update-...	currently used for OTA (2019-08-30+)
* apiclients	clients for the dusti API and other APIs
* arduino	native arduino code
* esp8266-lua	nodemcu firmware code, lua scripts (not maintained after change to arduino)
* esp8266-arduino	programming esp8266 with arduino code/IDE
* r-scripts	sensor data analysis with R
* schematics	frizzing schematics (not updated, 2016-03-01)

# Development

The development is done in the beta branch.
