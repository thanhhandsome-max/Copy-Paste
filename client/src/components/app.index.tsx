// File: PreferenceSurvey (TypeScript React client component)
"use client";

import React, { useState } from "react";

// Định nghĩa các loại hình dịch vụ chính (Service Keys)
const SERVICE_OPTIONS = [
    { key: "food_restaurant", label: "Ẩm thực & Nhà hàng", icon: "🍔" },
    { key: "culture_attraction", label: "Văn hóa & Tham quan", icon: "🏛️" },
    { key: "nature_park", label: "Thiên nhiên & Công viên", icon: "🌳" },
    { key: "nightlife", label: "Cuộc sống về đêm", icon: "🍸" },
    { key: "shopping", label: "Mua sắm", icon: "🛍️" },
    { key: "museums", label: "Bảo tàng & Lịch sử", icon: "🏺" },
];

// Định nghĩa các Phong cách Du lịch (Style Keys)
const STYLE_OPTIONS = [
    { key: "fast_pace", label: "Tốc độ nhanh", hint: "Đi nhiều điểm trong ngày, ưu tiên hiệu quả thời gian." },
    { key: "slow_pace", label: "Tốc độ chậm", hint: "Thư giãn, tập trung vào 1-2 điểm chính, tận hưởng chi tiết." },
    { key: "quality_over_quantity", label: "Ưu tiên chất lượng", hint: "AI sẽ chọn các địa điểm có đánh giá cao nhất." },
    { key: "novelty_exploration", label: "Ưu tiên khám phá", hint: "AI sẽ gợi ý các địa điểm ít người biết đến, độc đáo." },
];

