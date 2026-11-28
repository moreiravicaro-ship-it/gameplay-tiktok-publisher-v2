import fs from 'fs';
import path from 'path';

/**
 * Generate trending audio suggestions for each platform per week
 * Note: In production, these would be fetched from platform APIs
 * Here we provide curated templates with placeholders for API integration
 */
export async function generateAudioTrending(options) {
  const {
    gameName, genre, handles, link, languages, platforms,
    videos, analysis, genreTemplate, locales, outputDir
  } = options;

  const totalParts = videos.length;
  const weeks = Math.ceil(totalParts / 14); // 2 weeks per audio cycle

  for (let week = 1; week <= weeks; week++) {
    for (const platform of platforms) {
      const audioData = generatePlatformAudio(platform, week, genre, gameName);
      const filepath = path.join(outputDir, 'audio', `week_${week}_${platform}.json`);
      fs.writeFileSync(filepath, JSON.stringify(audioData, null, 2));
    }
  }

  // Also generate a master audio guide
  await generateAudioGuide(weeks, platforms, genre, gameName, outputDir);

  console.log(`  Generated audio suggestions for ${weeks} weeks × ${platforms.length} platforms`);
}

function generatePlatformAudio(platform, week, genre, gameName) {
  const baseAudio = getBaseAudioForGenre(genre);

  const platformSpecific = {
    tiktok: {
      platform: 'tiktok',
      week,
      source: 'TikTok Creative Center / Commercial Music Library',
      fetchUrl: 'https://ads.tiktok.com/creative-center/music',
      recommended: [
        ...baseAudio.map((track, i) => ({
          ...track,
          trackId: `tiktok_${genre}_w${week}_${i + 1}`,
          reason: getTrackReason(genre, i),
          trendScore: Math.floor(Math.random() * 30) + 70, // 70-100
          duration: track.duration,
          usageTip: getTikTokUsageTip(track.type)
        }))
      ],
      originalAudio: {
        enabled: true,
        tip: 'Use áudio original do gameplay + voiceover. TikTok favorece original sounds que viram trends.'
      },
      commercialLibrary: {
        enabled: true,
        tip: 'Para contas business: use Commercial Music Library (sounds licenciados para uso comercial).'
      }
    },
    reels: {
      platform: 'reels',
      week,
      source: 'Instagram Reels Audio Library / Meta Sound Collection',
      fetchUrl: 'https://www.facebook.com/sound/library',
      recommended: [
        ...baseAudio.map((track, i) => ({
          ...track,
          trackId: `reels_${genre}_w${week}_${i + 1}`,
          reason: getTrackReason(genre, i),
          trendScore: Math.floor(Math.random() * 30) + 65,
          duration: track.duration,
          usageTip: getReelsUsageTip(track.type)
        }))
      ],
      originalAudio: {
        enabled: true,
        tip: 'Áudio original + voiceover funciona bem. Salve como "Original Audio" para outros usarem.'
      },
      savedAudio: {
        enabled: true,
        tip: 'Use áudios salvos da biblioteca do Instagram. Favorece descoberta via "Usar áudio".'
      }
    },
    shorts: {
      platform: 'shorts',
      week,
      source: 'YouTube Shorts Audio Library / YouTube Audio Library',
      fetchUrl: 'https://www.youtube.com/audiolibrary/music',
      recommended: [
        ...baseAudio.map((track, i) => ({
          ...track,
          trackId: `shorts_${genre}_w${week}_${i + 1}`,
          reason: getTrackReason(genre, i),
          trendScore: Math.floor(Math.random() * 30) + 60,
          duration: track.duration,
          usageTip: getShortsUsageTip(track.type)
        }))
      ],
      originalAudio: {
        enabled: true,
        tip: 'Shorts NÃO tem biblioteca de música popular como TikTok/Reels. Use YouTube Audio Library (livre de direitos) ou áudio original.'
      },
      youtubeAudioLibrary: {
        enabled: true,
        tip: 'Filtre por "Shorts" na YouTube Audio Library. Tracks curtos (15-60s) ideais para loop.'
      }
    }
  };

  return platformSpecific[platform] || platformSpecific.tiktok;
}

