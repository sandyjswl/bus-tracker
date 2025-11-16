# 🚀 Quick Start - Install on Android

**TL;DR:** Deploy your app → Open in Chrome on Android → Tap "Install"

---

## Step 1: Generate Icons (1 minute)

Run this if you have ImageMagick installed:
```bash
./create-icons.sh
```

Or skip it for now - the app works without custom icons!

---

## Step 2: Build the App

```bash
npm run build
```

---

## Step 3: Deploy (Choose One)

### Netlify (Easiest - Free):
```bash
# Install Netlify CLI if needed
npm install -g netlify-cli

# Deploy
npx netlify deploy --prod --dir=dist
```

You'll get a URL like: `https://your-app-name.netlify.app`

### Vercel (Also Easy - Free):
```bash
# Install Vercel CLI if needed
npm install -g vercel

# Deploy
vercel --prod
```

### GitHub Pages:
```bash
# Assuming you have a GitHub repo
npm run build
git add dist -f
git commit -m "Deploy"
git subtree push --prefix dist origin gh-pages
```

---

## Step 4: Install on Your Android Phone

1. **Open Chrome** on your Android phone
2. **Go to your deployed URL** (e.g., `https://your-app.netlify.app`)
3. **Wait 5 seconds** - Chrome will show a popup at the bottom:
   
   📱 **"Add Tallinn Bus Tracker to Home screen"**

4. **Tap "Install"** or **"Add"**

5. **Done!** 🎉 The app icon appears on your home screen

---

## Using the App

- **Tap the icon** to open (fullscreen, no browser UI)
- **Works offline** (cached by service worker)
- **Auto-updates** when you deploy new versions
- **Looks like a native app**

---

## Testing Locally Before Deploy

Want to test the PWA on your phone before deploying?

1. **Find your computer's local IP:**
   ```bash
   hostname -I | awk '{print $1}'
   # Example output: 192.168.1.100
   ```

2. **Build and serve:**
   ```bash
   npm run build
   npm run preview -- --host
   ```

3. **On your phone:**
   - Connect to same WiFi
   - Open Chrome
   - Go to: `http://192.168.1.100:4173`
   - **Note:** PWA install prompt only works with HTTPS in production

---

## That's It!

You now have a native-feeling Android app for tracking buses! 🚌

**Questions?** Check `ANDROID_APP.md` for detailed instructions and troubleshooting.

