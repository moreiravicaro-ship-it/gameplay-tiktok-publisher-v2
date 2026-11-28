---
name: "gameplay-tiktok-publisher"
description: "Organiza séries de gameplay para TikTok/Reels/Shorts: títulos virais, legendas nativas, hashtags estratégicas, cronograma, CTAs, capas/thumbnails, áudios trending, metadata extraction, scheduler connectors, genre templates, visual calendar, multi-language — pronto para publicar"
version: "2.0.0"
author: "@vicecityclipe1"
license: "MIT"
repository: "https://github.com/vicecityclipe1/gameplay-tiktok-publisher"
---

# Skill: Gameplay TikTok/Reels/Shorts Publisher v2.0

## Visão Geral
Pipeline completo: **descoberta → análise → otimização por plataforma → assets visuais → agendamento → publicação**.
Gera entregáveis prontos para **TikTok, Instagram Reels, YouTube Shorts** com especificações nativas de cada plataforma.

---

## Entradas Necessárias
O usuário deve fornecer:
1. **Pasta com vídeos** (nomeados sequencialmente: `parte_1.mp4`, `parte_2.mp4`...)
2. **Nome do jogo**
3. **Gênero** (RPG, FPS, Souls-like, Horror, Racing, Sports, Strategy, Sandbox, Roguelike, Metroidvania, etc.)
4. **Seus handles** no TikTok, Instagram, YouTube
5. **Link da playlist/Linktree**
6. **Idiomas alvo** (padrão: `pt-BR`, opcional: `en-US`, `es-ES`)

---

## Processo Completo

### Fase 1: Descoberta & Análise Técnica
```
Glob pattern: **/*.{mp4,mov,mkv,webm} na pasta informada
Ordenar por nome natural (parte_1, parte_2...)
Para cada vídeo → ffprobe metadata:
  - duração, resolução, fps, codec, bitrate, aspect ratio
  - validar: 9:16 (1080x1920), ≤60s (Shorts), ≤90s (Reels), ≤180s (TikTok)
  - flag: fora de spec → sugerir recorte/redimensionamento
Contar total de partes
```

### Fase 2: Contexto & Estratégia (AskUserQuestion)
- Tema confirmado: Gaming/Gameplay
- Estrutura: Sequência única ou múltiplos arcos
- Público: Gamers (idade, região, plataformas)
- Entregas: Tudo (títulos, legendas, hashtags, horários, CTAs, capas, SRT, áudio, CSV, DOCX, ICS)
- Plataformas alvo: TikTok, Reels, Shorts (todas ou seleção)
- Idiomas: pt-BR + opcionais

### Fase 3: Geração de Entregáveis

#### A. Guia Mestre (.md) — Source of Truth
Estrutura obrigatória:
- Visão geral + estratégia por plataforma
- Cronograma ideal (horários de pico Brasil + feriados)
- Títulos e legendas **por plataforma** por arco narrativo
- Hashtags por categoria + plataforma
- CTAs rotativos por plataforma
- Métricas KPIs por plataforma
- Checklist técnico por plataforma
- Estratégia pós-série
- Template infos do jogo
- Links para assets gerados

#### B. Cronograma Mestre (.csv)
Colunas base + plataforma:
`Parte,Arquivo,Duração,Resolução,Título_TikTok,Título_Reels,Título_Shorts,Legenda_TikTok,Legenda_Reels,Legenda_Shorts,Hashtags_TikTok,Hashtags_Reels,Hashtags_Shorts,Data,Horário_TikTok,Horário_Reels,Horário_Shorts,CTA_TikTok,CTA_Reels,CTA_Shorts,Capa_Arquivo,SRT_Arquivo,Áudio_Sugerido,Status`

#### C. Documento Profissional (.docx)
- Títulos hierárquicos, tabelas estilizadas, code blocks, cores da marca
- Inclui QR codes para links de agendamento

