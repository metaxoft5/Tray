#!/bin/bash

# Script to get Facebook Key Hashes for Android
# Run this script to get both debug and release key hashes

echo "🔑 Getting Facebook Key Hashes for Android..."
echo ""

# Debug keystore (default location)
DEBUG_KEYSTORE="$HOME/.android/debug.keystore"
DEBUG_PASSWORD="android"
DEBUG_ALIAS="androiddebugkey"

# Release keystore (your app's release keystore)
RELEASE_KEYSTORE="./app/my-release-key.keystore"
RELEASE_PASSWORD=""  # You'll need to enter this
RELEASE_ALIAS=""     # You'll need to enter this

echo "📱 DEBUG Key Hash:"
if [ -f "$DEBUG_KEYSTORE" ]; then
    keytool -exportcert -alias $DEBUG_ALIAS -keystore $DEBUG_KEYSTORE -storepass $DEBUG_PASSWORD | openssl sha1 -binary | openssl base64
else
    echo "⚠️  Debug keystore not found at $DEBUG_KEYSTORE"
fi

echo ""
echo "📱 RELEASE Key Hash:"
if [ -f "$RELEASE_KEYSTORE" ]; then
    echo "Enter your release keystore password:"
    read -s RELEASE_PASSWORD
    echo "Enter your release keystore alias (usually 'my-key-alias'):"
    read RELEASE_ALIAS
    keytool -exportcert -alias $RELEASE_ALIAS -keystore $RELEASE_KEYSTORE -storepass $RELEASE_PASSWORD | openssl sha1 -binary | openssl base64
else
    echo "⚠️  Release keystore not found at $RELEASE_KEYSTORE"
    echo "   If you have a different path, update this script"
fi

echo ""
echo "✅ Copy the key hashes above and add them to Facebook Developer Console:"
echo "   Settings → Basic → Android → Key Hashes"

