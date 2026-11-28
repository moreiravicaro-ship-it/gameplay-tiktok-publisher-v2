import { createCanvas, loadImage, registerFont } from 'canvas';
import fs from 'fs';
import path from 'path';

/**
 * Generate cover images for each platform using node-canvas
 * Safe zones:
 * - TikTok: bottom 15%, sides 5% (profile pic, caption, buttons)
 * - Reels: bottom 20%, sides 5% (caption, music, share buttons)
 * - Shorts: bottom 25% center (subscribe, like, comment buttons)
 */
export async function generateCovers(options) {
  const {
    gameName, genre, handles, link, languages, platforms,
    videos, analysis, genreTemplate, locales, outputDir
  } = options;

  const totalParts = videos.length;
  const width = 1080;
  const height = 1920;

  // Platform safe zone configs
  const safeZones = {
    tiktok: { bottom: 0.15, left: 0.05, right: 0.05, top: 0.10 },
    reels: { bottom: 0.20, left: 0.05, right: 0.05, top: 0.08 },
    shorts: { bottom: 0.25, left: 0.10, right: 0.10, top: 0.05 }
  };

  // Color schemes per genre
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

  const colors = genreColors[genre] || genreColors['rpg'];

  // Register custom font if available
  try {
    registerFont(path.join(process.cwd(), 'templates', 'fonts', 'GamerFont.ttf'), { family: 'GamerFont' });
  } catch (e) {
    // Font not found, use system fonts
  }

  for (let i = 0; i < totalParts; i++) {
    const partNum = i + 1;

    for (const platform of platforms) {
      const canvas = createCanvas(width, height);
      const ctx = canvas.getContext('2d');

      // Background
      drawBackground(ctx, width, height, colors, genre);

      // Safe zone overlay (semi-transparent for reference)
      drawSafeZoneGuide(ctx, width, height, safeZones[platform]);

      // Game title (top safe area)
      drawGameTitle(ctx, width, height, gameName, colors, safeZones[platform]);

      // Part number (center)
      drawPartNumber(ctx, width, height, partNum, totalParts, colors, safeZones[platform]);

      // Platform badge
      drawPlatformBadge(ctx, width, height, platform, colors, safeZones[platform]);

      // Handle/branding (bottom safe area)
      drawHandle(ctx, width, height, handles, platform, colors, safeZones[platform]);

      // Episode title if available
      const episodeTitle = getEpisodeTitle(partNum, genreTemplate);
      if (episodeTitle) {
        drawEpisodeTitle(ctx, width, height, episodeTitle, colors, safeZones[platform]);
      }

      // Save
      const filename = `parte_${String(partNum).padStart(2, '0')}_cover_${platform}.png`;
      const filepath = path.join(outputDir, 'assets', 'covers', filename);
      const buffer = canvas.toBuffer('image/png');
      fs.writeFileSync(filepath, buffer);
    }

    // Also generate a universal cover (no platform badge)
    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext('2d');
    drawBackground(ctx, width, height, colors, genre);
    drawSafeZoneGuide(ctx, width, height, { bottom: 0.20, left: 0.05, right: 0.05, top: 0.08 });
    drawGameTitle(ctx, width, height, gameName, colors, { bottom: 0.20, left: 0.05, right: 0.05, top: 0.08 });
    drawPartNumber(ctx, width, height, partNum, totalParts, colors, { bottom: 0.20, left: 0.05, right: 0.05, top: 0.08 });
    drawHandle(ctx, width, height, handles, 'universal', colors, { bottom: 0.20, left: 0.05, right: 0.05, top: 0.08 });
    const episodeTitle = getEpisodeTitle(partNum, genreTemplate);
    if (episodeTitle) drawEpisodeTitle(ctx, width, height, episodeTitle, colors, { bottom: 0.20, left: 0.05, right: 0.05, top: 0.08 });

    const universalFile = `parte_${String(partNum).padStart(2, '0')}_cover_universal.png`;
    fs.writeFileSync(path.join(outputDir, 'assets', 'covers', universalFile), canvas.toBuffer('image/png'));
  }

  console.log(`  Generated covers for ${totalParts} parts × ${platforms.length + 1} variants`);
}

function drawBackground(ctx, width, height, colors, genre) {
  // Gradient background
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, colors.bg);
  gradient.addColorStop(0.5, darkenColor(colors.bg, 20));
  gradient.addColorStop(1, colors.bg);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // Decorative elements based on genre
  drawGenrePattern(ctx, width, height, colors, genre);
}

