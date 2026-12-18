# Runs the shared post-build script of the firmware project. A wrapper instead of
# a git symlink, which does not survive a checkout on Windows.
Import("env")
import os

_project_dir = os.path.dirname(env.subst("$PROJECTINCLUDE_DIR"))
_shared = os.path.normpath(os.path.join(_project_dir, os.pardir, "airrohr-firmware", "platformio_script.py"))
with open(_shared) as _f:
    exec(compile(_f.read(), _shared, "exec"), globals())
