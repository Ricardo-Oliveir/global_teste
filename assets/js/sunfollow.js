// Siga o Sol: escolhe cidades reais da lista onde o Sol está nascendo / se pondo agora (ou onde é madrugada).
// Usa a altura real do Sol (clock.js), então acompanha as estações do ano. Não inventa nada: só cidades do cities.json.
import { sunElevation } from './clock.js';

export const SUN_MODES = {
  sunrise: { label: 'Amanhecer', icon: '🌅', note: 'cidades onde o Sol está nascendo agora' },
  sunset: { label: 'Entardecer', icon: '🌇', note: 'cidades onde o Sol está se pondo agora' },
  night: { label: 'Madrugada', icon: '🌙', note: 'cidades em plena madrugada' }
};

export const solarHour = (lon, d = new Date()) => (((d.getUTCHours() + d.getUTCMinutes() / 60 + d.getUTCSeconds() / 3600 + lon / 15) % 24) + 24) % 24;

// o Sol "nasce" quando está um pouco abaixo/acima do horizonte e a hora solar é de manhã; "se põe" à tarde
function match(mode, c, d, wide){
  const el = sunElevation(c.a, c.o, d), h = solarHour(c.o, d);
  if (mode === 'night') return h >= (wide ? 0 : 1) && h <= (wide ? 5 : 4) && el < -12;
  const lo = wide ? -6 : -1.5, hi = wide ? 18 : 10;
  return el >= lo && el <= hi && (mode === 'sunrise' ? h < 12 : h >= 12);
}

// sorteia primeiro o país, para a Europa e os EUA não dominarem; evita repetir cidades recentes e o país atual
export function pickSun(cities, mode, recent, cur, d = new Date()){
  for (const wide of [false, true]){
    const by = new Map();
    for (const c of cities){ if (recent.has(c) || (cur && c.c === cur.c) || !match(mode, c, d, wide)) continue; if (!by.has(c.c)) by.set(c.c, []); by.get(c.c).push(c); }
    if (by.size){ const g = [...by.values()]; const l = g[Math.floor(Math.random() * g.length)]; return l[Math.floor(Math.random() * l.length)]; }
  }
  return null;
}
