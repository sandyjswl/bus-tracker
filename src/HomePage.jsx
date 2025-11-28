import { useState, useEffect } from 'react'
import './HomePage.css'

function HomePage() {
  const [selectedFilter, setSelectedFilter] = useState('office')
  const [departures, setDepartures] = useState([])
  const [gymOccupancy, setGymOccupancy] = useState(null)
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
        { id: '11612', name: 'Keskturg' },
        { id: '11611', name: 'Keskturg' },
        { id: '1326', name: 'Veerenni' },
        { id: '127', name: 'Lootsa' }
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
      
      const filteredDepartures = allDepartures.filter(d => {
        if (d.busNumber === '39' && d.destination === 'Liikuri' && d.stopName === 'Keskturg') {
          return false
        }
        return d.busNumber === '15' || d.busNumber === '39'
      })
      
      setDepartures(filteredDepartures)
      setLastUpdated(new Date())
    } catch (err) {
      console.error('Error fetching departures:', err)
    } finally {
      setLoading(false)
    }
  }

  const fetchGymOccupancy = async () => {
    try {
      const proxyUrl = 'https://corsproxy.io/?'
      const url = 'https://www.myfitness.ee/en/myfitness-club-occupancy/'
      const response = await fetch(proxyUrl + encodeURIComponent(url))
      
      if (!response.ok) return
      
      const htmlText = await response.text()
      const parser = new DOMParser()
      const doc = parser.parseFromString(htmlText, 'text/html')
      
      const clubElements = doc.querySelectorAll('ul li')
      
      for (const element of clubElements) {
        const nameElement = element.querySelector('h2')
        if (!nameElement) continue
        
        const fullName = nameElement.textContent.trim()
        const name = fullName.replace(/^##\s*/, '')
        
        if (name === 'MyFitness Ülemiste City') {
          const occupancyText = element.textContent.match(/Current occupancy\s+(\d+)%/)
          if (occupancyText && occupancyText[1]) {
            setGymOccupancy(parseInt(occupancyText[1]))
          }
          break
        }
      }
    } catch (err) {
      console.error('Error fetching gym occupancy:', err)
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
    fetchGymOccupancy()
    fetchWeather()
    
    const busInterval = setInterval(fetchDepartures, 30000)
    const gymInterval = setInterval(fetchGymOccupancy, 120000)
    const weatherInterval = setInterval(fetchWeather, 600000) // Update every 10 minutes
    
    return () => {
      clearInterval(busInterval)
      clearInterval(gymInterval)
      clearInterval(weatherInterval)
    }
  }, [])

  const getFilteredDepartures = () => {
    return departures.filter(departure => {
      const key = `${departure.busNumber}-${departure.destination}-${departure.stopName}`
      const labelMapping = {
        '39-Vana-Lõuna-Keskturg': 'office',
        '39-Liikuri-Veerenni': 'home',
        '15-Sõjamäe-Keskturg': 'gym',
        '15-Estonia-Lootsa': 'gym-home'
      }
      
      return labelMapping[key] === selectedFilter
    })
  }

  const getGymMessage = () => {
    if (gymOccupancy === null) return "Checking gym status..."
    if (gymOccupancy < 20) return `Only ${gymOccupancy}% full - Perfect time to hit the gym! 💪`
    if (gymOccupancy < 40) return `${gymOccupancy}% full - Good time to workout 👍`
    if (gymOccupancy < 70) return `${gymOccupancy}% full - Moderate crowd`
    return `${gymOccupancy}% full - It's busy, but you got this! 🔥`
  }

  const filteredDepartures = getFilteredDepartures()
  const nextBus = filteredDepartures[0]

  return (
    <div className="home-page">
      <header className="home-header">
        <p className="welcome-message">{getGreeting()}, Sandeep</p>
      </header>

      <div className="dashboard-grid">
        {/* Bus Status Card */}
        <div className="dashboard-card bus-card">
          <h2 className="card-title">Where are you going?</h2>
          
          <div className="filter-buttons-compact">
            <button 
              className={`filter-btn-compact ${selectedFilter === 'office' ? 'active' : ''}`}
              onClick={() => setSelectedFilter('office')}
            >
              💼 Office
            </button>
            <button 
              className={`filter-btn-compact ${selectedFilter === 'home' ? 'active' : ''}`}
              onClick={() => setSelectedFilter('home')}
            >
              🏠 Home
            </button>
            <button 
              className={`filter-btn-compact ${selectedFilter === 'gym' ? 'active' : ''}`}
              onClick={() => setSelectedFilter('gym')}
            >
              💪 Gym
            </button>
            <button 
              className={`filter-btn-compact ${selectedFilter === 'gym-home' ? 'active' : ''}`}
              onClick={() => setSelectedFilter('gym-home')}
            >
              🏋️ Back
            </button>
          </div>

          {loading && filteredDepartures.length === 0 ? (
            <div className="loading-state">Loading...</div>
          ) : filteredDepartures.length > 0 ? (
            <div className="bus-cards-container">
              {filteredDepartures.slice(0, 3).map((departure, index) => {
                const timeRemaining = departure.timeRemainingMinutes
                const isUrgent = timeRemaining < 5
                const isApproaching = timeRemaining < 10
                
                const getRouteColor = (busNum, dest, stopName) => {
                  const key = `${busNum}-${dest}-${stopName}`
                  const colors = {
                    '15-Estonia-Keskturg': 'route-purple',
                    '15-Sõjamäe-Keskturg': 'route-orange',
                    '15-Estonia-Lootsa': 'route-indigo',
                    '39-Vana-Lõuna-Keskturg': 'route-pink',
                    '39-Liikuri-Veerenni': 'route-teal'
                  }
                  return colors[key] || 'route-purple'
                }
                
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
                
                const routeColorClass = getRouteColor(departure.busNumber, departure.destination, departure.stopName)
                const customLabel = getCustomLabel(departure.busNumber, departure.destination, departure.stopName)
                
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
                    {customLabel && (
                      <div className={`custom-label-compact ${customLabel.color}`}>
                        <span className="label-icon">{customLabel.icon}</span>
                        <span className="label-text">{customLabel.text}</span>
                      </div>
                    )}
                    <div className="bus-card-header">
                      <span className={`bus-badge ${routeColorClass}`}>{departure.busNumber}</span>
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
            <div className="no-bus">No buses available for this route</div>
          )}
          
          <a href="/busStatus" className="view-all-link">View all departures →</a>
        </div>

        {/* Gym Occupancy Card */}
        <div className="dashboard-card gym-card">
          <h2 className="card-title">🏋️ MyFitness Ülemiste</h2>
          
          {gymOccupancy !== null ? (
            <div className="gym-info">
              <div className="occupancy-display">
                <div className="occupancy-number">{gymOccupancy}%</div>
                <div className="occupancy-label">Current Occupancy</div>
              </div>
              
              <div className="progress-bar-gym">
                <div 
                  className={`progress-fill-gym ${gymOccupancy < 30 ? 'low' : gymOccupancy < 70 ? 'medium' : 'high'}`}
                  style={{ width: `${gymOccupancy}%` }}
                ></div>
              </div>
              
              <p className="gym-message">{getGymMessage()}</p>
            </div>
          ) : (
            <div className="loading-state">Loading gym status...</div>
          )}
          
          <a href="/clubs" className="view-all-link">View all gyms →</a>
        </div>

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

