# Platform Specifications Reference

**Last Updated:** 2025-01-15  
**Sources:** Official developer docs, Creator Centers, API documentation, community testing

---

## TikTok

### Official Resources
- **Creator Center:** https://www.tiktok.com/creator-center
- **Commercial Music Library:** https://ads.tiktok.com/creative-center/music
- **Developer Portal:** https://developers.tiktok.com (limited to Login Kit, Display API)
- **Business Help:** https://www.tiktok.com/business/en-US/help-center

### Posting Specifications
| Parameter | Specification |
|-----------|---------------|
| **Max Duration** | 180 seconds (3 minutes) |
| **Recommended** | 15-60 seconds |
| **Aspect Ratio** | 9:16 (vertical) |
| **Resolution** | 1080x1920 (minimum 720x1280) |
| **File Format** | MP4, MOV |
| **Max File Size** | 287.6 MB (mobile), 500 MB (desktop) |
| **Video Codec** | H.264, H.265 (HEVC) |
| **Audio Codec** | AAC |
| **Frame Rate** | 30 or 60 fps |

### Caption & Hashtags
| Parameter | Specification |
|-----------|---------------|
| **Caption Limit** | 2,200 characters (truncated at 3 lines ~150 chars) |
| **Hashtags in Post** | 3-5 recommended |
| **Hashtags in Comments** | Optional |
| **Mentions** | @username (clickable) |
| **Location Tag** | Optional |

### Native Features (REQUIRED for Algorithm)
- ✅ **Closed Captions** - Auto-generated + editable (mandatory for reach)
- ✅ **Cover Selection** - Choose frame manually (not random)
- ✅ **Sound Selection** - Original, Commercial Library, or Trending
- ✅ **Stitch/Duet/Comment Controls** - Configure per video
- ✅ **AI Label** - Disclose if AI-generated content

### Scheduling
| Method | Details |
|--------|---------|
| **Native** | TikTok Creator Center → Content Management → Schedule |
| **Bulk Upload** | CSV upload (max 1000 scheduled) |
| **API** | **NO public posting API** - only third-party tools |
| **Third-Party** | Ayrshare, Buffer, Later, Metricool, Hootsuite, Sprout Social |

### Algorithm Signals (2024-2025)
1. **Watch Time** - Completion rate > 50% critical
2. **First 3 Seconds** - Hook retention > 25%
3. **Engagement Rate** - Comments, shares, saves, profile visits
4. **Sound Usage** - Trending sounds boost discovery
5. **Hashtag Relevance** - Niche + broad mix
6. **Posting Consistency** - 3-5x daily at peak hours
7. **Native Features Usage** - Captions, covers, sounds

### Peak Hours (Brazil - America/Sao_Paulo)
| Day | Primary | Secondary |
|-----|---------|-----------|
| Mon-Fri | 11:00, 15:00, 19:00, 22:00 | 09:00, 13:00, 17:00, 23:00 |
| Saturday | 10:00, 13:00, 16:00, 19:00, 21:00 | 09:00, 12:00, 18:00, 22:00 |
| Sunday | 10:00, 13:00, 16:00, 19:00, 21:00 | 09:00, 12:00, 18:00, 22:00 |

### Content Restrictions
- No copyrighted music (use Commercial Library or original)
- No watermarks from other platforms
- No political content without disclosure
- No misleading medical/financial claims
- Gaming content: ESRB rating consideration for ads

---

## Instagram Reels

### Official Resources
- **Meta for Creators:** https://creators.facebook.com
- **Meta Business Suite:** https://business.facebook.com
- **Graph API Docs:** https://developers.facebook.com/docs/instagram-api/guides/reels
- **Sound Collection:** https://www.facebook.com/sound/library

