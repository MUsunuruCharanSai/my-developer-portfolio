"use client"

import { useEffect, useMemo, useState } from "react"
import { motion } from "framer-motion"
import { Github, ExternalLink } from "lucide-react"
import SectionHeader from "./SectionHeader"
import type { GitHubStats } from "@/app/api/github/route"

const GITHUB_USERNAME = "MUsunuruCharanSai"
const profileUrl = `https://github.com/${GITHUB_USERNAME}`

const LEVEL_COLORS = ["#1a1712", "#6b5210", "#a07a18", "#d4af37", "#e8c547"]

type Cell = { date: string; count: number; level: number } | null

const buildWeeks = (days: GitHubStats["days"]): Cell[][] => {
  if (days.length === 0) return []
  // Pad the first week so each column starts on Sunday.
  const offset = new Date(`${days[0].date}T00:00:00Z`).getUTCDay()
  const cells: Cell[] = [...Array(offset).fill(null), ...days]
  const weeks: Cell[][] = []
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7))
  return weeks
}

const formatNumber = (value: number) => value.toLocaleString("en-US")

const StatCard = ({ label, value }: { label: string; value: string }) => (
  <div className="surface p-5">
    <p className="text-[11px] uppercase tracking-[0.2em] text-[#c4b48f]">{label}</p>
    <p className="mt-2 font-display text-3xl font-semibold text-[#f7f1e4]">{value}</p>
  </div>
)

const GitHubActivity = () => {
  const [stats, setStats] = useState<GitHubStats | null>(null)
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading")

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      try {
        const res = await fetch("/api/github")
        if (!res.ok) throw new Error("Failed")
        const data = (await res.json()) as GitHubStats
        if (!cancelled) {
          setStats(data)
          setStatus("ready")
        }
      } catch {
        if (!cancelled) setStatus("error")
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [])

  const weeks = useMemo(() => buildWeeks(stats?.days ?? []), [stats])

  return (
    <section id="github" className="section-shell">
      <div className="page-wrap">
        <SectionHeader eyebrow="Open Source" title="GitHub Contributions" />

        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-5"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-xl border border-[#d4af37]/30 bg-[#e8c547]/10 p-2.5">
                <Github className="h-4 w-4 text-[#e8c547]" />
              </div>
              <div>
                <p className="text-sm font-medium text-[#f7f1e4]">@{GITHUB_USERNAME}</p>
                <p className="text-xs text-[#c4b48f]">Live GitHub stats, streak, and activity</p>
              </div>
            </div>

            <a
              href={profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline-gold inline-flex h-10 items-center px-4 text-xs uppercase tracking-[0.14em]"
            >
              View Profile
              <ExternalLink className="ml-2 h-3.5 w-3.5" />
            </a>
          </div>

          {status === "loading" && <div className="surface p-8 text-center text-sm text-[#c4b48f]">Loading GitHub stats…</div>}

          {status === "error" && (
            <div className="surface p-8 text-center text-sm text-[#c4b48f]">
              Live stats are unavailable right now.{" "}
              <a href={profileUrl} target="_blank" rel="noopener noreferrer" className="text-[#e8c547] hover:underline">
                View the profile on GitHub
              </a>
              .
            </div>
          )}

          {status === "ready" && stats && (
            <>
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <StatCard label="Followers" value={formatNumber(stats.followers)} />
                <StatCard label="Public Repos" value={formatNumber(stats.publicRepos)} />
                <StatCard label="Total Stars" value={formatNumber(stats.totalStars)} />
                <StatCard
                  label="Contributions (1y)"
                  value={stats.totalContributions === null ? "—" : formatNumber(stats.totalContributions)}
                />
                <StatCard label="Current Streak" value={`${stats.currentStreak}d`} />
                <StatCard label="Longest Streak" value={`${stats.longestStreak}d`} />
              </div>

              {weeks.length > 0 && (
                <div className="surface overflow-x-auto p-4 sm:p-6">
                  <p className="mb-4 text-[11px] uppercase tracking-[0.2em] text-[#e8c547]">Contribution Calendar</p>
                  <div className="flex gap-[4px]">
                    {weeks.map((week, weekIndex) => (
                      <div key={weekIndex} className="flex flex-col gap-[4px]">
                        {week.map((cell, dayIndex) =>
                          cell ? (
                            <div
                              key={cell.date}
                              title={`${cell.count} contribution${cell.count === 1 ? "" : "s"} on ${cell.date}`}
                              className="h-3 w-3 rounded-[3px]"
                              style={{ backgroundColor: LEVEL_COLORS[cell.level] }}
                            />
                          ) : (
                            <div key={`empty-${weekIndex}-${dayIndex}`} className="h-3 w-3" />
                          )
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </motion.div>
      </div>
    </section>
  )
}

export default GitHubActivity
