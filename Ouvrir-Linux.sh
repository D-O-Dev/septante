#!/bin/sh
# Ouvre l'application dans sa propre fenêtre, sans Internet.
F="file://$(cd "$(dirname "$0")" && pwd)/app/index.html"
for n in google-chrome chromium chromium-browser microsoft-edge brave-browser; do
  command -v "$n" >/dev/null 2>&1 && exec "$n" --app="$F"
done
exec xdg-open "$F"
