#!/usr/bin/env node
// Notify IndexNow after a GitHub Pages deploy. Search engines use the key
// file at the site root to confirm ownership, then recrawl the submitted URLs.
// Failures are logged and rethrown so the workflow can mark the step, but the
// deploy job itself uses continue-on-error so a temporary IndexNow outage
// never blocks publishing.

import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE = 'https://elib-law.co.il';
const HOST = 'elib-law.co.il';
const ENDPOINT = 'https://api.indexnow.org/indexnow';
const KEY_PATTERN = /^[A-Za-z0-9-]{8,128}$/;
const PUBLIC_DIR = fileURLToPath(new URL('../public/', import.meta.url));

function findKeyFile() {
  const matches = readdirSync(PUBLIC_DIR).filter((name) => {
    if (!name.endsWith('.txt')) return false;
    const key = name.slice(0, -4);
    if (!KEY_PATTERN.test(key)) return false;
    const body = readFileSync(join(PUBLIC_DIR, name), 'utf8').trim();
    return body === key;
  });
  if (matches.length !== 1) {
    throw new Error(`Expected exactly one IndexNow key file in public/, found ${matches.length}`);
  }
  const file = matches[0];
  return { key: file.slice(0, -4), keyLocation: `${SITE}/${file}` };
}

async function fetchText(url) {
  const response = await fetch(url, { headers: { 'User-Agent': 'elib-law-indexnow/1.0' } });
  if (!response.ok) throw new Error(`GET ${url} failed: ${response.status}`);
  return response.text();
}

function extractLocs(xml) {
  return [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((match) => match[1]);
}

async function collectSitemapUrls() {
  const indexXml = await fetchText(`${SITE}/sitemap-index.xml`);
  const sitemapUrls = extractLocs(indexXml);
  const pageUrls = [];
  for (const sitemapUrl of sitemapUrls) {
    const xml = await fetchText(sitemapUrl);
    pageUrls.push(...extractLocs(xml));
  }
  const unique = [...new Set(pageUrls)].filter((url) => {
    try {
      return new URL(url).host === HOST;
    } catch {
      return false;
    }
  });
  if (unique.length === 0) throw new Error('Sitemap contained no URLs for this host');
  return unique;
}

async function waitForKeyFile(keyLocation, key) {
  const attempts = 8;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const body = (await fetchText(keyLocation)).trim();
      if (body === key) return;
      throw new Error(`Key file content mismatch at ${keyLocation}`);
    } catch (error) {
      if (attempt === attempts) throw error;
      const delayMs = attempt * 5000;
      console.warn(`Key file not ready yet (attempt ${attempt}/${attempts}): ${error.message}`);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
}

async function submit(key, keyLocation, urlList) {
  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: HOST, key, keyLocation, urlList }),
  });
  const text = await response.text();
  if (response.status !== 200 && response.status !== 202) {
    throw new Error(`IndexNow responded ${response.status}: ${text || response.statusText}`);
  }
  console.log(`IndexNow accepted ${urlList.length} URLs with HTTP ${response.status}`);
}

const { key, keyLocation } = findKeyFile();
await waitForKeyFile(keyLocation, key);
const urlList = await collectSitemapUrls();
console.log(`Submitting ${urlList.length} sitemap URLs to IndexNow`);
await submit(key, keyLocation, urlList);
