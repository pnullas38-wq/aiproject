/**
 * Weather: Open-Meteo (no API key).
 * News: BBC World RSS via allorigins CORS helper (best-effort; may fail if helper is down).
 */

export async function fetchWeather(lat, lon) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`;
  const r = await fetch(url);
  if (!r.ok) throw new Error('Weather service unavailable');
  const data = await r.json();
  const c = data.current;
  return {
    temp: c.temperature_2m,
    humidity: c.relative_humidity_2m,
    wind: c.wind_speed_10m,
    code: c.weather_code,
    time: c.time,
  };
}

const RSS_URL = 'https://feeds.bbci.co.uk/news/world/rss.xml';

export async function fetchNewsHeadlines(limit = 8) {
  const proxy = `https://api.allorigins.win/raw?url=${encodeURIComponent(RSS_URL)}`;
  const r = await fetch(proxy);
  if (!r.ok) throw new Error('News proxy failed');
  const xmlText = await r.text();
  const doc = new DOMParser().parseFromString(xmlText, 'text/xml');
  const items = [...doc.querySelectorAll('item')].slice(0, limit);
  return items.map((el) => ({
    title: el.querySelector('title')?.textContent?.trim() || '',
    link: el.querySelector('link')?.textContent?.trim() || '',
    pubDate: el.querySelector('pubDate')?.textContent?.trim() || '',
  }));
}

export function weatherCodeLabel(code) {
  const wmo = {
    0: 'Clear',
    1: 'Mainly clear',
    2: 'Partly cloudy',
    3: 'Overcast',
    45: 'Fog',
    48: 'Fog',
    51: 'Drizzle',
    61: 'Rain',
    63: 'Rain',
    65: 'Heavy rain',
    71: 'Snow',
    80: 'Rain showers',
    95: 'Thunderstorm',
  };
  return wmo[code] || 'Mixed';
}
