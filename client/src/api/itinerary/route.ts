import { NextResponse } from 'next/server';

// Định nghĩa các URL API bên ngoài
const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/search';
const OVERPASS_URL = 'https://overpass-api.de/api/interpreter';

// Khai báo kiểu cho các vai trò POI để TypeScript không báo lỗi
type POIRole = 'Chỗ ở' | 'Tham quan' | 'Ăn uống' | 'Giải khát/Cafe';

// Định nghĩa lại các Tags OSM cần thiết 
const AMENITY_TAGS = new Set(['restaurant', 'food', 'fast_food', 'cafe', 'bar', 'pub']);
const TOURISM_TAGS = new Set(['hotel', 'motel', 'hostel', 'guest_house', 'apartment']); // Chỉ chỗ ở
const ATTRACT_TAGS = new Set(['attraction', 'museum', 'monument', 'gallery', 'park', 'garden', 'zoo', 'viewpoint']); // Tags Tham quan/Giải trí

// Đối tượng Ánh xạ Tag đơn giản
const OSM_TAG_MAP: Record<string, string[]> = {
    'nhà hàng': ['restaurant', 'food'],
    'quán ăn': ['restaurant', 'fast_food'],
    'cafe': ['cafe'],
    'khách sạn': ['hotel', 'motel', 'hostel', 'guest_house'],
};

// CẤU HÌNH GIÁ (Giả lập VND)
const PRICE_CONFIG = {
    CURRENCY_DEFAULT: 'VND',
    EXCHANGE_USD_TO_VND: 23000,
    fast_food: 50000,
    restaurant: 200000,
    cafe: 60000,
    bar: 100000,
    attraction: 50000,
    hotel_base: 200000,
    hotel_star_multiplier: 300000,
};

// --------------------------------------------------------------------------
// I. HÀM PHỤ TRỢ (Geocoding, Query Generation)
// --------------------------------------------------------------------------

function isPlainObject(v: any) {
    return v && typeof v === 'object' && !Array.isArray(v);
}

