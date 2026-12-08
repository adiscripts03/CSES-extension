import type {
  ProblemCatalog,
  SubmissionRecord,
  UserProgressRecord,
} from './types';

export interface TopicCompletion {
  categoryId: string;
  categoryName: string;
  total: number;
  solved: number;
  attempted: number;
  unsolved: number;
  unknown: number;
}

export interface AnalyticsSummary {
  totalProblems: number;
  solvedCount: number;
  attemptedCount: number;
  unsolvedCount: number;
  unknownCount: number;
  topicCompletion: TopicCompletion[];
  observedSubmissions: number;
  observedAccepted: number;
  languageCounts: Record<string, number>;
  dailyHeatmap: Record<string, number>; // YYYY-MM-DD -> count
  currentStreakDays: number;
  longestStreakDays: number;
}

function toIsoDate(epochMs: number): string {
  const d = new Date(epochMs);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function computeStreaks(dailyHeatmap: Record<string, number>, todayIso?: string): {
  current: number;
  longest: number;
} {
  const dates = Object.keys(dailyHeatmap)
    .filter((k) => (dailyHeatmap[k] ?? 0) > 0)
    .sort();

  if (dates.length === 0) return { current: 0, longest: 0 };

  let longest = 1;
  let run = 1;

  for (let i = 1; i < dates.length; i++) {
    const prev = new Date(dates[i - 1] + 'T00:00:00Z').getTime();
    const curr = new Date(dates[i] + 'T00:00:00Z').getTime();
    const diffDays = Math.round((curr - prev) / 86_400_000);
    if (diffDays === 1) {
      run += 1;
      if (run > longest) longest = run;
    } else {
      run = 1;
    }
  }

  const today = todayIso ?? new Date().toISOString().slice(0, 10);
  const yesterday = toIsoDate(new Date(today + 'T00:00:00Z').getTime() - 86_400_000);
  const lastDate = dates[dates.length - 1];

  let current = 0;
  if (lastDate === today || lastDate === yesterday) {
    current = 1;
    for (let i = dates.length - 2; i >= 0; i--) {
      const next = new Date(dates[i + 1] + 'T00:00:00Z').getTime();
      const curr = new Date(dates[i] + 'T00:00:00Z').getTime();
      if (Math.round((next - curr) / 86_400_000) === 1) {
        current += 1;
      } else {
        break;
      }
    }
  }

  return { current, longest };
}

export function computeAnalytics(
  catalog: ProblemCatalog | null,
  progressMap: Record<number, UserProgressRecord>,
  submissions: SubmissionRecord[],
): AnalyticsSummary {
  const topicCompletion: TopicCompletion[] = [];
  let totalProblems = 0;
  let solvedCount = 0;
  let attemptedCount = 0;
  let unsolvedCount = 0;
  let unknownCount = 0;

  if (catalog) {
    for (const cat of catalog.categories) {
      let solved = 0;
      let attempted = 0;
      let unsolved = 0;
      let unknown = 0;

      for (const pid of cat.problemIds) {
        const status = progressMap[pid]?.status ?? 'unknown';
        if (status === 'solved') solved++;
        else if (status === 'attempted') attempted++;
        else if (status === 'unsolved') unsolved++;
        else unknown++;
      }

      totalProblems += cat.problemIds.length;
      solvedCount += solved;
      attemptedCount += attempted;
      unsolvedCount += unsolved;
      unknownCount += unknown;

      topicCompletion.push({
        categoryId: cat.id,
        categoryName: cat.name,
        total: cat.problemIds.length,
        solved,
        attempted,
        unsolved,
        unknown,
      });
    }
  }

  const languageCounts: Record<string, number> = {};
  const dailyHeatmap: Record<string, number> = {};
  let observedAccepted = 0;

  for (const sub of submissions) {
    if (sub.verdict === 'ACCEPTED') observedAccepted++;
    languageCounts[sub.language] = (languageCounts[sub.language] ?? 0) + 1;
    const day = toIsoDate(sub.submittedAt);
    dailyHeatmap[day] = (dailyHeatmap[day] ?? 0) + 1;
  }

  const { current, longest } = computeStreaks(dailyHeatmap);

  return {
    totalProblems,
    solvedCount,
    attemptedCount,
    unsolvedCount,
    unknownCount,
    topicCompletion,
    observedSubmissions: submissions.length,
    observedAccepted,
    languageCounts,
    dailyHeatmap,
    currentStreakDays: current,
    longestStreakDays: longest,
  };
}
