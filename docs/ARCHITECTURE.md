# Architecture Documentation

## Overview

Gameplay TikTok Publisher v2.0 follows a **modular pipeline architecture** with clear separation of concerns:

```
Input → Discovery → Analysis → Generation → Output → Scheduling
```

## Core Modules

### 1. Discovery (`src/discover.js`)
- **Glob-based file discovery** with natural sorting
- **ffprobe integration** for metadata extraction
- **Spec validation** against platform requirements
- **Consistency checking** across series

### 2. Analysis (`src/analyze.js`)
- Video metadata aggregation
- Platform-specific recommendations
- Cross-video consistency checks
- Warning/error categorization

### 3. Generation (`src/generate/`)
Each generator is independent and produces one output type:
| Generator | Output | Description |
|-----------|--------|-------------|
| `guide-md.js` | `guia-mestre.md` | Markdown source of truth |
| `guide-docx.js` | `guia-profissional.docx` | Professional Word document |
| `schedule-csv.js` | `cronograma-mestre.csv` | Master schedule for schedulers |
| `captions-srt.js` | `captions/*.srt/vtt` | Native captions per platform |
| `covers-canvas.js` | `assets/covers/*.png` | Platform covers with safe zones |
| `thumbnails.js` | `assets/thumbnails/*.jpg` | YouTube/Reels thumbnails |
| `calendar-ics.js` | `calendar/*.ics/html/png` | Visual + importable calendars |
| `audio-trending.js` | `audio/*.json` | Trending audio suggestions |

### 4. Connectors (`src/connectors/`)
Platform-agnostic scheduling interface:
```javascript
// All connectors implement:
async function runConnector(csvPath, dryRun = false) { ... }
```

### 5. Genre System (`src/genres/`, `genres/`)
- **Data-driven**: JSON templates per genre
- **5 narrative arcs** with platform-specific content
- **Extensible**: Add new genres without code changes

### 6. Locale System (`src/locales/`, `locales/`)
- **i18n support**: pt-BR, en-US, es-ES
- **Culturalized**: Not just translated
- **Platform specs per locale**

## Data Flow

```
┌─────────────┐
│  User Input │
│  (folder,   │
│   game,     │
│   genre,    │
│   handles)  │
└──────┬──────┘
       ▼
┌─────────────┐     ┌──────────────┐
│  Discover   │────▶│  Video List  │
│  + ffprobe  │     │  + Metadata  │
└──────┬──────┘     └──────┬───────┘
       ▼                   ▼
┌─────────────┐     ┌──────────────┐
│  Analyze    │     │  Validation  │
│  Specs +    │     │  Report      │
│  Consistency│     │  (warn/err)  │
└──────┬──────┘     └──────────────┘
       ▼
┌─────────────────────────────────┐
│         Generate All            │
│  (parallel generators)          │
└────────────┬────────────────────┘
             ▼
┌─────────────────────────────────┐
│        Output Directory         │
│  ├── guia-mestre.md             │
│  ├── guia-profissional.docx     │
│  ├── cronograma-mestre.csv      │
│  ├── assets/                    │
│  ├── captions/                  │
│  ├── audio/                     │
│  ├── calendar/                  │
│  ├── connectors/                │
│  ├── genres/                    │
│  └── locales/                   │
└────────────┬────────────────────┘
             ▼
┌─────────────┐
│  Schedule   │
│  (connectors)│
└─────────────┘
```

## Key Design Decisions

### 1. Platform-First Approach
Each platform (TikTok, Reels, Shorts) has distinct:
- Caption limits & formatting
- Hashtag strategies
- Cover/thumbnail requirements
- Native caption requirements
- Audio libraries
- Scheduling APIs

### 2. Genre-Driven Content
- 5 universal narrative arcs adapt to any game
- Genre-specific: titles, CTAs, hashtags, audio vibe
- Easy to add new genres (just add JSON)

### 3. Multi-Language by Default
- All user-facing text externalized
- Culturalized (not just translated)
- Platform specs per locale

### 3. Connector Abstraction
- Single interface for 7+ schedulers
- Dry-run mode for testing
- Platform-specific overrides in CSV

### 4. Visual Asset Generation
- node-canvas for programmatic covers/thumbnails
- Safe zone guides per platform
- Genre-themed color schemes

### 5. CLI-First Design
- `gtp init` → full pipeline
- `gtp schedule` → connector execution
- `gtp validate` → spec checking only

## Extending the System

### Add New Genre
1. Create `genres/new-genre.json` following schema
2. Run validation: `npm test`
3. No code changes needed

### Add New Connector
1. Create `src/connectors/new-connector.js`
2. Export `runNewConnector(csvPath, dryRun)`
3. Register in `src/connectors/index.js`
4. Add env var documentation

### Add New Locale
1. Create `locales/xx-XX.json` from pt-BR template
2. Culturalize all strings
3. Add platform specs for region
4. Register in `src/locales/index.js`

### Add New Output Format
1. Create `src/generate/new-format.js`
2. Export `generateNewFormat(options)`
3. Call from `src/generate/index.js`
4. Copy to output directory

## Performance Considerations

- **Parallel generation**: All generators run concurrently
- **Streaming CSV**: Large schedules processed in chunks
- **ffprobe caching**: Metadata cached per session
- **Asset generation**: Batched per platform

## Error Handling

- **Graceful degradation**: Failed generators don't stop pipeline
- **Detailed warnings**: Per-video spec issues
- **Dry-run mode**: Test without API calls
- **Validation-only**: `gtp validate` for pre-check

## Security

- **No secrets in code**: All API keys via environment variables
- **Input validation**: Path traversal protection
- **Sandboxed execution**: Generators run in isolated contexts
- **Dependency auditing**: `npm audit` in CI

## Testing Strategy

- **Unit tests**: Core logic (discovery, analysis, generation)
- **Integration tests**: Full pipeline with sample videos
- **Schema validation**: Genre/locale JSON schemas
- **Connector mocking**: API responses mocked in tests
- **Binary testing**: Compiled binaries tested on all platforms