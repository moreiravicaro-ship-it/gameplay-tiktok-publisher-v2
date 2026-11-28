import { Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell, WidthType, AlignmentType, BorderStyle, LevelFormat, ShadingType } from 'docx';
import fs from 'fs';
import path from 'path';

/**
 * Generate professional Word document (.docx)
 */
export async function generateGuideDocx(options) {
  const {
    gameName, genre, handles, link, languages, platforms,
    videos, analysis, genreTemplate, locales, outputDir
  } = options;

  const totalParts = videos.length;
  const validParts = analysis.valid;

  // Create document
  const doc = new Document({
    numbering: {
      config: [
        {
          reference: 'bullet',
          levels: [
            { level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } },
            { level: 1, format: LevelFormat.BULLET, text: '◦', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 1440, hanging: 360 } } } },
          ],
        },
      ],
    },
    styles: {
      default: {
        document: {
          run: { font: 'Calibri', size: 24 },
          paragraph: { spacing: { line: 276 } },
        },
      },
    },
    sections: [{
      properties: { page: { margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 } } },
      children: [
        // Title
        new Paragraph({
          children: [new TextRun({ text: `Guia Profissional: Série ${gameName} para TikTok, Reels & Shorts`, bold: true, size: 48, color: '1A5276' })],
          alignment: AlignmentType.CENTER,
          spacing: { before: 200, after: 100 },
        }),
        new Paragraph({
          children: [
            new TextRun({ text: 'Canal: ', bold: true, size: 28 }),
            new TextRun({ text: handles.tiktok || handles.instagram || '@seucanal', size: 28, color: 'E74C3C' }),
            new TextRun({ text: '  |  Total: ', bold: true, size: 28 }),
            new TextRun({ text: `${totalParts} partes (${validParts} válidas)`, size: 28 }),
            new TextRun({ text: '  |  Jogo: ', bold: true, size: 28 }),
            new TextRun({ text: gameName, size: 28, color: 'E74C3C' }),
            new TextRun({ text: '  |  Gênero: ', bold: true, size: 28 }),
            new TextRun({ text: genre, size: 28, color: 'E74C3C' }),
          ],
          alignment: AlignmentType.CENTER,
          spacing: { after: 300 },
        }),

        // Visão Geral
        createHeading('🎯 Visão Geral & Estratégia', HeadingLevel.HEADING_1),
        createHeading('Conceito da Série', HeadingLevel.HEADING_2),
        createParagraph(`Cortes sequenciais de gameplay de ${gameName} organizados em arcos narrativos que acompanham a progressão natural do jogo.`),

        createHeading('Público-Alvo', HeadingLevel.HEADING_2),
        createBullet('Primário: Gamers 16-35 anos, fãs de ' + genre + ', ' + gameName),
        createBullet('Secundário: Curiosos sobre ' + gameName + ', fãs do gênero'),
        createBullet('Idiomas: ' + languages.join(', ')),

        createHeading('Plataformas Alvo', HeadingLevel.HEADING_2),
        ...platforms.map(p => createBullet(p.charAt(0).toUpperCase() + p.slice(1))),

        // Especificações por Plataforma
        createHeading('📱 Especificações Técnicas por Plataforma', HeadingLevel.HEADING_1),
        createTable(
          ['Especificação', 'TikTok', 'Instagram Reels', 'YouTube Shorts'],
          [
            ['Duração ideal', '15-60s', '15-90s', '15-60s (loop)'],
            ['Duração máx', '180s', '90s', '60s'],
            ['Aspect ratio', '9:16', '9:16', '9:16'],
            ['Resolução', '1080x1920', '1080x1920', '1080x1920'],
            ['Legenda post', '≤150 chars', '≤2200 chars', 'Título ≤100 + desc ≤5000'],
            ['Hashtags post', '3-5', '0 (1º comentário)', '0 (só #Shorts)'],
            ['Cover/Thumb', 'Frame', 'Obrigatório custom', 'Frame'],
            ['Legendas nativas', 'Obrigatórias', 'Obrigatórias', 'Obrigatórias'],
            ['Loop seamless', 'Não', 'Não', 'CRÍTICO'],
            ['Retenção alvo', '>25% (3s)', '>30% (3s)', '>50% total'],
            ['Agendamento', 'Creator Center', 'Meta Business Suite', 'YouTube Studio'],
          ]
        ),

        // Cronograma
        createHeading('📅 Cronograma Ideal (3 Semanas)', HeadingLevel.HEADING_1),
        createHeading('Horários de Pico — Brasil', HeadingLevel.HEADING_2),
        createTable(
          ['Dia da Semana', 'Horários Principais', 'Horários Backup'],
          [
            ['Segunda a Sexta', '11h, 15h, 19h, 22h', '09h, 13h, 17h, 23h'],
            ['Sábado', '10h, 13h, 16h, 19h, 21h', '09h, 12h, 18h, 22h'],
            ['Domingo', '10h, 13h, 16h, 19h, 21h', '09h, 12h, 18h, 22h'],
          ]
        ),

        createHeading('Estratégia Cross-Post Escalonada', HeadingLevel.HEADING_2),
        createBullet('1. TikTok → Horário base'),
        createBullet('2. Reels → TikTok + 2-3h'),
        createBullet('3. Shorts → Reels + 2-3h (ou TikTok + 4-5h)'),

        createHeading('Regra de Ouro', HeadingLevel.HEADING_2),
        createBullet('3 a 5 vídeos/dia com intervalo de 3-4 horas entre posts'),
        createBullet('Primeira hora: Responder TODOS os comentários + fixar comentário com link'),
        createBullet('CTAs rotativos — nunca repetir 2x seguido por plataforma'),

        // Arcos Narrativos
        createHeading(`🎬 Títulos & Legendas por Arco Narrativo (${genre})`, HeadingLevel.HEADING_1),
        ...generateArcsDocx(totalParts, genreTemplate, gameName),

        // Hashtags
        createHeading('🏷️ Hashtags Estratégicas por Plataforma', HeadingLevel.HEADING_1),
        createHeading('Obrigatórias (TODOS os vídeos)', HeadingLevel.HEADING_2),
        createCodeBlock(`#${gameName.replace(/\s+/g, '')} #${gameName.replace(/\s+/g, '').replace(/[^a-zA-Z0-9]/g, '')} #Gaming #Gameplay #${genre.replace('-', '')}`),

        createHeading('Por Plataforma', HeadingLevel.HEADING_2),
        createTable(
          ['Plataforma', 'Hashtags'],
          [
            ['TikTok', '3-5 principais + 2 nicho no post'],
            ['Reels', '0 no post, 10-15 no 1º comentário'],
            ['Shorts', '0 no post, #Shorts obrigatório no título'],
          ]
        ),

        // KPIs
        createHeading('📊 Métricas KPIs por Plataforma', HeadingLevel.HEADING_1),
        createTable(
          ['Métrica', 'TikTok', 'Reels', 'Shorts'],
          [
            ['Views/Video (meta)', '50k+', '30k+', '100k+'],
            ['Retenção 3s', '>25%', '>30%', '>40%'],
            ['Retenção total', '>50%', '>50%', '>50%'],
            ['Comentários/Video', '200+', '150+', '100+'],
            ['Compartilhamentos', '100+', '80+', '50+'],
            ['CTR Perfil', '2-4%', '3-5%', '1-3%'],
          ]
        ),

        // Checklist
        createHeading('✅ Checklist Técnico por Plataforma', HeadingLevel.HEADING_1),
        ...generateChecklistsDocx(platforms, gameName),

        // Template do Jogo
        createHeading(`🎮 Template: Infos Específicas do ${gameName}`, HeadingLevel.HEADING_1),
        createCodeBlock(`NOME DO JOGO: ${gameName}
GÊNERO: ${genre}
PLATAFORMA: [preencher]
DATA LANÇAMENTO: [preencher]

PERSONAGENS PRINCIPAIS:
- Protagonista 1: [preencher]
- Protagonista 2: [preencher]
- Vilão principal: [preencher]

BOSS MAIS FAMOSO: [preencher]
ITEM MAIS DESEJADO: [preencher]
MEME/BORDÃO COMUNIDADE: [preencher]
TRILHA ICÔNICA: [preencher]

MECÂNICA NOVA: [preencher]
MAPA: [preencher]
TAMANHO MAPA: [preencher]

SEUS @:
- TikTok: ${handles.tiktok || '[preencher]'}
- Instagram: ${handles.instagram || '[preencher]'}
- YouTube: ${handles.youtube || '[preencher]'}
- Linktree: ${link || '[preencher]'}

HASHTAGS DA MARCA:
#${gameName.replace(/\s+/g, '')}Clipes #${gameName.replace(/\s+/g, '')}Series`),

        // Assets
        createHeading('📁 Assets Gerados', HeadingLevel.HEADING_1),
        createBullet('guia-mestre.md — Source of truth completo'),
        createBullet('guia-profissional.docx — Este documento Word formatado'),
        createBullet('cronograma-mestre.csv — Para agendadores'),
        createBullet('assets/covers/ — Capas 1080x1920 por plataforma'),
        createBullet('assets/thumbnails/ — Thumbnails YouTube (1280x720) + Reels cover'),
        createBullet('assets/lower-thirds/ — Overlays nome do jogo/parte'),
        createBullet('assets/end-screens/ — CTAs visuais: seguir, próximo, playlist'),
        createBullet('captions/ — SRT/VTT por plataforma + idioma'),
        createBullet('audio/ — Tracks trending por semana/plataforma'),
        createBullet('calendar/ — .ics (Google Calendar), .html (visual), .png (story)'),
        createBullet('connectors/ — Buffer, Later, Ayrshare, Meta, YouTube'),
        createBullet('genres/ — Template ' + genre),
        createBullet('locales/ — Traduções: ' + languages.join(', ')),

        // Footer
        new Paragraph({
          children: [new TextRun({ text: `Boa sorte com a série! ${gameName} te espera 🎮`, bold: true, size: 28, color: '2E86C1' })],
          alignment: AlignmentType.CENTER,
          spacing: { before: 400, after: 100 },
        }),
        new Paragraph({
          children: [new TextRun({ text: `Gerado automaticamente via gameplay-tiktok-publisher v2.0 para ${handles.tiktok || handles.instagram || '@seucanal'}`, italics: true, size: 20, color: '999999' })],
          alignment: AlignmentType.CENTER,
        }),
      ],
    }],
  });

  const buffer = await Packer.toBuffer(doc);
  fs.writeFileSync(path.join(outputDir, 'guia-profissional.docx'), buffer);
}