export default function PreferenceSurvey({ onComplete, userId }: { onComplete?: (data: any) => void, userId?: string }) {
    // State lưu trữ trọng số sở thích (0-5)
    const [serviceWeights, setServiceWeights] = useState<Record<string, number>>({});

    // State lưu trữ Phong cách Du lịch
    const [travelStyles, setTravelStyles] = useState<Record<string, boolean>>({});

    const [isSubmitting, setIsSubmitting] = useState(false);

    // Xử lý thay đổi trọng số dịch vụ (dùng thanh trượt/slider)
    const handleWeightChange = (key: string, value: number) => {
        setServiceWeights(prev => ({ ...prev, [key]: Number(value) }));
    };

    // Xử lý chọn phong cách du lịch (checkbox/toggle)
    const handleStyleChange = (key: string, isChecked: boolean) => {
        setTravelStyles(prev => ({ ...prev, [key]: isChecked }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        // --- 1. Tổng hợp Dữ liệu Khảo sát ---
        const preference_weights: Record<string, number> = SERVICE_OPTIONS.reduce((acc, opt) => {
            acc[opt.key] = serviceWeights[opt.key] ?? 3; // mặc định 3
            return acc;
        }, {} as Record<string, number>);

        const surveyData = {
            weights: preference_weights,
            styles: travelStyles,
            raw_data: {
                selected_services: Object.keys(preference_weights).filter(k => preference_weights[k] > 3),
            },
        } as any;

        try {
            // POST đến API nội bộ để lưu vào MongoDB
            const payload = { ...surveyData, ...(userId ? { userId } : {}) }
            const resp = await fetch('/api/preferences', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            if (!resp.ok) {
                const text = await resp.text();
                console.error('Lưu khảo sát thất bại:', resp.status, text);
                alert('Không thể lưu khảo sát. Vui lòng thử lại.');
                setIsSubmitting(false);
                return;
            }

            const body = await resp.json();
            console.log('Lưu khảo sát thành công:', body);
            // store returned id so UI can show it
            if (body.insertedId) {
                try { localStorage.setItem('preferenceSavedId', body.insertedId) } catch { }
            }
            if (onComplete) onComplete(surveyData);
        } catch (err) {
            console.error('Lỗi khi gửi khảo sát:', err);
            alert('Có lỗi xảy ra khi gửi khảo sát.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="survey-container">
            <h2>Khảo sát nhanh sở thích của bạn</h2>
            <p>Hãy đánh giá mức độ quan trọng và phong cách du lịch của bạn.</p>

            <form onSubmit={handleSubmit}>

                {/* PHẦN 1: Đánh giá Trọng số Dịch vụ (Sở thích Chính) */}
                <fieldset className="survey-section">
                    <legend>1. Mức độ quan tâm của bạn với các dịch vụ này (0-5)?</legend>
                    <div className="weights-grid">
                        {SERVICE_OPTIONS.map(opt => (
                            <div key={opt.key} className="weight-item">
                                <label className="item-label">{opt.icon} {opt.label}</label>
                                <div className="slider-control">
                                    <span style={{ marginRight: '10px' }}>Không quan trọng</span>
                                    <input
                                        type="range"
                                        min={0}
                                        max={5}
                                        step={1}
                                        value={serviceWeights[opt.key] ?? 3}
                                        onChange={(e) => handleWeightChange(opt.key, Number(e.target.value))}
                                        className="slider"
                                    />
                                    <span style={{ marginLeft: '10px' }}>Rất quan trọng (Điểm {serviceWeights[opt.key] ?? 3})</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </fieldset>

                {/* PHẦN 2: Phong cách Du lịch */}
                <fieldset className="survey-section">
                    <legend>2. Phong cách du lịch của bạn là gì?</legend>
                    <div className="styles-grid">
                        {STYLE_OPTIONS.map(opt => (
                            <label key={opt.key} className="style-chip">
                                <input
                                    type="checkbox"
                                    checked={travelStyles[opt.key] || false}
                                    onChange={(e) => handleStyleChange(opt.key, e.target.checked)}
                                    style={{ marginRight: '10px' }}
                                />
                                <strong>{opt.label}</strong>
                                <small>({opt.hint})</small>
                            </label>
                        ))}
                    </div>
                </fieldset>

                <button type="submit" disabled={isSubmitting} className="btn-submit">
                    {isSubmitting ? 'Đang phân tích...' : 'Lưu & Tiếp tục'}
                </button>
            </form>

            {/* Giữ lại style CSS cho demo */}
            <style jsx>{`
                .survey-container {
                    max-width: 800px;
                    margin: 40px auto;
                    padding: 30px;
                    border-radius: 12px;
                    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
                    background-color: #f7f9fc;
                }
                h2 { text-align: center; color: #1a202c; }
                p { text-align: center; color: #4a5568; margin-bottom: 30px; }
                .survey-section {
                    border: 1px solid #e2e8f0;
                    padding: 20px;
                    margin-bottom: 25px;
                    border-radius: 8px;
                    background-color: white;
                }
                legend {
                    font-weight: bold;
                    font-size: 1.1em;
                    color: #2b6cb0;
                    padding: 0 10px;
                }
                .weights-grid { display: flex; flex-direction: column; gap: 15px; }
                .weight-item { display: flex; flex-direction: column; }
                .item-label { font-weight: 500; margin-bottom: 5px; }
                .slider-control { display: flex; align-items: center; }
                .slider { flex-grow: 1; margin: 0 15px; }
                
                .styles-grid { display: flex; flex-wrap: wrap; gap: 15px; }
                .style-chip {
                    display: flex;
                    flex-direction: column;
                    padding: 15px;
                    border: 1px solid #cbd5e0;
                    border-radius: 8px;
                    cursor: pointer;
                    transition: all 0.2s;
                    flex: 1 1 calc(50% - 15px); /* Hai cột */
                    background-color: #f7fafc;
                }
                .style-chip:hover { border-color: #4c7cff; }
                .style-chip input:checked + strong { color: #4c7cff; }
                .style-chip input:checked ~ small { color: #4c7cff; }
                .style-chip input:checked { background-color: #e0e7ff; border-color: #4c7cff; }
                .btn-submit {
                    display: block;
                    width: 100%;
                    padding: 15px;
                    font-size: 1.1em;
                    font-weight: bold;
                    color: white;
                    background-color: #4c7cff;
                    border: none;
                    border-radius: 8px;
                    cursor: pointer;
                    margin-top: 30px;
                    transition: background-color 0.2s;
                }
                .btn-submit:disabled { background-color: #a0aec0; cursor: not-allowed; }
            `}</style>
        </div>
    );
}