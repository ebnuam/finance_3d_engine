#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { validateEpisode } from './validate-episode.mjs';
import {
  createThumbnail,
  encodeFramesToMp4,
  generateContactSheet,
  generateSubtleSfxWav,
  mixEpisodeAudio,
  probeMedia,
} from './lib/ffmpeg.mjs';
import { synthesizeLineWithVisemes } from './lib/tts-pipeline.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, '..');

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (!token.startsWith('--')) continue;
    const eqIdx = token.indexOf('=');
    if (eqIdx > 0) {
      out[token.slice(2, eqIdx)] = token.slice(eqIdx + 1);
    } else {
      const key = token.slice(2);
      const next = argv[i + 1];
      if (next && !next.startsWith('--')) {
        out[key] = next;
        i++;
      } else {
        out[key] = true;
      }
    }
  }
  return out;
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.wasm': 'application/wasm',
};

function startStaticServer(distDir) {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const reqPath = decodeURIComponent((req.url || '/').split('?')[0]);
      const safeRel = reqPath === '/' ? 'index.html' : reqPath.replace(/^\/+/, '');
      let filePath = path.resolve(distDir, safeRel);
      if (!filePath.startsWith(path.resolve(distDir)) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        filePath = path.join(distDir, 'index.html');
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, url: `http://127.0.0.1:${addr.port}` });
    });
  });
}

function getLatestMtimeMs(dirPath) {
  let latest = 0;
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      latest = Math.max(latest, getLatestMtimeMs(full));
    } else {
      latest = Math.max(latest, fs.statSync(full).mtimeMs);
    }
  }
  return latest;
}

function ensureBuiltDist(forceRebuild = false) {
  const distDir = path.join(PROJECT_ROOT, 'dist');
  const distIndex = path.join(distDir, 'index.html');
  const srcMtime = getLatestMtimeMs(path.join(PROJECT_ROOT, 'src'));
  const distMtime = fs.existsSync(distIndex) ? fs.statSync(distIndex).mtimeMs : 0;

  if (forceRebuild || !fs.existsSync(distIndex) || srcMtime > distMtime) {
    console.log('[Stage 2] Building Vite studio bundle (dist/)...');
    const viteBin = path.join(PROJECT_ROOT, 'node_modules', 'vite', 'bin', 'vite.js');
    const res = spawnSync(process.execPath, [viteBin, 'build'], {
      cwd: PROJECT_ROOT,
      stdio: 'inherit',
    });
    if (res.status !== 0) {
      throw new Error(`Vite build failed with exit code ${res.status}`);
    }
  }
  return distDir;
}

