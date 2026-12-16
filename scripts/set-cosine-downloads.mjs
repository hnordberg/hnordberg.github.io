import { readFile, writeFile } from 'node:fs/promises';

const repo = 'hnordberg/hnordberg.github.io';
const tag = process.argv[2] ?? '';
const version = /^cosine-v(\d+\.\d+\.\d+)$/.exec(tag)?.[1];
if (!version) {
  throw new Error('Usage: node scripts/set-cosine-downloads.mjs cosine-vX.Y.Z');
}

const response = await fetch(`https://api.github.com/repos/${repo}/releases/tags/${tag}`);
if (!response.ok) {
  throw new Error(`Public release ${tag} is unavailable (HTTP ${response.status}).`);
}

const { assets } = await response.json();
const releases = `https://github.com/${repo}/releases`;
const installers = [
  { id: 'windows', label: 'Windows', name: `CosineAudio-${version}-Windows-x64-Setup.exe` },
  { id: 'macos-arm64', label: 'Macs with Apple silicon', name: `CosineAudio-${version}-macOS-arm64.dmg` },
  { id: 'macos-x86_64', label: 'Macs with an Intel processor', name: `CosineAudio-${version}-macOS-x86_64.dmg` },
  { id: 'linux', label: 'Linux', name: `cosine-audio_${version}_amd64.deb` },
];

const page = new URL('../public/cosine/index.html', import.meta.url);
let html = await readFile(page, 'utf8');

function updateMarkup(pattern, replacement) {
  if ([...html.matchAll(pattern)].length !== 1) {
    throw new Error(`Expected one Cosine download marker matching ${pattern}.`);
  }
  html = html.replace(pattern, replacement);
}

for (const { id, label, name } of installers) {
  const url = `${releases}/download/${tag}/${name}`;
  const asset = assets.find(candidate => candidate.name === name && candidate.state === 'uploaded');
  if (asset?.browser_download_url !== url) {
    throw new Error(`Missing public installer asset: ${name}`);
  }

  const platform = new RegExp(`(<li data-platform="${id}">\\s*)<(div|a) class="platform" data-installer[^>]*>([\\s\\S]*?)</\\2>`, 'g');
  updateMarkup(platform, (_match, start, _element, content) =>
    `${start}<a class="platform" data-installer href="${url}" aria-label="Download Cosine Audio for ${label}">${content}</a>`);
}

updateMarkup(/(<p class="release-status" data-release-status>)[\s\S]*?<\/p>/g,
  `$1Version ${version} &middot; <a href="${releases}/tag/${tag}">Release notes</a></p>`);

await writeFile(page, html, 'utf8');
console.log(`Updated all ${installers.length} Cosine Audio installer links for ${tag}.`);
