# Scheduler Connectors Guide

## Overview

The connector system provides a unified interface for scheduling posts across multiple platforms. All connectors follow the same pattern:

```javascript
// src/connectors/connector-name.js
export async function runConnectorName(csvPath, dryRun = false) {
  // 1. Read cronograma-mestre.csv
  // 2. Authenticate with platform API
  // 3. Loop through records
  // 4. Schedule posts with platform-specific options
  // 5. Handle errors gracefully
}
```

---

## Available Connectors

| Connector | Platforms | Best For | Complexity | Cost |
|-----------|-----------|----------|------------|------|
| **Ayrshare** | TikTok, Reels, Shorts, Twitter, LinkedIn, Facebook, Pinterest, Reddit, Telegram | **Recommended** - Single API for all | Low | Freemium |
| **Metricool** | All major platforms | Visual planner, generous free tier | Low | Freemium |
| **Buffer** | TikTok, Reels, Shorts | Simple, reliable | Low | Paid plans |
| **Later** | Instagram (Reels), TikTok, YouTube | **Best for Reels** visual planning | Medium | Paid plans |
| **Meta Business** | Reels, Facebook Reels | Native Instagram API | High | Free (requires app review) |
| **YouTube** | Shorts | Native YouTube Data API v3 | Medium | Free |
| **TikTok CSV** | TikTok | **Only option** for TikTok | Low | Free |

---

## Quick Start

### 1. Ayrshare (Recommended - Easiest)

```bash
# Set environment variables
export AYRSHARE_API_KEY="your_api_key"
export AYRSHARE_PROFILE_KEY="your_profile_key"  # Business plan only

# Schedule all platforms at once
gtp schedule --connector ayrshare --csv ./output/cronograma-mestre.csv

# Dry run to preview
gtp schedule --connector ayrshare --csv ./output/cronograma-mestre.csv --dry-run
```

**Why Ayrshare?**
- Single API call schedules to ALL platforms
- Handles platform-specific formatting automatically
- Webhooks for status updates
- Generous free tier (30 posts/month)
- No app review required

### 2. Metricool (Great Alternative)

```bash
export METRICOOL_API_KEY="your_key"
export METRICOOL_BRAND_ID="your_brand_id"

gtp schedule --connector metricool --csv ./output/cronograma-mestre.csv
```

### 3. Buffer (Simple & Reliable)

```bash
export BUFFER_ACCESS_TOKEN="your_token"
export BUFFER_PROFILE_IDS='{"tiktok":"...","instagram":"...","youtube":"..."}'

gtp schedule --connector buffer --csv ./output/cronograma-mestre.csv
```

### 4. Later (Best for Reels Visual Planning)

```bash
export LATER_ACCESS_TOKEN="your_token"
export LATER_SOCIAL_PROFILES='{"instagram":"...","tiktok":"...","youtube":"..."}'

gtp schedule --connector later --csv ./output/cronograma-mestre.csv
```

### 5. Meta Business Suite (Native Instagram)

```bash
export META_APP_ID="your_app_id"
export META_APP_SECRET="your_app_secret"
export META_ACCESS_TOKEN="long_lived_token"
export INSTAGRAM_BUSINESS_ACCOUNT_ID="your_ig_business_id"

gtp schedule --connector meta --csv ./output/cronograma-mestre.csv
```

**Requirements:**
- Instagram Business or Creator account
- Meta App with `instagram_content_publish` permission
- App Review required for production use
- Long-lived access token (60 days)

### 6. YouTube Shorts (Native)

```bash
export YOUTUBE_API_KEY="your_key"
export YOUTUBE_CLIENT_ID="your_client_id"
export YOUTUBE_CLIENT_SECRET="your_secret"
export YOUTUBE_REFRESH_TOKEN="your_refresh_token"

gtp schedule --connector youtube --csv ./output/cronograma-mestre.csv
```

**Requirements:**
- OAuth 2.0 setup in Google Cloud Console
- `https://www.googleapis.com/auth/youtube.upload` scope
- Refresh token for long-term access

### 7. TikTok Creator Center CSV (Only Option for TikTok)

```bash
# No API keys needed - generates CSV for manual upload
gtp schedule --connector tiktok --csv ./output/cronograma-mestre.csv
```

**Output:** `tiktok-creator-center-upload.csv` + `tiktok-upload-guide.md`

**Manual Steps:**
1. Upload videos to Creator Center Media Library
2. Go to Content Management → Schedule → Upload CSV
3. Select generated CSV
4. Review and confirm

---

## CSV Format Expected by Connectors

The `cronograma-mestre.csv` contains platform-specific columns:

