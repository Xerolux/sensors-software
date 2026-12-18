#!/usr/bin/env python3
"""Writes the sensor configuration (config.json) for the file system of the firmware.

With the configuration in its file system a sensor which is flashed over USB starts with these settings,
e.g. it logs into the WiFi instead of opening its configuration AP.

    python tools/make_config.py settings.txt [directory]

The configuration is written as config.json to the directory, by default to data/ of the firmware. That is
the directory PlatformIO uploads as file system (pio run -e nodemcuv2 -t uploadfs); it is ignored by git.
Keep the settings file outside the repository, it contains passwords like the configuration.

settings.txt holds one `key = value` per line. The keys are those of the configuration page,
see configShape in airrohr-cfg.h. Switches accept an/aus, on/off, true/false, 1/0 and ja/nein,
times are given in seconds like on the page.
"""
import json
import re
import sys
from pathlib import Path

FIRMWARE_DIR = Path(__file__).resolve().parent.parent
ON = {"an", "ein", "on", "true", "1", "ja"}
OFF = {"aus", "off", "false", "0", "nein", ""}


def read_shape():
    """(key, type, maximum length or None) per entry of the firmware's configuration table."""
    header = (FIRMWARE_DIR / "airrohr-cfg.h").read_text(encoding="utf-8")
    sketch = next(FIRMWARE_DIR.glob("*.ino")).read_text(encoding="utf-8")
    defines = "\n".join(path.read_text(encoding="utf-8") for path in FIRMWARE_DIR.glob("*.h"))
    defines = dict(re.findall(r"#define\s+(\w+)\s+(\d+)\s*$", defines, re.M))
    arrays = dict(re.findall(r"\bchar\s+(\w+)\s*\[\s*(\w+)\s*\]", sketch))

    def max_length(entry):
        """Length of char arrays and plain numbers, None if it cannot be told."""
        array = re.fullmatch(r"sizeof\(cfg::(\w+)\)\s*-\s*1", entry)
        if array:
            entry = arrays.get(array.group(1), "")
        if not entry.isdigit():
            entry = defines.get(entry, "")
        return int(entry) if entry.isdigit() else None

    entries = re.findall(
        r"^\s*\{\s*Config_Type_(\w+),\s*(.+?),\s*(?:CFG_KEY_\w+|\"[^\"]*\"),\s*&?cfg::(\w+)\s*\},?\s*$",
        header, re.M)
    return [(key, kind, max_length(length)) for kind, length, key in entries]


def read_settings(path):
    settings = {}
    for line in path.read_text(encoding="utf-8-sig").splitlines():
        line = line.strip()
        if line and not line.startswith("#"):
            if "=" not in line:
                sys.exit(f"{path.name}: not a 'key = value' line: {line}")
            key, value = (part.strip() for part in line.split("=", 1))
            settings[key] = value
    return settings


def main():
    if len(sys.argv) not in (2, 3):
        sys.exit(__doc__)
    settings_file = Path(sys.argv[1])
    output_dir = Path(sys.argv[2] if len(sys.argv) == 3 else FIRMWARE_DIR / "data").resolve()
    inside = FIRMWARE_DIR == output_dir or FIRMWARE_DIR in output_dir.parents
    if inside and FIRMWARE_DIR / "data" != output_dir:
        sys.exit("inside the firmware directory only 'data' is allowed, it is ignored by git")

    shape = read_shape()
    settings = read_settings(settings_file)
    known = {key: kind for key, kind, _ in shape}
    missing = [key for key in known if key not in settings]
    if missing:
        sys.exit("missing in {}:\n{}".format(settings_file.name, "\n".join(key + " = " for key in missing)))
    for key in settings:
        if key not in known:
            print("ignored, unknown to this firmware:", key)

    sketch = next(FIRMWARE_DIR.glob("*.ino")).read_text(encoding="utf-8")
    config = {"SOFTWARE_VERSION": re.search(r'#define SOFTWARE_VERSION_STR "(.+?)"', sketch).group(1)}
    for key, kind, limit in shape:
        value = settings[key]
        if kind == "Bool":
            if value.lower() not in ON | OFF:
                sys.exit(f"{key}: neither on nor off")
            config[key] = value.lower() in ON
        elif kind in ("UInt", "Time"):
            if not value.isdigit():
                sys.exit(f"{key}: not a number")
            config[key] = int(value) * (1000 if kind == "Time" else 1)
        else:
            if limit is not None and len(value) > limit:
                sys.exit(f"{key}: longer than {limit} characters")
            config[key] = value

    output_dir.mkdir(parents=True, exist_ok=True)
    output = output_dir / "config.json"
    output.write_text(json.dumps(config, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"{output}: {len(config) - 1} settings, firmware {config['SOFTWARE_VERSION']}")


if __name__ == "__main__":
    main()