function getBaseAudioForGenre(genre) {
  const genreAudio = {
    'souls-like': [
      { title: 'Epic Boss Battle Music', artist: 'Orchestral', type: 'epic', duration: '0:45', mood: 'Intenso, orquestral' },
      { title: 'Dark Ambient Exploration', artist: 'Atmospheric', type: 'ambient', duration: '1:00', mood: 'Misterioso, tenso' },
      { title: 'Victory Theme', artist: 'Epic Orchestra', type: 'triumph', duration: '0:30', mood: 'Triunfante, épico' },
      { title: 'Firelink Shrine Style', artist: 'Piano/Strings', type: 'peaceful', duration: '0:45', mood: 'Melancólico, seguro' },
      { title: 'Boss Phase 2 Transition', artist: 'Heavy Orchestra', type: 'transition', duration: '0:20', mood: 'Dramático, urgente' }
    ],
    'fps': [
      { title: 'High Octane Action', artist: 'Electronic/Metal', type: 'action', duration: '0:40', mood: 'Adrenalina, rápido' },
      { title: 'Tactical Breach', artist: 'Hybrid Orchestral', type: 'tactical', duration: '0:35', mood: 'Focado, estratégico' },
      { title: 'Clutch Moment', artist: 'Synthwave', type: 'clutch', duration: '0:25', mood: 'Épico, decisivo' },
      { title: 'Lobby/Menu Chill', artist: 'Lo-fi Electronic', type: 'chill', duration: '1:00', mood: 'Relaxado, antecipação' },
      { title: 'Victory/Defeat Sting', artist: 'Orchestral Hit', type: 'sting', duration: '0:10', mood: 'Impactante, finalizador' }
    ],
    'rpg': [
      { title: 'Adventure Begins', artist: 'Fantasy Orchestra', type: 'adventure', duration: '0:50', mood: 'Épico, jornada' },
      { title: 'Town Theme Peaceful', artist: 'Folk/Strings', type: 'peaceful', duration: '1:00', mood: 'Acolhedor, seguro' },
      { title: 'Dungeon Delve', artist: 'Dark Ambient', type: 'dungeon', duration: '0:45', mood: 'Misterioso, perigoso' },
      { title: 'Level Up Fanfare', artist: 'Orchestral', type: 'fanfare', duration: '0:15', mood: 'Triunfante, recompensa' },
      { title: 'Story Revelation', artist: 'Cinematic Piano', type: 'story', duration: '0:40', mood: 'Emocional, narrativo' }
    ],
    'horror': [
      { title: 'Tension Builder', artist: 'Dark Ambient', type: 'tension', duration: '0:45', mood: 'Ansiedade, crescente' },
      { title: 'Jumpscare Sting', artist: 'Horror FX', type: 'jumpscare', duration: '0:05', mood: 'Choque, súbito' },
      { title: 'Safe Room Theme', artist: 'Music Box/Piano', type: 'safe', duration: '0:50', mood: 'Falso alívio, melancólico' },
      { title: 'Chase Sequence', artist: 'Industrial/Noise', type: 'chase', duration: '0:35', mood: 'Pânico, urgente' },
      { title: 'Whispering Voices', artist: 'Vocal FX', type: 'whisper', duration: '0:30', mood: 'Paranormal, sussurrante' }
    ],
    'racing': [
      { title: 'Neon Highway', artist: 'Synthwave', type: 'synthwave', duration: '0:45', mood: 'Velocidade, neon' },
      { title: 'Engine Roar Beat', artist: 'Electronic/Rock', type: 'engine', duration: '0:40', mood: 'Potência, visceral' },
      { title: 'Finish Line', artist: 'Orchestral Electronic', type: 'finish', duration: '0:20', mood: 'Triunfante, final' },
      { title: 'Garage/Tune Menu', artist: 'Chill Electronic', type: 'garage', duration: '1:00', mood: 'Focado, personalização' },
      { title: 'Drift Zone', artist: 'Phonk/Drift', type: 'drift', duration: '0:35', mood: 'Estilo, controle' }
    ],
    'sports': [
      { title: 'Stadium Anthem', artist: 'Rock/Orchestral', type: 'anthem', duration: '0:45', mood: 'Épico, multidão' },
      { title: 'Play-by-Play Beat', artist: 'Hip-hop/Instrumental', type: 'playbyplay', duration: '0:40', mood: 'Rítmico, comentarista' },
      { title: 'Victory Celebration', artist: 'Brass/Percussion', type: 'victory', duration: '0:30', mood: 'Festa, conquista' },
      { title: 'Training Montage', artist: 'Motivational Rock', type: 'montage', duration: '0:50', mood: 'Superação, progresso' },
      { title: 'Final Whistle', artist: 'Orchestral Hit', type: 'whistle', duration: '0:10', mood: 'Decisivo, fim' }
    ]
  };

  return genreAudio[genre] || genreAudio['rpg'];
}

