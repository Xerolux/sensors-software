#!/usr/bin/env python3
"""Joins the firmware and the file system image into one image for flashing over USB.

The result is the start of the 4 MB flash, as in eagle.flash.4m1m.ld: the firmware with its loader at 0x0
(like firmware.bin of PlatformIO) and the file system at 0x300000. It suits flash tools which take a single
file and an offset of 0x0, e.g. NodeMCU PyFlasher. Do not erase the whole flash before, the last 16 KB hold
the WiFi calibration data.

    python tools/merge_flash_image.py .pio/build/nodemcuv2/firmware.bin .pio/build/nodemcuv2/spiffs.bin full.bin
"""
import sys
from pathlib import Path

FIRMWARE_OFFSET = 0x0
FILESYSTEM_OFFSET = 0x300000
FILESYSTEM_END = 0x3FA000  # 0x3FB000 onwards: EEPROM and WiFi calibration data


def main():
    if len(sys.argv) != 4:
        sys.exit(__doc__)
    firmware, filesystem, output = (Path(arg) for arg in sys.argv[1:])
    image = bytearray(b"\xff" * FILESYSTEM_END)
    for offset, end, path in ((FIRMWARE_OFFSET, FILESYSTEM_OFFSET, firmware),
                              (FILESYSTEM_OFFSET, FILESYSTEM_END, filesystem)):
        data = path.read_bytes()
        if len(data) > end - offset:
            sys.exit(f"{path} does not fit at 0x{offset:x}")
        image[offset:offset + len(data)] = data
        print(f"{path}: {len(data):,} bytes at 0x{offset:x}")
    if image[FIRMWARE_OFFSET] != 0xE9:
        sys.exit(f"{firmware} is no ESP8266 image, it does not start with 0xE9")
    output.write_bytes(image)
    print(f"{output}: {len(image):,} bytes, flash at 0x0")


if __name__ == "__main__":
    main()
