"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { motion, AnimatePresence } from "framer-motion"
import SectionHeader from "./SectionHeader"

const talks = [
  {
    src: "/images/talks/talk-1.jpg",
    alt: "Presenting to students in a seminar hall",
    caption: "Campus session on career readiness and technical growth",
  },
  {
    src: "/images/talks/talk-2.jpg",
    alt: "Resume Building and Internship Success talk",
    caption: "Resume Building & Internship Success workshop",
  },
  {
    src: "/images/talks/talk-3.jpg",
    alt: "Interactive discussion during a tech workshop",
    caption: "Hands-on mentoring during a campus tech workshop",
  },
  {
    src: "/images/talks/talk-4.jpg",
    alt: "Speaking with a microphone to a classroom audience",
    caption: "Prompt Engineering & AI Tools workshop session",
  },
  {
    src: "/images/talks/talk-5.jpg",
    alt: "Workshop team for Prompt Engineering and AI Tools",
    caption: "Prompt Engineering & AI Tools Workshop — VIT",
  },
  {
    src: "/images/talks/talk-6.jpg",
    alt: "Delivering a talk to students in Kovvada",
    caption: "Live classroom talk on AI tools and productivity",
  },
  {
    src: "/images/talks/talk-7.jpg",
    alt: "Speaking on stage during an AI workshop",
    caption: "Thought leadership session for aspiring developers",
  },
  {
    src: "/images/talks/talk-8.jpg",
    alt: "Full classroom view during a presentation",
    caption: "Engaging students through practical AI learning",
  },
]

const slideVariants = {
  enter: { opacity: 0, y: 18, scale: 0.97 },
  center: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: -18, scale: 1.02 },
}

const Talks = () => {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % talks.length)
    }, 2500)

    return () => window.clearInterval(timer)
  }, [])

  return (
    <section id="talks" className="section-shell">
      <div className="page-wrap">
        <SectionHeader eyebrow="Community" title="Talks & Thought Leadership" />

        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto max-w-xl"
        >
          <div className="pointer-events-none absolute -inset-6 rounded-[2rem] bg-[radial-gradient(circle_at_center,rgba(232,197,71,0.16),transparent_68%)] blur-2xl" />

          <div className="relative rounded-[1.35rem] border border-[#e8c547]/35 bg-gradient-to-br from-[#fff1b8]/20 via-[#d4af37]/10 to-[#8a6914]/20 p-[3px] shadow-[0_0_40px_rgba(212,175,55,0.18)]">
            <div className="relative overflow-hidden rounded-[1.2rem] border border-[#d4af37]/25 bg-[#100e0a]">
              <span className="pointer-events-none absolute left-3 top-3 z-20 h-5 w-5 border-l-2 border-t-2 border-[#e8c547]/80" />
              <span className="pointer-events-none absolute right-3 top-3 z-20 h-5 w-5 border-r-2 border-t-2 border-[#e8c547]/80" />
              <span className="pointer-events-none absolute bottom-3 left-3 z-20 h-5 w-5 border-b-2 border-l-2 border-[#e8c547]/80" />
              <span className="pointer-events-none absolute bottom-3 right-3 z-20 h-5 w-5 border-b-2 border-r-2 border-[#e8c547]/80" />

              <div className="relative mx-auto flex h-[22rem] w-full items-center justify-center overflow-hidden bg-[#0b0a08] sm:h-[26rem]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={talks[index].src}
                    variants={slideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-0 flex items-center justify-center p-4 sm:p-5"
                  >
                    <div className="relative h-full w-full">
                      <Image
                        src={talks[index].src}
                        alt={talks[index].alt}
                        fill
                        quality={100}
                        priority={index === 0}
                        sizes="(max-width: 640px) 90vw, 560px"
                        className="object-contain object-center"
                      />
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="border-t border-[#d4af37]/25 bg-[#14110c] px-5 py-4">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={talks[index].caption}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className="text-center text-sm leading-6 text-[#e9dfc8]"
                  >
                    {talks[index].caption}
                  </motion.p>
                </AnimatePresence>

                <div className="mt-3 flex items-center justify-center gap-1.5" aria-hidden="true">
                  {talks.map((talk, dotIndex) => (
                    <span
                      key={talk.src}
                      className={`h-1.5 rounded-full transition-all duration-500 ${
                        dotIndex === index ? "w-6 bg-[#e8c547]" : "w-2 bg-[#e8c547]/30"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

export default Talks
