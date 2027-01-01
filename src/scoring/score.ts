import type {
  CategorySummary,
  CheckCategory,
  CheckResult,
  CheckStatus,
  Grade,
  AuditSummary,
} from '../types.js';

export const CHECK_WEIGHTS = {
  https: 10,  hsts: 4,
  responseTime: 8,
  pageSize: 5,
  title: 10,
  metaDescription: 10,
  h1: 8,
  viewport: 10,
  imageAlt: 8,
  openGraph: 6,
  canonical: 5,
  robotsTxt: 4,
  sitemapXml: 4,
  brokenLinks: 5,
  favicon: 3,
} as const;

export const CATEGORY_ORDER: readonly CheckCategory[] = [
  'Security',
  'Performance',
  'SEO',
  'Mobile & UX',
  'Technical & Links',
];

export function scoreForStatus(status: CheckStatus, weight: number): number {
  switch (status) {
    case 'pass':
      return weight;
    case 'warn':
      return Math.round(weight * 0.5);
    case 'fail':
      return 0;
  }
}

export function gradeForScore(score: number, maxScore = 100): Grade {
  const pct = maxScore > 0 ? (score / maxScore) * 100 : 0;
  if (pct >= 90) return 'A';
  if (pct >= 80) return 'B';
  if (pct >= 70) return 'C';
  if (pct >= 60) return 'D';
  return 'F';
}

export function createCheckResult(input: {
  id: string;
  name: string;
  category: CheckCategory;
  status: CheckStatus;
  weight: number;
  value: string;
  message: string;
  recommendation: string;
  details?: Record<string, unknown>;
}): CheckResult {
  const result: CheckResult = {
    id: input.id,
    name: input.name,
    category: input.category,
    status: input.status,
    weight: input.weight,
    score: scoreForStatus(input.status, input.weight),
    value: input.value,
    message: input.message,
    recommendation: input.recommendation,
  };
  if (input.details !== undefined) {
    result.details = input.details;
  }
  return result;
}

export function calculateScoreSummary(checks: CheckResult[]): {
  score: number;
  maxScore: number;
  grade: Grade;
  summary: AuditSummary;
  categories: CategorySummary[];
} {
  let rawScore = 0;
  let rawMax = 0;
  let passed = 0;
  let warned = 0;
  let failed = 0;

  const byCategory = new Map<CheckCategory, CheckResult[]>();

  for (const check of checks) {
    rawScore += check.score;
    rawMax += check.weight;
    if (check.status === 'pass') passed++;
    else if (check.status === 'warn') warned++;
    else failed++;

    const list = byCategory.get(check.category) ?? [];
    list.push(check);
    byCategory.set(check.category, list);
  }

  const normalizedMax = 100;
  const normalizedScore =
    rawMax > 0 ? Math.round((rawScore / rawMax) * normalizedMax) : 0;

  const categories: CategorySummary[] = [];
  for (const category of CATEGORY_ORDER) {
    const catChecks = byCategory.get(category);
    if (!catChecks || catChecks.length === 0) continue;

    let catScore = 0;
    let catMax = 0;
    let catPassed = 0;
    let catWarned = 0;
    let catFailed = 0;

    for (const c of catChecks) {
      catScore += c.score;
      catMax += c.weight;
      if (c.status === 'pass') catPassed++;
      else if (c.status === 'warn') catWarned++;
      else catFailed++;
    }

    categories.push({
      category,
      score: catScore,
      maxScore: catMax,
      percentage: catMax > 0 ? Math.round((catScore / catMax) * 100) : 0,
      passed: catPassed,
      warned: catWarned,
      failed: catFailed,
    });
  }

  return {
    score: normalizedScore,
    maxScore: normalizedMax,
    grade: gradeForScore(normalizedScore, normalizedMax),
    summary: {
      totalChecks: checks.length,
      passed,
      warned,
      failed,
    },
    categories,
  };
}
