import { describe, it, expect, beforeAll } from '@jest/globals';
import fs from 'fs';
import path from 'path';
import { loadGenreTemplate } from '../src/genres/index.js';
import { loadLocale, loadLocales, getAvailableLocales } from '../src/locales/index.js';
import { getAvailableGenres } from '../src/genres/index.js';

describe('Gameplay TikTok Publisher v2.0', () => {
  const projectRoot = path.join(process.cwd(), 'gameplay-tiktok-publisher-v2');

  describe('Project Structure', () => {
    it('should have all required directories', () => {
      const requiredDirs = [
        'src',
        'src/generate',
        'src/connectors',
        'src/genres',
        'src/locales',
        'genres',
        'locales',
        'templates',
        'connectors',
        'docs',
        'examples',
        'tests'
      ];

      for (const dir of requiredDirs) {
        const dirPath = path.join(projectRoot, dir);
        expect(fs.existsSync(dirPath)).toBe(true);
      }
    });

    it('should have required root files', () => {
      const requiredFiles = [
        'SKILL.md',
        'package.json',
        'README.md',
        'LICENSE',
        'CHANGELOG.md',
        'CONTRIBUTING.md'
      ];

      for (const file of requiredFiles) {
        const filePath = path.join(projectRoot, file);
        expect(fs.existsSync(filePath)).toBe(true);
      }
    });
  });

  describe('Genre Templates', () => {
    it('should load all genre templates', () => {
      const genres = getAvailableGenres();
      expect(genres.length).toBeGreaterThanOrEqual(11);

      const expectedGenres = [
        'souls-like', 'fps', 'rpg', 'horror', 'racing',
        'sports', 'strategy', 'sandbox', 'roguelike',
        'metroidvania', 'cozy'
      ];

      for (const genre of expectedGenres) {
        expect(genres).toContain(genre);
      }
    });

    it('should load genre template with correct structure', () => {
      const template = loadGenreTemplate('souls-like');

      expect(template).toHaveProperty('genre', 'souls-like');
      expect(template).toHaveProperty('displayName');
      expect(template).toHaveProperty('arcs');
      expect(template.arcs).toHaveLength(5);
      expect(template).toHaveProperty('hashtags');
      expect(template).toHaveProperty('keywords');
      expect(template).toHaveProperty('audioVibe');
      expect(template).toHaveProperty('colorScheme');
    });

    it('each arc should have required properties', () => {
      const template = loadGenreTemplate('fps');

      for (const arc of template.arcs) {
        expect(arc).toHaveProperty('name');
        expect(arc).toHaveProperty('emoji');
        expect(arc).toHaveProperty('start');
        expect(arc).toHaveProperty('end');
        expect(arc).toHaveProperty('objective');
        expect(arc).toHaveProperty('templates');
        expect(arc).toHaveProperty('ctas');

        // Platform-specific templates
        expect(arc.templates).toHaveProperty('tiktok');
        expect(arc.templates).toHaveProperty('reels');
        expect(arc.templates).toHaveProperty('shorts');

        // Platform-specific CTAs
        expect(arc.ctas).toHaveProperty('tiktok');
        expect(arc.ctas).toHaveProperty('reels');
        expect(arc.ctas).toHaveProperty('shorts');
        expect(Array.isArray(arc.ctas.tiktok)).toBe(true);
        expect(Array.isArray(arc.ctas.reels)).toBe(true);
        expect(Array.isArray(arc.ctas.shorts)).toBe(true);
      }
    });

    it('should have hashtags for all platforms', () => {
      const template = loadGenreTemplate('rpg');

      expect(template.hashtags).toHaveProperty('core');
      expect(template.hashtags).toHaveProperty('niche');
      expect(template.hashtags).toHaveProperty('platform');
      expect(template.hashtags.platform).toHaveProperty('tiktok');
      expect(template.hashtags.platform).toHaveProperty('reels');
      expect(template.hashtags.platform).toHaveProperty('shorts');
    });
  });

  describe('Locales', () => {
    it('should have all required locales', () => {
      const locales = getAvailableLocales();
      expect(locales).toContain('pt-BR');
      expect(locales).toContain('en-US');
      expect(locales).toContain('es-ES');
    });

    it('should load locale with correct structure', () => {
      const locale = loadLocale('pt-BR');

      expect(locale).toHaveProperty('locale', 'pt-BR');
      expect(locale).toHaveProperty('language');
      expect(locale).toHaveProperty('platformSpecs');
      expect(locale).toHaveProperty('peakHours');
      expect(locale).toHaveProperty('crossPostStrategy');
      expect(locale).toHaveProperty('technicalSpecs');
      expect(locale).toHaveProperty('legal');
      expect(locale).toHaveProperty('templates');
      expect(locale).toHaveProperty('ctas');
      expect(locale).toHaveProperty('hashtags');
    });

    it('should have platform specs for all three platforms', () => {
      const locale = loadLocale('en-US');

      expect(locale.platformSpecs).toHaveProperty('tiktok');
      expect(locale.platformSpecs).toHaveProperty('reels');
      expect(locale.platformSpecs).toHaveProperty('shorts');

      // Check critical specs
      expect(locale.platformSpecs.tiktok).toHaveProperty('maxDuration', 180);
      expect(locale.platformSpecs.reels).toHaveProperty('maxDuration', 90);
      expect(locale.platformSpecs.shorts).toHaveProperty('maxDuration', 60);
      expect(locale.platformSpecs.shorts).toHaveProperty('loopRequired', true);
      expect(locale.platformSpecs.reels).toHaveProperty('coverRequired', true);
    });

    it('should load multiple locales with fallback', () => {
      const locales = loadLocales(['pt-BR', 'en-US', 'es-ES', 'invalid-locale']);

      expect(locales).toHaveProperty('pt-BR');
      expect(locales).toHaveProperty('en-US');
      expect(locales).toHaveProperty('es-ES');
      expect(locales['invalid-locale']).toBeDefined(); // Falls back to pt-BR
    });
  });

  describe('Package.json', () => {
    it('should have correct configuration', () => {
      const pkgPath = path.join(projectRoot, 'package.json');
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8'));

      expect(pkg.name).toBe('gameplay-tiktok-publisher');
      expect(pkg.version).toBe('2.0.0');
      expect(pkg.bin).toHaveProperty('gtp');
      expect(pkg.engines.node).toBe('>=18.0.0');

      // Key dependencies
      expect(pkg.dependencies).toHaveProperty('docx');
      expect(pkg.dependencies).toHaveProperty('csv-writer');
      expect(pkg.dependencies).toHaveProperty('ics');
      expect(pkg.dependencies).toHaveProperty('node-canvas');
      expect(pkg.dependencies).toHaveProperty('fluent-ffmpeg');
      expect(pkg.dependencies).toHaveProperty('axios');
    });

    it('should have required scripts', () => {
      const pkgPath = path.join(projectRoot, 'package.json');
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8'));

      expect(pkg.scripts).toHaveProperty('start');
      expect(pkg.scripts).toHaveProperty('test');
      expect(pkg.scripts).toHaveProperty('build');
      expect(pkg.scripts).toHaveProperty('lint');
    });
  });

  describe('Documentation', () => {
    it('should have SKILL.md with complete specification', () => {
      const skillPath = path.join(projectRoot, 'SKILL.md');
      const content = fs.readFileSync(skillPath, 'utf-8');

      expect(content).toContain('gameplay-tiktok-publisher');
      expect(content).toContain('v2.0');
      expect(content).toContain('Platform-Specific Optimization');
      expect(content).toContain('10 Output Types');
      expect(content).toContain('11 Genre Templates');
      expect(content).toContain('7 Scheduler Connectors');
    });

    it('should have PLATFORM_SPECS.md', () => {
      const specsPath = path.join(projectRoot, 'docs', 'PLATFORM_SPECS.md');
      expect(fs.existsSync(specsPath)).toBe(true);

      const content = fs.readFileSync(specsPath, 'utf-8');
      expect(content).toContain('TikTok');
      expect(content).toContain('Instagram Reels');
      expect(content).toContain('YouTube Shorts');
      expect(content).toContain('Cross-Platform Strategy');
    });
  });

  describe('Example Output', () => {
    it('should have GTA VI example', () => {
      const examplePath = path.join(projectRoot, 'examples', 'gta-vi-46parts', 'README.md');
      expect(fs.existsSync(examplePath)).toBe(true);
    });
  });
});