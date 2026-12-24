#!/usr/bin/env bash
# Build the whole site into dist/. Needs Python 3.11+ and Node; uses its own .venv.
set -euo pipefail
cd "$(dirname "$0")/.."

if [ ! -d .venv ]; then
  "${PYTHON:-python3}" -m venv .venv
fi
source .venv/bin/activate
python -m pip install --quiet --disable-pip-version-check -r requirements.txt

(cd extension && jlpm install --immutable && jlpm build:prod)
python -m pip install --quiet --disable-pip-version-check --force-reinstall --no-deps ./extension

rm -rf dist .jupyterlite.doit.db
jupyter lite build
# The build only logs a warning if the lock step fails, so check its result
test -n "$(ls dist/static/pyodide-lock/seaborn-*.whl)"
test -d dist/extensions/stats-lab-sidebar
