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

const char WEB_PAGE_STATIC_CSS[] PROGMEM = "\
:root{--bg:#f1f5f9;--surface:#fff;--text:#0f172a;--muted:#64748b;--border:#e2e8f0;--accent:#2563eb;--accent-2:#1d4ed8;--accent-soft:#eff6ff;--danger:#dc2626;--danger-2:#b91c1c;--ok:#15803d;--head-a:#2563eb;--head-b:#1e40af;--shadow:0 1px 3px rgba(15,23,42,.08),0 4px 12px rgba(15,23,42,.06)}\
@media (prefers-color-scheme: dark){:root{--bg:#0b1220;--surface:#151e31;--text:#e2e8f0;--muted:#94a3b8;--border:#273449;--accent:#60a5fa;--accent-2:#93c5fd;--accent-soft:#1e293b;--danger:#f87171;--danger-2:#fca5a5;--ok:#4ade80;--head-a:#1e3a8a;--head-b:#172554;--shadow:none}}\
*{box-sizing:border-box}\
body{font-family:system-ui,-apple-system,\"Segoe UI\",Roboto,\"Helvetica Neue\",Arial,sans-serif;margin:0;background:var(--bg);color:var(--text);line-height:1.45}\
.content{margin:0 auto;padding:16px;max-width:860px}\
h3,h4{margin:0 0 .6em}\
h4{color:var(--muted);font-weight:600}\
a{color:var(--accent)}\
.canvas{display:flex;align-items:center;gap:16px;min-height:118px;margin-bottom:20px;padding:0 16px;background:linear-gradient(135deg,var(--head-a),var(--head-b));color:#fff}\
.logo{display:inline-block;flex:0 0 auto}\
.canvas-text h3{margin:0;font-size:1.25rem}\
.canvas-text small{font-weight:600;opacity:.9}\
.fork{display:inline-block;margin-left:8px;padding:2px 10px;border:1px solid rgba(255,255,255,.75);border-radius:999px;font-size:.72rem;font-weight:700;letter-spacing:.04em;text-transform:uppercase;vertical-align:middle}\
.fork-note{margin-top:6px}\
table{border-collapse:collapse;width:100%;margin:0 0 12px}\
td,th{padding:6px 8px;vertical-align:top;border-bottom:1px solid var(--border);text-align:left}\
th{color:var(--muted);font-weight:600}\
.r{text-align:right}\
.c{font-weight:600;margin:14px 0 6px}\
input[type=text],input[type=password],input[type=number],select{width:100%;padding:8px 10px;border:1px solid var(--border);border-radius:8px;background:var(--surface);color:var(--text);font:inherit}\
input[type=text]:focus,input[type=password]:focus,input[type=number]:focus,select:focus{outline:2px solid var(--accent);outline-offset:1px;border-color:var(--accent)}\
input[type=checkbox]{margin:0 6px 0 0;vertical-align:middle}\
.b{display:inline-block;padding:9px 15px;border:1px solid var(--accent);border-radius:10px;background:var(--accent-soft);color:var(--accent);text-decoration:none;font-weight:600}\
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
.card.fw{display:block;max-width:520px}\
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

#define STATIC_PREFIX "/" INTL_LANG "_s1"

const char WEB_PAGE_HEADER_HEAD[] PROGMEM = "<meta name='viewport' content='width=device-width, initial-scale=1'/>\
<meta name='color-scheme' content='light dark'>\
<meta name='theme-color' content='#2563eb' media='(prefers-color-scheme: light)'>\
<meta name='theme-color' content='#0b1220' media='(prefers-color-scheme: dark)'>\
<link rel='stylesheet' href='" STATIC_PREFIX "?r=css&amp;v=" SOFTWARE_VERSION_STR "-" __TIME__ "'>\
</head><body>\
<div class='canvas'>\
<a class='logo' href='/' aria-label='" INTL_BACK_TO_HOME "'>\
<img src='" STATIC_PREFIX "?r=logo' alt='" INTL_BACK_TO_HOME "' width='100' height='89'/></a>";

const char WEB_PAGE_HEADER_BODY[] PROGMEM = "<div class='canvas-text'><h3>" INTL_PM_SENSOR " <span class='fork'>Xerolux Fork</span></h3>\
<small>ID: {id} ({macid})<br/>" INTL_FIRMWARE ": " SOFTWARE_VERSION_STR "/" INTL_LANG "&nbsp;(" __DATE__ ")</small>\
</div></div><div class='content'><h4>{n}{t}</h4>";

const char BR_TAG[] PROGMEM = "<br/>";
const char WEB_DIV_PANEL[] PROGMEM = "</div><div class='panel' id='panel{v}'>";
const char TABLE_TAG_OPEN[] PROGMEM = "<table>";
const char TABLE_TAG_CLOSE_BR[] PROGMEM = "</table>";
const char EMPTY_ROW[] PROGMEM = "<tr><td colspan='3'>&nbsp;</td></tr>";

const char WEB_PAGE_FOOTER[] PROGMEM = "<br/><br/>"
                "<a class='b' href='/'>" INTL_BACK_TO_HOME "</a><br/><br/><br/>"
		"</div><footer class='footer'><div>"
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
