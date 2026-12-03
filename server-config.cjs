'use strict';
const fs = require('node:fs');
const path = require('node:path');

function parseServerUrl(input) {
  if (typeof input !== 'string' || !input.trim()) throw new Error('Enter your Audiobookshelf HTTPS address.');
  let raw = input.trim();
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(raw)) {
    if (/^[a-z][a-z0-9+.-]*:/i.test(raw) && !/^[^\/:]+:\d+(?:\/|$)/.test(raw)) {
      throw new Error('The server address must use HTTPS.');
    }
    raw = 'https://' + raw;
  }
  let url;
  try { url = new URL(raw); } catch { throw new Error('Enter a valid server address.'); }
  if (url.protocol !== 'https:' || !url.hostname || url.username || url.password || url.search || url.hash) {
    throw new Error('Use an HTTPS address without a username, password, query or fragment.');
  }
  return url;
}

function readConfig(paths) {
  for (const file of new Set(paths.filter(Boolean))) {
    try {
      const raw = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
      const url = parseServerUrl(JSON.parse(raw).serverUrl);
      return url.href;
    } catch { /* Try the next legacy location, or ask the user. */ }
  }
  return '';
}

function saveConfig(file, url) {
  fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
  const temporary = file + '.' + process.pid + '.tmp';
  try {
    fs.writeFileSync(temporary, JSON.stringify({ serverUrl: url.href }, null, 2) + '\n', { mode: 0o600 });
    fs.renameSync(temporary, file);
  } finally {
    if (fs.existsSync(temporary)) fs.unlinkSync(temporary);
  }
}

module.exports = { parseServerUrl, readConfig, saveConfig };