#### D. Assets Visuais (por vídeo × plataforma)
```
templates/
  capas/           → Canva/Figma/PSD: 1080x1920, safe zones TikTok/Reels/Shorts
  thumbnails/      → 1280x720 (YouTube) + 1080x1920 (Reels cover)
  lower-thirds/    → Overlay nome do jogo/parte
  end-screens/     → CTA visual: seguir, próximo, playlist
```

#### E. Legendas Nativas (SRT/VTT)
```
captions/
  parte_01_tiktok.srt    → posicionamento safe zone TikTok (baixo: 15%, laterais: 5%)
  parte_01_reels.srt     → safe zone Reels (baixo: 20%, laterais: 5%)
  parte_01_shorts.srt    → safe zone Shorts (baixo: 25%, centralizado)
  parte_01_en.srt        → inglês (opcional)
  parte_01_es.srt        → espanhol (opcional)
```

#### F. Áudios Trending (por plataforma × semana)
```
audio/
  week_1_tiktok.json     → {track_id, title, artist, url, duration, trend_score}
  week_1_reels.json
  week_1_shorts.json
```

#### G. Calendário Visual
```
calendar/
  schedule.ics           → Importável no Google Calendar/Outlook
  schedule.html          → Visual semana/mês com cores por plataforma
  schedule.png           → Imagem para story/post
```

#### H. Conectores de Agendamento (prontos para usar)
```
connectors/
  buffer.js              → Buffer API v1
  later.js               → Later API
  ayrshare.js            → Ayrshare (multi-plataforma)
  metricool.js           → Metricool API
  meta_business.js       → Meta Graph API (Reels)
  youtube.js             → YouTube Data API v3 (Shorts)
  tiktok_tac.js          → TikTok Creator Center (manual/CSV upload)
```

#### I. Templates por Gênero
```
genres/
  souls-like.json        → Títulos, CTAs, hashtags, arcos típicos
  fps.json
  rpg.json
  horror.json
  racing.json
  sports.json
  strategy.json
  sandbox.json
  roguelike.json
  metroidvania.json
  cozy.json
```

#### J. Multi-idioma
```
locales/
  pt-BR.json             → Base
  en-US.json             → Traduzido + culturalizado
  es-ES.json
  es-MX.json
```

---

## Saídas Finais (apresentadas via `mcp__cowork__present_files`)
1. `guia-mestre.md` — Source of truth completo
2. `cronograma-mestre.csv` — Importável em qualquer agendador
3. `guia-profissional.docx` — Para equipe/cliente/impressão
4. `assets/` — Capas, thumbnails, lower-thirds, end-screens
5. `captions/` — SRT/VTT por plataforma + idioma
6. `audio/` — JSONs com tracks trending por semana
7. `calendar/` — .ics, .html, .png
8. `connectors/` — Scripts prontos para Buffer, Later, Ayrshare, Meta, YouTube
9. `genres/` — Templates do gênero detectado
10. `locales/` — Traduções

---

## Regras de Ouro v2.0

