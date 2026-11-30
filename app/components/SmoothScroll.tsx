"use client"

import { useEffect } from "react"

const SmoothScroll = () => {
  useEffect(() => {
    const smoothScroll = (e: MouseEvent) => {
      const anchor = (e.target as HTMLElement).closest("a")
      if (!anchor?.hash) return

      // Only hijack same-page hash links (e.g. #contact), never route changes like /comments
      const url = new URL(anchor.href, window.location.origin)
      if (url.pathname !== window.location.pathname) return

      const targetElement = document.querySelector(anchor.hash)
      if (!targetElement) return

      e.preventDefault()
      targetElement.scrollIntoView({
        behavior: "smooth",
        block: "start",
      })
    }

    document.addEventListener("click", smoothScroll)

    return () => {
      document.removeEventListener("click", smoothScroll)
    }
  }, [])

  return null
}

export default SmoothScroll
