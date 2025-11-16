# 🚌 Tallinn Bus Tracker

A real-time bus departure tracker for Tallinn's public transport system, tracking **Route 15** and **Route 39** at multiple stops. The app automatically refreshes every 30 seconds to show the latest departure information in a clean table format.

**Tracked Stops:**
- **Keskturg** (Stop ID: 11612) - Bus 15 (to Estonia) & Bus 39 (to Vana-Lõuna only)
- **Keskturg** (Stop ID: 11611) - Bus 15 (to Sõjamäe) - opposite direction
- **Veerenni** (Stop ID: 1326) - Bus 39 (to Liikuri only)
- **Lootsa** (Stop ID: 127) - Bus 15 (to Estonia)

## Features

- ✅ **Real-time bus departure information** from Tallinn transport API
- ✅ **Auto-refresh every 30 seconds** to keep data current
- ✅ **Estonian timezone (Europe/Tallinn)** - All times displayed in Tallinn local time
- ✅ **Clean table layout** displaying all departure information
- ✅ **Live data indicators** showing realtime vs scheduled departures
- ✅ **Time remaining calculations** (e.g., "18 min", "Now")
- ✅ **Expected departure times** in HH:MM format
- ✅ **Fully responsive design** - beautiful on desktop, tablet, and mobile
- ✅ **Stop visual differentiation** - color-coded accents for each stop location
- ✅ **Custom route labels** - personalized labels for frequent routes (To Office, To Home, Gym)
- ✅ **Error handling** with retry functionality
- ✅ **Simple architecture** - frontend only, no backend needed!
- ✅ **Urgent departure highlighting** - buses arriving in <5 minutes highlighted in green with bold text

## Tech Stack

- **Frontend**: React 18 + Vite
- **Styling**: CSS3 with modern animations
- **Data Source**: Direct API calls to Tallinn transport system

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

### Running the Application

Simply start the development server:

```bash
npm run dev
```

The app will open at `http://localhost:3000`

That's it! No backend server needed. 🎉

### Building for Production

```bash
npm run build
```

The built files will be in the `dist` folder, ready to deploy to any static hosting service (Netlify, Vercel, GitHub Pages, etc.).

## Data Source

The app fetches **real-time data** directly from the Tallinn transport SIRI API:
- **API Endpoint**: `https://transport.tallinn.ee/siri-stop-departures.php`
- **Stops Tracked**: 
  - 11612 (Keskturg) - Bus 15 (to Estonia) & Bus 39 (to Vana-Lõuna only)
  - 11611 (Keskturg) - Bus 15 (to Sõjamäe) - opposite direction
  - 1326 (Veerenni) - Bus 39 (to Liikuri only)
  - 127 (Lootsa) - Bus 15 (to Estonia)
  
Note: Bus 39 to Liikuri from Keskturg is filtered out (only shown from Veerenni)
- **Data Format**: CSV-like response with real-time departure information
- **Parallel Fetching**: Fetches from multiple stops simultaneously for better performance

The frontend parses this data and provides:
- Bus numbers
- Destinations
- Expected departure times
- Time remaining calculations
- Real-time vs scheduled status

## How It Works

1. **Frontend** (`src/App.jsx`):
   - Fetches data directly from the Tallinn transport API every 30 seconds
   - Parses the CSV-like response
   - Calculates time remaining for each departure
   - Displays departure information in an attractive table
   - Shows loading states and handles errors gracefully

2. **No Backend Required**:
   - All data fetching happens in the browser
   - Simpler deployment - just static files
   - Easier to maintain

## Project Structure

```
bus-tracker/
├── src/
│   ├── App.jsx          # Main component with data fetching & parsing
│   ├── App.css          # Component styles & table layout
│   ├── main.jsx         # React entry point
│   └── index.css        # Global styles
├── index.html           # HTML template
├── vite.config.js       # Vite configuration
├── package.json         # Dependencies and scripts
└── README.md           # This file
```

## Deployment

Since this is a pure frontend app, you can deploy it to:

### Netlify
```bash
npm run build
# Drag and drop the 'dist' folder to Netlify
```

### Vercel
```bash
npm run build
vercel --prod
```

### GitHub Pages
```bash
npm run build
# Push the dist folder to gh-pages branch
```

## Configuration

To track different buses or stops, edit `src/App.jsx`:

```javascript
// Change stops being tracked (in fetchDepartures function)
const stops = [
  { id: '11612', name: 'Keskturg' },
  { id: '11611', name: 'Keskturg' }, // Opposite direction at same location
  // Add more stops here
]

// Change bus filter
const filteredDepartures = allDepartures.filter(d => 
  d.busNumber === '15' || d.busNumber === '39' // Your bus numbers
)
```

You can find stop IDs by inspecting the Tallinn transport website: https://transport.tallinn.ee

