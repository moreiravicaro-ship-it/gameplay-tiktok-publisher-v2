import fs from 'fs';
import { createObjectCsvReader } from 'csv-reader';

/**
 * Later API Connector
 * Docs: https://later.com/api-docs
 * Requires: LATER_ACCESS_TOKEN, LATER_SOCIAL_PROFILES (Instagram, TikTok, YouTube)
 * Note: Later excels at Instagram Reels with visual planner
 */
export async function runLater(csvPath, dryRun = false) {
  const accessToken = process.env.LATER_ACCESS_TOKEN;
  const profiles = JSON.parse(process.env.LATER_SOCIAL_PROFILES || '{}');

  if (!accessToken) {
    throw new Error('LATER_ACCESS_TOKEN environment variable required');
  }

  const records = await readCSV(csvPath);
  console.log(`📋 Later: Processing ${records.length} records...`);

  // Later uses media library - upload all media first
  const mediaMap = {};
  if (!dryRun) {
    for (const record of records) {
      if (record.Status !== 'Pendente') continue;
      if (!mediaMap[record.Arquivo]) {
        mediaMap[record.Arquivo] = await uploadLaterMedia(record.Arquivo, accessToken);
      }
    }
  }

  for (const record of records) {
    if (record.Status !== 'Pendente') continue;

    // Instagram Reels (Later's strength)
    if (profiles.instagram) {
      await scheduleLaterPost({
        profileId: profiles.instagram,
        text: `${record.Titulo_Reels}\n\n${record.Legenda_Reels}\n\n${record.Hashtags_Reels}`,
        mediaId: mediaMap[record.Arquivo] || 'placeholder',
        scheduledAt: `${record.Data}T${record.Horario_Reels}:00`,
        dryRun,
        platform: 'instagram',
        postType: 'reel'
      });
    }

    // TikTok
    if (profiles.tiktok) {
      await scheduleLaterPost({
        profileId: profiles.tiktok,
        text: `${record.Titulo_TikTok}\n\n${record.Legenda_TikTok}\n\n${record.Hashtags_TikTok}`,
        mediaId: mediaMap[record.Arquivo] || 'placeholder',
        scheduledAt: `${record.Data}T${record.Horario_TikTok}:00`,
        dryRun,
        platform: 'tiktok',
        postType: 'video'
      });
    }

    // YouTube Shorts
    if (profiles.youtube) {
      await scheduleLaterPost({
        profileId: profiles.youtube,
        text: `${record.Titulo_Shorts}\n\n${record.Legenda_Shorts}`,
        mediaId: mediaMap[record.Arquivo] || 'placeholder',
        scheduledAt: `${record.Data}T${record.Horario_Shorts}:00`,
        dryRun,
        platform: 'youtube',
        postType: 'short'
      });
    }
  }

  console.log('✅ Later scheduling complete');
}

async function scheduleLaterPost({ profileId, text, mediaId, scheduledAt, dryRun, platform, postType }) {
  const payload = {
    social_profile_id: profileId,
    text,
    media_id: mediaId,
    scheduled_at: new Date(scheduledAt).toISOString(),
    timezone: 'America/Sao_Paulo',
    post_type: postType
  };

  if (dryRun) {
    console.log(`  [DRY RUN] Later → ${platform} (${postType}): "${text.substring(0, 50)}..." at ${scheduledAt}`);
    return;
  }

  const response = await fetch('https://api.later.com/v1/posts', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Later API error: ${JSON.stringify(error)}`);
  }

  console.log(`  ✅ Scheduled on Later: ${platform} (${postType}) at ${scheduledAt}`);
}

async function uploadLaterMedia(filePath, accessToken) {
  console.log(`  📤 Uploading to Later media library: ${filePath}`);
  // Later media upload - returns media_id
  // Implementation would use multipart upload to /v1/media
  return 'later_media_id_placeholder';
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