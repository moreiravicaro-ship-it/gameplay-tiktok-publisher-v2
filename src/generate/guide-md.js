import fs from 'fs';
import path from 'path';

/**
 * Generate the master guide in Markdown format
 */
export async function generateGuideMd(options) {
  const {
    gameName, genre, handles, link, languages, platforms,
    videos, analysis, genreTemplate, locales, outputDir
  } = options;

  const ptBR = locales['pt-BR'] || {};
  const totalParts = videos.length;
  const validParts = analysis.valid;

  let md = `# Guia Mestre: Série ${gameName} para TikTok, Reels & Shorts\n`;
  md += `**Canal:** ${handles.tiktok || handles.instagram || '@seucanal'} | **Total de partes:** ${totalParts} (${validParts} válidas) | **Jogo:** ${gameName} | **Gênero:** ${genre}\n\n---\n\n`;

  // Visão Geral
  md += `## 🎯 Visão Geral & Estratégia\n\n`;
  md += `### Conceito da Série\n`;
  md += `Cortes sequenciais de gameplay de **${gameName}** organizados em arcos narrativos que acompanham a progressão natural do jogo.\n\n`;

  md += `### Público-Alvo\n`;
  md += `- **Primário:** Gamers 16-35 anos, fãs de ${genre}, ${gameName}\n`;
  md += `- **Secundário:** Curiosos sobre ${gameName}, fãs do gênero\n`;
  md += `- **Idiomas:** ${languages.join(', ')}\n\n`;

  md += `### Plataformas Alvo\n`;
  platforms.forEach(p => md += `- **${p.charAt(0).toUpperCase() + p.slice(1)}**\n`);
  md += `\n`;

  // Especificações por Plataforma
  md += `## 📱 Especificações Técnicas por Plataforma\n\n`;
  md += `| Especificação | TikTok | Instagram Reels | YouTube Shorts |\n`;
  md += `|---------------|--------|-----------------|----------------|\n`;
  md += `| **Duração ideal** | 15-60s | 15-90s | 15-60s (loop) |\n`;
  md += `| **Duração máx** | 180s | 90s | 60s |\n`;
  md += `| **Aspect ratio** | 9:16 | 9:16 | 9:16 |\n`;
  md += `| **Resolução** | 1080x1920 | 1080x1920 | 1080x1920 |\n`;
  md += `| **Legenda post** | ≤150 chars | ≤2200 chars | Título ≤100 + desc ≤5000 |\n`;
  md += `| **Hashtags post** | 3-5 | 0 (1º comentário) | 0 (só #Shorts) |\n`;
  md += `| **Cover/Thumb** | Frame | **Obrigatório custom** | Frame |\n`;
  md += `| **Legendas nativas** | **Obrigatórias** | **Obrigatórias** | **Obrigatórias** |\n`;
  md += `| **Loop seamless** | Não | Não | **CRÍTICO** |\n`;
  md += `| **Retenção alvo** | >25% (3s) | >30% (3s) | **>50% total** |\n`;
  md += `| **Agendamento** | Creator Center | Meta Business Suite | YouTube Studio |\n\n`;

  // Cronograma
  md += `## 📅 Cronograma Ideal (3 Semanas)\n\n`;
  md += `### Horários de Pico — Brasil\n`;
  md += `| Dia da Semana | Horários Principais | Horários Backup |\n`;
  md += `|---------------|---------------------|-----------------|\n`;
  md += `| Segunda a Sexta | 11h, 15h, 19h, 22h | 09h, 13h, 17h, 23h |\n`;
  md += `| Sábado | 10h, 13h, 16h, 19h, 21h | 09h, 12h, 18h, 22h |\n`;
  md += `| Domingo | 10h, 13h, 16h, 19h, 21h | 09h, 12h, 18h, 22h |\n\n`;

  md += `### Estratégia Cross-Post Escalonada\n`;
  md += `1. **TikTok** → Horário base\n`;
  md += `2. **Reels** → TikTok + 2-3h\n`;
  md += `3. **Shorts** → Reels + 2-3h (ou TikTok + 4-5h)\n\n`;

  md += `### Regra de Ouro\n`;
  md += `- **3 a 5 vídeos/dia** com intervalo de **3-4 horas** entre posts\n`;
  md += `- **Primeira hora:** Responder **TODOS** os comentários + fixar comentário com link\n`;
  md += `- **CTAs rotativos** — nunca repetir 2x seguido **por plataforma**\n\n`;

  // Arcos Narrativos por Gênero
  md += `## 🎬 Títulos & Legendas por Arco Narrativo (${genre})\n\n`;
  const arcs = genreTemplate.arcs || getDefaultArcs(totalParts);

  for (const arc of arcs) {
    md += `### ${arc.emoji} ${arc.name} (Partes ${arc.start}-${arc.end})\n`;
    md += `*${arc.objective}*\n\n`;

    md += `| Parte | Título TikTok | Título Reels | Título Shorts |\n`;
    md += `|-------|---------------|--------------|---------------|\n`;

    for (let i = arc.start; i <= Math.min(arc.end, totalParts); i++) {
      const titles = generateTitlesForPart(i, arc, genreTemplate, gameName);
      md += `| ${i} | ${titles.tiktok} | ${titles.reels} | ${titles.shorts} |\n`;
    }
    md += `\n`;

    // Templates de legenda por plataforma
    md += `#### Templates de Legenda\n\n`;

    md += `**TikTok (≤150 chars):**\n\`\`\`\n${arc.templates.tiktok}\n\`\`\`\n\n`;

    md += `**Reels (≤2200 chars):**\n\`\`\`\n${arc.templates.reels}\n\`\`\`\n\n`;

    md += `**Shorts (Título ≤100 + Desc ≤5000):**\n\`\`\`\nTítulo: ${arc.templates.shorts.title}\nDescrição: ${arc.templates.shorts.description}\n\`\`\`\n\n`;

    // CTAs por plataforma
    md += `#### CTAs Rotativos (${arc.ctas.tiktok.length} TikTok, ${arc.ctas.reels.length} Reels, ${arc.ctas.shorts.length} Shorts)\n\n`;
    md += `**TikTok:** ${arc.ctas.tiktok.join(' | ')}\n\n`;
    md += `**Reels:** ${arc.ctas.reels.join(' | ')}\n\n`;
    md += `**Shorts:** ${arc.ctas.shorts.join(' | ')}\n\n`;

    md += `---\n\n`;
  }

  // Hashtags
  md += `## 🏷️ Hashtags Estratégicas por Plataforma\n\n`;

  md += `### Obrigatórias (TODOS os vídeos)\n`;
  md += `\`\`\`\n#${gameName.replace(/\s+/g, '')} #${gameName.replace(/\s+/g, '').replace(/[^a-zA-Z0-9]/g, '')} #Gaming #Gameplay #${genre.replace('-', '')}\n\`\`\`\n\n`;

  md += `### Por Plataforma\n`;
  md += `| Plataforma | Hashtags |\n`;
  md += `|------------|----------|\n`;
  md += `| TikTok | 3-5 principais + 2 nicho no post |\n`;
  md += `| Reels | 0 no post, 10-15 no 1º comentário |\n`;
  md += `| Shorts | 0 no post, #Shorts obrigatório no título |\n\n`;

  // KPIs
  md += `## 📊 Métricas KPIs por Plataforma\n\n`;
  md += `| Métrica | TikTok | Reels | Shorts |\n`;
  md += `|---------|--------|-------|--------|\n`;
  md += `| Views/Video (meta) | 50k+ | 30k+ | 100k+ |\n`;
  md += `| Retenção 3s | >25% | >30% | >40% |\n`;
  md += `| Retenção total | >50% | >50% | **>50%** |\n`;
  md += `| Comentários/Video | 200+ | 150+ | 100+ |\n`;
  md += `| Compartilhamentos | 100+ | 80+ | 50+ |\n`;
  md += `| CTR Perfil | 2-4% | 3-5% | 1-3% |\n\n`;

  // Checklist Técnico
  md += `## ✅ Checklist Técnico por Plataforma\n\n`;

  const checklists = {
    tiktok: [
      '✅ Corte limpo, sem frames pretos',
      '✅ Áudio game + voz balanceados (-14 LUFS)',
      '✅ Legendas nativas (closed captions) — OBRIGATÓRIO',
      '✅ Proporção 9:16 (1080x1920)',
      '✅ Marca d\'água sutil (canto, fora safe zone 15%)',
      '✅ Título ≤150 chars com hook visual',
      '✅ 3-5 hashtags no post + 2 nicho',
      '✅ CTA rotativo único',
      '✅ Cover frame selecionado (não aleatório)',
      '✅ Link na bio atualizado (10k+ seguidores)'
    ],
    reels: [
      '✅ Corte limpo, sem frames pretos',
      '✅ Áudio game + voz balanceados (-14 LUFS)',
      '✅ Legendas nativas (auto + edit) — OBRIGATÓRIO',
      '✅ Proporção 9:16 (1080x1920)',
      '✅ **Cover/Thumbnail custom 1080x1920 — OBRIGATÓRIO**',
      '✅ Safe zone 20% bordas (texto/CTA)',
      '✅ Legenda completa ≤2200 chars',
      '✅ 10-15 hashtags no 1º comentário',
      '✅ CTA rotativo único + Link sticker se elegível',
      '✅ Localização: "Vice City, ${gameName}"'
    ],
    shorts: [
      '✅ Corte limpo, sem frames pretos',
      '✅ **Duração ≤60s — OBRIGATÓRIO**',
      '✅ **Loop seamless (início ≈ fim) — CRÍTICO**',
      '✅ Áudio game + voz balanceados (-14 LUFS)',
      '✅ Legendas nativas (auto) — OBRIGATÓRIO',
      '✅ Proporção 9:16 (1080x1920)',
      '✅ Safe zone central 25% (texto/CTA)',
      '✅ Título ≤100 chars + #Shorts',
      '✅ Descrição ≤5000 chars com links',
      '✅ CTA no pinned comment',
      '✅ Frame inicial = frame final (visual)'
    ]
  };

  for (const platform of platforms) {
    md += `### ${platform.charAt(0).toUpperCase() + platform.slice(1)}\n`;
    (checklists[platform] || []).forEach(item => md += `- ${item}\n`);
    md += `\n`;
  }

  // Template do Jogo
  md += `## 🎮 Template: Infos Específicas do ${gameName}\n\n`;
  md += `\`\`\`\nNOME DO JOGO: ${gameName}\nGÊNERO: ${genre}\nPLATAFORMA: [preencher]\nDATA LANÇAMENTO: [preencher]\n\nPERSONAGENS PRINCIPAIS:\n- Protagonista 1: [preencher]\n- Protagonista 2: [preencher]\n- Vilão principal: [preencher]\n\nBOSS MAIS FAMOSO: [preencher]\nITEM MAIS DESEJADO: [preencher]\nMEME/BORDÃO COMUNIDADE: [preencher]\nTRILHA ICÔNICA: [preencher]\n\nMECÂNICA NOVA: [preencher]\nMAPA: [preencher]\nTAMANHO MAPA: [preencher]\n\nSEUS @:\n- TikTok: ${handles.tiktok || '[preencher]'}\n- Instagram: ${handles.instagram || '[preencher]'}\n- YouTube: ${handles.youtube || '[preencher]'}\n- Linktree: ${link || '[preencher]'}\n\nHASHTAGS DA MARCA:\n#${gameName.replace(/\s+/g, '')}Clipes #${gameName.replace(/\s+/g, '')}Series\n\`\`\`\n\n`;

  // Assets gerados
  md += `## 📁 Assets Gerados\n\n`;
  md += `1. **guia-mestre.md** — Este arquivo (source of truth)\n`;
  md += `2. **guia-profissional.docx** — Documento Word formatado\n`;
  md += `3. **cronograma-mestre.csv** — Para agendadores\n`;
  md += `4. **assets/covers/** — Capas 1080x1920 por plataforma\n`;
  md += `5. **assets/thumbnails/** — Thumbnails YouTube (1280x720) + Reels cover\n`;
  md += `6. **assets/lower-thirds/** — Overlays nome do jogo/parte\n`;
  md += `7. **assets/end-screens/** — CTAs visuais: seguir, próximo, playlist\n`;
  md += `8. **captions/** — SRT/VTT por plataforma + idioma\n`;
  md += `9. **audio/** — Tracks trending por semana/plataforma\n`;
  md += `10. **calendar/** — .ics (Google Calendar), .html (visual), .png (story)\n`;
  md += `11. **connectors/** — Buffer, Later, Ayrshare, Meta, YouTube\n`;
  md += `12. **genres/** — Template ${genre}\n`;
  md += `13. **locales/** — Traduções: ${languages.join(', ')}\n\n`;

  md += `---\n\n`;
  md += `**Boa sorte com a série! ${gameName} te espera 🎮**\n\n`;
  md += `*Gerado automaticamente via gameplay-tiktok-publisher v2.0 para ${handles.tiktok || handles.instagram || '@seucanal'}*\n`;

  fs.writeFileSync(path.join(outputDir, 'guia-mestre.md'), md);
}

