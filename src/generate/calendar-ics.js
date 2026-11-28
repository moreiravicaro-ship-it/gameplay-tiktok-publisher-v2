import { createCalendar, createEvent } from 'ics';
import { createCanvas } from 'canvas';
import fs from 'fs';
import path from 'path';

/**
 * Generate calendar files: .ics (importable), .html (visual), .png (for stories)
 */
export async function generateCalendar(options) {
  const {
    gameName, genre, handles, link, languages, platforms,
    videos, analysis, genreTemplate, locales, outputDir
  } = options;

  const totalParts = videos.length;
  const scheduleDates = generateScheduleDates(totalParts);

  // 1. Generate .ics file
  await generateICS(scheduleDates, gameName, platforms, handles, outputDir);

  // 2. Generate .html visual calendar
  await generateHTMLCalendar(scheduleDates, gameName, platforms, handles, genre, outputDir);

  // 3. Generate .png calendar image (for stories/posts)
  await generatePNGCalendar(scheduleDates, gameName, platforms, genre, outputDir);

  console.log(`  Generated calendar: .ics, .html, .png for ${totalParts} parts`);
}

function generateScheduleDates(totalParts) {
  const dates = [];
  const startDate = getNextMonday();

  const weekdayHours = ['11:00', '15:00', '19:00', '22:00'];
  const weekendHours = ['10:00', '13:00', '16:00', '19:00', '21:00'];

  let currentDate = new Date(startDate);
  let partIndex = 0;

  while (partIndex < totalParts) {
    const dayOfWeek = currentDate.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const hours = isWeekend ? weekendHours : weekdayHours;
    const partsToday = Math.min(isWeekend ? 3 : 4, totalParts - partIndex);

    for (let h = 0; h < partsToday; h++) {
      if (partIndex >= totalParts) break;

      const dateStr = currentDate.toISOString().split('T')[0];
      const timeStr = hours[h % hours.length];

      dates.push({
        part: partIndex + 1,
        date: dateStr,
        time: timeStr,
        dayOfWeek: ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'][dayOfWeek],
        isWeekend
      });

      partIndex++;
    }

    currentDate.setDate(currentDate.getDate() + 1);
  }

  return dates;
}

function getNextMonday() {
  const today = new Date();
  const dayOfWeek = today.getDay();
  const daysUntilMonday = dayOfWeek === 0 ? 1 : dayOfWeek === 1 ? 0 : 8 - dayOfWeek;
  const nextMonday = new Date(today);
  nextMonday.setDate(today.getDate() + daysUntilMonday);
  nextMonday.setHours(0, 0, 0, 0);
  return nextMonday;
}

async function generateICS(scheduleDates, gameName, platforms, handles, outputDir) {
  const events = [];

  for (const item of scheduleDates) {
    const [year, month, day] = item.date.split('-').map(Number);
    const [hour, minute] = item.time.split(':').map(Number);

    for (const platform of platforms) {
      // Stagger times
      let eventHour = hour;
      let eventMinute = minute;
      if (platform === 'reels') {
        eventHour += 2;
        eventMinute += 30;
      } else if (platform === 'shorts') {
        eventHour += 5;
      }

      // Normalize time
      if (eventMinute >= 60) {
        eventHour += Math.floor(eventMinute / 60);
        eventMinute = eventMinute % 60;
      }

      const title = `[${platform.toUpperCase()}] ${gameName} - Parte ${item.part}`;
      const description = `Publicar Parte ${item.part} no ${platform.charAt(0).toUpperCase() + platform.slice(1)}
Handle: ${handles[platform] || handles.tiktok || handles.instagram}
Link: ${link || 'linktree.seucanal'}

Checklist:
- [ ] Legendas nativas
- [ ] Cover/Thumbnail
- [ ] Hashtags
- [ ] CTA rotativo
- [ ] Responder comentários (1h)`;

      events.push(createEvent({
        title,
        description,
        start: [year, month, day, eventHour, eventMinute],
        duration: { minutes: 30 },
        categories: [platform, 'gaming', gameName],
        location: 'Online',
        url: link,
        status: 'CONFIRMED',
        busystatus: 'BUSY'
      }));
    }
  }

  const { error, value } = createCalendar(events);
  if (error) throw error;

  fs.writeFileSync(path.join(outputDir, 'calendar', 'schedule.ics'), value);
}