function createHeading(text, level) {
  return new Paragraph({
    text,
    heading: level,
    spacing: { before: 300, after: 150 },
  });
}

function createParagraph(text, bold = false, italic = false, size = 24) {
  return new Paragraph({
    children: [new TextRun({ text, bold, italics: italic, size })],
    spacing: { before: 100, after: 100 },
  });
}

function createBullet(text, level = 0) {
  return new Paragraph({
    children: [new TextRun({ text, size: 24 })],
    numbering: { reference: 'bullet', level },
    spacing: { before: 60, after: 60 },
  });
}

function createCodeBlock(text) {
  return new Paragraph({
    children: [new TextRun({ text, font: 'Consolas', size: 20, color: '333333' })],
    shading: { fill: 'F5F5F5', type: ShadingType.CLEAR },
    spacing: { before: 100, after: 100, line: 276 },
    indent: { left: 720 },
  });
}

function createTable(headers, rows) {
  const headerRow = new TableRow({
    children: headers.map(h => new TableCell({
      children: [new Paragraph({ children: [new TextRun({ text: h, bold: true, size: 22 })], alignment: AlignmentType.CENTER })],
      shading: { fill: '2E86C1', color: 'FFFFFF', type: ShadingType.CLEAR },
      width: { size: 100 / headers.length, type: WidthType.PERCENTAGE },
    })),
  });

  const dataRows = rows.map(row => new TableRow({
    children: row.map((cell, i) => new TableCell({
      children: [new Paragraph({ children: [new TextRun({ text: String(cell), size: 20 })], alignment: i === 0 ? AlignmentType.CENTER : AlignmentType.LEFT })],
      width: { size: 100 / headers.length, type: WidthType.PERCENTAGE },
    })),
  }));

  return new Table({
    rows: [headerRow, ...dataRows],
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: { style: BorderStyle.SINGLE, size: 4, color: 'CCCCCC' },
      bottom: { style: BorderStyle.SINGLE, size: 4, color: 'CCCCCC' },
      left: { style: BorderStyle.SINGLE, size: 4, color: 'CCCCCC' },
      right: { style: BorderStyle.SINGLE, size: 4, color: 'CCCCCC' },
      insideHorizontal: { style: BorderStyle.SINGLE, size: 4, color: 'CCCCCC' },
      insideVertical: { style: BorderStyle.SINGLE, size: 4, color: 'CCCCCC' },
    },
  });
}

