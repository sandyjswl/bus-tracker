# 📱 Installing as Android App

You have **two options** to run this as an Android app:

---

## Option 1: PWA (Progressive Web App) - Recommended ⭐

This is the **easiest way** - no APK building needed! The app installs directly from your browser.

### What You Need:
1. Deploy your app to any hosting service (Netlify, Vercel, GitHub Pages, etc.)
2. Access it on your Android phone via Chrome

### Steps to Install on Android:

1. **Deploy the App**
   ```bash
   npm run build
   ```
   Upload the `dist` folder to any hosting service. Or use:
   ```bash
   # Quick deploy to Netlify
   npx netlify-cli deploy --prod --dir=dist
   ```

2. **Open on Your Phone**
   - Open Chrome browser on your Android phone
   - Go to your deployed URL (e.g., `https://your-app.netlify.app`)

3. **Install the App**
   - Chrome will show a banner: "Add Tallinn Bus Tracker to Home screen"
   - Tap **"Install"** or **"Add to Home Screen"**
   - Or tap the menu (⋮) → **"Add to Home screen"**

4. **Use Like a Native App**
   - The app icon will appear on your home screen
   - Opens in fullscreen mode (no browser UI)
   - Works offline (with cached data)
   - Looks and feels like a native app!

### PWA Features:
✅ **No Play Store needed** - install directly from browser  
✅ **Auto-updates** - always get the latest version  
✅ **Works offline** - service worker caches the app  
✅ **Small size** - no heavy APK download  
✅ **Easy to share** - just send the URL  

---

## Option 2: Build an APK with Capacitor

If you want a **real APK file** to sideload or distribute, use Capacitor.

### Setup Capacitor:

1. **Install Capacitor**
   ```bash
   npm install @capacitor/core @capacitor/cli
   npm install @capacitor/android
   ```

2. **Initialize Capacitor**
   ```bash
   npx cap init "Tallinn Bus Tracker" "com.sandeep.bustracker" --web-dir=dist
   ```

3. **Add Android Platform**
   ```bash
   npx cap add android
   ```

4. **Build Your Web App**
   ```bash
   npm run build
   npx cap sync
   ```

5. **Open in Android Studio**
   ```bash
   npx cap open android
   ```

6. **Build APK in Android Studio**
   - Wait for Gradle sync to complete
   - Go to **Build → Build Bundle(s) / APK(s) → Build APK(s)**
   - APK will be in `android/app/build/outputs/apk/debug/app-debug.apk`

7. **Install on Your Phone**
   - Transfer the APK to your phone
   - Enable "Install from Unknown Sources"
   - Open the APK and install

### Capacitor Benefits:
✅ **Real APK file** - can be distributed  
✅ **Access to native features** - camera, GPS, etc.  
✅ **Can publish to Play Store**  
✅ **Better performance** for some features  

---

## Quick Comparison

| Feature | PWA | Capacitor APK |
|---------|-----|---------------|
| **Easy to install** | ✅ Very easy | ⚠️ Requires build setup |
| **App size** | ~500KB | ~15-30MB |
| **Updates** | Automatic | Manual |
| **Offline mode** | ✅ Yes | ✅ Yes |
| **Native features** | Limited | Full access |
| **Play Store** | ❌ No | ✅ Yes |
| **Install time** | < 10 seconds | 2-5 minutes |

---

## Recommended Approach for You:

**Use PWA** because:
1. ✅ You already have everything set up
2. ✅ No Android Studio or Java needed
3. ✅ Updates automatically when you deploy
4. ✅ Perfect for personal use
5. ✅ No app store approval needed

Just deploy to Netlify/Vercel and install from Chrome! 🚀

---

## Icons for PWA

The app needs PNG icons in two sizes. Choose one method:

### Option A: Use the Script (Easiest if you have ImageMagick)
```bash
./create-icons.sh
```
This will generate icons from `bus.svg` automatically.

### Option B: Generate Online
1. Go to https://favicon.io/favicon-converter/
2. Upload `public/bus.svg`
3. Download the generated files
4. Rename and copy:
   - `android-chrome-192x192.png` → `public/bus-icon-192.png`
   - `android-chrome-512x512.png` → `public/bus-icon-512.png`

### Option C: Use Emoji Icon (Quick Test)
Download these emoji-based icons:
1. Go to https://emojipedia.org/bus/
2. Right-click the bus emoji image → Save as
3. Use an image resizer to create 192x192 and 512x512 versions
4. Save as `public/bus-icon-192.png` and `public/bus-icon-512.png`

**Note:** The PWA will work without proper icons, but you won't get a nice app icon on your home screen.

---

## Testing PWA Locally

You can test the PWA before deploying:

1. **Build the app**
   ```bash
   npm run build
   ```

2. **Serve with HTTPS** (PWA requires HTTPS)
   ```bash
   npx serve dist -l 3000 --ssl-cert
   ```
   Or use:
   ```bash
   npx local-ssl-proxy --source 3000 --target 5173
   ```

3. **Test on your phone**
   - Connect to same WiFi
   - Access via your computer's IP: `https://192.168.x.x:3000`
   - Chrome will show install prompt

---

## Troubleshooting

### "Add to Home Screen" not showing?
- Make sure you're using HTTPS (required for PWA)
- Check manifest.json is loading (open DevTools → Application → Manifest)
- Service Worker must register (check Application → Service Workers)

### Icons not showing?
- Make sure icon files exist in `public/` folder
- Clear browser cache
- Check browser console for 404 errors

### App not updating?
- Clear app data: App Info → Storage → Clear Data
- Uninstall and reinstall from browser

---

**Need help?** Check the browser console (F12) for any errors with manifest or service worker.