function drawGenrePattern(ctx, width, height, colors, genre) {
  ctx.globalAlpha = 0.05;
  ctx.fillStyle = colors.primary;

  switch (genre) {
    case 'souls-like':
    case 'horror':
      // Dark atmospheric particles
      for (let i = 0; i < 50; i++) {
        const x = Math.random() * width;
        const y = Math.random() * height;
        const r = Math.random() * 3 + 1;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    case 'fps':
      // Grid/tech lines
      ctx.strokeStyle = colors.primary;
      ctx.lineWidth = 1;
      for (let x = 0; x < width; x += 80) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      break;
    case 'racing':
      // Speed lines
      ctx.strokeStyle = colors.accent;
      ctx.lineWidth = 2;
      for (let i = 0; i < 20; i++) {
        const y = Math.random() * height;
        const x1 = -100;
        const x2 = width + 100;
        ctx.beginPath();
        ctx.moveTo(x1, y);
        ctx.lineTo(x2, y + Math.random() * 50 - 25);
        ctx.stroke();
      }
      break;
    default:
      // Subtle geometric shapes
      for (let i = 0; i < 30; i++) {
        const x = Math.random() * width;
        const y = Math.random() * height;
        const size = Math.random() * 100 + 20;
        ctx.beginPath();
        ctx.rect(x, y, size, size);
        ctx.fill();
      }
  }
  ctx.globalAlpha = 1;
}

function drawSafeZoneGuide(ctx, width, height, safeZone) {
  // Draw safe zone boundaries (very subtle)
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.lineWidth = 1;
  ctx.setLineDash([10, 10]);

  const left = width * safeZone.left;
  const right = width * (1 - safeZone.right);
  const top = height * safeZone.top;
  const bottom = height * (1 - safeZone.bottom);

  ctx.strokeRect(left, top, right - left, bottom - top);
  ctx.setLineDash([]);
}

function drawGameTitle(ctx, width, height, gameName, colors, safeZone) {
  const top = height * safeZone.top;
  const maxWidth = width * (1 - safeZone.left - safeZone.right);

  ctx.fillStyle = colors.primary;
  ctx.font = 'bold 64px "Arial Black", "Helvetica Neue", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';

  // Text with stroke for visibility
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 4;
  ctx.strokeText(gameName, width / 2, top + 20, maxWidth);
  ctx.fillText(gameName, width / 2, top + 20, maxWidth);
}

function drawPartNumber(ctx, width, height, partNum, totalParts, colors, safeZone) {
  const centerY = height / 2;

  // "PARTE" label
  ctx.fillStyle = colors.accent;
  ctx.font = 'bold 36px "Arial", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  ctx.fillText('PARTE', width / 2, centerY - 10);

  // Part number
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 180px "Arial Black", "Impact", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.strokeStyle = colors.primary;
  ctx.lineWidth = 8;
  ctx.strokeText(String(partNum), width / 2, centerY + 30);
  ctx.fillText(String(partNum), width / 2, centerY + 30);

  // Total parts
  ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.font = '28px "Arial", sans-serif';
  ctx.textBaseline = 'top';
  ctx.fillText(`de ${totalParts}`, width / 2, centerY + 120);
}

function drawPlatformBadge(ctx, width, height, platform, colors, safeZone) {
  const badges = {
    tiktok: { text: 'TIKTOK', color: '#000000', bg: '#FFFFFF', icon: '🎵' },
    reels: { text: 'REELS', color: '#FFFFFF', bg: 'linear-gradient(45deg, #F58529, #DD2A7B, #8134AF, #515BD4)', icon: '📹' },
    shorts: { text: 'SHORTS', color: '#000000', bg: '#FF0000', icon: '▶️' }
  };

  const badge = badges[platform] || badges.tiktok;
  const right = width * (1 - safeZone.right);
  const top = height * safeZone.top + 80;

  ctx.fillStyle = badge.bg;
  if (typeof badge.bg === 'string' && badge.bg.startsWith('linear-gradient')) {
    const gradient = ctx.createLinearGradient(right - 140, top, right, top + 40);
    gradient.addColorStop(0, '#F58529');
    gradient.addColorStop(0.33, '#DD2A7B');
    gradient.addColorStop(0.66, '#8134AF');
    gradient.addColorStop(1, '#515BD4');
    ctx.fillStyle = gradient;
  }

  ctx.beginPath();
  ctx.roundRect(right - 150, top, 140, 40, 8);
  ctx.fill();

  ctx.fillStyle = badge.color;
  ctx.font = 'bold 18px "Arial", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(badge.text, right - 80, top + 20);
}

function drawHandle(ctx, width, height, handles, platform, colors, safeZone) {
  const bottom = height * (1 - safeZone.bottom);
  const handle = handles[platform] || handles.tiktok || handles.instagram || '@seucanal';

  ctx.fillStyle = colors.accent;
  ctx.font = 'bold 28px "Arial", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  ctx.fillText(handle, width / 2, bottom - 20);

  // Link indicator
  ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
  ctx.font = '20px "Arial", sans-serif';
  ctx.fillText('Link na bio 👆', width / 2, bottom + 10);
}

function drawEpisodeTitle(ctx, width, height, title, colors, safeZone) {
  const centerY = height / 2 + 180;
  const maxWidth = width * (1 - safeZone.left - safeZone.right) - 40;

  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.font = 'italic 32px "Georgia", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Wrap text
  const words = title.split(' ');
  let line = '';
  const lines = [];

  for (const word of words) {
    const testLine = line + word + ' ';
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && line) {
      lines.push(line);
      line = word + ' ';
    } else {
      line = testLine;
    }
  }
  if (line) lines.push(line);

  lines.forEach((l, i) => {
    ctx.fillText(l.trim(), width / 2, centerY + i * 40);
  });
}

function getEpisodeTitle(partNum, genreTemplate) {
  return genreTemplate.titles?.[partNum]?.base || null;
}

function darkenColor(hex, percent) {
  const num = parseInt(hex.replace('#', ''), 16);
  const amt = Math.round(2.55 * percent);
  const R = Math.max(0, (num >> 16) - amt);
  const G = Math.max(0, ((num >> 8) & 0x00FF) - amt);
  const B = Math.max(0, (num & 0x0000FF) - amt);
  return '#' + (0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1);
}

// Extend CanvasRenderingContext2D with roundRect if not available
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