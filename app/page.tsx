import Hero from "./components/Hero"
import About from "./components/About"
import Skills from "./components/Skills"
import Projects from "./components/Projects"
import GitHubActivity from "./components/GitHubActivity"
import Talks from "./components/Talks"
import KindWords from "./components/KindWords"
import Contact from "./components/Contact"

export default function Home() {
  return (
    <>
      <Hero />
      <About />
      <Skills />
      <Projects />
      <GitHubActivity />
      <Talks />
      <KindWords />
      <Contact />
    </>
  )
}
