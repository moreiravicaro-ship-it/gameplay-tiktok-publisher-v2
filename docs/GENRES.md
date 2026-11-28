# Genre Templates Guide

## Overview

Genre templates define the narrative structure, titles, CTAs, hashtags, and audio vibe for specific game genres. The system includes **11 built-in genres** and is designed for easy extension.

## Genre Template Structure

Each genre is a JSON file in `genres/` with this schema:

```json
{
  "genre": "kebab-case-key",
  "displayName": "Human Readable Name",
  "description": "Genre description with example games",
  "colorScheme": {
    "primary": "#HEX",
    "secondary": "#HEX", 
    "accent": "#HEX",
    "bg": "#HEX"
  },
  "arcs": [
    // 5 narrative arcs (required)
  ],
  "hashtags": {
    "core": ["#Core", "#Tags"],
    "niche": ["#Niche", "#Tags"],
    "platform": {
      "tiktok": ["#Platform", "#Tags"],
      "reels": ["#Platform", "#Tags"],
      "shorts": ["#Platform", "#Tags"]
    }
  },
  "keywords": ["seo", "keywords"],
  "audioVibe": "Description for audio suggestions"
}
```

## Narrative Arcs (5 Required)

Each genre must define exactly 5 arcs that map to the universal progression:

| Arc Index | Universal Theme | Purpose |
|-----------|-----------------|---------|
| 1 | **Hook / Início** | Capture attention, establish premise, first impression |
| 2 | **Desenvolvimento** | Show variety, mechanics, systems, "live" world |
| 3 | **Meio / Clímax** | Peak moments, boss fights, major revelations, turning points |
| 4 | **Reta Final** | Final challenges, preparation for ending, maximum tension |
| 5 | **Pós-Jogo / Evergreen** | Guides, secrets, 100%, community, lasting value |

### Arc Properties

```json
{
  "name": "ARCO NAME",
  "emoji": "🔴",
  "start": 1,
  "end": 5,
  "objective": "What this arc achieves",
  "templates": {
    "tiktok": "Template with {placeholders}",
    "reels": "Template with {placeholders}",
    "shorts": {
      "title": "Title template ≤100 chars",
      "description": "Description template ≤5000 chars"
    }
  },
  "ctas": {
    "tiktok": ["CTA 1", "CTA 2", "CTA 3", "CTA 4", "CTA 5"],
    "reels": ["CTA 1", "CTA 2", "CTA 3", "CTA 4", "CTA 5"],
    "shorts": ["CTA 1", "CTA 2", "CTA 3", "CTA 4", "CTA 5"]
  }
}
```

## Built-in Genres

