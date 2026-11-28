import fs from 'fs';
import path from 'path';
import { generateGuideMd } from './guide-md.js';
import { generateGuideDocx } from './guide-docx.js';
import { generateScheduleCsv } from './schedule-csv.js';
import { generateCaptions } from './captions-srt.js';
import { generateCovers } from './covers-canvas.js';
import { generateThumbnails } from './thumbnails.js';
import { generateCalendar } from './calendar-ics.js';
import { generateAudioTrending } from './audio-trending.js';

/**
 * Generate all deliverables
 */
export async function generateAll(options) {
  const {
    gameName,
    genre,
    handles,
    link,
    languages,
    platforms,
    videos,
    analysis,
    genreTemplate,
    locales,
    outputDir
  } = options;

  // Create output directories
  const dirs = [
    outputDir,
    path.join(outputDir, 'assets', 'covers'),
    path.join(outputDir, 'assets', 'thumbnails'),
    path.join(outputDir, 'assets', 'lower-thirds'),
    path.join(outputDir, 'assets', 'end-screens'),
    path.join(outputDir, 'captions'),
    path.join(outputDir, 'audio'),
    path.join(outputDir, 'calendar'),
    path.join(outputDir, 'connectors'),
    path.join(outputDir, 'genres'),
    path.join(outputDir, 'locales')
  ];

  for (const dir of dirs) {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  // 1. Guia Mestre (.md)
  console.log('  📝 Generating guia-mestre.md...');
  await generateGuideMd({
    gameName, genre, handles, link, languages, platforms,
    videos, analysis, genreTemplate, locales, outputDir
  });

  // 2. Guia Profissional (.docx)
  console.log('  📄 Generating guia-profissional.docx...');
  await generateGuideDocx({
    gameName, genre, handles, link, languages, platforms,
    videos, analysis, genreTemplate, locales, outputDir
  });

  // 3. Cronograma Mestre (.csv)
  console.log('  📊 Generating cronograma-mestre.csv...');
  await generateScheduleCsv({
    gameName, genre, handles, link, languages, platforms,
    videos, analysis, genreTemplate, locales, outputDir
  });

  // 4. Legendas Nativas (SRT/VTT)
  console.log('  📝 Generating captions (SRT/VTT)...');
  await generateCaptions({
    gameName, genre, handles, link, languages, platforms,
    videos, analysis, genreTemplate, locales, outputDir
  });

  // 5. Assets Visuais (Capas, Thumbnails, Lower-thirds, End-screens)
  console.log('  🎨 Generating visual assets...');
  await generateCovers({
    gameName, genre, handles, link, languages, platforms,
    videos, analysis, genreTemplate, locales, outputDir
  });
  await generateThumbnails({
    gameName, genre, handles, link, languages, platforms,
    videos, analysis, genreTemplate, locales, outputDir
  });

  // 6. Calendário Visual
  console.log('  📅 Generating calendar (.ics, .html, .png)...');
  await generateCalendar({
    gameName, genre, handles, link, languages, platforms,
    videos, analysis, genreTemplate, locales, outputDir
  });

  // 7. Áudios Trending
  console.log('  🎵 Generating trending audio suggestions...');
  await generateAudioTrending({
    gameName, genre, handles, link, languages, platforms,
    videos, analysis, genreTemplate, locales, outputDir
  });

  // 8. Copy connectors
  console.log('  🔌 Copying scheduler connectors...');
  await copyConnectors(outputDir);

  // 9. Copy genre templates
  console.log('  🎮 Copying genre templates...');
  await copyGenres(genre, outputDir);

  // 10. Copy locales
  console.log('  🌍 Copying locales...');
  await copyLocales(languages, outputDir);

  // Summary file
  await generateSummary(options, outputDir);
}

async function copyConnectors(outputDir) {
  const srcDir = path.join(process.cwd(), 'connectors');
  const destDir = path.join(outputDir, 'connectors');

  if (fs.existsSync(srcDir)) {
    copyDir(srcDir, destDir);
  }
}

async function copyGenres(genre, outputDir) {
  const srcDir = path.join(process.cwd(), 'genres');
  const destDir = path.join(outputDir, 'genres');

  if (fs.existsSync(srcDir)) {
    copyDir(srcDir, destDir);
  }
}

async function copyLocales(languages, outputDir) {
  const srcDir = path.join(process.cwd(), 'locales');
  const destDir = path.join(outputDir, 'locales');

  if (fs.existsSync(srcDir)) {
    for (const lang of languages) {
      const srcFile = path.join(srcDir, `${lang}.json`);
      const destFile = path.join(destDir, `${lang}.json`);
      if (fs.existsSync(srcFile)) {
        fs.copyFileSync(srcFile, destFile);
      }
    }
  }
}

function copyDir(src, dest) {
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }

  const entries = fs.readdirSync(src, { withFileTypes: true });

  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

async function generateSummary(options, outputDir) {
  const summary = {
    generatedAt: new Date().toISOString(),
    gameName: options.gameName,
    genre: options.genre,
    handles: options.handles,
    link: options.link,
    languages: options.languages,
    platforms: options.platforms,
    totalVideos: options.videos.length,
    validVideos: options.analysis.valid,
    warnings: options.analysis.warnings.length,
    errors: options.analysis.errors.length,
    outputStructure: {
      'guia-mestre.md': 'Guia completo em Markdown',
      'guia-profissional.docx': 'Documento Word profissional',
      'cronograma-mestre.csv': 'Cronograma para agendadores',
      'assets/covers/': 'Capas 1080x1920 por plataforma',
      'assets/thumbnails/': 'Thumbnails YouTube/Reels',
      'assets/lower-thirds/': 'Overlays nome/parte',
      'assets/end-screens/': 'CTAs visuais finais',
      'captions/': 'SRT/VTT por plataforma + idioma',
      'audio/': 'Tracks trending por semana/plataforma',
      'calendar/': '.ics, .html, .png calendário',
      'connectors/': 'Scripts Buffer, Later, Ayrshare, Meta, YouTube',
      'genres/': 'Template do gênero detectado',
      'locales/': 'Traduções pt-BR, en-US, es-ES'
    }
  };

  fs.writeFileSync(
    path.join(outputDir, 'generation-summary.json'),
    JSON.stringify(summary, null, 2)
  );
}