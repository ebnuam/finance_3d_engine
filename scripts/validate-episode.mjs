#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const VALID_CAST = new Set(['Alex', 'Claire', 'Max', 'Narrator']);
const VALID_ACTORS = new Set(['Alex', 'Claire', 'Max']);
const VALID_LOCATIONS = new Set(['ModernAccountingOffice', 'CoffeeShopTable', 'MinimalistStageWith3DChart']);
const VALID_PROPS = new Set(['LuxurySUV', 'Floating3DBarChart', 'CashStack', 'TaxDocumentCard', 'LedgerScreen']);

export function validateEpisode(episode) {
  const errors = [];
  if (!episode || typeof episode !== 'object') {
    return ['Episode must be a JSON object.'];
  }
  if (!episode.meta || !episode.meta.id || !episode.meta.title) {
    errors.push('meta.id and meta.title are required.');
  }
  if (!Array.isArray(episode.scenes) || episode.scenes.length === 0) {
    errors.push('scenes must be a non-empty array.');
    return errors;
  }

  for (const scene of episode.scenes) {
    if (!scene.id) errors.push('Each scene must have an id.');
    if (!VALID_LOCATIONS.has(scene.location)) {
      errors.push(`Scene "${scene.id}": invalid location "${scene.location}".`);
    }
    for (const actor of scene.actors || []) {
      if (!VALID_ACTORS.has(actor.name)) {
        errors.push(`Scene "${scene.id}": unknown actor "${actor.name}".`);
      }
    }
    for (const prop of scene.props || []) {
      if (!VALID_PROPS.has(prop.type)) {
        errors.push(`Scene "${scene.id}": unknown prop type "${prop.type}".`);
      }
    }
    if (!Array.isArray(scene.lines) || scene.lines.length === 0) {
      errors.push(`Scene "${scene.id}" must contain at least one dialogue line.`);
    }
    for (const line of scene.lines || []) {
      if (!VALID_CAST.has(line.speaker)) {
        errors.push(`Scene "${scene.id}": unknown speaker "${line.speaker}".`);
      }
      if (!line.text || !String(line.text).trim()) {
        errors.push(`Scene "${scene.id}": dialogue line text cannot be empty.`);
      }
    }
  }
  return errors;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const idx = process.argv.indexOf('--episode');
  const epPath = idx >= 0 ? process.argv[idx + 1] : null;
  if (!epPath) {
    console.error('Usage: node scripts/validate-episode.mjs --episode <path/to/episode.json>');
    process.exit(1);
  }
  const ep = JSON.parse(fs.readFileSync(epPath, 'utf8'));
  const errs = validateEpisode(ep);
  if (errs.length > 0) {
    console.error('Episode validation failed:\n - ' + errs.join('\n - '));
    process.exit(1);
  }
  const totalLines = ep.scenes.reduce((acc, s) => acc + s.lines.length, 0);
  console.log(`EPISODE VALID: id=${ep.meta.id}, scenes=${ep.scenes.length}, lines=${totalLines}`);
}