| Genre | Key | Example Games | Color Theme |
|-------|-----|---------------|-------------|
| **Souls-like** | `souls-like` | Elden Ring, Dark Souls, Lies of P, Remnant | Dark Red (#E74C3C) |
| **FPS / Shooter** | `fps` | CoD, Battlefield, Apex, Valorant, Overwatch | Blue (#3498DB) |
| **RPG** | `rpg` | Baldur's Gate 3, Witcher, Cyberpunk, FF | Purple (#9B59B6) |
| **Horror** | `horror` | Resident Evil, Silent Hill, Amnesia, Phasmophobia | Dark Red (#E74C3C) |
| **Racing** | `racing` | Forza, Gran Turismo, F1, Assetto Corsa | Orange (#F39C12) |
| **Sports** | `sports` | FIFA/EA FC, NBA 2K, MLB The Show | Green (#27AE60) |
| **Strategy / 4X** | `strategy` | Civ, Total War, CK3, EU4, Stellaris | Purple (#8E44AD) |
| **Sandbox** | `sandbox` | Minecraft, Terraria, No Man's Sky, Valheim | Green (#2ECC71) |
| **Roguelike** | `roguelike` | Hades, Dead Cells, Risk of Rain, Slay the Spire | Orange (#E67E22) |
| **Metroidvania** | `metroidvania` | Hollow Knight, Ori, Metroid Dread, Blasphemous | Teal (#1ABC9C) |
| **Cozy / Life Sim** | `cozy` | Stardew Valley, Animal Crossing, Dreamlight Valley | Yellow (#F8B500) |

## Template Placeholders

### Universal Placeholders (All Genres)
| Placeholder | Description | Example |
|-------------|-------------|---------|
| `{hook}` | Hook emoji + text | "🎮 PRIMEIRA OLHADA" |
| `{gameName}` | Game name | "Elden Ring" |
| `{parte}` | Current part number | "1" |
| `{total}` | Total parts | "46" |
| `{resumo}` | 30-char summary | "Primeiro boss brutal" |
| `{adjetivo}` | Descriptive adjective | "incrível" |
| `{mecanica}` | Mechanic highlight | "⚡ COMBATE NOVO" |
| `{detalhe}` | Technical detail | "Parry timing perfeito" |
| `{climax}` | Climax emoji + text | "😱 MOMENTO ÉPICO" |
| `{consequencia}` | Consequence summary | "Mudou tudo" |
| `{boss_name}` | Boss name | "Malenia" |
| `{phase}` | Boss phase | "2" |
| `{tensao}` | Tension emoji + text | "🔥 RETA FINAL" |
| `{stakes}` | What's at stake | "O destino do mundo" |
| `{ending}` | Ending type | "Final verdadeiro" |
| `{evergreen}` | Evergreen emoji + text | "💎 DICA ESSENCIAL" |
| `{dica}` | Tip/secret | "Farm de runas infinito" |
| `{situacao}` | Situation context | "early game" |
| `{hashtags}` | Hashtag string | "#EldenRing #SoulsLike" |
| `{build}` | Build description | "STR/FTH hybrid" |

### Genre-Specific Placeholders
| Genre | Placeholders |
|-------|--------------|
| **Souls-like** | `{ability}`, `{weapon}`, `{runes}`, `{ng_plus}` |
| **FPS** | `{weapon}`, `{agent}`, `{map}`, `{rank}`, `{skin}` |
| **RPG** | `{classe}`, `{companion}`, `{romance}`, `{choice}`, `{ending}` |
| **Horror** | `{monster}`, `{hide}`, `{resource}`, `{safe_room}` |
| **Racing** | `{car}`, `{track}`, `{tune}`, `{pb}`, `{wr}` |
| **Sports** | `{team}`, `{player}`, `{formation}`, `{league}` |
| **Strategy** | `{civ}`, `{victory}`, `{wonder}`, `{crisis}`, `{unit}` |
| **Sandbox** | `{base}`, `{resource}`, `{biome}`, `{dimension}`, `{block}` |
| **Roguelike** | `{build}`, `{synergy}`, `{ascension}`, `{heat}`, `{seed}` |
| **Metroidvania** | `{ability}`, `{area}`, `{boss}`, `{charm}`, `{sequence_break}` |
| **Cozy** | `{villager}`, `{crop}`, `{season}`, `{house}`, `{festival}` |

## Adding a New Genre

### 1. Create JSON File
```bash
# Copy template
cp genres/rpg.json genres/new-genre.json
```

### 2. Edit Required Fields
- `genre`: kebab-case (e.g., `fighting`, `simulation`, `mmo`)
- `displayName`: Human name
- `description`: Include 3-5 example games
- `colorScheme`: 4 hex colors
- `arcs`: 5 arcs with all required properties

### 3. Validate
```bash
npm test
# Or manually:
node -e "
const fs = require('fs');
const template = JSON.parse(fs.readFileSync('genres/new-genre.json', 'utf-8'));
if (!template.genre || !template.arcs || template.arcs.length !== 5) {
  console.error('Invalid genre template');
  process.exit(1);
}
console.log('Genre template valid!');
"
```

### 4. Test with CLI
```bash
gtp init --game "Test Game" --genre new-genre --handles '{"tiktok":"@test"}' --input ./videos --output ./test-output
```

## Best Practices

### Arc Design
1. **Arc 1 (Hook)**: Focus on "firsts" - first area, first boss, first mechanic
2. **Arc 2 (Development)**: Show breadth - different weapons, areas, systems
3. **Arc 3 (Climax)**: Peak difficulty/moments - major bosses, story twists
3. **Arc 4 (Finale)**: Resolution - final boss, ending, max level
4. **Arc 5 (Evergreen)**: Reference content - guides, secrets, 100%

### CTAs
- **5 per platform per arc** (rotated automatically)
- **Platform-appropriate**: TikTok=comments, Reels=saves/shares, Shorts=subscribes
- **Never generic**: Use game-specific terminology

### Hashtags
- **Core**: 3-5 universal gaming tags
- **Niche**: 10-15 genre-specific tags
- **Platform**: 3-5 per platform for algorithm optimization

### Color Scheme
- **Primary**: Main brand color (headers, accents)
- **Secondary**: Darker variant (borders, secondary elements)
- **Accent**: Highlight color (CTAs, numbers, badges)
- **Background**: Dark theme base (covers, thumbnails)

## Testing Genre Templates

```bash
# Validate all genres
npm run test:genres

# Or manually
node -e "
const fs = require('fs');
const path = require('path');
const dir = 'genres';
fs.readdirSync(dir).filter(f => f.endsWith('.json')).forEach(f => {
  const t = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf-8'));
  if (t.arcs.length !== 5) console.error(f, 'wrong arc count');
  t.arcs.forEach(a => {
    if (!a.templates?.tiktok || !a.templates?.reels || !a.templates?.shorts) {
      console.error(f, a.name, 'missing platform templates');
    }
  });
});
console.log('All genres valid!');
"
```

## Genre Template Examples

See `genres/` directory for complete examples:
- `souls-like.json` - Difficulty-focused, boss-centric
- `fps.json` - Competitive, meta, highlights
- `rpg.json` - Story, choices, builds, companions
- `horror.json` - Atmosphere, jumpscares, survival
- `racing.json` - Tracks, tuning, times, leaderboards
- `sports.json` - Ultimate Team, seasons, meta tactics
- `strategy.json` - Build orders, wars, victories, crises
- `sandbox.json` - Building, exploration, automation, creative
- `roguelike.json` - Runs, synergies, ascension, god runs
- `metroidvania.json` - Abilities, backtracking, bosses, 112%
- `cozy.json` - Routines, relationships, decoration, perfection