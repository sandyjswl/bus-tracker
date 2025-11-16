#!/bin/bash
# Script to save and resize the bus icon

echo "Instructions to add your custom bus icon:"
echo ""
echo "1. Save the icon image you showed to: /tmp/bus-icon-original.png"
echo ""
echo "2. Then run this script to create the required sizes:"
echo ""

if [ ! -f "/tmp/bus-icon-original.png" ]; then
    echo "❌ Icon file not found at /tmp/bus-icon-original.png"
    echo ""
    echo "Please save your icon there first, then run:"
    echo "  bash save-icon.sh process"
    exit 1
fi

if [ "$1" = "process" ]; then
    echo "Processing icon..."
    
    if command -v convert &> /dev/null; then
        # Use ImageMagick
        convert /tmp/bus-icon-original.png -resize 192x192 public/bus-icon-192.png
        convert /tmp/bus-icon-original.png -resize 512x512 public/bus-icon-512.png
        echo "✅ Icons created using ImageMagick!"
    elif command -v magick &> /dev/null; then
        # Use newer ImageMagick command
        magick /tmp/bus-icon-original.png -resize 192x192 public/bus-icon-192.png
        magick /tmp/bus-icon-original.png -resize 512x512 public/bus-icon-512.png
        echo "✅ Icons created using ImageMagick!"
    else
        echo "⚠️  ImageMagick not installed."
        echo "Installing via apt..."
        sudo apt install -y imagemagick
        convert /tmp/bus-icon-original.png -resize 192x192 public/bus-icon-192.png
        convert /tmp/bus-icon-original.png -resize 512x512 public/bus-icon-512.png
        echo "✅ Icons created!"
    fi
    
    ls -lh public/bus-icon-*.png
    echo ""
    echo "✅ Done! Icons are ready for PWA."
else
    echo "Save your icon to /tmp/bus-icon-original.png first!"
fi
