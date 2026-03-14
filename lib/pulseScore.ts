/**
 * Pulse Score Calculator
 *
 * This experimental metric estimates project health using
 * public GitHub signals.
 *
 * Formula:
 * score =
 *   log10(stars + 1) * 25
 * + log10(forks + 1) * 20
 * + activity_factor (0–30 based on last commit)
 * - log10(openIssues + 1) * 5
 *
 * The final score is normalized to a range of 0–96.
 *
 * NOTE:
 * This is a prototype metric intended for exploration only.
 */

export function calculatePulseScore(
  stars: number,
  forks: number,
  openIssues: number,
  lastCommitDate: Date
): number {
  const starsWeight = Math.log10(stars + 1) * 25;
  const forksWeight = Math.log10(forks + 1) * 20;

  // Activity: full score if committed today, 0 if >= 365 days ago
  const daysSinceCommit =
    (Date.now() - lastCommitDate.getTime()) / (1000 * 60 * 60 * 24);
  const activityWeight = Math.max(0, 30 * (1 - daysSinceCommit / 365));

  const issuesPenalty = Math.log10(openIssues + 1) * 5;

  const raw = starsWeight + forksWeight + activityWeight - issuesPenalty;
  return Math.round(Math.min(96, Math.max(0, raw)));
}

export function scoreColor(score: number): string {
  if (score >= 75) return "text-emerald-400";
  if (score >= 50) return "text-yellow-400";
  if (score >= 25) return "text-orange-400";
  return "text-red-400";
}

export function scoreBg(score: number): string {
  if (score >= 75) return "bg-emerald-500/10 border-emerald-500/30";
  if (score >= 50) return "bg-yellow-500/10 border-yellow-500/30";
  if (score >= 25) return "bg-orange-500/10 border-orange-500/30";
  return "bg-red-500/10 border-red-500/30";
}
