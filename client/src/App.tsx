import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import HomePage from './pages/HomePage'
import ScanPage from './pages/ScanPage'
import ManagePage from './pages/ManagePage'
import ARDemoPage from './pages/ARDemoPage'
import PlacementsPage from './pages/PlacementsPage'
import NearbyPage from './pages/NearbyPage'
import ReportsPage from './pages/ReportsPage'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/scan" element={<ScanPage />} />
        <Route path="/manage" element={<ManagePage />} />
        <Route path="/ar-demo" element={<ARDemoPage />} />
        <Route path="/placements" element={<PlacementsPage />} />
        <Route path="/nearby" element={<NearbyPage />} />
        <Route path="/reports" element={<ReportsPage />} />
      </Routes>
    </Router>
  )
}

export default App
