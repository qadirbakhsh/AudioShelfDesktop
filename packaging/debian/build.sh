#!/bin/bash
set -euo pipefail
version="$1"
runtime="$2"
pkg="work/deb"
lib="$pkg/usr/lib/audio-shelf-desktop"
out="dist/audio-shelf-desktop_${version}_amd64.deb"
mkdir -p "$pkg/DEBIAN" "$lib" "$pkg/usr/share/doc/audio-shelf-desktop"
cp -a "$runtime/." "$lib/"
chmod 4755 "$lib/chrome-sandbox"
install -Dm755 packaging/debian/audio-shelf-desktop.sh "$pkg/usr/bin/audio-shelf-desktop"
install -Dm644 packaging/debian/audio-shelf-desktop.desktop "$pkg/usr/share/applications/audio-shelf-desktop.desktop"
cp LICENSE "$pkg/usr/share/doc/audio-shelf-desktop/GPL-3.0"
cat > "$pkg/DEBIAN/control" <<EOF
Package: audio-shelf-desktop
Version: $version
Section: sound
Priority: optional
Architecture: amd64
Maintainer: AudioShelfDesktop project
Homepage: https://github.com/qadirbakhsh/AudioShelfDesktop
Depends: libgtk-3-0t64 | libgtk-3-0, libasound2t64 | libasound2, libatk1.0-0t64 | libatk1.0-0, libatk-bridge2.0-0t64 | libatk-bridge2.0-0, libc6, libcairo2, libcups2t64 | libcups2, libdbus-1-3, libdrm2, libexpat1, libgbm1, libglib2.0-0t64 | libglib2.0-0, libnspr4, libnss3, libpango-1.0-0, libx11-6, libxcb1, libxcomposite1, libxdamage1, libxext6, libxfixes3, libxkbcommon0, libxrandr2, xdg-utils
Description: Unofficial desktop client for an existing Audiobookshelf server
 This Electron app connects to your own Audiobookshelf server over HTTPS.
EOF
dpkg-deb -z3 --root-owner-group --build "$pkg" "$out"
test "$(dpkg-deb --field "$out" Architecture)" = amd64
test "$(dpkg-deb --field "$out" Version)" = "$version"
sudo apt-get update -qq
sudo apt-get install -y "./$out"
test "$(dpkg-query -W -f='${Version}' audio-shelf-desktop)" = "$version"
test "$(stat -c '%a %u %g' /usr/lib/audio-shelf-desktop/chrome-sandbox)" = '4755 0 0'
test -f /usr/share/applications/audio-shelf-desktop.desktop
temp_config="$(mktemp -d)"
actual="$(XDG_CONFIG_HOME="$temp_config" audio-shelf-desktop --print-config-path)"
test "$actual" = "$temp_config/audio-shelf-desktop/server.json"
test "$(cat "$actual")" = '{"serverUrl":null}'
if ldd /usr/lib/audio-shelf-desktop/AudioShelfDesktop | grep -q 'not found'; then
  echo 'Electron runtime dependencies missing'
  exit 1
fi
