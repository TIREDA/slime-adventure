import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { blessings, Coins, Gem, Lock, Trophy } from '../src/ui/GameIcons';

it('keeps third-party icon imports and pictographs out of the game', () => {
  const files = readdirSync('src', { recursive: true })
    .filter(file => /\.(tsx?|css)$/.test(file) && !file.includes('__tests__'));
  expect(files.length).toBeGreaterThan(0);
  for (const file of files) {
    expect(readFileSync(join('src', file), 'utf8'), file)
      .not.toMatch(/lucide-react|\p{Extended_Pictographic}|[\u2605\u2726\u2713\u25b8]/u);
  }
});

it('resolves reused HUD art and labels the locked state', () => {
  for (const icon of [Coins, Gem, Trophy, ...Object.values(blessings)]) {
    const html = renderToStaticMarkup(createElement(icon));
    const src = html.match(/src="([^"]+)"/)?.[1];
    expect(src).toMatch(/^\/assets\/icons\/hud-/);
    expect(existsSync('public' + src)).toBe(true);
  }
  const lock = renderToStaticMarkup(createElement(Lock, { 'aria-label': '未解锁' }));
  expect(lock).toContain('aria-label="未解锁"');
  expect(lock).not.toContain('aria-hidden="true"');
});
