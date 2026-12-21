/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// jsdom does no layout, so this guards the stylesheet rule itself (BUG-VEH-01: four engine tiles in a
// non-wrapping flex row pushed the page to 460 wide on a 360 phone).

// Read from disk: Vitest's CSS handling swallows «?raw» imports of CSS modules. Tests run from the package root.
const stylesheet = readFileSync(join(process.cwd(), 'src/components/OptionCards/OptionCards.module.css'), 'utf8');

function rule(selector: string): string {
  const match = stylesheet.match(new RegExp(`^\\${selector} \\{([^}]*)\\}`, 'm'));
  if (!match) throw new Error(`no ${selector} rule`);
  return match[1];
}

describe('OptionCards layout', () => {
  it('tiles wrap into an auto-fit grid that never needs more than the available width', () => {
    const tiles = rule('.tiles');
    expect(tiles).toMatch(/display:\s*grid/);
    expect(tiles).toMatch(/repeat\(auto-fit,\s*minmax\(min\(.*,\s*100%\),\s*1fr\)\)/);
  });

  it('a tile can shrink inside its column', () => {
    expect(rule('.tile')).toMatch(/min-inline-size:\s*0/);
  });
});
