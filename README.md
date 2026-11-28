# 🎮 Gameplay TikTok/Reels/Shorts Publisher v2.0

**Complete pipeline for gameplay series publishing to TikTok, Instagram Reels, and YouTube Shorts with platform-specific optimization, visual assets, native captions, trending audio, scheduler connectors, genre templates, visual calendar, and multi-language support.**

[![Version](https://img.shields.io/badge/version-2.0.0-blue.svg)](https://github.com/vicecityclipe1/gameplay-tiktok-publisher/releases)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen.svg)](https://nodejs.org)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

---

## ✨ Features

### 🎯 **Platform-Specific Optimization**
- **TikTok**: 150-char captions, 3-5 hashtags in post, native closed captions required, Commercial Music Library integration
- **Reels**: 2200-char captions, 10-15 hashtags in first comment, **custom cover REQUIRED**, native captions, saved audio support
- **Shorts**: ≤60s **CRITICAL**, seamless loop (start=end), #Shorts in title, YouTube Audio Library, 50% retention target

### 📦 **Complete Deliverables (10 Output Types)**
| Output | Description |
|--------|-------------|
| `guia-mestre.md` | Source of truth - complete strategy in Markdown |
| `guia-profissional.docx` | Professional Word doc with styled tables, code blocks, brand colors |
| `cronograma-mestre.csv` | Master schedule with platform-specific columns for schedulers |
| `assets/covers/` | 1080x1920 covers per platform with safe zones |
| `assets/thumbnails/` | YouTube (1280x720) + Reels covers |
| `assets/lower-thirds/` | Game/part name overlays |
| `assets/end-screens/` | Visual CTAs: follow, next, playlist |
| `captions/` | SRT/VTT per platform + language with safe zone positioning |
| `audio/` | Trending tracks per week/platform with trend scores |
| `calendar/` | `.ics` (Google/Outlook), `.html` (visual), `.png` (stories) |
| `connectors/` | Ready-to-run: Buffer, Later, Ayrshare, Metricool, Meta, YouTube, TikTok CSV |
| `genres/` | Genre-specific templates (titles, CTAs, hashtags, arcs) |
| `locales/` | Multi-language: pt-BR, en-US, es-ES |

### 🎮 **Genre Templates (11 Included)**
- **Souls-like** (Elden Ring, Dark Souls, Lies of P)
- **FPS** (CoD, Battlefield, Apex, Valorant, Overwatch)
- **RPG** (Baldur's Gate 3, Witcher, Cyberpunk, Final Fantasy)
- **Horror** (Resident Evil, Silent Hill, Amnesia)
- **Racing** (Forza, Gran Turismo, Need for Speed)
- **Sports** (FIFA, NBA 2K, EA Sports FC)
- **Strategy** (Civ, Total War, Age of Empires)
- **Sandbox** (Minecraft, Terraria, No Man's Sky)
- **Roguelike** (Hades, Dead Cells, Risk of Rain)
- **Metroidvania** (Hollow Knight, Ori, Metroid Dread)
- **Cozy** (Stardew Valley, Animal Crossing, Disney Dreamlight Valley)

### 🌍 **Multi-Language Support**
- **pt-BR** (Português Brasil) - Native
- **en-US** (English US) - Localized + culturalized
- **es-ES** (Español España) - Localized + culturalized

### 🔌 **Scheduler Connectors (7 Ready)**
| Connector | Platforms | Best For |
|-----------|-----------|----------|
| **Ayrshare** | TikTok, Reels, Shorts, Twitter, LinkedIn | **Recommended** - Unified API, generous free tier |
| **Metricool** | All major platforms | Great free tier, visual planner |
| **Buffer** | TikTok, Reels, Shorts | Simple, reliable |
| **Later** | Instagram (Reels), TikTok, YouTube | **Best for Reels** visual planning |
| **Meta Business** | Reels, Facebook Reels | Native Instagram API |
| **YouTube** | Shorts | Native YouTube Data API v3 |
| **TikTok CSV** | TikTok | **Only option** - Creator Center bulk upload |

---

## 🚀 Quick Start

### Installation
```bash
# Global install (CLI: gtp)
npm install -g gameplay-tiktok-publisher

# Or use without install
npx gameplay-tiktok-publisher
```

### Basic Usage
```bash
# Initialize new series
gtp init \
  --input ./my-gameplay-videos \
  --game "Elden Ring" \
  --genre souls-like \
  --handles '{"tiktok":"@mychannel","instagram":"@mychannel","youtube":"@mychannel"}' \
  --link "https://linktree.mychannel" \
  --languages "pt-BR,en-US,es-ES" \
  --platforms "tiktok,reels,shorts" \
  --output ./output

# Schedule with Ayrshare (recommended)
gtp schedule --connector ayrshare --csv ./output/cronograma-mestre.csv

# Dry run to preview
gtp schedule --connector ayrshare --csv ./output/cronograma-mestre.csv --dry-run

# Validate videos only
gtp validate --input ./my-gameplay-videos
```

---

## 📁 Project Structure

```
gameplay-tiktok-publisher/
├── SKILL.md                 # Complete skill documentation
├── package.json             # Dependencies & scripts
├── src/
│   ├── index.js             # CLI entry point
│   ├── discover.js          # Video discovery + ffprobe metadata
│   ├── analyze.js           # Spec validation + consistency checks
│   ├── generate/
│   │   ├── guide-md.js      # Master guide (.md)
│   │   ├── guide-docx.js    # Professional Word (.docx)
│   │   ├── schedule-csv.js  # Master schedule (.csv)
│   │   ├── captions-srt.js  # Native captions (SRT/VTT)
│   │   ├── covers-canvas.js # Platform covers (node-canvas)
│   │   ├── thumbnails.js    # YouTube/Reels thumbnails
│   │   ├── calendar-ics.js  # Calendar (.ics, .html, .png)
│   │   └── audio-trending.js# Trending audio suggestions
│   └── connectors/
│       ├── ayrshare.js      # Ayrshare API (recommended)
│       ├── buffer.js        # Buffer API
│       ├── later.js         # Later API
│       ├── metricool.js     # Metricool API
│       ├── meta-business.js # Meta Graph API (Reels)
│       ├── youtube.js       # YouTube Data API v3 (Shorts)
│       └── tiktok-csv.js    # TikTok Creator Center CSV
├── genres/                  # Genre templates (JSON)
├── locales/                 # Multi-language (JSON)
├── templates/               # Visual templates
├── connectors/              # Connector scripts (copied to output)
├── docs/                    # Documentation
├── examples/                # Example outputs
├── tests/                   # Jest tests
└── .github/                 # CI/CD workflows
```

---

## 🔧 Configuration

### Environment Variables (for connectors)

```bash
# Ayrshare (RECOMMENDED - single API for all platforms)
export AYRSHARE_API_KEY="your_key"
export AYRSHARE_PROFILE_KEY="your_profile_key"  # Business plan

# Buffer
export BUFFER_ACCESS_TOKEN="your_token"
export BUFFER_PROFILE_IDS='{"tiktok":"...","instagram":"...","youtube":"..."}'

# Later
export LATER_ACCESS_TOKEN="your_token"
export LATER_SOCIAL_PROFILES='{"instagram":"...","tiktok":"...","youtube":"..."}'

# Metricool
export METRICOOL_API_KEY="your_key"
export METRICOOL_BRAND_ID="your_brand_id"

# Meta (Instagram Reels)
export META_APP_ID="your_app_id"
export META_APP_SECRET="your_app_secret"
export META_ACCESS_TOKEN="long_lived_token"
export INSTAGRAM_BUSINESS_ACCOUNT_ID="your_ig_business_id"

# YouTube Shorts
export YOUTUBE_API_KEY="your_key"
export YOUTUBE_CLIENT_ID="your_client_id"
export YOUTUBE_CLIENT_SECRET="your_secret"
export YOUTUBE_REFRESH_TOKEN="your_refresh_token"
```

---

## 📊 Platform Specifications Quick Reference

| Spec | TikTok | Reels | Shorts |
|------|--------|-------|--------|
| **Max Duration** | 180s | 90s | **60s** |
| **Ideal Duration** | 15-60s | 15-90s | 15-60s |
| **Caption (post)** | ≤150 chars | ≤2200 chars | Title ≤100 + Desc ≤5000 |
| **Hashtags (post)** | 3-5 | 0 | 0 (#Shorts only) |
| **Hashtags (comment)** | Optional | **10-15** | N/A |
| **Cover/Thumbnail** | Frame select | **REQUIRED custom** | Frame select |
| **Native Captions** | **REQUIRED** | **REQUIRED** | **REQUIRED** |
| **Seamless Loop** | No | No | **CRITICAL** |
| **Retention Target** | >25% (3s) | >30% (3s) | **>50% total** |
| **Native Scheduler** | Creator Center | Meta Business Suite | YouTube Studio |
| **Peak Hours BR** | 11h,15h,19h,22h | 11h,15h,19h,22h | 11h,15h,19h,22h |

---

## 🎬 Example: GTA VI Series (46 Parts)

```bash
gtp init \
  --input "C:\Videos\GTA6_Cuts" \
  --game "Grand Theft Auto VI" \
  --genre sandbox \
  --handles '{"tiktok":"@vicecityclipe1","instagram":"@vicecityclipe1","youtube":"@vicecityclipe1"}' \
  --link "https://linktree.vicecityclipe1" \
  --output "./gta-vi-output"
```

**Outputs generated:**
- ✅ `guia-mestre.md` - 400+ lines strategy
- ✅ `guia-profissional.docx` - Professional Word doc
- ✅ `cronograma-mestre.csv` - 46 rows × 23 columns
- ✅ 46 covers × 4 variants (TikTok, Reels, Shorts, Universal)
- ✅ 46 YouTube thumbnails + Reels covers
- ✅ 46 SRT/VTT × 3 platforms × 3 languages
- ✅ 4 weeks × 3 platforms audio suggestions
- ✅ Calendar: .ics, .html, .png
- ✅ 7 scheduler connectors ready to run

---

## 🧪 Testing

```bash
# Run all tests
npm test

# Watch mode
npm run test:watch

# Coverage
npm run test:coverage
```

---

## 🏗️ Building Binaries

```bash
# Build for all platforms
npm run build

# Outputs: dist/gtp-linux, dist/gtp-macos, dist/gtp-win.exe
```

---

## 📚 Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Connectors Guide](docs/CONNECTORS.md)
- [Genre Templates](docs/GENRES.md)
- [Platform Specifications](docs/PLATFORM_SPECS.md)

---

## 🤝 Contributing

PRs welcome! See [CONTRIBUTING.md](CONTRIBUTING.md).

- New genres → `genres/`
- New connectors → `src/connectors/`
- Platform spec fixes → `docs/PLATFORM_SPECS.md`
- Tests → `tests/`

---

## 📄 License

MIT License - see [LICENSE](LICENSE)

---

## 🙏 Credits

Created by **@vicecityclipe1** for the gaming content creator community.

**Tools used:** Node.js, docx, node-canvas, ffprobe, ics, csv-writer, Ayrshare, Buffer, Later, Metricool, Meta, YouTube APIs.

---

**Happy publishing! 🎮🚀**

*Made with ❤️ for gamers who create*