```csv
Parte,Arquivo,Titulo_TikTok,Titulo_Reels,Titulo_Shorts,
Legenda_TikTok,Legenda_Reels,Legenda_Shorts,
Hashtags_TikTok,Hashtags_Reels,Hashtags_Shorts,
Data,Horario_TikTok,Horario_Reels,Horario_Shorts,
CTA_TikTok,CTA_Reels,CTA_Shorts,
Capa_Arquivo,SRT_Arquivos,Audio_Sugerido,Status
```

Connectors automatically map these to platform API fields.

---

## Platform-Specific Handling

### TikTok
- Uses `Titulo_TikTok` + `Legenda_TikTok` + `Hashtags_TikTok`
- Schedules at `Horario_TikTok`
- No cover upload via API (uses frame selection)
- Requires native captions (handled via SRT files)

### Instagram Reels
- Uses `Titulo_Reels` + `Legenda_Reels` + `Hashtags_Reels`
- Schedules at `Horario_Reels` (TikTok + 2.5h)
- **Requires custom cover** (`Capa_Arquivo`)
- Hashtags go in first comment (handled by connectors)

### YouTube Shorts
- Uses `Titulo_Shorts` (must include #Shorts) + `Legenda_Shorts`
- Schedules at `Horario_Shorts` (TikTok + 5h)
- Tags from `Hashtags_Shorts`
- **Critical**: Video must be ≤60s with seamless loop

---

## Dry Run Mode

All connectors support `--dry-run` for testing:

```bash
gtp schedule --connector ayrshare --csv ./output/cronograma-mestre.csv --dry-run
```

Output shows what would be scheduled without making API calls.

---

## Error Handling

Connectors implement:
- **Retry logic** for transient failures
- **Per-record error isolation** (one failure doesn't stop others)
- **Detailed logging** with timestamps
- **Status tracking** in CSV (updates `Status` column)

---

## Adding a New Connector

### 1. Create connector file
```javascript
// src/connectors/new-platform.js
import { readCSV } from '../utils/csv.js';

export async function runNewPlatform(csvPath, dryRun = false) {
  const records = await readCSV(csvPath);
  
  for (const record of records) {
    if (record.Status !== 'Pendente') continue;
    
    const payload = {
      // Map CSV columns to API fields
      text: record.Legenda_TikTok,
      mediaUrl: getMediaUrl(record.Arquivo),
      scheduleTime: `${record.Data}T${record.Horario_TikTok}:00`
    };
    
    if (dryRun) {
      console.log(`[DRY RUN] New Platform: ${payload.text.substring(0, 50)}...`);
      continue;
    }
    
    try {
      const response = await fetch('https://api.newplatform.com/v1/posts', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.NEW_PLATFORM_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });
      
      if (!response.ok) throw new Error(await response.text());
      console.log(`✅ Scheduled: Parte ${record.Parte}`);
    } catch (error) {
      console.error(`❌ Failed Parte ${record.Parte}: ${error.message}`);
    }
  }
}
```

### 2. Register in index.js
```javascript
// src/connectors/index.js
import { runNewPlatform } from './new-platform.js';

const connectors = {
  // ... existing
  newplatform: runNewPlatform
};
```

### 3. Add environment variable docs
Update `README.md` and `CONTRIBUTING.md` with required env vars.

---

## Troubleshooting

### Common Issues

| Issue | Solution |
|-------|----------|
| "Invalid access token" | Regenerate token, check expiration |
| "App not approved" | Submit for Meta/Google review |
| "Rate limit exceeded" | Add delays, check quotas |
| "Video too long" | Trim to platform max duration |
| "Cover required" | Ensure `Capa_Arquivo` exists for Reels |
| "Loop not seamless" | Verify Shorts first frame = last frame |

### Debugging

```bash
# Verbose output
DEBUG=* gtp schedule --connector ayrshare --csv ./output/cronograma-mestre.csv

# Check generated CSV
head -5 ./output/cronograma-mestre.csv

# Validate videos first
gtp validate --input ./videos
```

---

## Security Best Practices

- **Never commit API keys** - Use environment variables
- **Rotate tokens regularly** - Especially long-lived tokens
- **Use least privilege** - Scoped tokens where possible
- **Monitor usage** - Set up alerts for quota exhaustion
- **Store secrets securely** - GitHub Secrets, AWS Secrets Manager, etc.

---

## API Reference Links

- [Ayrshare API](https://www.ayrshare.com/docs/api)
- [Buffer API](https://buffer.com/developers/api)
- [Later API](https://later.com/api-docs)
- [Metricool API](https://metricool.com/api-docs)
- [Meta Graph API - Reels](https://developers.facebook.com/docs/instagram-api/guides/reels)
- [YouTube Data API v3](https://developers.google.com/youtube/v3)
- [TikTok Creator Center](https://www.tiktok.com/creator-center)