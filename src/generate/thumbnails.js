import { createCanvas, loadImage } from 'canvas';
import fs from 'fs';
import path from 'path';

/**
 * Generate thumbnails for YouTube (1280x720) and Reels cover (1080x1920)
 */
export async function generateThumbnails(options) {
  const {
    gameName, genre, handles, link, languages, platforms,
    videos, analysis, genreTemplate, locales, outputDir
  } = options;

  const totalParts = videos.length;
  const colors = getGenreColors(genre);

  for (let i = 0; i < totalParts; i++) {
    const partNum = i + 1;

    // YouTube Thumbnail (1280x720) - Landscape
    await generateYouTubeThumbnail(partNum, gameName, genreTemplate, colors, outputDir);

    // Reels Cover (1080x1920) - Portrait, different from TikTok cover
    await generateReelsCover(partNum, gameName, genreTemplate, colors, handles, outputDir);
  }

  console.log(`  Generated thumbnails for ${totalParts} parts (YouTube + Reels)`);
}

async function generateYouTubeThumbnail(partNum, gameName, genreTemplate, colors, outputDir) {
  const width = 1280;
  const height = 720;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');

  // Background
  drawYTBackground(ctx, width, height, colors);

  // Game title (large, top)
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 72px "Arial Black", "Impact", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.strokeStyle = colors.primary;
  ctx.lineWidth = 4;
  ctx.strokeText(gameName, width / 2, 40);
  ctx.fillText(gameName, width / 2, 40);

  // Part badge
  drawYTPartBadge(ctx, width, height, partNum, colors);

  // Episode title
  const episodeTitle = genreTemplate.titles?.[partNum]?.base;
  if (episodeTitle) {
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 36px "Arial", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 3;
    ctx.strokeText(episodeTitle, width / 2, height - 100);
    ctx.fillText(episodeTitle, width / 2, height - 100);
  }

  // Channel handle
  ctx.fillStyle = colors.accent;
  ctx.font = 'bold 28px "Arial", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  ctx.fillText('@vicecityclipe1', width / 2, height - 40);

  // Save
  const filename = `parte_${String(partNum).padStart(2, '0')}_youtube_thumb.jpg`;
  const filepath = path.join(outputDir, 'assets', 'thumbnails', filename);
  const buffer = canvas.toBuffer('image/jpeg', { quality: 0.9 });
  fs.writeFileSync(filepath, buffer);
}

async function generateReelsCover(partNum, gameName, genreTemplate, colors, handles, outputDir) {
  const width = 1080;
  const height = 1920;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');

  // Background - Reels style (more vibrant)
  drawReelsBackground(ctx, width, height, colors);

  // Game title
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 56px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 3;
  ctx.strokeText(gameName, width / 2, 80);
  ctx.fillText(gameName, width / 2, 80);

  // Part number (large center)
  ctx.fillStyle = colors.accent;
  ctx.font = 'bold 160px "Arial Black", "Impact", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.strokeStyle = colors.primary;
  ctx.lineWidth = 6;
  ctx.strokeText(String(partNum), width / 2, height / 2 - 50);
  ctx.fillText(String(partNum), width / 2, height / 2 - 50);

  // "PARTE" label
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 36px "Arial", sans-serif';
  ctx.textBaseline = 'bottom';
  ctx.fillText('PARTE', width / 2, height / 2 - 120);

  // Episode title
  const episodeTitle = genreTemplate.titles?.[partNum]?.base;
  if (episodeTitle) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.font = 'italic 30px "Georgia", serif';
    ctx.textBaseline = 'top';
    const maxWidth = width - 80;
    const words = episodeTitle.split(' ');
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
      ctx.fillText(l.trim(), width / 2, height / 2 + 100 + i * 40);
    });
  }

  // Handle
  const handle = handles.instagram || handles.tiktok || '@vicecityclipe1';
  ctx.fillStyle = colors.accent;
  ctx.font = 'bold 32px "Arial", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  ctx.fillText(handle, width / 2, height - 60);

  // Save
  const filename = `parte_${String(partNum).padStart(2, '0')}_reels_cover.jpg`;
  const filepath = path.join(outputDir, 'assets', 'thumbnails', filename);
  const buffer = canvas.toBuffer('image/jpeg', { quality: 0.9 });
  fs.writeFileSync(filepath, buffer);
}

function drawYTBackground(ctx, width, height, colors) {
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, colors.bg);
  gradient.addColorStop(0.5, darkenColor(colors.primary, 10));
  gradient.addColorStop(1, colors.bg);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // Accent line
  ctx.fillStyle = colors.accent;
  ctx.fillRect(0, 180, width, 4);
  ctx.fillRect(0, height - 180, width, 4);
}

function drawReelsBackground(ctx, width, height, colors) {
  const gradient = ctx.createRadialGradient(width/2, height/2, 0, width/2, height/2, Math.max(width, height));
  gradient.addColorStop(0, lightenColor(colors.primary, 15));
  gradient.addColorStop(1, colors.bg);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // Subtle pattern
  ctx.globalAlpha = 0.03;
  ctx.fillStyle = colors.accent;
  for (let i = 0; i < 40; i++) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    const r = Math.random() * 50 + 10;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawYTPartBadge(ctx, width, height, partNum, colors) {
  const badgeWidth = 180;
  const badgeHeight = 180;
  const x = width - badgeWidth - 40;
  const y = 40;

  // Circle badge
  ctx.fillStyle = colors.primary;
  ctx.beginPath();
  ctx.arc(x + badgeWidth/2, y + badgeHeight/2, badgeWidth/2, 0, Math.PI * 2);
  ctx.fill();

  // Part number in badge
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 72px "Arial Black", "Impact", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(partNum), x + badgeWidth/2, y + badgeHeight/2 + 10);

  // "EP" label
  ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
  ctx.font = 'bold 20px "Arial", sans-serif';
  ctx.fillText('EP', x + badgeWidth/2, y + badgeHeight/2 + 55);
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

function lightenColor(hex, percent) {
  const num = parseInt(hex.replace('#', ''), 16);
  const amt = Math.round(2.55 * percent);
  const R = Math.min(255, (num >> 16) + amt);
  const G = Math.min(255, ((num >> 8) & 0x00FF) + amt);
  const B = Math.min(255, (num & 0x0000FF) + amt);
  return '#' + (0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1);
}