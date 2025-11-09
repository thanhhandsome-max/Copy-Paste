// Các khai báo và hàm phụ trợ (NOMINATIM_URL, OVERPASS_URL, OSM_TAG_MAP, getBboxFromCity, generateOverpassQuery, fetchOverpassData)
const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/search';
const OVERPASS_URL = 'https://overpass-api.de/api/interpreter';

// map đơn giản cho các từ khóa phổ biến -> tag OSM (amenity or tourism)
const OSM_TAG_MAP = {
    'nhà hàng': ['restaurant', 'food'],
    'nhahang': ['restaurant', 'food'],
    'quán ăn': ['restaurant', 'fast_food'],
    'cafe': ['cafe'],
    'quán cà phê': ['cafe'],
    'bar': ['bar'],
    'pub': ['pub'],
    // hotels / accommodation
    'khách sạn': ['hotel', 'motel', 'hostel', 'guest_house'],
    'khach san': ['hotel', 'motel', 'hostel', 'guest_house'],
    'hotel': ['hotel'],
    'motel': ['motel'],
    'hostel': ['hostel']
};

// Sets to distinguish amenity vs tourism tags
const AMENITY_TAGS = new Set(['restaurant', 'food', 'fast_food', 'cafe', 'bar', 'pub']);
const TOURISM_TAGS = new Set(['hotel', 'motel', 'hostel', 'guest_house', 'apartment']);

async function getBboxFromCity(city) {
    // Gọi Nominatim để lấy bounding box
    const params = new URLSearchParams({ format: 'json', q: city, limit: '1' });
    const url = `${NOMINATIM_URL}?${params.toString()}`;

    const res = await fetch(url, {
        headers: {
            'User-Agent': 'hocnj-next/1.0 (your-email@example.com)'
        }
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (!data || data.length === 0) return null;
    const first = data[0];
    // boundingbox: [south, north, west, east]
    const bb = first.boundingbox.map(Number);
    // Convert to Overpass order: south,west,north,east
    return [bb[0], bb[2], bb[1], bb[3]];
}

function preferencesToAmenityRegex(preferences) {
    // preferences: array of strings
    const lowered = preferences.map(p => p.toLowerCase().trim());
    const amenities = new Set();
    for (const p of lowered) {
        if (OSM_TAG_MAP[p]) {
            OSM_TAG_MAP[p].forEach(a => amenities.add(a));
        } else if (p.includes('ẩm thực') || p.includes('ăn') || p.includes('nhà hàng')) {
            ['restaurant', 'fast_food', 'food', 'cafe', 'bar'].forEach(a => amenities.add(a));
        } else if (p.includes('khách sạn') || p.includes('khach san') || p.includes('hotel')) {
            ['hotel', 'motel', 'hostel', 'guest_house'].forEach(a => amenities.add(a));
        } else {
            // keep as possible name/cuisine keyword fallback
        }
    }
    return Array.from(amenities);
}

function escapeForRegex(str) {
    return str.replace(/[.*+?^${}()|[\\]\\]/g, '\\$&');
}

function generateOverpassQuery(bbox, preferences) {
    // bbox: [south, west, north, east]
    const [south, west, north, east] = bbox;

    // Build amenity filter from preferences
    const amenityList = preferencesToAmenityRegex(preferences);

    // Name/cuisine keywords fallback
    const nameKeywords = preferences
        .map(p => p.replace(/\s+/g, ' ').trim())
        .filter(p => p.length > 0)
        .map(escapeForRegex);

    const parts = [];

    // split tags into amenity vs tourism so we can query the correct OSM key
    const amenityTags = amenityList.filter(t => AMENITY_TAGS.has(t));
    const tourismTags = amenityList.filter(t => TOURISM_TAGS.has(t));

    if (amenityTags.length > 0) {
        const re = amenityTags.join('|');
        parts.push(`node["amenity"~"${re}"](${south},${west},${north},${east});`);
        parts.push(`way["amenity"~"${re}"](${south},${west},${north},${east});`);
        parts.push(`relation["amenity"~"${re}"](${south},${west},${north},${east});`);
    }

    if (tourismTags.length > 0) {
        const re = tourismTags.join('|');
        parts.push(`node["tourism"~"${re}"](${south},${west},${north},${east});`);
        parts.push(`way["tourism"~"${re}"](${south},${west},${north},${east});`);
        parts.push(`relation["tourism"~"${re}"](${south},${west},${north},${east});`);
    }

    if (nameKeywords.length > 0) {
        const reNames = nameKeywords.join('|');
        // search name or cuisine containing keywords (case-insensitive)
        parts.push(`node["name"~"${reNames}",i](${south},${west},${north},${east});`);
        parts.push(`way["name"~"${reNames}",i](${south},${west},${north},${east});`);
        parts.push(`relation["name"~"${reNames}",i](${south},${west},${north},${east});`);
        parts.push(`node["cuisine"~"${reNames}",i](${south},${west},${north},${east});`);
        parts.push(`way["cuisine"~"${reNames}",i](${south},${west},${north},${east});`);
    }

    // If nothing picked up, default to common food amenities
    if (parts.length === 0) {
        parts.push(`node["amenity"~"restaurant|cafe|bar|fast_food"](${south},${west},${north},${east});`);
        parts.push(`way["amenity"~"restaurant|cafe|bar|fast_food"](${south},${west},${north},${east});`);
        parts.push(`relation["amenity"~"restaurant|cafe|bar|fast_food"](${south},${west},${north},${east});`);
    }

    const query = `
[out:json][timeout:25];
(
${parts.join('\n')}
);
out center tags;`;

    return query;
}

async function fetchOverpassData(query) {
    const res = await fetch(OVERPASS_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'User-Agent': 'hocnj-next/1.0 (your-email@example.com)'
        },
        body: `data=${encodeURIComponent(query)}`
    });

    if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(`Overpass query failed: ${res.status} ${res.statusText} ${text}`);
    }

    return res.json();
}

