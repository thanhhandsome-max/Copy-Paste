import { useState, useEffect, ChangeEvent, FormEvent } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import styles from './ManagePage.module.css'

interface Landmark {
  id: number
  name: string
  description?: string
  history?: string
  address?: string
  hours?: string
  price?: string
  image_url: string
  training_images?: string[]
  folder_name?: string
  video_url?: string
}

const ManagePage = () => {
  const [landmarks, setLandmarks] = useState<Landmark[]>([])
  const [imageFiles, setImageFiles] = useState<File[]>([])
  const [previews, setPreviews] = useState<string[]>([])
  const [status, setStatus] = useState({ message: '', type: '' })
  const [loading, setLoading] = useState(false)
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    history: '',
    address: '',
    hours: '',
    price: '',
    video_url: ''
  })

  useEffect(() => {
    loadLandmarks()
  }, [])

  const loadLandmarks = async () => {
    try {
      const response = await axios.get('/api/landmarks')
      if (response.data.success) {
        setLandmarks(response.data.landmarks || [])
      }
    } catch (error) {
      console.error('Error loading landmarks:', error)
    }
  }

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const files = Array.from(e.target.files)
      setImageFiles(files)
      
      const newPreviews = files.map(file => URL.createObjectURL(file))
      setPreviews(newPreviews)
    }
  }

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    
    if (imageFiles.length === 0) {
      alert('Vui lòng chọn ít nhất 1 ảnh địa danh!')
      return
    }

    if (!formData.name) {
      alert('Vui lòng nhập tên địa danh!')
      return
    }

    setLoading(true)
    setStatus({ message: '', type: '' })

    try {
      // Create folder name
      const folderName = formData.name
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')

      // Upload all images
      const uploadedUrls: string[] = []
      for (let i = 0; i < imageFiles.length; i++) {
        const uploadFormData = new FormData()
        uploadFormData.append('image', imageFiles[i])
        uploadFormData.append('label', 'landmark')
        uploadFormData.append('folderName', folderName)

        const uploadResponse = await axios.post('/api/upload', uploadFormData)
        if (uploadResponse.data.success) {
          uploadedUrls.push(uploadResponse.data.imageUrl)
        } else {
          throw new Error(`Upload ảnh ${i + 1} thất bại`)
        }
      }

      // Save to database
      const landmarkData = {
        name: formData.name,
        description: formData.description,
        history: formData.history,
        address: formData.address,
        hours: formData.hours,
        price: formData.price,
        video_url: formData.video_url,
        image_url: uploadedUrls[0],
        training_images: uploadedUrls,
        folder_name: folderName
      }

      const saveResponse = await axios.post('/api/landmarks', landmarkData)
      
      if (saveResponse.data.success) {
        setStatus({ 
          message: `✅ Lưu địa danh thành công với ${uploadedUrls.length} ảnh training!`,
          type: 'success'
        })
        
        // Reset form
        setFormData({
          name: '',
          description: '',
          history: '',
          address: '',
          hours: '',
          price: '',
          video_url: ''
        })
        setImageFiles([])
        setPreviews([])
        loadLandmarks()
      } else {
        throw new Error(saveResponse.data.error || 'Lưu địa danh thất bại')
      }
    } catch (error: any) {
      setStatus({ message: '❌ Lỗi: ' + error.message, type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Bạn có chắc muốn xóa địa danh này?')) return
    
    try {
      const response = await axios.delete(`/api/landmarks/${id}`)
      if (response.data.success) {
        alert('✅ Xóa thành công!')
        loadLandmarks()
      } else {
        alert('❌ Lỗi: ' + response.data.error)
      }
    } catch (error: any) {
      alert('❌ Lỗi: ' + error.message)
    }
  }

  return (
    <div className={styles.container}>
      <h1>⚙️ Quản Lý Địa Danh</h1>

      <form onSubmit={handleSubmit}>
        <div className={styles.formGroup}>
          <label>📸 Ảnh Địa Danh (Upload nhiều ảnh để chính xác hơn!) *</label>
          <div className={styles.uploadBox}>
            <input
              type="file"
              accept="image/*"
              multiple
              required
              onChange={handleFileChange}
            />
            <p>📁 Click để chọn ảnh địa danh (có thể chọn nhiều ảnh)</p>
            <p style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}>
              Khuyến nghị: 10-20 ảnh với góc độ và ánh sáng khác nhau
            </p>
          </div>
          <div className={styles.previews}>
            {previews.map((preview, idx) => (
              <img key={idx} src={preview} alt={`Preview ${idx + 1}`} />
            ))}
          </div>
        </div>

        <div className={styles.formGroup}>
          <label>🏛️ Tên Địa Danh *</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            placeholder="VD: Chùa Một Cột"
            required
          />
        </div>

        <div className={styles.formGroup}>
          <label>📝 Mô Tả Ngắn</label>
          <input
            type="text"
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            placeholder="VD: Di tích lịch sử nổi tiếng ở Hà Nội"
          />
        </div>

        <div className={styles.formGroup}>
          <label>📜 Lịch Sử / Thông Tin Chi Tiết</label>
          <textarea
            name="history"
            value={formData.history}
            onChange={handleInputChange}
            placeholder="Nhập lịch sử, câu chuyện, thông tin chi tiết về địa danh..."
          />
        </div>

        <div className={styles.formGroup}>
          <label>📍 Địa Chỉ</label>
          <input
            type="text"
            name="address"
            value={formData.address}
            onChange={handleInputChange}
            placeholder="VD: Đường Ông Ích Khiêm, Ba Đình, Hà Nội"
          />
        </div>

        <div className={styles.formGroup}>
          <label>🕐 Giờ Mở Cửa</label>
          <input
            type="text"
            name="hours"
            value={formData.hours}
            onChange={handleInputChange}
            placeholder="VD: 8:00 - 17:00 hàng ngày"
          />
        </div>

        <div className={styles.formGroup}>
          <label>💵 Giá Vé</label>
          <input
            type="text"
            name="price"
            value={formData.price}
            onChange={handleInputChange}
            placeholder="VD: Miễn phí / 30.000 VNĐ"
          />
        </div>

        <div className={styles.formGroup}>
          <label>🎬 Link Video Giới Thiệu</label>
          <input
            type="url"
            name="video_url"
            value={formData.video_url}
            onChange={handleInputChange}
            placeholder="VD: https://www.youtube.com/watch?v=... hoặc link video trực tiếp .mp4"
          />
          <p style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}>
            💡 Có thể dùng link YouTube, hoặc link trực tiếp file .mp4
          </p>
        </div>

        <button type="submit" disabled={loading}>
          {loading ? '⏳ Đang lưu...' : '💾 Lưu Địa Danh'}
        </button>
      </form>

      {status.message && (
        <div className={`${styles.status} ${styles[status.type]}`}>
          {status.message}
        </div>
      )}

      <div className={styles.landmarksList}>
        <h2>📋 Danh Sách Địa Danh</h2>
        {landmarks.length === 0 ? (
          <p style={{ color: '#666', textAlign: 'center' }}>Chưa có địa danh nào</p>
        ) : (
          landmarks.map(landmark => (
            <div key={landmark.id} className={styles.landmarkCard}>
              <img src={landmark.image_url} alt={landmark.name} />
              <div className={styles.landmarkInfo}>
                <h3>{landmark.name}</h3>
                <p><strong>📁 Folder:</strong> <code>{landmark.folder_name || 'N/A'}</code></p>
                <p><strong>🖼️ Training:</strong> {landmark.training_images?.length || 0} ảnh</p>
                {landmark.video_url && (
                  <p><strong>🎬 Video:</strong> <a href={landmark.video_url} target="_blank" rel="noopener noreferrer">Xem video</a></p>
                )}
                <p><strong>📝</strong> {landmark.description || 'Không có mô tả'}</p>
                <p><strong>📍</strong> {landmark.address || 'Chưa có địa chỉ'}</p>
                <button
                  className={styles.deleteBtn}
                  onClick={() => handleDelete(landmark.id)}
                >
                  🗑️ Xóa
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <Link to="/" className={styles.backLink}>← Quay lại trang chủ</Link>
    </div>
  )
}

export default ManagePage
