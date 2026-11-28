"use client"

import { useEffect, useState } from "react"
import dynamic from "next/dynamic"
import { motion } from "framer-motion"
import { Github, ExternalLink } from "lucide-react"
import SectionHeader from "./SectionHeader"

const GitHubCalendar = dynamic(
  () => import("react-github-calendar").then((mod) => mod.GitHubCalendar),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-28 items-center justify-center text-sm text-[#c4b48f]">Loading contributions…</div>
    ),
  }
)

const GITHUB_USERNAME = "MUsunuruCharanSai"

const statsUrl =
  `https://github-readme-stats.vercel.app/api?username=${GITHUB_USERNAME}` +
  `&show_icons=true&count_private=true` +
  `&title_color=e8c547&icon_color=e8c547&text_color=e9dfc8&bg_color=0b0a08` +
  `&border_color=d4af37&ring_color=e8c547&hide_border=false`

const streakUrl =
  `https://streak-stats.demolab.com/?user=${GITHUB_USERNAME}` +
  `&theme=dark&background=0b0a08&border=d4af37&stroke=d4af37` +
  `&ring=e8c547&fire=e8c547&currStreakNum=f7f1e4&sideNums=e8c547` +
  `&currStreakLabel=e8c547&sideLabels=c4b48f&dates=d8ccb4`

const activityGraphUrl =
  `https://github-readme-activity-graph.vercel.app/graph?username=${GITHUB_USERNAME}` +
  `&bg_color=0b0a08&color=e8c547&line=d4af37&point=fff1b8` +
  `&area=true&area_color=d4af37&hide_border=true&custom_title=${encodeURIComponent(
    "Musunuru Charan Sai's Contribution Graph"
  )}`

const GitHubActivity = () => {
  const [mounted, setMounted] = useState(false)
  const profileUrl = `https://github.com/${GITHUB_USERNAME}`

  useEffect(() => {
    setMounted(true)
  }, [])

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

          <div className="grid gap-5 lg:grid-cols-2">
            <div className="surface overflow-hidden p-3 sm:p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={statsUrl}
                alt={`${GITHUB_USERNAME} GitHub stats`}
                className="h-auto w-full"
                loading="lazy"
              />
            </div>

            <div className="surface overflow-hidden p-3 sm:p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={streakUrl}
                alt={`${GITHUB_USERNAME} GitHub streak`}
                className="h-auto w-full"
                loading="lazy"
              />
            </div>
          </div>

          <div className="surface overflow-hidden p-3 sm:p-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activityGraphUrl}
              alt={`${GITHUB_USERNAME} contribution graph`}
              className="h-auto w-full"
              loading="lazy"
            />
          </div>

          <div className="surface overflow-x-auto p-4 sm:p-6">
            <p className="mb-4 text-[11px] uppercase tracking-[0.2em] text-[#e8c547]">Contribution Calendar</p>
            <div className="min-w-[680px]">
              {mounted ? (
                <GitHubCalendar
                  username={GITHUB_USERNAME}
                  colorScheme="dark"
                  blockSize={12}
                  blockMargin={4}
                  fontSize={12}
                  theme={{
                    dark: ["#1a1712", "#6b5210", "#a07a18", "#d4af37", "#e8c547"],
                  }}
                  style={{
                    color: "#d8ccb4",
                    width: "100%",
                  }}
                />
              ) : (
                <div className="flex h-28 items-center justify-center text-sm text-[#c4b48f]">
                  Loading contributions…
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

export default GitHubActivity
