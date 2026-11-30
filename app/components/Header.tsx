"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, X } from "lucide-react"

const navItems = [
  { href: "#home", label: "Home", id: "home" },
  { href: "#about", label: "About", id: "about" },
  { href: "#experience", label: "Experience", id: "experience" },
  { href: "#skills", label: "Skills", id: "skills" },
  { href: "#projects", label: "Projects", id: "projects" },
  { href: "#github", label: "GitHub", id: "github" },
  { href: "#talks", label: "Talks", id: "talks" },
  { href: "#kind-words", label: "Comments", id: "kind-words" },
  { href: "#contact", label: "Contact", id: "contact" },
]

const Header = () => {
  const pathname = usePathname()
  const isHome = pathname === "/"
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const [activeId, setActiveId] = useState(isHome ? "home" : "")

  const toggleMenu = () => setIsMenuOpen((open) => !open)
  const closeMenu = () => setIsMenuOpen(false)

  useEffect(() => {
    if (!isHome) {
      setActiveId("")
      return
    }

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 8)

      const offset = window.innerHeight * 0.28
      let current = "home"

      for (const item of navItems) {
        const section = document.getElementById(item.id)
        if (!section) continue
        const top = section.getBoundingClientRect().top
        if (top - offset <= 0) current = item.id
      }

      setActiveId(current)
    }

    const handleResize = () => {
      if (window.innerWidth > 1024) setIsMenuOpen(false)
    }

    handleScroll()
    window.addEventListener("scroll", handleScroll, { passive: true })
    window.addEventListener("resize", handleResize)
    return () => {
      window.removeEventListener("scroll", handleScroll)
      window.removeEventListener("resize", handleResize)
    }
  }, [isHome, pathname])

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 8 || isMenuOpen)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [isMenuOpen])

  const sectionHref = (item: (typeof navItems)[number]) => (isHome ? item.href : `/${item.href}`)

  const linkClass = (id: string, mobile = false) => {
    const isActive = activeId === id
    if (mobile) {
      return isActive
        ? "rounded-md border border-[#e8c547]/35 bg-[#e8c547]/15 px-3 py-3 text-base font-medium text-[#e8c547]"
        : "rounded-md px-3 py-3 text-base text-[#e9dfc8] transition-colors hover:bg-[#e8c547]/10 hover:text-[#e8c547]"
    }

    return isActive
      ? "rounded-md border border-[#e8c547]/40 bg-[#e8c547]/15 px-2.5 py-1.5 text-[12px] font-semibold tracking-[0.14em] uppercase text-[#e8c547] shadow-[0_0_16px_rgba(232,197,71,0.18)]"
      : "rounded-md px-2.5 py-1.5 text-[12px] tracking-[0.14em] uppercase text-[#cfc3ab] transition-colors hover:text-[#e8c547]"
  }

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        isScrolled || isMenuOpen
          ? "border-b border-[#d4af37]/25 bg-[#070604]/85 backdrop-blur-xl shadow-[0_12px_40px_rgba(0,0,0,0.35)]"
          : "bg-transparent"
      }`}
    >
      <div className="page-wrap flex h-[4.5rem] items-center justify-between">
        <Link
          href={isHome ? "#home" : "/#home"}
          scroll={false}
          className="font-display text-[16px] font-semibold tracking-[0.14em] text-[#f7f1e4]"
        >
          CHARAN SAI
        </Link>

        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Primary">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={sectionHref(item)}
              scroll={false}
              aria-current={activeId === item.id ? "page" : undefined}
              className={linkClass(item.id)}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <button
          className="rounded-md p-2 text-[#e9dfc8] transition-colors hover:bg-[#e8c547]/10 hover:text-[#e8c547] lg:hidden"
          onClick={toggleMenu}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-nav"
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
        >
          {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      <div
        id="mobile-nav"
        className={`border-b border-[#d4af37]/20 bg-[#070604]/95 lg:hidden ${isMenuOpen ? "block" : "hidden"}`}
      >
        <nav className="page-wrap flex flex-col gap-1 py-3" aria-label="Mobile">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={sectionHref(item)}
              scroll={false}
              onClick={closeMenu}
              aria-current={activeId === item.id ? "page" : undefined}
              className={linkClass(item.id, true)}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  )
}

export default Header
