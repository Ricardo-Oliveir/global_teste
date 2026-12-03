// Cartão de compartilhamento (imagem 1080×1350 desenhada no canvas, sem dados externos) + compartilhar/baixar/copiar link.
import { sunElevation } from './clock.js';
const rad = Math.PI / 180;

function rng(seed){ let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

// globo de pontos em projeção ortográfica, centrado na cidade; os pontos mudam de brilho conforme dia/noite reais
function dots(c, cx, cy, R, lon0, lat0, d){
  const sl0 = Math.sin(lat0 * rad), cl0 = Math.cos(lat0 * rad);
  for (let lat = -84; lat <= 84; lat += 3){
    const step = 3 / Math.max(.2, Math.cos(lat * rad));
    for (let lon = -180; lon < 180; lon += step){
      const dl = (lon - lon0) * rad, la = lat * rad, cosc = sl0 * Math.sin(la) + cl0 * Math.cos(la) * Math.cos(dl);
      if (cosc <= 0.02) continue;
      const x = cx + R * Math.cos(la) * Math.sin(dl), y = cy - R * (cl0 * Math.sin(la) - sl0 * Math.cos(la) * Math.cos(dl));
      const el = sunElevation(lat, lon, d), day = Math.max(0, Math.min(1, (el + 6) / 20));
      const edge = Math.pow(cosc, .5);
      c.fillStyle = `rgba(${Math.round(70 + 110 * day)},${Math.round(110 + 110 * day)},${Math.round(190 + 60 * day)},${(.18 + .6 * day) * edge})`;
      const r = 1.5 + 1.7 * edge; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    }
  }
}

const wrap = (c, text, x, y, maxW, lh, maxLines = 2) => {
  const words = String(text).split(/\s+/); let line = '', n = 0;
  for (let i = 0; i < words.length; i++){
    const t = line ? line + ' ' + words[i] : words[i];
    if (c.measureText(t).width > maxW && line){ if (++n >= maxLines){ let l = line; while (c.measureText(l + '…').width > maxW && l.length) l = l.slice(0, -1); c.fillText(l + '…', x, y); return y + lh; } c.fillText(line, x, y); y += lh; line = words[i]; } else line = t;
  }
  c.fillText(line, x, y); return y + lh;
};

export function drawCard(cv, { city, country, station, sub, time, isDay, lat, lon, url }){
  const W = 1080, H = 1350, c = cv.getContext('2d'), d = new Date(), fam = getComputedStyle(document.body).fontFamily || 'system-ui, sans-serif';
  cv.width = W; cv.height = H;
  const bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#060a16'); bg.addColorStop(.55, '#0b1330'); bg.addColorStop(1, '#14101f'); c.fillStyle = bg; c.fillRect(0, 0, W, H);
  const r = rng(Math.round((lat + 90) * 1000 + (lon + 180))); c.fillStyle = '#fff';
  for (let i = 0; i < 140; i++){ c.globalAlpha = .15 + r() * .6; c.beginPath(); c.arc(r() * W, r() * 820, .6 + r() * 1.4, 0, 7); c.fill(); } c.globalAlpha = 1;
  const cx = W / 2, cy = 520, R = 360;
  const gl = c.createRadialGradient(cx, cy, R * .8, cx, cy, R * 1.5); gl.addColorStop(0, 'rgba(80,130,255,.28)'); gl.addColorStop(1, 'rgba(80,130,255,0)'); c.fillStyle = gl; c.fillRect(0, 0, W, 1000);
  const body = c.createRadialGradient(cx - R * .3, cy - R * .35, R * .1, cx, cy, R); body.addColorStop(0, '#16275a'); body.addColorStop(1, '#070d22'); c.fillStyle = body; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fill();
  dots(c, cx, cy, R, lon, lat, d);
  c.strokeStyle = 'rgba(140,180,255,.35)'; c.lineWidth = 3; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.stroke();
  // marcador da cidade (sempre no centro) com ondas de rádio
  for (let i = 3; i >= 1; i--){ c.strokeStyle = `rgba(255,93,115,${.16 + (4 - i) * .14})`; c.lineWidth = 4; c.beginPath(); c.arc(cx, cy, 26 + i * 34, 0, 7); c.stroke(); }
  c.fillStyle = '#ff5d73'; c.shadowColor = '#ff5d73'; c.shadowBlur = 30; c.beginPath(); c.arc(cx, cy, 15, 0, 7); c.fill(); c.shadowBlur = 0; c.fillStyle = '#fff'; c.beginPath(); c.arc(cx, cy, 6, 0, 7); c.fill();
  // marca
  c.textAlign = 'left'; c.fillStyle = '#fff'; c.font = `700 40px ${fam}`; c.fillText('GLOBO', 70, 100); const gw = c.measureText('GLOBO ').width; c.fillStyle = '#ff5d73'; c.fillText('SOUND', 70 + gw, 100);
  c.fillStyle = 'rgba(255,255,255,.55)'; c.font = `500 22px ${fam}`; c.fillText('THE WORLD. ONE FREQUENCY.', 70, 138);
  // textos
  c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = `700 92px ${fam}`; let y = 985; c.fillText(city.length > 16 ? city.slice(0, 15) + '…' : city, W / 2, y);
  c.fillStyle = 'rgba(255,255,255,.7)'; c.font = `500 40px ${fam}`; c.fillText(country, W / 2, y + 62);
  c.fillStyle = '#ff8a9b'; c.font = `600 44px ${fam}`; wrap(c, '♪ ' + station, W / 2, y + 140, 900, 54, 1);
  if (sub){ c.fillStyle = 'rgba(255,255,255,.5)'; c.font = `500 28px ${fam}`; c.fillText(sub, W / 2, 1192); }
  c.fillStyle = 'rgba(255,255,255,.85)'; c.font = `600 34px ${fam}`; c.fillText(`${isDay ? '☀' : '☾'}  ${time} agora em ${city.length > 14 ? country : city}`, W / 2, 1252);
  c.fillStyle = 'rgba(255,255,255,.45)'; c.font = `500 28px ${fam}`; c.fillText('Ouça em ' + url.replace(/^https?:\/\//, '').split(/[/?]/)[0], W / 2, 1306);
  return cv;
}

export const toBlob = cv => new Promise(res => cv.toBlob(b => res(b), 'image/png'));

export async function share(blob, { title, text, url }){
  const file = blob && new File([blob], 'globo-sound.png', { type: 'image/png' });
  if (navigator.canShare && file && navigator.canShare({ files: [file] })){ try { await navigator.share({ files: [file], title, text: text + ' ' + url }); return 'ok'; } catch (e){ if (e && e.name === 'AbortError') return 'cancel'; } }
  if (navigator.share){ try { await navigator.share({ title, text, url }); return 'ok'; } catch (e){ if (e && e.name === 'AbortError') return 'cancel'; } }
  return 'unsupported';
}
export async function download(blob){ if (!blob) return; const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'globo-sound.png'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
export async function copy(url){ try { await navigator.clipboard.writeText(url); return true; } catch { return false; } }
