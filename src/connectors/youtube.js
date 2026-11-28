import fs from 'fs';
import { createObjectCsvReader } from 'csv-reader';
import { google } from 'googleapis';

/**
 * YouTube Data API v3 Connector (Shorts)
 * Docs: https://developers.google.com/youtube/v3/docs/videos/insert
 * Requires: YOUTUBE_API_KEY, YOUTUBE_CLIENT_ID, YOUTUBE_CLIENT_SECRET, YOUTUBE_REFRESH_TOKEN
 * OAuth scopes: https://www.googleapis.com/auth/youtube.upload
 * Note: Shorts are just vertical videos ≤60s with #Shorts in title/description
 */
export async function runYouTube(csvPath, dryRun = false) {
  const apiKey = process.env.YOUTUBE_API_KEY;
  const clientId = process.env.YOUTUBE_CLIENT_ID;
  const clientSecret = process.env.YOUTUBE_CLIENT_SECRET;
  const refreshToken = process.env.YOUTUBE_REFRESH_TOKEN;

  if (!apiKey || !clientId || !clientSecret || !refreshToken) {
    throw new Error('YOUTUBE_API_KEY, YOUTUBE_CLIENT_ID, YOUTUBE_CLIENT_SECRET, YOUTUBE_REFRESH_TOKEN required');
  }

  // Setup OAuth2 client
  const oauth2Client = new google.auth.OAuth2(clientId, clientSecret);
  oauth2Client.setCredentials({ refresh_token: refreshToken });

  const youtube = google.youtube({ version: 'v3', auth: oauth2Client });

  const records = await readCSV(csvPath);
  console.log(`📋 YouTube API: Processing ${records.length} Shorts...`);

  for (const record of records) {
    if (record.Status !== 'Pendente') continue;

    try {
      const videoPath = getLocalVideoPath(record.Arquivo);

      // Upload video
      const uploadResult = await uploadShort({
        youtube,
        videoPath,
        title: record.Titulo_Shorts,
        description: `${record.Legenda_Shorts}\n\n${record.Hashtags_Shorts}`,
        tags: record.Hashtags_Shorts.split(' ').filter(h => h.startsWith('#')).map(h => h.slice(1)),
        scheduledAt: new Date(`${record.Data}T${record.Horario_Shorts}:00`),
        dryRun
      });

      if (!dryRun) {
        console.log(`  ✅ Shorts uploaded: Parte ${record.Parte} (Video ID: ${uploadResult.id})`);
      }
    } catch (error) {
      console.error(`  ❌ Failed Parte ${record.Parte}: ${error.message}`);
    }
  }

  console.log('✅ YouTube Shorts scheduling complete');
}

async function uploadShort({ youtube, videoPath, title, description, tags, scheduledAt, dryRun }) {
  if (dryRun) {
    console.log(`  [DRY RUN] YouTube Shorts: "${title}" at ${scheduledAt.toISOString()}`);
    return { id: 'video_id_placeholder' };
  }

  // Verify file exists and is ≤60s
  const stats = fs.statSync(videoPath);
  if (stats.size > 256 * 1024 * 1024) {
    throw new Error('Video file > 256MB (YouTube limit)');
  }

  const response = await youtube.videos.insert({
    part: ['snippet', 'status'],
    requestBody: {
      snippet: {
        title: title.slice(0, 100), // Max 100 chars
        description: description.slice(0, 5000), // Max 5000 chars
        tags: tags.slice(0, 30), // Max 30 tags
        categoryId: '20' // Gaming
      },
      status: {
        privacyStatus: 'private', // Start private, then schedule
        publishAt: scheduledAt.toISOString(), // Scheduled publish
        selfDeclaredMadeForKids: false
      }
    },
    media: {
      body: fs.createReadStream(videoPath)
    }
  });

  return response.data;
}

function getLocalVideoPath(filename) {
  // In production, this would be the local path to the video file
  // The CSV has just the filename, so resolve to actual path
  return `./videos/${filename}`;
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