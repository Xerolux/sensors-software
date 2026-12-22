"""Compile the firmware's discovery templates and render them with MQTT samples."""

import math
from pathlib import Path
import subprocess
import tempfile
import unittest

from jinja2 import Environment, StrictUndefined


def is_number(value):
    """Home Assistant's finite-number check after float(none)."""
    return value is not None and math.isfinite(value)


class DiscoveryTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        source = Path(__file__).with_name("mqtt_discovery.cpp")
        with tempfile.TemporaryDirectory() as folder:
            exe = Path(folder) / "templates.exe"
            subprocess.run(["g++", "-std=c++11", str(source), "-o", str(exe)], check=True)
            lines = subprocess.check_output([str(exe)], text=True).splitlines()
        env = Environment(undefined=StrictUndefined)
        env.globals["is_number"] = is_number
        cls.bmx, cls.bmp, cls.temperature, cls.pm25 = map(env.from_string, lines)

    def test_pressure_hpa(self):
        for template, key in [(self.bmx, "BME280_pressure"),
                              (self.bmx, "BMP280_pressure"),
                              (self.bmp, "BMP_pressure")]:
            for raw, hpa in [("94110.00", 941.1), (101325, 1013.25), ("99876.54", 998.7654)]:
                with self.subTest(key=key, raw=raw):
                    self.assertEqual(float(template.render(value_json={key: raw})), hpa)

    def test_missing_and_invalid_pressure_clear_state(self):
        for template, key in [(self.bmx, "BME280_pressure"),
                              (self.bmx, "BMP280_pressure"),
                              (self.bmp, "BMP_pressure")]:
            self.assertEqual(template.render(value_json={}), "None")
            for raw in [None, "", "nan", "inf", "bad", "-1", "0"]:
                with self.subTest(key=key, raw=raw):
                    self.assertEqual(template.render(value_json={key: raw}), "None")

    def test_other_measurements_keep_their_scale(self):
        for key in ["BME280_temperature", "BMP280_temperature"]:
            self.assertEqual(self.temperature.render(value_json={key: "5.90"}), "5.90")
        self.assertEqual(self.pm25.render(value_json={"SDS_P2": "10.40"}), "10.40")


if __name__ == "__main__":
    unittest.main()
