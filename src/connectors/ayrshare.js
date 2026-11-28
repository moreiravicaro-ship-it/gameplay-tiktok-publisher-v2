import fs from 'fs';
import { createObjectCsvReader } from 'csv-reader';

/**
 * Ayrshare API Connector (RECOMMENDED for multi-platform)
 * Docs: https://www.ayrshare.com/docs/api
 * Single API for: TikTok, Instagram Reels, YouTube Shorts, Twitter, LinkedIn, Facebook, Pinterest, Reddit, Telegram
 * Requires: AYRSHARE_API_KEY, AYRSHARE_PROFILE_KEY (for business plans)
 * Best for: Unified scheduling, analytics, webhooks
 */
export async function runAyrshare(csvPath, dryRun = false) {
  const apiKey = process.env.AYRSHARE_API_KEY;
  const profileKey = process.env.AYRSHARE_PROFILE_KEY; // Optional for business

  if (!apiKey) {
    throw new Error('AYRSHARE_API_KEY environment variable required');
  }

  const records = await readCSV(csvPath);
  console.log(`📋 Ayrshare: Processing ${records.length} records...`);

  for (const record of records) {
    if (record.Status !== 'Pendente') continue;

    // Single post to multiple platforms
    const post = {
      post: `${record.Titulo_TikTok}\n\n${record.Legenda_TikTok}\n\n${record.Hashtags_TikTok}`,
      platforms: ['tiktok', 'instagram', 'youtube'],
      mediaUrls: [getMediaUrl(record.Arquivo)], // Ayrshare needs publicly accessible URLs
      scheduleDate: new Date(`${record.Data}T${record.Horario_TikTok}:00`).toISOString(),
      timezone: 'America/Sao_Paulo',
      // Platform-specific overrides
      tiktokOptions: {
        caption: `${record.Titulo_TikTok}\n\n${record.Legenda_TikTok}\n\n${record.Hashtags_TikTok}`,
        scheduleDate: new Date(`${record.Data}T${record.Horario_TikTok}:00`).toISOString()
      },
      instagramOptions: {
        caption: `${record.Titulo_Reels}\n\n${record.Legenda_Reels}\n\n${record.Hashtags_Reels}`,
        scheduleDate: new Date(`${record.Data}T${record.Horario_Reels}:00`).toISOString(),
        mediaType: 'REELS'
      },
      youtubeOptions: {
        title: record.Titulo_Shorts,
        description: record.Legenda_Shorts,
        scheduleDate: new Date(`${record.Data}T${record.Horario_Shorts}:00`).toISOString(),
        privacyStatus: 'public',
        tags: record.Hashtags_Shorts.split(' ').filter(h => h.startsWith('#')).map(h => h.slice(1))
      }
    };

    // Add profile key for business accounts
    if (profileKey) {
      post.profileKey = profileKey;
    }

    if (dryRun) {
      console.log(`  [DRY RUN] Ayrshare → Multi-platform at ${record.Data}T${record.Horario_TikTok}:00`);
      continue;
    }

    const response = await fetch('https://app.ayrshare.com/api/post', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(post)
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`Ayrshare API error: ${JSON.stringify(error)}`);
    }

    const result = await response.json();
    console.log(`  ✅ Ayrshare: Post scheduled (ref: ${result.id})`);
  }

  console.log('✅ Ayrshare scheduling complete');
}

function getMediaUrl(filename) {
  // Ayrshare requires publicly accessible media URLs
  // In production, upload to S3, Cloudinary, or your CDN
  // Example: return `https://cdn.seudominio.com/videos/${filename}`;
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