function generateArcsDocx(totalParts, genreTemplate, gameName) {
  const arcs = genreTemplate.arcs || getDefaultArcs(totalParts);
  const elements = [];

  for (const arc of arcs) {
    elements.push(createHeading(`${arc.emoji} ${arc.name} (Partes ${arc.start}-${arc.end})`, HeadingLevel.HEADING_2));
    elements.push(createParagraph(arc.objective, false, true));

    // Títulos table
    const titleRows = [];
    for (let i = arc.start; i <= Math.min(arc.end, totalParts); i++) {
      const titles = generateTitlesForPart(i, arc, genreTemplate, gameName);
      titleRows.push([String(i), titles.tiktok, titles.reels, titles.shorts]);
    }

    elements.push(createTable(
      ['Parte', 'Título TikTok', 'Título Reels', 'Título Shorts'],
      titleRows
    ));

    // Templates
    elements.push(createHeading('Templates de Legenda', HeadingLevel.HEADING_3));
    elements.push(createParagraph('TikTok (≤150 chars):', true));
    elements.push(createCodeBlock(arc.templates?.tiktok || 'Template TikTok'));
    elements.push(createParagraph('Reels (≤2200 chars):', true));
    elements.push(createCodeBlock(arc.templates?.reels || 'Template Reels'));
    elements.push(createParagraph('Shorts (Título ≤100 + Desc ≤5000):', true));
    elements.push(createCodeBlock(`Título: ${arc.templates?.shorts?.title || 'Título Shorts'}
Descrição: ${arc.templates?.shorts?.description || 'Descrição Shorts'}`));

    // CTAs
    elements.push(createHeading('CTAs Rotativos', HeadingLevel.HEADING_3));
    if (arc.ctas?.tiktok) elements.push(createParagraph('TikTok: ' + arc.ctas.tiktok.join(' | ')));
    if (arc.ctas?.reels) elements.push(createParagraph('Reels: ' + arc.ctas.reels.join(' | ')));
    if (arc.ctas?.shorts) elements.push(createParagraph('Shorts: ' + arc.ctas.shorts.join(' | ')));

    elements.push(new Paragraph({ children: [new TextRun({ text: '' })], spacing: { before: 200, after: 200 } }));
  }

  return elements;
}

