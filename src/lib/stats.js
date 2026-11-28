// The numbers fetch shows: commits, changed files and dates from the git history behind the iris,
// and the projects with their published versions.
//
// fetchStats(iris: { commits, changes, first, last }, projects: { data: { history } }[])
//   → { commits, changes, first, last, projects, releases }
export function fetchStats(iris, projects) {
  const { commits, changes, first, last } = iris;
  return { commits, changes, first, last };
}
