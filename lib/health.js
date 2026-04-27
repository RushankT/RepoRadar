const MS_PER_DAY = 24 * 60 * 60 * 1000
const INACTIVE_DAYS_THRESHOLD = 365
const ISSUE_COUNT_THRESHOLD = 1000
const COMMIT_WEEKS = 52

export function deriveHealthSignals(repo, commitActivity) {
  const lastPush = repo?.pushed_at || null
  const pushedAt = lastPush ? new Date(lastPush) : null
  const inactiveFlag = pushedAt
    ? Date.now() - pushedAt.getTime() > INACTIVE_DAYS_THRESHOLD * MS_PER_DAY
    : false
  const activityUnavailable = commitActivity == null

  let commitFrequency = null

  if (Array.isArray(commitActivity)) {
    const totalCommits = commitActivity.reduce((sum, week) => sum + (week?.total || 0), 0)
    commitFrequency = totalCommits / COMMIT_WEEKS
  }

  return {
    stars: repo?.stargazers_count ?? 0,
    forks: repo?.forks_count ?? 0,
    openIssues: repo?.open_issues_count ?? 0,
    language: repo?.language ?? null,
    license: repo?.license?.spdx_id || "None",
    lastPush,
    inactiveFlag,
    highIssuesFlag: (repo?.open_issues_count ?? 0) > ISSUE_COUNT_THRESHOLD,
    commitFrequency,
    activityUnavailable,
  }
}
