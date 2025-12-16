import { useState, useEffect } from 'react'
import './HomePage.css'

function HomePage() {
  const [departures, setDepartures] = useState([])
  const [weather, setWeather] = useState(null)
  const [loading, setLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState(null)

  // Get time-based greeting
  const getGreeting = () => {
    const now = new Date()
    const estonianTime = new Date(now.toLocaleString('en-US', { timeZone: 'Europe/Tallinn' }))
    const hour = estonianTime.getHours()
    
    if (hour >= 5 && hour < 12) return 'Good morning'
    if (hour >= 12 && hour < 18) return 'Good afternoon'
    return 'Good evening'
  }

  const parseDeparturesFromResponse = (textData, stopName) => {
    const lines = textData.trim().split('\n')
    const departures = []
    
    const now = new Date()
    const estonianTime = new Date(now.toLocaleString('en-US', { timeZone: 'Europe/Tallinn' }))
    const currentTimeInSeconds = (estonianTime.getHours() * 3600) + (estonianTime.getMinutes() * 60) + estonianTime.getSeconds()
    
    for (const line of lines) {
      if (line.startsWith('Transport,') || line.startsWith('stop,')) {
        continue
      }
      
      const parts = line.split(',')
      if (parts[0] === 'bus' && parts.length >= 5) {
        const routeNum = parts[1]
        const expectedTimeInSeconds = parseInt(parts[2])
        const scheduledTimeInSeconds = parseInt(parts[3])
        const destination = parts[4]
        
        let timeRemainingSeconds = expectedTimeInSeconds - currentTimeInSeconds
        
        if (timeRemainingSeconds < 0) {
          timeRemainingSeconds += 86400
        }
        
        const timeRemainingMinutes = Math.floor(timeRemainingSeconds / 60)
        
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
      
      const timestamp = Date.now()
      const stops = [
        { id: '4557', name: 'Lennusadam' },
        { id: '1326', name: 'Veerenni' }
      ]
      
      const fetchPromises = stops.map(stop => 
        fetch(`https://transport.tallinn.ee/siri-stop-departures.php?stopid=${stop.id}&time=${timestamp}`)
          .then(response => {
            if (!response.ok) throw new Error(`Failed to fetch from ${stop.name}`)
            return response.text()
          })
          .then(textData => parseDeparturesFromResponse(textData, stop.name))
          .catch(err => {
            console.error(`Error fetching from ${stop.name}:`, err)
            return []
          })
      )
      
      const results = await Promise.all(fetchPromises)
      const allDepartures = results.flat()
      allDepartures.sort((a, b) => a.timeRemainingMinutes - b.timeRemainingMinutes)
      
      // Filter for bus 73 only
      const filteredDepartures = allDepartures.filter(d => d.busNumber === '73')
      
      setDepartures(filteredDepartures)
      setLastUpdated(new Date())
    } catch (err) {
      console.error('Error fetching departures:', err)
    } finally {
      setLoading(false)
    }
  }


  const fetchWeather = async () => {
    try {
      // Using Open-Meteo API (free, no API key needed)
      // Coordinates for Kesklinn, Tallinn: 59.4370, 24.7536
      const response = await fetch(
        'https://api.open-meteo.com/v1/forecast?latitude=59.4370&longitude=24.7536&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=Europe/Tallinn'
      )
      
      if (!response.ok) return
      
      const data = await response.json()
      
      // Weather code descriptions
      const weatherDescriptions = {
        0: { desc: 'Clear sky', icon: '☀️' },
        1: { desc: 'Mainly clear', icon: '🌤️' },
        2: { desc: 'Partly cloudy', icon: '⛅' },
        3: { desc: 'Overcast', icon: '☁️' },
        45: { desc: 'Foggy', icon: '🌫️' },
        48: { desc: 'Foggy', icon: '🌫️' },
        51: { desc: 'Light drizzle', icon: '🌦️' },
        53: { desc: 'Drizzle', icon: '🌦️' },
        55: { desc: 'Heavy drizzle', icon: '🌧️' },
        61: { desc: 'Light rain', icon: '🌧️' },
        63: { desc: 'Rain', icon: '🌧️' },
        65: { desc: 'Heavy rain', icon: '⛈️' },
        71: { desc: 'Light snow', icon: '🌨️' },
        73: { desc: 'Snow', icon: '❄️' },
        75: { desc: 'Heavy snow', icon: '❄️' },
        77: { desc: 'Snow grains', icon: '❄️' },
        80: { desc: 'Light showers', icon: '🌦️' },
        81: { desc: 'Showers', icon: '🌧️' },
        82: { desc: 'Heavy showers', icon: '⛈️' },
        85: { desc: 'Light snow showers', icon: '🌨️' },
        86: { desc: 'Snow showers', icon: '❄️' },
        95: { desc: 'Thunderstorm', icon: '⛈️' },
        96: { desc: 'Thunderstorm with hail', icon: '⛈️' },
        99: { desc: 'Thunderstorm with hail', icon: '⛈️' }
      }
      
      const weatherCode = data.current.weather_code
      const weatherInfo = weatherDescriptions[weatherCode] || { desc: 'Unknown', icon: '🌡️' }
      
      setWeather({
        temperature: Math.round(data.current.temperature_2m),
        feelsLike: Math.round(data.current.apparent_temperature),
        description: weatherInfo.desc,
        icon: weatherInfo.icon,
        windSpeed: Math.round(data.current.wind_speed_10m)
      })
    } catch (err) {
      console.error('Error fetching weather:', err)
    }
  }

  useEffect(() => {
    fetchDepartures()
    fetchWeather()
    
    const busInterval = setInterval(fetchDepartures, 30000)
    const weatherInterval = setInterval(fetchWeather, 600000) // Update every 10 minutes
    
    return () => {
      clearInterval(busInterval)
      clearInterval(weatherInterval)
    }
  }, [])

  const getFilteredDepartures = () => {
    return departures
  }


  const filteredDepartures = getFilteredDepartures()
  const nextBus = filteredDepartures[0]

  return (
    <div className="home-page">
      <header className="home-header">
        <p className="welcome-message">{getGreeting()}</p>
      </header>

      <div className="dashboard-grid">
        {/* Bus Status Cards - Separate sections for each stop */}
        {['Lennusadam', 'Veerenni'].map(stopName => {
          const stopDepartures = filteredDepartures.filter(d => d.stopName === stopName)
          
          return (
            <div key={stopName} className="dashboard-card bus-card">
              <h2 className="card-title">🚌 Bus 73 - {stopName}</h2>

              {loading && stopDepartures.length === 0 ? (
                <div className="loading-state">Loading...</div>
              ) : stopDepartures.length > 0 ? (
                <div className="bus-cards-container">
                  {stopDepartures.slice(0, 3).map((departure, index) => {
                    const timeRemaining = departure.timeRemainingMinutes
                    const isUrgent = timeRemaining < 5
                    const isApproaching = timeRemaining < 10
                    
                    let cardClass = 'bus-card-compact'
                    if (isUrgent) {
                      cardClass += ' urgent'
                    } else if (isApproaching) {
                      cardClass += ' approaching'
                    }
                    
                    const showProgressBar = isApproaching
                    const progressPercentage = showProgressBar 
                      ? Math.max(0, Math.min(100, ((10 - timeRemaining) / 9) * 100))
                      : 0
                    
                    return (
                      <div key={index} className={cardClass}>
                        <div className="bus-card-header">
                          <span className="bus-badge route-purple">{departure.busNumber}</span>
                          <span className="bus-destination-compact">{departure.destination}</span>
                        </div>
                        <div className="bus-card-time">
                          <span className="time-remaining-compact">{departure.timeRemaining}</span>
                          <span className="expected-time-compact">{departure.expectedTime}</span>
                        </div>
                        {showProgressBar && (
                          <div className="progress-bar-compact">
                            <div className="progress-fill-compact" style={{ width: `${progressPercentage}%` }}></div>
                            <div className="progress-bus-compact" style={{ left: `${progressPercentage}%` }}>
                              🚌
                            </div>
                          </div>
                        )}
                        <div className="bus-card-footer">
                          <span className="stop-badge-compact">📍 {departure.stopName}</span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div className="no-bus">No buses available for Bus 73 at {stopName}</div>
              )}
              
              <a href="/busStatus" className="view-all-link">View all departures →</a>
            </div>
          )
        })}

        {/* Weather Card */}
        <div className="dashboard-card weather-card">
          <h2 className="card-title">🌤️ Tallinn Weather</h2>
          
          {weather ? (
            <div className="weather-info">
              <div className="weather-icon-large">{weather.icon}</div>
              <div className="weather-temp">{weather.temperature}°C</div>
              <div className="weather-desc">{weather.description}</div>
              <div className="weather-details">
                <div className="weather-detail">
                  <span className="detail-icon">🌡️</span>
                  <span className="detail-text">Feels like {weather.feelsLike}°C</span>
                </div>
                <div className="weather-detail">
                  <span className="detail-icon">💨</span>
                  <span className="detail-value">{weather.windSpeed} km/h</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="loading-state">Loading weather...</div>
          )}
          
          <div className="weather-source">
            <small>Data from Open-Meteo</small>
          </div>
        </div>

        <div className="dashboard-card placeholder-card">
          <h2 className="card-title">📅 Quick Links</h2>
          <p className="coming-soon">Coming soon...</p>
        </div>
      </div>

      {lastUpdated && (
        <div className="update-time">
          Last updated: {lastUpdated.toLocaleTimeString('en-US', { 
            timeZone: 'Europe/Tallinn',
            hour: '2-digit',
            minute: '2-digit'
          })}
        </div>
      )}
    </div>
  )
}

export default HomePage

