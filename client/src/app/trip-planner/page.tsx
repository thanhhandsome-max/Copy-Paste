import React from "react"
import TripForm from "../../components/tripForm"

export const metadata = {
    title: "Trip Planner — Một chạm",
}

export default function Page() {
    return (
        <div style={{ padding: 24 }}>
            <h1>Một chạm — Lên lịch trình du lịch</h1>
            <p>Nhập sở thích, thời gian và ngân sách, sau đó nhấn tạo để nhận lịch trình tối ưu.</p>
            <TripForm />
        </div>
    )
}