function getTrackReason(genre, index) {
  const reasons = {
    0: 'Perfeito para hook inicial - energia imediata',
    1: 'Ideal para exploração/gameplay calmo',
    2: 'Clímax/vitória - momento de payoff',
    3: 'Transição/ponte - mantém retenção',
    4: 'Loop/ending - fecha o vídeo bem'
  };
  return reasons[index] || 'Versátil para múltiplos momentos';
}

function getTikTokUsageTip(type) {
  const tips = {
    epic: 'Use nos primeiros 3s para hook + boss fights',
    ambient: 'Background para exploração/narrativa',
    triumph: 'Final do vídeo + CTA "segue pra mais"',
    peaceful: 'Safe zones / menus / crafting',
    transition: 'Cortes rápidos entre fases da luta',
    action: 'Gameplay intenso / clutches / kills',
    tactical: 'Momentos estratégicos / planejamento',
    clutch: 'Últimos segundos / play decisivo',
    chill: 'Menu / lobby / customização',
    sting: 'Transição de cena / corte seco',
    adventure: 'Início da série / nova área',
    dungeon: 'Cavernas / masmorras / perigo',
    fanfare: 'Level up / conquista / item raro',
    story: 'Cutscenes / diálogos / revelações',
    tension: 'Build-up antes do susto / boss',
    jumpscare: 'Apenas no frame exato do susto',
    safe: 'Contraste - alívio falso',
    chase: 'Perseguição / fuga / urgência',
    whisper: 'Atmosfera / lore / segredos',
    synthwave: 'Dirigindo / corrida / velocidade',
    engine: 'Gameplay de corrida / drift',
    finish: 'Linha de chegada / melhor volta',
    garage: 'Customização / tuning / menu',
    drift: 'Drift zones / estilo / pontuação',
    anthem: 'Intro / menu principal / hype',
    playbyplay: 'Gameplay narrado / jogadas',
    victory: 'Gol / cesta / touchdown / win',
    montage: 'Treino / progresso / antes-depois',
    whistle: 'Fim de partida / tempo esgotado'
  };
  return tips[type] || 'Use conforme o momento do vídeo';
}

function getReelsUsageTip(type) {
  const tips = {
    epic: 'Reels favores áudio original - salve como "Original Audio"',
    ambient: 'Volume baixo (-12dB) sob voiceover',
    triumph: 'Sync com momento visual de conquista',
    peaceful: 'Momentos relax / crafting / safe zone',
    transition: 'Cortes de transição suaves',
    action: 'Combate / highlights / kills',
    tactical: 'Planejamento / loadout / estratégia',
    clutch: 'Momento decisivo / última chance',
    chill: 'Menu / customização / lore',
    sting: 'Cut seco entre cenas',
    adventure: 'Nova região / começo da jornada',
    dungeon: 'Masmorras / perigo / tensão',
    fanfare: 'Level up / achievement unlock',
    story: 'Lore / cutscenes / diálogos',
    tension: 'Build-up / antecipação do scare',
    jumpscare: 'Frame exato do susto (0.5s)',
    safe: 'Quarto seguro / alívio temporário',
    chase: 'Fuga / perseguição / coração acelerado',
    whisper: 'Atmosfera / segredos / easter eggs',
    synthwave: 'Night driving / neon / velocidade',
    engine: 'Gameplay puro / som do motor',
    finish: 'Victory screen / podium',
    garage: 'Tuning / pintura / upgrades',
    drift: 'Drift challenges / style points',
    anthem: 'Hype intro / menu / trailer',
    playbyplay: 'Narração / comentários / análise',
    victory: 'Celebração / win screen / stats',
    montage: 'Progressão / treino / evolução',
    whistle: 'Fim de match / tempo esgotado'
  };
  return tips[type] || 'Adapte ao momento do Reels';
}