function generateChecklistsDocx(platforms, gameName) {
  const checklists = {
    tiktok: [
      'Corte limpo, sem frames pretos',
      'Áudio game + voz balanceados (-14 LUFS)',
      'Legendas nativas (closed captions) — OBRIGATÓRIO',
      'Proporção 9:16 (1080x1920)',
      'Marca d\'água sutil (canto, fora safe zone 15%)',
      'Título ≤150 chars com hook visual',
      '3-5 hashtags no post + 2 nicho',
      'CTA rotativo único',
      'Cover frame selecionado (não aleatório)',
      'Link na bio atualizado (10k+ seguidores)'
    ],
    reels: [
      'Corte limpo, sem frames pretos',
      'Áudio game + voz balanceados (-14 LUFS)',
      'Legendas nativas (auto + edit) — OBRIGATÓRIO',
      'Proporção 9:16 (1080x1920)',
      'Cover/Thumbnail custom 1080x1920 — OBRIGATÓRIO',
      'Safe zone 20% bordas (texto/CTA)',
      'Legenda completa ≤2200 chars',
      '10-15 hashtags no 1º comentário',
      'CTA rotativo único + Link sticker se elegível',
      'Localização: "Vice City, ' + gameName + '"'
    ],
    shorts: [
      'Corte limpo, sem frames pretos',
      'Duração ≤60s — OBRIGATÓRIO',
      'Loop seamless (início ≈ fim) — CRÍTICO',
      'Áudio game + voz balanceados (-14 LUFS)',
      'Legendas nativas (auto) — OBRIGATÓRIO',
      'Proporção 9:16 (1080x1920)',
      'Safe zone central 25% (texto/CTA)',
      'Título ≤100 chars + #Shorts',
      'Descrição ≤5000 chars com links',
      'CTA no pinned comment',
      'Frame inicial = frame final (visual)'
    ]
  };

  const elements = [];
  for (const platform of platforms) {
    elements.push(createHeading(platform.charAt(0).toUpperCase() + platform.slice(1), HeadingLevel.HEADING_2));
    (checklists[platform] || []).forEach(item => elements.push(createBullet(item)));
  }
  return elements;
}

