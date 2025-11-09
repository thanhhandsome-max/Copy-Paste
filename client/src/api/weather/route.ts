// lib/demoWeather.ts
import { NextResponse } from 'next/server'

// === CẤU HÌNH ===
const CACHE_TTL = 10 * 60 * 1000 // 10 phút
const cache = new Map<string, { data: any; timestamp: number }>()

// === CHUYỂN MÃ THỜI TIẾT THÀNH EMOJI + MÔ TẢ ===
function weatherCodeToInfo(code: number) {
    const map: Record<number, { icon: string; label: string }> = {
        0: { icon: 'Clear sky', label: 'Trời quang' },
        1: { icon: 'Mainly clear', label: 'Trời trong' },
        2: { icon: 'Partly cloudy', label: 'Có mây' },
        3: { icon: 'Overcast', label: 'Nhiều mây' },
        45: { icon: 'Fog', label: 'Sương mù' },
        48: { icon: 'Fog', label: 'Sương mù dày' },
        51: { icon: 'Light drizzle', label: 'Mưa phùn nhẹ' },
        53: { icon: 'Drizzle', label: 'Mưa phùn' },
        55: { icon: 'Heavy drizzle', label: 'Mưa phùn nặng' },
        61: { icon: 'Light rain', label: 'Mưa nhỏ' },
        63: { icon: 'Rain', label: 'Mưa' },
        65: { icon: 'Heavy rain', label: 'Mưa to' },
        71: { icon: 'Light snow', label: 'Tuyết nhẹ' },
        73: { icon: 'Snow', label: 'Tuyết' },
        75: { icon: 'Heavy snow', label: 'Tuyết to' },
        80: { icon: 'Light rain showers', label: 'Mưa rào nhẹ' },
        81: { icon: 'Rain showers', label: 'Mưa rào' },
        82: { icon: 'Heavy rain showers', label: 'Mưa rào to' },
        95: { icon: 'Thunderstorm', label: 'Giông' },
        96: { icon: 'Thunderstorm with hail', label: 'Giông + mưa đá' },
        99: { icon: 'Heavy thunderstorm with hail', label: 'Giông bão + mưa đá' },
    }
    return map[code] || map[3]
}

// === KIỂM TRA THỜI TIẾT XẤU ===
function isBadWeather(code: number, precipProb: number) {
    return precipProb >= 50 || [61, 63, 65, 66, 67, 71, 73, 75, 77, 80, 81, 82, 85, 86, 95, 96, 97, 98, 99].includes(code)
}

// === RANDOM SEED (dựa trên city + ngày) → giống nhau mỗi lần ===
function seededRng(seed: number) {
    let x = seed >>> 0
    return () => {
        x = (x * 1664525 + 1013904223) >>> 0
        return x / 4294967296
    }
}

function seedFromString(s: string) {
    let h = 2166136261 >>> 0
    for (let i = 0; i < s.length; i++) {
        h ^= s.charCodeAt(i)
        h = Math.imul(h, 16777619) >>> 0
    }
    return h
}

// === DANH SÁCH MÃ THỜI TIẾT + TỶ LỆ XUẤT HIỆN ===
const WEATHER_CODES = [
    { code: 0, weight: 0.25 }, // trời quang
    { code: 1, weight: 0.20 },
    { code: 2, weight: 0.20 },
    { code: 3, weight: 0.10 },
    { code: 45, weight: 0.05 },
    { code: 61, weight: 0.10 },
    { code: 63, weight: 0.07 },
    { code: 65, weight: 0.03 },
]

function pickWeatherCode(rng: () => number) {
    const total = WEATHER_CODES.reduce((sum, w) => sum + w.weight, 0)
    let r = rng() * total
    for (const { code, weight } of WEATHER_CODES) {
        r -= weight
        if (r <= 0) return code
    }
    return 0
}

// === CHỦ ĐỀ THEO MÙA (tùy thành phố) ===
function getSeason(city: string, month: number) {
    const lower = city.toLowerCase()
    if (lower.includes('sapa') || lower.includes('đà lạt')) return 'cool'
    if (lower.includes('hà nội') || lower.includes('hồ chí minh')) {
        return month >= 3 && month <= 10 ? 'hot' : 'cool'
    }
    return 'hot'
}

// === TẠO DỮ LIỆU THỜI TIẾT CHO MỘT NGÀY ===
function generateDayForecast(rng: () => number, dayIndex: number, season: string) {
    const code = pickWeatherCode(rng)
    const info = weatherCodeToInfo(code)

    const precip_pct = code >= 61 && code <= 82 ? Math.round(rng() * 80 + 20) : 0
    const bad = isBadWeather(code, precip_pct)

    // Nhiệt độ theo mùa
    let temp_min, temp_max
    if (season === 'cool') {
        temp_min = Math.round(15 + rng() * 10)
        temp_max = Math.round(temp_min + 5 + rng() * 8)
    } else {
        temp_min = Math.round(22 + rng() * 8)
        temp_max = Math.round(temp_min + 6 + rng() * 10)
    }

    const wind_kmh = Math.round(rng() * 30 + 5)

    return {
        icon: info.icon,
        label: info.label,
        temp_max,
        temp_min,
        precip_pct,
        wind_kmh,
        bad,
    }
}

// === HÀM CHÍNH: DEMO THỜI TIẾT ===
export async function getDemoWeatherForecast(city: string, days: number = 7) {
    const cacheKey = `demo_${city.toLowerCase().trim()}_${days}`
    const now = Date.now()
    const cached = cache.get(cacheKey)
    if (cached && now - cached.timestamp < CACHE_TTL) return cached.data

    const startDate = new Date()
    const startStr = startDate.toISOString().slice(0, 10)
    const seed = seedFromString(city + '|' + startStr)
    const rng = seededRng(seed)

    const result: any = {
        city,
        lat: null,
        lon: null,
        days: [],
        has_bad: false,
    }

    const month = startDate.getMonth() + 1
    const season = getSeason(city, month)

    for (let i = 0; i < days; i++) {
        const daySeed = (seed + i * 7919) >>> 0 // số nguyên tố
        const dayRng = seededRng(daySeed)
        const day = generateDayForecast(dayRng, i, season)

        if (day.bad) result.has_bad = true

        const d = new Date(startDate.getTime() + i * 86400000)
        result.days.push({
            date: d.toISOString().slice(0, 10),
            ...day,
        })
    }

    cache.set(cacheKey, { data: result, timestamp: now })
    return result
}

// === API ROUTE (Next.js) ===
export async function POST(request: Request) {
    try {
        const body = await request.json()
        const { city, startDate, endDate } = body

        if (!city) return NextResponse.json({ error: 'city is required' }, { status: 400 })

        const start = startDate ? new Date(startDate) : new Date()
        const end = endDate ? new Date(endDate) : new Date(Date.now() + 7 * 86400000)
        const days = Math.ceil((end.getTime() - start.getTime()) / 86400000) + 1

        const forecast = await getDemoWeatherForecast(city, days)
        // TripForm expects the data under `summary` (legacy shape), keep that to avoid UI changes
        return NextResponse.json({ ok: true, summary: forecast })
    } catch (error: any) {
        console.error('Demo Weather API error:', error)
        return NextResponse.json({ error: error?.message || 'Server error' }, { status: 500 })
    }
}