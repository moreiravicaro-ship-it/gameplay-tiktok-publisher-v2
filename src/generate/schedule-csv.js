import { createObjectCsvWriter } from 'csv-writer';
import fs from 'fs';
import path from 'path';

/**
 * Generate master schedule CSV with platform-specific columns
 */
export async function generateScheduleCsv(options) {
  const {
    gameName, genre, handles, link, languages, platforms,
    videos, analysis, genreTemplate, locales, outputDir
  } = options;

  const totalParts = videos.length;
  const arcs = genreTemplate.arcs || getDefaultArcs(totalParts);

  // Generate schedule dates (3 weeks, starting next Monday)
  const scheduleDates = generateScheduleDates(totalParts);

  // Generate platform-specific content for each part
  const records = [];

  for (let i = 0; i < totalParts; i++) {
    const partNum = i + 1;
    const video = videos[i];
    const arc = arcs.find(a => partNum >= a.start && partNum <= a.end) || arcs[0];
    const dateInfo = scheduleDates[i];

    // Generate platform-specific titles
    const titles = generatePlatformTitles(partNum, arc, genreTemplate, gameName);

    // Generate platform-specific captions
    const captions = generatePlatformCaptions(partNum, arc, genreTemplate, gameName, handles, link, totalParts);

    // Generate platform-specific hashtags
    const hashtags = generatePlatformHashtags(partNum, arc, genreTemplate, gameName, handles);

    // Generate platform-specific CTAs (rotating)
    const ctas = generatePlatformCTAs(partNum, arc, genreTemplate);

    // Generate schedule times (staggered cross-post)
    const baseTime = dateInfo.time;
    const tiktokTime = baseTime;
    const reelsTime = addHours(baseTime, 2.5);
    const shortsTime = addHours(baseTime, 5);

    // Cover filename
    const coverFile = `assets/covers/parte_${String(partNum).padStart(2, '0')}_cover.png`;

    // SRT filenames
    const srtFiles = platforms.map(p => `captions/parte_${String(partNum).padStart(2, '0')}_${p}.srt`).join('; ');

    // Audio suggestion
    const audioSuggestion = `audio/week_${Math.ceil((i + 1) / 14)}_${platforms[0]}.json`;

    const record = {
      Parte: partNum,
      Arquivo: video.filename,
      Duracao: video.metadata?.duration?.toFixed(1) || 'N/A',
      Resolucao: video.metadata?.video ? `${video.metadata.video.width}x${video.metadata.video.height}` : 'N/A',
      Titulo_TikTok: titles.tiktok,
      Titulo_Reels: titles.reels,
      Titulo_Shorts: titles.shorts,
      Legenda_TikTok: captions.tiktok,
      Legenda_Reels: captions.reels,
      Legenda_Shorts: captions.shorts,
      Hashtags_TikTok: hashtags.tiktok,
      Hashtags_Reels: hashtags.reels,
      Hashtags_Shorts: hashtags.shorts,
      Data: dateInfo.date,
      Horario_TikTok: tiktokTime,
      Horario_Reels: reelsTime,
      Horario_Shorts: shortsTime,
      CTA_TikTok: ctas.tiktok,
      CTA_Reels: ctas.reels,
      CTA_Shorts: ctas.shorts,
      Capa_Arquivo: coverFile,
      SRT_Arquivos: srtFiles,
      Audio_Sugerido: audioSuggestion,
      Status: 'Pendente'
    };

    records.push(record);
  }

  // Write CSV
  const csvWriter = createObjectCsvWriter({
    path: path.join(outputDir, 'cronograma-mestre.csv'),
    header: [
      { id: 'Parte', title: 'Parte' },
      { id: 'Arquivo', title: 'Arquivo' },
      { id: 'Duracao', title: 'Duração (s)' },
      { id: 'Resolucao', title: 'Resolução' },
      { id: 'Titulo_TikTok', title: 'Título TikTok' },
      { id: 'Titulo_Reels', title: 'Título Reels' },
      { id: 'Titulo_Shorts', title: 'Título Shorts' },
      { id: 'Legenda_TikTok', title: 'Legenda TikTok' },
      { id: 'Legenda_Reels', title: 'Legenda Reels' },
      { id: 'Legenda_Shorts', title: 'Legenda Shorts' },
      { id: 'Hashtags_TikTok', title: 'Hashtags TikTok' },
      { id: 'Hashtags_Reels', title: 'Hashtags Reels' },
      { id: 'Hashtags_Shorts', title: 'Hashtags Shorts' },
      { id: 'Data', title: 'Data' },
      { id: 'Horario_TikTok', title: 'Horário TikTok' },
      { id: 'Horario_Reels', title: 'Horário Reels' },
      { id: 'Horario_Shorts', title: 'Horário Shorts' },
      { id: 'CTA_TikTok', title: 'CTA TikTok' },
      { id: 'CTA_Reels', title: 'CTA Reels' },
      { id: 'CTA_Shorts', title: 'CTA Shorts' },
      { id: 'Capa_Arquivo', title: 'Capa Arquivo' },
      { id: 'SRT_Arquivos', title: 'SRT Arquivos' },
      { id: 'Audio_Sugerido', title: 'Áudio Sugerido' },
      { id: 'Status', title: 'Status' },
    ],
  });

  await csvWriter.writeRecords(records);
  console.log(`  Generated ${records.length} schedule records`);
}

