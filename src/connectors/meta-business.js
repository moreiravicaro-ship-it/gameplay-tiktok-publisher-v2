import fs from 'fs';
import { createObjectCsvReader } from 'csv-reader';

/**
 * Meta Graph API Connector (Instagram Reels + Facebook Reels)
 * Docs: https://developers.facebook.com/docs/instagram-api/guides/reels
 * Requires: META_APP_ID, META_APP_SECRET, META_ACCESS_TOKEN (long-lived), INSTAGRAM_BUSINESS_ACCOUNT_ID
 * Process: 1. Create Media Container 2. Publish Media
 * Note: Requires Instagram Business/Creator account + Meta App Review for 'instagram_content_publish'
 */
export async function runMetaBusiness(csvPath, dryRun = false) {
  const appId = process.env.META_APP_ID;
  const appSecret = process.env.META_APP_SECRET;
  const accessToken = process.env.META_ACCESS_TOKEN;
  const igBusinessId = process.env.INSTAGRAM_BUSINESS_ACCOUNT_ID;

  if (!appId || !appSecret || !accessToken || !igBusinessId) {
    throw new Error('META_APP_ID, META_APP_SECRET, META_ACCESS_TOKEN, INSTAGRAM_BUSINESS_ACCOUNT_ID required');
  }

  const records = await readCSV(csvPath);
  console.log(`📋 Meta Graph API: Processing ${records.length} Reels...`);

  for (const record of records) {
    if (record.Status !== 'Pendente') continue;

    try {
      // Step 1: Create Media Container
      const containerId = await createReelsContainer({
        igBusinessId,
        accessToken,
        videoUrl: getMediaUrl(record.Arquivo),
        caption: `${record.Titulo_Reels}\n\n${record.Legenda_Reels}\n\n${record.Hashtags_Reels}`,
        coverUrl: getCoverUrl(record.Capa_Arquivo), // Custom cover - REQUIRED for Reels
        locationId: record.Localizacao || null,
        dryRun
      });

      if (dryRun) continue;

      // Step 2: Publish (poll until ready)
      await publishReelsContainer({
        igBusinessId,
        accessToken,
        containerId
      });

      console.log(`  ✅ Reels published: Parte ${record.Parte} at ${record.Data}T${record.Horario_Reels}:00`);
    } catch (error) {
      console.error(`  ❌ Failed Parte ${record.Parte}: ${error.message}`);
    }
  }

  console.log('✅ Meta Graph API scheduling complete');
}

async function createReelsContainer({ igBusinessId, accessToken, videoUrl, caption, coverUrl, locationId, dryRun }) {
  const params = new URLSearchParams({
    media_type: 'REELS',
    video_url: videoUrl,
    caption,
    access_token: accessToken
  });

  if (coverUrl) params.append('cover_url', coverUrl);
  if (locationId) params.append('location_id', locationId);

  if (dryRun) {
    console.log(`  [DRY RUN] Create Reels container: ${caption.substring(0, 50)}...`);
    return 'container_id_placeholder';
  }

  const response = await fetch(`https://graph.facebook.com/v19.0/${igBusinessId}/media`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString()
  });

  const data = await response.json();
  if (!response.ok) throw new Error(`Create container failed: ${JSON.stringify(data)}`);

  return data.id;
}

async function publishReelsContainer({ igBusinessId, accessToken, containerId }) {
  // Poll for readiness
  let status = 'IN_PROGRESS';
  let attempts = 0;

  while (status !== 'FINISHED' && attempts < 30) {
    await new Promise(r => setTimeout(r, 10000)); // Wait 10s
    const statusResponse = await fetch(`https://graph.facebook.com/v19.0/${containerId}?fields=status_code&access_token=${accessToken}`);
    const statusData = await statusResponse.json();
    status = statusData.status_code;

    if (status === 'ERROR') throw new Error(`Container processing failed: ${JSON.stringify(statusData)}`);
    if (status === 'EXPIRED') throw new Error('Container expired before publishing');

    attempts++;
  }

  if (status !== 'FINISHED') throw new Error('Timeout waiting for container readiness');

  // Publish
  const publishResponse = await fetch(`https://graph.facebook.com/v19.0/${igBusinessId}/media_publish`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ creation_id: containerId, access_token: accessToken }).toString()
  });

  const publishData = await publishResponse.json();
  if (!publishResponse.ok) throw new Error(`Publish failed: ${JSON.stringify(publishData)}`);

  return publishData.id;
}

function getMediaUrl(filename) {
  // Must be publicly accessible HTTPS URL
  // Upload to your CDN/S3/Cloudinary first
  return `https://SEU_CDN_AQUI/${filename}`;
}

function getCoverUrl(filename) {
  // Custom cover/thumbnail - REQUIRED for Reels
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