#!/bin/sh
# Peach Please → TestFlight, dintr-o comandă: sh mobile/scripts/testflight.sh
# Arhivează Release, urcă în App Store Connect cu cheia API a echipei (fișierul .p8 rămâne
# doar pe Mac-ul lui Virgil, în ~/.appstoreconnect/private_keys/). Grupul intern „Echipa Zoro”
# primește automat fiecare build: Virgil și Robert îl văd în TestFlight în câteva minute.
# Semnarea: certificatul „Apple Distribution: Virgil Baldovin” + profilul „Peach Please App Store”
# (creat prin API, instalat în ~/Library/MobileDevice/Provisioning Profiles).
set -eu
cd "$(dirname "$0")/.."

KEY_ID="${ASC_KEY_ID:-7V83832STY}"
ISSUER="${ASC_ISSUER:-b88c8811-062d-4d5b-a482-944b5743d311}"
KEY="$HOME/.appstoreconnect/private_keys/AuthKey_${KEY_ID}.p8"
TEAM=AMH858VLP3
BUILD=$(date +%y%m%d%H%M)   # număr de build mereu mai mare decât cel de dinainte
OUT=ios/build/testflight
AUTH="-allowProvisioningUpdates -authenticationKeyPath $KEY -authenticationKeyID $KEY_ID -authenticationKeyIssuerID $ISSUER"

[ -f "$KEY" ] || { echo "Lipsește cheia $KEY"; exit 1; }
[ -d ios ] || npx expo prebuild --platform ios --no-install
[ -d ios/Pods ] || (cd ios && LANG=en_US.UTF-8 pod install)

rm -rf "$OUT" && mkdir -p "$OUT"
cat > "$OUT/export.plist" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>method</key><string>app-store-connect</string>
  <key>destination</key><string>upload</string>
  <key>teamID</key><string>$TEAM</string>
  <key>signingStyle</key><string>manual</string>
  <key>signingCertificate</key><string>Apple Distribution</string>
  <key>provisioningProfiles</key><dict>
    <key>ro.zoro.peachplease</key><string>Peach Please App Store</string>
  </dict>
  <key>manageAppVersionAndBuildNumber</key><false/>
</dict></plist>
EOF

# ios/ e generat (gitignored): numărul de build îl punem direct în Info.plist
plutil -replace CFBundleVersion -string "$BUILD" ios/PeachPlease/Info.plist

echo "▸ Arhivez build-ul ${BUILD}…"
(cd ios && xcodebuild -workspace PeachPlease.xcworkspace -scheme PeachPlease -configuration Release \
  -destination "generic/platform=iOS" -archivePath "build/testflight/PeachPlease.xcarchive" \
  DEVELOPMENT_TEAM=$TEAM CODE_SIGN_STYLE=Automatic CURRENT_PROJECT_VERSION=$BUILD $AUTH \
  archive -quiet)

echo "▸ Urc în App Store Connect…"
(cd ios && xcodebuild -exportArchive -archivePath build/testflight/PeachPlease.xcarchive \
  -exportOptionsPlist build/testflight/export.plist -exportPath build/testflight $AUTH -quiet)

echo "✓ Build ${BUILD} urcat. Apple îl procesează ~5–15 min, apoi apare în TestFlight la Virgil și Robert."
