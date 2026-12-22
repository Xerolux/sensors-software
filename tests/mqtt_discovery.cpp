// Host adapter for Arduino String and flash strings. Emit the real templates.
#include <cstring>
#include <iostream>
#include <string>

using String = std::string;
#define F(s) s
#define PSTR(s) s
#define strcmp_P std::strcmp

#include "../airrohr-firmware/mqtt_discovery.h"

static void emit(const char* key, const char* fallback, const char* deviceClass)
{
	String valueTemplate;
	appendHASensorTemplate(valueTemplate, key, fallback, deviceClass);
	std::cout << valueTemplate << '\n';
}

int main()
{
	emit("BME280_pressure", "BMP280_pressure", "atmospheric_pressure");
	emit("BMP_pressure", "", "atmospheric_pressure");
	emit("BME280_temperature", "BMP280_temperature", "temperature");
	emit("SDS_P2", "", "pm25");
}