function getDefaultArcs(totalParts) {
  const partsPerArc = Math.ceil(totalParts / 5);
  return [
    { name: 'HOOK / INÍCIO', emoji: '🔴', start: 1, end: partsPerArc, objective: 'Capturar atenção nos primeiros 3s, apresentar o mundo, criar expectativa' },
    { name: 'DESENVOLVIMENTO', emoji: '🟠', start: partsPerArc + 1, end: partsPerArc * 2, objective: 'Mostrar variedade de gameplay, mecânicas, lado "vivo" do mundo' },
    { name: 'MEIO / CLÍMAX', emoji: '🟡', start: partsPerArc * 2 + 1, end: partsPerArc * 3, objective: 'Momentos "uau", boss fights, viradas de roteiro' },
    { name: 'RETA FINAL', emoji: '🟢', start: partsPerArc * 3 + 1, end: partsPerArc * 4, objective: 'Missões decisivas, preparação pro final, tensão máxima' },
    { name: 'PÓS-JOGO / EVERGREEN', emoji: '🔵', start: partsPerArc * 4 + 1, end: totalParts, objective: 'Conteúdo atemporal, dicas, segredos, replay value' }
  ];
}

function generateTitlesForPart(part, arc, genreTemplate, gameName) {
  const titles = genreTemplate.titles?.[part] || {};
  const baseTitle = titles.base || `${arc.emoji} ${gameName} - Parte ${part}`;

  return {
    tiktok: titles.tiktok || `${baseTitle} | TikTok`,
    reels: titles.reels || `${baseTitle} | Reels`,
    shorts: titles.shorts || `${baseTitle} #Shorts`
  };
}