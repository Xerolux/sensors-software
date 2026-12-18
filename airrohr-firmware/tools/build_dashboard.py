Import("env")
import gzip
from pathlib import Path

def build_dashboard(env):
    # One compressed PROGMEM response. No Node installation or filesystem upload.
    source = Path(env.subst("$PROJECT_DIR")) / "dashboard"
    page = (source / "index.html").read_text(encoding="utf-8")
    css = (source / "style.css").read_text(encoding="utf-8")
    js = (source / "app.js").read_text(encoding="utf-8")
    page = page.replace('<link rel="stylesheet" href="style.css">', '<style>' + css + '</style>')
    page = page.replace('<script defer src="app.js"></script>', '')
    page = page.replace('</body>', '<script>' + js + '</script></body>')
    blob = gzip.compress(page.encode("utf-8"), compresslevel=9, mtime=0)
    lines = ['static const char DASHBOARD_GZ[] PROGMEM =']
    for i in range(0, len(blob), 32):
        lines.append('"' + ''.join('\\x%02x' % b for b in blob[i:i+32]) + '"')
    header = ('\n'.join(lines) + ';\n').encode('ascii')
    output = Path(env.subst("$BUILD_DIR")) / "generated" / "dashboard_gz.h"
    output.parent.mkdir(parents=True, exist_ok=True)
    if not output.exists() or output.read_bytes() != header:
        output.write_bytes(header)
    env.Append(CPPPATH=[str(output.parent)])

build_dashboard(env)
