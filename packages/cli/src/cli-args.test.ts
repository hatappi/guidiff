import { describe, expect, test } from 'bun:test';
import { parseCliArgs, VersionRequested } from './cli-args.ts';

describe('parseCliArgs', () => {
  test('defaults', () => {
    expect(parseCliArgs([])).toEqual({ positionals: [], port: 0, open: true, ai: true });
  });

  test('full options', () => {
    expect(parseCliArgs(['main', 'feature', '--guide', 'g.json', '--port', '3999', '--timeout', '30', '--no-open', '--no-ai']))
      .toEqual({
        positionals: ['main', 'feature'],
        guidePath: 'g.json',
        port: 3999,
        timeoutMin: 30,
        open: false,
        ai: false,
      });
  });

  test('--overview-html sets the overview HTML path', () => {
    expect(parseCliArgs(['--overview-html', 'o.html']).overviewHtmlPath).toBe('o.html');
  });

  test('--no-ai disables the chat', () => {
    expect(parseCliArgs(['--no-ai']).ai).toBe(false);
  });

  test('rejects unknown flags', () => {
    expect(() => parseCliArgs(['--bogus'])).toThrow();
  });

  test('--version throws VersionRequested', () => {
    expect(() => parseCliArgs(['--version'])).toThrow(VersionRequested);
  });

  test('-v throws VersionRequested', () => {
    expect(() => parseCliArgs(['-v'])).toThrow(VersionRequested);
  });
});
