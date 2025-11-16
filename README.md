# 🚌 Tallinn Bus Tracker

A real-time bus departure tracker for Tallinn's public transport system, tracking **Route 15** and **Route 39** at multiple stops. The app automatically refreshes every 30 seconds to show the latest departure information in a clean table format.

**Tracked Stops:**
- **Keskturg** (Stop ID: 11612) - Bus 15 (to Estonia) & Bus 39 (to Vana-Lõuna)
- **Keskturg** (Stop ID: 11611) - Bus 15 (to Sõjamäe) - opposite direction

## Features

- ✅ **Real-time bus departure information** from Tallinn transport API
- ✅ **Auto-refresh every 30 seconds** to keep data current
- ✅ **Clean table layout** displaying all departure information
- ✅ **Live data indicators** showing realtime vs scheduled departures
- ✅ **Time remaining calculations** (e.g., "18 min", "Now")
- ✅ **Expected departure times** in HH:MM format
- ✅ **Responsive design** for all devices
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
  - 11612 (Keskturg) - Bus 15 (to Estonia) & Bus 39 (to Vana-Lõuna)
  - 11611 (Keskturg) - Bus 15 (to Sõjamäe) - opposite direction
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
| 15 | Estonia | Keskturg | 13:22 | 18 min | 🟢 Live |
| 15 | Sõjamäe | Keskturg | 13:41 | 37 min | 🔵 Scheduled |

## Features in Detail

### Color-Coded Bus Routes
- **Bus 15**: Purple gradient badge
- **Bus 39**: Pink gradient badge

### Real-time Status
- 🟢 **Live**: Real-time GPS data
- 🔵 **Scheduled**: Timetable data

### Urgent Departure Alert
- Buses arriving in **less than 5 minutes** are highlighted with:
  - 🟢 Green row background with subtle pulse animation
  - **Extra bold** time remaining text
  - Darker green text color for emphasis
- Makes it easy to spot buses you need to rush for!

### Responsive Design
- Desktop: Full table view
- Mobile: Stacked card view

### Auto-Refresh
- Updates every 30 seconds automatically
- Shows last update time
- Loading indicator during refresh

## Contributing

Feel free to submit issues and enhancement requests!

## License

MIT