### Posting Specifications
| Parameter | Specification |
|-----------|---------------|
| **Max Duration** | 90 seconds |
| **Recommended** | 15-90 seconds |
| **Aspect Ratio** | 9:16 (vertical) |
| **Resolution** | 1080x1920 (minimum 720x1280) |
| **File Format** | MP4, MOV |
| **Max File Size** | 4 GB |
| **Video Codec** | H.264, H.265 |
| **Audio Codec** | AAC |
| **Frame Rate** | 30 or 60 fps |

### Caption & Hashtags
| Parameter | Specification |
|-----------|---------------|
| **Caption Limit** | 2,200 characters |
| **Hashtags in Post** | 0 (algorithm penalizes) |
| **Hashtags in First Comment** | 10-15 recommended |
| **Mentions** | @username (clickable) |
| **Location Tag** | Recommended |
| **Link Sticker** | Available for eligible accounts |

### Native Features (REQUIRED)
- ✅ **Custom Cover/Thumbnail** - **MANDATORY** (not optional like TikTok)
- ✅ **Native Captions** - Auto-generated + editable
- ✅ **Audio Selection** - Original, Saved, Instagram Library, Trending
- ✅ **Remix/Template Controls** - Allow/deny
- ✅ **Collab Posts** - With other creators
- ✅ **Link Sticker** - If eligible (10k+ followers or verified)
- ✅ **Topic Tags** - Categorize content

### Scheduling
| Method | Details |
|--------|---------|
| **Native** | Meta Business Suite → Content → Schedule |
| **API** | Meta Graph API (`instagram_content_publish` permission) |
| **App Review** | **Required** for posting permission |
| **Account Type** | Business or Creator (not Personal) |
| **Third-Party** | Ayrshare, Buffer, Later, Metricool, Hootsuite, Sprout Social |

### Algorithm Signals (2024-2025)
1. **Watch Time** - Completion > 50%
2. **First 3 Seconds** - Retention > 30%
3. **Saves** - Strongest signal for distribution
4. **Shares** - DM shares especially valuable
5. **Profile Visits** - From Reel to profile
6. **Audio Usage** - Trending sounds = discovery boost
7. **Cover Quality** - Custom covers outperform random frames
8. **Consistency** - Daily posting at optimal times

### Peak Hours (Brazil)
| Day | Primary | Secondary |
|-----|---------|-----------|
| Mon-Fri | 11:00, 15:00, 19:00, 22:00 | 09:00, 13:00, 17:00, 23:00 |
| Saturday | 10:00, 13:00, 16:00, 19:00, 21:00 | 09:00, 12:00, 18:00, 22:00 |
| Sunday | 10:00, 13:00, 16:00, 19:00, 21:00 | 09:00, 12:00, 18:00, 22:00 |

### Content Restrictions
- No TikTok watermarks (auto-suppressed)
- No copyrighted music (use Instagram Library)
- Branded content tags required for sponsorships
- Age-gating for mature games (ESRB M/18+)
- Community Guidelines apply

---

## YouTube Shorts

### Official Resources
- **YouTube Shorts Fund:** https://www.youtube.com/shorts/fund
- **YouTube Studio:** https://studio.youtube.com
- **Data API v3:** https://developers.google.com/youtube/v3
- **Audio Library:** https://www.youtube.com/audiolibrary/music
- **Shorts Best Practices:** https://support.google.com/youtube/answer/10059070

### Posting Specifications
| Parameter | Specification |
|-----------|---------------|
| **Max Duration** | **60 seconds** (HARD LIMIT) |
| **Recommended** | 15-60 seconds |
| **Aspect Ratio** | 9:16 (vertical) - **square/horizontal = not Shorts** |
| **Resolution** | 1080x1920 (minimum 720x1280) |
| **File Format** | MP4, MOV, WebM |
| **Max File Size** | 256 GB (but keep small for mobile) |
| **Video Codec** | H.264, H.265, VP9 |
| **Audio Codec** | AAC, Opus |
| **Frame Rate** | 30 or 60 fps |

