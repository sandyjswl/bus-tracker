import { useState, useEffect } from 'react'
import './ClubOccupancy.css'

function ClubOccupancy() {
  const [clubs, setClubs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [lastUpdated, setLastUpdated] = useState(null)

  const CLUB_OCCUPANCY_URL = 'https://www.myfitness.ee/en/myfitness-club-occupancy/'

  const fetchClubOccupancy = async () => {
    try {
      setLoading(true)
      setError(null)

      // Using CORS proxy - browsers block direct cross-origin requests
      // MyFitness.ee doesn't send CORS headers, so we need a proxy
      // This adds ~100-200ms latency but works reliably
      const proxyUrl = 'https://corsproxy.io/?'
      const response = await fetch(proxyUrl + encodeURIComponent(CLUB_OCCUPANCY_URL))
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      const htmlText = await response.text()
      
      // Parse the HTML
      const parser = new DOMParser()
      const doc = parser.parseFromString(htmlText, 'text/html')
      
      // Find all club sections - they are in list items
      const clubElements = doc.querySelectorAll('ul li')
      
      const clubData = []
      
      for (const element of clubElements) {
        // Get club name from h2
        const nameElement = element.querySelector('h2')
        if (!nameElement) continue
        
        const fullName = nameElement.textContent.trim()
        // Remove "## " prefix if present
        const name = fullName.replace(/^##\s*/, '')
        
        // Get occupancy percentage - look for "Current occupancy X%"
        const occupancyText = element.textContent.match(/Current occupancy\s+(\d+)%/)
        
        if (occupancyText && occupancyText[1]) {
          const percentage = parseInt(occupancyText[1])
          
          clubData.push({
            name,
            percentage,
            // Since actual numbers aren't provided, we'll just show percentage
            occupancy: null,
            capacity: null
          })
        }
      }
      
      // Filter and order clubs
      const desiredClubs = [
        'MyFitness Ülemiste City',
        'MyFitness Rävala',
        'MyFitness Kristiine',
        'MyFitness Viru',
        'MyFitness Postimaja'
      ]
      
      // Filter to only include desired clubs
      const filteredClubs = clubData.filter(club => 
        desiredClubs.includes(club.name)
      )
      
      // Sort by the desired order
      filteredClubs.sort((a, b) => {
        return desiredClubs.indexOf(a.name) - desiredClubs.indexOf(b.name)
      })
      
      setClubs(filteredClubs)
      setLastUpdated(new Date())
    } catch (err) {
      setError(err.message)
      console.error('Error fetching club occupancy:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchClubOccupancy()
    
    // Refresh every 2 minutes
    const interval = setInterval(fetchClubOccupancy, 120000)
    
    return () => clearInterval(interval)
  }, [])

  const getOccupancyLevel = (percentage) => {
    if (percentage < 30) return 'low'
    if (percentage < 70) return 'medium'
    return 'high'
  }

  return (
    <div className="club-occupancy">
      <header className="occupancy-header">
        <h2>🏋️ Club Occupancy</h2>
        {lastUpdated && (
          <div className="last-updated">
            Last updated: {lastUpdated.toLocaleTimeString()}
            {loading && <span className="updating"> (updating...)</span>}
          </div>
        )}
      </header>

      {loading && clubs.length === 0 && (
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading occupancy data...</p>
        </div>
      )}

      {error && (
        <div className="error">
          <p>⚠️ Error: {error}</p>
          <button onClick={fetchClubOccupancy} className="retry-button">
            Try Again
          </button>
        </div>
      )}

      {!loading && !error && clubs.length === 0 && (
        <div className="no-data">
          <p>No occupancy data available.</p>
        </div>
      )}

      {clubs.length > 0 && (
        <div className="table-container">
          {/* Mobile Card View */}
          <div className="mobile-cards">
            {clubs.map((club, index) => {
              const isGoodTime = club.percentage < 20
              return (
                <div key={index} className={`club-card ${getOccupancyLevel(club.percentage)}`}>
                  <div className="club-name">{club.name}</div>
                  <div className="occupancy-info">
                    <div className="occupancy-percentage">
                      {club.percentage}% Full
                    </div>
                  </div>
                  <div className="progress-bar-container">
                    <div 
                      className={`progress-bar ${getOccupancyLevel(club.percentage)}`}
                      style={{ width: `${club.percentage}%` }}
                    ></div>
                  </div>
                  {isGoodTime && (
                    <div className="good-time-message">
                      ✨ Good time to go
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {/* Desktop Table View */}
          <table className="occupancy-table">
            <thead>
              <tr>
                <th>Club Name</th>
                <th>Occupancy</th>
              </tr>
            </thead>
            <tbody>
              {clubs.map((club, index) => {
                const level = getOccupancyLevel(club.percentage)
                const isGoodTime = club.percentage < 20
                return (
                  <tr key={index} className={`occupancy-row ${level}`}>
                    <td className="club-name">{club.name}</td>
                    <td className="percentage">
                      <div className="percentage-cell">
                        <span>{club.percentage}%</span>
                        <div className="mini-progress">
                          <div 
                            className={`mini-progress-fill ${level}`}
                            style={{ width: `${club.percentage}%` }}
                          ></div>
                        </div>
                        {isGoodTime && (
                          <span className="good-time-badge">✨ Good time to go</span>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default ClubOccupancy