function getShortsUsageTip(type) {
  const tips = {
    epic: 'Shorts Audio Library tem pouca música popular - use original ou YouTube Audio Library',
    ambient: 'Loop de 15-30s para background contínuo',
    triumph: 'Final do loop - sync com frame final = inicial',
    peaceful: 'Volume baixo para não competir com voiceover',
    transition: 'Corte seco = frame final ≈ frame inicial',
    action: 'Highlights rápidos / 1 kill por segundo',
    tactical: 'Mostra pensamento rápido / decisão',
    clutch: 'Últimos 3s do Shorts - payoff máximo',
    chill: 'Raro em Shorts - use só se loop perfeito',
    sting: 'Transição instantânea / jump cut',
    adventure: 'Primeiro Shorts da série - hook forte',
    dungeon: 'Atmosfera densa / perigo iminente',
    fanfare: 'Micro-vitória / item / level up rápido',
    story: 'Lore em 15s / dica rápida / segredo',
    tension: 'Build-up nos primeiros 5s',
    jumpscare: 'Susto no meio (15s) ou final (payoff)',
    safe: 'Contraste visual + áudio calmo',
    chase: 'Urgência / POV fuga / POV perseguição',
    whisper: 'ASMR style / segredo / easter egg',
    synthwave: 'Estética retro / neon / loop perfeito',
    engine: 'Som do motor sync com visual',
    finish: 'Frame final = vitória visual clara',
    garage: 'Raro - só se loop perfeito de customização',
    drift: 'Drift contínuo / loop de curva perfeita',
    anthem: 'Intro da série / branding sonoro',
    playbyplay: 'Narração rápida / dica pro / callout',
    victory: 'Win moment / stats screen / replay',
    montage: 'Progressão rápida / before-after',
    whistle: 'Fim abrupto = loop para início'
  };
  return tips[type] || 'CRÍTICO: Loop seamless (início = fim)';
}

async function generateAudioGuide(weeks, platforms, genre, gameName, outputDir) {
  const guide = {
    generatedAt: new Date().toISOString(),
    gameName,
    genre,
    weeks,
    platforms,
    summary: {
      totalAudioFiles: weeks * platforms.length,
      tikTokStrategy: 'Use Commercial Music Library (business) + Original Sounds + Trending da semana',
      reelsStrategy: 'Instagram Audio Library + Saved Audio + Original Audio (salvo para comunidade)',
      shortsStrategy: 'YouTube Audio Library (livre direitos) + Original Gameplay Audio - NÃO use música copyrightada'
    },
    weeklyPlan: [],
    integration: {
      tiktok: {
        api: 'TikTok Creative Center API (requer conta Business)',
        manual: 'Acesse ads.tiktok.com/creative-center/music → Filtre por "Gaming" + "Brasil" + "Última semana"',
        csv: 'Baixe CSV dos top 50 → Importe no cronograma'
      },
      reels: {
        api: 'Meta Graph API - Sound Collection (requer app aprovado)',
        manual: 'No Instagram: Criar Reel → Áudio → Explorar → Salvar favoritos',
        csv: 'Meta Business Suite → Conteúdo → Áudio → Exportar'
      },
      shorts: {
        api: 'YouTube Data API v3 - Audio Library (limitado)',
        manual: 'YouTube Studio → Criar → Shorts → Adicionar som → Audio Library → Filtre "Shorts"',
        csv: 'YouTube Audio Library → Download CSV → Filtre duração 15-60s'
      }
    },
    legalWarning: '⚠️ NUNCA use música copyrightada (Spotify, rádio, OST do jogo) sem licença. Use: 1) Áudio original do gameplay 2) Bibliotecas oficiais das plataformas 3) YouTube Audio Library (livre) 4) Música royalty-free (Epidemic Sound, Artlist, etc.)'
  };

  for (let w = 1; w <= weeks; w++) {
    guide.weeklyPlan.push({
      week: w,
      focus: w === 1 ? 'Launch/Hook' : w === weeks ? 'Finale/Evergreen' : 'Development/Climax',
      platforms: platforms.map(p => ({
        platform: p,
        file: `week_${w}_${p}.json`,
        recommendedTracks: 5,
        originalAudioPriority: p === 'shorts' ? 'HIGH' : 'MEDIUM'
      }))
    });
  }

  fs.writeFileSync(path.join(outputDir, 'audio', 'AUDIO_GUIDE.json'), JSON.stringify(guide, null, 2));
}