async function generateHTMLCalendar(scheduleDates, gameName, platforms, handles, genre, outputDir) {
  const colors = getGenreColors(genre);
  const platformColors = {
    tiktok: '#000000',
    reels: 'linear-gradient(45deg, #F58529, #DD2A7B, #8134AF, #515BD4)',
    shorts: '#FF0000'
  };

  // Group by week
  const weeks = groupByWeek(scheduleDates);

  let html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Cronograma ${gameName} - TikTok/Reels/Shorts</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Segoe UI', system-ui, sans-serif; }
    body { background: ${colors.bg}; color: #fff; min-height: 100vh; padding: 20px; }
    .container { max-width: 1000px; margin: 0 auto; }
    header { text-align: center; margin-bottom: 30px; padding: 20px; background: ${colors.primary}22; border-radius: 16px; border: 1px solid ${colors.primary}44; }
    h1 { font-size: 2rem; color: ${colors.primary}; margin-bottom: 8px; }
    .meta { color: #aaa; font-size: 0.9rem; }
    .week { margin-bottom: 30px; }
    .week h2 { font-size: 1.3rem; color: ${colors.accent}; margin-bottom: 16px; padding-bottom: 8px; border-bottom: 2px solid ${colors.primary}44; }
    .day { background: rgba(255,255,255,0.05); border-radius: 12px; padding: 16px; margin-bottom: 12px; border: 1px solid rgba(255,255,255,0.1); }
    .day-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
    .day-name { font-weight: bold; font-size: 1.1rem; }
    .day-date { color: #888; font-size: 0.9rem; }
    .video { display: flex; align-items: center; gap: 12px; padding: 12px; background: rgba(255,255,255,0.03); border-radius: 8px; margin-bottom: 8px; border-left: 4px solid; }
    .video:last-child { margin-bottom: 0; }
    .video-time { font-weight: bold; min-width: 60px; color: ${colors.accent}; }
    .video-platform { padding: 4px 10px; border-radius: 6px; font-size: 0.75rem; font-weight: bold; color: #fff; text-transform: uppercase; }
    .video-title { flex: 1; font-size: 0.9rem; }
    .video-part { color: #888; font-size: 0.8rem; }
    .legend { display: flex; gap: 16px; justify-content: center; margin-top: 30px; padding: 20px; background: rgba(255,255,255,0.03); border-radius: 12px; flex-wrap: wrap; }
    .legend-item { display: flex; align-items: center; gap: 8px; font-size: 0.85rem; }
    .legend-color { width: 20px; height: 20px; border-radius: 4px; }
    @media print { body { background: #fff; color: #000; } .video { border: 1px solid #ddd; } }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <h1>📅 Cronograma: ${gameName}</h1>
      <div class="meta">Série de ${scheduleDates.length} partes | ${platforms.map(p => p.charAt(0).toUpperCase() + p.slice(1)).join(' + ')} | @vicecityclipe1</div>
    </header>`;

  for (const [weekLabel, days] of Object.entries(weeks)) {
    html += `<div class="week"><h2>${weekLabel}</h2>`;
    for (const day of days) {
      html += `<div class="day">
        <div class="day-header">
          <span class="day-name">${day.dayOfWeek}</span>
          <span class="day-date">${day.date}</span>
        </div>`;

      // Group videos by time for this day
      const dayVideos = scheduleDates.filter(d => d.date === day.date);
      for (const video of dayVideos) {
        for (const platform of platforms) {
          let time = video.time;
          if (platform === 'reels') time = addTime(time, 2.5);
          else if (platform === 'shorts') time = addTime(time, 5);

          const platformColor = platformColors[platform];
          const platformLabel = platform.charAt(0).toUpperCase() + platform.slice(1);
          const gradientStyle = platform === 'reels' ? `background: ${platformColor};` : `background: ${platformColor};`;

          html += `<div class="video" style="border-left-color: ${platform === 'reels' ? '#F58529' : platformColor};">
            <span class="video-time">${time}</span>
            <span class="video-platform" style="${gradientStyle}">${platformLabel}</span>
            <span class="video-title">${gameName} - Parte ${video.part}</span>
            <span class="video-part">#${video.part}</span>
          </div>`;
        }
      }

      html += `</div>`;
    }
    html += `</div>`;
  }

  html += `<div class="legend">
    <div class="legend-item"><span class="legend-color" style="background: #000;"></span> TikTok</div>
    <div class="legend-item"><span class="legend-color" style="background: linear-gradient(45deg, #F58529, #DD2A7B, #8134AF, #515BD4);"></span> Reels</div>
    <div class="legend-item"><span class="legend-color" style="background: #FF0000;"></span> Shorts</div>
  </div>
  </div>
</body></html>`;

  fs.writeFileSync(path.join(outputDir, 'calendar', 'schedule.html'), html);
}

async function generatePNGCalendar(scheduleDates, gameName, platforms, genre, outputDir) {
  const width = 1080;
  const height = 1920;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');
  const colors = getGenreColors(genre);

  // Background
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, colors.bg);
  gradient.addColorStop(1, darkenColor(colors.bg, 30));
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // Title
  ctx.fillStyle = colors.primary;
  ctx.font = 'bold 52px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText(`📅 CRONOGRAMA ${gameName.toUpperCase()}`, width / 2, 40);

  ctx.fillStyle = colors.accent;
  ctx.font = '24px "Arial", sans-serif';
  ctx.fillText(`${scheduleDates.length} partes • ${platforms.map(p => p.toUpperCase()).join(' + ')}`, width / 2, 100);
  ctx.fillText('@vicecityclipe1', width / 2, 130);

  // Calendar grid
  const weeks = groupByWeek(scheduleDates);
  const weekCount = Object.keys(weeks).length;
  const startY = 190;
  const weekHeight = (height - startY - 80) / weekCount;

  let weekIndex = 0;
  for (const [weekLabel, days] of Object.entries(weeks)) {
    const weekY = startY + weekIndex * weekHeight;

    // Week label
    ctx.fillStyle = colors.accent;
    ctx.font = 'bold 24px "Arial", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(weekLabel, 40, weekY + 30);

    // Days
    const dayWidth = (width - 80) / 7;
    days.forEach((day, dayIdx) => {
      const x = 40 + dayIdx * dayWidth;
      const y = weekY + 60;

      // Day box
      ctx.fillStyle = 'rgba(255,255,255,0.05)';
      ctx.strokeStyle = 'rgba(255,255,255,0.1)';
      ctx.lineWidth = 1;
      ctx.roundRect(x, y, dayWidth - 10, weekHeight - 80, 8);
      ctx.fill();
      ctx.stroke();

      // Day name
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 16px "Arial", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(day.dayOfWeek, x + dayWidth/2 - 5, y + 25);

      // Date
      ctx.fillStyle = '#888888';
      ctx.font = '14px "Arial", sans-serif';
      ctx.fillText(day.date.split('-')[2], x + dayWidth/2 - 5, y + 45);

      // Videos for this day (max 3 to fit)
      const dayVideos = scheduleDates.filter(d => d.date === day.date).slice(0, 3);
      dayVideos.forEach((video, vIdx) => {
        const vY = y + 70 + vIdx * 45;
        for (let p = 0; p < platforms.length; p++) {
          const platform = platforms[p];
          const platformColors = {
            tiktok: '#000000',
            reels: '#F58529',
            shorts: '#FF0000'
          };
          const color = platformColors[platform] || '#FFFFFF';
          const label = platform.slice(0, 2).toUpperCase();

          ctx.fillStyle = color;
          ctx.roundRect(x + 5 + p * 30, vY, 25, 20, 4);
          ctx.fill();

          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 10px "Arial", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(label, x + 5 + p * 30 + 12.5, vY + 14);
        }

        // Part number
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 14px "Arial", sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(`#${video.part}`, x + dayWidth - 20, vY + 16);
      });
    });

    weekIndex++;
  }

  // Footer
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  ctx.font = '14px "Arial", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Horários: 11h • 15h • 19h • 22h (semana) | 10h • 13h • 16h • 19h • 21h (fds)', width / 2, height - 40);
  ctx.fillText('Cross-post: TikTok → Reels +2.5h → Shorts +5h', width / 2, height - 20);

  const buffer = canvas.toBuffer('image/png');
  fs.writeFileSync(path.join(outputDir, 'calendar', 'schedule.png'), buffer);
}

function groupByWeek(scheduleDates) {
  const weeks = {};
  for (const item of scheduleDates) {
    const date = new Date(item.date + 'T00:00:00');
    const weekNum = Math.ceil(date.getDate() / 7);
    const month = date.toLocaleString('pt-BR', { month: 'long' });
    const label = `Semana ${weekNum} (${month})`;
    if (!weeks[label]) weeks[label] = [];
    weeks[label].push(item);
  }
  return weeks;
}

function addTime(timeStr, hours) {
  const [h, m] = timeStr.split(':').map(Number);
  const date = new Date();
  date.setHours(h, m, 0, 0);
  date.setHours(date.getHours() + hours);
  return date.toTimeString().slice(0, 5);
}

function getGenreColors(genre) {
  const genreColors = {
    'souls-like': { primary: '#E74C3C', secondary: '#C0392B', accent: '#F39C12', bg: '#1A1A2E' },
    'fps': { primary: '#3498DB', secondary: '#2980B9', accent: '#E74C3C', bg: '#0D1B2A' },
    'rpg': { primary: '#9B59B6', secondary: '#8E44AD', accent: '#F1C40F', bg: '#1B0A2E' },
    'horror': { primary: '#E74C3C', secondary: '#C0392B', accent: '#ECF0F1', bg: '#0A0A0A' },
    'racing': { primary: '#F39C12', secondary: '#D35400', accent: '#ECF0F1', bg: '#1A1A1A' },
    'sports': { primary: '#27AE60', secondary: '#229954', accent: '#F39C12', bg: '#0D1F0D' },
    'strategy': { primary: '#8E44AD', secondary: '#7D3C98', accent: '#F1C40F', bg: '#1A0D2E' },
    'sandbox': { primary: '#2ECC71', secondary: '#27AE60', accent: '#F39C12', bg: '#0D2E0D' },
    'roguelike': { primary: '#E67E22', secondary: '#D35400', accent: '#ECF0F1', bg: '#2E1A0A' },
    'metroidvania': { primary: '#1ABC9C', secondary: '#16A085', accent: '#F39C12', bg: '#0A2E2E' },
    'cozy': { primary: '#F8B500', secondary: '#F39C12', accent: '#E74C3C', bg: '#FFF8E7' }
  };
  return genreColors[genre] || genreColors['rpg'];
}

function darkenColor(hex, percent) {
  const num = parseInt(hex.replace('#', ''), 16);
  const amt = Math.round(2.55 * percent);
  const R = Math.max(0, (num >> 16) - amt);
  const G = Math.max(0, ((num >> 8) & 0x00FF) - amt);
  const B = Math.max(0, (num & 0x0000FF) - amt);
  return '#' + (0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1);
}

if (!CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function(x, y, w, h, r) {
    if (w < 2 * r) r = w / 2;
    if (h < 2 * r) r = h / 2;
    this.beginPath();
    this.moveTo(x + r, y);
    this.arcTo(x + w, y, x + w, y + h, r);
    this.arcTo(x + w, y + h, x, y + h, r);
    this.arcTo(x, y + h, x, y, r);
    this.arcTo(x, y, x + w, y, r);
    this.closePath();
    return this;
  };
}