function generateScheduleDates(totalParts) {
  const dates = [];
  const startDate = getNextMonday();

  // Peak hours Brazil
  const weekdayHours = ['11:00', '15:00', '19:00', '22:00'];
  const weekendHours = ['10:00', '13:00', '16:00', '19:00', '21:00'];

  let currentDate = new Date(startDate);
  let partIndex = 0;

  while (partIndex < totalParts) {
    const dayOfWeek = currentDate.getDay(); // 0 = Sunday, 6 = Saturday
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const hours = isWeekend ? weekendHours : weekdayHours;
    const partsToday = Math.min(isWeekend ? 3 : 4, totalParts - partIndex);

    for (let h = 0; h < partsToday; h++) {
      if (partIndex >= totalParts) break;

      const dateStr = currentDate.toISOString().split('T')[0];
      const timeStr = hours[h % hours.length];

      dates.push({
        date: dateStr,
        time: timeStr,
        dayOfWeek: ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'][dayOfWeek]
      });

      partIndex++;
    }

    // Next day
    currentDate.setDate(currentDate.getDate() + 1);
  }

  return dates;
}

function getNextMonday() {
  const today = new Date();
  const dayOfWeek = today.getDay(); // 0 = Sunday
  const daysUntilMonday = dayOfWeek === 0 ? 1 : dayOfWeek === 1 ? 0 : 8 - dayOfWeek;
  const nextMonday = new Date(today);
  nextMonday.setDate(today.getDate() + daysUntilMonday);
  nextMonday.setHours(0, 0, 0, 0);
  return nextMonday;
}

function addHours(timeStr, hours) {
  const [h, m] = timeStr.split(':').map(Number);
  const date = new Date();
  date.setHours(h, m, 0, 0);
  date.setHours(date.getHours() + hours);
  return date.toTimeString().slice(0, 5);
}

function generatePlatformTitles(partNum, arc, genreTemplate, gameName) {
  const titles = genreTemplate.titles?.[partNum] || {};
  const baseTitle = titles.base || `${arc.emoji} ${gameName} - Parte ${partNum}`;

  return {
    tiktok: titles.tiktok || baseTitle,
    reels: titles.reels || baseTitle,
    shorts: titles.shorts || `${baseTitle} #Shorts`
  };
}

function generatePlatformCaptions(partNum, arc, genreTemplate, gameName, handles, link, totalParts) {
  const templates = arc.templates || getDefaultTemplates(arc.name);

  const replacements = {
    hook: '🎮 PRIMEIRA OLHADA',
    adjetivo: 'incrível',
    resumo: 'Gameplay exclusivo',
    gameName,
    parte: partNum,
    total: totalParts,
    mecanica: '⚡ MECÂNICA NOVA',
    detalhe: 'Detalhe que você perdeu',
    climax: '😱 MOMENTO ÉPICO',
    consequencia: 'Tudo mudou agora',
    tensao: '🔥 RETA FINAL',
    stakes: 'O destino está selado',
    evergreen: '💎 DICA ESSENCIAL',
    dica: 'Segredo que poucos conhecem',
    hashtags: '#Gaming #Gameplay',
    profile: handles.tiktok || handles.instagram || '@seucanal',
    link: link || 'linktree.seucanal'
  };

  return {
    tiktok: replaceTemplate(templates.tiktok || getDefaultTemplates('hook').tiktok, replacements),
    reels: replaceTemplate(templates.reels || getDefaultTemplates('hook').reels, replacements),
    shorts: {
      title: replaceTemplate(templates.shorts?.title || getDefaultTemplates('hook').shorts.title, replacements),
      description: replaceTemplate(templates.shorts?.description || getDefaultTemplates('hook').shorts.description, replacements)
    }
  };
}

function generatePlatformHashtags(partNum, arc, genreTemplate, gameName, handles) {
  const baseTags = `#${gameName.replace(/\s+/g, '')} #${gameName.replace(/\s+/g, '').replace(/[^a-zA-Z0-9]/g, '')} #Gaming #Gameplay #${genre.replace('-', '')}`;
  const nicheTags = genreTemplate.hashtags?.niche || ['#GamingBrasil', '#GameplayBR'];

  return {
    tiktok: `${baseTags} ${nicheTags.slice(0, 2).join(' ')}`,
    reels: `${baseTags} ${nicheTags.join(' ')} #GamingCommunity #GamerBrasil #VideoGames #ReelsBrasil #ShortsBrasil`,
    shorts: `#Shorts ${baseTags}`
  };
}

