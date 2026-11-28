import { glob } from 'glob';
import { promisify } from 'util';
import { execFile } from 'child_process';
import ffprobeStatic from 'ffprobe-static';
import path from 'path';

const execFileAsync = promisify(execFile);

/**
 * Discover video files in input directory
 * @param {string} inputDir - Path to input directory
 * @returns {Promise<Array>} Array of video file info
 */
export async function discoverVideos(inputDir) {
  const pattern = path.join(inputDir, '**/*.{mp4,mov,mkv,webm,avi,m4v}');
  const files = await glob(pattern, { nocase: true });

  // Natural sort for proper ordering (parte_1, parte_2, parte_10...)
  files.sort((a, b) => naturalSort(path.basename(a), path.basename(b)));

  return files.map((file, index) => ({
    index: index + 1,
    path: file,
    filename: path.basename(file),
    dir: path.dirname(file),
    ext: path.extname(file).toLowerCase()
  }));
}

/**
 * Natural sort for filenames with numbers
 */
function naturalSort(a, b) {
  const re = /(\d+)|(\D+)/g;
  const aParts = a.match(re) || [];
  const bParts = b.match(re) || [];

  for (let i = 0; i < Math.max(aParts.length, bParts.length); i++) {
    const aPart = aParts[i] || '';
    const bPart = bParts[i] || '';

    const aNum = parseInt(aPart, 10);
    const bNum = parseInt(bPart, 10);

    if (!isNaN(aNum) && !isNaN(bNum)) {
      if (aNum !== bNum) return aNum - bNum;
    } else {
      const cmp = aPart.localeCompare(bPart);
      if (cmp !== 0) return cmp;
    }
  }
  return 0;
}

/**
 * Get video metadata using ffprobe
 * @param {string} videoPath - Path to video file
 * @returns {Promise<Object>} Video metadata
 */
export async function getVideoMetadata(videoPath) {
  const ffprobePath = ffprobeStatic.path;

  try {
    const { stdout } = await execFileAsync(ffprobePath, [
      '-v', 'quiet',
      '-print_format', 'json',
      '-show_format',
      '-show_streams',
      videoPath
    ]);

    const data = JSON.parse(stdout);
    const videoStream = data.streams.find(s => s.codec_type === 'video');
    const audioStream = data.streams.find(s => s.codec_type === 'audio');
    const format = data.format;

    return {
      duration: parseFloat(format.duration),
      size: parseInt(format.size, 10),
      bitrate: parseInt(format.bit_rate, 10),
      format: format.format_name,
      video: videoStream ? {
        codec: videoStream.codec_name,
        profile: videoStream.profile,
        width: videoStream.width,
        height: videoStream.height,
        fps: eval(videoStream.r_frame_rate || videoStream.avg_frame_rate || '0/1'),
        aspectRatio: videoStream.display_aspect_ratio || `${videoStream.width}:${videoStream.height}`,
        bitrate: videoStream.bit_rate ? parseInt(videoStream.bit_rate, 10) : null,
        pixFmt: videoStream.pix_fmt,
        level: videoStream.level
      } : null,
      audio: audioStream ? {
        codec: audioStream.codec_name,
        sampleRate: parseInt(audioStream.sample_rate, 10),
        channels: audioStream.channels,
        channelLayout: audioStream.channel_layout,
        bitrate: audioStream.bit_rate ? parseInt(audioStream.bit_rate, 10) : null
      } : null
    };
  } catch (error) {
    throw new Error(`ffprobe failed for ${videoPath}: ${error.message}`);
  }
}

/**
 * Validate video against platform specs
 * @param {Object} metadata - Video metadata
 * @returns {Object} Validation result
 */
export function validateVideoSpecs(metadata) {
  const warnings = [];
  const errors = [];

  if (!metadata.video) {
    errors.push('No video stream found');
    return { valid: false, warnings, errors };
  }

  const { width, height, fps, duration, codec, aspectRatio } = metadata.video;
  const aspect = width / height;

  // Aspect ratio check (9:16 = 0.5625)
  const targetAspect = 9 / 16;
  const aspectTolerance = 0.02;
  if (Math.abs(aspect - targetAspect) > aspectTolerance) {
    warnings.push(`Aspect ratio ${aspectRatio} (${aspect.toFixed(3)}) != 9:16 (${targetAspect.toFixed(3)}) - may need cropping`);
  }

  // Resolution check
  if (width < 1080 || height < 1920) {
    warnings.push(`Resolution ${width}x${height} < 1080x1920 - consider upscaling`);
  }

  // Duration checks per platform
  if (duration > 60) warnings.push(`Duration ${duration.toFixed(1)}s > 60s (Shorts limit)`);
  if (duration > 90) warnings.push(`Duration ${duration.toFixed(1)}s > 90s (Reels limit)`);
  if (duration > 180) errors.push(`Duration ${duration.toFixed(1)}s > 180s (TikTok limit)`);

  // FPS check
  if (fps && ![24, 25, 30, 50, 60].includes(Math.round(fps))) {
    warnings.push(`Unusual FPS: ${fps.toFixed(2)} - standard: 30 or 60`);
  }

  // Codec check
  if (codec && !['h264', 'hevc', 'h265'].includes(codec.toLowerCase())) {
    warnings.push(`Codec ${codec} may not be optimal - recommend H.264/H.265`);
  }

  // Audio check
  if (!metadata.audio) {
    warnings.push('No audio stream found');
  } else if (metadata.audio.codec && !['aac', 'mp3'].includes(metadata.audio.codec.toLowerCase())) {
    warnings.push(`Audio codec ${metadata.audio.codec} - recommend AAC`);
  }

  return {
    valid: errors.length === 0,
    warnings,
    errors,
    specs: {
      duration,
      resolution: `${width}x${height}`,
      aspectRatio: aspect.toFixed(3),
      fps: Math.round(fps || 0),
      codec,
      hasAudio: !!metadata.audio
    }
  };
}