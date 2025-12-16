import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [departures, setDepartures] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [lastUpdated, setLastUpdated] = useState(null)
  const [stopInfo, setStopInfo] = useState({ 
    stops: [
      { name: 'Lennusadam', id: '4557' },
      { name: 'Veerenni', id: '1326' }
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
        { id: '4557', name: 'Lennusadam' },
        { id: '1326', name: 'Veerenni' }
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
      
      // Filter for bus 73 only
      const filteredDepartures = allDepartures.filter(d => d.busNumber === '73')
      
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
          <h1>🚌 Tallinn Bus Tracker</h1>
          <p className="subtitle">Real-time Departures - Bus 73</p>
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
            <p>No departure data available for Bus 73 at the moment.</p>
            <button onClick={fetchDepartures} className="retry-button">
              Refresh
            </button>
          </div>
        )}

        {departures.length > 0 && (
          <div className="table-container">
            {/* Group departures by stop */}
            {['Lennusadam', 'Veerenni'].map(stopName => {
              const stopDepartures = departures.filter(d => d.stopName === stopName)
              if (stopDepartures.length === 0) return null
              
              return (
                <div key={stopName} className="stop-section">
                  <h2 className="stop-section-title">📍 {stopName}</h2>
                  
                  {/* Mobile Card View */}
                  <div className="mobile-cards">
                    {stopDepartures.map((departure, index) => {
                const timeRemaining = departure.timeRemainingMinutes
                const isUrgent = timeRemaining < 5
                const isApproaching = timeRemaining < 10
                
                // Get status badge based on time remaining
                const getStatusBadge = () => {
                  if (timeRemaining < 10) {
                    return <span className="approaching-badge">🚌 Approaching</span>
                  } else if (timeRemaining >= 10 && timeRemaining < 20) {
                    return <span className="soon-badge">🕐 Coming Soon</span>
                  } else {
                    return <span className="scheduled-badge">🔵 Scheduled</span>
                  }
                }
                
                // Calculate progress percentage for buses arriving in < 10 minutes
                const showProgressBar = isApproaching
                const progressPercentage = showProgressBar 
                  ? Math.max(0, Math.min(100, ((10 - timeRemaining) / 9) * 100))
                  : 0
                
                // Determine card class based on time
                let cardClass = 'departure-card-mobile'
                if (isUrgent) {
                  cardClass += ' urgent'
                } else if (isApproaching) {
                  cardClass += ' approaching'
                }
                
                return (
                  <div key={`mobile-${index}`} className={cardClass}>
                    <div className="departure-card-mobile-header">
                      <div className="departure-card-mobile-bus">
                        <span className="bus-badge route-purple">{departure.busNumber}</span>
                      </div>
                      <div className="departure-card-mobile-destination">{departure.destination}</div>
                      <span className="stop-indicator">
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
                          <span className="progress-end">📍 {departure.stopName}</span>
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
                        <th>Expected Time</th>
                        <th>Time Remaining</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stopDepartures.map((departure, index) => {
                        const isUrgent = departure.timeRemainingMinutes < 5
                        const rowClass = isUrgent ? 'urgent-bus' : (index === 0 ? 'next-bus' : '')
                        
                        return (
                          <tr key={index} className={rowClass}>
                            <td className="bus-number">
                              <span className={`bus-badge bus-${departure.busNumber}`}>{departure.busNumber}</span>
                            </td>
                            <td className="destination">{departure.destination}</td>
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
                </div>
              )
            })}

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
