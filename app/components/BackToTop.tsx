"use client"

import { useEffect, useState } from "react"
import { ArrowUp } from "lucide-react"

const BackToTop = () => {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 320)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Back to top"
      className={`fixed bottom-6 right-5 z-50 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#d4af37]/40 bg-[#120e08]/92 text-[#e8c547] shadow-[0_10px_28px_rgba(0,0,0,0.35)] backdrop-blur-md transition-all duration-300 hover:border-[#e8c547]/70 hover:bg-[#e8c547]/12 hover:text-[#fff1b8] sm:bottom-8 sm:right-8 ${
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0"
      }`}
    >
      <ArrowUp size={18} />
    </button>
  )
}

export default BackToTop
