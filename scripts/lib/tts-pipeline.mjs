import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';
import { getCastMember } from '../../src/characters/castRegistry.js';
import { decodeTo48kMonoWav, runFfmpeg } from './ffmpeg.mjs';
import { buildWavAlignedVisemes } from './wav-rms-viseme-aligner.mjs';

function getElevenLabsKeys() {
  const raw = [process.env.ELEVENLABS_API_KEYS || '', process.env.ELEVENLABS_API_KEY || '']
    .join(',')
    .split(/[\s,;]+/)
    .map((k) => k.trim())
    .filter(Boolean);
  return [...new Set(raw)];
}

async function synthesizeWithElevenLabs(text, voiceId, rawMp3Path) {
  const keys = getElevenLabsKeys();
  if (keys.length === 0) return { ok: false, reason: 'no_api_key' };

  const modelId = process.env.ELEVENLABS_MODEL_ID || 'eleven_turbo_v2_5';
  let lastReason = 'unknown';

  for (let i = 0; i < keys.length; i++) {
    const apiKey = keys[i];
    try {
      const resp = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}`, {
        method: 'POST',
        headers: {
          'xi-api-key': apiKey,
          'Content-Type': 'application/json',
          Accept: 'audio/mpeg',
        },
        body: JSON.stringify({
          text,
          model_id: modelId,
          voice_settings: { stability: 0.45, similarity_boost: 0.78 },
        }),
      });
      if (!resp.ok) {
        const errBody = await resp.text().catch(() => '');
        lastReason = `HTTP ${resp.status}: ${errBody.slice(0, 140)}`;
        continue;
      }
      const arrBuf = await resp.arrayBuffer();
      if (arrBuf.byteLength < 256) {
        lastReason = 'empty audio response';
        continue;
      }
      fs.writeFileSync(rawMp3Path, Buffer.from(arrBuf));
      return { ok: true, provider: `elevenlabs(key#${i + 1})` };
    } catch (err) {
      lastReason = err.message;
    }
  }
  return { ok: false, reason: lastReason };
}

async function synthesizeWithMsEdgeTts(text, voiceId, workDir, opts = {}) {
  fs.mkdirSync(workDir, { recursive: true });
  const tts = new MsEdgeTTS();
  await tts.setMetadata(voiceId, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3);
  const res = await tts.toFile(workDir, text, {
    rate: opts.rate || '+0%',
    pitch: opts.pitch || '+0Hz',
  });
  const audioFilePath = res?.audioFilePath || path.join(workDir, 'audio.mp3');
  if (!fs.existsSync(audioFilePath) || fs.statSync(audioFilePath).size < 256) {
    throw new Error('msedge-tts produced empty audio file');
  }
  return audioFilePath;
}

function synthesizeOfflineFallbackWav(text, wavPath) {
  const words = Math.max(2, String(text).trim().split(/\s+/).length);
  const durSec = Math.max(1.2, Math.min(9.0, words * 0.34));
  // Pulsed neutral tone cadence for offline verification without crashing
  const expr = `0.12*sin(2*PI*185*t)*(0.5+0.5*sin(2*PI*3.4*t))`;
  runFfmpeg(
    ['-f', 'lavfi', '-i', `aevalsrc=${expr}:s=48000:d=${durSec.toFixed(3)}`, '-ac', '1', '-c:a', 'pcm_s16le', wavPath],
    'offlineFallbackWav'
  );
  return wavPath;
}

export async function synthesizeLineWithVisemes({ speaker, text, lang = 'en-US', cacheDir }) {
  const cast = getCastMember(speaker);
  const voiceCfg = cast.voice || {
    lang,
    msedge: 'en-US-AndrewNeural',
    elevenlabsVoiceId: 'pNInz6obpgDQGcFmaJgB',
  };

  const hash = crypto
    .createHash('sha256')
    .update(JSON.stringify({ speaker, text, msedge: voiceCfg.msedge, el: voiceCfg.elevenlabsVoiceId }))
    .digest('hex')
    .slice(0, 16);

  fs.mkdirSync(cacheDir, { recursive: true });
  const wavPath = path.join(cacheDir, `${hash}.wav`);
  const metaPath = path.join(cacheDir, `${hash}.json`);

  if (fs.existsSync(wavPath) && fs.existsSync(metaPath)) {
    const cached = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
    return { ...cached, wavPath, cached: true };
  }

  const tmpDir = path.join(cacheDir, `tmp_${hash}`);
  fs.mkdirSync(tmpDir, { recursive: true });
  const rawElMp3 = path.join(tmpDir, 'el.mp3');

  let provider = 'unknown';
  try {
    const el = await synthesizeWithElevenLabs(text, voiceCfg.elevenlabsVoiceId, rawElMp3);
    if (el.ok) {
      decodeTo48kMonoWav(rawElMp3, wavPath);
      provider = el.provider;
    } else {
      try {
        const edgeAudio = await synthesizeWithMsEdgeTts(text, voiceCfg.msedge, tmpDir, {
          rate: voiceCfg.rate,
          pitch: voiceCfg.pitch,
        });
        decodeTo48kMonoWav(edgeAudio, wavPath);
        provider = `msedge-tts(${voiceCfg.msedge})`;
      } catch (edgeErr) {
        console.warn(`[TTS] msedge-tts failed (${edgeErr.message}); using offline cadence fallback.`);
        synthesizeOfflineFallbackWav(text, wavPath);
        provider = 'offline_fallback';
      }
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  const aligned = buildWavAlignedVisemes(wavPath, text, { lang: voiceCfg.lang || lang });
  const result = {
    provider,
    durationSec: aligned.durationSec,
    visemes: aligned.visemes,
  };
  fs.writeFileSync(metaPath, JSON.stringify(result, null, 2));
  return { ...result, wavPath, cached: false };
}
