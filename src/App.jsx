import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [departures, setDepartures] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [lastUpdated, setLastUpdated] = useState(null)
  const [selectedFilter, setSelectedFilter] = useState('all')
  const [stopInfo, setStopInfo] = useState({ 
    stops: [
      { name: 'Keskturg', id: '11612' },
      { name: 'Keskturg', id: '11611' },
      { name: 'Veerenni', id: '1326' },
      { name: 'Lootsa', id: '127' }
    ]
  })

  // Get time-based greeting
  const getGreeting = () => {
    const now = new Date()
    const estonianTime = new Date(now.toLocaleString('en-US', { timeZone: 'Europe/Tallinn' }))
    const hour = estonianTime.getHours()
    
    if (hour >= 5 && hour < 12) return 'Good Morning'
    if (hour >= 12 && hour < 18) return 'Good Afternoon'
    return 'Good Evening'
  }

  const parseDeparturesFromResponse = (textData, stopName) => {
    const lines = textData.trim().split('\n')
    const departures = []
    
    // Get current time in Estonian timezone (Europe/Tallinn)
    const now = new Date()
    const estonianTime = new Date(now.toLocaleString('en-US', { timeZone: 'Europe/Tallinn' }))
    const currentTimeInSeconds = (estonianTime.getHours() * 3600) + (estonianTime.getMinutes() * 60) + estonianTime.getSeconds()
    
    for (const line of lines) {
      // Skip header and stop info lines
      if (line.startsWith('Transport,') || line.startsWith('stop,')) {
        continue
      }
      
      // Parse bus departure lines: bus,RouteNum,ExpectedTime,ScheduledTime,Destination,Unknown,Code
      const parts = line.split(',')
      if (parts[0] === 'bus' && parts.length >= 5) {
        const routeNum = parts[1]
        const expectedTimeInSeconds = parseInt(parts[2])
        const scheduledTimeInSeconds = parseInt(parts[3])
        const destination = parts[4]
        
        // Calculate time remaining in seconds
        let timeRemainingSeconds = expectedTimeInSeconds - currentTimeInSeconds
        
        // Handle next day departures
        if (timeRemainingSeconds < 0) {
          timeRemainingSeconds += 86400 // Add 24 hours in seconds
        }
        
        const timeRemainingMinutes = Math.floor(timeRemainingSeconds / 60)
        
        // Format time remaining display
        let timeRemainingDisplay
        if (timeRemainingMinutes === 0) {
          timeRemainingDisplay = 'Now'
        } else if (timeRemainingMinutes < 60) {
          timeRemainingDisplay = `${timeRemainingMinutes} min`
        } else {
          const hours = Math.floor(timeRemainingMinutes / 60)
          const mins = timeRemainingMinutes % 60
          timeRemainingDisplay = `${hours}h ${mins}min`
        }
        
        // Convert expected time to HH:MM format
        const hours = Math.floor(expectedTimeInSeconds / 3600)
        const minutes = Math.floor((expectedTimeInSeconds % 3600) / 60)
        const expectedTime = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`
        
        departures.push({
          busNumber: routeNum,
          destination: destination,
          expectedTime: expectedTime,
          timeRemaining: timeRemainingDisplay,
          timeRemainingMinutes: timeRemainingMinutes,
          isRealtime: expectedTimeInSeconds !== scheduledTimeInSeconds,
          stopName: stopName
        })
      }
    }
    
    return departures
  }

  const fetchDepartures = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const timestamp = Date.now()
      const stops = [
        { id: '11612', name: 'Keskturg' },
        { id: '11611', name: 'Keskturg' },
        { id: '1326', name: 'Veerenni' },
        { id: '127', name: 'Lootsa' }
      ]
      
      // Fetch from all stops in parallel
      const fetchPromises = stops.map(stop => 
        fetch(`https://transport.tallinn.ee/siri-stop-departures.php?stopid=${stop.id}&time=${timestamp}`)
          .then(response => {
            if (!response.ok) throw new Error(`Failed to fetch from ${stop.name}`)
            return response.text()
          })
          .then(textData => parseDeparturesFromResponse(textData, stop.name))
          .catch(err => {
            console.error(`Error fetching from ${stop.name}:`, err)
            return [] // Return empty array if one stop fails
          })
      )
      
      // Wait for all fetches to complete
      const results = await Promise.all(fetchPromises)
      
      // Combine all departures from all stops
      const allDepartures = results.flat()
      
      // Sort by time remaining
      allDepartures.sort((a, b) => a.timeRemainingMinutes - b.timeRemainingMinutes)
      
      // Filter for bus 15 and 39, excluding 39-Liikuri from Keskturg
      const filteredDepartures = allDepartures.filter(d => {
        // Exclude bus 39 to Liikuri from Keskturg stop
        if (d.busNumber === '39' && d.destination === 'Liikuri' && d.stopName === 'Keskturg') {
          return false
        }
        // Include all bus 15 and 39
        return d.busNumber === '15' || d.busNumber === '39'
      })
      
      setDepartures(filteredDepartures)
      setLastUpdated(new Date())
    } catch (err) {
      setError(err.message)
      console.error('Error fetching departures:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    // Fetch immediately on mount
    fetchDepartures()
    
    // Set up interval to fetch every 30 seconds
    const interval = setInterval(fetchDepartures, 30000)
    
    // Cleanup interval on unmount
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <h1>🚌 Tallinn Bus Tracker for Sandeep</h1>
          <p className="subtitle">Real-time Departures - Bus 15 & 39</p>
          <p className="stop-id">
            Tracking: {[...new Set(stopInfo.stops.map(s => s.name))].join(' • ')}
          </p>
        </div>
        {lastUpdated && (
          <div className="last-updated">
            Last updated: {lastUpdated.toLocaleTimeString('en-US', { 
              timeZone: 'Europe/Tallinn',
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit'
            })} (Tallinn time)
            {loading && <span className="updating"> (updating...)</span>}
          </div>
        )}
      </header>

      <main className="main-content">
        {loading && departures.length === 0 && (
          <div className="loading">
            <div className="spinner"></div>
            <p>Loading departure data...</p>
          </div>
        )}

        {error && (
          <div className="error">
            <p>⚠️ Error: {error}</p>
            <button onClick={fetchDepartures} className="retry-button">
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && departures.length === 0 && (
          <div className="no-data">
            <p>No departure data available for Bus 15 or 39 at the moment.</p>
            <button onClick={fetchDepartures} className="retry-button">
              Refresh
            </button>
          </div>
        )}

        {departures.length > 0 && (
          <div className="table-container">
            {/* Greeting and Filter Section */}
            <div className="greeting-section">
              <h2 className="greeting-text">
                {getGreeting()}, Sandeep. Where are you going?
              </h2>
              <div className="filter-buttons">
                <button 
                  className={`filter-btn ${selectedFilter === 'all' ? 'active' : ''}`}
                  onClick={() => setSelectedFilter('all')}
                >
                  All Routes
                </button>
                <button 
                  className={`filter-btn ${selectedFilter === 'office' ? 'active' : ''}`}
                  onClick={() => setSelectedFilter('office')}
                >
                  💼 To Office
                </button>
                <button 
                  className={`filter-btn ${selectedFilter === 'home' ? 'active' : ''}`}
                  onClick={() => setSelectedFilter('home')}
                >
                  🏠 Office to Home
                </button>
                <button 
                  className={`filter-btn ${selectedFilter === 'gym' ? 'active' : ''}`}
                  onClick={() => setSelectedFilter('gym')}
                >
                  💪 Gym
                </button>
                <button 
                  className={`filter-btn ${selectedFilter === 'gym-home' ? 'active' : ''}`}
                  onClick={() => setSelectedFilter('gym-home')}
                >
                  🏋️ Gym to Home
                </button>
              </div>
            </div>
            
            {/* Mobile Card View */}
            <div className="mobile-cards">
              {departures.filter(departure => {
                if (selectedFilter === 'all') return true
                
                // Get the custom label for this departure
                const key = `${departure.busNumber}-${departure.destination}-${departure.stopName}`
                const labelMapping = {
                  '39-Vana-Lõuna-Keskturg': 'office',
                  '39-Liikuri-Veerenni': 'home',
                  '15-Sõjamäe-Keskturg': 'gym',
                  '15-Estonia-Lootsa': 'gym-home'
                }
                
                return labelMapping[key] === selectedFilter
              }).map((departure, index) => {
                const timeRemaining = departure.timeRemainingMinutes
                const isUrgent = timeRemaining < 5
                const isApproaching = timeRemaining < 10
                
                // Generate unique color based on bus number + destination
                const getRouteColor = (busNum, dest, stopName) => {
                  const key = `${busNum}-${dest}-${stopName}`
                  const colors = {
                    '15-Estonia-Keskturg': 'route-purple',
                    '15-Sõjamäe-Keskturg': 'route-orange',
                    '15-Estonia-Lootsa': 'route-indigo',
                    '39-Vana-Lõuna-Keskturg': 'route-pink',
                    '39-Liikuri-Veerenni': 'route-teal'
                    // 39-Liikuri-Keskturg removed (filtered out)
                  }
                  return colors[key] || 'route-purple'
                }
                
                // Get status badge based on time remaining
                const getStatusBadge = () => {
                  if (timeRemaining < 10) {
                    // Less than 10 minutes - show as "Approaching"
                    return <span className="approaching-badge">🚌 Approaching</span>
                  } else if (timeRemaining >= 10 && timeRemaining < 20) {
                    // Between 10-20 minutes - show as "Coming Soon"
                    return <span className="soon-badge">🕐 Coming Soon</span>
                  } else {
                    // More than 20 minutes - show scheduled
                    return <span className="scheduled-badge">🔵 Scheduled</span>
                  }
                }
                
                // Calculate progress percentage for buses arriving in < 10 minutes
                // 10 min = 0%, 1 min = 100%
                const showProgressBar = isApproaching
                const progressPercentage = showProgressBar 
                  ? Math.max(0, Math.min(100, ((10 - timeRemaining) / 9) * 100))
                  : 0
                
                const routeColorClass = getRouteColor(departure.busNumber, departure.destination, departure.stopName)
                
                // Determine card class based on time and stop
                let cardClass = 'departure-card-mobile'
                if (isUrgent) {
                  cardClass += ' urgent'
                } else if (isApproaching) {
                  cardClass += ' approaching'
                }
                
                // Add stop-specific class for styling
                let stopClass = 'stop-keskturg'
                if (departure.stopName === 'Veerenni') stopClass = 'stop-veerenni'
                if (departure.stopName === 'Lootsa') stopClass = 'stop-lootsa'
                cardClass += ` ${stopClass}`
                
                // Get custom label based on route
                const getCustomLabel = (busNum, dest, stopName) => {
                  const key = `${busNum}-${dest}-${stopName}`
                  const labels = {
                    '39-Vana-Lõuna-Keskturg': { text: 'To Office', icon: '💼', color: 'office' },
                    '39-Liikuri-Veerenni': { text: 'Office to Home', icon: '🏠', color: 'home' },
                    '15-Sõjamäe-Keskturg': { text: 'Gym', icon: '💪', color: 'gym' },
                    '15-Estonia-Lootsa': { text: 'Gym to Home', icon: '🏋️', color: 'gym-home' }
                  }
                  return labels[key] || null
                }
                
                const customLabel = getCustomLabel(departure.busNumber, departure.destination, departure.stopName)
                
                return (
                  <div key={`mobile-${index}`} className={cardClass}>
                    {customLabel && (
                      <div className={`custom-label ${customLabel.color}`}>
                        <span className="label-icon">{customLabel.icon}</span>
                        <span className="label-text">{customLabel.text}</span>
                      </div>
                    )}
                    <div className="departure-card-mobile-header">
                      <div className="departure-card-mobile-bus">
                        <span className={`bus-badge ${routeColorClass}`}>{departure.busNumber}</span>
                      </div>
                      <div className="departure-card-mobile-destination">{departure.destination}</div>
                      <span className={`stop-indicator ${stopClass}`}>
                        📍 {departure.stopName}
                      </span>
                    </div>
                    
                    <div className="departure-card-mobile-time">
                      <div className="departure-card-mobile-time-remaining">
                        {departure.timeRemaining}
                      </div>
                      <div className="departure-card-mobile-expected">
                        {departure.expectedTime}
                      </div>
                    </div>
                    
                    {/* Progress Bar - Only show for buses arriving in < 10 minutes */}
                    {showProgressBar && (
                      <div className="progress-container">
                        <div className="progress-bar">
                          <div className="progress-fill" style={{ width: `${progressPercentage}%` }}></div>
                          <div className="progress-bus" style={{ left: `${progressPercentage}%` }}>
                            🚌
                          </div>
                        </div>
                        <div className="progress-labels">
                          <span className="progress-start">Start</span>
                          <span className="progress-end">📍 Keskturg</span>
                        </div>
                      </div>
                    )}
                    
                    <div className="departure-card-mobile-footer">
                      <div className="departure-card-mobile-stop">{departure.stopName}</div>
                      <div className="departure-card-mobile-status">
                        {getStatusBadge()}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
            
            {/* Desktop Table View */}
            <table className="departures-table">
              <thead>
                <tr>
                  <th>Bus</th>
                  <th>Destination</th>
                  <th>Stop</th>
                  <th>Expected Time</th>
                  <th>Time Remaining</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {departures.map((departure, index) => {
                  const isUrgent = departure.timeRemainingMinutes < 5
                  const rowClass = isUrgent ? 'urgent-bus' : (index === 0 ? 'next-bus' : '')
                  
                  return (
                    <tr key={index} className={rowClass}>
                      <td className="bus-number">
                        <span className={`bus-badge bus-${departure.busNumber}`}>{departure.busNumber}</span>
                      </td>
                      <td className="destination">{departure.destination}</td>
                      <td className="stop-name">{departure.stopName}</td>
                      <td className="expected-time">{departure.expectedTime}</td>
                      <td className="time-remaining">
                        <strong className={isUrgent ? 'urgent-time' : ''}>{departure.timeRemaining}</strong>
                      </td>
                      <td className="status">
                        {departure.isRealtime ? (
                          <span className="realtime-badge">🟢 Live</span>
                        ) : (
                          <span className="scheduled-badge">🔵 Scheduled</span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>

            {departures.filter(departure => {
              if (selectedFilter === 'all') return true
              const key = `${departure.busNumber}-${departure.destination}-${departure.stopName}`
              const labelMapping = {
                '39-Vana-Lõuna-Keskturg': 'office',
                '39-Liikuri-Veerenni': 'home',
                '15-Sõjamäe-Keskturg': 'gym',
                '15-Estonia-Lootsa': 'gym-home'
              }
              return labelMapping[key] === selectedFilter
            }).length === 0 && (
              <p className="no-results">No departures found for this filter. Try selecting a different route.</p>
            )}
          </div>
        )}
      </main>

      <footer className="footer">
        <p>Data refreshes automatically every 30 seconds</p>
        <p className="data-source">
          Data source: <a href="https://transport.tallinn.ee" target="_blank" rel="noopener noreferrer">transport.tallinn.ee</a>
        </p>
      </footer>
    </div>
  )
}

export default App
