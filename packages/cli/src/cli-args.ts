import { parseArgs } from 'node:util';

export interface CliOptions {
  positionals: string[];
  guidePath?: string;
  overviewHtmlPath?: string;
  port: number;
  timeoutMin?: number;
  open: boolean;
  ai: boolean;
}

export function parseCliArgs(argv: string[]): CliOptions {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      guide: { type: 'string' },
      'overview-html': { type: 'string' },
      port: { type: 'string' },
      timeout: { type: 'string' },
      'no-open': { type: 'boolean' },
      'no-ai': { type: 'boolean' },
      help: { type: 'boolean', short: 'h' },
      version: { type: 'boolean', short: 'v' },
    },
  });
  if (values.help) {
    throw new HelpRequested();
  }
  if (values.version) {
    throw new VersionRequested();
  }
  return {
    positionals,
    ...(values.guide ? { guidePath: values.guide } : {}),
    ...(values['overview-html'] ? { overviewHtmlPath: values['overview-html'] } : {}),
    port: values.port ? Number(values.port) : 0,
    ...(values.timeout ? { timeoutMin: Number(values.timeout) } : {}),
    open: !values['no-open'],
    ai: !values['no-ai'],
  };
}

export class HelpRequested extends Error {}

export class VersionRequested extends Error {}

export const USAGE = `Usage: guidiff [target] [compare-with] [options]

Examples:
  guidiff                     Review uncommitted changes (working tree vs HEAD)
  guidiff .                   Same as above
  guidiff main feature        Review diff between two refs
  guidiff main..HEAD          Range syntax also works
  guidiff https://github.com/owner/repo/pull/12
                              Review a GitHub pull request (requires the gh CLI)

Options:
  --guide <file>    Guide JSON to display alongside the diff
  --overview-html <file>
                    Self-contained HTML page explaining the change, shown
                    sandboxed (no scripts, no network) in the overview panel
  --port <n>        Fixed port (default: auto-pick a free port)
  --timeout <min>   Give up waiting for Submit after N minutes (default: wait forever)
  --no-open         Do not open the browser automatically
  --no-ai           Disable the Ask AI chat panel
  -v, --version     Show version
  -h, --help        Show this help
`;
