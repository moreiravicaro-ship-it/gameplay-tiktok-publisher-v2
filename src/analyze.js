import { getVideoMetadata, validateVideoSpecs } from './discover.js';

/**
 * Analyze all videos and generate validation report
 * @param {Array} videos - Array of video file info from discoverVideos
 * @returns {Promise<Object>} Analysis results
 */
export async function analyzeVideos(videos) {
  const results = [];
  let validCount = 0;
  const allWarnings = [];
  const allErrors = [];

  for (const video of videos) {
    try {
      const metadata = await getVideoMetadata(video.path);
      const validation = validateVideoSpecs(metadata);

      results.push({
        index: video.index,
        filename: video.filename,
        path: video.path,
        metadata,
        validation
      });

      if (validation.valid) validCount++;
      allWarnings.push(...validation.warnings.map(w => `${video.filename}: ${w}`));
      allErrors.push(...validation.errors.map(e => `${video.filename}: ${e}`));
    } catch (error) {
      allErrors.push(`${video.filename}: ${error.message}`);
      results.push({
        index: video.index,
        filename: video.filename,
        path: video.path,
        error: error.message,
        validation: { valid: false, warnings: [], errors: [error.message] }
      });
    }
  }

  // Consistency checks across series
  const consistency = checkSeriesConsistency(results);

  return {
    total: videos.length,
    valid: validCount,
    results,
    warnings: [...allWarnings, ...consistency.warnings],
    errors: [...allErrors, ...consistency.errors],
    summary: {
      avgDuration: results.filter(r => r.metadata).reduce((sum, r) => sum + r.metadata.duration, 0) / results.length,
      resolutions: [...new Set(results.filter(r => r.metadata).map(r => `${r.metadata.video.width}x${r.metadata.video.height}`))],
      codecs: [...new Set(results.filter(r => r.metadata).map(r => r.metadata.video.codec))],
      fpsValues: [...new Set(results.filter(r => r.metadata).map(r => Math.round(r.metadata.video.fps)))]
    }
  };
}

/**
 * Check consistency across the series
 */
function checkSeriesConsistency(results) {
  const warnings = [];
  const errors = [];
  const validResults = results.filter(r => r.metadata);

  if (validResults.length < 2) return { warnings, errors };

  // Check consistent resolution
  const resolutions = [...new Set(validResults.map(r => `${r.metadata.video.width}x${r.metadata.video.height}`))];
  if (resolutions.length > 1) {
    warnings.push(`Inconsistent resolutions across series: ${resolutions.join(', ')}`);
  }

  // Check consistent FPS
  const fpsValues = [...new Set(validResults.map(r => Math.round(r.metadata.video.fps)))];
  if (fpsValues.length > 1) {
    warnings.push(`Inconsistent FPS across series: ${fpsValues.join(', ')} - standardize to ${fpsValues[0]}fps`);
  }

  // Check consistent codec
  const codecs = [...new Set(validResults.map(r => r.metadata.video.codec))];
  if (codecs.length > 1) {
    warnings.push(`Inconsistent codecs: ${codecs.join(', ')}`);
  }

  // Duration variance check
  const durations = validResults.map(r => r.metadata.duration);
  const avgDuration = durations.reduce((a, b) => a + b, 0) / durations.length;
  const maxDeviation = Math.max(...durations.map(d => Math.abs(d - avgDuration)));
  if (maxDeviation > avgDuration * 0.5) {
    warnings.push(`High duration variance: ${Math.min(...durations).toFixed(1)}s - ${Math.max(...durations).toFixed(1)}s (avg: ${avgDuration.toFixed(1)}s)`);
  }

  return { warnings, errors };
}

/**
 * Generate platform-specific recommendations
 */
export function generatePlatformRecommendations(analysis) {
  const recs = {
    tiktok: [],
    reels: [],
    shorts: []
  };

  for (const result of analysis.results) {
    if (!result.metadata) continue;

    const { duration, video } = result.metadata;

    // TikTok recommendations
    if (duration > 180) recs.tiktok.push(`${result.filename}: Trim to ≤180s`);
    if (duration > 60) recs.tiktok.push(`${result.filename}: Consider splitting (optimal 15-60s)`);

    // Reels recommendations
    if (duration > 90) recs.reels.push(`${result.filename}: Trim to ≤90s`);
    if (duration > 60) recs.reels.push(`${result.filename}: Optimal 15-60s for Reels`);

    // Shorts recommendations
    if (duration > 60) recs.shorts.push(`${result.filename}: MUST trim to ≤60s for Shorts`);
    if (duration < 15) recs.shorts.push(`${result.filename}: Too short (<15s) - may not loop well`);

    // Loop seamless check for Shorts
    recs.shorts.push(`${result.filename}: Ensure seamless loop (end frame ≈ start frame)`);
  }

  return recs;
}