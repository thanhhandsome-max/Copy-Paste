import { useState, useEffect } from 'react'
import axios from 'axios'
import './PlacementsPage.css'

interface Placement {
  placement_id: number
  model_name: string
  trigger_key: string
  latitude: number
  longitude: number
  device_uuid: string
  image_url?: string
  created_at: string
  transform_json?: any
}

const PlacementsPage = () => {
  const [placements, setPlacements] = useState<Placement[]>([])
  const [loading, setLoading] = useState(false)
  const [deviceUuid] = useState(() => {
    let uuid = localStorage.getItem('device_uuid')
    if (!uuid) {
      uuid = 'device-' + Math.random().toString(36).substr(2, 9)
      localStorage.setItem('device_uuid', uuid)
    }
    return uuid
  })

  const [newPlacement, setNewPlacement] = useState({
    model_id: 1,
    latitude: 21.0285,
    longitude: 105.8542,
    transform_json: {
      position: { x: 0, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 }
    }
  })

  useEffect(() => {
    loadUserPlacements()
  }, [])

  const loadUserPlacements = async () => {
    try {
      setLoading(true)
      const response = await axios.get(`http://localhost:3000/api/placements/user/${deviceUuid}`)
      if (response.data.success) {
        setPlacements(response.data.placements)
      }
    } catch (error) {
      console.error('Error loading placements:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreatePlacement = async () => {
    try {
      setLoading(true)
      const response = await axios.post('http://localhost:3000/api/placements', {
        ...newPlacement,
        device_uuid: deviceUuid
      })
      
      if (response.data.success) {
        alert('✅ Đã tạo AR placement thành công!')
        loadUserPlacements()
      }
    } catch (error) {
      console.error('Error creating placement:', error)
      alert('❌ Lỗi khi tạo placement')
    } finally {
      setLoading(false)
    }
  }

  const handleDeletePlacement = async (placementId: number) => {
    if (!confirm('Bạn có chắc muốn xóa placement này?')) return

    try {
      await axios.delete(`http://localhost:3000/api/placements/${placementId}`, {
        data: { device_uuid: deviceUuid }
      })
      alert('✅ Đã xóa placement')
      loadUserPlacements()
    } catch (error) {
      console.error('Error deleting placement:', error)
      alert('❌ Lỗi khi xóa placement')
    }
  }

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        setNewPlacement({
          ...newPlacement,
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        })
        alert(`📍 Đã lấy vị trí: ${position.coords.latitude}, ${position.coords.longitude}`)
      })
    }
  }

  return (
    <div className="placements-page">
      <header className="page-header">
        <h1>📍 AR Placements</h1>
        <p>Đặt nội dung AR tại vị trí GPS thực tế</p>
      </header>

      {/* Create Placement Form */}
      <section className="create-section">
        <h2>➕ Tạo Placement Mới</h2>
        <div className="form-grid">
          <div className="form-group">
            <label>Model ID</label>
            <input
              type="number"
              value={newPlacement.model_id}
              onChange={(e) => setNewPlacement({ ...newPlacement, model_id: parseInt(e.target.value) })}
            />
          </div>

          <div className="form-group">
            <label>Latitude (Vĩ độ)</label>
            <input
              type="number"
              step="0.000001"
              value={newPlacement.latitude}
              onChange={(e) => setNewPlacement({ ...newPlacement, latitude: parseFloat(e.target.value) })}
            />
          </div>

          <div className="form-group">
            <label>Longitude (Kinh độ)</label>
            <input
              type="number"
              step="0.000001"
              value={newPlacement.longitude}
              onChange={(e) => setNewPlacement({ ...newPlacement, longitude: parseFloat(e.target.value) })}
            />
          </div>

          <div className="form-actions">
            <button onClick={getCurrentLocation} className="btn-location">
              📍 Lấy Vị Trí Hiện Tại
            </button>
            <button onClick={handleCreatePlacement} disabled={loading} className="btn-create">
              {loading ? 'Đang tạo...' : '✅ Tạo Placement'}
            </button>
          </div>
        </div>
      </section>

      {/* User Placements List */}
      <section className="placements-list">
        <h2>📋 Placements Của Bạn ({placements.length})</h2>
        {loading ? (
          <div className="loading">Đang tải...</div>
        ) : placements.length === 0 ? (
          <div className="empty">Chưa có placement nào. Hãy tạo placement đầu tiên!</div>
        ) : (
          <div className="placements-grid">
            {placements.map((placement) => (
              <div key={placement.placement_id} className="placement-card">
                <div className="placement-header">
                  <h3>{placement.model_name || `Placement #${placement.placement_id}`}</h3>
                  <span className="trigger-key">{placement.trigger_key}</span>
                </div>
                <div className="placement-info">
                  <p>📍 {placement.latitude.toFixed(6)}, {placement.longitude.toFixed(6)}</p>
                  <p>🕒 {new Date(placement.created_at).toLocaleString('vi-VN')}</p>
                </div>
                {placement.image_url && (
                  <img src={`http://localhost:3000${placement.image_url}`} alt="Placement" className="placement-img" />
                )}
                <button 
                  onClick={() => handleDeletePlacement(placement.placement_id)} 
                  className="btn-delete"
                >
                  🗑️ Xóa
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default PlacementsPage
