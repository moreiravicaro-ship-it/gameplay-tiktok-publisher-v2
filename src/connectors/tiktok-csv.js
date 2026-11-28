import fs from 'fs';
import path from 'path';
import { createObjectCsvReader } from 'csv-reader';
import { createObjectCsvWriter } from 'csv-writer';

/**
 * TikTok Creator Center CSV Generator
 * Since TikTok has NO public posting API, this generates a CSV ready for manual upload to:
 * https://www.tiktok.com/creator-center/content-management
 *
 * TikTok Creator Center accepts CSV with specific columns for bulk scheduling
 */
export async function runTikTokCSV(csvPath, dryRun = false) {
  const records = await readCSV(csvPath);
  console.log(`📋 TikTok CSV Generator: Processing ${records.length} records...`);

  const tiktokRecords = records
    .filter(r => r.Status === 'Pendente')
    .map(r => ({
      video_file: r.Arquivo,
      title: r.Titulo_TikTok,
      description: `${r.Legenda_TikTok}\n\n${r.Hashtags_TikTok}`,
      schedule_time: `${r.Data}T${r.Horario_TikTok}:00-03:00`, // ISO with timezone
      allow_comments: true,
      allow_duet: true,
      allow_stitch: true,
      visibility: 'public',
      brand_organic_toggle: 'organic',
      ai_label: false
    }));

  // Generate TikTok-compatible CSV
  const outputPath = path.join(path.dirname(csvPath), 'tiktok-creator-center-upload.csv');
  const csvWriter = createObjectCsvWriter({
    path: outputPath,
    header: [
      { id: 'video_file', title: 'video_file' },
      { id: 'title', title: 'title' },
      { id: 'description', title: 'description' },
      { id: 'schedule_time', title: 'schedule_time' },
      { id: 'allow_comments', title: 'allow_comments' },
      { id: 'allow_duet', title: 'allow_duet' },
      { id: 'allow_stitch', title: 'allow_stitch' },
      { id: 'visibility', title: 'visibility' },
      { id: 'brand_organic_toggle', title: 'brand_organic_toggle' },
      { id: 'ai_label', title: 'ai_label' }
    ]
  });

  await csvWriter.writeRecords(tiktokRecords);

  // Also generate a manual upload guide
  await generateTikTokGuide(tiktokRecords, path.dirname(csvPath));

  console.log(`✅ TikTok CSV generated: ${outputPath}`);
  console.log(`📝 Manual upload guide: tiktok-upload-guide.md`);
  console.log(`\n📋 NEXT STEPS:`);
  console.log(`   1. Upload videos to TikTok Creator Center media library`);
  console.log(`   2. Go to Content Management → Schedule → Upload CSV`);
  console.log(`   3. Select ${outputPath}`);
  console.log(`   4. Review and confirm scheduling`);
}

async function generateTikTokGuide(records, outputDir) {
  const guide = `# Guia de Upload Manual - TikTok Creator Center

## Arquivo Gerado
- **CSV:** tiktok-creator-center-upload.csv
- **Total de vídeos:** ${records.length}
- **Gerado em:** ${new Date().toLocaleString('pt-BR')}

## Passo a Passo

### 1. Preparar Vídeos
- Faça upload de todos os vídeos na **Biblioteca de Mídia** do Creator Center
- Certifique-se que os nomes dos arquivos correspondem exatamente à coluna \`video_file\`
- Formato: MP4, 9:16, ≤180s, ≤256MB

### 2. Upload do CSV
1. Acesse: https://www.tiktok.com/creator-center/content-management
2. Clique em **"Agendar"** → **"Upload CSV"**
3. Selecione o arquivo \`tiktok-creator-center-upload.csv\`
4. Revise os dados na prévia
5. Clique em **"Confirmar agendamento"**

### 3. Verificação Pós-Upload
- [ ] Todos os \${records.length} vídeos aparecem na lista
- [ ] Horários correspondem (fuso horário: America/Sao_Paulo)
- [ ] Legendas e hashtags estão corretas
- [ ] Capas/Thumbnails definidas (TikTok usa frame aleatório se não especificar)

### 4. Colunas do CSV Explicadas
| Coluna | Descrição | Valores |
|--------|-----------|---------|
| video_file | Nome do arquivo na biblioteca | Exato como no upload |
| title | Título do vídeo (≤150 chars) | Hook + jogo + parte |
| description | Legenda + hashtags | Completa com CTAs |
| schedule_time | Data/hora ISO 8601 | Com fuso -03:00 |
| allow_comments | Permitir comentários | true/false |
| allow_duet | Permitir Duetos | true/false |
| allow_stitch | Permitir Stitch | true/false |
| visibility | Visibilidade | public/private/friends |
| brand_organic_toggle | Tipo de conteúdo | organic/branded |
| ai_label | Conteúdo gerado por IA | true/false |

## Dicas Importantes
- ⚠️ **TikTok NÃO permite editar após agendar** - revise tudo antes
- ⚠️ **Máximo 1000 vídeos agendados por conta**
- ⚠️ **Vídeos > 10 min não podem ser agendados via CSV** (nossos são < 3 min)
- ✅ **Legendas nativas (closed captions) são OBRIGATÓRIAS** - adicione manualmente após upload
- ✅ **Cover personalizado**: Edite cada vídeo no Creator Center para selecionar frame

## Horários de Pico Brasil (já aplicados no CSV)
- **Seg-Sex:** 11h, 15h, 19h, 22h
- **Sábado:** 10h, 13h, 16h, 19h, 21h
- **Domingo:** 10h, 13h, 16h, 19h, 21h

## Cross-Post Strategy
Este CSV é apenas para TikTok. Para Reels/Shorts:
- Use connectors: \`ayrshare\`, \`metricool\`, \`buffer\`, \`later\`
- Ou Meta Business Suite / YouTube Studio nativamente

---

*Gerado por gameplay-tiktok-publisher v2.0*`;

  fs.writeFileSync(path.join(outputDir, 'tiktok-upload-guide.md'), guide);
}

async function readCSV(filePath) {
  return new Promise((resolve, reject) => {
    const records = [];
    const stream = fs.createReadStream(filePath)
      .pipe(createObjectCsvReader({ parseNumbers: true, parseBooleans: true, trim: true }))
      .on('data', row => records.push(row))
      .on('end', () => resolve(records))
      .on('error', reject);
  });
}