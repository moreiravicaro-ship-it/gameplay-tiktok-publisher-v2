import fs from 'fs';
import { createObjectCsvReader } from 'csv-reader';

/**
 * Metricool API Connector
 * Docs: https://metricool.com/api-docs
 * Supports: Instagram, TikTok, YouTube, Twitter, LinkedIn, Facebook, Pinterest, Twitch, Google Business
 * Requires: METRICOOL_API_KEY, METRICOOL_BRAND_ID
 * Good alternative to Ayrshare with generous free tier
 */
export async function runMetricool(csvPath, dryRun = false) {
  const apiKey = process.env.METRICOOL_API_KEY;
  const brandId = process.env.METRICOOL_BRAND_ID;

  if (!apiKey || !brandId) {
    throw new Error('METRICOOL_API_KEY and METRICOOL_BRAND_ID required');
  }

  const records = await readCSV(csvPath);
  console.log(`📋 Metricool: Processing ${records.length} records...`);

  for (const record of records) {
    if (record.Status !== 'Pendente') continue;

    // TikTok
    if (record.Horario_TikTok) {
      await scheduleMetricoolPost({
        apiKey, brandId,
        network: 'tiktok',
        text: `${record.Titulo_TikTok}\n\n${record.Legenda_TikTok}\n\n${record.Hashtags_TikTok}`,
        media: getMediaUrl(record.Arquivo),
        scheduledAt: `${record.Data}T${record.Horario_TikTok}:00`,
        dryRun
      });
    }

    // Instagram Reels
    if (record.Horario_Reels) {
      await scheduleMetricoolPost({
        apiKey, brandId,
        network: 'instagram',
        text: `${record.Titulo_Reels}\n\n${record.Legenda_Reels}\n\n${record.Hashtags_Reels}`,
        media: getMediaUrl(record.Arquivo),
        scheduledAt: `${record.Data}T${record.Horario_Reels}:00`,
        dryRun,
        options: { post_type: 'reel', cover_url: getCoverUrl(record.Capa_Arquivo) }
      });
    }

    // YouTube Shorts
    if (record.Horario_Shorts) {
      await scheduleMetricoolPost({
        apiKey, brandId,
        network: 'youtube',
        text: `${record.Titulo_Shorts}\n\n${record.Legenda_Shorts}`,
        media: getMediaUrl(record.Arquivo),
        scheduledAt: `${record.Data}T${record.Horario_Shorts}:00`,
        dryRun,
        options: { privacy: 'public', tags: record.Hashtags_Shorts.split(' ').filter(h => h.startsWith('#')).map(h => h.slice(1)) }
      });
    }
  }

  console.log('✅ Metricool scheduling complete');
}

async function scheduleMetricoolPost({ apiKey, brandId, network, text, media, scheduledAt, dryRun, options = {} }) {
  const payload = {
    brand_id: brandId,
    network,
    text,
    media_url: media,
    scheduled_at: new Date(scheduledAt).toISOString(),
    timezone: 'America/Sao_Paulo',
    ...options
  };

  if (dryRun) {
    console.log(`  [DRY RUN] Metricool → ${network}: "${text.substring(0, 50)}..." at ${scheduledAt}`);
    return;
  }

  const response = await fetch('https://api.metricool.com/v1/posts', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Metricool API error: ${JSON.stringify(error)}`);
  }

  console.log(`  ✅ Metricool: ${network} scheduled at ${scheduledAt}`);
}

function getMediaUrl(filename) {
  return `https://SEU_CDN_AQUI/${filename}`;
}

function getCoverUrl(filename) {
  return `https://SEU_CDN_AQUI/${filename}`;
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