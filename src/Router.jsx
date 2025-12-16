import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom'
import HomePage from './HomePage'
import App from './App'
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

function Router() {
  return (
    <BrowserRouter>
      <div className="app-wrapper">
        <Navigation />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/busStatus" element={<BusStatusPage />} />
        </Routes>
      </div>
    </BrowserRouter>
  )
}

export default Router

