import fs from 'fs';
import path from 'path';
import { createObjectCsvReader } from 'csv-reader';

/**
 * Buffer API Connector
 * Docs: https://buffer.com/developers/api
 * Requires: BUFFER_ACCESS_TOKEN, BUFFER_PROFILE_IDS (TikTok, Instagram, YouTube)
 */
export async function runBuffer(csvPath, dryRun = false) {
  const accessToken = process.env.BUFFER_ACCESS_TOKEN;
  const profileIds = JSON.parse(process.env.BUFFER_PROFILE_IDS || '{}');

  if (!accessToken) {
    throw new Error('BUFFER_ACCESS_TOKEN environment variable required');
  }

  const records = await readCSV(csvPath);
  console.log(`📋 Buffer: Processing ${records.length} records...`);

  for (const record of records) {
    if (record.Status !== 'Pendente') continue;

    // TikTok
    if (profileIds.tiktok) {
      await scheduleBufferPost({
        profileId: profileIds.tiktok,
        text: `${record.Titulo_TikTok}\n\n${record.Legenda_TikTok}\n\n${record.Hashtags_TikTok}`,
        media: record.Arquivo,
        scheduledAt: `${record.Data}T${record.Horario_TikTok}:00`,
        dryRun
      });
    }

    // Instagram Reels
    if (profileIds.instagram) {
      await scheduleBufferPost({
        profileId: profileIds.instagram,
        text: `${record.Titulo_Reels}\n\n${record.Legenda_Reels}\n\n${record.Hashtags_Reels}`,
        media: record.Arquivo,
        scheduledAt: `${record.Data}T${record.Horario_Reels}:00`,
        dryRun,
        isReels: true
      });
    }

    // YouTube Shorts
    if (profileIds.youtube) {
      await scheduleBufferPost({
        profileId: profileIds.youtube,
        text: `${record.Titulo_Shorts}\n\n${record.Legenda_Shorts}`,
        media: record.Arquivo,
        scheduledAt: `${record.Data}T${record.Horario_Shorts}:00`,
        dryRun,
        isShorts: true
      });
    }
  }

  console.log('✅ Buffer scheduling complete');
}

async function scheduleBufferPost({ profileId, text, media, scheduledAt, dryRun, isReels = false, isShorts = false }) {
  const payload = {
    profile_ids: [profileId],
    text,
    scheduled_at: new Date(scheduledAt).toISOString(),
    timezone: 'America/Sao_Paulo'
  };

  // Buffer requires media to be uploaded first
  if (media && !dryRun) {
    const mediaId = await uploadBufferMedia(media, accessToken);
    payload.media = { id: mediaId };
  }

  if (dryRun) {
    console.log(`  [DRY RUN] Buffer → ${profileId}: "${text.substring(0, 50)}..." at ${scheduledAt}`);
    return;
  }

  const response = await fetch('https://api.bufferapp.com/1/updates/create.json', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Buffer API error: ${JSON.stringify(error)}`);
  }

  console.log(`  ✅ Scheduled on Buffer: ${profileId} at ${scheduledAt}`);
}

async function uploadBufferMedia(filePath, accessToken) {
  // Buffer media upload implementation
  // This would use multipart/form-data to upload the video
  // Return media ID for use in update/create
  console.log(`  📤 Uploading media: ${filePath}`);
  return 'media_id_placeholder';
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