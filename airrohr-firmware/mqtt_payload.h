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
static const char kMqttSkipKeys[][10] PROGMEM = {"samples", "min_micro", "max_micro", "interval"};

static const char kMqttTypeStart[] PROGMEM = "{\"value_type\":\"";
static const char kMqttValueStart[] PROGMEM = "\",\"value\":\"";
static const char kMqttMeasurementEnd[] PROGMEM = "\"}";

/* Calls add(key, value) for every measurement of data.
* Returns the number of published measurements. */
template <typename Add>
static unsigned mqttForEachMeasurement(const char* data, Add add)
{
	char key[24];
	char value[24];
	unsigned count = 0;
	const char* pos = data;
	while ((pos = strstr(pos, kMqttTypeStart)) != NULL)
	{
		const char* keyStart = pos + sizeof(kMqttTypeStart) - 1;
		const char* valueStart = strstr(keyStart, kMqttValueStart);
		if (!valueStart || valueStart - keyStart >= (ptrdiff_t)sizeof(key))
		{
			break;
		}
		const char* valueStart2 = valueStart + sizeof(kMqttValueStart) - 1;
		const char* end = strstr(valueStart2, kMqttMeasurementEnd);
		if (!end)
		{
			break;
		}
		pos = end + sizeof(kMqttMeasurementEnd) - 1;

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
