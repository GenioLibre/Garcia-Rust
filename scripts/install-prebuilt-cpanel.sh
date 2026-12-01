#!/bin/bash
set -euo pipefail
umask 077
APP=/home/garciatropical/apps/garcias
SOURCE=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)
VENV=/home/garciatropical/nodevenv/apps/garcias/24/bin/activate
test -f "$APP/app.cjs"
test -f "$SOURCE/.output/server/index.mjs"
test -d "$SOURCE/.output/public/assets"
test -f "$VENV"
set +u
source "$VENV"
set -u
node -e 'if (Number(process.versions.node.split(".")[0]) !== 24) throw new Error("Node 24 required")'
node --check "$SOURCE/.output/server/index.mjs"
STAGED=$(mktemp -d "$APP/.output-next.XXXXXX")
cp -a "$SOURCE/.output/." "$STAGED/"
test -s "$STAGED/server/index.mjs"
BACKUP="$APP/.output_backup_$(date +%Y%m%d_%H%M%S)_$$"
restore() {
  status=$?
  if [ "$status" -ne 0 ] && [ ! -e "$APP/.output" ] && [ -d "$BACKUP" ]; then
    mv "$BACKUP" "$APP/.output"
  fi
  exit "$status"
}
trap restore EXIT
mkdir -p "$APP/tmp"
if [ -d "$APP/.output" ]; then mv "$APP/.output" "$BACKUP"; fi
mv "$STAGED" "$APP/.output"
touch "$APP/tmp/restart.txt"
echo "Instalación completada. app.cjs y variables de entorno conservados."
echo "Respaldo anterior (si existía): $BACKUP"
echo "Comprueba la web y el formulario. Si hace falta, pulsa Restart en cPanel."
