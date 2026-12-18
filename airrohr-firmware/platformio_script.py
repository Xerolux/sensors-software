Import("env")
import hashlib
import os
import shutil

def _project_dir(env):
    # env.GetProjectDir() only exists since PlatformIO 6.2; the include directory
    # is always <project>/include
    if hasattr(env, "GetProjectDir"):
        return env.GetProjectDir()
    return os.path.dirname(env.subst("$PROJECTINCLUDE_DIR"))

def _file_md5_hexdigest(fname):
    return hashlib.md5(open(fname, 'rb').read()).hexdigest()

def after_build(source, target, env):
    # "builds/" lives in the project directory, not in the current working directory
    builds_dir = os.path.join(_project_dir(env), "builds")
    if not os.path.exists(builds_dir):
        os.mkdir(builds_dir)

    lang = env.GetProjectOption('custom_lang', env.GetProjectOption('lang', 'de'))
    target_name = lang.lower()

    with open(os.path.join(builds_dir, f"latest_{target_name}.bin.md5"), "w") as md5:
        print(_file_md5_hexdigest(target[0].path), file = md5)
    shutil.copy(target[0].path, os.path.join(builds_dir, f"latest_{target_name}.bin"))


env.AddPostAction("$BUILD_DIR/firmware.bin", after_build)
