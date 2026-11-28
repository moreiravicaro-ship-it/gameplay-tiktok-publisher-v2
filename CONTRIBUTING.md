# Contributing to Gameplay TikTok/Reels/Shorts Publisher

Thank you for your interest in contributing! 🎮

## Ways to Contribute

### 🎮 Add New Genre Templates
**Location:** `genres/`

1. Copy an existing genre file (e.g., `rpg.json`)
2. Modify for your genre:
   - `genre`: lowercase kebab-case (e.g., `fighting`, `simulation`, `mmo`)
   - `displayName`: Human-readable name
   - `colorScheme`: Primary, secondary, accent, background hex colors
   - `arcs`: 5 narrative arcs with templates, CTAs, hashtags
   - `hashtags`: Core, niche, platform-specific
   - `keywords`: For SEO/discovery
   - `audioVibe`: Description for audio suggestions
3. Add tests in `tests/genres/`

### 🔌 Add New Scheduler Connector
**Location:** `src/connectors/`

1. Create `new-connector.js` following existing pattern:
   ```javascript
   export async function runNewConnector(csvPath, dryRun = false) {
     // Read CSV
     // Auth with API
     // Loop records
     // Schedule posts
     // Handle errors
   }
   ```
2. Register in `src/connectors/index.js`
3. Add environment variables documentation
4. Add tests with mocked API responses

### 🌍 Add New Locale
**Location:** `locales/`

1. Copy `pt-BR.json` or `en-US.json`
2. Translate all strings
3. **Culturalize** (not just translate):
   - Platform names
   - Peak hours for the region
   - Gaming slang/terminology
   - Holiday calendar awareness
   - Legal disclaimers per jurisdiction
4. Add to `src/locales/index.js` loader

### 🐛 Fix Platform Specifications
**Location:** `docs/PLATFORM_SPECS.md` + locale files

Platform APIs change frequently. Help keep specs current:
- TikTok: Creative Center, Commercial Music Library
- Reels: Meta Graph API, Instagram features
- Shorts: YouTube Data API, Shorts features
- Update `platformSpecs` in all locale files

### 🧪 Add Tests
**Location:** `tests/`

```bash
# Run tests
npm test

# Coverage
npm run test:coverage
```

Areas needing tests:
- Video discovery & metadata extraction
- Spec validation logic
- Schedule generation (dates, times, staggering)
- Caption timing & safe zones
- Connector API payloads
- Genre template loading
- Locale loading & fallback

---

## Development Setup

```bash
# Clone
git clone https://github.com/vicecityclipe1/gameplay-tiktok-publisher.git
cd gameplay-tiktok-publisher

# Install
npm install

# Run tests
npm test

# Run CLI locally
node src/index.js init --help

# Build binaries
npm run build
```

---

## Code Style

- **ESM modules** (`import`/`export`)
- **Async/await** over promises
- **Descriptive names** (no abbreviations)
- **JSDoc** for exported functions
- **Error handling** with try/catch + descriptive messages
- **Console output** with chalk colors for CLI feedback

---

## Pull Request Process

1. **Fork** the repository
2. **Create branch**: `git checkout -b feature/amazing-feature`
3. **Commit**: `git commit -m 'feat: add amazing feature'`
   - Use conventional commits: `feat:`, `fix:`, `docs:`, `refactor:`, `test:`
4. **Push**: `git push origin feature/amazing-feature`
5. **Open PR** with description of changes

### PR Requirements
- [ ] Tests pass (`npm test`)
- [ ] Lint passes (`npm run lint`)
- [ ] Documentation updated if needed
- [ ] CHANGELOG.md updated (unreleased section)
- [ ] No breaking changes without major version bump

---

## Reporting Issues

Use GitHub Issues with templates:
- 🐛 **Bug Report** - Platform spec mismatch, connector failure, etc.
- ✨ **Feature Request** - New genre, connector, locale, platform
- 📚 **Documentation** - Clarifications, examples, fixes

Include:
- OS/Node version
- Steps to reproduce
- Expected vs actual behavior
- Relevant logs (sanitize API keys!)

---

## Community

- **Discord**: [Link when available]
- **Twitter**: [@vicecityclipe1](https://twitter.com/vicecityclipe1)
- **Discussions**: GitHub Discussions tab

---

## Recognition

Contributors will be:
- Listed in README
- Mentioned in release notes
- Invited to maintainer team (for significant contributions)

---

**Thank you for making gameplay content creation better for everyone! 🎮❤️**