### Especificações por Plataforma
| Especificação | TikTok | Instagram Reels | YouTube Shorts |
|---------------|--------|-----------------|----------------|
| **Duração ideal** | 15-60s | 15-90s | 15-60s (loop) |
| **Duração máx** | 180s (3min) | 90s | 60s |
| **Aspect ratio** | 9:16 | 9:16 | 9:16 |
| **Resolução** | 1080x1920 | 1080x1920 | 1080x1920 |
| **Legenda post** | ≤150 chars (3 linhas) | ≤2200 chars | Título ≤100 + desc ≤5000 |
| **Hashtags post** | 3-5 | 0 (vão no 1º comentário) | 0 (só #Shorts no título) |
| **Hashtags comentário** | Opcional | 10-15 | N/A |
| **Cover/Thumbnail** | Frame selecionado | **Obrigatório** custom | Frame selecionado |
| **Legendas nativas** | **Obrigatórias** (closed captions) | **Obrigatórias** (auto + edit) | **Obrigatórias** (auto) |
| **Áudio** | Original + Trending | Original + Trending | Original (Shorts Audio Library) |
| **Loop seamless** | Não obrigatório | Não obrigatório | **CRÍTICO** (início=fim) |
| **Retenção alvo** | >25% (3s), >50% (total) | >30% (3s), >50% (total) | **>50% total** (métrica #1) |
| **CTA nativo** | Link na bio (10k+) | Link sticker / Bio | Pinned comment / Descrição |
| **Agendamento nativo** | TikTok Creator Center | Meta Business Suite | YouTube Studio |
| **Melhores horários BR** | 11h, 15h, 19h, 22h | 11h, 15h, 19h, 22h | 11h, 15h, 19h, 22h |
| **FDS horários BR** | 10h, 13h, 16h, 19h, 21h | 10h, 13h, 16h, 19h, 21h | 10h, 13h, 16h, 19h, 21h |

### Qualidade Técnica
- **Bitrate:** ≥8 Mbps (1080p), ≥16 Mbps (4K downscale)
- **Codec:** H.264 (High Profile) ou H.265
- **FPS:** 30 ou 60 (consistente na série)
- **Audio:** AAC 128kbps+ stereo, -14 LUFS (loudness normalizado)
- **Safe zones:** Texto/CTA fora de 15% bordas (TikTok), 20% (Reels), 25% centro (Shorts)

### Operação
- **3-5 vídeos/dia** com intervalo 3-4h
- **Cross-post:** TikTok → Reels +2-3h → Shorts +4-5h (estratégia escalonada)
- **Primeira hora:** Responder TODOS comentários + fixar comentário com link
- **CTAs rotativos** — nunca repetir 2x seguido **por plataforma**
- **A/B test titles:** 3 variantes por vídeo no CSV
- **Monitoramento:** KPIs por plataforma no guia mestre

---

## Exemplo de Uso v2.0
```
Usuário: "Tenho 46 partes de Elden Ring na pasta X, gênero Souls-like, @meucanal, linktree.me"
→ Fase 1: ffprobe em 46 vídeos → validação specs
→ Fase 2: Pergunta idiomas, plataformas, confirma gênero
→ Fase 3: Gera 10 pastas de outputs + 3 arquivos mestres
→ Apresenta tudo via mcp__cowork__present_files
→ Usuário roda connector: `node connectors/ayrshare.js --csv cronograma-mestre.csv`
→ Publicação automática agendada nas 3 plataformas
```

---

## Estrutura do Projeto (GitHub-Ready)
```
gameplay-tiktok-publisher/
├── SKILL.md                    # Esta documentação
├── package.json                # Dependências: docx, ffprobe, csv-writer, ics, node-fetch
├── src/
│   ├── index.js                # Entry point CLI
│   ├── discover.js             # Fase 1: Glob + ffprobe
│   ├── analyze.js              # Análise de specs + validação
│   ├── generate/
│   │   ├── guide-md.js         # Guia mestre .md
│   │   ├── guide-docx.js       # Guia profissional .docx
│   │   ├── schedule-csv.js     # Cronograma mestre .csv
│   │   ├── captions-srt.js     # SRT/VTT por plataforma
│   │   ├── covers-canvas.js    # Capas via node-canvas/Canva API
│   │   ├── thumbnails.js       # Thumbnails YouTube/Reels
│   │   ├── calendar-ics.js     # .ics + .html calendar
│   │   └── audio-trending.js   # Busca TikTok/Reels/Shorts trending
│   ├── connectors/
│   │   ├── buffer.js
│   │   ├── later.js
│   │   ├── ayrshare.js
│   │   ├── metricool.js
│   │   ├── meta-business.js
│   │   ├── youtube.js
│   │   └── tiktok-csv.js
│   ├── genres/
│   │   └── index.js            # Loader de templates por gênero
│   └── locales/
│       └── index.js            # i18n loader
├── templates/
│   ├── covers/                 # .figma, .psd, .canva (JSON templates)
│   ├── lower-thirds/
│   └── end-screens/
├── genres/
│   ├── souls-like.json
│   ├── fps.json
│   ├── rpg.json
│   └── ...
├── locales/
│   ├── pt-BR.json
│   ├── en-US.json
│   └── ...
├── connectors/
│   ├── buffer.js
│   ├── later.js
│   └── ...
├── docs/
│   ├── ARCHITECTURE.md
│   ├── CONNECTORS.md
│   ├── GENRES.md
│   └── PLATFORM_SPECS.md
├── examples/
│   ├── elden-ring-46parts/
│   └── gta-vi-46parts/
├── tests/
│   ├── discover.test.js
│   ├── generate.test.js
│   └── connectors.test.js
├── .github/
│   ├── workflows/
│   │   ├── test.yml
│   │   └── release.yml
│   └── ISSUE_TEMPLATE/
├── README.md
├── LICENSE
├── CHANGELOG.md
└── CONTRIBUTING.md
```

---

## Dependências (package.json)
```json
{
  "name": "gameplay-tiktok-publisher",
  "version": "2.0.0",
  "description": "Complete pipeline for gameplay series publishing to TikTok/Reels/Shorts",
  "main": "src/index.js",
  "bin": { "gtp": "src/index.js" },
  "scripts": {
    "start": "node src/index.js",
    "test": "jest",
    "build": "pkg src/index.js --targets node18-linux,node18-macos,node18-win"
  },
  "dependencies": {
    "docx": "^8.5.0",
    "csv-writer": "^1.6.0",
    "ics": "^2.44.0",
    "node-fetch": "^3.3.2",
    "ffprobe-static": "^3.1.0",
    "fluent-ffmpeg": "^2.1.2",
    "node-canvas": "^2.11.2",
    "chalk": "^5.3.0",
    "inquirer": "^9.2.0",
    "glob": "^10.3.0",
    "js-yaml": "^4.1.0",
    "qrcode": "^1.5.3"
  },
  "devDependencies": {
    "jest": "^29.7.0",
    "pkg": "^5.8.0"
  },
  "engines": { "node": ">=18.0.0" }
}
```

---

## Publicação no GitHub

### 1. Criar Repositório
```bash
gh repo create gameplay-tiktok-publisher --public --source=. --push
```

### 2. Configurar Secrets (GitHub Actions)
- `NPM_TOKEN` — para publicação no npm
- `AYRSHARE_API_KEY` — para testes de connector
- `BUFFER_ACCESS_TOKEN`
- `META_APP_ID`, `META_APP_SECRET`
- `YOUTUBE_API_KEY`

### 3. Releases
- Semantic versioning: `v2.0.0`, `v2.1.0`, `v3.0.0`
- Changelog automático via `conventional-changelog`
- Binários compilados (`pkg`) anexados no release: Linux, macOS, Windows

### 4. Distribuição
- **npm:** `npm install -g gameplay-tiktok-publisher` → CLI `gtp`
- **npx:** `npx gameplay-tiktok-publisher` (sem install)
- **Docker:** `docker run vicecityclipe1/gameplay-tiktok-publisher`
- **GitHub Releases:** Binários standalone

---

## Roadmap v2.x
- [ ] **v2.1:** IA para sugerir melhores cortes (highlight detection via OpenCV/ML)
- [ ] **v2.2:** Conector nativo TikTok Shop / Afiliados
- [ ] **v2.3:** Dashboard web (Next.js) para visualizar/editar cronograma
- [ ] **v2.4:** Auto-tradução com contexto gamer (DeepL + glossário)
- [ ] **v2.5:** Plugin Obsidian/Notion para sincronizar guia mestre

---

## Contribuição
PRs bem-vindos! Veja `CONTRIBUTING.md`.
- Novos gêneros → `genres/`
- Novos conectores → `connectors/`
- Correções de specs → `docs/PLATFORM_SPECS.md`
- Testes → `tests/`

---

**Licença:** MIT — Use livremente, credite @vicecityclipe1 se quiser 🌴