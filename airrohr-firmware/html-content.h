const char TXT_CONTENT_TYPE_JSON[] PROGMEM = "application/json";
const char TXT_CONTENT_TYPE_INFLUXDB[] PROGMEM = "application/x-www-form-urlencoded";
const char TXT_CONTENT_TYPE_TEXT_HTML[] PROGMEM = "text/html; charset=utf-8";
const char TXT_CONTENT_TYPE_TEXT_CSS[] PROGMEM = "text/css";
const char TXT_CONTENT_TYPE_TEXT_PLAIN[] PROGMEM = "text/plain";
const char TXT_CONTENT_TYPE_IMAGE_PNG[] PROGMEM = "image/png";

const char DBG_TXT_TEMPERATURE[] PROGMEM = "Temperature (°C): ";
const char DBG_TXT_HUMIDITY[] PROGMEM = "Humidity (%): ";
const char DBG_TXT_PRESSURE[] PROGMEM = "Pressure (hPa): ";
const char DBG_TXT_CO2PPM[] PROGMEM = "CO₂ (ppm): ";
const char DBG_TXT_START_READING[] PROGMEM = "R/ ";
const char DBG_TXT_END_READING[] PROGMEM = "/R ";
const char DBG_TXT_CHECKSUM_IS[] PROGMEM = "Checksum is: ";
const char DBG_TXT_CHECKSUM_SHOULD[] PROGMEM = "Checksum should: ";
const char DBG_TXT_DATA_READ_FAILED[] PROGMEM = "Data read failed";
const char DBG_TXT_SENDING_TO[] PROGMEM = "## Sending to ";
const char DBG_TXT_SDS011_VERSION_DATE[] PROGMEM = "SDS011 version date";
const char DBG_TXT_NPM_VERSION_DATE[] PROGMEM = "Next PM version date";
const char DBG_TXT_CONNECTING_TO[] PROGMEM = "Connecting to ";
const char DBG_TXT_FOUND[] PROGMEM = " ... found";
const char DBG_TXT_NOT_FOUND[] PROGMEM = " ... not found";
const char DBG_TXT_SEP[] PROGMEM = "----";

const char SENSORS_SDS011[] PROGMEM = "SDS011";
const char SENSORS_PPD42NS[] PROGMEM = "PPD42NS";
const char SENSORS_PMSx003[] PROGMEM = "PMSx003";
const char SENSORS_HPM[] PROGMEM = "Honeywell PM";
const char SENSORS_NPM[] PROGMEM = "Tera Sensor Next PM";
const char SENSORS_IPS[] PROGMEM = "Piera Systems IPS-7100";
const char SENSORS_SPS30[] PROGMEM = "Sensirion SPS30";
const char SENSORS_DHT22[] PROGMEM = "DHT22";
const char SENSORS_DS18B20[] PROGMEM = "DS18B20";
const char SENSORS_HTU21D[] PROGMEM = "HTU21D";
const char SENSORS_SHT3X[] PROGMEM = "SHT3x";
const char SENSORS_SCD30[] PROGMEM = "SCD30";
const char SENSORS_BMP180[] PROGMEM = "BMP180";
const char SENSORS_BME280[] PROGMEM = "BME280";
const char SENSORS_BMP280[] PROGMEM = "BMP280";
const char SENSORS_DNMS[] PROGMEM = "DNMS";

const char WEB_PAGE_HEADER[] PROGMEM = "<!DOCTYPE html><html lang='" INTL_LANG "'>\
<head>\
<meta charset='utf-8'/>\
<title>{t} &ndash; Xerolux Fork</title>";

#define STATIC_PREFIX "/" INTL_LANG "_s1"
#define ADMIN_ASSET(kind) STATIC_PREFIX "?r=" kind "&amp;v=" SOFTWARE_VERSION_STR "-" __TIME__

const char WEB_PAGE_HEADER_HEAD[] PROGMEM =
 "<meta name='viewport' content='width=device-width,initial-scale=1'>"
 "<link rel='stylesheet' href='" ADMIN_ASSET("css") "'>"
 "<script defer src='" ADMIN_ASSET("ui") "'></script></head><body>"
 "<header><div class='wrap bar'><a class='brand' href='/'><i data-i='wind'></i>airRohr <small>Xerolux Fork</small></a>"
 "<nav><a href='/' data-i='grid'>" INTL_HOME "</a><a href='/values' data-i='chart'>Messwerte</a>"
 "<a class='on' href='/#system' data-i='cpu'>System</a></nav>"
 "<div class='actions'><button id='theme' aria-label='Farbschema wechseln' data-i='moon'></button>"
 "<a href='/config' aria-label='Konfiguration' data-i='settings'></a></div></div></header>"
 "<main class='wrap'><section class='hero'><canvas aria-hidden='true'></canvas><div class='intro'>";

const char WEB_PAGE_HEADER_BODY[] PROGMEM =
 "<h1>{n}{t}</h1><div class='meta'><span data-i='cpu'>ID {id}</span>"
 "<span>" SOFTWARE_VERSION_STR "/" INTL_LANG "</span><small>{macid} · " __DATE__ "</small></div></div></section>"
 "<div id='notice' role='status'></div>"
 "<div class='tools'><a href='/status'>Status</a><a href='/config'>Konfiguration</a>"
 "<a href='/firmware'>" INTL_FIRMWARE "</a><a href='/debug'>Debug</a></div>"
 "<div class='content'>";

const char BR_TAG[] PROGMEM = "<br/>";
const char WEB_DIV_PANEL[] PROGMEM = "</div><div class='panel' id='panel{v}'>";
const char TABLE_TAG_OPEN[] PROGMEM = "<table>";
const char TABLE_TAG_CLOSE_BR[] PROGMEM = "</table>";
const char EMPTY_ROW[] PROGMEM = "<tr><td colspan='3'>&nbsp;</td></tr>";

