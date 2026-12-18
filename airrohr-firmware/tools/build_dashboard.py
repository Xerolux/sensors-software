Import("env")
import gzip
from pathlib import Path


def compressed_array(name, text):
    blob = gzip.compress(text.encode("utf-8"), compresslevel=9, mtime=0)
    lines = ["static const char " + name + "[] PROGMEM ="]
    for i in range(0, len(blob), 32):
        lines.append('"' + ''.join('\\x%02x' % b for b in blob[i:i+32]) + '"')
    return '\n'.join(lines) + ';\n'


def build_dashboard(env):
    # The dashboard is self-contained. Firmware forms share cached CSS and JS.
    source = Path(env.subst("$PROJECT_DIR")) / "dashboard"

    def read(name):
        return (source / name).read_text(encoding="utf-8")

    page = read("index.html")
    for name in ("shared.css", "style.css"):
        page = page.replace('<link rel="stylesheet" href="' + name + '">',
                            '<style>' + read(name) + '</style>')
    for name in ("shared.js", "app.js"):
        page = page.replace('<script defer src="' + name + '"></script>', '')
        page = page.replace('</body>', '<script>' + read(name) + '</script></body>')
    header = compressed_array("DASHBOARD_GZ", page)
    header += compressed_array("ADMIN_CSS_GZ", read("shared.css") + read("admin.css"))
    header += compressed_array("ADMIN_JS_GZ", read("shared.js") + read("admin.js"))
    output = Path(env.subst("$BUILD_DIR")) / "generated" / "dashboard_gz.h"
    output.parent.mkdir(parents=True, exist_ok=True)
    if not output.exists() or output.read_bytes() != header.encode('ascii'):
        output.write_bytes(header.encode('ascii'))
    env.Append(CPPPATH=[str(output.parent)])


build_dashboard(env)
