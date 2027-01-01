# SiteLens Audit

[![CI](https://github.com/Sanjay-Hiweb/sitelens-audit/actions/workflows/ci.yml/badge.svg)](https://github.com/Sanjay-Hiweb/sitelens-audit/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/sitelens-audit.svg)](https://www.npmjs.com/package/sitelens-audit)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node.js >= 20](https://img.shields.io/badge/node-%3E%3D20-339933.svg)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6.svg)](https://www.typescriptlang.org/)

**Audit any website in seconds** — a strict TypeScript CLI that checks security, speed, SEO, mobile readiness, accessibility, technical files, and broken links, producing a scored report (0–100 with a letter grade) and one-line fix recommendations.

![SiteLens Audit running in the terminal](assets/sitelens-running.png)

![Every problem comes with the fix](assets/sitelens-fixes.png)

## What It Does

`sitelens-audit` fetches a target URL safely (with SSRF protection, timeouts, redirect limits, and HTML content verification), parses the DOM with [cheerio](https://github.com/cheeriojs/cheerio), runs 14 real-world checks, and outputs a clean report in **terminal**, **JSON**, or **Markdown** format.

Key safety features:
- **SSRF guard** blocks `localhost`, internal/local domains (`.localhost`, `.local`, `.internal`, `.home.arpa`), private/loopback/link-local/CGNAT/reserved IPv4 & IPv6 ranges (including IPv4-mapped IPv6, NAT64, 6to4, and numeric IP literals), and DNS results pointing to private IPs.
- **Per-hop redirect validation** re-runs the SSRF guard on every redirect up to a maximum of 5 hops.
- **Timeouts & size caps** abort slow requests and cap response reading (5 MB for HTML, 1 MB for `robots.txt` / `sitemap.xml`).
- **Clear error handling** for invalid URLs, HTTP 4xx/5xx responses, and non-HTML payloads (`application/json`, PDFs, images, etc.).

## Quick Start

```bash
npx sitelens-audit https://example.com
```

Output formats:

```bash
# Machine-readable JSON
npx sitelens-audit https://example.com --json

# GitHub-flavored Markdown (great for PR comments or docs)
npx sitelens-audit https://example.com --markdown > report.md

# Write any format to a file (JSON, Markdown or terminal output)
npx sitelens-audit https://example.com --json --output report.json
```

Or install it globally from [npm](https://www.npmjs.com/package/sitelens-audit):

```bash
npm install -g sitelens-audit
sitelens-audit https://example.com
```

Or run it from a local clone (development):
```bash
git clone https://github.com/Sanjay-Hiweb/sitelens-audit.git
cd sitelens-audit
npm ci && npm run build
node ./dist/cli.js https://example.com
```

## Example Output

Actual terminal output from running `node ./dist/cli.js https://example.com --no-color`:

```text
SiteLens Audit Report
────────────────────────────────────────────────────────────────────────
Target:    https://example.com/
Status:    HTTP 200  •  166 ms  •  577 B HTML
Score:     63/100   D    6 passed  5 warned  3 failed

Category Breakdown
  Security             ██████████████████  100% (12/12)
  Performance          ██████████████████  100% (13/13)
  SEO                  █████░░░░░░░░░░░░░   27% (9/33)
  Mobile & UX          ████████████░░░░░░   69% (20/29)
  Technical & Links    ████████████░░░░░░   69% (9/13)

Checks
────────────────────────────────────────────────────────────────────────
[PASS] HTTPS                HTTPS              12/12 pts
       Page is served securely over HTTPS.
       Note: Keep TLS certificates renewed and consider enabling HSTS.
[PASS] Response Time        166 ms             8/8 pts
       Page responded quickly in 166 ms (target ≤ 800 ms).
       Note: No action needed — maintain caching and fast origin response times.
[PASS] Page Size (HTML)     577 B              5/5 pts
       HTML document is lightweight at 577 B (target ≤ 150 KB).
       Note: No action needed — keep HTML lean and avoid large inline payloads.
[WARN] Title Tag            14 chars           6/12 pts
       Title tag is too short (14 chars, recommended 30–60): "Example Domain".
       Fix: Expand the <title> tag to 30–60 characters with descriptive keywords.
[FAIL] Meta Description     Missing            0/10 pts
       Page is missing a non-empty meta description.
       Fix: Add a <meta name="description" content="..."> tag (120–160 characters).
[FAIL] H1 Heading           0 H1s              0/8 pts
       Page is missing an <h1> heading.
       Fix: Add a single, clear <h1> heading that summarizes the main page topic.
[PASS] Mobile Viewport      Valid              10/10 pts
       Responsive viewport configured ("width=device-width,initial-scale=1").
       Note: No action needed — mobile scaling is configured properly.
[PASS] Image Alt Text       No images          8/8 pts
       No <img> elements found on the page.
       Note: No action needed — add descriptive alt text whenever images are introduced.
[FAIL] Open Graph Tags      0/3 core           0/6 pts
       No core Open Graph tags (og:title, og:description, og:image) found.
       Fix: Add og:title, og:description, and og:image meta tags for rich social link previews.
[WARN] Canonical Tag        Missing            3/5 pts
       No <link rel="canonical"> tag found.
       Fix: Add <link rel="canonical" href="..."> pointing to the preferred URL.
[WARN] robots.txt           Missing (404)      2/4 pts
       No robots.txt file found (HTTP 404).
       Fix: Add a /robots.txt file specifying crawl rules and your sitemap URL.
[WARN] sitemap.xml          Missing (404)      2/4 pts
       No sitemap.xml found (checked https://example.com/sitemap.xml).
       Fix: Generate and publish /sitemap.xml and reference it from /robots.txt.
[PASS] Broken Links         0 links            5/5 pts
       No external or internal HTTP(S) links found to sample.
       Note: No action needed — add internal links to help users and crawlers navigate.
[WARN] Favicon              Invalid href       2/3 pts
       Favicon <link> has an invalid href ("data:,").
       Fix: Point <link rel="icon" href="/favicon.ico"> to a valid icon URL.
────────────────────────────────────────────────────────────────────────
Audited at 2027-01-01T06:40:26.165Z by sitelens-audit v1.0.0
```

## Checks Table

Weights sum to **100 points**. Each check awards `100%` of its weight on `pass`, `50%` (rounded) on `warn`, and `0%` on `fail`.

Grades: **A** (90–100), **B** (80–89), **C** (70–79), **D** (60–69), **F** (0–59).

| Check | Category | Weight | Pass | Warn | Fail |
| --- | --- | ---: | --- | --- | --- |
| HTTPS | Security | 12 | Final URL uses `https:` | — | Final URL uses `http:` |
| Response Time | Performance | 8 | ≤ 800 ms | 801–2000 ms | > 2000 ms |
| Page Size (HTML) | Performance | 5 | ≤ 150 KB | 150–500 KB | > 500 KB or truncated |
| Title Tag | SEO | 12 | Single tag, 30–60 chars | Short, long, or duplicate | Missing or empty |
| Meta Description | SEO | 10 | Single tag, 120–160 chars | Short, long, or duplicate | Missing or empty |
| Canonical Tag | SEO | 5 | Valid `<link rel="canonical">` | Missing, invalid, or conflicting | — |
| Open Graph Tags | SEO | 6 | All 3 core (`og:title`, `og:description`, `og:image`) | 1–2 core tags present | 0 core tags |
| Mobile Viewport | Mobile & UX | 10 | `width=device-width`, zoom allowed | Missing `width=device-width` or zoom disabled | Missing |
| H1 Heading | Mobile & UX | 8 | Exactly 1 non-empty `<h1>` | Multiple `<h1>` tags | 0 / empty `<h1>` |
| Image Alt Text | Mobile & UX | 8 | 100% (or no images) | 80–99% with `alt` attribute | < 80% with `alt` attribute |
| Favicon | Mobile & UX | 3 | Valid data URI, reachable `<link>`, or `/favicon.ico` | Declared link invalid or unreachable | Missing link and `/favicon.ico` |
| robots.txt | Technical & Links | 4 | 200 OK non-empty plain text | Missing, HTML fallback, empty, or error | — |
| sitemap.xml | Technical & Links | 4 | Valid XML at `Sitemap:` directive or `/sitemap.xml` | Missing, non-XML, or error | — |
| Broken Links | Technical & Links | 5 | 0 broken (up to 20 sampled) | 1–2 broken (or 403/429 bot checks) | ≥ 3 broken |

## CLI Flags

| Flag | Description |
| --- | --- |
| `--json` | Output the full audit report as formatted JSON |
| `--markdown`, `--md` | Output the report as GitHub-flavored Markdown |
| `--output <file>` | Write the selected report format to a file instead of stdout, then print a one-line confirmation |
| `--timeout <ms>` | Request timeout in milliseconds (`500`–`60000`, default: `10000`) |
| `--max-links <n>` | Maximum number of links to sample (`0`–`20`, default: `20`) |
| `--no-color` | Disable ANSI colors in terminal output (also honors `NO_COLOR`) |
| `-h`, `--help` | Show CLI usage and options |
| `-v`, `--version` | Print the installed version |

### Exit Codes

- `0` — Audit completed and report printed (regardless of score).
- `1` — Invalid arguments, invalid URL, SSRF block, timeout, HTTP 4xx/5xx error, non-HTML response, or network failure.

## Programmatic Usage

```ts
import { runAudit, formatMarkdownReport } from 'sitelens-audit';

const report = await runAudit('https://example.com', {
  timeoutMs: 8000,
  maxLinks: 20,
});

console.log(`${report.score}/${report.maxScore} (${report.grade})`);
console.log(formatMarkdownReport(report));
```

## Development

```bash
npm install
npm run typecheck   # Strict TypeScript check (src + tests)
npm run build       # Compile src/ to dist/
npm test            # Run Vitest unit suite
npm start -- https://example.com
```

### Project Structure

```text
src/
├── cli.ts              # CLI argument parsing and exit handling
├── index.ts            # Library entrypoint (runAudit)
├── types.ts            # Shared types and AuditError
├── fetcher/
│   ├── ssrf.ts         # SSRF protection (IP ranges, hostnames, DNS)
│   └── http.ts         # Safe HTTP client (timeouts, redirects, size caps)
├── checks/
│   ├── index.ts        # Check orchestrator
│   ├── transport.ts    # HTTPS, response time, page size
│   ├── html.ts         # Title, meta description, H1, viewport, alt, OG, canonical
│   └── resources.ts    # robots.txt, sitemap.xml, broken links, favicon
├── scoring/
│   └── score.ts        # Weights, scoring, categories, and grading
├── reporters/
│   ├── terminal.ts     # Colored/plain terminal report
│   ├── json.ts         # JSON report
│   └── markdown.ts     # Markdown report
└── utils/
    ├── colors.ts       # Minimal ANSI color helper
    └── url.ts          # URL normalization, link sampling, formatting
```

## Contributing

Contributions are welcome!

1. Fork the repository and create a feature branch from `main`.
2. Add or update unit tests in `tests/` for any behavioral changes.
3. Make sure `npm run typecheck`, `npm run build`, and `npm test` all pass.
4. Open a pull request describing what changed and why.

Please keep changes focused, maintain strict TypeScript typing, and never bypass or weaken the SSRF protections in `src/fetcher/ssrf.ts`.

## License

MIT © [Sanjay Kumar L](LICENSE)
