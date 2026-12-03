'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { parseServerUrl, readConfig, saveConfig } = require('./server-config.cjs');

test('only HTTPS addresses without secrets are accepted', () => {
  assert.equal(parseServerUrl('audio.example.com:8443/library').href, 'https://audio.example.com:8443/library');
  for (const value of [null,'','http://audio.example.com','file:///home/test','https://user:pass@audio.example.com','https://audio.example.com/?token=x','https://audio.example.com/#x']) {
    assert.throws(() => parseServerUrl(value));
  }
});

test('first run has no server; user setting persists and takes priority over legacy settings', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'shelf-config-test-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const settings = path.join(dir, 'profile', 'server.json');
  const legacy = path.join(dir, 'legacy.json');
  assert.equal(readConfig([settings, legacy]), '');
  fs.writeFileSync(legacy, '\uFEFF{"serverUrl":"https://old.example.com/"}');
  assert.equal(readConfig([settings, legacy]), 'https://old.example.com/');
  saveConfig(settings, parseServerUrl('https://new.example.com/'));
  assert.deepEqual(JSON.parse(fs.readFileSync(settings, 'utf8')), { serverUrl: 'https://new.example.com/' });
  assert.equal(readConfig([settings, legacy]), 'https://new.example.com/');
});
