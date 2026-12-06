#!/usr/bin/env bash
# Construit l'APK Android de Chef T.
#
# Pourquoi cette gymnastique : le dossier du projet contient un espace
# ("chef t") et certains chemins de compilation native depassent la limite
# Windows de 260 caracteres. On compile donc dans une copie courte
# (C:\ct\app) avec un ninja recent, puis on recopie l'APK dans build/.
set -euo pipefail

PROJECT="$(cd "$(dirname "$0")/.." && pwd)"
WORK="C:/ct"
APP="$WORK/app"
SDK="${ANDROID_HOME:-C:/Users/tjuni/AppData/Local/Android/Sdk}"
JAVA="${JAVA_HOME:-C:/Program Files/Android/Android Studio/jbr}"
NINJA="$WORK/ninja-new/ninja.exe"
CMAKEDIR="$WORK/cmake"

echo "1/5 Verification des outils..."
[ -x "$NINJA" ] || { echo "ERREUR: ninja recent absent ($NINJA)"; exit 1; }
[ -x "$CMAKEDIR/bin/cmake.exe" ] || { echo "ERREUR: copie CMake absente ($CMAKEDIR)"; exit 1; }
[ -d "$PROJECT/node_modules" ] || { echo "ERREUR: node_modules absent, lancez 'bun install'"; exit 1; }

echo "2/5 Synchronisation des sources vers $APP..."
mkdir -p "$APP"
robocopy "$(cygpath -w "$PROJECT")" "$(cygpath -w "$APP")" /MIR \
  /XD node_modules .git dist build .gradle .freebuff \
  /NFL /NDL /NJH /NJS /NP >/dev/null || true

echo "3/5 Liaison de node_modules..."
powershell.exe -NoProfile -Command "
  \$p = '$(cygpath -w "$APP")\node_modules'
  if (-not (Test-Path \$p)) { New-Item -ItemType Junction -Path \$p -Target '$(cygpath -w "$WORK")\node_modules' | Out-Null }
" >/dev/null

echo "4/5 Compilation (cela prend 10 a 20 minutes)..."
grep -v '^cmake.dir' "$APP/android/local.properties" > "$APP/android/local.properties.tmp" 2>/dev/null || true
printf 'cmake.dir=%s\n' "$(cygpath -w "$CMAKEDIR" | sed 's/\\/\\\\/g; s/:/\\:/')" >> "$APP/android/local.properties.tmp"
mv "$APP/android/local.properties.tmp" "$APP/android/local.properties"

cd "$APP/android"
JAVA_HOME="$JAVA" ANDROID_HOME="$SDK" ./gradlew :app:assembleRelease --no-daemon --console=plain

echo "5/5 Copie de l'APK..."
mkdir -p "$PROJECT/build"
cp "$APP/android/app/build/outputs/apk/release/app-release.apk" "$PROJECT/build/chef-t.apk"
ls -lh "$PROJECT/build/chef-t.apk"
echo "OK: build/chef-t.apk"
