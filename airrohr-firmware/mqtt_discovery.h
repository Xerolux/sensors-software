#pragma once

// Keep the raw MQTT and HTTP values in Pa. Only HA's pressure entities use hPa.
static void appendHASensorTemplate(String& payload, const char* key,
                                   const char* fallback, const char* deviceClass)
{
	const bool pressure = strcmp_P(deviceClass, PSTR("atmospheric_pressure")) == 0;
	payload += pressure ? F("{% set pa = value_json.") : F("{{ value_json.");
	payload += key;
	if (fallback[0])
	{
		payload += F(" | default(value_json.");
		payload += fallback;
		payload += ')';
	}
	if (pressure)
	{
		// A missing measurement must clear the numeric state, never report 0 hPa.
		payload += F(" | default(none) | float(none) %}"
		             "{{ (pa / 100) | round(4) if is_number(pa) and pa > 0 else none }}");
	}
	else
	{
		payload += F(" | default('unknown') }}");
	}
}