function getDefaultArcs(totalParts) {
  const partsPerArc = Math.ceil(totalParts / 5);
  return [
    { name: 'HOOK / INÍCIO', emoji: '🔴', start: 1, end: partsPerArc, objective: 'Capturar atenção nos primeiros 3s, apresentar o mundo, criar expectativa',
      templates: {
        tiktok: '{hook} 🎮\n\n{gameName} nunca esteve tão {adjetivo}. Neste corte: {resumo}\n\nParte {parte}/{total} | Série completa no perfil 👇\n\n#{hashtags}',
        reels: '{hook} 🎮\n\n{gameName} nunca esteve tão {adjetivo}. Neste corte: {resumo}\n\nParte {parte}/{total} | Série completa no perfil 👇\n\n#{hashtags}',
        shorts: { title: '{hook} {gameName}', description: '{gameName} nunca esteve tão {adjetivo}. Neste corte: {resumo}\n\nParte {parte}/{total}\n\n#{hashtags} #Shorts' }
      },
      ctas: {
        tiktok: ['Qual sua primeira impressão? 👇', 'Marca quem vai jogar 🎮', 'Salva pra não perder! 💾'],
        reels: ['Qual parte você mais quer ver? 👇', 'Comenta "SÉRIE" se tá acompanhando 🌴', 'Manda pro squad 📲'],
        shorts: ['Qual jogo deveríamos fazer depois? 👇', 'Inscreva-se pra mais! 🔔', 'Like se curtiu ❤️']
      }
    },
    { name: 'DESENVOLVIMENTO', emoji: '🟠', start: partsPerArc + 1, end: partsPerArc * 2, objective: 'Mostrar variedade de gameplay, mecânicas, lado "vivo" do mundo',
      templates: {
        tiktok: '{mecanica} ⚡\n\nMuita gente não viu: {detalhe}\n\nParte {parte}/{total}\n\n#{hashtags}',
        reels: '{mecanica} ⚡\n\nMuita gente não viu esse detalhe: {detalhe}\n\nParte {parte}/{total} | Série completa no perfil 👇\n\n#{hashtags}',
        shorts: { title: '{mecanica} {gameName}', description: 'Muita gente não viu esse detalhe: {detalhe}\n\nParte {parte}/{total}\n\n#{hashtags} #Shorts' }
      },
      ctas: {
        tiktok: ['Qual mecânica te surpreendeu? 🤔', 'Já tentou isso? 👇', 'Qual arma usaria? 🔫'],
        reels: ['Qual sua mecânica favorita? 👇', 'Testa e me conta 🎮', 'Marca quem precisa ver 📲'],
        shorts: ['Qual build você faria? 👇', 'Comenta sua estratégia ⚔️', 'Like pra mais dicas 👍']
      }
    },
    { name: 'MEIO / CLÍMAX', emoji: '🟡', start: partsPerArc * 2 + 1, end: partsPerArc * 3, objective: 'Momentos "uau", boss fights, viradas de roteiro',
      templates: {
        tiktok: '{climax} 😱\n\nNÃO ACREDITEI: {consequencia}\n\nParte {parte}/{total}\n\nSem spoilers! 🤐\n\n#{hashtags}',
        reels: '{climax} 😱\n\nNÃO ACREDITEI no que aconteceu...\n\n{consequencia} — Parte {parte}/{total}\n\nSem spoilers nos comentários por favor! 🤐\n\n#{hashtags}',
        shorts: { title: '{climax} {gameName}', description: 'NÃO ACREDITEI no que aconteceu...\n\n{consequencia} — Parte {parte}/{total}\n\nSem spoilers! 🤐\n\n#{hashtags} #Shorts' }
      },
      ctas: {
        tiktok: ['O que VOCÊ faria? 🤔', 'Previu isso? 👀', 'Missão favorita? 🎯'],
        reels: ['Qual sua reação? 😱😂', 'Comenta sua teoria 👇', 'Marca quem PRECISA ver 📲'],
        shorts: ['Qual final você escolheria? 👇', 'Chorou ou riu? 😭😂', 'Inscreva-se pro final! 🔔']
      }
    },
    { name: 'RETA FINAL', emoji: '🟢', start: partsPerArc * 3 + 1, end: partsPerArc * 4, objective: 'Missões decisivas, preparação pro final, tensão máxima',
      templates: {
        tiktok: '{tensao} 🔥\n\nCHEGAMOS NA RETA FINAL: {stakes}\n\nParte {parte}/{total}\n\nQuem veio do começo: "SÉRIE" 👇\n\n#{hashtags}',
        reels: '{tensao} 🔥\n\nCHEGAMOS NA RETA FINAL...\n\n{stakes} — Parte {parte}/{total}\n\nQuem acompanhou desde o início: comenta "SÉRIE" 👇\n\n#{hashtags}',
        shorts: { title: '{tensao} {gameName} Final', description: 'CHEGAMOS NA RETA FINAL...\n\n{stakes} — Parte {parte}/{total}\n\nQuem veio do começo comenta "SÉRIE" 👇\n\n#{hashtags} #Shorts' }
      },
      ctas: {
        tiktok: ['Acompanhou desde o início? 🌴', 'Qual final escolheria? 🤔', 'Reação: chorei/ri 😭😂'],
        reels: ['Valeu a pena a jornada? 👇', 'Qual momento mais marcou? ⭐', 'Compartilha a série 📲'],
        shorts: ['Qual série fazer depois? 👇', 'Ativa o sininho! 🔔', 'Obrigado por assistir! ❤️']
      }
    },
    { name: 'PÓS-JOGO / EVERGREEN', emoji: '🔵', start: partsPerArc * 4 + 1, end: totalParts, objective: 'Conteúdo atemporal, dicas, segredos, replay value',
      templates: {
        tiktok: '{evergreen} 💎\n\nCONTEÚDO EVERGREEN: {dica}\n\nParte {parte}/{total} (FINAL)\n\nSalva pra consultar! 💾\n\n#{hashtags}',
        reels: '{evergreen} 💎\n\nCONTEÚDO EVERGREEN — Salva pra depois! 💾\n\n{dica} — Parte {parte}/{total} (FINAL)\n\nObrigado por acompanhar! ❤️ Segue @vicecityclipe1\n\n#{hashtags}',
        shorts: { title: '{evergreen} {gameName} Dicas', description: 'CONTEÚDO EVERGREEN — Salva pra depois! 💾\n\n{dica} — Parte {parte}/{total} (FINAL)\n\nObrigado por acompanhar! ❤️\n\n#{hashtags} #Shorts' }
      },
      ctas: {
        tiktok: ['Salva esse vídeo! 💾', 'Qual dica foi top? 👇', 'Quer série de outro jogo? 🗳️'],
        reels: ['Qual segredo você achou? 🥚', 'Compartilha com quem vai jogar 📲', 'Segue pra mais GTA VI 🌴'],
        shorts: ['Qual próximo jogo? 👇', 'Inscreva-se pra mais! 🔔', 'Obrigado! ❤️']
      }
    }
  ];
}

function generateTitlesForPart(part, arc, genreTemplate, gameName) {
  const titles = genreTemplate.titles?.[part] || {};
  const baseTitle = titles.base || `${arc.emoji} ${gameName} - Parte ${part}`;

  return {
    tiktok: titles.tiktok || baseTitle,
    reels: titles.reels || baseTitle,
    shorts: titles.shorts || `${baseTitle} #Shorts`
  };
}