### Caption & Hashtags
| Parameter | Specification |
|-----------|---------------|
| **Title Limit** | 100 characters |
| **Description Limit** | 5,000 characters |
| **#Shorts Tag** | **REQUIRED** in title or description |
| **Hashtags in Title** | 1-3 (including #Shorts) |
| **Hashtags in Description** | Up to 15 (first 3 show above title) |
| **Mentions** | @channelname |
| **Location** | Optional |

### Native Features
- ✅ **Native Captions** - Auto-generated (review required)
- ✅ **Shorts Camera** - Built-in editing (mobile only)
- ✅ **Remix** - Allow others to use your video
- ✅ **Green Screen** - Background replacement
- ✅ **Timer/Countdown** - For hands-free recording
- ✅ **Speed Controls** - 0.3x to 3x
- ✅ **Filters/Effects** - Limited vs TikTok/Reels

### Critical: Seamless Loop
**Shorts MUST loop seamlessly for maximum retention:**
- First frame ≈ Last frame (visual continuity)
- Audio ends where it begins
- No "black frame" at end
- CTA in pinned comment (not description)
- **50%+ average view duration = algorithm gold**

### Scheduling
| Method | Details |
|--------|---------|
| **Native** | YouTube Studio → Create → Shorts → Schedule |
| **API** | YouTube Data API v3 (`youtube.upload` scope) |
| **OAuth** | Required (no service account for uploads) |
| **Shorts Detection** | Automatic: vertical ≤60s + #Shorts |
| **Third-Party** | Ayrshare, Buffer, Later, Metricool, Hootsuite |

### Algorithm Signals (2024-2025)
1. **Average View Duration** - **#1 METRIC** - Target >50%
2. **Loop Rate** - How many times video re-watches
3. **Subscribes from Shorts** - Channel growth signal
4. **Comments** - Engagement depth
5. **Shares** - External shares tracked
6. **Hashtag Relevance** - Niche tags work better than broad
7. **Consistency** - Daily uploads at same time

### Peak Hours (Brazil)
| Day | Primary | Secondary |
|-----|---------|-----------|
| Mon-Fri | 11:00, 15:00, 19:00, 22:00 | 09:00, 13:00, 17:00, 23:00 |
| Saturday | 10:00, 13:00, 16:00, 19:00, 21:00 | 09:00, 12:00, 18:00, 22:00 |
| Sunday | 10:00, 13:00, 16:00, 19:00, 21:00 | 09:00, 12:00, 18:00, 22:00 |

### Content Restrictions
- No copyrighted music (Content ID strikes = no monetization)
- Use YouTube Audio Library (filter "Shorts" for 15-60s tracks)
- No reused content (compilations without commentary suppressed)
- Community Guidelines + Advertiser-Friendly Guidelines
- Made for Kids designation (COPPA)

---

## Cross-Platform Strategy

### Staggered Posting (Recommended)
```
TikTok (Base Time)     →  11:00
    ↓ +2.5 hours
Reels                  →  13:30
    ↓ +2.5 hours
Shorts                 →  16:00
```

### Content Adaptation Per Platform
| Element | TikTok | Reels | Shorts |
|---------|--------|-------|--------|
| **Hook** | Visual + Audio (0-1s) | Visual + Caption | Visual (first frame) |
| **Caption** | ≤150 chars, 3 lines | ≤2200 chars, storytelling | Title ≤100 + Desc |
| **Hashtags** | 3-5 in post | 0 post, 10-15 comment | #Shorts + 1-2 title |
| **Cover** | Frame select | **Custom required** | Frame select |
| **CTA** | Comment-driven | Save/Share/Link sticker | Pinned comment |
| **Audio** | Trending + Original | Saved + Original + Trending | YouTube Audio Lib + Original |
| **Loop** | Not required | Not required | **CRITICAL** |

### Repurposing Checklist
- [ ] Trim to platform max duration
- [ ] Rewrite caption for platform style
- [ ] Select platform-appropriate hashtags
- [ ] Create custom cover (Reels)
- [ ] Verify seamless loop (Shorts)
- [ ] Add native captions (all platforms)
- [ ] Select platform-appropriate audio
- [ ] Schedule at staggered times
- [ ] Prepare pinned comment CTAs

---

## Audio Strategy by Platform

### TikTok
| Source | Pros | Cons |
|--------|------|------|
| **Original Gameplay** | Authentic, can become trend | No music discovery boost |
| **Commercial Library** | Licensed for business, trending | Limited selection |
| **Trending Sounds** | Maximum discovery | May not fit gameplay |
| **Third-Party (Epidemic/Artlist)** | High quality, licensed | Cost |

### Reels
| Source | Pros | Cons |
|--------|------|------|
| **Instagram Library** | Free, trending, saved audio | Limited gaming tracks |
| **Saved Audio** | Community discovery | Requires curation |
| **Original Audio** | Can go viral as "Original Sound" | No music boost |
| **Third-Party** | Professional | License verification |

### Shorts
| Source | Pros | Cons |
|--------|------|------|
| **YouTube Audio Library** | Free, copyright-safe, filter by duration | Limited trending |
| **Original Gameplay** | Authentic, no strikes | No music discovery |
| **Shorts Camera Audio** | Built-in effects | Mobile only |
| **Third-Party** | Professional | Must verify license |

---

## API Comparison Table

| Feature | TikTok | Instagram Reels | YouTube Shorts |
|---------|--------|-----------------|----------------|
| **Public Posting API** | ❌ No | ✅ Yes (Graph API) | ✅ Yes (Data API v3) |
| **Auth Required** | N/A | OAuth + App Review | OAuth 2.0 |
| **Account Type** | Any | Business/Creator | Any (verified for custom thumbnail) |
| **Rate Limits** | N/A | 200/hr (media) | 10,000 units/day |
| **Scheduling** | Creator Center CSV | Graph API / Business Suite | Data API / Studio |
| **Bulk Upload** | CSV (1000 max) | API batch | API batch |
| **Analytics API** | Limited (Business) | Insights API | Analytics API |
| **Webhooks** | Limited | Real-time | Push notifications |

---

## Legal & Compliance

### Music Licensing
| Platform | Safe Options | Risky Options |
|----------|--------------|---------------|
| TikTok | Commercial Library, Original, Epidemic/Artlist | Spotify, Radio, Game OST (unless licensed) |
| Reels | Instagram Library, Saved, Original, Epidemic/Artlist | Spotify, Radio, Game OST |
| Shorts | YouTube Audio Library, Original, Epidemic/Artlist | Spotify, Radio, Game OST |

### Game Content
- **Fair Use** applies to commentary/transformative content
- **Game Publishers** vary: Nintendo strict, Sony/MS moderate, Indie usually open
- **ESRB Ratings** affect ad eligibility (M/18+ = limited ads)
- **Spoilers** - Use warnings, consider delayed posting for major reveals

### Data Privacy
- GDPR (EU) - User data in comments/analytics
- LGPD (Brazil) - Similar to GDPR
- CCPA (California) - Opt-out requirements
- Children's Privacy (COPPA) - "Made for Kids" designation

---

## Update Log

| Date | Platform | Change |
|------|----------|--------|
| 2025-01 | TikTok | Extended max duration to 180s (was 60s) |
| 2024-11 | Reels | Increased max to 90s (was 60s) |
| 2024-09 | Shorts | Confirmed 60s hard limit, loop critical |
| 2024-06 | All | Native captions now algorithm requirement |
| 2024-03 | TikTok | Commercial Music Library expanded |

---

**Note:** Platform specs change frequently. This document should be reviewed monthly. Contribute updates via PR to `docs/PLATFORM_SPECS.md`.