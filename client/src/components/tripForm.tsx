// File: TripForm.jsx (Styled Version)
"use client"
import React, { useState } from "react"
// Import cost constraints to estimate price levels (Giữ nguyên)
// import COST_CONSTRAINTS from './cost_constraints_by_tag.json' 

type PlanResult = any

const PREF_OPTIONS = [
    { key: "food", label: "Ẩm thực & Nhà hàng" },
    { key: "culture", label: "Văn hóa & Tham quan" },
    { key: "nature", label: "Thiên nhiên & Công viên" },
    { key: "nightlife", label: "Cuộc sống về đêm" },
    { key: "shopping", label: "Mua sắm & Thời trang" },
    { key: "museums", label: "Bảo tàng" },
    { key: "accommodation", label: "Chỗ ở / Khách sạn" },
];


export default function TripForm() {
    const [city, setCity] = useState("")
    const [startDate, setStartDate] = useState("")
    const [endDate, setEndDate] = useState("")
    const [budget, setBudget] = useState(500000)
    const [budgetCurrency, setBudgetCurrency] = useState<'VND' | 'USD'>('VND')
    const [prefs, setPrefs] = useState<string[]>(["food", "culture"])
    const [loading, setLoading] = useState(false)
    const [itinerary, setItinerary] = useState<any | null>(null)
    const [error, setError] = useState<string | null>(null)

    function togglePref(key: string) {
        setPrefs((p) => (p.includes(key) ? p.filter((x) => x !== key) : [...p, key]))
    }

    // Tính toán số ngày dựa trên start/end date
    const s = new Date(startDate)
    const end = new Date(endDate)
    const msPerDay = 24 * 60 * 60 * 1000
    const diff = isNaN(s.getTime()) || isNaN(end.getTime()) ? 0 : Math.floor((end.getTime() - s.getTime()) / msPerDay) + 1
    const ndays = Math.max(1, diff)

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        setError(null)
        setItinerary(null)
        if (!city || !startDate || !endDate) {
            setError("Vui lòng nhập thành phố và ngày đi/đến")
            return
        }
        setLoading(true)
        try {
            // Map local preference keys to search keywords that match our Overpass query builder
            const PREF_MAP: Record<string, string[]> = {
                food: ["nhà hàng", "quán ăn", "ăn uống"],
                culture: ["bảo tàng", "di tích", "văn hóa", "attraction"],
                nature: ["công viên", "vườn", "natur"],
                nightlife: ["bar", "pub", "club"],
                shopping: ["chợ", "shopping", "mall", "thoi trang"],
                museums: ["bảo tàng"],
                accommodation: ["khach san", "khách sạn", "hotel", "motel", "hostel"],
            }

            const mappedPrefs = prefs.flatMap((p) => PREF_MAP[p] || [p])

            // Directly request itinerary generation — itinerary API will fetch POIs internally
            const itResp = await fetch('/api/itinerary', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ city, preferences: mappedPrefs, days: ndays, budget, budget_currency: budgetCurrency }),
            })
            if (!itResp.ok) {
                const txt = await itResp.text()
                throw new Error(`Itinerary error: ${txt}`)
            }
            const itData = await itResp.json()
            if (itData?.ok && itData.summary) setItinerary(itData.summary)
            else throw new Error(itData?.error || 'Không có lịch trình trả về')
            // fetch weather for the trip dates and city
            try {
                const wResp = await fetch('/api/weather', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ city, startDate, endDate })
                })
                if (wResp.ok) {
                    const wData = await wResp.json()
                    if (wData?.ok && wData.summary) {
                        // keep weather inside itinerary state for rendering
                        setItinerary((prev: any) => ({ ...(prev || {}), weather: wData.summary }))
                    }
                }
            } catch (e) {
                console.warn('Weather fetch error', e)
            }
        } catch (err: any) {
            setError(err?.message || String(err))
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="trip-container">
            <form onSubmit={handleSubmit} className="trip-form">

                {/* 1. THÔNG TIN CHUNG */}
                <div className="form-group">
                    <label>Thành phố / điểm đến</label>
                    <input className="input" value={city} onChange={(e) => setCity(e.target.value)} placeholder="Ví dụ: Hà Nội, Việt Nam" required />
                </div>

                <div className="form-row">
                    <div className="form-col">
                        <label>Ngày bắt đầu</label>
                        <input className="input" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
                        <small className="days-display">Số ngày: {ndays}</small>
                    </div>
                    <div className="form-col">
                        <label>Ngày kết thúc</label>
                        <input className="input" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
                    </div>
                    <div className="form-col">
                        <label>Ngân sách</label>
                        <div style={{ display: 'flex', gap: 8 }}>
                            <input className="input" type="number" value={budget} onChange={(e) => setBudget(Number(e.target.value))} placeholder="Tổng ngân sách chuyến đi" required />
                            <select value={budgetCurrency} onChange={(e) => setBudgetCurrency(e.target.value as any)} className="input currency-select">
                                <option value="VND">VND</option>
                                <option value="USD">USD</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* 2. SỞ THÍCH */}
                <fieldset className="fieldset">
                    <legend className="field-legend">Chọn Sở thích du lịch (Giúp AI cá nhân hóa)</legend>
                    <div className="prefs">
                        {PREF_OPTIONS.map((opt) => (
                            <label key={opt.key} className={`pref-chip ${prefs.includes(opt.key) ? "active" : ""}`}>
                                <input type="checkbox" checked={prefs.includes(opt.key)} onChange={() => togglePref(opt.key)} style={{ display: "none" }} />
                                {opt.label}
                            </label>
                        ))}
                    </div>
                </fieldset>

                {/* 3. HÀNH ĐỘNG */}
                <div className="actions">
                    <button className="btn btn-primary" type="submit" disabled={loading}>
                        {loading ? "Đang tạo kế hoạch..." : "Tạo kế hoạch một chạm"}
                    </button>
                    <button
                        className="btn btn-ghost"
                        type="button"
                        onClick={() => {
                            setCity(""); setStartDate(""); setEndDate(""); setBudget(500000); setBudgetCurrency('VND');
                            setPrefs(["food", "culture"]); setItinerary(null); setError(null);
                        }}
                    >
                        Đặt lại
                    </button>
                </div>
            </form>

            {error && <div className="error">{error}</div>}

            {/* 4. HIỂN THỊ LỊCH TRÌNH */}
            {itinerary && (
                <div className="itinerary-results">
                    <h2>📅 Lịch trình Tối ưu: {itinerary.city}</h2>
                    <div className="summary-box">
                        <p>Thời lượng: <strong>{itinerary.days} ngày</strong></p>
                        <p>Ngân sách ban đầu: <strong>{itinerary.total_budget_formatted}</strong></p>
                        <p>Tổng chi tiêu ước tính: <strong className="total-cost">{itinerary.total_itinerary_cost_formatted}</strong></p>
                        <p>Ngân sách Hoạt động mỗi ngày: <strong className="daily-budget">{itinerary.daily_budget_for_activities_formatted}</strong></p>
                    </div>

                    {itinerary.hotel && (
                        <div className="hotel-info">
                            Khách sạn: <strong>{itinerary.hotel.poi?.name || 'Đã chọn'}</strong> — Tổng: {itinerary.hotel.total_formatted} ({itinerary.hotel.per_night_formatted}/đêm)
                        </div>
                    )}
                    {itinerary.hotel_unaffordable && (
                        <div className="warning">Lưu ý: Không tìm thấy chỗ ở phù hợp ngân sách! Lịch trình không bao gồm chi phí khách sạn.</div>
                    )}
                    {itinerary.weather && (
                        <div className={`weather-banner ${itinerary.weather.has_bad ? 'bad' : 'good'}`}>
                            <h3>{itinerary.weather.has_bad ? '⚠️ Cảnh báo: Thời tiết xấu trong chuyến đi' : '🌤️ Thời tiết dự báo tốt cho chuyến đi!'}</h3>
                            <p style={{ marginTop: 6 }}>{itinerary.city} — {startDate} → {endDate}</p>
                            <div className="weather-days">
                                {itinerary.weather.days.map((d: any) => (
                                    <div key={d.date} className="weather-day">
                                        <span className="w-date">{d.date}</span>
                                        <span className="w-icon">{d.icon}</span>
                                        <span className="w-label">{d.label}</span>
                                        <span className="w-temp">{Math.round(d.temp_min)}°C / {Math.round(d.temp_max)}°C</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="days-schedule">
                        {itinerary.itinerary.map((d: any) => (
                            <div key={d.day} className="day-card">
                                <h4>Ngày {d.day} <span className="daily-spend">Chi tiêu HĐ: {d.budget_used_formatted}</span></h4>
                                <ul>
                                    {d.items.map((it: any, idx: number) => (
                                        <li key={idx}>
                                            <span className={`role-tag ${it.role.split('/')[0]}`}>{it.role}</span>
                                            <span className="time">{it.time}</span>
                                            <span className="poi-name">{it.poi?.name || it.poi?.id}</span>
                                            <span className="cost">{it.cost_formatted}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* CSS Đẹp - Tích hợp trực tiếp */}
            <style jsx global>{`
  /* === NỀN CHUNG - ĐỘNG & ĐẸP === */
  body {
    margin: 0;
    padding: 0;
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    background: linear-gradient(-45deg, #e0f2fe, #c3dafe, #e0e7ff, #c7d2fe);
    background-size: 400% 400%;
    animation: gradientShift 15s ease infinite;
    min-height: 100vh;
    color: #1a202c;
  }

  @keyframes gradientShift {
    0% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
  }

  /* === CONTAINER CHÍNH === */
  .trip-container {
    max-width: 1000px;
    margin: 60px auto;
    padding: 35px;
    background: rgba(255, 255, 255, 0.92);
    backdrop-filter: blur(12px);
    border-radius: 24px;
    box-shadow: 
      0 20px 40px rgba(0, 0, 0, 0.08),
      0 0 0 1px rgba(255, 255, 255, 0.5);
    border: 1px solid rgba(255, 255, 255, 0.6);
    transition: transform 0.3s ease;
  }

  .trip-container:hover {
    transform: translateY(-5px);
  }

  /* === FORM === */
  .trip-form {
    margin-bottom: 50px;
  }

  .form-group, .form-row {
    margin-bottom: 20px;
  }

  .form-row {
    display: flex;
    gap: 20px;
    flex-wrap: wrap;
  }

  .form-col {
    flex: 1;
    min-width: 200px;
  }

  label {
    display: block;
    margin-bottom: 8px;
    font-weight: 600;
    color: #2d3748;
    font-size: 0.95rem;
  }

  .input, .currency-select {
    width: 100%;
    padding: 12px 16px;
    border: 1.5px solid #e2e8f0;
    border-radius: 12px;
    font-size: 1rem;
    transition: all 0.2s ease;
    background-color: #fff;
  }

  .input:focus, .currency-select:focus {
    outline: none;
    border-color: #4c7cff;
    box-shadow: 0 0 0 3px rgba(76, 124, 255, 0.15);
    transform: scale(1.01);
  }

  .days-display {
    font-size: 0.85rem;
    color: #718096;
    margin-top: 6px;
    display: block;
    font-style: italic;
  }

  .currency-select {
    width: 90px;
    font-weight: 600;
    color: #4c7cff;
  }

  /* === SỞ THÍCH - CHIP ĐẸP === */
  .fieldset {
    border: none;
    padding: 0;
    margin: 30px 0;
  }

  .field-legend {
    font-weight: 700;
    font-size: 1.15rem;
    margin-bottom: 16px;
    color: #4c7cff;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .field-legend::before {
    content: "✨";
  }

  .prefs {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
  }

  .pref-chip {
    display: inline-flex;
    align-items: center;
    padding: 10px 18px;
    border-radius: 30px;
    cursor: pointer;
    font-size: 0.95rem;
    font-weight: 500;
    color: #4a5568;
    background: #f7fafc;
    border: 1.5px solid #e2e8f0;
    transition: all 0.3s ease;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  }

  .pref-chip:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  }

  .pref-chip.active {
    background: linear-gradient(135deg, #4c7cff, #6b9fff);
    color: white;
    border-color: #4c7cff;
    box-shadow: 0 4px 12px rgba(76, 124, 255, 0.4);
    transform: translateY(-1px);
  }

  /* === NÚT BẤM === */
  .actions {
    display: flex;
    gap: 16px;
    margin-top: 30px;
    flex-wrap: wrap;
  }

  .btn {
    padding: 14px 28px;
    border-radius: 12px;
    font-weight: 600;
    font-size: 1rem;
    cursor: pointer;
    transition: all 0.3s ease;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-width: 160px;
  }

  .btn-primary {
    background: linear-gradient(135deg, #4c7cff, #3b82f6);
    color: white;
    border: none;
    box-shadow: 0 4px 12px rgba(76, 124, 255, 0.3);
  }

  .btn-primary:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 8px 20px rgba(76, 124, 255, 0.4);
  }

  .btn-primary:disabled {
    background: #a0aec0;
    cursor: not-allowed;
    transform: none;
    box-shadow: none;
  }

  .btn-ghost {
    background: transparent;
    color: #4c7cff;
    border: 2px solid #4c7cff;
  }

  .btn-ghost:hover {
    background: #e0e7ff;
    transform: translateY(-2px);
  }

  /* === KẾT QUẢ LỊCH TRÌNH === */
  .itinerary-results {
    margin-top: 50px;
    padding: 30px;
    border-radius: 18px;
    background: linear-gradient(135deg, #f8fafc, #edf2f7);
    border: 1px solid #e2e8f0;
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.06);
  }

  .itinerary-results h2 {
    color: #2b6cb0;
    margin: 0 0 20px;
    font-size: 1.6rem;
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .itinerary-results h2::before {
    content: "✈️";
    font-size: 1.4rem;
  }

  .summary-box {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
    gap: 16px;
    padding: 16px 0;
    margin-bottom: 24px;
    border-bottom: 2px dashed #cbd5e0;
    font-size: 1.05rem;
  }

  .summary-box p {
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .total-cost { color: #e53e3e; font-weight: 700; font-size: 1.2rem; }
  .daily-budget { color: #38a169; font-weight: 600; }

  .hotel-info {
    background: linear-gradient(135deg, #ecfdf5, #d1fae5);
    padding: 14px 18px;
    border-radius: 12px;
    margin-bottom: 20px;
    border-left: 5px solid #10b981;
    font-size: 1.02rem;
    color: #065f46;
  }

  .warning {
    background: linear-gradient(135deg, #fff5f5, #fee2e2);
    padding: 14px 18px;
    border-radius: 12px;
    margin-bottom: 20px;
    color: #991b1b;
    border-left: 5px solid #ef4444;
    font-weight: 500;
  }

  /* === WEATHER BANNER === */
  .weather-banner {
    padding: 14px 18px;
    border-radius: 12px;
    margin-bottom: 20px;
    display: block;
    box-shadow: 0 6px 16px rgba(0,0,0,0.04);
  }
  .weather-banner.good { background: linear-gradient(135deg, #ecfdf5, #d1fae5); border-left: 6px solid #10b981; color: #065f46 }
  .weather-banner.bad { background: linear-gradient(135deg, #fff7ed, #fff1f2); border-left: 6px solid #f97316; color: #7f1d1d }

  .weather-days { display:flex; gap:10px; margin-top:10px; flex-wrap:wrap }
  .weather-day { background: rgba(255,255,255,0.9); padding:8px 10px; border-radius:10px; display:flex; gap:8px; align-items:center; box-shadow: 0 4px 10px rgba(0,0,0,0.03) }
  .weather-day .w-date { font-weight:700; color:#2d3748; min-width:86px }
  .weather-day .w-icon { font-size:1.25rem }
  .weather-day .w-label { color:#4a5568; font-size:0.95rem }
  .weather-day .w-temp { font-weight:700; color:#2b6cb0; margin-left:6px }

  /* === LỊCH TỪNG NGÀY === */
  .days-schedule {
    display: grid;
    gap: 20px;
  }

  .day-card {
    background: white;
    border-radius: 16px;
    overflow: hidden;
    box-shadow: 0 6px 16px rgba(0, 0, 0, 0.06);
    transition: transform 0.2s ease;
  }

  .day-card:hover {
    transform: translateY(-3px);
  }

  .day-card h4 {
    background: linear-gradient(135deg, #4c7cff, #3b82f6);
    color: white;
    padding: 14px 18px;
    margin: 0;
    font-size: 1.15rem;
    font-weight: 600;
  }

  .daily-spend {
    float: right;
    font-weight: 500;
    font-size: 0.9rem;
    background: rgba(255, 255, 255, 0.2);
    padding: 4px 10px;
    border-radius: 20px;
  }

  .day-card ul {
    list-style: none;
    padding: 0;
    margin: 0;
  }

  .day-card ul li {
    display: flex;
    align-items: center;
    padding: 14px 18px;
    border-bottom: 1px solid #f7fafc;
    gap: 12px;
    flex-wrap: wrap;
  }

  .day-card ul li:last-child {
    border-bottom: none;
  }

  .role-tag {
    font-size: 0.75rem;
    font-weight: 700;
    padding: 4px 10px;
    border-radius: 8px;
    color: white;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    min-width: 60px;
    text-align: center;
  }

  .role-Chỗ { background: #4299e1; }
  .role-Ăn { background: #dd6b20; }
  .role-Tham { background: #38a169; }
  .role-Giải { background: #805ad5; }

  .time {
    font-weight: 700;
    color: #4a5568;
    min-width: 70px;
    font-size: 0.95rem;
  }

  .poi-name {
    flex-grow: 1;
    font-weight: 500;
    color: #2d3748;
  }

  .cost {
    font-weight: 700;
    color: #c53030;
    font-size: 1.05rem;
  }

  /* === LỖI === */
  .error {
    margin-top: 24px;
    padding: 16px 20px;
    border-radius: 12px;
    background: linear-gradient(135deg, #fff5f5, #fee2e2);
    color: #991b1b;
    border: 1px solid #feb2b2;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .error::before {
    content: "⚠️";
  }

  /* === RESPONSIVE === */
  @media (max-width: 768px) {
    .trip-container {
      margin: 20px;
      padding: 25px;
      border-radius: 18px;
    }

    .form-row {
      flex-direction: column;
    }

    .summary-box {
      grid-template-columns: 1fr;
    }

    .actions {
      flex-direction: column;
    }

    .btn {
      width: 100%;
    }
  }
`}</style>
        </div>
    )
}