import { useState, useEffect } from 'react'
import axios from 'axios'
import './ReportsPage.css'

interface Report {
  report_id: number
  placement_id: number
  reason_code: string
  notes?: string
  created_at: string
  report_count?: number
}

const ReportsPage = () => {
  const [reports, setReports] = useState<Report[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadMostReported()
  }, [])

  const loadMostReported = async () => {
    try {
      setLoading(true)
      const response = await axios.get('http://localhost:3000/api/reports/most-reported?limit=20')
      if (response.data.success) {
        setReports(response.data.placements)
      }
    } catch (error) {
      console.error('Error loading reports:', error)
    } finally {
      setLoading(false)
    }
  }

  const getReasonText = (code: string) => {
    const reasons: {[key: string]: string} = {
      'spam': '🚫 Spam',
      'inappropriate': '⚠️ Nội dung không phù hợp',
      'offensive': '😡 Xúc phạm',
      'misleading': '❌ Thông tin sai lệch',
      'other': '📝 Lý do khác'
    }
    return reasons[code] || code
  }

  return (
    <div className="reports-page">
      <header className="page-header">
        <h1>🚨 Báo Cáo Nội Dung</h1>
        <p>Quản lý các báo cáo vi phạm từ cộng đồng</p>
      </header>

      <section className="stats-section">
        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <div className="stat-info">
            <h3>{reports.length}</h3>
            <p>Placements bị báo cáo</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">🚨</div>
          <div className="stat-info">
            <h3>{reports.reduce((sum, r) => sum + (r.report_count || 0), 0)}</h3>
            <p>Tổng số báo cáo</p>
          </div>
        </div>
      </section>

      <section className="reports-list">
        <h2>📋 Placements Bị Báo Cáo Nhiều Nhất</h2>
        {loading ? (
          <div className="loading">Đang tải...</div>
        ) : reports.length === 0 ? (
          <div className="empty">Không có báo cáo nào</div>
        ) : (
          <div className="reports-table">
            <table>
              <thead>
                <tr>
                  <th>Placement ID</th>
                  <th>Số báo cáo</th>
                  <th>Lý do</th>
                  <th>Ghi chú</th>
                  <th>Thời gian</th>
                </tr>
              </thead>
              <tbody>
                {reports.map((report) => (
                  <tr key={report.report_id}>
                    <td className="id-cell">#{report.placement_id}</td>
                    <td className="count-cell">
                      <span className="count-badge">{report.report_count || 1}</span>
                    </td>
                    <td className="reason-cell">{getReasonText(report.reason_code)}</td>
                    <td className="notes-cell">{report.notes || '-'}</td>
                    <td className="date-cell">
                      {new Date(report.created_at).toLocaleString('vi-VN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="info-section">
        <h2>ℹ️ Hướng Dẫn Báo Cáo</h2>
        <div className="info-grid">
          <div className="info-card">
            <h3>🚫 Spam</h3>
            <p>Nội dung lặp lại, quảng cáo không mong muốn</p>
          </div>
          <div className="info-card">
            <h3>⚠️ Không phù hợp</h3>
            <p>Nội dung không phù hợp với cộng đồng</p>
          </div>
          <div className="info-card">
            <h3>😡 Xúc phạm</h3>
            <p>Nội dung có tính chất xúc phạm, phân biệt</p>
          </div>
          <div className="info-card">
            <h3>❌ Sai lệch</h3>
            <p>Thông tin không chính xác, gây hiểu lầm</p>
          </div>
        </div>
      </section>
    </div>
  )
}

export default ReportsPage
