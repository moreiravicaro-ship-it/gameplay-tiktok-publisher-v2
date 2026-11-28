import fs from 'fs';
import path from 'path';

/**
 * Load locale by locale code
 */
export function loadLocale(localeCode) {
  const localePath = path.join(process.cwd(), 'locales', `${localeCode}.json`);

  if (!fs.existsSync(localePath)) {
    console.warn(`⚠️ Locale not found: ${localeCode}, falling back to pt-BR`);
    return loadLocale('pt-BR');
  }

  try {
    const content = fs.readFileSync(localePath, 'utf-8');
    return JSON.parse(content);
  } catch (error) {
    console.error(`❌ Failed to load locale ${localeCode}: ${error.message}`);
    return getDefaultLocale();
  }
}

/**
 * Load multiple locales with fallback chain
 */
export function loadLocales(localeCodes) {
  const locales = {};

  for (const code of localeCodes) {
    locales[code] = loadLocale(code);
  }

  // Ensure pt-BR is always available as ultimate fallback
  if (!locales['pt-BR']) {
    locales['pt-BR'] = loadLocale('pt-BR');
  }

  return locales;
}

/**
 * Get localized string with fallback
 */
export function t(locales, primaryLocale, key, fallback = '') {
  const locale = locales[primaryLocale] || locales['pt-BR'] || getDefaultLocale();

  // Support nested keys like "ui.part" or "templates.hook"
  const keys = key.split('.');
  let value = locale;

  for (const k of keys) {
    if (value && typeof value === 'object' && k in value) {
      value = value[k];
    } else {
      return fallback || key;
    }
  }

  return value;
}

/**
 * Get platform specs for a locale
 */
export function getPlatformSpecs(locales, localeCode) {
  const locale = locales[localeCode] || locales['pt-BR'] || getDefaultLocale();
  return locale.platformSpecs || getDefaultLocale().platformSpecs;
}

/**
 * Get peak hours for a locale
 */
export function getPeakHours(locales, localeCode) {
  const locale = locales[localeCode] || locales['pt-BR'] || getDefaultLocale();
  return locale.peakHours || getDefaultLocale().peakHours;
}

/**
 * Get cross-post strategy for a locale
 */
export function getCrossPostStrategy(locales, localeCode) {
  const locale = locales[localeCode] || locales['pt-BR'] || getDefaultLocale();
  return locale.crossPostStrategy || getDefaultLocale().crossPostStrategy;
}

/**
 * Get technical specs
 */
export function getTechnicalSpecs(locales, localeCode) {
  const locale = locales[localeCode] || locales['pt-BR'] || getDefaultLocale();
  return locale.technicalSpecs || getDefaultLocale().technicalSpecs;
}

/**
 * Get legal warnings for a locale
 */
export function getLegalWarnings(locales, localeCode) {
  const locale = locales[localeCode] || locales['pt-BR'] || getDefaultLocale();
  return locale.legal || getDefaultLocale().legal;
}

/**
 * Get available locales
 */
export function getAvailableLocales() {
  const localesDir = path.join(process.cwd(), 'locales');
  if (!fs.existsSync(localesDir)) return [];

  return fs.readdirSync(localesDir)
    .filter(file => file.endsWith('.json'))
    .map(file => file.replace('.json', ''));
}

function getDefaultLocale() {
  return {
    locale: 'pt-BR',
    language: 'Português (Brasil)',
    platformSpecs: {
      tiktok: { maxCaptionLength: 150, maxHashtagsPost: 5, nativeCaptionsRequired: true, maxDuration: 180 },
      reels: { maxCaptionLength: 2200, maxHashtagsPost: 0, hashtagsComment: '10-15', coverRequired: true, nativeCaptionsRequired: true, maxDuration: 90 },
      shorts: { maxCaptionLength: 5000, maxHashtagsPost: 0, coverRequired: false, nativeCaptionsRequired: true, loopRequired: true, maxDuration: 60 }
    },
    peakHours: { weekday: ['11:00', '15:00', '19:00', '22:00'], weekend: ['10:00', '13:00', '16:00', '19:00', '21:00'] },
    crossPostStrategy: { order: ['tiktok', 'reels', 'shorts'], delays: { reels: 2.5, shorts: 5 } },
    technicalSpecs: { resolution: '1080x1920', aspectRatio: '9:16', minBitrate: '8 Mbps' },
    legal: { copyrightWarning: '⚠️ Use apenas áudio original ou bibliotecas oficiais.' }
  };
}