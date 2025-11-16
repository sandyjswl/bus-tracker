#!/bin/bash
# Quick script to create bus icons from SVG using ImageMagick
# Install: sudo apt install imagemagick

if ! command -v convert &> /dev/null; then
    echo "ImageMagick not found. Install with: sudo apt install imagemagick"
    exit 1
fi

echo "Creating PWA icons from bus-icon.jpg..."

# Convert SVG to PNG at different sizes
convert -background none -resize 192x192 public/bus-icon.jpg public/bus-icon-192.png
convert -background none -resize 512x512 public/bus-icon.jpg public/bus-icon-512.png
convert -background none -resize 512x512 public/1957.svg public/bus.svg


echo "✅ Icons created:"
echo "  - public/bus-icon-192.png"
echo "  - public/bus-icon-512.png"
echo "  - public/bus.svg"
