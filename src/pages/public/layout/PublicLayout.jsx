import { useEffect } from "react"
import { motion, useScroll, useSpring } from "motion/react"
import PublicHeader from "./PublicHeader"
import PublicFooter from "./PublicFooter"
import { MotsReveles, Particules, Botanique, EASE } from "../../../components/motion/Motion"

function BarreProgression() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })
  return <motion.div style={{ scaleX }} className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-gradient-to-r from-foret-400 via-or-300 to-or-500" />
}

export default function PublicLayout({ titre, description, children }) {
  useEffect(() => {
    document.title = titre ? `${titre} · FNSFTHS-BF` : "FNSFTHS-BF · Fédération des Tradipraticiens et Herboristes du Burkina Faso"
    const meta = document.querySelector('meta[name="description"]')
    if (meta && description) meta.setAttribute("content", description)
  }, [titre, description])

  return (
    <div className="flex min-h-screen flex-col bg-stone-50">
      <BarreProgression />
      <PublicHeader />
      <motion.main
        className="flex-1"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, ease: EASE }}
      >
        {children}
      </motion.main>
      <PublicFooter />
    </div>
  )
}

/** En-tête sombre animé des pages intérieures. */
export function Bandeau({ surtitre, titre, texte, image, children }) {
  return (
    <section className="relative isolate overflow-hidden bg-foret-950 pt-28">
      {image && (
        <motion.img
          src={image}
          alt=""
          initial={{ scale: 1.25, opacity: 0 }}
          animate={{ scale: 1.05, opacity: 0.22 }}
          transition={{ duration: 2.2, ease: EASE }}
          className="absolute inset-0 -z-10 h-full w-full object-cover blur-[2px]"
        />
      )}
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-foret-950/70 via-foret-950/85 to-foret-950" />
      <motion.div
        className="absolute -right-32 -top-10 -z-10 h-96 w-96 rounded-full bg-or-500/20 blur-[100px]"
        animate={{ x: [0, -40, 0], y: [0, 30, 0] }}
        transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute -left-20 bottom-0 -z-10 h-80 w-80 rounded-full bg-foret-500/30 blur-[100px]"
        animate={{ x: [0, 50, 0] }}
        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
      />
      <Particules nombre={20} className="-z-10 opacity-50" />
      <Botanique className="absolute -bottom-24 right-0 -z-10 hidden h-[130%] opacity-20 md:block" delai={0.3} />

      <div className="relative mx-auto max-w-7xl px-6 pb-16 pt-10 md:pb-24 md:pt-16">
        {surtitre && (
          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="surtitre text-or-300">
            {surtitre}
          </motion.p>
        )}
        <h1 className="mt-4 max-w-4xl font-serif text-4xl font-bold leading-[1.05] text-white md:text-6xl">
          <MotsReveles texte={titre} delai={0.1} />
        </h1>
        {texte && (
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.5, ease: EASE }}
            className="mt-6 max-w-2xl text-base leading-relaxed text-foret-200 md:text-lg"
          >
            {texte}
          </motion.p>
        )}
        {children && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.7, ease: EASE }}>
            {children}
          </motion.div>
        )}
      </div>
    </section>
  )
}
