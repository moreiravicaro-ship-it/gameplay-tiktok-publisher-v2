# Changelog

All notable changes to this project will be documented in this format.

## [2.0.0] - 2025-01-15

### 🎉 Major Release - Complete Rewrite

#### ✨ Added
- **Platform-specific optimization** for TikTok, Reels, Shorts with native specs
- **10 output types**: MD, DOCX, CSV, covers, thumbnails, captions, audio, calendar, connectors, genres, locales
- **11 genre templates**: souls-like, fps, rpg, horror, racing, sports, strategy, sandbox, roguelike, metroidvania, cozy
- **Multi-language support**: pt-BR, en-US, es-ES with culturalized content
- **7 scheduler connectors**: Ayrshare (recommended), Buffer, Later, Metricool, Meta, YouTube, TikTok CSV
- **Video metadata extraction** via ffprobe with validation
- **Native captions (SRT/VTT)** with platform-specific safe zone positioning
- **Visual assets generation** via node-canvas (covers, thumbnails, lower-thirds, end-screens)
- **Calendar outputs**: .ics (importable), .html (visual), .png (stories)
- **Trending audio suggestions** per platform/week with usage tips
- **CLI interface** with init, schedule, validate commands
- **Cross-post strategy**: TikTok → Reels +2.5h → Shorts +5h
- **Professional Word document** with styled tables, code blocks, brand colors
- **GitHub-ready structure** with tests, CI/CD, semantic versioning

#### 🔧 Technical
- Node.js 18+ required
- ESM modules
- Comprehensive test suite with Jest
- Binary compilation with pkg (Linux, macOS, Windows)
- GitHub Actions for test + release automation

#### 📚 Documentation
- Complete SKILL.md with full specification
- README with quick start, examples, platform specs
- Architecture, Connectors, Genres, Platform Specs docs
- CONTRIBUTING guide
- MIT License

---

## [1.0.0] - 2024-06-01

### Initial Release
- Basic Markdown guide generation
- CSV schedule with single-platform columns
- Simple title/hashtag/CTA templates
- Manual copy-paste workflow

---

## Versioning

This project follows [Semantic Versioning](https://semver.org/):
- **MAJOR** - Breaking changes, major rewrites
- **MINOR** - New features, backwards compatible
- **PATCH** - Bug fixes, small improvements

## Release Process

1. Update version in `package.json`
2. Update CHANGELOG.md
3. Create git tag: `git tag v2.1.0`
4. Push tag: `git push origin v2.1.0`
5. GitHub Action builds binaries and creates release
6. npm publish (if configured)