// --- 5. Hàm Xử lý Dữ liệu Thô và Trả Về ---

/**
 * Hàm chỉ xử lý JSON thô từ Overpass, trích xuất các trường cần thiết.
 * KHÔNG chạy thuật toán AI hoặc tối ưu hóa lộ trình.
 * @param {object} rawData - Dữ liệu POI thô từ Overpass.
 * @returns {Array<object>} - Danh sách POI đã được làm sạch để hiển thị.
 */
function processRawPoisForDisplay(rawData) {
    const pois = rawData.elements || [];

    // BƯỚC 7: Chuẩn hóa đơn giản để hiển thị
    const cleanList = pois.map(poi => {
        // Lấy tọa độ từ 'lat' hoặc 'center.lat'
        const lat = poi.lat || poi.center?.lat;
        const lon = poi.lon || poi.center?.lon;

        return {
            id: poi.id,
            name: poi.tags?.name || poi.type, // Lấy tên hoặc loại đối tượng nếu không có tên
            lat: lat,
            lon: lon,
            category: poi.tags?.tourism || poi.tags?.amenity || 'Địa điểm',
            // Keep full tags object so frontend can inspect key/value pairs
            tags: poi.tags || {},
            // also provide simple tags list for quick display
            tags_list: Object.keys(poi.tags || {}).filter(k => k !== 'name' && k !== 'name:en'),
            opening_hours: poi.tags?.opening_hours || 'Không xác định'
        };
    }).filter(poi => poi.name); // Loại bỏ các POI không có tên

    return cleanList;
}

// --- 6. Handler Chính Đã Cập Nhật (Loại bỏ Logic AI) ---

/**
 * Endpoint chính xử lý yêu cầu từ React Frontend. 
 * Chỉ thực hiện truy vấn API và trả về dữ liệu thô đã làm sạch.
 */
async function planHandler(req) {
    // Giả lập đọc body từ request (req)
    const userData = req.body;
    const { city, preferences } = userData;

    // Kiểm tra đầu vào cơ bản
    if (!city || preferences.length === 0) {
        return { error: "Thiếu thông tin thành phố hoặc sở thích." };
    }
    try {
        // BƯỚC 1 & 2: Lấy BBOX
        const bbox = await getBboxFromCity(city);
        if (!bbox) {
            return { error: `Không thể tìm thấy tọa độ BBOX cho ${city}. Vui lòng kiểm tra tên thành phố.` };
        }

        // BƯỚC 3 & 4 & 5 & 6: Tạo Query QL và Lấy Dữ liệu POI
        const query_ql = generateOverpassQuery(bbox, preferences);
        const rawData = await fetchOverpassData(query_ql);

        if (!rawData || !rawData.elements || rawData.elements.length === 0) {
            return { error: "Không tìm thấy địa điểm nào phù hợp với sở thích của bạn trong khu vực này. Vui lòng thử sở thích khác." };
        }

        // BƯỚC 7: Xử lý dữ liệu thô và trả về
        const finalPoisList = processRawPoisForDisplay(rawData);

        // Trả về kết quả: Danh sách các địa điểm (POI) đã tìm thấy
        return {
            status: "success",
            city: city,
            preferences: preferences,
            total_pois_found: finalPoisList.length,
            // Trả về danh sách POI để Frontend hiển thị thay cho lịch trình tối ưu
            found_pois: finalPoisList
        };

    } catch (error) {
        console.error("Lỗi trong quá trình truy vấn API:", error);
        return { error: `Đã xảy ra lỗi máy chủ trong quá trình truy vấn dữ liệu.` };
    }
}

// --- CLI runner để thử nghiệm nhanh bằng node ---
// Sử dụng: node src/components/api_plan_handler.js "Vung Tau, Vietnam" "nhà hàng,quán ăn"
async function runCli() {
    const argv = process.argv.slice(2);
    if (argv.length === 0) return;
    const city = argv[0];
    const prefsArg = argv[1] || 'nhà hàng';
    const preferences = prefsArg.split(',').map(s => s.trim()).filter(Boolean);

    console.log(`Querying Overpass for city=${city} preferences=${preferences.join(',')}`);

    const fakeReq = { body: { city, preferences } };
    try {
        const result = await planHandler(fakeReq);
        if (result.error) {
            console.error('Error:', result.error);
            return;
        }
        console.log(`Found ${result.total_pois_found} POIs in ${result.city}`);
        for (const poi of result.found_pois.slice(0, 30)) {
            console.log(`- ${poi.name} | ${poi.category} | ${poi.lat},${poi.lon} | hours: ${poi.opening_hours}`);
        }
    } catch (err) {
        console.error('Unexpected error:', err);
    }
}

// Nếu chạy trực tiếp bằng node (module entrypoint), chạy CLI và đảm bảo Node đợi hoàn thành
// Use import.meta.main (ESM) to avoid executing when module is imported by Next.js
try {
    if (typeof process !== 'undefined' && process.argv && process.argv.length > 2 && typeof import.meta !== 'undefined' && import.meta.main) {
        runCli()
            .then(() => process.exit(0))
            .catch(err => {
                console.error(err);
                process.exit(1);
            });
    }
} catch (e) {
    // import.meta may not be available in some environments; do nothing
}

// Export planHandler so Next.js API route can import it
export { planHandler };