import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import ffmpegStatic from 'ffmpeg-static';

export function resolveFfmpegBin() {
  if (process.env.FFMPEG_PATH && fs.existsSync(process.env.FFMPEG_PATH)) {
    return process.env.FFMPEG_PATH;
  }
  const probe = spawnSync('ffmpeg', ['-version'], { encoding: 'utf8' });
  if (probe.status === 0) return 'ffmpeg';
  if (ffmpegStatic && fs.existsSync(ffmpegStatic)) return ffmpegStatic;
  throw new Error('FFmpeg binary not found. Install ffmpeg or set FFMPEG_PATH.');
}

export function resolveFfprobeBin() {
  if (process.env.FFPROBE_PATH && fs.existsSync(process.env.FFPROBE_PATH)) {
    return process.env.FFPROBE_PATH;
  }
  const probe = spawnSync('ffprobe', ['-version'], { encoding: 'utf8' });
  if (probe.status === 0) return 'ffprobe';
  return null;
}

export function runFfmpeg(args, label = 'ffmpeg') {
  const bin = resolveFfmpegBin();
  const res = spawnSync(bin, ['-y', ...args], { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 });
  if (res.status !== 0) {
    throw new Error(`${label} failed (exit ${res.status}):\n${(res.stderr || res.stdout || '').slice(-1200)}`);
  }
  return res;
}

/**
 * Decode any TTS output to clean 48 kHz mono 16-bit PCM WAV with minimal processing:
 * gentle highpass=f=65 and 10ms edge micro-fades only (no compressor/silenceremove/loudnorm).
 */
export function decodeTo48kMonoWav(inputPath, outWavPath) {
  fs.mkdirSync(path.dirname(outWavPath), { recursive: true });
  runFfmpeg(
    [
      '-i', inputPath,
      '-af', 'highpass=f=65,afade=t=in:ss=0:d=0.01',
      '-ar', '48000',
      '-ac', '1',
      '-c:a', 'pcm_s16le',
      outWavPath,
    ],
    'decodeTo48kMonoWav'
  );
  return outWavPath;
}

/**
 * Generate subtle procedural UI pop/chime WAV via FFmpeg sine synthesis (no external copyrighted audio).
 */
export function generateSubtleSfxWav(outWavPath, kind = 'pop') {
  fs.mkdirSync(path.dirname(outWavPath), { recursive: true });
  const expr =
    kind === 'cash'
      ? '0.16*sin(2*PI*1046.5*t)*exp(-12*t)+0.12*sin(2*PI*1567.98*t)*exp(-14*t)'
      : '0.18*sin(2*PI*(520+260*t)*t)*exp(-22*t)';
  const dur = kind === 'cash' ? '0.26' : '0.12';
  runFfmpeg(
    ['-f', 'lavfi', '-i', `aevalsrc=${expr}:s=48000:d=${dur}`, '-ac', '1', '-c:a', 'pcm_s16le', outWavPath],
    'generateSubtleSfxWav'
  );
  return outWavPath;
}

/**
 * Mix dialogue lines + optional light causal SFX into a clean 48kHz stereo track.
 */
export function mixEpisodeAudio({ linesMeta, sfxEvents = [], totalDurationSec, outAudioWav }) {
  fs.mkdirSync(path.dirname(outAudioWav), { recursive: true });
  const inputs = [];
  const filterParts = [];
  const mixLabels = [];

  // Base silent bed ensures exact totalDurationSec
  inputs.push('-f', 'lavfi', '-t', totalDurationSec.toFixed(3), '-i', 'anullsrc=r=48000:cl=stereo');
  filterParts.push('[0:a]volume=0.0[base]');
  mixLabels.push('[base]');

  let inputIdx = 1;
  for (const line of linesMeta) {
    if (!line.wavPath || !fs.existsSync(line.wavPath)) continue;
    inputs.push('-i', line.wavPath);
    const delayMs = Math.max(0, Math.round(line.startSec * 1000));
    const lbl = `d${inputIdx}`;
    filterParts.push(`[${inputIdx}:a]aformat=channel_layouts=stereo,adelay=${delayMs}|${delayMs},volume=1.0[${lbl}]`);
    mixLabels.push(`[${lbl}]`);
    inputIdx++;
  }

  for (const sfx of sfxEvents) {
    if (!sfx.wavPath || !fs.existsSync(sfx.wavPath)) continue;
    inputs.push('-i', sfx.wavPath);
    const delayMs = Math.max(0, Math.round(sfx.timeSec * 1000));
    const lbl = `s${inputIdx}`;
    filterParts.push(`[${inputIdx}:a]aformat=channel_layouts=stereo,adelay=${delayMs}|${delayMs},volume=0.28[${lbl}]`);
    mixLabels.push(`[${lbl}]`);
    inputIdx++;
  }

  const filterComplex = [
    ...filterParts,
    `${mixLabels.join('')}amix=inputs=${mixLabels.length}:duration=first:dropout_transition=0:normalize=0,alimiter=limit=0.84:attack=5:release=50[outa]`,
  ].join(';');

  runFfmpeg(
    [...inputs, '-filter_complex', filterComplex, '-map', '[outa]', '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', outAudioWav],
    'mixEpisodeAudio'
  );
  return outAudioWav;
}