function resolveBrowserExecutable() {
  if (process.env.CHROMIUM_PATH && fs.existsSync(process.env.CHROMIUM_PATH)) {
    return process.env.CHROMIUM_PATH;
  }
  try {
    const pwExe = chromium.executablePath();
    if (pwExe && fs.existsSync(pwExe)) return pwExe;
  } catch {
    // Fallback to system browser
  }
  const candidates =
    process.platform === 'win32'
      ? [
          'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
          'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
        ]
      : [
          '/home/vps-ubuntu2/remotion_engine_acc/node_modules/.remotion/chrome-headless-shell/linux64/chrome-headless-shell-linux64/chrome-headless-shell',
          '/usr/bin/chromium',
          '/usr/bin/chromium-browser',
          '/usr/bin/google-chrome',
        ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return undefined;
}

function buildChromiumArgs(glMode) {
  const base = [
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--no-sandbox',
    '--disable-setuid-sandbox',
    '--disable-dev-shm-usage',
    '--disable-gpu-sandbox',
  ];
  if (glMode === 'angle') {
    return ['--use-gl=angle', ...base];
  }
  // Default headless Linux software WebGL: SwiftShader via ANGLE
  return ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', ...base];
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.episode) {
    console.error(
      'Usage: node scripts/render-episode.mjs --episode <path/to/episode.json> [--out <outDir>] [--format 9:16|16:9] [--gl swiftshader|angle] [--fps 24] [--max-seconds N]'
    );
    process.exit(1);
  }

  const episodePath = path.resolve(args.episode);
  const episode = JSON.parse(fs.readFileSync(episodePath, 'utf8'));
  const errs = validateEpisode(episode);
  if (errs.length > 0) {
    throw new Error('Invalid episode.json:\n - ' + errs.join('\n - '));
  }

  const outDir = path.resolve(args.out || path.join(PROJECT_ROOT, 'output', episode.meta.id));
  const aspect = args.format || episode.meta.aspect || '9:16';
  const fps = Number(args.fps || episode.meta.fps || 24);
  const captionMode = String(args.captions || episode.meta.captionMode || 'off');
  const glMode = String(args.gl || (process.platform === 'linux' ? 'swiftshader' : 'swiftshader')).toLowerCase();
  const width = aspect === '16:9' ? 1920 : 1080;
  const height = aspect === '16:9' ? 1080 : 1920;

  fs.mkdirSync(outDir, { recursive: true });
  const cacheDir = path.join(outDir, 'audio_cache');
  const framesDir = path.join(outDir, 'frames');
  fs.rmSync(framesDir, { recursive: true, force: true });
  fs.mkdirSync(framesDir, { recursive: true });

  // =========================================================================
  // STAGE 1: Generate TTS per dialogue line + Align Visemes + Mix Audio
  // =========================================================================
  console.log(`[Stage 1] Synthesizing dialogue & aligning visemes (${episode.meta.id})...`);
  const providersUsed = new Set();
  const linesMeta = [];
  const sfxEvents = [];
  const sfxPopWav = generateSubtleSfxWav(path.join(cacheDir, 'sfx_pop.wav'), 'pop');
  const sfxCashWav = generateSubtleSfxWav(path.join(cacheDir, 'sfx_cash.wav'), 'cash');

  let cursorSec = 0.25; // clean 250ms intro lead-in
  const resolvedScenes = [];

  for (let sceneIdx = 0; sceneIdx < episode.scenes.length; sceneIdx++) {
    const scene = episode.scenes[sceneIdx];
    const sceneStartSec = sceneIdx === 0 ? 0 : cursorSec;
    const resolvedLines = [];

    for (const line of scene.lines) {
      const ttsRes = await synthesizeLineWithVisemes({
        speaker: line.speaker,
        text: line.text,
        lang: episode.meta.lang || 'en-US',
        cacheDir,
      });
      providersUsed.add(ttsRes.provider);

      const lineStart = cursorSec;
      const lineEnd = lineStart + ttsRes.durationSec;
      const pause = Number(line.pauseAfterSec ?? 0.22);

      const lineObj = {
        ...line,
        startSec: Number(lineStart.toFixed(3)),
        endSec: Number(lineEnd.toFixed(3)),
        durationSec: ttsRes.durationSec,
        visemes: ttsRes.visemes,
        provider: ttsRes.provider,
      };
      resolvedLines.push(lineObj);
      linesMeta.push({ wavPath: ttsRes.wavPath, startSec: lineStart });

      if (line.sfx === 'cash') {
        sfxEvents.push({ wavPath: sfxCashWav, timeSec: lineStart });
      } else if (line.sfx === 'pop') {
        sfxEvents.push({ wavPath: sfxPopWav, timeSec: lineStart });
      }

      console.log(
        `  - [${scene.id}] ${line.speaker}: ${ttsRes.durationSec.toFixed(2)}s (${ttsRes.provider}${ttsRes.cached ? ', cached' : ''})`
      );
      cursorSec = lineEnd + pause;
    }

    resolvedScenes.push({
      ...scene,
      startSec: Number(sceneStartSec.toFixed(3)),
      endSec: Number(cursorSec.toFixed(3)),
      lines: resolvedLines,
    });
  }

  const fullDurationSec = Number((cursorSec + 0.35).toFixed(3));
  const targetDurationSec = args['max-seconds']
    ? Math.min(fullDurationSec, Number(args['max-seconds']))
    : fullDurationSec;

  const timeline = {
    meta: {
      ...episode.meta,
      aspect,
      fps,
      captionMode,
      width,
      height,
      durationSec: targetDurationSec,
      fullDurationSec,
    },
    scenes: resolvedScenes,
  };

  const timelinePath = path.join(outDir, 'timeline.json');
  fs.writeFileSync(timelinePath, JSON.stringify(timeline, null, 2));

  const audioMixPath = path.join(outDir, 'audio_mix.wav');
  mixEpisodeAudio({
    linesMeta,
    sfxEvents,
    totalDurationSec: targetDurationSec,
    outAudioWav: audioMixPath,
  });
  console.log(`[Stage 1] Audio mixed -> ${audioMixPath} (${targetDurationSec.toFixed(2)}s)`);

  if (args['skip-video']) {
    console.log('[Done] --skip-video specified; skipping Playwright render.');
    return;
  }

  // =========================================================================
  // STAGE 2: Render Frames via Playwright Headless Chromium + Encode MP4
  // =========================================================================
  const distDir = ensureBuiltDist(Boolean(args.rebuild));
  const { server, url } = await startStaticServer(distDir);
  const totalFrames = Math.max(1, Math.ceil(targetDurationSec * fps));
  const executablePath = resolveBrowserExecutable();
  const launchArgs = buildChromiumArgs(glMode);

  console.log(
    `[Stage 2] Launching Playwright Chromium (${width}x${height} @ ${fps}fps, ${totalFrames} frames, gl=${glMode})...`
  );

  let browser;
  const capturedFrames = [];
  const qaGridFrames = [];
  const qaGridDir = path.join(outDir, 'frames_qa_tmp');
  const useFullGridSample = Boolean(args['max-seconds'] && targetDurationSec < fullDurationSec);
  if (useFullGridSample) {
    fs.rmSync(qaGridDir, { recursive: true, force: true });
    fs.mkdirSync(qaGridDir, { recursive: true });
  }

  try {
    browser = await chromium.launch({
      headless: true,
      executablePath,
      args: launchArgs,
    });
    const context = await browser.newContext({
      viewport: { width, height },
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();

    page.on('pageerror', (err) => console.error('[Browser pageerror]', err.message));
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => Boolean(window.__ENGINE_READY__ && window.__SET_EPISODE__ && window.__SET_FRAME__), {
      timeout: 30000,
    });
    await page.evaluate((tl) => window.__SET_EPISODE__(tl), timeline);

    const startedAt = Date.now();
    for (let f = 0; f < totalFrames; f++) {
      await page.evaluate((idx) => window.__SET_FRAME__(idx), f);
      const frameFile = path.join(framesDir, `frame_${String(f).padStart(6, '0')}.png`);
      await page.screenshot({ path: frameFile, type: 'png' });
      capturedFrames.push(frameFile);
      if ((f + 1) % 48 === 0 || f === totalFrames - 1) {
        const elapsed = ((Date.now() - startedAt) / 1000).toFixed(1);
        console.log(`  Rendered frame ${f + 1}/${totalFrames} (${elapsed}s)`);
      }
    }

    if (useFullGridSample) {
      const fullTotalFrames = Math.max(1, Math.ceil(fullDurationSec * fps));
      const qaCount = 12;
      console.log(`[Stage 4] Sampling ${qaCount} keyframes across full ${fullDurationSec.toFixed(1)}s episode for grid_check.jpg...`);
      for (let i = 0; i < qaCount; i++) {
        const frameIdx = Math.min(fullTotalFrames - 1, Math.floor((i * (fullTotalFrames - 1)) / (qaCount - 1)));
        await page.evaluate((idx) => window.__SET_FRAME__(idx), frameIdx);
        const qaFile = path.join(qaGridDir, `qa_${String(i).padStart(2, '0')}.png`);
        await page.screenshot({ path: qaFile, type: 'png' });
        qaGridFrames.push(qaFile);
      }
    }
  } finally {
    if (browser) await browser.close();
    server.close();
  }

  const outMp4Path = path.join(outDir, 'final_1080p.mp4');
  console.log('[Stage 2] Encoding final_1080p.mp4 via FFmpeg...');
  encodeFramesToMp4({
    framesDir,
    fps,
    audioPath: audioMixPath,
    outMp4Path,
  });

  // =========================================================================
  // STAGE 4 (Pre-Cleanup): Generate Thumbnails & QA Contact Sheet
  // =========================================================================
  console.log('[Stage 4] Generating thumbnails and grid_check.jpg...');
  let sampleFrames = qaGridFrames;
  if (sampleFrames.length === 0) {
    const sampleCount = Math.min(12, Math.max(1, capturedFrames.length));
    sampleFrames = [];
    for (let i = 0; i < sampleCount; i++) {
      const idx = Math.min(
        capturedFrames.length - 1,
        Math.floor((i * (capturedFrames.length - 1)) / Math.max(1, sampleCount - 1))
      );
      sampleFrames.push(capturedFrames[idx]);
    }
  }
  const gridPath = path.join(outDir, 'grid_check.jpg');
  generateContactSheet({
    framePaths: sampleFrames,
    outGridPath: gridPath,
    cols: sampleFrames.length >= 9 ? 3 : Math.min(3, sampleFrames.length),
    tileWidth: 360,
  });

  // Pick a dynamic hero frame (around 25% into the episode) for thumbnails
  const heroPool = qaGridFrames.length > 0 ? qaGridFrames : capturedFrames;
  const heroFrame = heroPool[Math.min(heroPool.length - 1, Math.floor(heroPool.length * 0.25))];
  const thumb9x16Path = path.join(outDir, 'thumbnail_9x16.jpg');
  const thumb16x9Path = path.join(outDir, 'thumbnail_16x9.jpg');
  createThumbnail({ sourcePng: heroFrame, outJpg: thumb9x16Path, width: 1080, height: 1920 });
  createThumbnail({ sourcePng: heroFrame, outJpg: thumb16x9Path, width: 1280, height: 720 });

  // =========================================================================
  // STAGE 3: Immediately DELETE raw PNG frames/ folder to save VPS disk space
  // =========================================================================
  fs.rmSync(framesDir, { recursive: true, force: true });
  fs.rmSync(qaGridDir, { recursive: true, force: true });
  console.log(`[Stage 3] Deleted raw PNG folder: ${framesDir}`);

  // Probe MP4 & write render_meta.json
  const probe = probeMedia(outMp4Path);
  const renderMeta = {
    episodeId: episode.meta.id,
    title: episode.meta.title,
    aspect,
    width,
    height,
    fps,
    frameCount: totalFrames,
    durationSec: targetDurationSec,
    fullDurationSec,
    glMode,
    ttsProvidersUsed: [...providersUsed],
    outputs: {
      video: 'final_1080p.mp4',
      thumbnail9x16: 'thumbnail_9x16.jpg',
      thumbnail16x9: 'thumbnail_16x9.jpg',
      gridCheck: 'grid_check.jpg',
      timeline: 'timeline.json',
    },
    fileSizesBytes: {
      video: fs.statSync(outMp4Path).size,
      thumbnail9x16: fs.statSync(thumb9x16Path).size,
      thumbnail16x9: fs.statSync(thumb16x9Path).size,
      gridCheck: fs.statSync(gridPath).size,
    },
    framesDirDeleted: !fs.existsSync(framesDir),
    mediaProbe: probe,
    renderedAt: new Date().toISOString(),
  };

  const metaPath = path.join(outDir, 'render_meta.json');
  fs.writeFileSync(metaPath, JSON.stringify(renderMeta, null, 2));
  console.log(`[Stage 4] Render complete! Metadata -> ${metaPath}`);
}

main().catch((err) => {
  console.error('[ERROR]', err);
  process.exit(1);
});
