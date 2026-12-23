// The weather at one place, right now, straight from a public weather service to the visitor's browser: no key, no server.
//
// 'met.no'      The Norwegian Meteorological Institute. Free, for business too, with a credit. They ask busy sites (more than
//               20 calls a second, all visitors together) to put a cache of their own in between.
// 'open-meteo'  Free for non-commercial use only.
// Or give your own: an async function ([lng, lat]) => weather.
const round = (n) => Math.round(n * 100) / 100; // about a kilometre: enough for weather, kinder to the service, and to the visitor

/** Calm and dry: what an effect starts from. `rain` and `snow` in millimetres an hour, `wind` in metres a second. */
export const CALM = {
  rain: 0,
  snow: 0,
  clouds: 0,
  fog: 0,
  thunder: false,
  wind: 1.5,
  from: 240,
  degrees: null,
  words: 'Clear',
  credit: null,
};

const WORDS = [
  ['thunder', 'Thunder'], ['sleet', 'Sleet'], ['snow', 'Snow'],
  ['heavyrain', 'Heavy rain'],
  ['lightrain', 'Light rain'], ['rain', 'Rain'], ['fog', 'Fog'],
  ['partlycloudy', 'Some clouds'], ['cloudy', 'Cloudy'], ['fair', 'Fair'], ['clearsky', 'Clear']
];
async function fromMetNo([lng, lat]) {
  const res = await fetch(`https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${round(lat)}&lon=${round(lng)}`);
  if (!res.ok) throw new Error(`The weather service answered ${res.status}`);
  const all = (await res.json()).properties.timeseries;
  const now = Date.now();
  const at = all.reduce((best, t) => (Math.abs(Date.parse(t.time) - now) < Math.abs(Date.parse(best.time) - now) ? t : best), all[0]);
  const i = at.data.instant.details;
  const next = at.data.next_1_hours ?? at.data.next_6_hours;
  const code = next?.summary?.symbol_code ?? '';
  const wet = next?.details?.precipitation_amount ?? 0;
  const white = /snow/.test(code) ? 1 : /sleet/.test(code) ? 0.5 : 0;
  return {
    rain: wet * (1 - white), snow: wet * white, clouds: (i.cloud_area_fraction ?? 0) / 100, fog: /fog/.test(code) ? 1 : (i.fog_area_fraction ?? 0) / 100, thunder: /thunder/.test(code), wind: i.wind_speed ?? 0, from: i.wind_from_direction ?? 0, degrees: Math.round(i.air_temperature),
    words: WORDS.find(([k]) => code.includes(k))?.[1] ?? 'Clear', credit: { text: 'Weather: MET Norway', href: 'https://www.met.no/en' },
  };
}
async function fromOpenMeteo([lng, lat]) {
  const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${round(lat)}&longitude=${round(lng)}&current=temperature_2m,rain,showers,snowfall,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m&wind_speed_unit=ms`);
  if (!res.ok) throw new Error(`The weather service answered ${res.status}`);
  const c = (await res.json()).current;
  const code = c.weather_code;
  const rain = (c.rain ?? 0) + (c.showers ?? 0);
  const snow = (c.snowfall ?? 0) * 1.4;
  return {
    rain, snow, clouds: (c.cloud_cover ?? 0) / 100, fog: code === 45 || code === 48 ? 1 : 0, thunder: code >= 95, wind: c.wind_speed_10m ?? 0, from: c.wind_direction_10m ?? 0, degrees: Math.round(c.temperature_2m),
    words: code >= 95 ? 'Thunder' : snow > 0 ? 'Snow' : rain > 4 ? 'Heavy rain' : rain > 0 ? 'Rain' : code === 45 || code === 48 ? 'Fog' : c.cloud_cover > 80 ? 'Cloudy' : c.cloud_cover > 25 ? 'Some clouds' : 'Clear', credit: { text: 'Weather: Open-Meteo', href: 'https://open-meteo.com/' },
  };
}
const SOURCES = { 'met.no': fromMetNo, 'open-meteo': fromOpenMeteo }, KEEP = 30 * 60e3, known = new Map();

/** The weather there. Kept for half an hour, so moving about the map does not ask again and again. */
export function weatherAt(at, from = 'met.no') {
  const ask = typeof from === 'function' ? from : SOURCES[from];
  if (!ask)
    return Promise.reject(new Error(`No weather service called ${from}`));
  const key = `${typeof from === 'function' ? 'own' : from} ${at.map((n) => Math.round(n * 5)).join()}`;
  const had = known.get(key);
  if (had && Date.now() - had.when < KEEP)
    return had.weather;
  const weather = Promise.resolve(ask(at)).then((w) => ({ ...CALM, ...w }));
  known.set(key, { when: Date.now(), weather });
  weather.catch(() => known.delete(key));
  return weather;
}