export function encodeFramesToMp4({ framesDir, fps = 24, audioPath, outMp4Path, crf = 19 }) {
  fs.mkdirSync(path.dirname(outMp4Path), { recursive: true });
  const pattern = path.join(framesDir, 'frame_%06d.png');
  runFfmpeg(
    [
      '-framerate', String(fps),
      '-i', pattern,
      '-i', audioPath,
      '-c:v', 'libx264',
      '-preset', 'medium',
      '-crf', String(crf),
      '-pix_fmt', 'yuv420p',
      '-r', String(fps),
      '-c:a', 'aac',
      '-b:a', '192k',
      '-ar', '48000',
      '-shortest',
      '-movflags', '+faststart',
      outMp4Path,
    ],
    'encodeFramesToMp4'
  );
  return outMp4Path;
}

export function generateContactSheet({ framePaths, outGridPath, cols = 3, tileWidth = 360 }) {
  if (!framePaths.length) throw new Error('No frames provided for contact sheet');
  const rows = Math.ceil(framePaths.length / cols);
  const inputs = [];
  for (const p of framePaths) inputs.push('-i', p);

  const scaleFilters = framePaths.map((_, i) => `[${i}:v]scale=${tileWidth}:-1[v${i}]`);
  const concatInputs = framePaths.map((_, i) => `[v${i}]`).join('');
  const filter = `${scaleFilters.join(';')};${concatInputs}concat=n=${framePaths.length}:v=1:a=0,tile=${cols}x${rows}:padding=8:color=#0B1120[grid]`;

  runFfmpeg([...inputs, '-filter_complex', filter, '-map', '[grid]', '-q:v', '3', outGridPath], 'generateContactSheet');
  return outGridPath;
}

export function createThumbnail({ sourcePng, outJpg, width, height }) {
  fs.mkdirSync(path.dirname(outJpg), { recursive: true });
  // Scale + pad with blurred ambient background when aspect ratios differ (e.g., 9:16 frame -> 16:9 thumbnail)
  const filter = `split[fg][bg];[bg]scale=${width}:${height}:force_original_aspect_ratio=increase,crop=${width}:${height},boxblur=20:3[bgb];[fg]scale=${width}:${height}:force_original_aspect_ratio=decrease[fgb];[bgb][fgb]overlay=(W-w)/2:(H-h)/2`;
  runFfmpeg(['-i', sourcePng, '-vf', filter, '-q:v', '2', outJpg], 'createThumbnail');
  return outJpg;
}

export function probeMedia(filePath) {
  const ffprobe = resolveFfprobeBin();
  if (ffprobe) {
    const res = spawnSync(ffprobe, ['-v', 'quiet', '-print_format', 'json', '-show_format', '-show_streams', filePath], {
      encoding: 'utf8',
    });
    if (res.status === 0 && res.stdout) {
      return JSON.parse(res.stdout);
    }
  }
  const ffmpeg = resolveFfmpegBin();
  const res = spawnSync(ffmpeg, ['-i', filePath], { encoding: 'utf8' });
  const text = res.stderr || '';
  const durMatch = text.match(/Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/);
  const durationSec = durMatch
    ? Number(durMatch[1]) * 3600 + Number(durMatch[2]) * 60 + Number(durMatch[3])
    : null;
  const resMatch = text.match(/(\d{3,4})x(\d{3,4})/);
  return {
    tool: 'ffmpeg-stderr-fallback',
    durationSec,
    width: resMatch ? Number(resMatch[1]) : null,
    height: resMatch ? Number(resMatch[2]) : null,
  };
}