function generatePlatformCTAs(partNum, arc, genreTemplate) {
  const ctas = arc.ctas || getDefaultCTAs(arc.name);
  const ctaIndex = (partNum - 1) % Math.max(ctas.tiktok?.length || 1, ctas.reels?.length || 1, ctas.shorts?.length || 1);

  return {
    tiktok: ctas.tiktok?.[ctaIndex] || 'Qual sua opinião? 👇',
    reels: ctas.reels?.[ctaIndex] || 'Comenta aí! 👇',
    shorts: ctas.shorts?.[ctaIndex] || 'Like e inscreva-se! 🔔'
  };
}

function getDefaultTemplates(arcName) {
  const templates = {
    hook: {
      tiktok: '{hook} 🎮\n\n{gameName} nunca esteve tão {adjetivo}. Neste corte: {resumo}\n\nParte {parte}/{total} | Série completa no perfil 👇\n\n#{hashtags}',
      reels: '{hook} 🎮\n\n{gameName} nunca esteve tão {adjetivo}. Neste corte: {resumo}\n\nParte {parte}/{total} | Série completa no perfil 👇\n\n#{hashtags}',
      shorts: { title: '{hook} {gameName}', description: '{gameName} nunca esteve tão {adjetivo}. Neste corte: {resumo}\n\nParte {parte}/{total}\n\n#{hashtags} #Shorts' }
    },
    desenvolvimento: {
      tiktok: '{mecanica} ⚡\n\nMuita gente não viu: {detalhe}\n\nParte {parte}/{total}\n\n#{hashtags}',
      reels: '{mecanica} ⚡\n\nMuita gente não viu esse detalhe: {detalhe}\n\nParte {parte}/{total} | Série completa no perfil 👇\n\n#{hashtags}',
      shorts: { title: '{mecanica} {gameName}', description: 'Muita gente não viu esse detalhe: {detalhe}\n\nParte {parte}/{total}\n\n#{hashtags} #Shorts' }
    },
    climax: {
      tiktok: '{climax} 😱\n\nNÃO ACREDITEI: {consequencia}\n\nParte {parte}/{total}\n\nSem spoilers! 🤐\n\n#{hashtags}',
      reels: '{climax} 😱\n\nNÃO ACREDITEI no que aconteceu...\n\n{consequencia} — Parte {parte}/{total}\n\nSem spoilers nos comentários por favor! 🤐\n\n#{hashtags}',
      shorts: { title: '{climax} {gameName}', description: 'NÃO ACREDITEI no que aconteceu...\n\n{consequencia} — Parte {parte}/{total}\n\nSem spoilers! 🤐\n\n#{hashtags} #Shorts' }
    },
    reta_final: {
      tiktok: '{tensao} 🔥\n\nCHEGAMOS NA RETA FINAL: {stakes}\n\nParte {parte}/{total}\n\nQuem veio do começo: "SÉRIE" 👇\n\n#{hashtags}',
      reels: '{tensao} 🔥\n\nCHEGAMOS NA RETA FINAL...\n\n{stakes} — Parte {parte}/{total}\n\nQuem acompanhou desde o início: comenta "SÉRIE" 👇\n\n#{hashtags}',
      shorts: { title: '{tensao} {gameName} Final', description: 'CHEGAMOS NA RETA FINAL...\n\n{stakes} — Parte {parte}/{total}\n\nQuem veio do começo comenta "SÉRIE" 👇\n\n#{hashtags} #Shorts' }
    },
    evergreen: {
      tiktok: '{evergreen} 💎\n\nCONTEÚDO EVERGREEN: {dica}\n\nParte {parte}/{total} (FINAL)\n\nSalva pra consultar! 💾\n\n#{hashtags}',
      reels: '{evergreen} 💎\n\nCONTEÚDO EVERGREEN — Salva pra depois! 💾\n\n{dica} — Parte {parte}/{total} (FINAL)\n\nObrigado por acompanhar! ❤️ Segue @vicecityclipe1\n\n#{hashtags}',
      shorts: { title: '{evergreen} {gameName} Dicas', description: 'CONTEÚDO EVERGREEN — Salva pra depois! 💾\n\n{dica} — Parte {parte}/{total} (FINAL)\n\nObrigado por acompanhar! ❤️\n\n#{hashtags} #Shorts' }
    }
  };

  const key = arcName.toLowerCase().replace(/\s+/g, '_').replace('/', '_');
  return templates[key] || templates.hook;
}

