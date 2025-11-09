// Simple script to fetch Open-Meteo daily forecast and print result
// Usage: node scripts/get_weather_example.js [lat] [lon] [startDate] [endDate]
// Example: node scripts/get_weather_example.js 21.0285 105.8542 2025-11-10 2025-11-16

const [, , latArg, lonArg, startArg, endArg] = process.argv;

const lat = latArg || '21.0285'; // Hanoi
const lon = lonArg || '105.8542';

const today = new Date();
const defaultStart = startArg || today.toISOString().slice(0, 10);
const defaultEnd = endArg || new Date(Date.now() + 6 * 24 * 3600 * 1000).toISOString().slice(0, 10); // 7 days

const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    daily: 'temperature_2m_max,temperature_2m_min,weathercode,precipitation_sum,precipitation_probability_max,windspeed_10m_max',
    start_date: defaultStart,
    end_date: defaultEnd,
    timezone: 'auto'
});

const url = `https://api.open-meteo.com/v1/forecast?${params.toString()}`;

async function run() {
    try {
        console.log('Fetching Open-Meteo URL:', url);
        const res = await fetch(url);
        if (!res.ok) {
            const txt = await res.text().catch(() => '');
            console.error('Open-Meteo returned', res.status, res.statusText, txt);
            process.exit(2);
        }
        const data = await res.json();
        console.log(JSON.stringify(data, null, 2));
    } catch (e) {
        console.error('Fetch failed:', e && e.message ? e.message : e);
        process.exit(1);
    }
}

run();