const char WEB_PAGE_FOOTER[] PROGMEM = "</div><a class='home' href='/'>" INTL_BACK_TO_HOME "</a>"
		"</main><footer class='footer'><div>"
		"<a href='https://codefor.de/stuttgart/' target='_blank' rel='noreferrer'>"
		"&copy; Open Knowledge Lab Stuttgart a.o. (Code for Germany)</a>&nbsp;&nbsp;("
                "<a href='https://github.com/Xerolux/sensors-software/issues' target='_blank' rel='noreferrer'>" INTL_REPORT_ISSUE "</a>"
		")</div><div class='fork-note'><b>Xerolux Fork</b> &ndash; " INTL_FORK_NOTE "</div></footer></body></html>\r\n";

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

const char WEB_CONFIG_SCRIPT[] PROGMEM = "<script>\
function setSSID(ssid){document.getElementById('wlanssid').value=ssid.innerText||ssid.textContent;document.getElementById('wlanpwd').focus();}\
function load_wifi_list(){var x=new XMLHttpRequest();x.open('GET','/wifi');x.onload = function(){if (x.status === 200) {document.getElementById('wifilist').innerHTML = x.responseText;}};x.send();}\
</script>";

const char WEB_REMOVE_CONFIG_CONTENT[] PROGMEM = "<h3>" INTL_CONFIGURATION_REALLY_DELETE "</h3>\
<table><tr><td><form method='POST' action='/removeConfig'>\
<input type='submit' class='s_red' name='submit' value='" INTL_DELETE "'/></form></td>\
<td><a class='b' href='/'>" INTL_CANCEL "</a></td></tr></table>";

const char WEB_RESET_CONTENT[] PROGMEM = "<h3>" INTL_REALLY_RESTART_SENSOR "</h3>" \
"<table><tr><td><form method='POST' action='/reset'>" \
"<input type='submit' class='s_red' name='submit' value='" INTL_RESTART "'/>"\
"</form></td><td><a class='b' href='/'>" INTL_CANCEL "</a></td></tr></table>";

const char WEB_IOS_REDIRECT[] PROGMEM = "<html><body>Redirecting...\
<script type=\"text/javascript\">\
window.location = \"http://192.168.4.1/config\";\
</script>\
</body></html>";

const char WEB_B_BR_BR[] PROGMEM = "</b><br/><br/>";
const char WEB_BRACE_BR[] PROGMEM = ")<br/>";
const char WEB_B_BR[] PROGMEM = "</b><br/>";
const char WEB_BR_BR[] PROGMEM = "<br/><br/>";
const char WEB_BR_FORM[] PROGMEM = "<br/></form>";
const char WEB_BR_LF_B[] PROGMEM = "<br/>\n<b>";
const char WEB_LF_B[] PROGMEM = "\n<b>";
const char WEB_CSV[] PROGMEM = "CSV";
const char WEB_FEINSTAUB_APP[] PROGMEM = "<a target='_blank' href='https://chillibits.com/pmapp'>Feinstaub-App</a>";
const char WEB_OPENSENSEMAP[] PROGMEM = "<a target='_blank' href='https://opensensemap.org/about'>OpenSenseMap.org</a>";
const char WEB_AIRCMS[] PROGMEM = "<a target='_blank' href='https://aircms.online/#/mission'>aircms.online</a>";
const char WEB_MADAVI[] PROGMEM = "<a target='_blank' href='https://www.madavi.de/ok-lab-stuttgart/'>Madavi.de</a>";
const char WEB_SENSORCOMMUNITY[] PROGMEM = "<a target='_blank' href='https://archive.sensor.community/00disclamer.md'>Sensor.Community</a>";
const char WEB_HTTPS[] PROGMEM = "HTTPS";
const char WEB_NBSP_NBSP_BRACE[] PROGMEM = "&nbsp;&nbsp;(";
const char WEB_REPLN_REPLV[] PROGMEM = "\"{n}\":\"{v}\",";
const char WEB_PM1[] PROGMEM = "PM1";
const char WEB_PM25[] PROGMEM = "PM2.5";
const char WEB_PM10[] PROGMEM = "PM10";
const char WEB_PM4[] PROGMEM = "PM4";
const char WEB_PM01[] PROGMEM = "PM0.1";
const char WEB_PM03[] PROGMEM = "PM0.3";
const char WEB_PM05[] PROGMEM = "PM0.5";
const char WEB_PM5[] PROGMEM = "PM5";
const char WEB_NC0k1[] PROGMEM = "NC0.1";
const char WEB_NC0k3[] PROGMEM = "NC0.3";
const char WEB_NC0k5[] PROGMEM = "NC0.5";
const char WEB_NC1k0[] PROGMEM = "NC1.0";
const char WEB_NC2k5[] PROGMEM = "NC2.5";
const char WEB_NC4k0[] PROGMEM = "NC4.0";
const char WEB_NC5k0[] PROGMEM = "NC5.0";
const char WEB_NC10[] PROGMEM = "NC10";
const char WEB_TPS[] PROGMEM = "TPS";
const char WEB_GPS[] PROGMEM = "GPS";

const char WEB_FIRMWARE_PAGE_CONTENT[] PROGMEM = "<div class='card fw'>\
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

const char WEB_UNIT_UGM3[] PROGMEM = "\xc2\xb5g/m\xc2\xb3";
const char WEB_UNIT_C[] PROGMEM = "\xc2\xb0" "C";
const char WEB_UNIT_HPA[] PROGMEM = "hPa";
const char WEB_UNIT_PPM[] PROGMEM = "ppm";
const char WEB_UNIT_PERCENT[] PROGMEM = "%";
