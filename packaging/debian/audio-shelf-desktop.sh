#!/bin/sh
set -eu
umask 077
config_dir="${XDG_CONFIG_HOME:-$HOME/.config}/audio-shelf-desktop"
config="$config_dir/server.json"
mkdir -p "$config_dir"
if [ ! -e "$config" ]; then
  (set -C; printf '%s\n' '{"serverUrl":null}' >"$config") || [ -f "$config" ]
fi
case "${1:-}" in
  --configure) exec xdg-open "$config" ;;
  --print-config-path) printf '%s\n' "$config"; exit 0 ;;
esac
export AUDIO_SHELF_CONFIG="$config"
exec /usr/lib/audio-shelf-desktop/AudioShelfDesktop "$@"
