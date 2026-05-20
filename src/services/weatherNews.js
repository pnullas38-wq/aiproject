export async function fetchWeather(lat = 12.97, lon = 77.59) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=auto`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Weather fetch failed');
  return res.json();
}

export async function fetchLocation() {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve({ lat: 12.97, lon: 77.59, city: 'Bengaluru' });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({
        lat: pos.coords.latitude,
        lon: pos.coords.longitude,
        city: 'Your Location',
      }),
      () => resolve({ lat: 12.97, lon: 77.59, city: 'Bengaluru' }),
      { timeout: 8000 }
    );
  });
}

const WMO_CODES = {
  0: 'Clear', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
  45: 'Fog', 48: 'Fog', 51: 'Drizzle', 61: 'Rain', 63: 'Rain',
  65: 'Heavy rain', 71: 'Snow', 80: 'Showers', 95: 'Thunderstorm',
};

export const weatherLabel = (code) => WMO_CODES[code] ?? 'Unknown';

export async function fetchBBCHeadlines() {
  const proxy = 'https://api.allorigins.win/raw?url=';
  const feed = encodeURIComponent('https://feeds.bbci.co.uk/news/rss.xml');
  const res = await fetch(`${proxy}${feed}`);
  if (!res.ok) throw new Error('News fetch failed');
  const text = await res.text();
  const parser = new DOMParser();
  const doc = parser.parseFromString(text, 'text/xml');
  const items = [...doc.querySelectorAll('item')].slice(0, 12).map((item) => ({
    title: item.querySelector('title')?.textContent ?? '',
    link: item.querySelector('link')?.textContent ?? '',
    pubDate: item.querySelector('pubDate')?.textContent ?? '',
  }));
  return items;
}

export function generateBriefing(weather, headlines, userName = 'Ullas') {
  const temp = weather?.current?.temperature_2m;
  const label = weatherLabel(weather?.current?.weather_code);
  const top = headlines?.[0]?.title ?? 'No headlines available';
  return `Good day, ${userName}. Current conditions: ${label}, ${temp}°C. Top headline: ${top}. All systems nominal.`;
}
