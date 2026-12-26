import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const distIndex = join(
  import.meta.dir,
  '../apps/mobile/dist/index.html'
);

if (existsSync(distIndex)) {
  let html = readFileSync(distIndex, 'utf8');
  const pwaTags = `
    <link rel="manifest" href="/manifest.json" />
    <meta name="theme-color" content="#FAF6F0" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-status-bar-style" content="default" />
    <meta name="apple-mobile-web-app-title" content="maintain" />
    <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />
  `;

  // Replace default viewport if present and inject Apple/Android Home Screen tags
  html = html.replace(/<meta name="viewport"[^>]*>/i, '');
  if (!html.includes('rel="manifest"')) {
    html = html.replace('</head>', `${pwaTags}\n</head>`);
  }
  writeFileSync(distIndex, html, 'utf8');
  console.log('Injected iOS & Android Home-Screen PWA tags into dist/index.html');
}
