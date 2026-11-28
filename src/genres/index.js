import fs from 'fs';
import path from 'path';

/**
 * Load genre template by genre key
 */
export function loadGenreTemplate(genreKey) {
  const genrePath = path.join(process.cwd(), 'genres', `${genreKey}.json`);

  if (!fs.existsSync(genrePath)) {
    console.warn(`⚠️ Genre template not found: ${genreKey}, using default RPG template`);
    return loadGenreTemplate('rpg');
  }

  try {
    const content = fs.readFileSync(genrePath, 'utf-8');
    return JSON.parse(content);
  } catch (error) {
    console.error(`❌ Failed to load genre template ${genreKey}: ${error.message}`);
    return getDefaultGenreTemplate();
  }
}

/**
 * Get list of available genres
 */
export function getAvailableGenres() {
  const genresDir = path.join(process.cwd(), 'genres');
  if (!fs.existsSync(genresDir)) return [];

  return fs.readdirSync(genresDir)
    .filter(file => file.endsWith('.json'))
    .map(file => file.replace('.json', ''));
}

/**
 * Validate genre template structure
 */
export function validateGenreTemplate(template) {
  const required = ['genre', 'displayName', 'arcs', 'hashtags', 'keywords', 'audioVibe'];
  const missing = required.filter(field => !template[field]);

  if (missing.length > 0) {
    throw new Error(`Genre template missing required fields: ${missing.join(', ')}`);
  }

  // Validate arcs
  if (!Array.isArray(template.arcs) || template.arcs.length !== 5) {
    throw new Error('Genre must have exactly 5 arcs');
  }

  for (const arc of template.arcs) {
    const arcRequired = ['name', 'emoji', 'start', 'end', 'objective', 'templates', 'ctas'];
    const arcMissing = arcRequired.filter(field => !arc[field]);
    if (arcMissing.length > 0) {
      throw new Error(`Arc "${arc.name}" missing fields: ${arcMissing.join(', ')}`);
    }

    // Validate templates
    const templateRequired = ['tiktok', 'reels', 'shorts'];
    for (const platform of templateRequired) {
      if (!arc.templates[platform]) {
        throw new Error(`Arc "${arc.name}" missing template for ${platform}`);
      }
    }

    // Validate CTAs
    const ctaRequired = ['tiktok', 'reels', 'shorts'];
    for (const platform of ctaRequired) {
      if (!arc.ctas[platform] || !Array.isArray(arc.ctas[platform])) {
        throw new Error(`Arc "${arc.name}" missing CTAs for ${platform}`);
      }
    }
  }

  return true;
}

function getDefaultGenreTemplate() {
  return {
    genre: 'rpg',
    displayName: 'RPG',
    colorScheme: { primary: '#9B59B6', secondary: '#8E44AD', accent: '#F1C40F', bg: '#1B0A2E' },
    arcs: [
      {
        name: 'HOOK / INÍCIO',
        emoji: '🔴',
        start: 1,
        end: 5,
        objective: 'Capturar atenção nos primeiros 3s, apresentar o mundo, criar expectativa',
        templates: {
          tiktok: '{hook} 🎮\n\n{gameName} nunca esteve tão {adjetivo}. Neste corte: {resumo}\n\nParte {parte}/{total} | Série completa no perfil 👇\n\n#{hashtags}',
          reels: '{hook} 🎮\n\n{gameName} nunca esteve tão {adjetivo}. Neste corte: {resumo}\n\nParte {parte}/{total} | Série completa no perfil 👇\n\n#{hashtags}',
          shorts: { title: '{hook} {gameName}', description: '{gameName} nunca esteve tão {adjetivo}. Neste corte: {resumo}\n\nParte {parte}/{total}\n\n#{hashtags} #Shorts' }
        },
        ctas: {
          tiktok: ['Qual sua primeira impressão? 👇', 'Marca quem vai jogar 🎮', 'Salva pra não perder a série! 💾'],
          reels: ['Qual parte você mais quer ver? 👇', 'Comenta "SÉRIE" se tá acompanhando 🌴', 'Manda pro squad 📲'],
          shorts: ['Qual jogo deveríamos fazer depois? 👇', 'Inscreva-se pra mais! 🔔', 'Like se curtiu ❤️']
        }
      }
      // ... other 4 arcs would be defined similarly
    ],
    hashtags: {
      core: ['#Gaming', '#Gameplay', '#VideoGames', '#Gamer'],
      niche: ['#DicasGaming', '#GuiaGaming', '#SegredosGaming'],
      platform: { tiktok: ['#GamingTikTok'], reels: ['#GamingReels'], shorts: ['#GamingShorts'] }
    },
    keywords: ['gaming', 'gameplay', 'guide', 'tips'],
    audioVibe: 'Gaming background music'
  };
}