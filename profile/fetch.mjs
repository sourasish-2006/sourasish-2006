import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const CONFIG_PATH = resolve(__dirname, 'config.json');

const GRAPHQL_QUERY = `
query ProfileStats($login: String!) {
  user(login: $login) {
    login
    name
    followers { totalCount }
    following { totalCount }
    publicRepos: repositories(ownerAffiliations: OWNER, privacy: PUBLIC, isFork: false) {
      totalCount
    }
    repositories(
      first: 100
      ownerAffiliations: OWNER
      privacy: PUBLIC
      isFork: false
      orderBy: { field: UPDATED_AT, direction: DESC }
    ) {
      nodes {
        name
        stargazerCount
        forkCount
        languages(first: 8, orderBy: { field: SIZE, direction: DESC }) {
          edges {
            size
            node {
              name
              color
            }
          }
        }
      }
    }
    contributionsCollection {
      totalCommitContributions
      totalPullRequestContributions
      totalIssueContributions
      restrictedContributionsCount
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays {
            date
            contributionCount
            contributionLevel
          }
        }
      }
    }
  }
}
`;

const LEVEL_MAP = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

function computeStreaks(weeks) {
  const days = weeks.flatMap((w) => w.contributionDays || []);
  let longest = 0;
  let run = 0;

  for (const day of days) {
    if (day.count > 0) {
      run += 1;
      if (run > longest) longest = run;
    } else {
      run = 0;
    }
  }

  let current = 0;
  for (let i = days.length - 1; i >= 0; i -= 1) {
    if (days[i].count > 0) {
      current += 1;
    } else if (i === days.length - 1) {
      // Allow today to have 0 commits without breaking an active streak ending yesterday.
      continue;
    } else {
      break;
    }
  }

  return { current, longest };
}

function buildSampleData(config, reason = 'No GITHUB_TOKEN found in environment') {
  // Deterministic PRNG so local previews are reproducible across runs.
  let seed = 20060403;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  // Align end of calendar to today and start on the Sunday 52 weeks earlier.
  const endDayOfWeek = today.getUTCDay();
  const totalDays = 52 * 7 + (endDayOfWeek + 1);
  const start = new Date(today);
  start.setUTCDate(start.getUTCDate() - (totalDays - 1));

  const weeks = [];
  let totalContributions = 0;
  let cursor = new Date(start);

  for (let w = 0; w < 53; w += 1) {
    const contributionDays = [];
    const wave = 0.55 + 0.45 * Math.sin((w / 52) * Math.PI * 2.4 - 0.5);

    for (let d = 0; d < 7; d += 1) {
      if (cursor > today) break;
      const isWeekend = d === 0 || d === 6;
      const activeChance = (isWeekend ? 0.38 : 0.68) * wave;
      let count = 0;
      let level = 0;

      if (rand() < activeChance) {
        const intensity = rand();
        if (intensity < 0.42) {
          count = 1 + Math.floor(rand() * 2);
          level = 1;
        } else if (intensity < 0.72) {
          count = 3 + Math.floor(rand() * 3);
          level = 2;
        } else if (intensity < 0.91) {
          count = 6 + Math.floor(rand() * 4);
          level = 3;
        } else {
          count = 10 + Math.floor(rand() * 7);
          level = 4;
        }
      }

      // Ensure a tidy recent streak at the tail for visual fidelity in sample preview.
      const daysFromEnd = Math.round((today - cursor) / 86400000);
      if (daysFromEnd >= 0 && daysFromEnd < 6 && count === 0) {
        count = 2 + (daysFromEnd % 4);
        level = count >= 5 ? 3 : 2;
      }

      totalContributions += count;
      contributionDays.push({
        date: cursor.toISOString().slice(0, 10),
        count,
        level,
      });

      cursor = new Date(cursor);
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }

    if (contributionDays.length > 0) {
      weeks.push({ contributionDays });
    }
  }

  const streaks = computeStreaks(weeks);
  const colors = config.languageColors || {};

  return {
    username: config.username,
    isSample: true,
    sourceLabel: 'Sample data',
    fallbackReason: reason,
    fetchedAt: new Date().toISOString(),
    stats: {
      contributions: totalContributions,
      commits: Math.round(totalContributions * 0.84),
      pullRequests: 18,
      issues: 9,
      publicRepos: 24,
      stars: 42,
      forks: 11,
      followers: 28,
      following: 34,
      currentStreak: streaks.current,
      longestStreak: streaks.longest,
    },
    languages: [
      { name: 'JavaScript', percent: 31.4, color: colors.JavaScript || '#f1e05a' },
      { name: 'Python', percent: 24.8, color: colors.Python || '#3572a5' },
      { name: 'TypeScript', percent: 18.2, color: colors.TypeScript || '#3178c6' },
      { name: 'HTML', percent: 11.1, color: colors.HTML || '#e34c26' },
      { name: 'CSS', percent: 8.6, color: colors.CSS || '#663399' },
      { name: 'C++', percent: 5.9, color: colors['C++'] || '#f34b7d' },
    ],
    calendar: {
      totalContributions,
      weeks,
    },
  };
}

