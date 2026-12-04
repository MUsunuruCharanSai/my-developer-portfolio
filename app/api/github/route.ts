import { NextResponse } from "next/server"

// Cache the response for an hour so GitHub's API is hit sparingly.
export const revalidate = 3600

const USERNAME = "MUsunuruCharanSai"
const GITHUB_API = "https://api.github.com"

type ContributionDay = {
  date: string
  count: number
  level: 0 | 1 | 2 | 3 | 4
}

export type GitHubStats = {
  username: string
  followers: number
  publicRepos: number
  totalStars: number
  totalContributions: number | null
  currentStreak: number
  longestStreak: number
  days: ContributionDay[]
}

const LEVEL_MAP: Record<string, ContributionDay["level"]> = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
}

function githubHeaders(): HeadersInit {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "portfolio-website",
  }
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`
  return headers
}

async function fetchProfileAndStars() {
  const profileRes = await fetch(`${GITHUB_API}/users/${USERNAME}`, { headers: githubHeaders() })
  if (!profileRes.ok) throw new Error(`Profile request failed: ${profileRes.status}`)
  const profile = await profileRes.json()

  let totalStars = 0
  for (let page = 1; page <= 5; page++) {
    const reposRes = await fetch(`${GITHUB_API}/users/${USERNAME}/repos?per_page=100&type=owner&page=${page}`, {
      headers: githubHeaders(),
    })
    if (!reposRes.ok) break
    const repos = (await reposRes.json()) as { stargazers_count: number; fork: boolean }[]
    totalStars += repos.filter((repo) => !repo.fork).reduce((sum, repo) => sum + repo.stargazers_count, 0)
    if (repos.length < 100) break
  }

  return {
    followers: profile.followers ?? 0,
    publicRepos: profile.public_repos ?? 0,
    totalStars,
  }
}

async function fetchCalendar() {
  if (!process.env.GITHUB_TOKEN) return null

  const query = `
    query($login: String!) {
      user(login: $login) {
        contributionsCollection {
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
  `

  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { ...githubHeaders(), "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables: { login: USERNAME } }),
  })
  if (!res.ok) return null

  const json = await res.json()
  const calendar = json?.data?.user?.contributionsCollection?.contributionCalendar
  if (!calendar) return null

  const days: ContributionDay[] = calendar.weeks.flatMap(
    (week: { contributionDays: { date: string; contributionCount: number; contributionLevel: string }[] }) =>
      week.contributionDays.map((day) => ({
        date: day.date,
        count: day.contributionCount,
        level: LEVEL_MAP[day.contributionLevel] ?? 0,
      }))
  )

  return { totalContributions: calendar.totalContributions as number, days }
}

function computeStreaks(days: ContributionDay[]) {
  let longest = 0
  let run = 0
  for (const day of days) {
    run = day.count > 0 ? run + 1 : 0
    longest = Math.max(longest, run)
  }

  // Current streak: count back from today; if today has no contributions yet, start from yesterday.
  let current = 0
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].count > 0) {
      current++
    } else if (i === days.length - 1) {
      continue
    } else {
      break
    }
  }

  return { currentStreak: current, longestStreak: longest }
}

export async function GET() {
  try {
    const [base, calendar] = await Promise.all([fetchProfileAndStars(), fetchCalendar()])

    const days = calendar?.days ?? []
    const { currentStreak, longestStreak } = computeStreaks(days)

    const stats: GitHubStats = {
      username: USERNAME,
      ...base,
      totalContributions: calendar?.totalContributions ?? null,
      currentStreak,
      longestStreak,
      days,
    }

    return NextResponse.json(stats)
  } catch (error) {
    console.error("Failed to load GitHub stats:", error)
    return NextResponse.json({ error: "GitHub stats are unavailable right now." }, { status: 503 })
  }
}