## Sample Output

The app displays a table with:

| Bus | Destination | Stop | Expected Time | Time Remaining | Status |
|-----|-------------|------|---------------|----------------|--------|
| 15 | Sõjamäe | Keskturg | 13:06 | 1 min | 🟢 Live |
| 39 | Vana-Lõuna | Keskturg | 13:08 | 2 min | 🟢 Live |
| 39 | Liikuri | Veerenni | 13:15 | 12 min | 🕐 Coming Soon |
| 15 | Estonia | Keskturg | 13:22 | 18 min | 🟢 Live |

## Features in Detail

### Color-Coded Bus Routes
Different colors for each route and destination combination (mobile view):
- **Bus 15 → Estonia** (Keskturg): Purple gradient 💜
- **Bus 15 → Sõjamäe** (Keskturg): Orange gradient 🧡
- **Bus 39 → Vana-Lõuna** (Keskturg): Pink gradient 💗
- **Bus 39 → Liikuri** (Veerenni): Teal gradient 💚

Consistent across all screen sizes with responsive grid layout.

### Visual Progress Indicator (Mobile)
- Progress bar **only appears for buses arriving in less than 10 minutes**
- Animated bus emoji 🚌 moves along the bar showing journey progress
- **10 minutes remaining** → Bus at start (0%)
- **1 minute remaining** → Bus at stop (100%)
- Progress bar turns green for urgent departures (< 5 min)
- Smooth transitions as time updates every 30 seconds

### Dynamic Status Indicators (Mobile)
Status badges change based on how soon the bus is arriving:
- **< 10 minutes**: 🚌 **Approaching** (green badge with gradient)
  - Card background turns light green
- **10-20 minutes**: 🕐 **Coming Soon** (orange badge)
- **> 20 minutes**: 🔵 **Scheduled** (blue badge)

All views show consistent card-based design with the same visual indicators and color coding.

### Visual Urgency Indicators
All cards (mobile, tablet, desktop):
- **< 5 minutes** (Urgent): Darker green gradient with pulse animation
- **5-10 minutes** (Approaching): Light green gradient background
- **> 10 minutes**: Standard white background with stop-specific accent colors

Consistent visual language across all devices.

### Responsive Design
Beautiful card-based layout across all devices:
- **Desktop (> 1024px)**: 3-column grid of cards
- **Tablet (641-1024px)**: 2-column grid of cards
- **Mobile (< 640px)**: Single column of cards

Each card features:
  - Large, touch-friendly cards
  - Prominent time remaining display
  - **Custom route labels** for personal routes:
    - 💼 **To Office**: Bus 39 → Vana-Lõuna (Keskturg) - Blue badge
    - 🏠 **Office to Home**: Bus 39 → Liikuri (Veerenni) - Orange badge
    - 💪 **Gym**: Bus 15 → Sõjamäe (Keskturg) - Red badge
    - 🏋️ **Gym to Home**: Bus 15 → Estonia (Lootsa) - Purple badge
  - **Visual progress bar** showing bus journey progress with animated bus emoji
  - **Color-coded route badges** - different colors for each bus/destination combo
    - Bus 15 → Estonia: Purple 💜
    - Bus 15 → Sõjamäe: Orange 🧡
    - Bus 39 → Vana-Lõuna: Pink 💗
  - **Stop differentiation** with visual indicators:
    - 📍 **Keskturg**: Blue accent border & badge, subtle blue background tint
    - 📍 **Veerenni**: Teal accent border & badge, subtle teal background tint
    - 📍 **Lootsa**: Purple accent border & badge, subtle purple background tint
  - Easy-to-read destination and bus numbers with proper spacing
  - Swipe-friendly spacing
  - Smooth animations
  - Urgent departures highlighted with green gradient background

### Auto-Refresh
- Updates every 30 seconds automatically
- Shows last update time in **Tallinn timezone** (Europe/Tallinn)
- Loading indicator during refresh
- Accurate time calculations regardless of your location

## 📲 Install as Android App

This app is a **Progressive Web App (PWA)** and can be installed on your Android phone!

### Quick Install Steps:
1. **Deploy** the app to Netlify/Vercel (see deployment section above)
2. **Open** the URL in Chrome on your Android phone
3. **Tap "Add to Home Screen"** when prompted
4. **Enjoy** - works like a native app!

### PWA Features:
✅ Works offline | ✅ Fullscreen mode | ✅ Home screen icon | ✅ Auto-updates

**📖 Full guide:** See `QUICK_START.md` for step-by-step instructions  
**🔧 Advanced:** See `ANDROID_APP.md` for building a real APK with Capacitor

---

## Contributing

Feel free to submit issues and enhancement requests!

## License

MIT

---

**Built with ❤️ for Sandeep's daily commute in Tallinn** 🚌🇪🇪
