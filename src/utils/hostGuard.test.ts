import test from 'node:test';
import assert from 'node:assert/strict';
import { isPagesDevHost, normalizeHostname } from './hostGuard.ts';

test('normalizeHostname strips whitespace, port, trailing dot, and forwarded lists', () => {
  assert.equal(normalizeHostname('  Aminzada.Pages.Dev:443  '), 'aminzada.pages.dev');
  assert.equal(normalizeHostname('aminzada.pages.dev.'), 'aminzada.pages.dev');
  assert.equal(normalizeHostname('preview.aminzada.pages.dev, 10.0.0.1'), 'preview.aminzada.pages.dev');
  assert.equal(normalizeHostname('localhost:3000'), 'localhost');
});

test('isPagesDevHost matches pages.dev and subdomains strictly', () => {
  assert.equal(isPagesDevHost('pages.dev'), true);
  assert.equal(isPagesDevHost('aminzada.pages.dev'), true);
  assert.equal(isPagesDevHost('abc123.aminzada.pages.dev'), true);
  assert.equal(isPagesDevHost('AMINZADA.PAGES.DEV:443'), true);
  assert.equal(isPagesDevHost('aminzada.pages.dev.'), true);
});

test('isPagesDevHost does not falsely match lookalikes or dev/custom domains', () => {
  assert.equal(isPagesDevHost(''), false);
  assert.equal(isPagesDevHost('localhost:3000'), false);
  assert.equal(isPagesDevHost('mypages.dev'), false);
  assert.equal(isPagesDevHost('pages.dev.example.com'), false);
  assert.equal(isPagesDevHost('aminzada-pages.dev'), false);
  assert.equal(isPagesDevHost('ais-dev-mfn7n2hz4ikw3alqeqqve2-416068314015.us-east1.run.app'), false);
  assert.equal(isPagesDevHost('aminzadacarpets.com'), false);
});
