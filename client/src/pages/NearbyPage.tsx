import { useState } from 'react'
import axios from 'axios'
import './NearbyPage.css'

interface Placement {
  placement_id: number
  model_name: string
  trigger_key: string
  latitude: number
  longitude: number
  distance_km: number
  image_url?: string
  created_at: string
}

const NearbyPage = () => {
  const [placements, setPlacements] = useState<Placement[]>([])
  const [loading, setLoading] = useState(false)
  const [location, setLocation] = useState({ latitude: 21.0285, longitude: 105.8542 })
  const [radius, setRadius] = useState(5)

  const handleSearch = async () => {
    try {
      setLoading(true)
      const response = await axios.get(
        `http://localhost:3000/api/placements/nearby?latitude=${location.latitude}&longitude=${location.longitude}&radius=${radius}`
      )
      
      if (response.data.success) {
        setPlacements(response.data.placements)
      }
    } catch (error) {
      console.error('Error searching nearby:', error)
      alert('❌ Lỗi khi tìm kiếm')
    } finally {
      setLoading(false)
    }
  }

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        setLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        })
        alert(`📍 Đã lấy vị trí hiện tại`)
      })
    } else {
      alert('❌ Trình duyệt không hỗ trợ GPS')
    }
  }

  return (
    <div className="nearby-page">
      <header className="page-header">
        <h1>🗺️ Khám Phá AR Gần Đây</h1>
        <p>Tìm các AR placement trong khu vực của bạn</p>
      </header>

      <section className="search-section">
        <h2>🔍 Tìm Kiếm</h2>
        <div className="search-form">
          <div className="form-row">
            <div className="form-group">
              <label>Vĩ độ (Latitude)</label>
              <input
                type="number"
                step="0.000001"
                value={location.latitude}
                onChange={(e) => setLocation({ ...location, latitude: parseFloat(e.target.value) })}
              />
            </div>

            <div className="form-group">
              <label>Kinh độ (Longitude)</label>
              <input
                type="number"
                step="0.000001"
                value={location.longitude}
                onChange={(e) => setLocation({ ...location, longitude: parseFloat(e.target.value) })}
              />
            </div>

            <div className="form-group">
              <label>Bán kính (km)</label>
              <input
                type="number"
                value={radius}
                onChange={(e) => setRadius(parseInt(e.target.value))}
                min="1"
                max="50"
              />
            </div>
          </div>

          <div className="search-actions">
            <button onClick={getCurrentLocation} className="btn-gps">
              📍 Vị Trí Hiện Tại
            </button>
            <button onClick={handleSearch} disabled={loading} className="btn-search">
              {loading ? 'Đang tìm...' : '🔍 Tìm Kiếm'}
            </button>
          </div>
        </div>
      </section>

      <section className="results-section">
        <h2>📍 Kết Quả ({placements.length})</h2>
        {loading ? (
          <div className="loading">🔄 Đang tìm kiếm...</div>
        ) : placements.length === 0 ? (
          <div className="empty">
            Không tìm thấy AR placement nào trong bán kính {radius}km
          </div>
        ) : (
          <div className="results-grid">
            {placements.map((placement) => (
              <div key={placement.placement_id} className="result-card">
                {placement.image_url && (
                  <img 
                    src={`http://localhost:3000${placement.image_url}`} 
                    alt={placement.model_name} 
                    className="result-img"
                  />
                )}
                <div className="result-content">
                  <h3>{placement.model_name || `Placement #${placement.placement_id}`}</h3>
                  <div className="result-meta">
                    <span className="distance">📏 {placement.distance_km.toFixed(2)} km</span>
                    <span className="trigger">{placement.trigger_key}</span>
                  </div>
                  <p className="coordinates">
                    📍 {placement.latitude.toFixed(6)}, {placement.longitude.toFixed(6)}
                  </p>
                  <p className="date">
                    🕒 {new Date(placement.created_at).toLocaleString('vi-VN')}
                  </p>
                  <a 
                    href={`https://www.google.com/maps?q=${placement.latitude},${placement.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-map"
                  >
                    🗺️ Mở Google Maps
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default NearbyPage
