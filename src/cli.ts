#!/usr/bin/env node
import { parseArgs } from 'node:util';
import {
  AuditError,
  TOOL_NAME,
  TOOL_VERSION,
  formatJsonReport,
  formatMarkdownReport,
  formatTerminalReport,
  runAudit,
} from './index.js';
import { shouldUseColor } from './utils/colors.js';

function printHelp(): void {
  const help = `
${TOOL_NAME} v${TOOL_VERSION}
Audit any website in seconds — SEO, speed, mobile, and content checks.

Usage:
  npx sitelens-audit <url> [options]

Options:
  --json              Output report as JSON
  --markdown, --md    Output report as Markdown
  --timeout <ms>      Request timeout in milliseconds (default: 10000)
  --max-links <n>     Max links to sample for broken-link check (0-20, default: 20)
  --fail-under <n>    Exit with code 1 if overall score is below threshold (0-100)
  --no-color          Disable ANSI colors in terminal output
  -h, --help          Show this help message
  -v, --version       Show version number

Examples:
  npx sitelens-audit https://example.com
  npx sitelens-audit https://example.com --json
  npx sitelens-audit https://example.com --markdown > report.md
`.trimStart();
  process.stdout.write(help);
}

function parsePositiveInt(value: string, flagName: string, min: number, max: number): number {
  if (!/^\d+$/.test(value)) {
    throw new AuditError('INVALID_URL', `Invalid value "${value}" for ${flagName}. Expected an integer.`);
  }
  const num = Number.parseInt(value, 10);
  if (num < min || num > max) {
    throw new AuditError(
      'INVALID_URL',
      `Value ${num} for ${flagName} is out of range (${min}-${max}).`,
    );
  }
  return num;
}

function parseScoreThreshold(value: string, flagName: string): number {
  const num = Number(value);
  if (!value.trim() || !Number.isFinite(num)) {
    throw new AuditError('INVALID_URL', `Invalid value "${value}" for ${flagName}. Expected a number between 0 and 100.`);
  }
  if (num < 0 || num > 100) {
    throw new AuditError(
      'INVALID_URL',
      `Value ${num} for ${flagName} is out of range (0-100).`,
    );
  }
  return num;
}

async function main(): Promise<void> {
  let parsed;
  try {
    parsed = parseArgs({
      allowPositionals: true,
      strict: true,
      options: {
        json: { type: 'boolean', default: false },
        markdown: { type: 'boolean', default: false },
        md: { type: 'boolean', default: false },
        timeout: { type: 'string' },
        'max-links': { type: 'string' },
        'fail-under': { type: 'string' },
        'no-color': { type: 'boolean', default: false },
        help: { type: 'boolean', short: 'h', default: false },
        version: { type: 'boolean', short: 'v', default: false },
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    process.stderr.write(`Error: ${message}\nRun "${TOOL_NAME} --help" for usage.\n`);
    process.exitCode = 1;
    return;
  }

  const { values, positionals } = parsed;

  if (values.help) {
    printHelp();
    return;
  }

  if (values.version) {
    process.stdout.write(`${TOOL_VERSION}\n`);
    return;
  }

  const targetUrl = positionals[0];
  if (!targetUrl) {
    process.stderr.write(
      `Error: Missing URL argument.\nUsage: npx ${TOOL_NAME} <url> [--json | --markdown]\n`,
    );
    process.exitCode = 1;
    return;
  }

  if (positionals.length > 1) {
    process.stderr.write(
      `Error: Expected a single URL argument, got ${positionals.length}.\n`,
    );
    process.exitCode = 1;
    return;
  }

  const wantJson = Boolean(values.json);
  const wantMarkdown = Boolean(values.markdown || values.md);

  if (wantJson && wantMarkdown) {
    process.stderr.write('Error: Cannot specify both --json and --markdown.\n');
    process.exitCode = 1;
    return;
  }

  try {
    const timeoutMs =
      values.timeout !== undefined
        ? parsePositiveInt(values.timeout, '--timeout', 500, 60_000)
        : undefined;
    const maxLinks =
      values['max-links'] !== undefined
        ? parsePositiveInt(values['max-links'], '--max-links', 0, 20)
        : undefined;
    const failUnder =
      values['fail-under'] !== undefined
        ? parseScoreThreshold(values['fail-under'], '--fail-under')
        : undefined;

    const report = await runAudit(targetUrl, {
      ...(timeoutMs !== undefined ? { timeoutMs } : {}),
      ...(maxLinks !== undefined ? { maxLinks } : {}),
    });

    if (wantJson) {
      process.stdout.write(`${formatJsonReport(report)}\n`);
    } else if (wantMarkdown) {
      process.stdout.write(formatMarkdownReport(report));
    } else {
      const useColor = shouldUseColor(Boolean(values['no-color']));
      process.stdout.write(formatTerminalReport(report, { color: useColor }));
    }

    if (failUnder !== undefined && report.score < failUnder) {
      process.exitCode = 1;
    }
  } catch (err) {
    if (err instanceof AuditError) {
      process.stderr.write(`Error [${err.code}]: ${err.message}\n`);
    } else {
      const message = err instanceof Error ? err.message : String(err);
      process.stderr.write(`Error: ${message}\n`);
    }
    process.exitCode = 1;
  }
}

void main();
