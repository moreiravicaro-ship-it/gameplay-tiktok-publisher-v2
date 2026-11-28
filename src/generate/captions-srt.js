import fs from 'fs';
import path from 'path';

/**
 * Generate SRT/VTT caption files for each platform
 * Safe zones:
 * - TikTok: bottom 15%, sides 5%
 * - Reels: bottom 20%, sides 5%
 * - Shorts: bottom 25%, center
 */
export async function generateCaptions(options) {
  const {
    gameName, genre, handles, link, languages, platforms,
    videos, analysis, genreTemplate, locales, outputDir
  } = options;

  const totalParts = videos.length;

  for (let i = 0; i < totalParts; i++) {
    const partNum = i + 1;
    const video = videos[i];
    const duration = video.metadata?.duration || 30;

    for (const platform of platforms) {
      // Generate SRT for each platform
      const srtContent = generateSRTForPlatform(partNum, platform, duration, gameName, genreTemplate, locales);
      const srtPath = path.join(outputDir, 'captions', `parte_${String(partNum).padStart(2, '0')}_${platform}.srt`);
      fs.writeFileSync(srtPath, srtContent);

      // Generate VTT (WebVTT) for web use
      const vttContent = srtToVTT(srtContent);
      const vttPath = path.join(outputDir, 'captions', `parte_${String(partNum).padStart(2, '0')}_${platform}.vtt`);
      fs.writeFileSync(vttPath, vttContent);
    }

    // Generate multi-language versions
    for (const lang of languages) {
      if (lang === 'pt-BR') continue; // Already done above

      const locale = locales[lang] || {};
      for (const platform of platforms) {
        const srtContent = generateSRTForPlatform(partNum, platform, duration, gameName, genreTemplate, locales, lang);
        const srtPath = path.join(outputDir, 'captions', `parte_${String(partNum).padStart(2, '0')}_${platform}_${lang}.srt`);
        fs.writeFileSync(srtPath, srtContent);
      }
    }
  }

  console.log(`  Generated captions for ${totalParts} parts × ${platforms.length} platforms × ${languages.length} languages`);
}

function generateSRTForPlatform(partNum, platform, duration, gameName, genreTemplate, locales, lang = 'pt-BR') {
  const locale = locales[lang] || locales['pt-BR'] || {};
  const t = (key) => locale[key] || key;

  // Platform-specific timing and positioning
  const platformConfig = {
    tiktok: { lines: 2, charsPerLine: 32, position: 'bottom-15%', safeZone: 15 },
    reels: { lines: 2, charsPerLine: 32, position: 'bottom-20%', safeZone: 20 },
    shorts: { lines: 1, charsPerLine: 40, position: 'center-bottom-25%', safeZone: 25 }
  };

  const config = platformConfig[platform] || platformConfig.tiktok;

  // Generate caption segments based on platform
  const segments = generateCaptionSegments(partNum, platform, duration, gameName, genreTemplate, locale);

  let srt = '';
  let index = 1;

  for (const segment of segments) {
    const startTime = formatSRTTime(segment.start);
    const endTime = formatSRTTime(segment.end);
    const text = wrapText(segment.text, config.charsPerLine, config.lines);

    srt += `${index}\n`;
    srt += `${startTime} --> ${endTime}\n`;
    srt += `${text}\n\n`;
    index++;
  }

  return srt.trim();
}

function generateCaptionSegments(partNum, platform, duration, gameName, genreTemplate, locale) {
  const segments = [];
  const templates = getCaptionTemplates(platform, locale);

  // Split duration into segments (3-5 seconds each)
  const segmentDuration = platform === 'shorts' ? 4 : 5;
  const numSegments = Math.ceil(duration / segmentDuration);

  for (let i = 0; i < numSegments; i++) {
    const start = i * segmentDuration;
    const end = Math.min((i + 1) * segmentDuration, duration);

    // Select appropriate template based on position in video
    let template;
    const progress = i / numSegments;

    if (progress < 0.2) {
      template = templates.hook;
    } else if (progress < 0.8) {
      template = templates.content;
    } else {
      template = templates.outro;
    }

    const text = fillTemplate(template, {
      part: partNum,
      gameName,
      progress: Math.round(progress * 100)
    });

    segments.push({
      start,
      end,
      text
    });
  }

  return segments;
}

function getCaptionTemplates(platform, locale) {
  const templates = {
    tiktok: {
      hook: locale.tiktok_hook || '🎮 {gameName} - Parte {part}',
      content: locale.tiktok_content || '✨ Detalhe incrível que você perdeu!',
      outro: locale.tiktok_outro || '👇 Comenta + Segue @vicecityclipe1'
    },
    reels: {
      hook: locale.reels_hook || '🎮 {gameName} - Parte {part} | Série completa no perfil',
      content: locale.reels_content || '✨ Muita gente não viu esse detalhe...',
      outro: locale.reels_outro || '👇 Comenta "SÉRIE" + Segue @vicecityclipe1'
    },
    shorts: {
      hook: locale.shorts_hook || '{gameName} Parte {part}',
      content: locale.shorts_content || 'Dica pro que poucos sabem 🤫',
      outro: locale.shorts_outro || 'Like + Inscreva-se! #Shorts'
    }
  };

  return templates[platform] || templates.tiktok;
}

function fillTemplate(template, data) {
  let result = template;
  for (const [key, value] of Object.entries(data)) {
    result = result.replace(new RegExp(`\\{${key}\\}`, 'g'), value);
  }
  return result;
}

function wrapText(text, charsPerLine, maxLines) {
  const words = text.split(' ');
  const lines = [];
  let currentLine = '';

  for (const word of words) {
    if ((currentLine + ' ' + word).trim().length <= charsPerLine) {
      currentLine = (currentLine + ' ' + word).trim();
    } else {
      if (currentLine) lines.push(currentLine);
      currentLine = word;
    }
  }
  if (currentLine) lines.push(currentLine);

  return lines.slice(0, maxLines).join('\n');
}

function formatSRTTime(seconds) {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  const ms = Math.floor((seconds % 1) * 1000);
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')},${String(ms).padStart(3, '0')}`;
}

function srtToVTT(srtContent) {
  let vtt = 'WEBVTT\n\n';
  const blocks = srtContent.trim().split('\n\n');

  for (const block of blocks) {
    const lines = block.trim().split('\n');
    if (lines.length >= 3) {
      // Skip index (lines[0])
      const timeLine = lines[1].replace(',', '.');
      vtt += `${timeLine}\n`;
      for (let i = 2; i < lines.length; i++) {
        vtt += `${lines[i]}\n`;
      }
      vtt += '\n';
    }
  }

  return vtt;
}