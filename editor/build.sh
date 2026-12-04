#!/bin/zsh
# Bouwt "Archief Editor.app" (en de hulpprogramma's voor video en pdf).
# Gebruik: zsh editor/build.sh   — daarna staat de app in de map editor/.
# Sleep hem naar je Dock of naar Programma's; hij blijft dit archief openen.
set -e
cd "$(dirname "$0")"
EDITOR="$PWD"
REPO="$(cd .. && pwd)"
APP="$EDITOR/Archief Editor.app"
mkdir -p bin

echo "• hulpprogramma's bouwen"
for t in shrink pdfpages alpha; do
  swiftc -O -o "bin/$t" "tools/$t.swift" 2>&1 | grep -v -e warning -e '^ *|' -e '^\s*$' || true
done

echo "• app bouwen"
rm -rf "$APP"
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources"
swiftc -O -o "$APP/Contents/MacOS/ArchiefEditor" app/main.swift -framework Cocoa -framework WebKit 2>&1 | grep -v -e warning -e '^ *|' -e '^\s*$' || true
print -r -- "$REPO" > "$APP/Contents/Resources/repo-path.txt"

# icoon uit images/icon/favicon-512.png
ICON_SRC="$REPO/images/icon/favicon-512.png"
if [[ -f "$ICON_SRC" ]]; then
  SET="$(mktemp -d)/AppIcon.iconset"
  mkdir -p "$SET"
  for s in 16 32 128 256 512; do
    sips -z $s $s "$ICON_SRC" --out "$SET/icon_${s}x${s}.png" >/dev/null
    d=$((s * 2)); [[ $d -le 512 ]] && sips -z $d $d "$ICON_SRC" --out "$SET/icon_${s}x${s}@2x.png" >/dev/null
  done
  iconutil -c icns "$SET" -o "$APP/Contents/Resources/AppIcon.icns" 2>/dev/null || true
fi

cat > "$APP/Contents/Info.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleName</key><string>Archief Editor</string>
  <key>CFBundleDisplayName</key><string>Archief Editor</string>
  <key>CFBundleIdentifier</key><string>local.inspiratiearchief.editor</string>
  <key>CFBundleExecutable</key><string>ArchiefEditor</string>
  <key>CFBundleIconFile</key><string>AppIcon</string>
  <key>CFBundlePackageType</key><string>APPL</string>
  <key>CFBundleShortVersionString</key><string>1.0</string>
  <key>CFBundleVersion</key><string>1</string>
  <key>LSMinimumSystemVersion</key><string>12.0</string>
  <key>NSHighResolutionCapable</key><true/>
  <key>NSAppTransportSecurity</key><dict><key>NSAllowsLocalNetworking</key><true/></dict>
</dict>
</plist>
PLIST

codesign --force --deep -s - "$APP" >/dev/null 2>&1 || true
echo "✓ klaar: $APP"
