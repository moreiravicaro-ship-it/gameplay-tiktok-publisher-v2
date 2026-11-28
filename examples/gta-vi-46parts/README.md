# Example: GTA VI Series (46 Parts)

This example shows the output generated for a 46-part GTA VI gameplay series.

## Input
```bash
gtp init \
  --input "C:\Videos\GTA6_Cuts" \
  --game "Grand Theft Auto VI" \
  --genre sandbox \
  --handles '{"tiktok":"@vicecityclipe1","instagram":"@vicecityclipe1","youtube":"@vicecityclipe1"}' \
  --link "https://linktree.vicecityclipe1" \
  --output "./gta-vi-output"
```

## Generated Outputs

### 1. guia-mestre.md
- 400+ lines of complete strategy
- 5 narrative arcs (Hook, Development, Climax, Finale, Evergreen)
- Platform-specific titles, captions, CTAs for each part
- Hashtag strategies per platform
- KPIs and checklists

### 2. guia-profissional.docx
- Professional Word document
- Styled tables with brand colors (#1A5276, #E74C3C)
- Code blocks for templates
- Ready for team/client sharing

### 3. cronograma-mestre.csv
- 46 rows × 23 columns
- Platform-specific columns for each platform
- Staggered scheduling (TikTok → Reels +2.5h → Shorts +5h)
- Status tracking column

### 4. assets/covers/
- 46 parts × 4 variants = 184 cover images
- TikTok, Reels, Shorts, Universal
- 1080x1920 with safe zone guides
- Genre colors (sandbox: green theme)

### 5. assets/thumbnails/
- 46 YouTube thumbnails (1280x720)
- 46 Reels covers (1080x1920)
- Episode titles, part badges, channel handle

### 6. captions/
- 46 parts × 3 platforms × 3 languages = 414 SRT/VTT files
- Platform-specific safe zone positioning
- Portuguese, English, Spanish

### 7. audio/
- 4 weeks × 3 platforms = 12 JSON files
- 5 curated tracks per week/platform
- Trend scores, usage tips per platform

### 8. calendar/
- schedule.ics (importable to Google Calendar/Outlook)
- schedule.html (visual weekly calendar)
- schedule.png (for Instagram stories)

### 9. connectors/
- 7 ready-to-run scheduler scripts
- Buffer, Later, Ayrshare, Metricool, Meta, YouTube, TikTok CSV

### 10. genres/sandbox.json
- Complete sandbox genre template
- 5 arcs with platform-specific content

### 11. locales/
- pt-BR.json, en-US.json, es-ES.json
- Fully localized platform specs, CTAs, hashtags

## Schedule Preview (First Week)

| Part | Date | TikTok | Reels | Shorts |
|------|------|--------|-------|--------|
| 1 | Mon | 11:00 | 13:30 | 16:00 |
| 2 | Mon | 15:00 | 17:30 | 20:00 |
| 3 | Mon | 19:00 | 21:30 | 22:00* |
| 4 | Mon | 22:00 | 00:30* | 03:00* |
| 5 | Tue | 11:00 | 13:30 | 16:00 |
| 6 | Tue | 15:00 | 17:30 | 20:00 |
| 7 | Tue | 19:00 | 21:30 | 22:00* |
| 8 | Tue | 22:00 | 00:30* | 03:00* |

*Next day

## Running Connectors

```bash
# Recommended: Ayrshare (single API for all platforms)
gtp schedule --connector ayrshare --csv ./gta-vi-output/cronograma-mestre.csv

# Dry run to preview
gtp schedule --connector ayrshare --csv ./gta-vi-output/cronograma-mestre.csv --dry-run

# TikTok only (manual CSV upload)
gtp schedule --connector tiktok --csv ./gta-vi-output/cronograma-mestre.csv
```

## Expected Results (3-Week Campaign)

| Metric | Week 1 | Week 2 | Week 3 |
|--------|--------|--------|--------|
| Avg Views/Video | 50k+ | 80k+ | 100k+ |
| Completion Rate | 35% | 40% | 45% |
| Comments/Video | 200+ | 350+ | 500+ |
| Shares/Video | 100+ | 200+ | 300+ |
| Followers Gained | 2,000+ | 3,500+ | 5,000+ |
| Profile CTR | 2% | 3% | 4% |

---

*Generated with gameplay-tiktok-publisher v2.0*