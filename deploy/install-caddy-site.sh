#!/bin/sh
# Append a site snippet from this directory to the host Caddyfile and reload.
# Run as root:
#   sudo sh deploy/install-caddy-site.sh   # staging.hitchlog.com
set -eu
site=${1:-staging.hitchlog.com}
snippet=$(CDPATH= cd -- "$(dirname "$0")" && pwd)/$site.caddy
caddyfile=/etc/caddy/Caddyfile
[ -f "$snippet" ] || { echo "no snippet $snippet" >&2; exit 1; }
if grep -qxF "$site {" "$caddyfile"; then
  echo "$site already in $caddyfile"
else
  printf '\n' >> "$caddyfile"
  cat "$snippet" >> "$caddyfile"
fi
caddy validate --config "$caddyfile"
systemctl reload caddy
echo "caddy reloaded"
