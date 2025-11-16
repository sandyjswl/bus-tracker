import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [departures, setDepartures] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [lastUpdated, setLastUpdated] = useState(null)
  const [stopInfo, setStopInfo] = useState({ 
    stops: [
      { name: 'Keskturg', id: '11612' },
      { name: 'Keskturg', id: '11611' }
    ]
  })

  const parseDeparturesFromResponse = (textData, stopName) => {
    const lines = textData.trim().split('\n')
    const departures = []
    
    // Get current time in seconds since midnight
    const now = new Date()
    const currentTimeInSeconds = (now.getHours() * 3600) + (now.getMinutes() * 60) + now.getSeconds()
    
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
        { id: '11611', name: 'Keskturg' }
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
      
      // Filter for bus 15 and 39 only
      const filteredDepartures = allDepartures.filter(d => 
        d.busNumber === '15' || d.busNumber === '39'
      )
      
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
          <p className="subtitle">Real-time Departures - Bus 15 & 39</p>
          <p className="stop-id">
            Tracking: {stopInfo.stops.map(s => s.name).join(' • ')}
          </p>
        </div>
        {lastUpdated && (
          <div className="last-updated">
            Last updated: {lastUpdated.toLocaleTimeString()}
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
            <h2>Upcoming Departures</h2>
            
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

            {departures.length === 0 && (
              <p className="no-results">No upcoming departures found.</p>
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
