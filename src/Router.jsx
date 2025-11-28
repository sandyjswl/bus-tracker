import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom'
import HomePage from './HomePage'
import App from './App'
import ClubOccupancy from './ClubOccupancy'
import './Router.css'

function Navigation() {
  const location = useLocation()
  
  return (
    <nav className="main-nav">
      <div className="nav-container">
        <Link 
          to="/" 
          className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
        >
          🏠 Home
        </Link>
        <Link 
          to="/busStatus" 
          className={`nav-link ${location.pathname === '/busStatus' ? 'active' : ''}`}
        >
          🚌 Bus Status
        </Link>
        <Link 
          to="/clubs" 
          className={`nav-link ${location.pathname === '/clubs' ? 'active' : ''}`}
        >
          🏋️ Gyms
        </Link>
      </div>
    </nav>
  )
}

function BusStatusPage() {
  return (
    <div className="bus-status-page">
      <App />
    </div>
  )
}

function ClubsPage() {
  return (
    <div className="clubs-page">
      <ClubOccupancy />
      <footer className="footer">
        <p>Data refreshes automatically every 2 minutes</p>
        <p className="data-source">
          Data source: <a href="https://www.myfitness.ee/en/myfitness-club-occupancy/" target="_blank" rel="noopener noreferrer">myfitness.ee</a>
        </p>
      </footer>
    </div>
  )
}

function Router() {
  return (
    <BrowserRouter>
      <div className="app-wrapper">
        <Navigation />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/busStatus" element={<BusStatusPage />} />
          <Route path="/clubs" element={<ClubsPage />} />
        </Routes>
      </div>
    </BrowserRouter>
  )
}

export default Router