function getDefaultCTAs(arcName) {
  const ctas = {
    hook: {
      tiktok: ['Qual sua primeira impressão? 👇', 'Marca quem vai jogar 🎮', 'Salva pra não perder! 💾', 'Qual parte mais espera? 👇', 'Vice City ou Los Santos? 🗳️'],
      reels: ['Qual parte você mais quer ver? 👇', 'Comenta "SÉRIE" se tá acompanhando 🌴', 'Manda pro squad 📲', 'Salva pra assistir depois 💾', 'Qual jogo fazemos depois? 🗳️'],
      shorts: ['Qual jogo deveríamos fazer depois? 👇', 'Inscreva-se pra mais! 🔔', 'Like se curtiu ❤️', 'Comenta sua expectativa 👇', 'Ativa o sininho 🔔']
    },
    desenvolvimento: {
      tiktok: ['Qual mecânica te surpreendeu? 🤔', 'Já tentou isso? 👇', 'Qual arma usaria? 🔫', 'Melhor build? 👇', 'Stealth ou combate? 🤫⚔️'],
      reels: ['Qual sua mecânica favorita? 👇', 'Testa e me conta 🎮', 'Marca quem precisa ver 📲', 'Qual build você faria? ⚔️', 'Comenta sua estratégia 👇'],
      shorts: ['Qual build você faria? 👇', 'Comenta sua estratégia ⚔️', 'Like pra mais dicas 👍', 'Qual arma é OP? 🔫', 'Salva essa dica 💾']
    },
    climax: {
      tiktok: ['O que VOCÊ faria? 🤔', 'Previu isso? 👀', 'Missão favorita? 🎯', 'Chorou ou riu? 😭😂', 'Teoria nos comentários 👇'],
      reels: ['Qual sua reação? 😱😂', 'Comenta sua teoria 👇', 'Marca quem PRECISA ver 📲', 'Qual final você quer? 🤔', 'Sem spoilers! 🤐'],
      shorts: ['Qual final você escolheria? 👇', 'Chorou ou riu? 😭😂', 'Inscreva-se pro final! 🔔', 'Sua teoria: 👇', 'Marca o squad 📲']
    },
    reta_final: {
      tiktok: ['Acompanhou desde o início? 🌴', 'Qual final escolheria? 🤔', 'Reação: chorei/ri 😭😂', 'Valeu a pena? 👇', 'Momento mais épico? ⭐'],
      reels: ['Valeu a pena a jornada? 👇', 'Qual momento mais marcou? ⭐', 'Compartilha a série 📲', 'Qual série fazemos depois? 🗳️', 'Obrigado por assistir! ❤️'],
      shorts: ['Qual série fazer depois? 👇', 'Ativa o sininho! 🔔', 'Obrigado por assistir! ❤️', 'Comenta seu momento fav ⭐', 'Inscreva-se! 🔔']
    },
    evergreen: {
      tiktok: ['Salva esse vídeo! 💾', 'Qual dica foi top? 👇', 'Quer série de outro jogo? 🗳️', 'Qual segredo achou? 🥚', 'Compartilha com amigos 📲'],
      reels: ['Qual segredo você achou? 🥚', 'Compartilha com quem vai jogar 📲', 'Segue pra mais 🌴', 'Qual próxima série? 🗳️', 'Salva pra consultar 💾'],
      shorts: ['Qual próximo jogo? 👇', 'Inscreva-se pra mais! 🔔', 'Obrigado! ❤️', 'Qual dica salvou você? 👇', 'Like se ajudou 👍']
    }
  };

  const key = arcName.toLowerCase().replace(/\s+/g, '_').replace('/', '_');
  return ctas[key] || ctas.hook;
}

function replaceTemplate(template, replacements) {
  if (!template) return '';

  // Handle shorts object
  if (typeof template === 'object') {
    return {
      title: replaceTemplate(template.title, replacements),
      description: replaceTemplate(template.description, replacements)
    };
  }

  let result = template;
  for (const [key, value] of Object.entries(replacements)) {
    result = result.replace(new RegExp(`\\{${key}\\}`, 'g'), value);
  }
  return result;
}

function getDefaultArcs(totalParts) {
  const partsPerArc = Math.ceil(totalParts / 5);
  return [
    { name: 'HOOK / INÍCIO', emoji: '🔴', start: 1, end: partsPerArc },
    { name: 'DESENVOLVIMENTO', emoji: '🟠', start: partsPerArc + 1, end: partsPerArc * 2 },
    { name: 'MEIO / CLÍMAX', emoji: '🟡', start: partsPerArc * 2 + 1, end: partsPerArc * 3 },
    { name: 'RETA FINAL', emoji: '🟢', start: partsPerArc * 3 + 1, end: partsPerArc * 4 },
    { name: 'PÓS-JOGO / EVERGREEN', emoji: '🔵', start: partsPerArc * 4 + 1, end: totalParts }
  ];
}