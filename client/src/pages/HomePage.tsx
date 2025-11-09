import { Link } from 'react-router-dom'
import './HomePage.css'

const HomePage = () => {
  return (
    <div className="homepage">
      {/* Header */}
      <header className="header">
        <div className="logo">
          <span className="pin-icon">📍</span>
          <span className="logo-text">AR Travel Guide</span>
        </div>
        <nav className="nav">
          <Link to="/scan" className="btn-find-local">Quét Địa Danh</Link>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="hero">
        <div className="skyline">
          {/* Skyline illustration with landmarks */}
          <div className="landmarks-illustration"></div>
        </div>
        
        <h1 className="hero-title">Khám Phá Di Sản Việt Nam Qua Công Nghệ AR</h1>
        <p className="hero-subtitle">
          Bạn đã bao giờ muốn tìm hiểu về các địa danh lịch sử nhưng không biết bắt đầu từ đâu?<br/>
          AR Travel Guide giúp bạn nhận diện và khám phá các di sản văn hóa Việt Nam bằng camera của bạn.
        </p>
        
        <div className="hero-buttons">
          <Link to="/scan" className="btn-primary">Quét Địa Danh Ngay</Link>
          <a href="#how-it-works" className="btn-secondary">Cách Hoạt Động</a>
        </div>
      </section>

      {/* Features Section */}
      <section className="features">
        <div className="feature-card">
          <div className="feature-icon">�</div>
          <h3>Nhận diện địa danh bằng AI</h3>
          <p>Sử dụng camera để quét và nhận diện các địa danh lịch sử, di tích văn hóa Việt Nam một cách chính xác.</p>
          <Link to="/scan" className="learn-more">Thử ngay →</Link>
        </div>
        
        <div className="feature-card">
          <div className="feature-icon">🎥</div>
          <h3>Xem video giới thiệu</h3>
          <p>Mỗi địa danh đều có video giới thiệu chi tiết, giúp bạn hiểu rõ hơn về lịch sử và giá trị văn hóa.</p>
          <Link to="/scan" className="learn-more">Khám phá →</Link>
        </div>
        
        <div className="feature-card">
          <div className="feature-icon">�</div>
          <h3>Chat AI thông minh</h3>
          <p>Hỏi đáp với AI về địa danh được quét: lịch sử, địa chỉ, giờ mở cửa, giá vé và nhiều hơn nữa.</p>
          <Link to="/scan" className="learn-more">Trải nghiệm →</Link>
        </div>
      </section>

      {/* Main Features Section */}
      <section className="ar-section">
        <h2>🎯 Tính Năng Chính</h2>
        <p className="ar-subtitle">Khám phá các công cụ mạnh mẽ của AR Travel Guide</p>
        <div className="ar-buttons">
          <Link to="/scan" className="btn-scan">
            <span className="btn-icon">📱</span>
            <div className="btn-content">
              <strong>Quét Địa Danh</strong>
              <small>Nhận diện qua camera</small>
            </div>
          </Link>
          
          <Link to="/manage" className="btn-manage">
            <span className="btn-icon">⚙️</span>
            <div className="btn-content">
              <strong>Quản Lý Địa Danh</strong>
              <small>Thêm, sửa, xóa</small>
            </div>
          </Link>
          
          <Link to="/scan" className="btn-chat">
            <span className="btn-icon">💬</span>
            <div className="btn-content">
              <strong>Chat AI</strong>
              <small>Hỏi đáp thông minh</small>
            </div>
          </Link>
          
          <Link to="/placements" className="btn-placement">
            <span className="btn-icon">📍</span>
            <div className="btn-content">
              <strong>AR Placements</strong>
              <small>Đặt AR tại GPS</small>
            </div>
          </Link>
          
          <Link to="/nearby" className="btn-nearby">
            <span className="btn-icon">🗺️</span>
            <div className="btn-content">
              <strong>Khám Phá Gần Đây</strong>
              <small>AR quanh bạn</small>
            </div>
          </Link>
          
          <Link to="/reports" className="btn-report">
            <span className="btn-icon">🚨</span>
            <div className="btn-content">
              <strong>Báo Cáo</strong>
              <small>Quản lý reports</small>
            </div>
          </Link>
        </div>
      </section>

      {/* AR Placement Features */}
      <section className="ar-features-section">
        <h2>🌟 Tính Năng AR Placement</h2>
        <p className="section-subtitle">Đặt và khám phá nội dung AR tại vị trí thực</p>
        <div className="ar-features-grid">
          <div className="ar-feature-card">
            <div className="ar-feature-icon">📸</div>
            <h3>Đặt AR Content</h3>
            <p>Đặt nội dung AR tại vị trí GPS thực tế, người khác có thể scan và xem</p>
            <Link to="/placements" className="feature-btn">Bắt đầu →</Link>
          </div>
          
          <div className="ar-feature-card">
            <div className="ar-feature-icon">🔍</div>
            <h3>Tìm AR Gần Đây</h3>
            <p>Khám phá các AR content trong bán kính 5-10km quanh vị trí của bạn</p>
            <Link to="/nearby" className="feature-btn">Khám phá →</Link>
          </div>
          
          <div className="ar-feature-card">
            <div className="ar-feature-icon">💬</div>
            <h3>Chat với AI</h3>
            <p>Trò chuyện với AI gắn liền với mỗi AR object bạn đặt hoặc tìm thấy</p>
            <Link to="/scan" className="feature-btn">Chat ngay →</Link>
          </div>
          
          <div className="ar-feature-card">
            <div className="ar-feature-icon">📊</div>
            <h3>Báo Cáo Nội Dung</h3>
            <p>Báo cáo nội dung vi phạm, spam hoặc không phù hợp trong cộng đồng</p>
            <Link to="/reports" className="feature-btn">Xem báo cáo →</Link>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="how-it-works">
        <h2>🚀 Cách Sử Dụng</h2>
        <div className="steps">
          <div className="step">
            <div className="step-number">1</div>
            <h3>Mở Camera</h3>
            <p>Nhấn "Quét Địa Danh" và cho phép truy cập camera</p>
          </div>
          <div className="step">
            <div className="step-number">2</div>
            <h3>Quét Địa Danh</h3>
            <p>Hướng camera về phía di tích hoặc địa danh lịch sử</p>
          </div>
          <div className="step">
            <div className="step-number">3</div>
            <h3>Nhận Thông Tin</h3>
            <p>Xem thông tin, video và chat với AI về địa danh</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <p>&copy; 2025 LowKafe - AR Travel Guide. All rights reserved.</p>
      </footer>
    </div>
  )
}

export default HomePage