async function getBboxFromCity(city: string): Promise<number[] | null> {

    // Use Open-Meteo Geocoding API first (no API key required). If that fails, fall back to Nominatim.
    const omUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=vi`;
    try {
        const r = await fetch(omUrl, { headers: { 'User-Agent': 'hocnj-next/1.0' } });
        if (r.ok) {
            const j = await r.json();
            const res = j?.results && j.results[0];
            if (res && res.latitude !== undefined && res.longitude !== undefined) {
                const lat = Number(res.latitude);
                const lon = Number(res.longitude);
                // build a small bbox around the point (approx ±0.05 deg ~5-6 km)
                const delta = 0.05;
                return [lat - delta, lon - delta, lat + delta, lon + delta];
            }
        }
    } catch (e: any) {
        console.warn('Open-Meteo geocoding failed:', e?.message || e);
    }

    // Fallback: try public Nominatim mirrors with retry/backoff
    const endpoints = [
        NOMINATIM_URL,
        'https://nominatim.openstreetmap.fr/search',
        'https://nominatim.terrestris.de/search'
    ];
    const ua = { 'User-Agent': 'hocnj-next/1.0 (your-email@example.com)' };
    for (const urlBase of endpoints) {
        try {
            const params = new URLSearchParams({ format: 'json', q: city, limit: '1' });
            const url = `${urlBase}?${params.toString()}`;
            const res = await fetch(url, { headers: ua });
            if (!res.ok) continue;
            const data = await res.json();
            if (!data || data.length === 0) continue;
            const bb = data[0].boundingbox.map(Number);
            return [bb[0], bb[2], bb[1], bb[3]];
        } catch (e: any) {
            console.warn('Nominatim mirror failed:', urlBase, e?.message || e);
            continue;
        }
    }
    return null
}

function preferencesToAmenityRegex(preferences: string[]): string[] {
    const lowered = preferences.map(p => p.toLowerCase().trim());
    const amenities = new Set<string>();
    for (const p of lowered) {
        if (OSM_TAG_MAP[p]) {
            OSM_TAG_MAP[p].forEach(a => amenities.add(a));
        } else if (p.includes('ẩm thực') || p.includes('ăn') || p.includes('nhà hàng')) {
            ['restaurant', 'fast_food', 'food', 'cafe', 'bar'].forEach(a => amenities.add(a));
        } else if (p.includes('khách sạn') || p.includes('hotel')) {
            ['hotel', 'motel', 'hostel', 'guest_house'].forEach(a => amenities.add(a));
        }
    }
    return Array.from(amenities);
}

function generateOverpassQuery(bbox: number[], preferences: string[]): string {
    const [south, west, north, east] = bbox;
    const amenityList = preferencesToAmenityRegex(preferences);
    const parts: string[] = [];

    const queryPart = (tagList: string[], osmKey: string) => {
        if (tagList.length > 0) {
            const re = tagList.join('|');
            parts.push(`node["${osmKey}"~"${re}"](${south},${west},${north},${east});`);
            parts.push(`way["${osmKey}"~"${re}"](${south},${west},${north},${east});`);
            parts.push(`relation["${osmKey}"~"${re}"](${south},${west},${north},${east});`);
        }
    };

    // Bổ sung tags tham quan cơ bản và gộp vào tag Tourism
    const BASE_ATTRACTIONS = ['museum', 'attraction', 'viewpoint', 'park', 'garden', 'monument'];
    let tourismTags = amenityList.filter(t => TOURISM_TAGS.has(t));
    let amenityTags = amenityList.filter(t => AMENITY_TAGS.has(t));

    // Thêm các tag tham quan cơ bản để đảm bảo có POI Tham quan
    BASE_ATTRACTIONS.forEach(tag => {
        if (!tourismTags.includes(tag) && !amenityTags.includes(tag)) {
            tourismTags.push(tag);
        }
    });

    queryPart(amenityTags, 'amenity');
    queryPart(tourismTags, 'tourism'); // Sử dụng tourism cho cả chỗ ở và tham quan

    if (parts.length === 0) {
        parts.push(`node["amenity"~"restaurant|cafe"](${south},${west},${north},${east});`);
        parts.push(`node["tourism"~"attraction"](${south},${west},${north},${east});`);
    }

    const query = `
[out:json][timeout:25];
(
${parts.join('\n')}
);
out center tags;`;
    return query;
}

async function fetchOverpassData(query: string): Promise<any> {
    // Try multiple Overpass endpoints with simple retry/backoff
    const endpoints = [
        OVERPASS_URL,
        'https://overpass.kumi.systems/api/interpreter',
        'https://overpass.openstreetmap.ru/cgi/interpreter'
    ];

    const ua = { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'hocnj-next/1.0 (your-email@example.com)' };

    async function tryEndpoint(urlBase: string) {
        const body = `data=${encodeURIComponent(query)}`;
        const maxAttempts = 3;
        let lastErr: any = null;
        for (let attempt = 1; attempt <= maxAttempts; attempt++) {
            try {
                const res = await fetch(urlBase, { method: 'POST', headers: ua as any, body });
                if (!res.ok) {
                    const text = await res.text().catch(() => '');
                    lastErr = new Error(`overpass ${urlBase} returned ${res.status} ${res.statusText} ${text}`);
                    if (res.status >= 500 || res.status === 429) {
                        // transient server error or rate limit -> wait and retry
                        await new Promise(r => setTimeout(r, 300 * attempt));
                        continue;
                    }
                    break; // don't retry for other 4xx
                }
                return await res.json();
            } catch (err: any) {
                lastErr = err;
                // network error: wait and retry
                await new Promise(r => setTimeout(r, 350 * attempt));
                continue;
            }
        }
        throw lastErr || new Error('Overpass query failed');
    }

    let lastErr: any = null;
    for (const ep of endpoints) {
        try {
            const result = await tryEndpoint(ep);
            if (result) return result;
        } catch (e: any) {
            lastErr = e;
            console.warn('Overpass endpoint failed:', ep, e?.message || e);
            // try next endpoint
        }
    }
    throw new Error(`All Overpass endpoints failed: ${lastErr?.message || String(lastErr)}`);
}

function processRawPoisForDisplay(rawData: any) {
    const pois = rawData.elements || [];
    const cleanList = pois.map((poi: any) => {
        const lat = poi.lat || poi.center?.lat;
        const lon = poi.lon || poi.center?.lon;
        return {
            id: poi.id,
            name: poi.tags?.name || poi.type,
            lat: lat,
            lon: lon,
            category: poi.tags?.tourism || poi.tags?.amenity || 'Địa điểm',
            tags: poi.tags || {},
            opening_hours: poi.tags?.opening_hours || 'Không xác định'
        };
    }).filter((poi: any) => poi.name && poi.lat && poi.lon);
    return cleanList;
}

// --------------------------------------------------------------------------
// II. LOGIC TỐI ƯU HÓA (CORE AI LOGIC)
// --------------------------------------------------------------------------

/**
 * SỬA LỖI PHÂN LOẠI POI
 */
function estimatePoiCost(poi: any) {
    const tags = poi.tags || {};
    const category = (poi.category || '').toLowerCase();

    // hotels (Dùng logic riêng biệt, không bị lẫn với nhà hàng)
    if (tags.tourism === 'hotel' || tags.tourism === 'hostel' || tags.tourism === 'motel' || tags.tourism === 'guest_house' || category.includes('hotel')) {
        const stars = Number(tags.stars) || 0;
        const base = stars > 0 ? PRICE_CONFIG.hotel_star_multiplier * stars : PRICE_CONFIG.hotel_base;
        return { cost: base, type: 'hotel' };
    }

    // restaurants
    if (tags.amenity === 'restaurant' || category.includes('restaurant')) {
        if (tags.amenity === 'fast_food') return { cost: PRICE_CONFIG.fast_food, type: 'restaurant' };
        return { cost: PRICE_CONFIG.restaurant, type: 'restaurant' };
    }

    // cafe
    if (tags.amenity === 'cafe' || category.includes('cafe')) return { cost: PRICE_CONFIG.cafe, type: 'cafe' };

    // bar/pub
    if (tags.amenity === 'bar' || tags.amenity === 'pub' || category.includes('bar') || category.includes('pub')) return { cost: PRICE_CONFIG.bar, type: 'bar' };

    // PHÂN LOẠI THAM QUAN/ATTRACTION
    if (tags.tourism === 'attraction' || tags.tourism === 'museum' || tags.leisure === 'park') {
        return { cost: PRICE_CONFIG.attraction, type: 'attraction' };
    }

    // Default: Nếu không phải 4 loại trên, coi là Attraction cơ bản (với chi phí thấp)
    return { cost: PRICE_CONFIG.attraction, type: 'attraction' };
}

const pickForDay = (
    dayIndex: number,
    ndays: number,
    dailyBudget: number,
    chosenHotel: any,
    restaurants: any[],
    cafes: any[],
    bars: any[],
    attractions: any[],
    usedIds: Set<any>
) => {
    const day: any = { day: dayIndex + 1, items: [], budget_used: 0 };
    const isLastDay = dayIndex === ndays - 1;

    // --- RÀNG BUỘC CHỖ Ở ---
    if (chosenHotel) {
        if (dayIndex === 0) {
            day.items.push({ role: 'Chỗ ở', poi: chosenHotel, time: '8:00', note: 'Check-in (hoặc gửi đồ)' });
        } else if (!isLastDay) {
            day.items.push({ role: 'Chỗ ở', poi: chosenHotel, time: '22:00', note: 'Nghỉ đêm' });
        }
    } else if (ndays === 1) {
        day.items.push({ role: 'Chỗ ở', poi: { name: 'Điểm xuất phát', _est_cost: 0 }, time: '8:00', note: 'Xuất phát' });
    }

    // --- RÀNG BUỘC ĂN UỐNG (2 địa điểm ăn + 1 địa điểm uống) ---

    // 1. Pick 2 restaurants
    const availableR = restaurants.filter(r => !usedIds.has(r.id)).sort((a, b) => a._est_cost - b._est_cost);
    for (let i = 0; i < 2 && i < availableR.length; i++) {
        const r = availableR[i];
        if (day.budget_used + (r._est_cost || 0) <= dailyBudget) {
            day.items.push({ role: 'Ăn uống', poi: r, time: (i === 0 ? '12:00' : '19:00') });
            day.budget_used += r._est_cost || 0;
            usedIds.add(r.id);
        }
    }

    // 2. Pick 1 drink 
    const availableD = [...cafes, ...bars].filter(d => !usedIds.has(d.id)).sort((a, b) => a._est_cost - b._est_cost);
    if (availableD.length > 0) {
        const d = availableD[0];
        if (day.budget_used + (d._est_cost || 0) <= dailyBudget) {
            day.items.push({ role: 'Giải khát/Cafe', poi: d, time: '16:00' });
            day.budget_used += d._est_cost || 0;
            usedIds.add(d.id);
        }
    }

    // 3. THAM QUAN (Attractions)
    const availableA = attractions.filter(a => !usedIds.has(a.id)).sort((a, b) => a._est_cost - b._est_cost);
    for (let i = 0; i < availableA.length && day.items.length < 7; i++) {
        const a = availableA[i];
        if (day.budget_used + (a._est_cost || 0) <= dailyBudget) {
            day.items.push({ role: 'Tham quan', poi: a, time: 'Sáng/Chiều' });
            day.budget_used += a._est_cost || 0;
            usedIds.add(a.id);
        }
    }

    // Ngày cuối: Check-out
    if (chosenHotel && isLastDay) {
        day.items.push({ role: 'Chỗ ở', poi: chosenHotel, time: '11:00', note: 'Check-out khách sạn' });
    }

    // SẮP XẾP LỊCH TRÌNH
    const order: Record<POIRole, number> = {
        'Chỗ ở': 0,
        'Tham quan': 1,
        'Ăn uống': 2,
        'Giải khát/Cafe': 3
    };

    day.items.sort((a: any, b: any) => {
        return (order[a.role as POIRole] || 9) - (order[b.role as POIRole] || 9);
    });

    return day;
}

export async function POST(req: Request) {
    try {
        const body = await req.json()
        if (!body || !isPlainObject(body)) return NextResponse.json({ error: 'Invalid request' }, { status: 400 })

        let { city, preferences = [], days = 1, budget = 0, budget_currency } = body as any

        const ndays = Math.max(1, Number(days) || 1)
        let totalBudget = Number(budget) || 0

        // Chuẩn hóa ngân sách sang VND
        if (String(budget_currency || 'VND').toUpperCase() === 'USD') {
            totalBudget = totalBudget * PRICE_CONFIG.EXCHANGE_USD_TO_VND
        }

        // --- 1. LẤY DỮ LIỆU VÀ PHÂN LOẠI POI ---
        let bbox;
        try {
            bbox = await getBboxFromCity(city);
        } catch (e: any) {
            console.error('Nominatim error:', e)
            return NextResponse.json({ error: `Geocoding service error: ${e?.message || String(e)}` }, { status: 502 })
        }
        if (!bbox) return NextResponse.json({ error: `Không tìm thấy BBOX cho ${city}.` }, { status: 400 });

        const query_ql = generateOverpassQuery(bbox, preferences);
        let rawData;
        try {
            rawData = await fetchOverpassData(query_ql);
        } catch (e: any) {
            console.error('Overpass error:', e)
            return NextResponse.json({ error: `POI discovery service error: ${e?.message || String(e)}` }, { status: 502 })
        }
        const pois = processRawPoisForDisplay(rawData);
        if (pois.length === 0) return NextResponse.json({ error: "Không tìm thấy POI nào phù hợp." }, { status: 404 });

        // 2. PHÂN LOẠI POI
        const hotels: any[] = [];
        const restaurants: any[] = [];
        const cafes: any[] = [];
        const bars: any[] = [];
        const attractions: any[] = [];

        for (const p of pois) {
            const est = estimatePoiCost(p)
            p._est_cost = est.cost
            p._type = est.type

            if (est.type === 'hotel') hotels.push(p)
            else if (est.type === 'restaurant') restaurants.push(p)
            else if (est.type === 'cafe') cafes.push(p)
            else if (est.type === 'bar') bars.push(p)
            else attractions.push(p)
        }

        // 3. TÍNH NGÂN SÁCH & KHÁCH SẠN
        let chosenHotel: any = null
        let hotelTotal = 0
        const nights = Math.max(0, ndays - 1);

        if (hotels.length > 0) {
            hotels.sort((a, b) => (a._est_cost || 9999) - (b._est_cost || 9999))
            chosenHotel = hotels[0]
            hotelTotal = (chosenHotel._est_cost || 0) * nights

            if (hotelTotal > totalBudget) { chosenHotel = null; hotelTotal = 0; }
        }

        // 4. TÍNH NGÂN SÁCH HOẠT ĐỘNG HÀNG NGÀY
        const remainingBudget = Math.max(0, totalBudget - hotelTotal)
        const dailyBudgetForActivities = remainingBudget / ndays

        // Helper để định dạng VND
        const fmtVND = (n: number) => {
            try { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' ₫' } catch { return String(n) }
        }

        // 5. LẬP LỊCH TRÌNH TỪNG NGÀY
        const daysPlan = [];
        const usedIds = new Set();

        for (let i = 0; i < ndays; i++) {
            const d = pickForDay(i, ndays, dailyBudgetForActivities, chosenHotel, restaurants, cafes, bars, attractions, usedIds);

            d.budget_used_formatted = fmtVND(d.budget_used || 0);
            d.items = d.items.map((it: any) => ({ ...it, cost_formatted: fmtVND(it.poi?._est_cost || 0) }));
            daysPlan.push(d);
        }

        const totalActivityCost = daysPlan.reduce((acc, d) => acc + d.budget_used, 0);

        // 6. TỔNG KẾT
        const summary = {
            city,
            days: ndays,
            total_budget_submitted: totalBudget, // Ngân sách ban đầu
            total_budget_formatted: fmtVND(totalBudget),
            hotel: chosenHotel ? {
                poi: chosenHotel,
                nights: nights,
                total: hotelTotal,
                total_formatted: fmtVND(hotelTotal),
            } : null,
            daily_budget_for_activities: dailyBudgetForActivities,
            daily_budget_for_activities_formatted: fmtVND(dailyBudgetForActivities),
            itinerary: daysPlan,
            total_itinerary_cost: hotelTotal + totalActivityCost,
            total_itinerary_cost_formatted: fmtVND(hotelTotal + totalActivityCost),
        }

        return NextResponse.json({ ok: true, summary })
    } catch (err: any) {
        console.error('Itinerary generation error:', err)
        return NextResponse.json({ error: 'Server error: ' + err.message }, { status: 500 })
    }
}