async function fetchLiveData(config, token) {
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': `${config.username}-profile-cards`,
    },
    body: JSON.stringify({
      query: GRAPHQL_QUERY,
      variables: { login: config.username },
    }),
  });

  if (!response.ok) {
    throw new Error(`GitHub GraphQL HTTP ${response.status}: ${response.statusText}`);
  }

  const payload = await response.json();
  if (payload.errors?.length) {
    throw new Error(`GitHub GraphQL errors: ${payload.errors.map((e) => e.message).join('; ')}`);
  }

  const user = payload.data?.user;
  if (!user) {
    throw new Error(`GitHub user "${config.username}" not found`);
  }

  const repoNodes = user.repositories?.nodes || [];
  let stars = 0;
  let forks = 0;
  const langBytes = new Map();
  const langColors = new Map(Object.entries(config.languageColors || {}));

  for (const repo of repoNodes) {
    stars += repo.stargazerCount || 0;
    forks += repo.forkCount || 0;
    for (const edge of repo.languages?.edges || []) {
      const name = edge.node?.name;
      if (!name) continue;
      langBytes.set(name, (langBytes.get(name) || 0) + (edge.size || 0));
      if (edge.node?.color && !langColors.has(name)) {
        langColors.set(name, edge.node.color);
      }
    }
  }

  const sortedLangs = [...langBytes.entries()].sort((a, b) => b[1] - a[1]);
  const topSix = sortedLangs.slice(0, 6);
  const totalTopBytes = topSix.reduce((acc, [, size]) => acc + size, 0) || 1;
  const languages = topSix.map(([name, size]) => ({
    name,
    percent: Number(((size / totalTopBytes) * 100).toFixed(1)),
    color: langColors.get(name) || '#94a3b8',
  }));

  const cc = user.contributionsCollection || {};
  const rawWeeks = cc.contributionCalendar?.weeks || [];
  const weeks = rawWeeks.map((w) => ({
    contributionDays: (w.contributionDays || []).map((d) => ({
      date: d.date,
      count: d.contributionCount || 0,
      level: LEVEL_MAP[d.contributionLevel] ?? 0,
    })),
  }));

  const streaks = computeStreaks(weeks);
  const totalContributions = cc.contributionCalendar?.totalContributions || 0;

  return {
    username: config.username,
    isSample: false,
    sourceLabel: 'Live data',
    fetchedAt: new Date().toISOString(),
    stats: {
      contributions: totalContributions,
      commits: (cc.totalCommitContributions || 0) + (cc.restrictedContributionsCount || 0),
      pullRequests: cc.totalPullRequestContributions || 0,
      issues: cc.totalIssueContributions || 0,
      publicRepos: user.publicRepos?.totalCount ?? repoNodes.length,
      stars,
      forks,
      followers: user.followers?.totalCount || 0,
      following: user.following?.totalCount || 0,
      currentStreak: streaks.current,
      longestStreak: streaks.longest,
    },
    languages,
    calendar: {
      totalContributions,
      weeks,
    },
  };
}

async function main() {
  const config = JSON.parse(await readFile(CONFIG_PATH, 'utf8'));
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || '';
  const dataPath = resolve(ROOT, config.dataPath || 'profile/data.json');

  let data;
  if (!token) {
    data = buildSampleData(config, 'No GITHUB_TOKEN provided; using Sample data.');
    console.log('[fetch] No GITHUB_TOKEN set — wrote Sample data to', dataPath);
  } else {
    try {
      data = await fetchLiveData(config, token);
      console.log(
        `[fetch] Live data fetched for ${config.username}: ${data.stats.contributions} contributions, ${data.stats.publicRepos} repos, ${data.stats.stars} stars.`
      );
    } catch (err) {
      console.warn('[fetch] Live fetch failed, falling back to Sample data:', err.message);
      data = buildSampleData(config, `Live fetch failed (${err.message})`);
    }
  }

  await mkdir(dirname(dataPath), { recursive: true });
  await writeFile(dataPath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
}

main().catch((err) => {
  console.error('[fetch] Fatal error:', err);
  process.exitCode = 1;
});
